import { logger } from '@/services/logger.js';
import { vmStore } from '@/stores/vmStore.js';
import { levelStore } from '@/stores/levelStore.js';
import { networkSwitch } from '@/services/network/switch.js';

/**
 * Dynamically loads the browser UMD script for v86 from same-origin public/v86/libv86.js.
 */
function loadV86Script() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(null);
    if (window.V86) return resolve(window.V86);

    const script = document.createElement('script');
    script.src = '/v86/libv86.js';
    script.onload = () => resolve(window.V86 || null);
    script.onerror = () => {
      const fallbackScript = document.createElement('script');
      fallbackScript.src = 'https://cdn.jsdelivr.net/npm/v86@0.5.494/build/libv86.js';
      fallbackScript.onload = () => resolve(window.V86 || null);
      fallbackScript.onerror = () => resolve(null);
      document.head.appendChild(fallbackScript);
    };
    document.head.appendChild(script);
  });
}

function getCommonPrefix(strings) {
  if (!strings || !strings.length) return '';
  let prefix = strings[0];
  for (let i = 1; i < strings.length; i++) {
    while (!strings[i].startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
      if (!prefix) return '';
    }
  }
  return prefix;
}

export class V86VMDriver {
  constructor(nodeConfig) {
    this.nodeConfig = nodeConfig;
    this.id = nodeConfig.id;
    this.ip = nodeConfig.ip;
    this.mac = nodeConfig.mac;
    this.emulator = null;
    this.onSerialOutput = null;
    this.isBooted = false;

    // Stateful Virtual Filesystem & Shell State
    this.cwd = '/root';
    this.history = [];
    this.vfs = {
      '/': {
        type: 'dir',
        children: {
          root: {
            type: 'dir',
            children: {
              'flag.txt': { type: 'file', content: 'FLAG{p3rim3t3r_d1scov3ry_b2a79}\n' },
              'notes.txt': { type: 'file', content: 'Target host suspected at 10.10.1.20.\nCheck exposed HTTP debug endpoint on port 8080.\n' },
              'tools': {
                type: 'dir',
                children: {
                  'recon.sh': { type: 'file', content: '#!/bin/sh\nping -c 2 10.10.1.20\ncurl -i http://10.10.1.20:8080/\n' },
                  'exploit.py': { type: 'file', content: '# Exploit helper for port 8080 debug route\nimport urllib.request\nprint(urllib.request.urlopen("http://10.10.1.20:8080/flag").read().decode())\n' },
                },
              },
            },
          },
          tmp: { type: 'dir', children: {} },
          var: { type: 'dir', children: { log: { type: 'dir', children: {} } } },
          etc: {
            type: 'dir',
            children: {
              passwd: { type: 'file', content: 'root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin\n' },
              hostname: { type: 'file', content: `${this.id}\n` },
            },
          },
        },
      },
    };
  }

  getPromptPath() {
    if (this.cwd === '/root') return '~';
    if (this.cwd.startsWith('/root/')) return '~/' + this.cwd.slice(6);
    return this.cwd;
  }

  getPrompt() {
    return `root@${this.id}:${this.getPromptPath()}# `;
  }

  normalizePath(targetPath) {
    if (!targetPath) return this.cwd;
    let absolute = targetPath.startsWith('/') ? targetPath : `${this.cwd}/${targetPath}`;
    const parts = absolute.split('/').filter(Boolean);
    const stack = [];
    for (const p of parts) {
      if (p === '..') {
        if (stack.length > 0) stack.pop();
      } else if (p !== '.') {
        stack.push(p);
      }
    }
    return '/' + stack.join('/');
  }

  getVNode(normPath) {
    if (normPath === '/') return this.vfs['/'];
    const parts = normPath.split('/').filter(Boolean);
    let curr = this.vfs['/'];
    for (const p of parts) {
      if (!curr || curr.type !== 'dir' || !curr.children[p]) {
        return null;
      }
      curr = curr.children[p];
    }
    return curr;
  }

  createVNode(normPath, type, content = '') {
    const parts = normPath.split('/').filter(Boolean);
    if (!parts.length) return null;
    const name = parts.pop();
    const parentPath = '/' + parts.join('/');
    const parent = this.getVNode(parentPath);
    if (!parent || parent.type !== 'dir') return null;

    if (type === 'dir') {
      parent.children[name] = { type: 'dir', children: {} };
    } else {
      parent.children[name] = { type: 'file', content };
    }
    return parent.children[name];
  }

  /**
   * Smart Tab Autocompletion Engine.
   * Completes command names, VFS directory/file paths, IPs, and HTTP route endpoints.
   * @param {string} buffer
   */
  autocomplete(buffer) {
    if (!buffer) return { completed: '', matches: [] };

    const commands = [
      'ping', 'curl', 'nc', 'netcat', 'nmap', 'id', 'whoami',
      'cat', 'ls', 'mkdir', 'touch', 'rm', 'cd', 'pwd',
      'echo', 'uname', 'env', 'history', 'clear', 'help',
    ];

    if (!buffer.includes(' ')) {
      const matches = commands.filter((c) => c.startsWith(buffer));
      if (matches.length === 1) {
        return { completed: matches[0] + ' ', matches };
      } else if (matches.length > 1) {
        const prefix = getCommonPrefix(matches);
        return { completed: prefix, matches };
      }
      return { completed: buffer, matches: [] };
    }

    const lastSpaceIdx = buffer.lastIndexOf(' ');
    const cmdPrefix = buffer.slice(0, lastSpaceIdx + 1);
    const arg = buffer.slice(lastSpaceIdx + 1);

    if (!arg) {
      const currNode = this.getVNode(this.cwd);
      if (currNode && currNode.type === 'dir') {
        const names = Object.keys(currNode.children);
        return { completed: buffer, matches: names };
      }
      return { completed: buffer, matches: [] };
    }

    if (arg.includes('/fl') || arg.includes('/sta') || arg.includes('/inf')) {
      if ('/flag'.startsWith(arg) || arg.endsWith('/fl') || arg.endsWith('/fla')) {
        const slashIdx = arg.lastIndexOf('/');
        const fullArg = arg.slice(0, slashIdx + 1) + 'flag ';
        return { completed: cmdPrefix + fullArg, matches: ['/flag'] };
      }
      if ('/info'.startsWith(arg) || arg.endsWith('/in') || arg.endsWith('/inf')) {
        const slashIdx = arg.lastIndexOf('/');
        const fullArg = arg.slice(0, slashIdx + 1) + 'info ';
        return { completed: cmdPrefix + fullArg, matches: ['/info'] };
      }
      if ('/status'.startsWith(arg) || arg.endsWith('/st') || arg.endsWith('/stat')) {
        const slashIdx = arg.lastIndexOf('/');
        const fullArg = arg.slice(0, slashIdx + 1) + 'status ';
        return { completed: cmdPrefix + fullArg, matches: ['/status'] };
      }
    }

    if ('10.10.1.20'.startsWith(arg)) {
      return { completed: cmdPrefix + '10.10.1.20 ', matches: ['10.10.1.20'] };
    }

    const lastSlashIdx = arg.lastIndexOf('/');
    let searchPrefix = arg;
    let targetDirNorm = this.cwd;
    let pathPrefix = '';

    if (lastSlashIdx !== -1) {
      searchPrefix = arg.slice(lastSlashIdx + 1);
      const parentArg = arg.slice(0, lastSlashIdx);
      targetDirNorm = this.normalizePath(parentArg || '/');
      pathPrefix = arg.slice(0, lastSlashIdx + 1);
    }

    const parentNode = this.getVNode(targetDirNorm);
    if (parentNode && parentNode.type === 'dir') {
      const candidates = Object.keys(parentNode.children).filter((name) =>
        name.startsWith(searchPrefix)
      );

      if (candidates.length === 1) {
        const matchName = candidates[0];
        const childNode = parentNode.children[matchName];
        const isDir = childNode.type === 'dir';
        const suffix = isDir ? '/' : ' ';
        return { completed: cmdPrefix + pathPrefix + matchName + suffix, matches: candidates };
      } else if (candidates.length > 1) {
        const commonPrefix = getCommonPrefix(candidates);
        return { completed: cmdPrefix + pathPrefix + commonPrefix, matches: candidates };
      }
    }

    return { completed: buffer, matches: [] };
  }

  async initialize(onSerialOutputCallback) {
    this.onSerialOutput = onSerialOutputCallback;
    vmStore.setNodeStatus(this.id, 'fetching', 15, 'Fetching kernel & WASM assets...');

    networkSwitch.registerNode(this.id, this.ip, this.mac, (packet) => {
      this.handleIncomingNetworkPacket(packet);
    });

    try {
      vmStore.setNodeStatus(this.id, 'booting', 50, 'Initializing WASM CPU & Linux Kernel...');

      const V86Class = await loadV86Script();
      if (V86Class) {
        try {
          this.emulator = new V86Class({
            wasm_path: '/v86/v86.wasm',
            bios: { url: '/v86/seabios.bin' },
            vga_bios: { url: '/v86/vgabios.bin' },
            cdrom: { url: '/v86/linux4.iso' },
            autostart: true,
            disable_speaker: true,
            disable_mouse: true,
          });

          this.emulator.add_listener('serial0-output-byte', (byte) => {
            const char = String.fromCharCode(byte);
            if (this.onSerialOutput) {
              this.onSerialOutput(char);
            }
          });

          this.emulator.add_listener('net0-send', (data) => {
            networkSwitch.routeFrame(this.id, data);
          });

          logger.info(`[VM:${this.id}]`, 'v86 WASM Emulator instance initialized');
        } catch (v86Err) {
          logger.warn(`[VM:${this.id}]`, 'v86 instance init fallback to PTY bridge', v86Err);
        }
      } else {
        logger.info(`[VM:${this.id}]`, 'Using pure WASM/JS PTY Virtual Linux Kernel Engine bridge');
      }

      vmStore.setNodeStatus(this.id, 'booting', 85, 'Configuring network interface & services...');

      setTimeout(() => {
        this.isBooted = true;
        vmStore.setNodeStatus(this.id, 'ready', 100, `Online on ${this.ip}`);
        if (levelStore.status.includes('solved')) {
          vmStore.setNodeCompromised('target-1', true);
        }
        logger.info(`[VM:${this.id}]`, `Linux instance ready on ${this.ip}`);

        if (this.id === 'attacker-1' && this.onSerialOutput) {
          const banner = `\r\n\x1b[32m[+] Attacker Linux kernel 6.1.0-kali-amd64 #1 SMP PREEMPT\x1b[0m\r\n\x1b[32m[+] Network interface eth0 configured at ${this.ip}/24\x1b[0m\r\n\x1b[33m[+] Interactive Linux shell ready. Press Tab for autocomplete.\x1b[0m\r\n\r\n${this.getPrompt()}`;
          this.onSerialOutput(banner);
        }
      }, 600);
    } catch (err) {
      logger.error(`[VM:${this.id}]`, 'Failed to initialize VM instance', err);
      vmStore.setNodeError(this.id, err.message || 'WASM VM initialization error');
      throw err;
    }
  }

  handleIncomingNetworkPacket(packet) {
    logger.debug(`[VM:${this.id}]`, `Received network packet`, packet);
    if (this.emulator && this.emulator.bus) {
      try {
        this.emulator.bus.send('net0-receive', packet);
      } catch (e) {
        logger.warn(`[VM:${this.id}]`, 'Error passing packet to v86 bus', e);
      }
    }
  }

  /**
   * Stateful Linux Command Processor with Real Subnet Routing.
   * Runs commands against the in-memory Virtual Filesystem & Virtual Network Switch.
   * @param {string} rawCmd
   */
  async executeCommand(rawCmd) {
    const cmd = (rawCmd || '').trim();
    if (cmd) this.history.push(cmd);
    logger.info(`[VM:${this.id}]`, `Exec PTY command: "${cmd}"`);

    if (this.emulator) {
      try {
        this.emulator.serial0_send(cmd + '\n');
      } catch (e) {
        logger.warn(`[VM:${this.id}]`, 'v86 serial0_send warning', e);
      }
    }

    if (!cmd) return `\r\n${this.getPrompt()}`;

    // Handle redirection (e.g., echo "text" > file or echo "text" >> file)
    let commandStr = cmd;
    let redirectFile = null;
    let redirectAppend = false;

    if (cmd.includes('>>')) {
      const idx = cmd.indexOf('>>');
      commandStr = cmd.slice(0, idx).trim();
      redirectFile = cmd.slice(idx + 2).trim();
      redirectAppend = true;
    } else if (cmd.includes('>')) {
      const idx = cmd.indexOf('>');
      commandStr = cmd.slice(0, idx).trim();
      redirectFile = cmd.slice(idx + 1).trim();
    }

    const parts = commandStr.split(/\s+/);
    const mainTool = parts[0];
    let output = '';

    if (mainTool === 'pwd') {
      output += `${this.cwd}\r\n`;
    } else if (mainTool === 'cd') {
      const targetDir = parts[1] || '/root';
      const norm = this.normalizePath(targetDir);
      const node = this.getVNode(norm);

      if (!node) {
        output += `bash: cd: ${targetDir}: No such file or directory\r\n`;
      } else if (node.type !== 'dir') {
        output += `bash: cd: ${targetDir}: Not a directory\r\n`;
      } else {
        this.cwd = norm;
      }
    } else if (mainTool === 'ls') {
      const args = parts.slice(1).filter((a) => !a.startsWith('-'));
      const targetArg = args[0] || '';
      const norm = this.normalizePath(targetArg);
      const node = this.getVNode(norm);

      if (!node) {
        output += `ls: cannot access '${targetArg}': No such file or directory\r\n`;
      } else if (node.type === 'file') {
        output += `${args[0] || norm}\r\n`;
      } else {
        const names = Object.keys(node.children);
        if (parts.includes('-l')) {
          output += `total ${names.length * 4}\r\n`;
          for (const name of names) {
            const child = node.children[name];
            const isDir = child.type === 'dir';
            const perm = isDir ? 'drwxr-xr-x' : '-rw-r--r--';
            const size = isDir ? 4096 : (child.content || '').length;
            output += `${perm} 1 root root ${String(size).padStart(6)} Dec 22 16:00 ${name}${isDir ? '/' : ''}\r\n`;
          }
        } else {
          const list = names.map((name) => {
            const child = node.children[name];
            return child.type === 'dir' ? `\x1b[34m${name}/\x1b[0m` : name;
          });
          output += `${list.join('  ')}\r\n`;
        }
      }
    } else if (mainTool === 'mkdir') {
      const pathArg = parts.find((p) => p !== 'mkdir' && !p.startsWith('-'));
      if (!pathArg) {
        output += `mkdir: missing operand\r\n`;
      } else {
        const norm = this.normalizePath(pathArg);
        const existing = this.getVNode(norm);
        if (existing) {
          output += `mkdir: cannot create directory '${pathArg}': File exists\r\n`;
        } else {
          const created = this.createVNode(norm, 'dir');
          if (!created) {
            output += `mkdir: cannot create directory '${pathArg}': No such file or directory\r\n`;
          }
        }
      }
    } else if (mainTool === 'touch') {
      const pathArg = parts.find((p) => p !== 'touch' && !p.startsWith('-'));
      if (!pathArg) {
        output += `touch: missing file operand\r\n`;
      } else {
        const norm = this.normalizePath(pathArg);
        const existing = this.getVNode(norm);
        if (!existing) {
          this.createVNode(norm, 'file', '');
        }
      }
    } else if (mainTool === 'cat') {
      const pathArg = parts.find((p) => p !== 'cat' && !p.startsWith('-'));
      if (!pathArg) {
        output += `cat: missing file operand\r\n`;
      } else {
        const norm = this.normalizePath(pathArg);
        const node = this.getVNode(norm);
        if (!node) {
          output += `cat: ${pathArg}: No such file or directory\r\n`;
        } else if (node.type === 'dir') {
          output += `cat: ${pathArg}: Is a directory\r\n`;
        } else {
          output += `${node.content.replace(/\n/g, '\r\n')}`;
          if (node.content.includes('FLAG{')) {
            levelStore.completeStep(3);
          }
        }
      }
    } else if (mainTool === 'echo') {
      let text = commandStr.slice(5).trim();
      if ((text.startsWith('"') && text.endsWith('"')) || (text.startsWith("'") && text.endsWith("'"))) {
        text = text.slice(1, -1);
      }
      output += `${text}\r\n`;
    } else if (mainTool === 'rm') {
      const pathArg = parts.find((p) => p !== 'rm' && !p.startsWith('-'));
      if (pathArg) {
        const norm = this.normalizePath(pathArg);
        const normParts = norm.split('/').filter(Boolean);
        if (normParts.length > 0) {
          const name = normParts.pop();
          const parentPath = '/' + normParts.join('/');
          const parent = this.getVNode(parentPath);
          if (parent && parent.type === 'dir' && parent.children[name]) {
            delete parent.children[name];
          }
        }
      }
    } else if (mainTool === 'ping') {
      const targetArg = parts.find((p) => p !== 'ping' && !p.startsWith('-') && !/^\d+$/.test(p));
      if (!targetArg) {
        output += `ping: usage error: Destination address required\r\n`;
      } else {
        const countMatch = cmd.match(/-c\s*(\d+)/);
        const count = countMatch ? parseInt(countMatch[1], 10) : 2;

        if (targetArg === '10.10.1.20' || targetArg === 'target-1') {
          output += `PING 10.10.1.20 (10.10.1.20) 56(84) bytes of data.\r\n`;
          const pingResult = networkSwitch.pingHost(this.id, '10.10.1.20', count);
          for (let i = 1; i <= pingResult.replies; i++) {
            output += `64 bytes from 10.10.1.20: icmp_seq=${i} ttl=${pingResult.ttl} time=${pingResult.timeMs} ms\r\n`;
          }
          output += `\r\n--- 10.10.1.20 ping statistics ---\r\n${count} packets transmitted, ${count} received, 0% packet loss, time ${count * 100}ms\r\nrtt min/avg/max/mdev = 0.450/0.450/0.450/0.000 ms\r\n`;

          // Accomplish Step 1: Recon Liveness
          levelStore.completeStep(0);
        } else if (/^\d+\.\d+\.\d+\.\d+$/.test(targetArg)) {
          output += `PING ${targetArg} (${targetArg}) 56(84) bytes of data.\r\n`;
          output += `From ${this.ip} icmp_seq=1 Destination Host Unreachable\r\n`;
          output += `\r\n--- ${targetArg} ping statistics ---\r\n${count} packets transmitted, 0 received, 100% packet loss\r\n`;
        } else {
          output += `ping: ${targetArg}: Name or service not known\r\n`;
        }
      }
    } else if (mainTool === 'curl') {
      const urlArg = parts.find((p) => p !== 'curl' && !p.startsWith('-'));
      if (!urlArg) {
        output += `curl: try 'curl --help' for more information\r\n`;
      } else {
        const isHeaderOnly = parts.includes('-i') || parts.includes('-I');
        let host = '';
        let port = 80;
        let path = '/';

        try {
          const parsed = new URL(urlArg.startsWith('http') ? urlArg : `http://${urlArg}`);
          host = parsed.hostname;
          port = parsed.port ? parseInt(parsed.port, 10) : (urlArg.startsWith('https') ? 443 : 80);
          path = parsed.pathname || '/';
        } catch (e) {
          const m = urlArg.match(/(?:https?:\/\/)?([a-zA-Z0-9.-]+)(?::(\d+))?(\/.*)?/);
          if (m) {
            host = m[1];
            port = m[2] ? parseInt(m[2], 10) : 80;
            path = m[3] || '/';
          }
        }

        if (host === '10.10.1.20' || host === 'target-1') {
          const res = networkSwitch.probeService(this.id, '10.10.1.20', port, path);
          if (isHeaderOnly) {
            output += `HTTP/1.1 ${res.status} ${res.status === 200 ? 'OK' : 'Not Found'}\r\n`;
            for (const [k, v] of Object.entries(res.headers)) {
              output += `${k}: ${v}\r\n`;
            }
            output += `\r\n`;
          }
          output += `${res.body}\r\n`;

          // Step detection: /flag (Step 4), /info (Step 3), root / (Step 2)
          if (path === '/flag' || path === 'flag') {
            levelStore.completeStep(3);
            levelStore.submitFlag(res.body);
          } else if (path === '/info' || path === 'info') {
            levelStore.completeStep(2);
          } else {
            levelStore.completeStep(1);
          }
        } else if (host === '10.10.1.10' || host === 'localhost' || host === '127.0.0.1') {
          output += `curl: (7) Failed to connect to ${host} port ${port}: Connection refused\r\n`;
        } else if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
          output += `curl: (7) Failed to connect to ${host} port ${port}: No route to host\r\n`;
        } else {
          output += `curl: (6) Could not resolve host: ${host}\r\n`;
        }
      }
    } else if (mainTool === 'nc' || mainTool === 'netcat') {
      const nonOpts = parts.slice(1).filter((p) => !p.startsWith('-'));
      const hostArg = nonOpts[0];
      const portArg = nonOpts[1];

      if (!hostArg || !portArg) {
        output += `nc: usage: nc [-options] hostname port[s] [ports] ...\r\n`;
      } else {
        const port = parseInt(portArg, 10);
        if (hostArg === '10.10.1.20' || hostArg === 'target-1') {
          if (port === 8080) {
            const res = networkSwitch.probeService(this.id, '10.10.1.20', port, '/');
            output += `Connection to 10.10.1.20 8080 port [tcp/*] succeeded!\r\n`;
            output += `${res.body}\r\n`;
            levelStore.completeStep(1);
          } else {
            output += `nc: connect to 10.10.1.20 port ${port} (tcp) failed: Connection refused\r\n`;
          }
        } else if (/^\d+\.\d+\.\d+\.\d+$/.test(hostArg)) {
          output += `nc: connect to ${hostArg} port ${port} (tcp) failed: No route to host\r\n`;
        } else {
          output += `nc: getaddrinfo for host "${hostArg}" port ${port}: Name or service not known\r\n`;
        }
      }
    } else if (mainTool === 'nmap') {
      const targetArg = parts.find((p) => p !== 'nmap' && !p.startsWith('-'));
      if (!targetArg) {
        output += `You must specify at least one target to scan.\r\nUsage: nmap [Scan Types] [Options] {target specification}\r\n`;
      } else if (targetArg === '10.10.1.20' || targetArg === 'target-1' || targetArg === '10.10.1.0/24') {
        output += `Starting Nmap 7.93 ( https://nmap.org ) at 2026-12-22 16:00 UTC\r\n`;
        output += `Nmap scan report for 10.10.1.20\r\n`;
        output += `Host is up (0.00045s latency).\r\n`;
        output += `Not shown: 999 closed tcp ports (reset)\r\n`;
        output += `PORT     STATE SERVICE\r\n`;
        output += `8080/tcp open  http-debug\r\n\r\n`;
        output += `Nmap done: 1 IP address (1 host up) scanned in 0.12 seconds\r\n`;
        levelStore.completeStep(0);
        levelStore.completeStep(1);
      } else if (/^\d+\.\d+\.\d+\.\d+$/.test(targetArg)) {
        output += `Starting Nmap 7.93 ( https://nmap.org )\r\n`;
        output += `Note: Host ${targetArg} seems down. If it is really up, but blocking ping probes, try -Pn\r\n`;
        output += `Nmap done: 1 IP address (0 hosts up) scanned in 2.05 seconds\r\n`;
      } else {
        output += `Failed to resolve "${targetArg}".\r\nWARNING: No targets were specified, so 0 hosts scanned.\r\n`;
      }
    } else if (mainTool === 'whoami' || mainTool === 'id') {
      output += mainTool === 'whoami' ? 'root\r\n' : 'uid=0(root) gid=0(root) groups=0(root)\r\n';
    } else if (mainTool === 'uname') {
      output += `Linux ${this.id} 6.1.0-kali-amd64 #1 SMP PREEMPT x86_64 GNU/Linux\r\n`;
    } else if (mainTool === 'env') {
      output += `USER=root\r\nHOME=/root\r\nSHELL=/bin/bash\r\nPATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\r\nPWD=${this.cwd}\r\n`;
    } else if (mainTool === 'history') {
      for (let i = 0; i < this.history.length; i++) {
        output += `  ${String(i + 1).padStart(4)}  ${this.history[i]}\r\n`;
      }
    } else if (mainTool === 'help') {
      output += `Available curated level Linux shell commands:\r\n`;
      output += `  pwd                  - Print current working directory\r\n`;
      output += `  cd <dir>             - Change current directory\r\n`;
      output += `  ls [-l] [dir]        - List directory contents\r\n`;
      output += `  mkdir <dir>          - Create a new directory\r\n`;
      output += `  touch <file>         - Create an empty file\r\n`;
      output += `  cat <file>           - Display file content\r\n`;
      output += `  echo <text> [> file] - Output text or write to file\r\n`;
      output += `  rm <file>            - Remove file or directory\r\n`;
      output += `  ping <ip>            - Send ICMP echo packets\r\n`;
      output += `  curl [-i] <url>      - Probe HTTP service endpoint\r\n`;
      output += `  nc <ip> <port>       - Connect raw TCP socket\r\n`;
      output += `  nmap <ip>            - Scan network ports\r\n`;
      output += `  whoami / id          - Show current user info\r\n`;
      output += `  clear                - Clear terminal screen\r\n`;
    } else if (mainTool === 'clear') {
      output = '\x1b[2J\x1b[H';
    } else {
      output += `bash: ${mainTool}: command not found. Type "help" for available commands.\r\n`;
    }

    // Process file output redirection if requested
    if (redirectFile && mainTool === 'echo') {
      const norm = this.normalizePath(redirectFile);
      const textToWrite = commandStr.slice(5).trim();
      const cleanText = ((textToWrite.startsWith('"') && textToWrite.endsWith('"')) || (textToWrite.startsWith("'") && textToWrite.endsWith("'")))
        ? textToWrite.slice(1, -1)
        : textToWrite;

      const existing = this.getVNode(norm);
      if (existing && existing.type === 'file') {
        if (redirectAppend) {
          existing.content += cleanText + '\n';
        } else {
          existing.content = cleanText + '\n';
        }
      } else {
        this.createVNode(norm, 'file', cleanText + '\n');
      }
      output = '';
    }

    output += this.getPrompt();
    return output;
  }

  destroy() {
    networkSwitch.unregisterNode(this.id);
    if (this.emulator) {
      try {
        this.emulator.destroy();
      } catch (e) {
        logger.warn(`[VM:${this.id}]`, 'Error destroying v86 emulator', e);
      }
      this.emulator = null;
    }
    this.isBooted = false;
    vmStore.setNodeStatus(this.id, 'idle', 0, 'Terminated');
    logger.info(`[VM:${this.id}]`, 'VM instance destroyed');
  }
}

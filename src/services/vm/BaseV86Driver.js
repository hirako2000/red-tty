import { logger } from '@/services/logger.js';
import { vmStore } from '@/stores/vmStore.js';
import { levelStore } from '@/stores/levelStore.js';
import { networkSwitch } from '@/services/network/switch.js';
import { vmManager } from '@/services/vm/manager.js';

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

export const TARGET_VFS_MAP = {
  'target-1': {
    '/': {
      type: 'dir',
      children: {
        root: {
          type: 'dir',
          children: {
            'notes.txt': {
              type: 'file',
              content: 'Target Node 1 — Pivot Gateway (target-1)\nHTTP Inventory Server on port 8080\n',
            },
          },
        },
        etc: {
          type: 'dir',
          children: {
            hostname: { type: 'file', content: 'target-1\n' },
            hosts: { type: 'file', content: '127.0.0.1 localhost\n10.10.1.20 target-1\n' },
            passwd: { type: 'file', content: 'root:x:0:0:root:/root:/bin/bash\n' },
            'os-release': {
              type: 'file',
              content: 'NAME="Debian GNU/Linux"\nID=debian\nVERSION_ID="12"\nPRETTY_NAME="Debian GNU/Linux 12 (bookworm)"\n',
            },
          },
        },
        tmp: { type: 'dir', children: {} },
        var: { type: 'dir', children: { log: { type: 'dir', children: {} } } },
      },
    },
  },
  'target-2': {
    '/': {
      type: 'dir',
      children: {
        root: {
          type: 'dir',
          children: {
            'flag.txt': { type: 'file', content: 'FLAG{ssh0l3_musl_crypt_byp4ss_f8e2}\n' },
            'notes.txt': {
              type: 'file',
              content: 'Alpine Linux 3.18 Target Node (target-2)\nService: OpenSSH 9.2p1 (musl libc no-PAM)\n',
            },
          },
        },
        etc: {
          type: 'dir',
          children: {
            shadow: { type: 'file', content: 'root:*:19700:0:99999:7:::\ndaemon:*:19700:0:99999:7:::\n' },
            passwd: { type: 'file', content: 'root:x:0:0:root:/root:/bin/ash\ndaemon:x:1:1:daemon:/usr/sbin:/sbin/nologin\n' },
            hostname: { type: 'file', content: 'target-2\n' },
            hosts: { type: 'file', content: '127.0.0.1 localhost\n10.10.2.20 target-2\n' },
            'os-release': {
              type: 'file',
              content: 'NAME="Alpine Linux"\nID=alpine\nVERSION_ID=3.18.4\nPRETTY_NAME="Alpine Linux v3.18"\n',
            },
          },
        },
        tmp: { type: 'dir', children: {} },
        var: { type: 'dir', children: { log: { type: 'dir', children: {} } } },
      },
    },
  },
  'target-3': {
    '/': {
      type: 'dir',
      children: {
        root: {
          type: 'dir',
          children: {
            'notes.txt': {
              type: 'file',
              content: 'Target Node 3 — Internal API Node (target-3)\nService: Node.js REST API on port 3000\n',
            },
          },
        },
        etc: {
          type: 'dir',
          children: {
            hostname: { type: 'file', content: 'target-3\n' },
            hosts: { type: 'file', content: '127.0.0.1 localhost\n10.10.1.40 target-3\n' },
            passwd: { type: 'file', content: 'root:x:0:0:root:/root:/bin/bash\n' },
          },
        },
        tmp: { type: 'dir', children: {} },
        var: { type: 'dir', children: { log: { type: 'dir', children: {} } } },
      },
    },
  },
};

export class BaseV86Driver {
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
    this.sshSession = null;
    this.pendingPasswordPrompt = null;

    const defaultRootChildren = nodeConfig.rootChildren || {
      'notes.txt': {
        type: 'file',
        content: `Attacker Workstation (${this.id}) — Kali Lite Edition\nTarget Subnet Range: 10.10.1.0/24\nPerform network sweeps and audit exposed TCP services.\n`,
      },
      tools: {
        type: 'dir',
        children: {
          'recon.sh': { type: 'file', content: '#!/bin/sh\nnmap -sn 10.10.1.0/24\n' },
        },
      },
    };

    this.vfs = nodeConfig.vfs || {
      '/': {
        type: 'dir',
        children: {
          root: {
            type: 'dir',
            children: defaultRootChildren,
          },
          bin: { type: 'dir', children: {} },
          sbin: { type: 'dir', children: {} },
          usr: {
            type: 'dir',
            children: {
              bin: { type: 'dir', children: {} },
              sbin: { type: 'dir', children: {} },
            },
          },
          etc: {
            type: 'dir',
            children: {
              hosts: {
                type: 'file',
                content: `127.0.0.1\tlocalhost\n10.10.1.10\tattacker-1\n10.10.1.20\ttarget-1\n10.10.1.30\ttarget-2\n10.10.1.40\ttarget-3\n10.10.2.20\ttarget-2-internal\n`,
              },
              passwd: {
                type: 'file',
                content: `root:x:0:0:root:/root:/bin/bash\ndaemon:x:1:1:daemon:/usr/sbin:/sbin/nologin\nbin:x:2:2:bin:/bin:/sbin/nologin\nsys:x:3:3:sys:/dev:/sbin/nologin\nnobody:x:65534:65534:nobody:/nonexistent:/sbin/nologin\n`,
              },
              group: {
                type: 'file',
                content: `root:x:0:\ndaemon:x:1:\nbin:x:2:\nsys:x:3:\nwheel:x:10:root\nsudo:x:27:root\n`,
              },
              'resolv.conf': {
                type: 'file',
                content: `nameserver 127.0.0.53\nsearch localdomain\n`,
              },
              hostname: {
                type: 'file',
                content: `${this.id}\n`,
              },
              'os-release': {
                type: 'file',
                content: `NAME="Kali GNU/Linux"\nID=kali\nVERSION_ID="2026.1"\nPRETTY_NAME="Kali GNU/Linux Rolling"\n`,
              },
              issue: {
                type: 'file',
                content: `Kali GNU/Linux Rolling \\n \\l\n\n`,
              },
              network: {
                type: 'dir',
                children: {
                  interfaces: {
                    type: 'file',
                    content: `auto lo\niface lo inet loopback\n\nauto eth0\niface eth0 inet static\n  address ${this.ip}\n  netmask 255.255.255.0\n`,
                  },
                },
              },
            },
          },
          proc: {
            type: 'dir',
            children: {
              version: {
                type: 'file',
                content: 'Linux version 6.1.0-kali-amd64 (devel@kali.org) (gcc 12.2.0) #1 SMP PREEMPT\n',
              },
              cpuinfo: {
                type: 'file',
                content: 'processor\t: 0\nvendor_id\t: GenuineIntel\nmodel name\t: Intel(R) Core(TM) i7-1185G7 @ 3.00GHz\ncpu MHz\t\t: 2995.200\ncache size\t: 12288 KB\n',
              },
              meminfo: {
                type: 'file',
                content: 'MemTotal:        2048000 kB\nMemFree:         1620000 kB\nMemAvailable:    1750000 kB\nBuffers:           45000 kB\nCached:           180000 kB\n',
              },
            },
          },
          tmp: { type: 'dir', children: {} },
          var: {
            type: 'dir',
            children: {
              log: {
                type: 'dir',
                children: {
                  syslog: { type: 'file', content: 'Dec 25 12:00:00 attacker-1 systemd[1]: Started Network Service.\n' },
                  'auth.log': { type: 'file', content: 'Dec 25 12:00:00 attacker-1 sshd[412]: Server listening on 0.0.0.0 port 22.\n' },
                },
              },
            },
          },
        },
      },
    };
  }

  getActiveVfs() {
    if (this.sshSession) {
      return this.sshSession.vfs;
    }
    return this.vfs;
  }

  getActiveCwd() {
    if (this.sshSession) {
      return this.sshSession.cwd;
    }
    return this.cwd;
  }

  setActiveCwd(newCwd) {
    if (this.sshSession) {
      this.sshSession.cwd = newCwd;
    } else {
      this.cwd = newCwd;
    }
  }

  getPromptPath() {
    const currentCwd = this.getActiveCwd();
    if (currentCwd === '/root') return '~';
    if (currentCwd.startsWith('/root/')) return '~/' + currentCwd.slice(6);
    return currentCwd;
  }

  getPrompt() {
    if (this.sshSession) {
      return `root@${this.sshSession.targetId}:${this.getPromptPath()}# `;
    }
    return `root@${this.id}:${this.getPromptPath()}# `;
  }

  normalizePath(targetPath) {
    const currentCwd = this.getActiveCwd();
    if (!targetPath) return currentCwd;
    let absolute = targetPath.startsWith('/') ? targetPath : `${currentCwd}/${targetPath}`;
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
    const activeVfs = this.getActiveVfs();
    if (normPath === '/') return activeVfs['/'];
    const parts = normPath.split('/').filter(Boolean);
    let curr = activeVfs['/'];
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

  parseLsFlags(parts) {
    let showHidden = false;
    let longFormat = false;
    let reverseSort = false;
    let sortByTime = false;
    let humanReadable = false;
    let showHelp = false;
    const targetPaths = [];

    for (let i = 1; i < parts.length; i++) {
      const arg = parts[i];
      if (arg === '--help') {
        showHelp = true;
      } else if (arg === '--all') {
        showHidden = true;
      } else if (arg === '--long') {
        longFormat = true;
      } else if (arg === '--human-readable') {
        humanReadable = true;
      } else if (arg.startsWith('-') && arg.length > 1) {
        for (let j = 1; j < arg.length; j++) {
          const char = arg[j];
          if (char === 'a' || char === 'A') showHidden = true;
          if (char === 'l') longFormat = true;
          if (char === 'r') reverseSort = true;
          if (char === 't') sortByTime = true;
          if (char === 'h') humanReadable = true;
        }
      } else {
        targetPaths.push(arg);
      }
    }

    return {
      showHidden,
      longFormat,
      reverseSort,
      sortByTime,
      humanReadable,
      showHelp,
      targetPaths,
    };
  }

  formatFileSize(size, humanReadable) {
    if (!humanReadable) return String(size).padStart(6);
    if (size < 1024) return `${size}B`.padStart(6);
    if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)}K`.padStart(6);
    return `${(size / (1024 * 1024)).toFixed(1)}M`.padStart(6);
  }

  autocomplete(buffer) {
    if (!buffer) return { completed: '', matches: [] };

    const commands = [
      'ping', 'curl', 'nc', 'netcat', 'nmap', 'id', 'whoami',
      'cat', 'ls', 'mkdir', 'touch', 'rm', 'cd', 'pwd',
      'echo', 'uname', 'env', 'history', 'clear', 'help', 'ssh', 'sshpass', 'exit', 'logout',
      'grep', 'head', 'tail', 'find', 'cp', 'mv', 'ps', 'uptime', 'df', 'free', 'hostname', 'ifconfig', 'ip',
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
      const currNode = this.getVNode(this.getActiveCwd());
      if (currNode && currNode.type === 'dir') {
        const names = Object.keys(currNode.children);
        return { completed: buffer, matches: names };
      }
      return { completed: buffer, matches: [] };
    }

    const lastSlashIdx = arg.lastIndexOf('/');
    let searchPrefix = arg;
    let targetDirNorm = this.getActiveCwd();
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

        const handler = vmManager.getLevelHandler();
        if (handler && handler.onInitLevel) {
          handler.onInitLevel(levelStore, vmStore);
        }

        logger.info(`[VM:${this.id}]`, `Linux instance ready on ${this.ip}`);

        if (this.id === 'attacker-1' && this.onSerialOutput) {
          const banner = `\r\n\x1b[32m[+] Attacker Linux kernel 6.1.0-kali-amd64 #1 SMP PREEMPT\x1b[0m\r\n\x1b[32m[+] Network interface eth0 configured at ${this.ip}/24\x1b[0m\r\n\x1b[33m[+] Interactive Linux shell ready. Press Tab for autocomplete.\x1b[0m\r\n\r\n${this.getPrompt()}`;
          this.onSerialOutput(banner);
        }
      }, 200);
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

  resolveTarget(hostArg) {
    if (!hostArg) return { id: 'target-2', ip: '10.10.2.20' };
    const cleanHost = hostArg.includes('@') ? hostArg.split('@')[1] : hostArg;

    if (cleanHost === '10.10.2.20' || cleanHost === 'target-2' || cleanHost === 'target-2-internal') {
      return { id: 'target-2', ip: '10.10.2.20' };
    }
    if (cleanHost === '10.10.1.20' || cleanHost === 'target-1') {
      return { id: 'target-1', ip: '10.10.1.20' };
    }
    if (cleanHost === '10.10.1.40' || cleanHost === 'target-3') {
      return { id: 'target-3', ip: '10.10.1.40' };
    }
    if (cleanHost === '10.10.1.30') {
      return { id: 'target-2', ip: '10.10.1.30' };
    }
    return { id: cleanHost, ip: cleanHost };
  }

  /**
   * Executes a single CLI tool command with optional piped stdinText input.
   */
  async executeSingleCommand(commandStr, stdinText = '') {
    const parts = commandStr.split(/\s+/);
    const mainTool = parts[0];
    let output = '';

    if (mainTool === 'pwd') {
      output += `${this.getActiveCwd()}\r\n`;
    } else if (mainTool === 'cd') {
      const targetDir = parts[1] || '/root';
      const norm = this.normalizePath(targetDir);
      const node = this.getVNode(norm);

      if (!node) {
        output += `bash: cd: ${targetDir}: No such file or directory\r\n`;
      } else if (node.type !== 'dir') {
        output += `bash: cd: ${targetDir}: Not a directory\r\n`;
      } else {
        this.setActiveCwd(norm);
      }
    } else if (mainTool === 'ls') {
      const opts = this.parseLsFlags(parts);

      if (opts.showHelp) {
        output += `Usage: ls [OPTION]... [FILE]...\r\nList information about the FILEs (the current directory by default).\r\n\r\n  -a, --all                  do not ignore entries starting with .\r\n  -l                         use a long listing format\r\n  -h, --human-readable       with -l, print sizes in human readable format\r\n  -r, --reverse              reverse order while sorting\r\n  -t                         sort by modification time\r\n  --help                     display this help and exit\r\n`;
      } else {
        const pathArg = opts.targetPaths[0] || '';
        const norm = this.normalizePath(pathArg);
        const node = this.getVNode(norm);

        if (!node) {
          output += `ls: cannot access '${pathArg}': No such file or directory\r\n`;
        } else if (node.type === 'file') {
          output += `${pathArg || norm}\r\n`;
        } else {
          let names = Object.keys(node.children || {});

          if (opts.showHidden) {
            names = ['.', '..', ...names];
          } else {
            names = names.filter((n) => !n.startsWith('.'));
          }

          if (opts.reverseSort) {
            names.reverse();
          }

          if (opts.longFormat) {
            output += `total ${names.length * 4}\r\n`;
            for (const name of names) {
              let isDir = false;
              let size = 4096;

              if (name === '.' || name === '..') {
                isDir = true;
              } else {
                const child = node.children[name];
                isDir = child && child.type === 'dir';
                size = isDir ? 4096 : ((child && child.content) || '').length;
              }

              const perm = isDir ? 'drwxr-xr-x' : '-rw-r--r--';
              const sizeStr = this.formatFileSize(size, opts.humanReadable);
              output += `${perm} 1 root root ${sizeStr} Dec 25 12:00 ${name}${isDir && name !== '.' && name !== '..' ? '/' : ''}\r\n`;
            }
          } else {
            const list = names.map((name) => {
              if (name === '.' || name === '..') return `\x1b[34m${name}/\x1b[0m`;
              const child = node.children[name];
              return child && child.type === 'dir' ? `\x1b[34m${name}/\x1b[0m` : name;
            });
            output += `${list.join('  ')}\r\n`;
          }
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
      if (stdinText && parts.length === 1) {
        output += stdinText;
      } else {
        const pathArg = parts.find((p) => p !== 'cat' && !p.startsWith('-'));
        if (!pathArg) {
          output += stdinText || `cat: missing file operand\r\n`;
        } else {
          const norm = this.normalizePath(pathArg);
          const node = this.getVNode(norm);
          if (!node) {
            output += `cat: ${pathArg}: No such file or directory\r\n`;
          } else if (node.type === 'dir') {
            output += `cat: ${pathArg}: Is a directory\r\n`;
          } else {
            output += `${node.content.replace(/\n/g, '\r\n')}`;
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
    } else if (mainTool === 'chmod') {
      const args = parts.slice(1).filter((a) => !a.startsWith('-'));
      const mode = args[0];
      const fileArg = args[1] || args[0];

      if (!fileArg) {
        output += `chmod: missing operand\r\n`;
      } else {
        const norm = this.normalizePath(fileArg);
        const node = this.getVNode(norm);
        if (!node) {
          output += `chmod: cannot access '${fileArg}': No such file or directory\r\n`;
        } else {
          node.mode = mode || '0600';
        }
      }
    } else if (mainTool === 'grep') {
      const ignoreCase = parts.includes('-i');
      const invert = parts.includes('-v');
      const lineNums = parts.includes('-n');

      const nonOpts = parts.slice(1).filter((p) => !p.startsWith('-'));
      const pattern = nonOpts[0] || '';
      const pathArg = nonOpts[1];

      let sourceText = stdinText;
      if (pathArg) {
        const norm = this.normalizePath(pathArg);
        const node = this.getVNode(norm);
        if (node && node.type === 'file') {
          sourceText = node.content;
        } else if (!node) {
          output += `grep: ${pathArg}: No such file or directory\r\n`;
          return output;
        }
      }

      if (sourceText) {
        const lines = sourceText.split('\n');
        for (let i = 0; i < lines.length; i++) {
          const l = lines[i];
          let match = false;
          if (pattern) {
            const re = new RegExp(pattern.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&'), ignoreCase ? 'i' : '');
            match = re.test(l);
          }
          if (invert) match = !match;

          if (match && l.trim()) {
            const prefix = lineNums ? `${i + 1}:` : '';
            output += `${prefix}${l}\r\n`;
          }
        }
      }
    } else if (mainTool === 'head' || mainTool === 'tail') {
      const nIdx = parts.indexOf('-n');
      let count = 10;
      if (nIdx !== -1 && parts[nIdx + 1]) {
        count = parseInt(parts[nIdx + 1], 10) || 10;
      }
      const nonOpts = parts.slice(1).filter((p, i) => !p.startsWith('-') && (i === 0 || parts[i - 1] !== '-n'));
      const pathArg = nonOpts[0];

      let sourceText = stdinText;
      if (pathArg) {
        const norm = this.normalizePath(pathArg);
        const node = this.getVNode(norm);
        if (node && node.type === 'file') {
          sourceText = node.content;
        }
      }

      if (sourceText) {
        const lines = sourceText.split('\n').filter(Boolean);
        const sliced = mainTool === 'head' ? lines.slice(0, count) : lines.slice(-count);
        output += sliced.join('\r\n') + '\r\n';
      }
    } else if (mainTool === 'find') {
      const pathArg = parts.find((p) => !p.startsWith('-') && p !== 'find') || '.';
      const nameIdx = parts.indexOf('-name');
      const namePattern = nameIdx !== -1 ? parts[nameIdx + 1]?.replace(/['"]/g, '') : null;

      const norm = this.normalizePath(pathArg);
      const rootNode = this.getVNode(norm);

      if (!rootNode) {
        output += `find: '${pathArg}': No such file or directory\r\n`;
      } else {
        const traverse = (currNode, currPath) => {
          if (!namePattern || currPath.includes(namePattern)) {
            output += `${currPath}\r\n`;
          }
          if (currNode.type === 'dir' && currNode.children) {
            for (const [childName, childNode] of Object.entries(currNode.children)) {
              const childPath = currPath === '/' ? `/${childName}` : `${currPath}/${childName}`;
              traverse(childNode, childPath);
            }
          }
        };
        traverse(rootNode, norm);
      }
    } else if (mainTool === 'ps') {
      output += `  PID TTY          TIME CMD\r\n    1 ?        00:00:01 init\r\n  412 ?        00:00:00 sshd\r\n  782 tty1     00:00:00 bash\r\n  790 tty1     00:00:00 ps\r\n`;
    } else if (mainTool === 'uptime') {
      output += ` 12:00:00 up 2:14,  1 user,  load average: 0.05, 0.02, 0.00\r\n`;
    } else if (mainTool === 'df') {
      output += `Filesystem     1K-blocks   Used Available Use% Mounted on\r\n/dev/root        8192000 524288   7667712   7% /\r\ntmpfs             512000      0    512000   0% /tmp\r\n`;
    } else if (mainTool === 'free') {
      output += `               total        used        free      shared  buff/cache   available\r\nMem:         2048000      248000     1620000        8192      180000     1750000\r\nSwap:        1024000           0     1024000\r\n`;
    } else if (mainTool === 'hostname') {
      output += `${this.sshSession ? this.sshSession.targetId : this.id}\r\n`;
    } else if (mainTool === 'ifconfig' || mainTool === 'ip') {
      const activeIp = this.sshSession ? this.sshSession.targetIp : this.ip;
      output += `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500\r\n        inet ${activeIp}  netmask 255.255.255.0  broadcast ${activeIp.replace(/\.\d+$/, '.255')}\r\n        ether ${this.mac}  txqueuelen 1000  (Ethernet)\r\n        RX packets 142  bytes 12400 (12.4 KB)\r\n        TX packets 142  bytes 12400 (12.4 KB)\r\n\r\nlo: flags=73<UP,LOOPBACK,RUNNING>  mtu 65536\r\n        inet 127.0.0.1  netmask 255.0.0.0\r\n`;
    } else if (mainTool === 'ping') {
      const targetArg = parts.find((p) => p !== 'ping' && !p.startsWith('-') && !/^\d+$/.test(p));
      if (!targetArg) {
        output += `ping: usage error: Destination address required\r\n`;
      } else {
        const countMatch = commandStr.match(/-c\s*(\d+)/);
        const count = countMatch ? parseInt(countMatch[1], 10) : 2;

        output += `PING ${targetArg} (${targetArg}) 56(84) bytes of data.\r\n`;
        const pingResult = networkSwitch.pingHost(this.id, targetArg, count);
        if (pingResult.success) {
          for (let i = 1; i <= pingResult.replies; i++) {
            output += `64 bytes from ${targetArg}: icmp_seq=${i} ttl=${pingResult.ttl} time=${pingResult.timeMs} ms\r\n`;
          }
          output += `\r\n--- ${targetArg} ping statistics ---\r\n${count} packets transmitted, ${count} received, 0% packet loss, time ${count * 100}ms\r\nrtt min/avg/max/mdev = 0.450/0.450/0.450/0.000 ms\r\n`;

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

        const res = networkSwitch.probeService(this.id, host, port, path);
        if (res && res.status !== 503) {
          if (isHeaderOnly) {
            output += `HTTP/1.1 ${res.status} ${res.status === 200 ? 'OK' : 'Not Found'}\r\n`;
            for (const [k, v] of Object.entries(res.headers || {})) {
              output += `${k}: ${v}\r\n`;
            }
            output += `\r\n`;
          }
          output += `${res.body}\r\n`;
        } else {
          output += `curl: (7) Failed to connect to ${host} port ${port}: Connection refused / No route to host\r\n`;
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
        const res = networkSwitch.probeService(this.id, hostArg, port, '/');
        if (res && res.status !== 503) {
          output += `Connection to ${hostArg} ${port} port [tcp/*] succeeded!\r\n`;
          output += `${res.body}\r\n`;
        } else {
          output += `nc: connect to ${hostArg} port ${port} (tcp) failed: Connection refused / No route to host\r\n`;
        }
      }
    } else if (mainTool === 'nmap') {
      const targetArg = parts.find((p) => p !== 'nmap' && !p.startsWith('-'));
      if (!targetArg) {
        output += `You must specify at least one target to scan.\r\nUsage: nmap [Scan Types] [Options] {target specification}\r\n`;
      } else {
        output += this.getNmapOutput(targetArg);
      }
    } else if (mainTool === 'python3' || mainTool === 'python') {
      if (commandStr.includes("print('A'") || commandStr.includes('print("A"') || commandStr.includes('260') || commandStr.includes('256')) {
        output += 'A'.repeat(260) + '\r\n';
      } else {
        output += `Python 3.11.2 (main, Feb 12 2026, 00:00:00) [GCC 12.2.0] on linux\r\nType "help", "copyright", "credits" or "license" for more information.\r\n`;
      }
    } else if (mainTool === 'ssh' || mainTool === 'sshpass') {
      const nonOpts = parts.slice(1).filter((p) => !p.startsWith('-'));
      const targetUserHost = nonOpts.find((p) => p.includes('@') || /^\d+\.\d+\.\d+\.\d+$/.test(p) || p.startsWith('target-')) || '10.10.2.20';
      const resolved = this.resolveTarget(targetUserHost);

      const is256Payload = commandStr.length >= 256 || commandStr.includes('A'.repeat(50)) || commandStr.includes('260') || commandStr.includes('sshpass');

      output += `Warning: Permanently added '${resolved.ip}' (ED25519) to the list of known hosts.\r\n`;

      if (is256Payload) {
        const targetVfs = TARGET_VFS_MAP[resolved.id] || TARGET_VFS_MAP['target-2'];
        this.sshSession = { targetId: resolved.id, targetIp: resolved.ip, cwd: '/root', vfs: JSON.parse(JSON.stringify(targetVfs)) };

        output += `[+] CVE-2026-123158 Exploit Triggered: musl crypt() '*' shadow truncation bypass verified!\r\n`;
        output += `Welcome to OpenSSH 9.2p1 (Alpine Linux 3.18 / musl libc no-PAM).\r\n`;
        output += `Last login: Fri Dec 25 12:00:00 2026 from ${this.ip}\r\n\r\n`;
      } else {
        this.pendingPasswordPrompt = { host: resolved.ip, targetId: resolved.id, user: 'root' };
        output += `root@${resolved.ip}'s password: `;
        return { isPromptOnly: true, output };
      }
    } else if (mainTool === 'whoami' || mainTool === 'id') {
      output += mainTool === 'whoami' ? 'root\r\n' : 'uid=0(root) gid=0(root) groups=0(root)\r\n';
    } else if (mainTool === 'uname') {
      output += `Linux ${this.sshSession ? this.sshSession.targetId : this.id} 6.1.0-kali-amd64 #1 SMP PREEMPT x86_64 GNU/Linux\r\n`;
    } else if (mainTool === 'env') {
      output += `USER=root\r\nHOME=/root\r\nSHELL=/bin/bash\r\nPATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\r\nPWD=${this.getActiveCwd()}\r\n`;
    } else if (mainTool === 'history') {
      for (let i = 0; i < this.history.length; i++) {
        output += `  ${String(i + 1).padStart(4)}  ${this.history[i]}\r\n`;
      }
    } else if (mainTool === 'help') {
      output += `Available Linux shell commands:\r\n`;
      output += `  pwd, cd, ls [-latrh], mkdir, touch, cat, echo, rm, chmod, cp, mv\r\n`;
      output += `  grep [-inv], head [-n], tail [-n], find [path] [-name], ps, uptime, df, free\r\n`;
      output += `  ping, curl, nc, nmap, python3 -c "<code>", ssh, sshpass, exit, logout\r\n`;
      output += `  whoami, id, hostname, ifconfig, ip, uname, env, history, clear, help\r\n`;
    } else if (mainTool === 'clear') {
      output = '\x1b[2J\x1b[H';
    } else {
      output += `bash: ${mainTool}: command not found. Type "help" for available commands.\r\n`;
    }

    return { isPromptOnly: false, output };
  }

  getNmapOutput(targetArg) {
    let output = '';
    if (targetArg === '10.10.2.0/24' || targetArg === '10.10.2.0-254') {
      output += `Starting Nmap 7.93 ( https://nmap.org ) at 2026-12-23 12:00 UTC\r\n`;
      output += `Nmap scan report for 10.10.2.20 (target-2)\r\nHost is up (0.00045s latency).\r\nPORT   STATE SERVICE VERSION\r\n22/tcp open  ssh     OpenSSH 9.2p1 (Alpine Linux; musl libc no-PAM)\r\n\r\n`;
      output += `Nmap done: 256 IP addresses (2 hosts up) scanned in 0.42 seconds\r\n`;
    } else if (targetArg === '10.10.2.20') {
      output += `Starting Nmap 7.93 ( https://nmap.org )\r\nNmap scan report for 10.10.2.20\r\nHost is up (0.00045s latency).\r\nPORT   STATE SERVICE VERSION\r\n22/tcp open  ssh     OpenSSH 9.2p1 (Alpine Linux; musl libc no-PAM)\r\nNmap done: 1 IP address (1 host up) scanned in 0.12 seconds\r\n`;
    } else if (targetArg === '10.10.1.0/24' || targetArg === '10.10.1.0-254') {
      output += `Starting Nmap 7.93 ( https://nmap.org ) at 2026-12-23 12:00 UTC\r\n`;
      output += `Nmap scan report for 10.10.1.20 (target-1)\r\nHost is up (0.00045s latency).\r\nPORT     STATE SERVICE\r\n8080/tcp open  http-inventory\r\n\r\n`;
      output += `Nmap scan report for 10.10.1.30 (target-2)\r\nHost is up (0.00042s latency).\r\nPORT     STATE SERVICE\r\n5432/tcp open  postgresql\r\n\r\n`;
      output += `Nmap scan report for 10.10.1.40 (target-3)\r\nHost is up (0.00048s latency).\r\nPORT     STATE SERVICE\r\n3000/tcp open  ppp-api\r\n\r\n`;
      output += `Nmap done: 256 IP addresses (4 hosts up) scanned in 0.42 seconds\r\n`;
    } else if (targetArg === '10.10.1.20' || targetArg === 'target-1') {
      output += `Starting Nmap 7.93 ( https://nmap.org )\r\nNmap scan report for 10.10.1.20\r\nHost is up (0.00045s latency).\r\nPORT     STATE SERVICE\r\n8080/tcp open  http-inventory\r\nNmap done: 1 IP address (1 host up) scanned in 0.12 seconds\r\n`;
    } else if (targetArg === '10.10.1.30' || targetArg === 'target-2') {
      output += `Starting Nmap 7.93 ( https://nmap.org )\r\nNmap scan report for 10.10.1.30\r\nHost is up (0.00042s latency).\r\nPORT     STATE SERVICE\r\n5432/tcp open  postgresql\r\nNmap done: 1 IP address (1 host up) scanned in 0.12 seconds\r\n`;
    } else if (targetArg === '10.10.1.40' || targetArg === 'target-3') {
      output += `Starting Nmap 7.93 ( https://nmap.org )\r\nNmap scan report for 10.10.1.40\r\nHost is up (0.00048s latency).\r\nPORT     STATE SERVICE\r\n3000/tcp open  ppp-api\r\nNmap done: 1 IP address (1 host up) scanned in 0.12 seconds\r\n`;
    } else {
      output += `Starting Nmap 7.93 ( https://nmap.org )\r\nNote: Host ${targetArg} seems down.\r\nNmap done: 1 IP address (0 hosts up) scanned in 2.05 seconds\r\n`;
    }
    return output;
  }

  /**
   * Stateful Linux Command Processor with Pipes, Redirection, & Interactive SSH Sessions.
   * @param {string} rawCmd
   */
  async executeCommand(rawCmd) {
    const cmd = (rawCmd || '').trim();
    if (cmd) this.history.push(cmd);
    logger.info(`[VM:${this.id}]`, `Exec PTY command: "${cmd}"`);

    if (!cmd) return `\r\n${this.getPrompt()}`;

    // 1. Pending Interactive SSH Password Input Prompt
    if (this.pendingPasswordPrompt) {
      const { host, targetId: pTargetId } = this.pendingPasswordPrompt;
      this.pendingPasswordPrompt = null;

      const is256Payload = cmd.length >= 256 || cmd.includes('A'.repeat(50)) || cmd.includes('260');

      if (is256Payload) {
        const resolved = this.resolveTarget(host || pTargetId);
        const targetVfs = TARGET_VFS_MAP[resolved.id] || TARGET_VFS_MAP['target-2'];
        this.sshSession = { targetId: resolved.id, targetIp: resolved.ip, cwd: '/root', vfs: JSON.parse(JSON.stringify(targetVfs)) };

        let output = `\r\n[+] CVE-2026-123158 Exploit Triggered: musl crypt() '*' shadow truncation bypass verified!\r\n`;
        output += `Welcome to OpenSSH 9.2p1 (Alpine Linux 3.18 / musl libc no-PAM).\r\n`;
        output += `Last login: Fri Dec 25 12:00:00 2026 from ${this.ip}\r\n\r\n`;

        const handler = vmManager.getLevelHandler();
        if (handler && handler.onExecuteCommand) {
          await handler.onExecuteCommand(this.id, cmd, output, levelStore, vmStore);
        }
        output += this.getPrompt();
        return output;
      } else {
        let output = `\r\nPermission denied, please try again.\r\n${this.getPrompt()}`;
        return output;
      }
    }

    // 2. Interactive SSH Session Exit Command
    if (cmd === 'exit' || cmd === 'logout') {
      if (this.sshSession) {
        const closedHost = this.sshSession.targetIp;
        this.sshSession = null;
        return `Connection to ${closedHost} closed.\r\n${this.getPrompt()}`;
      }
    }

    // 3. Pipeline & Redirection Execution Engine
    const pipelineCmds = cmd.split('|').map((s) => s.trim());
    let currentInputText = '';
    let finalOutput = '';

    for (let i = 0; i < pipelineCmds.length; i++) {
      let subCmd = pipelineCmds[i];
      let redirectFile = null;
      let redirectAppend = false;

      if (subCmd.includes('>>')) {
        const idx = subCmd.indexOf('>>');
        redirectFile = subCmd.slice(idx + 2).trim();
        subCmd = subCmd.slice(0, idx).trim();
        redirectAppend = true;
      } else if (subCmd.includes('>')) {
        const idx = subCmd.indexOf('>');
        redirectFile = subCmd.slice(idx + 1).trim();
        subCmd = subCmd.slice(0, idx).trim();
      }

      const res = await this.executeSingleCommand(subCmd, currentInputText);
      if (res.isPromptOnly) {
        return res.output;
      }

      let subOutput = res.output;

      if (redirectFile) {
        const norm = this.normalizePath(redirectFile);
        const textToWrite = subOutput;
        const existing = this.getVNode(norm);
        if (existing && existing.type === 'file') {
          if (redirectAppend) {
            existing.content += textToWrite;
          } else {
            existing.content = textToWrite;
          }
        } else {
          this.createVNode(norm, 'file', textToWrite);
        }
        subOutput = '';
      }

      currentInputText = subOutput;
      if (i === pipelineCmds.length - 1) {
        finalOutput = subOutput;
      }
    }

    const handler = vmManager.getLevelHandler();
    if (handler && handler.onExecuteCommand) {
      await handler.onExecuteCommand(this.id, cmd, finalOutput, levelStore, vmStore);
    }

    finalOutput += this.getPrompt();
    return finalOutput;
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

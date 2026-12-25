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

/**
 * Encapsulated VirtualHost model representing a virtual Linux machine instance on the network sandbox.
 * Manages VFS hierarchy, shell prompt state, path normalization, and interactive SSH sessions.
 */
export class VirtualHost {
  constructor(nodeConfig) {
    this.id = nodeConfig.id;
    this.name = nodeConfig.name || nodeConfig.id;
    this.role = nodeConfig.role || 'target';
    this.ip = nodeConfig.ip;
    this.mac = nodeConfig.mac;
    this.accessible = !!nodeConfig.accessible;
    this.blackBox = !!nodeConfig.blackBox;
    this.exposedPort = nodeConfig.exposedPort ? parseInt(nodeConfig.exposedPort, 10) : null;
    this.serviceName = nodeConfig.serviceName || null;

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
                content: `127.0.0.1\tlocalhost\n10.10.1.10\tattacker-1\n10.10.1.20\ttarget-1\n10.10.1.30\ttarget-2-db\n10.10.1.40\ttarget-3\n10.10.2.20\ttarget-2\n`,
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

  get isAttacker() {
    return this.role === 'attacker';
  }

  get isTarget() {
    return this.role === 'target';
  }

  hasExposedPort(port) {
    if (!port) return false;
    return this.exposedPort === parseInt(port, 10);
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

  startSshSession(targetId, targetIp) {
    const targetVfs = TARGET_VFS_MAP[targetId] || TARGET_VFS_MAP['target-2'];
    this.sshSession = {
      targetId,
      targetIp,
      cwd: '/root',
      vfs: JSON.parse(JSON.stringify(targetVfs)),
    };
  }

  closeSshSession() {
    if (this.sshSession) {
      const closedIp = this.sshSession.targetIp;
      this.sshSession = null;
      return closedIp;
    }
    return null;
  }
}

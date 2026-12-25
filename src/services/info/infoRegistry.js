import { logger } from '@/services/logger.js';

export const globalInfoRegistry = {
  ping: {
    title: 'ping (ICMP Echo Diagnostic Utility)',
    category: 'Network Tool',
    description: 'A ubiquitous network administration and diagnostic utility that uses ICMP (Internet Control Message Protocol) echo request packets to verify L3 IP reachability and measure round-trip latency to destination hosts.',
    details: [
      {
        summary: 'Protocol',
        explanation: 'ping operates at Layer 3 (Network Layer) of the OSI model using ICMP Type 8 (Echo Request) and Type 0 (Echo Reply).\n\nThe operating system computes the exact round-trip time (RTT) and calculates packet loss percentages from ICMP headers.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Internet_Control_Message_Protocol',
        wikiTitle: 'Internet Control Message Protocol',
      },
      {
        summary: 'Security Context',
        explanation: 'In security auditing, ping sweeps are used to identify active hosts on a network segment.\n\nPerimeter firewalls frequently drop ICMP Echo packets to prevent automated scanning. Internal subnets often leave ICMP enabled for health monitoring.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Ping_(networking_utility)',
        wikiTitle: 'Ping (Networking Utility)',
      },
      {
        summary: 'Usage',
        explanation: '# Test single host reachability (4 packets)\n`ping -c 4 <target-ip>`\n\n# Fast ICMP ping interval (0.2s)\n`ping -i 0.2 <target-ip>`\n\n# Custom payload byte size (1000B)\n`ping -s 1000 <target-ip>`',
        wikiUrl: 'https://en.wikipedia.org/wiki/Traceroute',
        wikiTitle: 'Traceroute (Diagnostic Utility)',
      },
    ],
  },

  nmap: {
    title: 'nmap (Network Mapper Scanner)',
    category: 'Network Tool',
    description: 'An industry-standard open source security scanner used for network discovery, host liveness sweeps, TCP/UDP port auditing, and OS/service version fingerprinting across CIDR ranges.',
    details: [
      {
        summary: 'Ping Sweeps',
        explanation: 'Executing `nmap -sn <subnet-range>` performs a host discovery sweep across a CIDR network block without scanning individual ports.\n\nnmap transmits ICMP echo requests, TCP SYN/ACK probes to common ports, and ARP requests to discover active IP addresses.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Nmap',
        wikiTitle: 'Nmap Security Scanner',
      },
      {
        summary: 'Port Scanning',
        explanation: 'nmap audits listening TCP ports by transmitting TCP SYN packets (half-open scan) or completing full TCP 3-way handshakes.\n\nOpen ports respond with `SYN-ACK`, closed ports reply with `RST`, and filtered ports produce no response due to firewall rules.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Port_scanner',
        wikiTitle: 'Port Scanner Mechanics',
      },
      {
        summary: 'Usage',
        explanation: '# Fast ping sweep across subnet range (no port scan)\n`nmap -sn 192.168.1.0/24`\n\n# Default TCP port scan on target host\n`nmap 192.168.1.50`\n\n# Service version & OS detection\n`nmap -sV -O 192.168.1.50`\n\n# Fast scan top 100 ports\n`nmap -F 192.168.1.50`',
      },
    ],
  },

  curl: {
    title: 'curl (Command Line HTTP Client)',
    category: 'Network Tool',
    description: 'A ubiquitous command-line utility for transferring data with URL syntax. Supports HTTP, HTTPS, FTP, and REST API probing with custom headers, user-agents, and HTTP methods.',
    details: [
      {
        summary: 'HTTP Headers',
        explanation: 'Executing `curl -i http://<target-ip>:<port>/` issues an HTTP GET request to the target web daemon.\n\nIt prints the HTTP status line, response headers (Server, Content-Type), and payload body. Header inspection is a fundamental step in service banner grabbing.',
        wikiUrl: 'https://en.wikipedia.org/wiki/cURL',
        wikiTitle: 'cURL Utility',
      },
      {
        summary: 'REST APIs',
        explanation: 'Security analysts use curl to probe REST API endpoints, inspect JSON responses, and test unauthenticated diagnostic routes (e.g. `/info`, `/status`).',
        wikiUrl: 'https://en.wikipedia.org/wiki/Hypertext_Transfer_Protocol',
        wikiTitle: 'Hypertext Transfer Protocol (HTTP)',
      },
      {
        summary: 'Usage',
        explanation: '# Print HTTP response headers & body\n`curl -i http://target.local:8080/`\n\n# Send JSON POST payload\n`curl -X POST -H "Content-Type: application/json" -d \'{"user":"admin"}\' http://target.local/api`\n\n# Follow HTTP 301/302 redirects\n`curl -L http://target.local/`\n\n# Verbose request & response trace\n`curl -v http://target.local/`',
      },
    ],
  },

  nc: {
    title: 'nc / Netcat (Networking Swiss Army Knife)',
    category: 'Network Tool',
    description: 'A versatile networking utility for reading from and writing to network sockets across TCP or UDP protocols. Widely used for port probing, raw banner grabbing, and socket connection testing.',
    details: [
      {
        summary: 'Socket Streams',
        explanation: 'Netcat opens a bidirectional TCP or UDP stream directly to a destination IP address and port (`nc -v <target-ip> <port>`).\n\nThis allows penetration testers to interact directly with raw network protocols such as HTTP, SMTP, SSH, or custom daemons.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Netcat',
        wikiTitle: 'Netcat Utility',
      },
      {
        summary: 'Port Probing',
        explanation: 'Using `nc -z -v <target-ip> <port>` instructs Netcat to operate in zero-I/O mode.\n\nIt attempts to open a TCP connection to the specified port and immediately closes the socket upon success, confirming port availability without sending data payload.',
      },
      {
        summary: 'Usage',
        explanation: '# Connect to TCP socket in verbose mode\n`nc -v 192.168.1.50 8080`\n\n# Zero-I/O port scan range (ports 20-80)\n`nc -z -v 192.168.1.50 20-80`\n\n# Listen on local port\n`nc -lvp 4444`\n\n# Send raw HTTP payload stream\n`echo "GET / HTTP/1.0\\r\\n\\r\\n" | nc 192.168.1.50 80`',
      },
    ],
  },

  whoami: {
    title: 'whoami (Current User Identity Tool)',
    category: 'System Tool',
    description: 'A standard Unix/Linux command that prints the effective username associated with the current shell session.',
    details: [
      {
        summary: 'User Privilege Check',
        explanation: 'whoami queries the system call `geteuid()` to resolve the effective user ID (EUID).\n\nSecurity analysts run whoami after executing exploits to confirm elevated `root` (UID 0) access.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Whoami',
        wikiTitle: 'Whoami (Unix Command)',
      },
      {
        summary: 'Usage',
        explanation: '# Print effective username\n`whoami`\n\n# Display detailed UID/GID and groups\n`id`\n\n# Show logged-in users\n`who`',
      },
    ],
  },

  '10.10.1.10': {
    title: '10.10.1.10 (Attacker Workstation IP)',
    category: 'Network Identity',
    description: 'The static IPv4 address assigned to your attacker workstation (`attacker-1`) on the isolated `10.10.1.0/24` virtual Ethernet network.',
    details: [
      {
        summary: 'Network Interface',
        explanation: 'Assigned to interface `eth0` with subnet mask `255.255.255.0` (/24).\n\nActs as the source IP address for all ICMP pings, nmap sweeps, curl requests, and PTY commands.',
        wikiUrl: 'https://en.wikipedia.org/wiki/IP_address',
        wikiTitle: 'IPv4 Address Specification',
      },
      {
        summary: 'Private Subnet',
        explanation: 'The `10.0.0.0/8` CIDR address block is reserved by IANA under RFC 1918 for private local area networks (LANs).\n\nThese IP addresses are non-routable over the public internet.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Private_network',
        wikiTitle: 'Private Network (RFC 1918)',
      },
    ],
  },

  '10.10.1.20': {
    title: '10.10.1.20 (Target Host Node 1)',
    category: 'Network Identity',
    description: 'Target node IPv4 address (`target-1`) on the `10.10.1.0/24` virtual Ethernet network.',
    details: [
      {
        summary: 'Web Daemon',
        explanation: 'Runs an HTTP web daemon on TCP port 8080.\n\nServes as a target for network discovery in Level 1 and unauthenticated service exploitation in Level 2.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Web_server',
        wikiTitle: 'Web Server Architecture',
      },
    ],
  },

  '10.10.1.30': {
    title: '10.10.1.30 (Target Host Node 2)',
    category: 'Network Identity',
    description: 'Target node IPv4 address (`target-2` / `db-vault-node`) on the `10.10.1.0/24` virtual Ethernet network.',
    details: [
      {
        summary: 'PostgreSQL Database',
        explanation: 'Runs an open PostgreSQL relational database daemon listening on standard TCP port 5432.',
        wikiUrl: 'https://en.wikipedia.org/wiki/PostgreSQL',
        wikiTitle: 'PostgreSQL RDBMS',
      },
    ],
  },

  '10.10.1.40': {
    title: '10.10.1.40 (Target Host Node 3)',
    category: 'Network Identity',
    description: 'Target node IPv4 address (`target-3` / `internal-api-node`) on the `10.10.1.0/24` virtual Ethernet network.',
    details: [
      {
        summary: 'Node.js API',
        explanation: 'Runs an internal Node.js REST API service listening on TCP port 3000.',
        wikiUrl: 'https://en.wikipedia.org/wiki/REST',
        wikiTitle: 'Representational State Transfer (REST)',
      },
    ],
  },

  '10.10.1.0/24': {
    title: '10.10.1.0/24 (Virtual Subnet CIDR Block)',
    category: 'Network Topology',
    description: 'Classless Inter-Domain Routing (CIDR) notation for an air-gapped, isolated 256-address virtual Ethernet subnet spanning `10.10.1.0` through `10.10.1.255`.',
    details: [
      {
        summary: 'Subnet Mask',
        explanation: 'A `/24` prefix corresponds to a 24-bit subnet mask (`255.255.255.0`).\n\nIt defines 256 total IP addresses, with 254 usable host addresses (`10.10.1.1` to `10.10.1.254`).',
        wikiUrl: 'https://en.wikipedia.org/wiki/Classless_Inter-Domain_Routing',
        wikiTitle: 'Classless Inter-Domain Routing (CIDR)',
      },
      {
        summary: 'Sandbox Isolation',
        explanation: 'The virtual subnet runs entirely inside browser client memory over a virtual L2/L3 Ethernet switch without WAN gateways or public internet exposure.',
      },
    ],
  },

  '8080': {
    title: 'Port 8080 (TCP Alternative HTTP Service)',
    category: 'Service Endpoint',
    description: 'An alternative TCP port standard commonly used for development web services, HTTP proxy daemons, and administrative REST endpoints.',
    details: [
      {
        summary: 'Port Standards',
        explanation: 'Port 8080 is assigned by IANA as an alternative to default HTTP port 80.\n\nDevelopment application servers (Tomcat, Spring, Node.js) frequently listen on 8080.',
        wikiUrl: 'https://en.wikipedia.org/wiki/List_of_TCP_and_UDP_port_numbers',
        wikiTitle: 'List of TCP and UDP Port Numbers',
      },
      {
        summary: 'Security Context',
        explanation: 'Development web daemons deployed on port 8080 are sometimes deployed without proper authentication middleware, exposing internal diagnostic endpoints.',
      },
    ],
  },

  '5432': {
    title: 'Port 5432 (PostgreSQL Database Port)',
    category: 'Service Endpoint',
    description: 'The standard TCP listening port for the PostgreSQL relational database management system.',
    details: [
      {
        summary: 'PostgreSQL Protocol',
        explanation: 'Listens for client SQL socket connections over TCP port 5432.\n\nDatabase daemons should be restricted to local loopback or protected internal subnets.',
        wikiUrl: 'https://en.wikipedia.org/wiki/PostgreSQL',
        wikiTitle: 'PostgreSQL RDBMS',
      },
    ],
  },

  '3000': {
    title: 'Port 3000 (Node.js REST API Port)',
    category: 'Service Endpoint',
    description: 'A popular default TCP port used by Node.js, Express, and React development servers.',
    details: [
      {
        summary: 'Node.js Endpoint',
        explanation: 'Commonly used in modern web architectures to serve JSON REST API endpoints.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Node.js',
        wikiTitle: 'Node.js JavaScript Runtime',
      },
    ],
  },

  'Black-Box Target': {
    title: 'Black-Box Penetration Testing',
    category: 'Cybersecurity Methodology',
    description: 'A security assessment methodology where the penetration tester has no prior internal credentials, source code, or network diagrams before testing.',
    details: [
      {
        summary: 'Methodology',
        explanation: 'Simulates a real-world external adversary.\n\nSecurity auditors progress through Reconnaissance $\\rightarrow$ Enumeration $\\rightarrow$ Exploitation $\\rightarrow$ Proof Verification.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Black-box_testing',
        wikiTitle: 'Black-Box Testing',
      },
    ],
  },

  Flag: {
    title: 'Capture The Flag (CTF) Proof Artifact',
    category: 'Proof of Compromise',
    description: 'A cryptographic or formatted secret string stored inside a target system or service response that proves unauthorized access or successful exploitation.',
    details: [
      {
        summary: 'Artifact Format',
        explanation: 'Formatted proof string e.g. `FLAG{n3tw0rk_r3c0n_d1scov3ry_9a2f}`.\n\nSubmitted to the objective HUD verifier to validate level completion.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Capture_the_flag_(cybersecurity)',
        wikiTitle: 'Capture The Flag (Cybersecurity)',
      },
    ],
  },

  ssh: {
    title: 'ssh (Secure Shell Protocol & Client)',
    category: 'Network Tool & Protocol',
    description: 'An encrypted network protocol and CLI utility for establishing secure remote terminal sessions. Supports password authentication as well as asymmetric key authentication (RSA, ED25519).',
    details: [
      {
        summary: 'Protocol & Auth',
        explanation: 'Operates over TCP port 22 to establish encrypted shell sessions.\n\nSupports public-key authentication (RSA, ED25519) and password-based authentication.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Secure_Shell',
        wikiTitle: 'Secure Shell Protocol',
      },
      {
        summary: 'Security Context',
        explanation: 'Even when an SSH server is configured for key-based login, leaving password authentication enabled (or shadow password checking active) leaves the server vulnerable if the underlying C-library or crypt verification logic has bugs.\n\nA well-secured key configuration does not prevent exploitation if password fallback authentication remains exposed.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Password_authentication',
        wikiTitle: 'Password Authentication',
      },
      {
        summary: 'Usage',
        explanation: '# Connect to remote SSH host with password authentication\n`ssh root@10.10.2.20`\n\n# Non-interactive password authentication\n`sshpass -p <password> ssh root@10.10.2.20`\n\n# Authenticate with private key file\n`ssh -i id_rsa root@10.10.2.20`',
      },
    ],
  },

  chmod: {
    title: 'chmod (File Permission Modifier)',
    category: 'System Tool',
    description: 'A standard Unix/Linux system utility used to modify file system access mode bits and permission attributes.',
    details: [
      {
        summary: 'Mode Bits',
        explanation: 'Mode `600` grants read and write permissions exclusively to the file owner while denying access to group and other users.\n\nRequired by SSH clients for RSA private key files.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Chmod',
        wikiTitle: 'chmod (Unix Command)',
      },
      {
        summary: 'Usage',
        explanation: '# Restrict private key file permissions for SSH\n`chmod 600 id_rsa`\n\n# Make script executable\n`chmod +x script.sh`',
      },
    ],
  },

  '10.10.2.0/24': {
    title: '10.10.2.0/24 (Secondary Internal Subnet)',
    category: 'Network Topology',
    description: 'An internal, secondary 256-address virtual Ethernet CIDR block reachable via network pivoting.',
    details: [
      {
        summary: 'Subnet Range',
        explanation: 'Defines usable host IP addresses from 10.10.2.1 through 10.10.2.254 under netmask 255.255.255.0 (/24).\n\nHosts on this subnet require network pivoting or internal routing.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Subnetwork',
        wikiTitle: 'IP Subnetting',
      },
    ],
  },

  python3: {
    title: 'python3 (Python 3 Interpreter)',
    category: 'System Tool',
    description: 'A high-level programming language and command-line interpreter equipped with standard cryptographic and string manipulation utilities.',
    details: [
      {
        summary: 'Usage',
        explanation: '# Execute inline Python script\n`python3 -c \'print("A"*300)\'`',
        wikiUrl: 'https://en.wikipedia.org/wiki/Python_(programming_language)',
        wikiTitle: 'Python Programming Language',
      },
    ],
  },

  'cve-2026-123158': {
    title: 'CVE-2026-123158 (SSHole Auth Bypass)',
    category: 'Vulnerability',
    description: 'An authentication bypass vulnerability in OpenSSH builds compiled against musl libc without PAM where oversized password strings match passwordless shadow account hashes.',
    details: [
      {
        summary: 'Mechanism',
        explanation: 'In musl libc without PAM, passing passwords exceeding 256 bytes causes `crypt()` to return `*` instead of NULL.\n\nBecause `/etc/shadow` uses `*` for active passwordless accounts (such as SSH-key-only users), OpenSSH\'s constant-time check evaluates `*` == `*` as true and grants shell access.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Crypt_(C)',
        wikiTitle: 'crypt (C library function)',
        nistUrl: 'https://nvd.nist.gov/vuln/detail/cve-2026-123158',
        nistTitle: 'NVD CVE-2026-123158 Detail',
      },
      {
        summary: 'Impact',
        explanation: 'Allows unauthenticated remote attackers to bypass SSH password verification and gain root shell access by sending a 256+ character password payload.',
        nistUrl: 'https://nvd.nist.gov/vuln/detail/cve-2026-123158',
        nistTitle: 'NVD CVE-2026-123158 Detail',
      },
    ],
  },

  musl: {
    title: 'musl libc (Standard C Library)',
    category: 'Operating System',
    description: 'An ultra-lightweight standard C library implementation standard on Alpine Linux systems.',
    details: [
      {
        summary: 'crypt() Bug',
        explanation: 'In musl versions without PAM, passing passwords longer than 256 bytes causes `crypt()` to return `*` instead of NULL.\n\nBecause `/etc/shadow` uses `*` for active passwordless accounts (such as SSH-key-only users), OpenSSH\'s constant-time check evaluates `*` == `*` as true and grants shell access.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Musl',
        wikiTitle: 'musl C Library',
      },
    ],
  },

  '10.10.2.20': {
    title: '10.10.2.20 (Internal Alpine Target Node)',
    category: 'Network Identity',
    description: 'Target node IPv4 address (`target-2` / `alpine-sshole-node`) on secondary internal subnet 10.10.2.0/24.',
    details: [
      {
        summary: 'Services',
        explanation: 'Runs OpenSSH 9.2p1 (musl/alpine build) on TCP port 22.',
      },
    ],
  },
};

const keyAliases = {
  netcat: 'nc',
  id: 'whoami',
  '22': 'ssh',
  'target-1': '10.10.1.20',
  'target-2': '10.10.1.30',
  'target-3': '10.10.1.40',
  'attacker-1': '10.10.1.10',
};

/**
 * Resolves an info entry by key from global registry or level definitions.
 */
export function getInfoEntry(key, levelData = null) {
  if (!key) return null;
  const lookupKey = keyAliases[key] || key;

  if (globalInfoRegistry[lookupKey]) {
    return globalInfoRegistry[lookupKey];
  }

  if (levelData && levelData.infoEntries) {
    const raw = levelData.infoEntries[lookupKey] || levelData.infoEntries[key];
    if (raw) {
      if (Array.isArray(raw.details)) {
        return {
          ...raw,
          details: raw.details.map((d, i) => {
            if (typeof d === 'string') {
              return {
                summary: 'Usage',
                explanation: d,
              };
            }
            return d;
          }),
        };
      }
      return raw;
    }
  }

  return null;
}

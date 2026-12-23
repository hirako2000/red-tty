import { logger } from '@/services/logger.js';

export const globalInfoRegistry = {
  ping: {
    title: 'ping (ICMP Echo Diagnostic Utility)',
    category: 'Network Tool',
    description: 'A ubiquitous network administration and diagnostic utility that uses ICMP (Internet Control Message Protocol) echo request packets to verify L3 IP reachability and measure round-trip latency to destination hosts.',
    details: [
      {
        summary: 'Protocol',
        explanation: 'ping operates at Layer 3 (Network Layer) of the OSI model using ICMP Type 8 (Echo Request) and Type 0 (Echo Reply). The sender encapsulates an ICMP header with sequence numbers and timestamps into an IPv4 datagram. When the destination host receives an Echo Request, its kernel network stack responds with an Echo Reply datagram. The sender measures the exact round-trip time (RTT) and calculates packet loss percentages.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Internet_Control_Message_Protocol',
        wikiTitle: 'Internet Control Message Protocol',
      },
      {
        summary: 'Security Context',
        explanation: 'In security auditing, ping sweeps are used to identify active hosts on a network segment. Network administrators frequently configure perimeter firewalls and local OS firewalls to drop incoming ICMP Echo packets to prevent automated scanning. However, internal enterprise subnets often leave ICMP enabled for internal telemetry and health monitoring.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Ping_(networking_utility)',
        wikiTitle: 'Ping (Networking Utility)',
      },
      {
        summary: 'Usage',
        explanation: 'Common real-world CLI execution options:\n• Test single host liveness: ping -c 4 <target-ip>\n• Fast ICMP ping interval (0.2s): ping -i 0.2 <target-ip>\n• Custom payload byte size (1000B): ping -s 1000 <target-ip>\nUsed across penetration testing labs to verify L3 routing and host reachability on virtual subnets.',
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
        explanation: 'Executing `nmap -sn <subnet-range>` performs a host discovery sweep across a CIDR network block without scanning individual ports. nmap transmits ICMP echo requests, TCP SYN/ACK probes to common ports (80/443), and ARP requests to discover active IP addresses efficiently across the entire IP range.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Nmap',
        wikiTitle: 'Nmap Security Scanner',
      },
      {
        summary: 'Port Scanning',
        explanation: 'nmap audits listening TCP ports by transmitting TCP SYN packets (half-open scan) or completing full TCP 3-way handshakes (connect scan). Open ports respond with `SYN-ACK`, closed ports reply with `RST` (reset), and filtered ports produce no response due to firewall rules.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Port_scanner',
        wikiTitle: 'Port Scanner Mechanics',
      },
      {
        summary: 'Usage',
        explanation: 'Common real-world CLI execution options:\n• Fast ping sweep (no port scan): nmap -sn 192.168.1.0/24\n• Default TCP port scan: nmap 192.168.1.50\n• Service version & OS detection: nmap -sV -O 192.168.1.50\n• Fast top 100 ports scan: nmap -F 192.168.1.50\nUsed across security labs for host discovery and TCP port auditing.',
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
        explanation: 'Executing `curl -i http://<target-ip>:<port>/` issues an HTTP GET request to the target web daemon and prints both the HTTP status line, response headers (Server, Content-Type, Access-Control), and response payload body. Header inspection is a fundamental step in service banner grabbing.',
        wikiUrl: 'https://en.wikipedia.org/wiki/cURL',
        wikiTitle: 'cURL Utility',
      },
      {
        summary: 'REST APIs',
        explanation: 'Security analysts use curl to probe REST API endpoints, inspect JSON responses, test unauthenticated diagnostic routes (e.g. `/info`, `/status`), and detect misconfigured backend web servers.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Hypertext_Transfer_Protocol',
        wikiTitle: 'Hypertext Transfer Protocol (HTTP)',
      },
      {
        summary: 'Usage',
        explanation: 'Common real-world CLI execution options:\n• Print HTTP headers & body: curl -i http://target.local:8080/\n• Send JSON POST payload: curl -X POST -H "Content-Type: application/json" -d \'{"user":"admin"}\' http://target.local/api\n• Follow HTTP 301/302 redirects: curl -L http://target.local/\n• Verbose request/response trace: curl -v http://target.local/\nUsed across security labs for service banner grabbing and API endpoint testing.',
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
        explanation: 'Netcat opens a bidirectional TCP or UDP stream directly to a destination IP address and port (`nc -v <target-ip> <port>`). This allows penetration testers to interact directly with raw network protocols such as HTTP, SMTP, SSH, or custom daemons.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Netcat',
        wikiTitle: 'Netcat Utility',
      },
      {
        summary: 'Port Probing',
        explanation: 'Using `nc -z -v <target-ip> <port>` instructs Netcat to operate in zero-I/O mode. It attempts to open a TCP connection to the specified port and immediately closes the socket upon success, confirming port availability without sending data payload.',
      },
      {
        summary: 'Usage',
        explanation: 'Common real-world CLI execution options:\n• Connect to TCP socket: nc -v 192.168.1.50 8080\n• Zero-I/O port scan: nc -z -v 192.168.1.50 20-80\n• Listen on local port: nc -lvp 4444\n• Send raw HTTP payload: echo "GET / HTTP/1.0\\r\\n\\r\\n" | nc 192.168.1.50 80\nUsed across security labs for socket testing, banner grabbing, and port verification.',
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
        explanation: 'whoami queries the system call `geteuid()` to resolve the effective user ID (EUID). Security analysts run whoami after executing exploits to confirm elevated `root` (UID 0) access.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Whoami',
        wikiTitle: 'Whoami (Unix Command)',
      },
      {
        summary: 'Usage',
        explanation: 'Common real-world CLI execution options:\n• Print effective username: whoami\n• Display detailed UID/GID and groups: id\n• Show logged-in users: who or w\nUsed across labs to verify current shell user privileges.',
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
        explanation: 'Assigned to interface `eth0` with subnet mask `255.255.255.0` (/24). Acts as the source IP address for all ICMP pings, nmap sweeps, curl requests, and PTY commands.',
        wikiUrl: 'https://en.wikipedia.org/wiki/IP_address',
        wikiTitle: 'IPv4 Address Specification',
      },
      {
        summary: 'Private Subnet',
        explanation: 'The `10.0.0.0/8` CIDR address block is reserved by IANA under RFC 1918 for private local area networks (LANs). These IP addresses are non-routable over the public internet.',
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
        explanation: 'Runs an HTTP web daemon on TCP port 8080. Serves as a target for network discovery in Level 1 and unauthenticated service exploitation in Level 2.',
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
        explanation: 'A `/24` prefix corresponds to a 24-bit subnet mask (`255.255.255.0`). It defines 256 total IP addresses, with 254 usable host addresses (`10.10.1.1` to `10.10.1.254`).',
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
        explanation: 'Port 8080 is assigned by IANA as an alternative to default HTTP port 80. Development application servers (Tomcat, Spring, Node.js) frequently listen on 8080.',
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
        explanation: 'Listens for client SQL socket connections over TCP port 5432. Database daemons should be restricted to local loopback or protected internal subnets.',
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
        explanation: 'Simulates a real-world external adversary. Security auditors progress through Reconnaissance $\\rightarrow$ Enumeration $\\rightarrow$ Exploitation $\\rightarrow$ Proof Verification.',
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
        explanation: 'Formatted proof string e.g. `FLAG{n3tw0rk_r3c0n_d1scov3ry_9a2f}`. Submitted to the objective HUD verifier to validate level completion.',
        wikiUrl: 'https://en.wikipedia.org/wiki/Capture_the_flag_(cybersecurity)',
        wikiTitle: 'Capture The Flag (Cybersecurity)',
      },
    ],
  },
};

const keyAliases = {
  netcat: 'nc',
  id: 'whoami',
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

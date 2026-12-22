export const level01 = {
  id: 'level-01',
  title: 'Level 1 — Perimeter Discovery & Unauthenticated Service Exposure',
  shortTitle: 'Level 1: Perimeter Discovery',
  difficulty: 'Beginner',
  estimatedTime: '3–7 minutes',
  subnet: '10.10.1.0/24',
  description:
    'You are positioned on an internal virtual testing subnet (10.10.1.0/24). An unknown target host is suspected at 10.10.1.20. Your objective is to discover the host, identify exposed listening services, enumerate unauthenticated diagnostic routes, and exploit the endpoint to retrieve the root flag.',

  nodes: [
    {
      id: 'attacker-1',
      name: 'attacker-1 (kali-lite)',
      role: 'attacker',
      ip: '10.10.1.10',
      mac: '52:54:00:10:10:10',
      accessible: true,
      description: 'Your workstation with interactive terminal access & curated security tooling.',
    },
    {
      id: 'target-1',
      name: 'target-1 (web-debug-node)',
      role: 'target',
      ip: '10.10.1.20',
      mac: '52:54:00:10:10:20',
      accessible: false,
      blackBox: true,
      exposedPort: 8080,
      serviceName: 'HTTP Debug Daemon',
      description: 'Black-box target node running an unauthenticated HTTP diagnostic endpoint on port 8080.',
    },
  ],

  objective: {
    summary: 'Discover target host at 10.10.1.20, probe port 8080, enumerate diagnostic endpoints, and retrieve the proof flag from /root/flag.txt.',
    targetId: 'target-1',
    targetIp: '10.10.1.20',
    targetPort: 8080,
    expectedFlag: 'FLAG{p3rim3t3r_d1scov3ry_b2a79}',
  },

  hints: [
    {
      id: 1,
      title: 'Hint 1: Host Reachability Recon',
      text: 'Start by checking network liveness to the target IP on the virtual subnet using ICMP echo requests: run `ping -c 2 10.10.1.20` in your terminal.',
      toolRef: 'ping',
    },
    {
      id: 2,
      title: 'Hint 2: Service & Port Banner Probe',
      text: 'Probe port 8080 on target host 10.10.1.20 to inspect HTTP headers and endpoint banners: run `curl -i http://10.10.1.20:8080/` or `nc -z -v 10.10.1.20 8080`.',
      toolRef: 'curl',
    },
    {
      id: 3,
      title: 'Hint 3: Diagnostic Route Enumeration',
      text: 'Inspect the endpoints listed in the root HTTP response. Execute `curl` against the diagnostic endpoint (e.g. `/info`) to inspect unauthenticated routes.',
      toolRef: 'curl',
    },
    {
      id: 4,
      title: 'Hint 4: Exploit Unauthenticated Flag Route',
      text: 'Inspect the unauthenticated routes JSON object returned by the diagnostic endpoint. Access the flag route to read `/root/flag.txt`, then copy and submit the flag.',
      toolRef: 'curl',
    },
  ],

  solverSequence: [
    {
      step: 1,
      name: 'Verify Host Liveness (ICMP Echo)',
      command: 'ping -c 2 10.10.1.20',
      hintCommand: 'ping -c 2 <target-ip>',
      explanation: 'Send ICMP echo request packets to verify destination target node is reachable on the virtual subnet.',
      expectedPattern: /64 bytes from 10\.10\.1\.20|bytes from 10\.10\.1\.20/i,
    },
    {
      step: 2,
      name: 'Inspect Exposed Service (HTTP Banner)',
      command: 'curl -i http://10.10.1.20:8080/',
      hintCommand: 'curl -i http://<target-ip>:<port>/',
      explanation: 'Probe HTTP daemon port on target host to inspect response headers and discover initial public endpoints.',
      expectedPattern: /200 OK|Server: HTTP-Debug|routes: \/status, \/info/i,
    },
    {
      step: 3,
      name: 'Diagnostic Endpoint Exploration',
      command: 'curl http://10.10.1.20:8080/info',
      hintCommand: 'curl http://<target-ip>:<port>/<endpoint>',
      explanation: 'Query the public diagnostic endpoint discovered in Step 2 to enumerate hidden unauthenticated routes.',
      expectedPattern: /unauthenticated_routes|flag/i,
    },
    {
      step: 4,
      name: 'Unauthenticated Flag Extraction',
      command: 'curl http://10.10.1.20:8080/flag',
      hintCommand: 'curl http://<target-ip>:<port>/<discovered-route>',
      explanation: 'Access the unauthenticated route revealed during diagnostic exploration to read the root proof flag.',
      expectedPattern: /FLAG\{p3rim3t3r_d1scov3ry_b2a79\}/,
    },
  ],

  infoEntries: {
    ping: {
      title: 'ping (ICMP Echo Check)',
      category: 'Network Tool',
      description: 'A standard diagnostic tool that uses ICMP (Internet Control Message Protocol) echo request packets to verify network reachability and measure round-trip latency to a destination IP.',
      details: [
        'Protocol: ICMP (Type 8 Echo Request / Type 0 Echo Reply)',
        'Usage in Level 1: `ping -c 2 10.10.1.20` sends 2 test packets to confirm target-1 is online.',
        'Security Context: Administrators often disable ICMP response on public perimeters, but internal OT/IT subnets frequently respond.',
      ],
    },
    nc: {
      title: 'nc / Netcat (TCP/UDP Swiss Army Knife)',
      category: 'Network Tool',
      description: 'A powerful utility for reading from and writing to network connections over TCP or UDP protocols. Commonly used for port scanning, banner grabbing, and raw payload transmission.',
      details: [
        'Usage: `nc 10.10.1.20 8080` opens a raw TCP socket to port 8080.',
        'Port Scan Mode: `nc -z -v 10.10.1.20 8080` tests if port 8080 is listening without sending data.',
      ],
    },
    curl: {
      title: 'curl (Command Line HTTP Client)',
      category: 'Network Tool',
      description: 'A ubiquitous command-line tool for transferring data with URL syntax. Supports HTTP, HTTPS, FTP, and custom REST API endpoints.',
      details: [
        'Usage: `curl -i http://10.10.1.20:8080/` fetches headers and response body.',
        'Payload retrieval: `curl http://10.10.1.20:8080/flag` accesses the unauthenticated debug route.',
      ],
    },
    '10.10.1.10': {
      title: '10.10.1.10 (Attacker Host IP)',
      category: 'Network Identity',
      description: 'The static IPv4 address assigned to your attacker workstation (`attacker-1`) on the isolated `10.10.1.0/24` virtual Ethernet network.',
      details: [
        'Interface: eth0',
        'Subnet Mask: 255.255.255.0 (/24)',
        'Role: Source machine for recon and exploit execution.',
      ],
    },
    '10.10.1.20': {
      title: '10.10.1.20 (Target Host IP)',
      category: 'Network Identity',
      description: 'The target IPv4 address on `10.10.1.0/24`. Host is black-box until exploited by retrieving the proof flag.',
      details: [
        'Hostname: target-1',
        'Status: BLACK-BOX (compromised badge unlocks when solved)',
        'Exposed Endpoint: TCP Port 8080',
      ],
    },
    '10.10.1.0/24': {
      title: '10.10.1.0/24 (Virtual Subnet CIDR)',
      category: 'Network Topology',
      description: 'Classless Inter-Domain Routing (CIDR) notation for an air-gapped, isolated 256-address virtual L2/L3 subnet range spanning `10.10.1.0` through `10.10.1.255`.',
      details: [
        'Subnet Mask: 255.255.255.0',
        'Usable Host IPs: 10.10.1.1 – 10.10.1.254',
        'Air-Gapped Sandbox: No external WAN gateway or public DNS server exists on this network, isolating all traffic inside the client browser sandbox.',
      ],
    },
    '8080': {
      title: 'Port 8080 (TCP / HTTP Debug Service)',
      category: 'Service Endpoint',
      description: 'An alternative HTTP port commonly used for development web services, proxy servers, and diagnostic dashboards.',
      details: [
        'Transport Protocol: TCP',
        'Vulnerability: Left unauthenticated in production, exposing sensitive routes like `/flag` or `/debug`.',
      ],
    },
    'Black-Box Target': {
      title: 'Black-Box Testing Concept',
      category: 'Cybersecurity Methodology',
      description: 'A penetration testing approach where the security analyst has no prior internal credentials, source code, or shell access to the target host prior to exploitation.',
      details: [
        'Phase 1: Recon & Host Discovery (`ping`)',
        'Phase 2: Service Enumeration (`curl`, `nc`)',
        'Phase 3: Exploitation & Proof of Access (`FLAG`)',
      ],
    },
    Flag: {
      title: 'Capture The Flag (CTF) Proof Artifact',
      category: 'Proof of Compromise',
      description: 'A cryptographic or formatted secret string stored inside a target machine (e.g. `/root/flag.txt`) that proves unauthorized access or command execution.',
      details: [
        'Format: `FLAG{p3rim3t3r_d1scov3ry_b2a79}`',
        'Verification: Submitted to HUD verifier to complete the level.',
      ],
    },
    'Air-Gapped Sandbox': {
      title: 'Air-Gapped Sandbox Architecture',
      category: 'Network Architecture',
      description: 'An isolated lab network environment that has no physical or virtual connection to external public networks or the open internet.',
      details: [
        'Safety & Isolation: Prevents accidental external scans or malicious traffic leakage outside the browser sandbox.',
        'DNS & Gateway: No public WAN DNS or external gateway exists on 10.10.1.0/24; requests to domain names like `google.com` or `mtassoumt.uk` return name resolution errors.',
        'Target Scope: Only hosts configured on the virtual subnet (such as `10.10.1.20`) are reachable.',
      ],
    },
  },
};

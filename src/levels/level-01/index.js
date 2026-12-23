export const level01 = {
  id: 'level-01',
  title: 'Level 1 — Subnet Scanning & Host Discovery',
  shortTitle: 'Level 1: Subnet Recon',
  difficulty: 'Beginner',
  estimatedTime: '3–5 minutes',
  subnet: '10.10.1.0/24',
  description:
    'You are positioned on an internal virtual testing subnet (10.10.1.0/24). Network topology shows your workstation (10.10.1.10) and an undiscovered target host cluster. Your objective is to perform liveness sweeps across the subnet, discover active target hosts, and audit open listening TCP ports.',

  nodes: [
    {
      id: 'attacker-1',
      name: 'attacker-1 (kali-lite)',
      role: 'attacker',
      ip: '10.10.1.10',
      mac: '52:54:00:10:10:10',
      accessible: true,
      description: 'Your workstation with interactive terminal access & curated security tooling.',
      rootChildren: {
        'notes.txt': {
          type: 'file',
          content: "Attacker Workstation (attacker-1) — Kali Lite Edition\nTarget Subnet Range: 10.10.1.0/24\nObjective: Perform host liveness sweeps and audit open listening TCP ports across the subnet.\n",
        },
        'tools': {
          type: 'dir',
          children: {
            'sweep.sh': { type: 'file', content: '#!/bin/sh\nnmap -sn 10.10.1.0/24\n' },
          },
        },
      },
    },
    {
      id: 'target-1',
      name: 'target-1 (web-recon-node)',
      role: 'target',
      ip: '10.10.1.20',
      mac: '52:54:00:10:10:20',
      accessible: false,
      blackBox: true,
      exposedPort: 8080,
      serviceName: 'HTTP Inventory Daemon',
      description: 'Discovered target node running an HTTP inventory daemon on port 8080.',
    },
    {
      id: 'target-2',
      name: 'target-2 (db-vault-node)',
      role: 'target',
      ip: '10.10.1.30',
      mac: '52:54:00:10:10:30',
      accessible: false,
      blackBox: true,
      exposedPort: 5432,
      serviceName: 'PostgreSQL Database',
      description: 'Discovered target node running a PostgreSQL database daemon on port 5432.',
    },
    {
      id: 'target-3',
      name: 'target-3 (internal-api-node)',
      role: 'target',
      ip: '10.10.1.40',
      mac: '52:54:00:10:10:40',
      accessible: false,
      blackBox: true,
      exposedPort: 3000,
      serviceName: 'Node.js REST API',
      description: 'Discovered target node running an internal Node.js API service on port 3000.',
    },
  ],

  objective: {
    summary: 'Sweep subnet 10.10.1.0/24 to discover active target hosts, verify host liveness, audit open listening TCP ports, and complete network mapping.',
    targetId: 'target-1',
    targetIp: '10.10.1.20',
    targetPort: 8080,
    expectedFlag: 'FLAG{n3tw0rk_r3c0n_d1scov3ry_9a2f}',
  },

  solverMetadata: {
    subtitle: '// EXECUTES REAL RECON COMMANDS IN ATTACKER PTY ACROSS VIRTUAL SUBNET',
    modalSubtitle: 'Real-Time Subnet Reconnaissance Sequence',
    modalConfirmMessage: "CONFIRMATION REQUIRED: This will send real network reconnaissance commands into attacker-1's PTY serial interface across virtual subnet 10.10.1.0/24.",
    modalConfirmText: 'RUN RECON SEQUENCE',
    completeTitle: 'LEVEL 1 RECON ACCOMPLISHED & VERIFIED',
    completeDesc: 'You have successfully discovered all active subnet targets and audited listening TCP ports.',
  },

  hints: [
    {
      id: 1,
      title: 'Hint 1: Subnet Host Discovery (Ping Sweep)',
      text: 'Start by sweeping the internal subnet range 10.10.1.0/24 to discover active target hosts: run `nmap -sn 10.10.1.0/24` in your terminal.',
      toolRef: 'nmap',
    },
    {
      id: 2,
      title: 'Hint 2: Host Reachability Verification',
      text: 'Verify specific host reachability using ICMP echo requests: run `ping -c 2 <target-ip>` against a discovered IP address on the subnet.',
      toolRef: 'ping',
    },
    {
      id: 3,
      title: 'Hint 3: Open Port Discovery (Port Scanning)',
      text: 'Audit listening TCP ports across discovered target hosts on the subnet: run `nmap 10.10.1.0/24` or `nmap <target-ip>` to discover open ports.',
      toolRef: 'nmap',
    },
    {
      id: 4,
      title: 'Hint 4: Individual Service Port Probing',
      text: 'Probe specific listening TCP ports discovered from your port scan: run `nc -v <target-ip> <port>` or `curl -i http://<target-ip>:<port>/` to inspect service responses.',
      toolRef: 'nc',
    },
  ],

  solverSequence: [
    {
      step: 1,
      name: 'Subnet Liveness Sweep (Host Discovery)',
      command: 'nmap -sn 10.10.1.0/24',
      hintCommand: 'nmap -sn <subnet-range>',
      explanation: 'Perform a ping sweep across the subnet CIDR range 10.10.1.0/24 to discover all active target host IP addresses.',
      expectedPattern: /Nmap scan report for 10\.10\.1\.20|Host is up/i,
    },
    {
      step: 2,
      name: 'Host Reachability Verification',
      command: 'ping -c 2 10.10.1.20',
      hintCommand: 'ping -c 2 <target-ip>',
      explanation: 'Send ICMP echo request packets to verify specific reachability and round-trip latency to a discovered target IP.',
      expectedPattern: /64 bytes from 10\.10\.1\.20|bytes from 10\.10\.1\.20/i,
    },
    {
      step: 3,
      name: 'Open Port Discovery & TCP Service Audit',
      command: 'nmap 10.10.1.0/24',
      hintCommand: 'nmap <target-ip> or nmap <subnet-range>',
      explanation: 'Audit listening TCP ports and identify exposed services across the discovered target hosts.',
      expectedPattern: /PORT     STATE|8080\/tcp|5432\/tcp|3000\/tcp/i,
    },
  ],

  infoEntries: {
    ping: {
      title: 'ping (ICMP Echo Check)',
      category: 'Network Tool',
      description: 'A standard diagnostic tool that uses ICMP echo request packets to verify network reachability and measure round-trip latency to destination IPs on the subnet.',
      details: [
        'Protocol: ICMP (Type 8 Echo Request / Type 0 Echo Reply)',
        'Usage in Level 1: `ping -c 2 <target-ip>` tests specific reachability.',
      ],
    },
    nmap: {
      title: 'nmap (Network Mapper)',
      category: 'Network Tool',
      description: 'An industry standard security scanner for network discovery, host liveness detection, and open port auditing across CIDR subnet ranges.',
      details: [
        'Subnet Sweep: `nmap -sn 10.10.1.0/24` discovers active IP addresses without port scanning.',
        'Port Scan: `nmap 10.10.1.0/24` scans open ports across the virtual subnet.',
      ],
    },
    nc: {
      title: 'nc / Netcat (Port Scanner)',
      category: 'Network Tool',
      description: 'A utility for testing TCP connection states and probing listening ports on network hosts.',
      details: [
        'Port Test: `nc -v <target-ip> <port>`',
      ],
    },
    '10.10.1.0/24': {
      title: '10.10.1.0/24 (Virtual Subnet Range)',
      category: 'Network Topology',
      description: 'An isolated 256-address virtual Ethernet subnet containing your attacker host (10.10.1.10) and undiscovered target machines.',
      details: [
        'Usable Host IPs: 10.10.1.1 – 10.10.1.254',
        'Subnet Mask: 255.255.255.0 (/24)',
      ],
    },
  },
};

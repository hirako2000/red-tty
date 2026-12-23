export const level02 = {
  id: 'level-02',
  title: 'Level 2 — Perimeter Discovery & Unauthenticated Service Exposure',
  shortTitle: 'Level 2: Service Exploitation',
  difficulty: 'Beginner',
  estimatedTime: '3–7 minutes',
  subnet: '10.10.1.0/24',
  description:
    'You are positioned on an internal virtual testing subnet (10.10.1.0/24). An exposed target host at 10.10.1.20 runs an unauthenticated HTTP debug daemon on port 8080. Your objective is to discover hidden diagnostic endpoints and retrieve the root proof flag.',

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
          content: "Attacker Workstation (attacker-1) — Kali Lite Edition\nTarget Host: 10.10.1.20:8080\nObjective: Probe HTTP debug service, enumerate diagnostic routes, and retrieve the proof flag.\n",
        },
        'tools': {
          type: 'dir',
          children: {
            'exploit.sh': { type: 'file', content: '#!/bin/sh\ncurl -i http://10.10.1.20:8080/\n' },
          },
        },
      },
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
      description: 'Target node running an unauthenticated HTTP diagnostic endpoint on port 8080.',
    },
  ],

  objective: {
    summary: 'Discover target host at 10.10.1.20, probe port 8080, enumerate diagnostic endpoints, and retrieve the proof flag from /root/flag.txt.',
    targetId: 'target-1',
    targetIp: '10.10.1.20',
    targetPort: 8080,
    expectedFlag: 'FLAG{p3rim3t3r_d1scov3ry_b2a79}',
  },

  solverMetadata: {
    subtitle: '// EXECUTES REAL EXPLOIT COMMANDS IN ATTACKER PTY AGAINST TARGET HOST',
    modalSubtitle: 'Real-Time Exploit Sequence',
    modalConfirmMessage: "CONFIRMATION REQUIRED: This will send real security exploit commands into attacker-1's PTY serial interface against target host.",
    modalConfirmText: 'RUN EXPLOIT SEQUENCE',
    completeTitle: 'LEVEL 2 EXPLOITATION ACCOMPLISHED & VERIFIED',
    completeDesc: 'You have successfully retrieved and verified the root proof flag for Level 2.',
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
      description: 'A standard diagnostic tool that uses ICMP echo request packets to verify network reachability to a destination IP.',
      details: ['Usage in Level 2: `ping -c 2 10.10.1.20`'],
    },
    curl: {
      title: 'curl (Command Line HTTP Client)',
      category: 'Network Tool',
      description: 'Used to probe exposed HTTP endpoints and extract proof flags.',
      details: ['Usage in Level 2: `curl http://10.10.1.20:8080/flag`'],
    },
  },
};

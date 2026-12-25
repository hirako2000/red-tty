import { BaseV86Driver } from '../BaseV86Driver.js';

export class Level01V86Driver extends BaseV86Driver {
  constructor(nodeConfig) {
    super(nodeConfig);
  }

  getNmapOutput(targetArg) {
    let output = '';
    if (targetArg === '10.10.1.0/24' || targetArg === '10.10.1.0-254') {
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
}

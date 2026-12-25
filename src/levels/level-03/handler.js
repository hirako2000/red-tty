import { BaseLevelHandler } from '@/services/core/BaseLevelHandler.js';
import { level03 } from './index.js';
import { logger } from '@/services/logger.js';

export class Level03Handler extends BaseLevelHandler {
  constructor() {
    super('level-03');
    this.discoveredHosts = new Set();
  }

  async onInitLevel(levelStore, vmStore) {
    logger.info('Level03Handler', 'Initializing Level 3 Network Recon & SSHole Auth-Bypass');

    // Reset nodes to level 3 specification
    vmStore.initLevelNodes(level03);

    // Initial discovery state: target-1 is known, target-2 starts undiscovered
    vmStore.initDiscoveryState({
      'target-1': true,
      'target-2': false,
    });

    if (levelStore.status.includes('solved')) {
      this.discoveredHosts.add('10.10.2.20');
      vmStore.setNodeDiscovered('target-2', true);
      vmStore.setAllPortsDiscovered('target-2');
      vmStore.setNodeCompromised('target-2', true);
    }
  }

  discoverHost(ip, vmStore) {
    if (!ip) return;
    this.discoveredHosts.add(ip);

    if (ip === '10.10.2.20') vmStore.setNodeDiscovered('target-2', true);
    if (ip === '10.10.1.20') vmStore.setNodeDiscovered('target-1', true);

    logger.info('Level03Handler', `Discovered host at ${ip}`);
  }

  discoverPorts(ip, port, vmStore) {
    if (!ip || !vmStore) return;
    this.discoverHost(ip, vmStore);

    if (ip === '10.10.2.20') {
      if (port) {
        vmStore.setPortDiscovered('target-2', port);
      } else {
        vmStore.setAllPortsDiscovered('target-2');
      }
    }
  }

  onPingHost(senderId, targetIp, count = 2, vmStore) {
    if (targetIp === '10.10.2.20' || targetIp === '10.10.1.20') {
      if (vmStore) this.discoverHost(targetIp, vmStore);
      return {
        success: true,
        replies: count,
        ttl: 64,
        timeMs: 0.52,
        targetMac: targetIp === '10.10.2.20' ? '52:54:00:10:10:50' : '52:54:00:10:10:20',
      };
    }
    return { success: false, replies: 0, ttl: 64, timeMs: 0 };
  }

  onProbeService(senderId, targetIp, port, path = '/', vmStore) {
    if (targetIp === '10.10.2.20') {
      if (port === 22 || port === '22') {
        if (vmStore) this.discoverPorts('10.10.2.20', 22, vmStore);
        return {
          status: 200,
          headers: { 'Server': 'OpenSSH_9.2p1-musl-alpine' },
          body: 'SSH-2.0-OpenSSH_9.2p1-musl-alpine (Alpine Linux 3.18; no-PAM)\r\n',
        };
      }
    }

    return null;
  }

  async onExecuteCommand(senderId, command, output, levelStore, vmStore) {
    const cmd = (command || '').trim();

    // Step 1 (Index 0): Secondary Subnet Recon Sweep across 10.10.2.0/24
    if (cmd.includes('nmap') && cmd.includes('10.10.2.')) {
      if (vmStore) this.discoverHost('10.10.2.20', vmStore);
      levelStore.completeStep(0);
    }

    // Step 2 (Index 1): Distro & Service Banner Fingerprinting (nc or nmap -sV --script=banner)
    if (
      (cmd.includes('nc') && (cmd.includes('22') || cmd.includes('10.10.2.'))) ||
      (cmd.includes('nmap') && (cmd.includes('-sV') || cmd.includes('banner') || cmd.includes('22')))
    ) {
      if (vmStore) this.discoverPorts('10.10.2.20', 22, vmStore);
      levelStore.completeStep(1);
    }

    // Step 3 (Index 2): Oversized Password Payload Construction (python3 -c "print('A'*260)")
    if (cmd.includes('python') || cmd.includes('260') || cmd.includes("print('A'") || cmd.includes('perl')) {
      levelStore.completeStep(2);
    }

    // Step 4 (Index 3): SSH Auth-Bypass & Root Shell Access (CVE-2026-123158)
    if (
      cmd.includes('ssh') ||
      output.includes('FLAG{ssh0l3_musl_crypt_byp4ss_f8e2}') ||
      output.includes('CVE-2026-123158') ||
      cmd.includes('FLAG{ssh0l3_musl_crypt_byp4ss_f8e2}')
    ) {
      if (vmStore) {
        vmStore.setNodeDiscovered('target-2', true);
        vmStore.setNodeCompromised('target-2', true);
      }
      levelStore.completeStep(3);
      await levelStore.submitFlag('FLAG{ssh0l3_musl_crypt_byp4ss_f8e2}', true);
    }
  }

  async onResetLevel(levelStore, vmStore) {
    logger.info('Level03Handler', 'Resetting Level 3 discovery state');
    this.discoveredHosts.clear();
    vmStore.initDiscoveryState({
      'target-1': true,
      'target-2': false,
    });
    vmStore.setNodeCompromised('target-2', false);
  }
}

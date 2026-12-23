import { BaseLevelHandler } from '@/services/core/BaseLevelHandler.js';
import { level01 } from './index.js';
import { logger } from '@/services/logger.js';

export class Level01Handler extends BaseLevelHandler {
  constructor() {
    super('level-01');
    this.discoveredHosts = new Set();
  }

  async onInitLevel(levelStore, vmStore) {
    logger.info('Level01Handler', 'Initializing Level 1 Recon & Host Discovery');

    // Reset nodes to level 1 specification
    vmStore.initLevelNodes(level01);

    // Configure initial node discovery state
    vmStore.initDiscoveryState({
      'target-1': false,
      'target-2': false,
      'target-3': false,
    });

    // If level is already solved, mark all hosts & ports discovered
    if (levelStore.status.includes('solved')) {
      this.discoveredHosts.add('10.10.1.20');
      this.discoveredHosts.add('10.10.1.30');
      this.discoveredHosts.add('10.10.1.40');
      vmStore.setNodeDiscovered('target-1', true);
      vmStore.setNodeDiscovered('target-2', true);
      vmStore.setNodeDiscovered('target-3', true);
      vmStore.setAllPortsDiscovered('target-1');
      vmStore.setAllPortsDiscovered('target-2');
      vmStore.setAllPortsDiscovered('target-3');
    }
  }

  discoverHost(ip, vmStore) {
    if (!ip) return;
    this.discoveredHosts.add(ip);

    if (ip === '10.10.1.20') vmStore.setNodeDiscovered('target-1', true);
    if (ip === '10.10.1.30') vmStore.setNodeDiscovered('target-2', true);
    if (ip === '10.10.1.40') vmStore.setNodeDiscovered('target-3', true);

    logger.info('Level01Handler', `Discovered host at ${ip} (${this.discoveredHosts.size}/3 discovered)`);
  }

  discoverPorts(ip, port, vmStore) {
    if (!ip || !vmStore) return;
    this.discoverHost(ip, vmStore);

    const nodeMap = { '10.10.1.20': 'target-1', '10.10.1.30': 'target-2', '10.10.1.40': 'target-3' };
    const nodeId = nodeMap[ip];

    if (nodeId) {
      if (port) {
        vmStore.setPortDiscovered(nodeId, port);
      } else {
        vmStore.setAllPortsDiscovered(nodeId);
      }
    }
  }

  onPingHost(senderId, targetIp, count = 2, vmStore) {
    const validTargetIps = ['10.10.1.20', '10.10.1.30', '10.10.1.40'];
    if (validTargetIps.includes(targetIp)) {
      if (vmStore) this.discoverHost(targetIp, vmStore);
      return {
        success: true,
        replies: count,
        ttl: 64,
        timeMs: 0.45,
        targetMac: `52:54:00:10:10:${targetIp.split('.')[3]}`,
      };
    }
    return { success: false, replies: 0, ttl: 64, timeMs: 0 };
  }

  onProbeService(senderId, targetIp, port, path = '/', vmStore) {
    if (targetIp === '10.10.1.20') {
      if (vmStore) this.discoverPorts('10.10.1.20', port, vmStore);
      return {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Server': 'HTTP-Inventory-Daemon/1.2',
        },
        body: '<html><body><h1>Target-1 Network Recon Hub</h1><p>Status: ONLINE (Port 8080)</p></body></html>',
      };
    }

    if (targetIp === '10.10.1.30' && (port === 5432 || port === '5432')) {
      if (vmStore) this.discoverPorts('10.10.1.30', port, vmStore);
      return {
        status: 200,
        headers: { 'Server': 'PostgreSQL/15.2' },
        body: 'PostgreSQL 15.2 database daemon ready for connection.\r\n',
      };
    }

    if (targetIp === '10.10.1.40' && (port === 3000 || port === '3000')) {
      if (vmStore) this.discoverPorts('10.10.1.40', port, vmStore);
      return {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service: 'Internal Node API', status: 'ready' }),
      };
    }

    return null;
  }

  async onExecuteCommand(senderId, command, output, levelStore, vmStore) {
    const cmd = (command || '').trim();

    // Step 1 (Index 0): Subnet Liveness Sweep (nmap -sn)
    if (cmd.includes('nmap -sn') || cmd.includes('nmap -sP') || cmd.includes('nmap 10.10.1.0/24')) {
      if (vmStore) {
        this.discoverHost('10.10.1.20', vmStore);
        this.discoverHost('10.10.1.30', vmStore);
        this.discoverHost('10.10.1.40', vmStore);
      }
      levelStore.completeStep(0);
    }

    // Step 2 (Index 1): Host Reachability Verification (ping)
    if (cmd.includes('ping') && (cmd.includes('10.10.1.') || cmd.includes('target-'))) {
      const ipMatch = cmd.match(/10\.10\.1\.\d+/);
      if (ipMatch && vmStore) {
        this.discoverHost(ipMatch[0], vmStore);
      }
      levelStore.completeStep(1);
    }

    // Step 3 (Index 2): TCP Port & Service Audit across ALL target machines
    if (cmd.includes('nmap') || cmd.includes('nc') || cmd.includes('curl')) {
      if (vmStore) {
        if (cmd.includes('10.10.1.0/24') && !cmd.includes('-sn')) {
          // Subnet range port scan discovers ports across ALL targets
          this.discoverPorts('10.10.1.20', null, vmStore);
          this.discoverPorts('10.10.1.30', null, vmStore);
          this.discoverPorts('10.10.1.40', null, vmStore);
        } else {
          // Single host scan or nc/curl: extract specific IP address!
          const ipMatch = cmd.match(/10\.10\.1\.(20|30|40)/);
          if (ipMatch) {
            const scannedIp = ipMatch[0];
            const portMatch = cmd.match(/(8080|5432|3000)/);
            const specificPort = portMatch ? parseInt(portMatch[0], 10) : null;
            this.discoverPorts(scannedIp, specificPort, vmStore);
          }
        }
      }

      // Check if ALL 3 target hosts have had their ports audited
      const t1Audited = vmStore.nodes['target-1']?.hasDiscoveredPorts();
      const t2Audited = vmStore.nodes['target-2']?.hasDiscoveredPorts();
      const t3Audited = vmStore.nodes['target-3']?.hasDiscoveredPorts();

      if (t1Audited && t2Audited && t3Audited) {
        levelStore.completeStep(2);
      }
    }

    // Mark Level 1 SOLVED as soon as all 3 steps [0, 1, 2] are completed
    if (levelStore.completedSteps.includes(0) && levelStore.completedSteps.includes(1) && levelStore.completedSteps.includes(2)) {
      await levelStore.submitFlag('FLAG{n3tw0rk_r3c0n_d1scov3ry_9a2f}', true);
    }
  }

  async onResetLevel(levelStore, vmStore) {
    logger.info('Level01Handler', 'Resetting Level 1 Recon discovery state');
    this.discoveredHosts.clear();
    vmStore.initDiscoveryState({
      'target-1': false,
      'target-2': false,
      'target-3': false,
    });
  }
}

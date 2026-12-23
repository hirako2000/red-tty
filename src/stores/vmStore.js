import { reactive } from 'vue';
import { TargetHost } from '@/models/TargetHost.js';
import { logger } from '@/services/logger.js';

export const vmStore = reactive({
  nodes: {},
  activeTerminalNodeId: 'attacker-1',

  initLevelNodes(levelDef) {
    if (!levelDef || !levelDef.nodes) return;
    this.nodes = {};
    for (const nodeConfig of levelDef.nodes) {
      const isAttacker = nodeConfig.role === 'attacker';
      this.nodes[nodeConfig.id] = new TargetHost({
        id: nodeConfig.id,
        name: nodeConfig.name,
        ip: nodeConfig.ip,
        mac: nodeConfig.mac,
        exposedPort: nodeConfig.exposedPort,
        serviceName: nodeConfig.serviceName,
        isDiscovered: isAttacker || !nodeConfig.blackBox,
        isCompromised: false,
      });
      this.nodes[nodeConfig.id].status = 'ready';
      this.nodes[nodeConfig.id].statusMessage = `Online on ${nodeConfig.ip}`;
    }
    logger.info('VMStore', `Initialized ${Object.keys(this.nodes).length} nodes for level ${levelDef.id}`);
  },

  initDiscoveryState(discoveryMap) {
    for (const [nodeId, isDiscovered] of Object.entries(discoveryMap || {})) {
      if (vmStore.nodes[nodeId]) {
        vmStore.nodes[nodeId].isDiscovered = isDiscovered;
        if (isDiscovered) {
          vmStore.nodes[nodeId].discoverAllPorts();
        } else {
          for (const s of vmStore.nodes[nodeId].services) {
            s.isDiscovered = false;
          }
        }
      }
    }
  },

  setNodeDiscovered(nodeId, discovered = true) {
    if (!vmStore.nodes[nodeId]) return;
    vmStore.nodes[nodeId].isDiscovered = discovered;
    logger.info(`[VM:${nodeId}]`, `Host discovery state updated to ${discovered}`);
  },

  setPortDiscovered(nodeId, port) {
    if (!vmStore.nodes[nodeId]) return;
    vmStore.nodes[nodeId].discoverPort(port);
    logger.info(`[VM:${nodeId}]`, `Port ${port} discovered for node ${nodeId}`);
  },

  setAllPortsDiscovered(nodeId) {
    if (!vmStore.nodes[nodeId]) return;
    vmStore.nodes[nodeId].discoverAllPorts();
    logger.info(`[VM:${nodeId}]`, `All ports discovered for node ${nodeId}`);
  },

  setNodeStatus(nodeId, status, progress = 0, statusMessage = '') {
    if (!vmStore.nodes[nodeId]) return;
    vmStore.nodes[nodeId].status = status;
    vmStore.nodes[nodeId].progress = progress;
    if (statusMessage) {
      vmStore.nodes[nodeId].statusMessage = statusMessage;
    }
  },

  setNodeCompromised(nodeId, compromised = true) {
    if (!vmStore.nodes[nodeId]) return;
    vmStore.nodes[nodeId].isCompromised = compromised;
    if (compromised) {
      vmStore.nodes[nodeId].discoverAllPorts();
    }
    logger.info(`[VM:${nodeId}]`, `Compromised state set to ${compromised}`);
  },

  setNodeError(nodeId, errorMessage) {
    if (!vmStore.nodes[nodeId]) return;
    vmStore.nodes[nodeId].status = 'error';
    vmStore.nodes[nodeId].error = errorMessage;
    vmStore.nodes[nodeId].statusMessage = `Error: ${errorMessage}`;
    logger.error(`[VM:${nodeId}]`, errorMessage);
  },
});

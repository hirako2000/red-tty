import { reactive } from 'vue';
import { logger } from '@/services/logger.js';

export const vmStore = reactive({
  // VM node states keyed by node id ('attacker-1', 'target-1')
  nodes: {
    'attacker-1': {
      id: 'attacker-1',
      name: 'Attacker Workstation (kali-lite)',
      ip: '10.10.1.10',
      mac: '52:54:00:10:10:10',
      status: 'idle', // 'idle' | 'fetching' | 'booting' | 'ready' | 'error'
      progress: 0,
      statusMessage: 'Ready to boot',
      error: null,
      cpuUsage: 0,
      memoryUsage: '0 MB',
    },
    'target-1': {
      id: 'target-1',
      name: 'Target Host (target-1)',
      ip: '10.10.1.20',
      mac: '52:54:00:10:10:20',
      status: 'idle',
      progress: 0,
      statusMessage: 'Ready to boot',
      error: null,
      cpuUsage: 0,
      memoryUsage: '0 MB',
      isCompromised: false,
    },
  },

  // Active terminal selected node ID
  activeTerminalNodeId: 'attacker-1',

  setNodeStatus(nodeId, status, progress = 0, statusMessage = '') {
    if (!vmStore.nodes[nodeId]) return;
    vmStore.nodes[nodeId].status = status;
    vmStore.nodes[nodeId].progress = progress;
    if (statusMessage) {
      vmStore.nodes[nodeId].statusMessage = statusMessage;
    }
    logger.debug(`[VM:${nodeId}]`, `Status updated to ${status} (${progress}%) - ${statusMessage}`);
  },

  setNodeCompromised(nodeId, compromised = true) {
    if (!vmStore.nodes[nodeId]) return;
    vmStore.nodes[nodeId].isCompromised = compromised;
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

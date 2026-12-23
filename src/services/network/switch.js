import { logger } from '@/services/logger.js';
import { vmStore } from '@/stores/vmStore.js';
import { vmManager } from '@/services/vm/manager.js';

class VirtualNetworkSwitch {
  constructor() {
    this.nodes = new Map(); // nodeId -> { id, ip, mac, onReceivePacket }
    this.packetCount = 0;
    this.listeners = new Set();
  }

  registerNode(nodeId, ip, mac, onReceivePacketCallback) {
    this.nodes.set(nodeId, {
      id: nodeId,
      ip,
      mac,
      onReceivePacket: onReceivePacketCallback,
    });
    logger.info('NET:switch', `Registered node ${nodeId} at IP ${ip} (MAC: ${mac})`);
  }

  unregisterNode(nodeId) {
    this.nodes.delete(nodeId);
    logger.info('NET:switch', `Unregistered node ${nodeId}`);
  }

  onPacket(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emitTelemetry(senderId, targetId, protocol, bytes, info) {
    for (const listener of this.listeners) {
      try {
        listener({ senderId, targetId, protocol, bytes, info, timestamp: Date.now() });
      } catch (e) {
        logger.error('NET:switch', 'Error in packet telemetry listener', e);
      }
    }
  }

  /**
   * Routes a raw L2/L3 Ethernet frame or virtual packet between VM nodes.
   * @param {string} senderId
   * @param {Uint8Array|Object} packetData
   */
  routeFrame(senderId, packetData) {
    this.packetCount++;

    // Handle raw Uint8Array Ethernet frames
    if (packetData instanceof Uint8Array) {
      logger.debug('NET:switch', `Received raw Ethernet frame from ${senderId} (${packetData.length} bytes)`);

      // Broadcast or unicast to other registered nodes
      for (const [nodeId, node] of this.nodes.entries()) {
        if (nodeId !== senderId && node.onReceivePacket) {
          node.onReceivePacket(packetData);
        }
      }
      this.emitTelemetry(senderId, 'broadcast', 'ETH', packetData.length, 'Raw L2 Frame');
      return;
    }

    // High-level virtual packet structure (IP / ICMP / TCP / HTTP)
    const { targetIp, protocol, payload, srcIp } = packetData;
    logger.info('NET:switch', `Packet #${this.packetCount} [${protocol}] ${srcIp || senderId} -> ${targetIp}`, payload);

    let targetNodeId = null;
    for (const [id, node] of this.nodes.entries()) {
      if (node.ip === targetIp) {
        targetNodeId = id;
        break;
      }
    }

    if (targetNodeId && this.nodes.has(targetNodeId)) {
      const destNode = this.nodes.get(targetNodeId);
      if (destNode.onReceivePacket) {
        destNode.onReceivePacket(packetData);
      }
      this.emitTelemetry(senderId, targetNodeId, protocol, JSON.stringify(payload || {}).length, `${protocol} packet`);
    } else {
      logger.warn('NET:switch', `Packet dropped: No destination host at ${targetIp}`);
    }
  }

  /**
   * Virtual network ping handler from attacker-1 to target host.
   * Delegates to active LevelHandler if available.
   */
  pingHost(senderId, targetIp, count = 2) {
    const handler = vmManager.getLevelHandler();
    if (handler && handler.onPingHost) {
      const res = handler.onPingHost(senderId, targetIp, count, vmStore);
      if (res) return res;
    }

    let targetNode = null;
    for (const node of this.nodes.values()) {
      if (node.ip === targetIp) {
        targetNode = node;
        break;
      }
    }

    if (!targetNode) {
      logger.warn('NET:switch', `Ping failed: Destination host ${targetIp} unreachable`);
      return { success: false, replies: 0, ttl: 64, timeMs: 0 };
    }

    this.emitTelemetry(senderId, targetNode.id, 'ICMP', 64, `ICMP Echo Request (${count} packets)`);

    logger.info('NET:switch', `ICMP Echo Reply from ${targetIp} (${targetNode.id}): bytes=64 ttl=64 time=0.45ms`);
    return {
      success: true,
      replies: count,
      ttl: 64,
      timeMs: 0.45,
      targetMac: targetNode.mac,
    };
  }

  /**
   * Virtual HTTP / TCP probe handler against target host port with distinct route responses.
   * Delegates to active LevelHandler if available.
   */
  probeService(senderId, targetIp, port, path = '/') {
    const handler = vmManager.getLevelHandler();
    if (handler && handler.onProbeService) {
      const res = handler.onProbeService(senderId, targetIp, port, path, vmStore);
      if (res) return res;
    }

    let targetNode = null;
    for (const node of this.nodes.values()) {
      if (node.ip === targetIp) {
        targetNode = node;
        break;
      }
    }

    if (!targetNode) {
      logger.warn('NET:switch', `Connection refused: Host ${targetIp} unreachable`);
      return { status: 503, headers: {}, body: 'Connection refused: Host unreachable' };
    }

    this.emitTelemetry(senderId, targetNode.id, 'TCP', 128, `TCP Connect ${targetIp}:${port}${path}`);

    return { status: 404, headers: {}, body: 'Port open, but endpoint not found.' };
  }
}

export const networkSwitch = new VirtualNetworkSwitch();

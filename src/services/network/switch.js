import { logger } from '@/services/logger.js';
import { vmStore } from '@/stores/vmStore.js';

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
   */
  pingHost(senderId, targetIp, count = 2) {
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
   */
  probeService(senderId, targetIp, port, path = '/') {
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

    const cleanPath = path.startsWith('/') ? path : `/${path}`;

    if (port === 8080 || port === '8080') {
      if (cleanPath === '/flag') {
        const flagValue = 'FLAG{p3rim3t3r_d1scov3ry_b2a79}';
        logger.info('NET:switch', `HTTP 200 OK from ${targetIp}:${port}/flag -> Delivered Flag`);
        vmStore.setNodeCompromised(targetNode.id, true);
        return {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Server': 'HTTP-Debug-Daemon/1.0.4',
            'Access-Control-Allow-Origin': '*',
          },
          body: flagValue,
        };
      }

      if (cleanPath === '/status') {
        logger.info('NET:switch', `HTTP 200 OK from ${targetIp}:${port}/status`);
        return {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Server': 'HTTP-Debug-Daemon/1.0.4',
          },
          body: JSON.stringify(
            {
              node: 'target-1',
              status: 'ONLINE',
              uptime: '23 hours, 14 mins',
              cpu_load: '0.12',
              memory_used: '48MB / 256MB',
              active_services: ['http-debug-8080'],
            },
            null,
            2
          ),
        };
      }

      if (cleanPath === '/info') {
        logger.info('NET:switch', `HTTP 200 OK from ${targetIp}:${port}/info`);
        return {
          status: 200,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Server': 'HTTP-Debug-Daemon/1.0.4',
          },
          body: JSON.stringify(
            {
              hostname: 'target-1.local',
              ip: '10.10.1.20',
              subnet: '10.10.1.0/24',
              os: 'Linux 6.1.0-embedded-target',
              debug_mode: true,
              unauthenticated_routes: ['/status', '/info', '/flag'],
            },
            null,
            2
          ),
        };
      }

      if (cleanPath === '/' || cleanPath === '/index.html') {
        logger.info('NET:switch', `HTTP 200 OK from ${targetIp}:${port}/ -> Exposed Index Banner`);
        return {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Server': 'HTTP-Debug-Daemon/1.0.4',
            'X-Debug-Mode': 'Enabled (Unauthenticated)',
          },
          body: '<html><body><h1>Target-1 Diagnostic Endpoint</h1><p>Available routes: /status, /info, /flag</p></body></html>',
        };
      }

      logger.warn('NET:switch', `HTTP 404 Not Found from ${targetIp}:${port}${cleanPath}`);
      return {
        status: 404,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Server': 'HTTP-Debug-Daemon/1.0.4',
        },
        body: `404 Not Found: Route "${cleanPath}" does not exist on Target-1 HTTP Debug Daemon.`,
      };
    }

    return { status: 404, headers: {}, body: 'Port open, but endpoint not found.' };
  }
}

export const networkSwitch = new VirtualNetworkSwitch();

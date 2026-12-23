import { BaseLevelHandler } from '@/services/core/BaseLevelHandler.js';
import { level02 } from './index.js';
import { logger } from '@/services/logger.js';

export class Level02Handler extends BaseLevelHandler {
  constructor() {
    super('level-02');
  }

  async onInitLevel(levelStore, vmStore) {
    logger.info('Level02Handler', 'Initializing Level 2 Unauthenticated Service Exposure');

    // Reset nodes to level 2 specification (only attacker-1 and target-1)
    vmStore.initLevelNodes(level02);

    // In Level 2, target-1 starts discovered on subnet
    vmStore.initDiscoveryState({
      'target-1': true,
    });

    if (levelStore.status.includes('solved')) {
      vmStore.setNodeCompromised('target-1', true);
    }
  }

  onPingHost(senderId, targetIp, count = 2, vmStore) {
    if (targetIp === '10.10.1.20') {
      return {
        success: true,
        replies: count,
        ttl: 64,
        timeMs: 0.45,
        targetMac: '52:54:00:10:10:20',
      };
    }
    return { success: false, replies: 0, ttl: 64, timeMs: 0 };
  }

  onProbeService(senderId, targetIp, port, path = '/', vmStore) {
    const cleanPath = path.startsWith('/') ? path : `/${path}`;

    if (targetIp === '10.10.1.20' && (port === 8080 || port === '8080')) {
      if (cleanPath === '/flag') {
        if (vmStore) vmStore.setNodeCompromised('target-1', true);
        return {
          status: 200,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Server': 'HTTP-Debug-Daemon/1.0.4',
            'Access-Control-Allow-Origin': '*',
          },
          body: 'FLAG{p3rim3t3r_d1scov3ry_b2a79}',
        };
      }

      if (cleanPath === '/status') {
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
        return {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Server': 'HTTP-Debug-Daemon/1.0.4',
            'X-Debug-Mode': 'Enabled (Unauthenticated)',
          },
          body: '<html><body><h1>Target-1 Diagnostic Endpoint</h1><p>Available routes: /status, /info</p></body></html>',
        };
      }
    }

    return null;
  }

  async onExecuteCommand(senderId, command, output, levelStore, vmStore) {
    const cmd = (command || '').trim();

    if (cmd.includes('ping') && cmd.includes('10.10.1.20')) {
      levelStore.completeStep(0);
    }

    if (cmd.includes('curl') && cmd.includes('8080')) {
      if (cmd.includes('/info')) {
        levelStore.completeStep(2);
      } else if (cmd.includes('/flag') || output.includes('FLAG{p3rim3t3r_d1scov3ry_b2a79}')) {
        levelStore.completeStep(3);
        levelStore.submitFlag('FLAG{p3rim3t3r_d1scov3ry_b2a79}');
      } else {
        levelStore.completeStep(1);
      }
    }
  }

  async onResetLevel(levelStore, vmStore) {
    logger.info('Level02Handler', 'Resetting Level 2 state');
    vmStore.setNodeCompromised('target-1', false);
  }
}

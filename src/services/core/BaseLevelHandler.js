import { logger } from '@/services/logger.js';

export class BaseLevelHandler {
  constructor(levelId) {
    this.levelId = levelId;
  }

  /**
   * Called when the level is initialized.
   * Override in subclasses to set up initial node states, discovery states, etc.
   */
  async onInitLevel(levelStore, vmStore) {
    logger.info(`LevelHandler:${this.levelId}`, 'Initializing base level handler');
  }

  /**
   * Handles ICMP ping requests between virtual nodes.
   * Returns { success, replies, ttl, timeMs, targetMac } or null for default handling.
   */
  onPingHost(senderId, targetIp, count = 2) {
    return null;
  }

  /**
   * Handles TCP / HTTP probes against ports and paths on virtual target hosts.
   * Returns { status, headers, body } or null for default handling.
   */
  onProbeService(senderId, targetIp, port, path = '/') {
    return null;
  }

  /**
   * Called after a command is executed in the terminal PTY.
   * Subclasses can check command output to trigger step completions or host discoveries.
   */
  async onExecuteCommand(senderId, command, output) {
    return null;
  }

  /**
   * Called when a level reset is requested.
   */
  async onResetLevel(levelStore, vmStore) {
    logger.info(`LevelHandler:${this.levelId}`, 'Resetting base level handler state');
  }
}

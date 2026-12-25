import { createVMDriver } from './factory.js';
import { logger } from '@/services/logger.js';
import { getLevelHandler } from '@/levels/index.js';

class VMManager {
  constructor() {
    this.drivers = new Map(); // nodeId -> VMDriver instance
    this.activeLevelHandler = null;
  }

  async bootLevelNodes(levelDef, onAttackerSerialOutput) {
    logger.info('VM:Manager', `Booting nodes for level ${levelDef.id}`);
    this.destroyAll();

    this.activeLevelHandler = getLevelHandler(levelDef.id);

    for (const nodeConfig of levelDef.nodes) {
      const driver = createVMDriver(nodeConfig, levelDef.id);
      this.drivers.set(nodeConfig.id, driver);

      const outputCb = nodeConfig.id === 'attacker-1' ? onAttackerSerialOutput : null;

      try {
        await driver.initialize(outputCb);
      } catch (err) {
        logger.error('VM:Manager', `Error booting node ${nodeConfig.id}`, err);
      }
    }
  }

  getLevelHandler() {
    return this.activeLevelHandler;
  }

  getDriver(nodeId) {
    return this.drivers.get(nodeId);
  }

  async executeAttackerCommand(command) {
    const attackerDriver = this.drivers.get('attacker-1');
    if (!attackerDriver) {
      throw new Error('Attacker VM instance not available');
    }
    return await attackerDriver.executeCommand(command);
  }

  destroyAll() {
    logger.info('VM:Manager', 'Destroying all active VM drivers');
    for (const [id, driver] of this.drivers.entries()) {
      try {
        driver.destroy();
      } catch (e) {
        logger.warn('VM:Manager', `Error destroying VM ${id}`, e);
      }
    }
    this.drivers.clear();
  }
}

export const vmManager = new VMManager();

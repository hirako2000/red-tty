import { Level01V86Driver } from './drivers/Level01V86Driver.js';
import { Level02V86Driver } from './drivers/Level02V86Driver.js';
import { Level03V86Driver } from './drivers/Level03V86Driver.js';
import { BaseV86Driver } from './BaseV86Driver.js';

export function createVMDriver(nodeConfig, levelId) {
  if (levelId === 'level-03') {
    return new Level03V86Driver(nodeConfig);
  }
  if (levelId === 'level-02') {
    return new Level02V86Driver(nodeConfig);
  }
  if (levelId === 'level-01') {
    return new Level01V86Driver(nodeConfig);
  }
  return new BaseV86Driver(nodeConfig);
}

import { level01 } from './level-01/index.js';
import { level02 } from './level-02/index.js';
import { level03 } from './level-03/index.js';
import { Level01Handler } from './level-01/handler.js';
import { Level02Handler } from './level-02/handler.js';
import { Level03Handler } from './level-03/handler.js';
import { logger } from '@/services/logger.js';

export const levels = [level01, level02, level03];

export const levelHandlers = {
  'level-01': new Level01Handler(),
  'level-02': new Level02Handler(),
  'level-03': new Level03Handler(),
};

export function getLevelById(id) {
  const level = levels.find((l) => l.id === id);
  if (!level) {
    logger.warn('LEVEL', `Level with ID "${id}" not found, falling back to Level 1`);
    return level01;
  }
  return level;
}

export function getLevelHandler(id) {
  const handler = levelHandlers[id];
  if (!handler) {
    logger.warn('LEVEL', `Level handler for "${id}" not found, falling back to Level 1 handler`);
    return levelHandlers['level-01'];
  }
  return handler;
}

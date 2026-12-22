import { level01 } from './level-01/index.js';
import { logger } from '@/services/logger.js';

export const levels = [level01];

export function getLevelById(id) {
  const level = levels.find((l) => l.id === id);
  if (!level) {
    logger.warn('LEVEL', `Level with ID "${id}" not found, falling back to Level 1`);
    return level01;
  }
  return level;
}

import { openDB } from 'idb';
import { logger } from '@/services/logger.js';

const DB_NAME = 'RedTeamPlaygroundDB';
const DB_VERSION = 1;

/**
 * Initializes and returns the IndexedDB instance.
 */
export async function getDB() {
  try {
    return await openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        logger.info('IDB', `Upgrading IndexedDB schema to version ${DB_VERSION}`);

        // Level progress store
        if (!db.objectStoreNames.contains('level_progress')) {
          db.createObjectStore('level_progress', { keyPath: 'levelId' });
        }

        // Solver history store
        if (!db.objectStoreNames.contains('solver_history')) {
          const solverStore = db.createObjectStore('solver_history', { keyPath: 'id', autoIncrement: true });
          solverStore.createIndex('by_level', 'levelId');
        }

        // User settings store
        if (!db.objectStoreNames.contains('user_settings')) {
          db.createObjectStore('user_settings', { keyPath: 'key' });
        }
      },
    });
  } catch (err) {
    logger.error('IDB', 'Failed to open IndexedDB database', err);
    throw err;
  }
}

/**
 * Gets level progress for a specific level ID.
 * @param {string} levelId
 */
export async function getLevelProgress(levelId) {
  try {
    const db = await getDB();
    const progress = await db.get('level_progress', levelId);
    logger.debug('IDB', `Loaded progress for level ${levelId}`, progress);
    return (
      progress || {
        levelId,
        status: 'not_started', // 'not_started' | 'in_progress' | 'solved' | 'solved_via_solver'
        unlockedHints: [],
        submittedFlag: '',
        solvedAt: null,
        updatedAt: Date.now(),
      }
    );
  } catch (err) {
    logger.error('IDB', `Failed to read level progress for ${levelId}`, err);
    return {
      levelId,
      status: 'not_started',
      unlockedHints: [],
      submittedFlag: '',
      solvedAt: null,
      updatedAt: Date.now(),
    };
  }
}

/**
 * Saves level progress for a specific level ID.
 * @param {string} levelId
 * @param {Object} data
 */
export async function saveLevelProgress(levelId, data) {
  try {
    const db = await getDB();
    const current = (await getLevelProgress(levelId)) || {};
    const updated = {
      ...current,
      ...data,
      levelId,
      updatedAt: Date.now(),
    };
    await db.put('level_progress', updated);
    logger.info('IDB', `Saved level progress for ${levelId}`, updated);
    return updated;
  } catch (err) {
    logger.error('IDB', `Failed to save level progress for ${levelId}`, err);
    throw err;
  }
}

/**
 * Resets level progress for a specific level ID.
 * @param {string} levelId
 */
export async function resetLevelProgress(levelId) {
  try {
    const db = await getDB();
    await db.delete('level_progress', levelId);
    logger.info('IDB', `Reset level progress for ${levelId}`);
    return {
      levelId,
      status: 'not_started',
      unlockedHints: [],
      submittedFlag: '',
      solvedAt: null,
      updatedAt: Date.now(),
    };
  } catch (err) {
    logger.error('IDB', `Failed to reset level progress for ${levelId}`, err);
    throw err;
  }
}

/**
 * Saves a solver run log to IndexedDB history.
 * @param {Object} record
 */
export async function recordSolverRun(record) {
  try {
    const db = await getDB();
    const entry = {
      timestamp: Date.now(),
      ...record,
    };
    const id = await db.add('solver_history', entry);
    logger.info('IDB', `Recorded solver run #${id}`, entry);
    return id;
  } catch (err) {
    logger.error('IDB', 'Failed to record solver run history', err);
  }
}

/**
 * Saves a user setting key-value pair.
 * @param {string} key
 * @param {any} value
 */
export async function saveUserSetting(key, value) {
  try {
    const db = await getDB();
    await db.put('user_settings', { key, value, updatedAt: Date.now() });
    logger.debug('IDB', `Saved setting ${key}`, value);
  } catch (err) {
    logger.error('IDB', `Failed to save setting ${key}`, err);
  }
}

/**
 * Loads a user setting by key.
 * @param {string} key
 * @param {any} defaultValue
 */
export async function getUserSetting(key, defaultValue = null) {
  try {
    const db = await getDB();
    const res = await db.get('user_settings', key);
    return res !== undefined ? res.value : defaultValue;
  } catch (err) {
    logger.error('IDB', `Failed to load setting ${key}`, err);
    return defaultValue;
  }
}

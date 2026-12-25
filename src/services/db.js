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
        completedSteps: [],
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
      completedSteps: [],
      submittedFlag: '',
      solvedAt: null,
      updatedAt: Date.now(),
    };
  }
}

/**
 * Returns the level ID of the first non-completed level ('level-01', 'level-02', etc.).
 */
export async function getFirstIncompleteLevelId() {
  const level1Progress = await getLevelProgress('level-01');
  const isLevel1Solved = (level1Progress.status && level1Progress.status.includes('solved')) ||
                         (level1Progress.completedSteps && level1Progress.completedSteps.length >= 3);

  if (!isLevel1Solved) {
    return 'level-01';
  }

  const level2Progress = await getLevelProgress('level-02');
  const isLevel2Solved = (level2Progress.status && level2Progress.status.includes('solved')) ||
                         (level2Progress.completedSteps && level2Progress.completedSteps.length >= 4);

  if (!isLevel2Solved) {
    return 'level-02';
  }

  const level3Progress = await getLevelProgress('level-03');
  const isLevel3Solved = (level3Progress.status && level3Progress.status.includes('solved')) ||
                         (level3Progress.completedSteps && level3Progress.completedSteps.length >= 4);

  if (!isLevel3Solved) {
    return 'level-03';
  }

  return 'level-01';
}

/**
 * Saves level progress for a specific level ID.
 * Sanitizes input objects to plain POJOs to prevent DataCloneError from Vue Reactive Proxies.
 * Prevents race condition downgrades if a level is already marked solved.
 * @param {string} levelId
 * @param {Object} data
 */
export async function saveLevelProgress(levelId, data) {
  try {
    const db = await getDB();
    const current = (await getLevelProgress(levelId)) || {};

    const plainData = JSON.parse(JSON.stringify(data || {}));
    const plainCurrent = JSON.parse(JSON.stringify(current || {}));

    // Prevent downgrading status if level is already solved!
    let finalStatus = plainData.status || plainCurrent.status || 'not_started';
    if (plainCurrent.status && plainCurrent.status.includes('solved') && !plainData.status?.includes('solved')) {
      finalStatus = plainCurrent.status;
    }

    const updated = {
      ...plainCurrent,
      ...plainData,
      status: finalStatus,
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
      completedSteps: [],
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
 * Sanitizes input objects to plain POJOs to prevent DataCloneError.
 * @param {Object} record
 */
export async function recordSolverRun(record) {
  try {
    const db = await getDB();
    const plainRecord = JSON.parse(JSON.stringify(record || {}));
    const entry = {
      timestamp: Date.now(),
      ...plainRecord,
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
 * Sanitizes input values to plain POJOs to prevent DataCloneError.
 * @param {string} key
 * @param {any} value
 */
export async function saveUserSetting(key, value) {
  try {
    const db = await getDB();
    const plainValue = JSON.parse(JSON.stringify(value));
    await db.put('user_settings', { key, value: plainValue, updatedAt: Date.now() });
    logger.debug('IDB', `Saved setting ${key}`, plainValue);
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

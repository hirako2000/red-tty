import { reactive } from 'vue';
import { getLevelProgress, saveLevelProgress, resetLevelProgress } from '@/services/db.js';
import { logger } from '@/services/logger.js';

export const levelStore = reactive({
  currentLevelId: 'level-01',
  levelData: null,
  status: 'not_started', // 'not_started' | 'in_progress' | 'solved' | 'solved_via_solver'
  unlockedHints: [],
  submittedFlag: '',
  flagVerificationMessage: '',
  flagVerificationSuccess: null,
  isSolving: false,
  solverMode: 'step', // 'step' | 'auto'
  currentSolverStepIndex: 0,

  async initLevel(levelDef) {
    levelStore.levelData = levelDef;
    levelStore.currentLevelId = levelDef.id;

    try {
      const progress = await getLevelProgress(levelDef.id);
      levelStore.status = progress.status || 'not_started';
      levelStore.unlockedHints = progress.unlockedHints || [];
      levelStore.submittedFlag = progress.submittedFlag || '';

      logger.info('LEVEL', `Initialized level ${levelDef.id}`, {
        status: levelStore.status,
        unlockedHintsCount: levelStore.unlockedHints.length,
      });
    } catch (err) {
      logger.error('LEVEL', `Error initializing level ${levelDef.id}`, err);
    }
  },

  async unlockHint(hintIndex) {
    if (levelStore.unlockedHints.includes(hintIndex)) return;
    levelStore.unlockedHints.push(hintIndex);
    logger.info('HINTS', `Unlocked hint #${hintIndex + 1} for level ${levelStore.currentLevelId}`);
    await saveLevelProgress(levelStore.currentLevelId, {
      unlockedHints: levelStore.unlockedHints,
      status: levelStore.status === 'not_started' ? 'in_progress' : levelStore.status,
    });
  },

  async submitFlag(flagInput, isSolver = false) {
    if (!levelStore.levelData) return false;
    const cleanFlag = (flagInput || '').trim();
    const expectedFlag = levelStore.levelData.objective.expectedFlag;

    if (cleanFlag === expectedFlag) {
      const newStatus = isSolver ? 'solved_via_solver' : 'solved';
      levelStore.status = newStatus;
      levelStore.submittedFlag = cleanFlag;
      levelStore.flagVerificationSuccess = true;
      levelStore.flagVerificationMessage = 'SUCCESS: Correct flag verified!';

      logger.info('FLAG', `Level ${levelStore.currentLevelId} SOLVED! Mode: ${newStatus}`);
      await saveLevelProgress(levelStore.currentLevelId, {
        status: newStatus,
        submittedFlag: cleanFlag,
        solvedAt: Date.now(),
      });
      return true;
    } else {
      levelStore.flagVerificationSuccess = false;
      levelStore.flagVerificationMessage = 'INVALID FLAG: Submitted flag does not match target proof.';
      logger.warn('FLAG', `Invalid flag submission: "${cleanFlag}"`);
      return false;
    }
  },

  async resetLevel() {
    if (!levelStore.currentLevelId) return;
    logger.info('LEVEL', `Resetting level ${levelStore.currentLevelId}`);
    const progress = await resetLevelProgress(levelStore.currentLevelId);
    levelStore.status = progress.status;
    levelStore.unlockedHints = [];
    levelStore.submittedFlag = '';
    levelStore.flagVerificationSuccess = null;
    levelStore.flagVerificationMessage = '';
    levelStore.isSolving = false;
    levelStore.currentSolverStepIndex = 0;
  },
});

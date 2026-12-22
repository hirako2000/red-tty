import { reactive } from 'vue';
import { getLevelProgress, saveLevelProgress, resetLevelProgress } from '@/services/db.js';
import { vmStore } from '@/stores/vmStore.js';
import { logger } from '@/services/logger.js';

export const levelStore = reactive({
  currentLevelId: 'level-01',
  levelData: null,
  status: 'not_started', // 'not_started' | 'in_progress' | 'solved' | 'solved_via_solver'
  completedSteps: [], // array of accomplished step indices e.g. [0, 1, 2]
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
      levelStore.completedSteps = progress.completedSteps || [];
      levelStore.unlockedHints = progress.unlockedHints || [];
      levelStore.submittedFlag = progress.submittedFlag || '';

      if (levelStore.status.includes('solved')) {
        levelStore.flagVerificationSuccess = true;
        levelStore.flagVerificationMessage = 'SUCCESS: Correct flag verified!';
        vmStore.setNodeCompromised('target-1', true);
      } else {
        levelStore.flagVerificationSuccess = null;
        levelStore.flagVerificationMessage = '';
      }

      logger.info('LEVEL', `Initialized level ${levelDef.id}`, {
        status: levelStore.status,
        completedStepsCount: levelStore.completedSteps.length,
        unlockedHintsCount: levelStore.unlockedHints.length,
      });
    } catch (err) {
      logger.error('LEVEL', `Error initializing level ${levelDef.id}`, err);
    }
  },

  async completeStep(stepIndex) {
    if (levelStore.completedSteps.includes(stepIndex)) return;
    levelStore.completedSteps.push(stepIndex);
    levelStore.completedSteps.sort((a, b) => a - b);

    if (levelStore.status === 'not_started') {
      levelStore.status = 'in_progress';
    }

    logger.info('LEVEL', `Mission Step ${stepIndex + 1} ACCOMPLISHED! [${levelStore.completedSteps.length}/${levelStore.levelData?.solverSequence?.length || 3}]`);

    try {
      await saveLevelProgress(levelStore.currentLevelId, {
        completedSteps: Array.from(levelStore.completedSteps),
        status: levelStore.status,
      });
    } catch (err) {
      logger.error('LEVEL', 'Error saving completed step progress', err);
    }
  },

  async unlockHint(hintIndex) {
    if (levelStore.unlockedHints.includes(hintIndex)) return;
    levelStore.unlockedHints.push(hintIndex);
    logger.info('HINTS', `Unlocked hint #${hintIndex + 1} for level ${levelStore.currentLevelId}`);

    try {
      await saveLevelProgress(levelStore.currentLevelId, {
        unlockedHints: Array.from(levelStore.unlockedHints),
        status: levelStore.status === 'not_started' ? 'in_progress' : levelStore.status,
      });
    } catch (err) {
      logger.error('HINTS', 'Error saving hint progress', err);
    }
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

      // Ensure all steps marked completed on flag verification
      if (levelStore.levelData.solverSequence) {
        for (let i = 0; i < levelStore.levelData.solverSequence.length; i++) {
          if (!levelStore.completedSteps.includes(i)) {
            levelStore.completedSteps.push(i);
          }
        }
        levelStore.completedSteps.sort((a, b) => a - b);
      }

      // Mark target-1 compromised on canvas
      vmStore.setNodeCompromised('target-1', true);

      logger.info('FLAG', `Level ${levelStore.currentLevelId} SOLVED! Mode: ${newStatus}`);
      try {
        await saveLevelProgress(levelStore.currentLevelId, {
          status: newStatus,
          completedSteps: Array.from(levelStore.completedSteps),
          submittedFlag: cleanFlag,
          solvedAt: Date.now(),
        });
      } catch (err) {
        logger.error('FLAG', 'Error saving level solve progress', err);
      }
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
    try {
      const progress = await resetLevelProgress(levelStore.currentLevelId);
      levelStore.status = progress.status;
      levelStore.completedSteps = [];
      levelStore.unlockedHints = [];
      levelStore.submittedFlag = '';
      levelStore.flagVerificationSuccess = null;
      levelStore.flagVerificationMessage = '';
      levelStore.isSolving = false;
      levelStore.currentSolverStepIndex = 0;
      vmStore.setNodeCompromised('target-1', false);
    } catch (err) {
      logger.error('LEVEL', 'Error resetting level progress', err);
    }
  },
});

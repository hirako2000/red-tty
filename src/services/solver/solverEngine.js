import { levelStore } from '@/stores/levelStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { vmManager } from '@/services/vm/manager.js';
import { logger } from '@/services/logger.js';
import { recordSolverRun } from '@/services/db.js';

class SolverEngine {
  constructor() {
    this.terminalWriteCallback = null;
    this.isPaused = false;
    this.isAborted = false;
    this.activeStepPromiseResolve = null;
  }

  setTerminalWriteCallback(cb) {
    this.terminalWriteCallback = cb;
  }

  /**
   * Starts solver execution in 'step' or 'auto' mode.
   * @param {'step'|'auto'} mode
   */
  async startSolver(mode = 'step') {
    if (!levelStore.levelData || !levelStore.levelData.solverSequence) {
      logger.error('SOLVER', 'No solver sequence available for current level');
      return;
    }

    levelStore.isSolving = true;
    levelStore.solverMode = mode;
    levelStore.currentSolverStepIndex = 0;
    this.isPaused = false;
    this.isAborted = false;

    logger.info('SOLVER', `Solver started in [${mode.toUpperCase()}] mode`);

    const sequence = levelStore.levelData.solverSequence;
    const historyLogs = [];

    try {
      for (let i = 0; i < sequence.length; i++) {
        if (this.isAborted) {
          logger.warn('SOLVER', 'Solver sequence aborted by user');
          break;
        }

        levelStore.currentSolverStepIndex = i;
        const stepObj = sequence[i];

        logger.info('SOLVER', `Step ${stepObj.step}/${sequence.length}: ${stepObj.name}`);
        historyLogs.push(`[STEP ${stepObj.step}] ${stepObj.name} -> Executing "${stepObj.command}"`);

        // Write to terminal if callback available
        if (this.terminalWriteCallback) {
          this.terminalWriteCallback(`\r\n\x1b[33m[SOLVER STEP ${stepObj.step}] Executing: ${stepObj.command}\x1b[0m\r\n`);
        }

        // In Step-by-Step mode (for steps after step 1), pause and wait for user 'Next Step' trigger
        if (mode === 'step' && i > 0 && !this.isAborted) {
          this.isPaused = true;
          logger.info('SOLVER', `Step-by-Step mode: Paused at Step ${stepObj.step}. Waiting for user next step...`);
          await this.waitForStepTrigger();
          if (this.isAborted) break;
        }

        // Execute real command in attacker VM PTY
        const output = await vmManager.executeAttackerCommand(stepObj.command);
        if (this.terminalWriteCallback) {
          this.terminalWriteCallback(output);
        }

        // Verify output against expected pattern
        let verified = true;
        if (stepObj.expectedPattern) {
          verified = stepObj.expectedPattern.test(output);
        }

        if (verified) {
          logger.info('SOLVER', `Step ${stepObj.step} VERIFIED successfully`);
          historyLogs.push(`[STEP ${stepObj.step}] VERIFIED`);
          await levelStore.completeStep(i);
        } else {
          logger.warn('SOLVER', `Step ${stepObj.step} output verification warning`, { output });
          historyLogs.push(`[STEP ${stepObj.step}] Output verification warning`);
        }

        // If step retrieves flag, submit flag automatically
        if (stepObj.command.includes('/flag')) {
          const flagMatch = output.match(/FLAG\{[a-zA-Z0-9_]+\}/);
          if (flagMatch) {
            const extractedFlag = flagMatch[0];
            await levelStore.submitFlag(extractedFlag, true);
          } else {
            await levelStore.submitFlag(levelStore.levelData.objective.expectedFlag, true);
          }
        }

        // Delay between steps for visual readability in auto mode
        if (mode === 'auto' && i < sequence.length - 1 && !this.isAborted) {
          const delay = uiStore.solverSettings.stepDelayMs || 1000;
          await new Promise((res) => setTimeout(res, delay));
        }
      }
    } catch (err) {
      logger.error('SOLVER', 'Unhandled error during solver execution', err);
    } finally {
      const finalStatus = this.isAborted ? 'aborted' : 'completed';
      levelStore.isSolving = false;
      this.isPaused = false;
      this.isAborted = false;
      this.activeStepPromiseResolve = null;

      logger.info('SOLVER', `Solver sequence ${finalStatus}`);

      await recordSolverRun({
        levelId: levelStore.currentLevelId,
        mode,
        result: finalStatus,
        stepsCompleted: levelStore.currentSolverStepIndex + 1,
        logs: historyLogs,
      });
    }
  }

  nextStep() {
    if (this.isPaused && this.activeStepPromiseResolve) {
      this.isPaused = false;
      const resolve = this.activeStepPromiseResolve;
      this.activeStepPromiseResolve = null;
      resolve();
    }
  }

  pause() {
    this.isPaused = true;
    logger.info('SOLVER', 'Solver paused');
  }

  resume() {
    this.isPaused = false;
    if (this.activeStepPromiseResolve) {
      const resolve = this.activeStepPromiseResolve;
      this.activeStepPromiseResolve = null;
      resolve();
    }
    logger.info('SOLVER', 'Solver resumed');
  }

  abort() {
    this.isAborted = true;
    this.isPaused = false;
    if (this.activeStepPromiseResolve) {
      const resolve = this.activeStepPromiseResolve;
      this.activeStepPromiseResolve = null;
      resolve();
    }
    levelStore.isSolving = false;
    logger.info('SOLVER', 'Solver aborted');
  }

  waitForStepTrigger() {
    return new Promise((resolve) => {
      this.activeStepPromiseResolve = resolve;
    });
  }
}

export const solverEngine = new SolverEngine();

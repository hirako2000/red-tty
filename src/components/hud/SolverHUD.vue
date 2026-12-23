<script setup>
import { ref, computed } from 'vue';
import { levelStore } from '@/stores/levelStore.js';
import { solverEngine } from '@/services/solver/solverEngine.js';
import Modal from '@/components/Modal.vue';
import Button from '@/components/Button.vue';
import { Play, Pause, Square, SkipForward, Cpu, CheckCircle2, AlertCircle, RotateCcw } from '@lucide/vue';

const emit = defineEmits(['open-reset-modal']);

const isConfirmModalOpen = ref(false);
const pendingMode = ref('step');

const metadata = computed(() => {
  return levelStore.levelData?.solverMetadata || {
    subtitle: '// EXECUTES REAL COMMANDS IN ATTACKER PTY',
    modalSubtitle: 'Real-Time Command Sequence',
    modalConfirmMessage: 'CONFIRMATION REQUIRED: This will send real security commands into attacker-1 PTY serial interface.',
    modalConfirmText: 'RUN SOLVER',
    completeTitle: 'LEVEL ACCOMPLISHED & VERIFIED',
    completeDesc: 'You have successfully completed this level.',
  };
});

const sequenceLength = computed(() => {
  return levelStore.levelData?.solverSequence?.length || 3;
});

const openConfirm = (mode) => {
  pendingMode.value = mode;
  isConfirmModalOpen.value = true;
};

const confirmRunSolver = async () => {
  isConfirmModalOpen.value = false;
  await solverEngine.startSolver(pendingMode.value);
};

const handleNextStep = () => {
  solverEngine.nextStep();
};

const handlePause = () => {
  solverEngine.pause();
};

const handleResume = () => {
  solverEngine.resume();
};

const handleAbort = () => {
  solverEngine.abort();
};

const triggerReset = () => {
  emit('open-reset-modal');
};
</script>

<template>
  <div class="hud-panel-bright chamfer-lg p-6 space-y-5 relative corner-ticks font-code border-[var(--color-primary)]">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between border-b border-[var(--color-muted)] pb-3 gap-2">
      <div class="space-y-0.5">
        <h3 class="text-sm sm:text-base font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow flex items-center gap-2">
          <Cpu class="w-5 h-5 text-[var(--color-primary)] shrink-0" />
          REAL-TIME GUIDED & AUTO-PLAY SOLVER
        </h3>
        <p class="text-xs text-[var(--color-secondary)]">
          {{ metadata.subtitle }}
        </p>
      </div>

      <div class="flex items-center gap-2">
        <span
          v-if="levelStore.isSolving"
          class="px-2.5 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] text-xs font-bold uppercase animate-pulse chamfer-sm text-glow"
        >
          SOLVER ACTIVE ({{ levelStore.solverMode.toUpperCase() }})
        </span>
        <span
          v-else-if="levelStore.status.includes('solved')"
          class="px-2.5 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] text-xs font-bold uppercase chamfer-sm text-glow flex items-center gap-1"
        >
          <CheckCircle2 class="w-3.5 h-3.5" /> LEVEL COMPLETE
        </span>
      </div>
    </div>

    <!-- Mode Selector & Controls (Shown when solver is NOT running and level is NOT solved) -->
    <div v-if="!levelStore.isSolving && !levelStore.status.includes('solved')" class="flex flex-wrap items-center justify-between gap-4 p-4 border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm">
      <div class="space-y-1">
        <div class="text-xs font-bold text-[var(--color-primary)] uppercase">SOLVER MODES:</div>
        <p class="text-[11px] text-[var(--color-subtle)]">
          Choose <strong>Step-by-Step</strong> (manual progression per command) or <strong>Auto-Play</strong> (automated replay).
        </p>
      </div>

      <div class="flex items-center gap-3">
        <Button variant="secondary" size="md" @click="openConfirm('step')">
          <template #icon-left><SkipForward class="w-4 h-4" /></template>
          STEP-BY-STEP SOLVER
        </Button>

        <Button variant="primary" size="md" @click="openConfirm('auto')">
          <template #icon-left><Play class="w-4 h-4" /></template>
          AUTO-PLAY SOLVER
        </Button>
      </div>
    </div>

    <!-- Level Complete Reset Panel (Shown when level is solved and solver is NOT active) -->
    <div v-else-if="!levelStore.isSolving && levelStore.status.includes('solved')" class="flex flex-wrap items-center justify-between gap-4 p-4 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] chamfer-sm">
      <div class="space-y-1">
        <div class="text-xs font-bold text-[var(--color-primary)] text-glow uppercase flex items-center gap-2">
          <CheckCircle2 class="w-4 h-4 text-[var(--color-primary)]" />
          {{ metadata.completeTitle }}
        </div>
        <p class="text-[11px] text-[var(--color-secondary)]">
          {{ metadata.completeDesc }}
        </p>
      </div>

      <Button variant="danger" size="md" @click="triggerReset">
        <template #icon-left><RotateCcw class="w-4 h-4" /></template>
        RESET LEVEL
      </Button>
    </div>

    <!-- Active Solver Control Panel (Shown ONLY while solver is running) -->
    <div v-else class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3 p-3 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] chamfer-sm">
        <div class="text-xs font-bold text-[var(--color-primary)] text-glow uppercase flex items-center gap-2 truncate">
          <span>STEP {{ levelStore.currentSolverStepIndex + 1 }} / {{ sequenceLength }}</span>
          <span class="hidden sm:inline">— {{ levelStore.levelData?.solverSequence?.[levelStore.currentSolverStepIndex]?.name }}</span>
        </div>

        <div class="flex items-center gap-2">
          <!-- Next Step Button (Step mode only, when paused) -->
          <Button
            v-if="levelStore.solverMode === 'step' && solverEngine.isPaused"
            variant="primary"
            size="sm"
            @click="handleNextStep"
          >
            <template #icon-left><SkipForward class="w-4 h-4" /></template>
            NEXT STEP
          </Button>

          <!-- Pause Button (Auto mode running) -->
          <Button
            v-if="!solverEngine.isPaused && levelStore.solverMode === 'auto'"
            variant="secondary"
            size="sm"
            @click="handlePause"
          >
            <template #icon-left><Pause class="w-4 h-4" /></template>
            PAUSE
          </Button>

          <!-- Resume Button (Auto mode paused) -->
          <Button
            v-else-if="solverEngine.isPaused && levelStore.solverMode === 'auto'"
            variant="primary"
            size="sm"
            @click="handleResume"
          >
            <template #icon-left><Play class="w-4 h-4" /></template>
            RESUME
          </Button>

          <!-- Abort Button -->
          <Button variant="danger" size="sm" @click="handleAbort">
            <template #icon-left><Square class="w-4 h-4" /></template>
            ABORT
          </Button>
        </div>
      </div>

      <!-- Step Progress Visualizer List -->
      <div class="space-y-2">
        <div
          v-for="(s, idx) in levelStore.levelData?.solverSequence"
          :key="s.step"
          :class="[
            'p-3 border chamfer-sm text-xs space-y-1 transition-all',
            idx === levelStore.currentSolverStepIndex
              ? 'border-[var(--color-primary)] bg-[var(--color-bg-panel)] shadow-[0_0_10px_var(--color-primary-dim)]'
              : idx < levelStore.currentSolverStepIndex
              ? 'border-[var(--color-muted)] bg-[var(--color-bg-void)] opacity-80'
              : 'border-[var(--color-muted)] bg-[var(--color-bg-void)] opacity-40',
          ]"
        >
          <div class="flex items-center justify-between font-bold">
            <span class="text-[var(--color-primary)]">STEP {{ s.step }}: {{ s.name }}</span>
            <span v-if="idx < levelStore.currentSolverStepIndex" class="text-[var(--color-primary)] flex items-center gap-1">
              <CheckCircle2 class="w-3.5 h-3.5" /> VERIFIED
            </span>
            <span v-else-if="idx === levelStore.currentSolverStepIndex" class="text-[var(--color-tertiary)] flex items-center gap-1">
              <AlertCircle class="w-3.5 h-3.5" /> IN PROGRESS
            </span>
          </div>

          <div class="font-mono text-[11px] text-[var(--color-secondary)]">
            Command: <span class="text-[var(--color-primary)]">{{ s.hintCommand || s.command }}</span>
          </div>
          <p class="text-[10px] text-[var(--color-subtle)]">{{ s.explanation }}</p>
        </div>
      </div>
    </div>

    <!-- Solver Run Confirmation Modal -->
    <Modal
      v-model="isConfirmModalOpen"
      title="AUTHORIZE REAL SOLVER EXECUTION"
      :subtitle="metadata.modalSubtitle"
      :confirm-text="metadata.modalConfirmText"
      cancel-text="CANCEL"
      confirm-variant="primary"
      @confirm="confirmRunSolver"
    >
      <div class="space-y-3 font-code text-xs text-[var(--color-body)]">
        <p class="font-bold text-[var(--color-primary)]">
          {{ metadata.modalConfirmMessage }}
        </p>
        <p>
          Selected Mode: <strong class="text-[var(--color-primary)] uppercase">{{ pendingMode }} MODE</strong>
        </p>
      </div>
    </Modal>
  </div>
</template>

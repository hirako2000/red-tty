<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Breadcrumb from '@/components/Breadcrumb.vue';
import Button from '@/components/Button.vue';
import Modal from '@/components/Modal.vue';
import ObjectivePanel from '@/components/hud/ObjectivePanel.vue';
import MissionStepTracker from '@/components/hud/MissionStepTracker.vue';
import SolverHUD from '@/components/hud/SolverHUD.vue';
import NetworkTopologyCanvas from '@/components/canvas/NetworkTopologyCanvas.vue';
import XtermTerminal from '@/components/terminal/XtermTerminal.vue';
import ToolDock from '@/components/hud/ToolDock.vue';
import HintsSystem from '@/components/hud/HintsSystem.vue';
import InfoDrawer from '@/components/hud/InfoDrawer.vue';
import LogViewerModal from '@/components/debug/LogViewerModal.vue';

import { levelStore } from '@/stores/levelStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { getLevelById } from '@/levels/index.js';
import { vmManager } from '@/services/vm/manager.js';
import { logger } from '@/services/logger.js';

import { RotateCcw, FileText } from '@lucide/vue';

const route = useRoute();
const router = useRouter();
const terminalRef = ref(null);
const isResetModalOpen = ref(false);

const activeLevelId = computed(() => {
  if (route.path.includes('level-3')) return 'level-03';
  if (route.path.includes('level-2')) return 'level-02';
  return 'level-01';
});

const activeLevelNum = computed(() => {
  if (activeLevelId.value === 'level-03') return 3;
  if (activeLevelId.value === 'level-02') return 2;
  return 1;
});

const breadcrumbItems = computed(() => [
  { label: 'Home', to: '/' },
  { label: 'Playground', to: '/playground' },
  {
    label:
      activeLevelId.value === 'level-03'
        ? 'Level 3: SSH Key Discovery'
        : activeLevelId.value === 'level-02'
        ? 'Level 2: Service Exploitation'
        : 'Level 1: Subnet Recon',
  },
]);

const loadCurrentLevel = async () => {
  logger.info('PLAYGROUND', `Loading ${activeLevelId.value}`);
  const levelDef = getLevelById(activeLevelId.value);
  await levelStore.initLevel(levelDef);

  await vmManager.bootLevelNodes(levelDef, (serialChunk) => {
    if (terminalRef.value && terminalRef.value.writeStream) {
      terminalRef.value.writeStream(serialChunk);
    }
  });

  if (terminalRef.value) {
    terminalRef.value.clearTerminal();
  }
};

onMounted(async () => {
  await loadCurrentLevel();
});

watch(activeLevelId, async () => {
  await loadCurrentLevel();
});

onUnmounted(() => {
  logger.info('PLAYGROUND', 'Unmounting Playground view, tearing down VM drivers');
  vmManager.destroyAll();
});

const handleToolExecute = (cmdStr) => {
  if (terminalRef.value) {
    const hasPlaceholder = cmdStr.includes('<') && cmdStr.includes('>');
    terminalRef.value.writeCommand(cmdStr, !hasPlaceholder);
  }
};

const handleConfirmReset = async () => {
  isResetModalOpen.value = false;
  await levelStore.resetLevel();
  await loadCurrentLevel();
};
</script>

<template>
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 font-code">
    <!-- Header & Breadcrumbs Bar -->
    <div class="space-y-4 border-b border-[var(--color-muted)] pb-6">
      <Breadcrumb :items="breadcrumbItems" />

      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div class="space-y-1">
          <h1 class="text-2xl sm:text-4xl tracking-[0.16em] uppercase font-bold text-glow text-[var(--color-primary)] font-display">
            RED-TEAMING PLAYGROUND // LEVEL {{ activeLevelNum }}
          </h1>
          <p class="text-xs sm:text-sm text-[var(--color-secondary)]">
            {{ levelStore.levelData?.description }}
          </p>
        </div>

        <div class="flex items-center gap-3 shrink-0">
          <Button variant="outline" size="sm" @click="uiStore.openLogModal()">
            <template #icon-left><FileText class="w-4 h-4" /></template>
            LOGS
          </Button>

          <Button variant="danger" size="sm" @click="isResetModalOpen = true">
            <template #icon-left><RotateCcw class="w-4 h-4" /></template>
            RESET LEVEL {{ activeLevelNum }}
          </Button>
        </div>
      </div>
    </div>

    <!-- SECTION 1: OBJECTIVE HUD & SOLVER -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div class="lg:col-span-6">
        <ObjectivePanel />
      </div>
      <div class="lg:col-span-6">
        <SolverHUD @open-reset-modal="isResetModalOpen = true" />
      </div>
    </section>

    <!-- SECTION 2: MISSION STEP PROGRESSION TRACKER (FULL WIDTH) -->
    <section class="w-full">
      <MissionStepTracker />
    </section>

    <!-- SECTION 3: VIRTUAL NETWORK TOPOLOGY CANVAS (FULL WIDTH) -->
    <section class="w-full">
      <NetworkTopologyCanvas />
    </section>

    <!-- SECTION 4: INTERACTIVE ATTACKER TERMINAL (FULL WIDTH) -->
    <section class="w-full">
      <XtermTerminal ref="terminalRef" />
    </section>

    <!-- SECTION 5: TOOL DOCK & PROGRESSIVE HINTS -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Curated Tool Dock -->
      <div class="lg:col-span-7">
        <ToolDock @execute-command="handleToolExecute" />
      </div>

      <!-- Hints System -->
      <div class="lg:col-span-5">
        <HintsSystem />
      </div>
    </section>

    <!-- Global Modals & Drawers -->
    <InfoDrawer />
    <LogViewerModal />

    <!-- Reset Confirmation Modal -->
    <Modal
      v-model="isResetModalOpen"
      title="RESET LEVEL PROGRESS"
      subtitle="Inline Confirmation Protocol"
      confirm-text="CONFIRM RESET"
      cancel-text="CANCEL"
      confirm-variant="danger"
      @confirm="handleConfirmReset"
    >
      <div class="space-y-3 font-code text-xs text-[var(--color-danger)]">
        <p class="font-bold">
          WARNING: Resetting Level {{ activeLevelNum }} will clear all revealed hints, discovered target hosts, submitted flags, and reset VM state.
        </p>
        <p class="text-[var(--color-body)]">Are you sure you want to proceed?</p>
      </div>
    </Modal>
  </main>
</template>

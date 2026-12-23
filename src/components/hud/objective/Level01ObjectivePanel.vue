<script setup>
import { levelStore } from '@/stores/levelStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { getInfoEntry } from '@/services/info/infoRegistry.js';
import BaseObjectivePanel from './BaseObjectivePanel.vue';

const triggerInfo = (entryKey) => {
  if (!entryKey) return;
  const resolved = getInfoEntry(entryKey, levelStore.levelData);
  if (resolved) {
    uiStore.openInfoDrawer(entryKey, resolved);
  }
};
</script>

<template>
  <BaseObjectivePanel
    title="Level 1: Subnet Recon"
    difficulty="Beginner"
    estimated-time="3–5 minutes"
    summary="Sweep subnet 10.10.1.0/24 to discover active target hosts, verify host liveness, audit open listening TCP ports, and complete network mapping."
  >
    <template #metadata>
      <div class="flex items-center gap-4 pt-1 text-[11px] text-[var(--color-secondary)] flex-wrap border-t border-[var(--color-muted)]/50 mt-2 font-code">
        <span>SUBNET RANGE: <strong class="text-[var(--color-primary)] hover:underline cursor-pointer font-mono" @click="triggerInfo('10.10.1.0/24')">10.10.1.0/24</strong></span>
      </div>
    </template>
  </BaseObjectivePanel>
</template>

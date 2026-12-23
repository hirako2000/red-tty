<script setup>
import { computed } from 'vue';
import { levelStore } from '@/stores/levelStore.js';
import { Target, ShieldAlert, Award } from '@lucide/vue';

defineProps({
  title: { type: String, default: '' },
  difficulty: { type: String, default: 'Beginner' },
  estimatedTime: { type: String, default: '3-5 minutes' },
  summary: { type: String, default: '' },
});
</script>

<template>
  <div class="hud-panel-bright chamfer-lg p-6 space-y-5 relative corner-ticks font-code border-[var(--color-primary)]">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between border-b border-[var(--color-muted)] pb-3 gap-2">
      <div class="space-y-0.5">
        <div class="flex items-center gap-2">
          <Target class="w-5 h-5 text-[var(--color-primary)]" />
          <h2 class="text-base sm:text-lg font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow">
            {{ title || levelStore.levelData?.shortTitle || 'LEVEL OBJECTIVE' }}
          </h2>
        </div>
        <p class="text-xs text-[var(--color-secondary)]">
          DIFFICULTY: <strong class="text-[var(--color-primary)]">{{ difficulty || levelStore.levelData?.difficulty }}</strong> | ESTIMATED: {{ estimatedTime || levelStore.levelData?.estimatedTime }}
        </p>
      </div>

      <!-- Level Completion Badge -->
      <div
        :class="[
          'px-3 py-1 font-bold uppercase text-xs border chamfer-sm flex items-center gap-2',
          levelStore.status.includes('solved')
            ? 'bg-[var(--color-primary-dim)] text-[var(--color-primary)] border-[var(--color-primary)] text-glow shadow-[0_0_12px_var(--color-primary-glow)]'
            : 'bg-[var(--color-bg-void)] text-[var(--color-subtle)] border-[var(--color-muted)]',
        ]"
      >
        <Award v-if="levelStore.status.includes('solved')" class="w-4 h-4 text-[var(--color-primary)]" />
        <ShieldAlert v-else class="w-4 h-4 text-[var(--color-subtle)]" />
        STATUS: {{ levelStore.status.replace(/_/g, ' ').toUpperCase() }}
      </div>
    </div>

    <!-- Objective Summary -->
    <div class="border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm p-4 text-xs text-[var(--color-body)] leading-relaxed space-y-2">
      <div class="font-bold text-[var(--color-primary)] uppercase tracking-wider">// MISSION GOAL</div>
      <p>{{ summary || levelStore.levelData?.objective?.summary }}</p>

      <!-- Slot for Level-Specific Target Metadata -->
      <slot name="metadata" />
    </div>

    <!-- Slot for Level-Specific Actions / Flag Submission -->
    <slot name="actions" />
  </div>
</template>

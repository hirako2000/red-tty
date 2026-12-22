<script setup>
import { ref, onMounted, watch } from 'vue';
import { levelStore } from '@/stores/levelStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { Target, Flag, CheckCircle, ShieldAlert, Award } from '@lucide/vue';
import Button from '@/components/Button.vue';

const flagInput = ref(levelStore.submittedFlag || '');

onMounted(() => {
  if (levelStore.submittedFlag) {
    flagInput.value = levelStore.submittedFlag;
  }
});

watch(() => levelStore.submittedFlag, (newFlag) => {
  if (newFlag) {
    flagInput.value = newFlag;
  }
});

const handleSubmit = async () => {
  if (!flagInput.value.trim()) return;
  await levelStore.submitFlag(flagInput.value);
};

const triggerInfo = (entryKey) => {
  const infoObj = levelStore.levelData?.infoEntries?.[entryKey];
  if (infoObj) {
    uiStore.openInfoDrawer(entryKey, infoObj);
  }
};
</script>

<template>
  <div class="hud-panel-bright chamfer-lg p-6 space-y-5 relative corner-ticks font-code">
    <!-- Header -->
    <div class="flex flex-wrap items-center justify-between border-b border-[var(--color-muted)] pb-3 gap-2">
      <div class="space-y-0.5">
        <div class="flex items-center gap-2">
          <Target class="w-5 h-5 text-[var(--color-primary)]" />
          <h2 class="text-base sm:text-lg font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow">
            {{ levelStore.levelData?.shortTitle || 'LEVEL 1 OBJECTIVE' }}
          </h2>
        </div>
        <p class="text-xs text-[var(--color-secondary)]">
          DIFFICULTY: <strong class="text-[var(--color-primary)]">{{ levelStore.levelData?.difficulty }}</strong> | ESTIMATED: {{ levelStore.levelData?.estimatedTime }}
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
    <div class="hud-panel chamfer-sm p-4 text-xs text-[var(--color-body)] leading-relaxed space-y-2">
      <div class="font-bold text-[var(--color-primary)] uppercase tracking-wider">// MISSION GOAL</div>
      <p>{{ levelStore.levelData?.objective?.summary }}</p>
      <div class="flex items-center gap-3 pt-1 text-[11px] text-[var(--color-secondary)]">
        <span>TARGET IP: <strong class="text-[var(--color-primary)] hover:underline cursor-pointer" @click="triggerInfo('10.10.1.20')">10.10.1.20</strong></span>
        <span>PORT: <strong class="text-[var(--color-primary)] hover:underline cursor-pointer" @click="triggerInfo('8080')">8080</strong></span>
      </div>
    </div>

    <!-- Flag Submission Form -->
    <div class="space-y-3">
      <div class="flex items-center justify-between text-xs font-bold text-[var(--color-primary)]">
        <span class="flex items-center gap-2">
          <Flag class="w-4 h-4 text-[var(--color-primary)]" />
          SUBMIT VERIFICATION FLAG
        </span>
        <button
          type="button"
          class="text-[10px] text-[var(--color-subtle)] hover:text-[var(--color-primary)] underline cursor-pointer"
          @click="triggerInfo('Flag')"
        >
          WHAT IS A FLAG?
        </button>
      </div>

      <form class="flex flex-col sm:flex-row gap-2" @submit.prevent="handleSubmit">
        <input
          v-model="flagInput"
          type="text"
          placeholder="FLAG{...}"
          class="flex-1 px-3 py-2 bg-[var(--color-bg-void)] border border-[var(--color-muted)] text-xs font-mono text-[var(--color-primary)] outline-none focus:border-[var(--color-primary)] chamfer-sm placeholder:text-[var(--color-subtle)]"
          :disabled="levelStore.status.includes('solved')"
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          :disabled="levelStore.status.includes('solved') || !flagInput.trim()"
        >
          <template #icon-left><CheckCircle class="w-4 h-4" /></template>
          VERIFY FLAG
        </Button>
      </form>

      <!-- Flag Verification Feedback Message -->
      <div
        v-if="levelStore.flagVerificationMessage"
        :class="[
          'p-3 text-xs font-bold chamfer-sm flex items-center gap-2 border',
          levelStore.flagVerificationSuccess
            ? 'bg-[var(--color-primary-dim)] text-[var(--color-primary)] border-[var(--color-primary)] text-glow'
            : 'bg-[var(--color-danger-dim)] text-[var(--color-danger)] border-[var(--color-danger)]',
        ]"
      >
        <span>{{ levelStore.flagVerificationMessage }}</span>
      </div>
    </div>
  </div>
</template>

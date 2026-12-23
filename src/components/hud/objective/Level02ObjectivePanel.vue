<script setup>
import { ref, onMounted, watch } from 'vue';
import { levelStore } from '@/stores/levelStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { getInfoEntry } from '@/services/info/infoRegistry.js';
import { Flag, CheckCircle } from '@lucide/vue';
import Button from '@/components/Button.vue';
import BaseObjectivePanel from './BaseObjectivePanel.vue';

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
  if (!entryKey) return;
  const resolved = getInfoEntry(entryKey, levelStore.levelData);
  if (resolved) {
    uiStore.openInfoDrawer(entryKey, resolved);
  }
};
</script>

<template>
  <BaseObjectivePanel
    title="Level 2: Service Exploitation"
    difficulty="Beginner"
    estimated-time="3–7 minutes"
    summary="Discover target host at 10.10.1.20, probe port 8080, enumerate diagnostic endpoints, and retrieve the proof flag from /root/flag.txt."
  >
    <template #metadata>
      <div class="flex items-center gap-4 pt-1 text-[11px] text-[var(--color-secondary)] flex-wrap border-t border-[var(--color-muted)]/50 mt-2 font-code">
        <span>TARGET IP: <strong class="text-[var(--color-primary)] hover:underline cursor-pointer font-mono" @click="triggerInfo('10.10.1.20')">10.10.1.20</strong></span>
        <span>PORT: <strong class="text-[var(--color-primary)] hover:underline cursor-pointer font-mono" @click="triggerInfo('8080')">8080</strong></span>
      </div>
    </template>

    <template #actions>
      <!-- Flag Submission Form -->
      <div class="space-y-3 font-code">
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
    </template>
  </BaseObjectivePanel>
</template>

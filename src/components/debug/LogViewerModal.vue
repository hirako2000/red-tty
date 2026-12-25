<script setup>
import { ref, computed } from 'vue';
import { uiStore } from '@/stores/uiStore.js';
import { logState, logger } from '@/services/logger.js';
import { useScrollLock } from '@/composables/useScrollLock.js';
import { X, Copy, Trash2, Filter, FileText, Check } from '@lucide/vue';
import Button from '@/components/Button.vue';

const copySuccess = ref(false);

const isOpen = computed(() => uiStore.logModal.isOpen);
useScrollLock(isOpen);

const levelFilter = ref('ALL');
const subsystemFilter = ref('ALL');

const levelsList = ['ALL', 'DEBUG', 'INFO', 'WARN', 'ERROR'];
const subsystemList = ['ALL', 'VM', 'NET', 'SOLVER', 'IDB', 'UI', 'FLAG', 'LEVEL'];

const filteredLogs = computed(() => {
  return logState.logs.filter((log) => {
    if (levelFilter.value !== 'ALL' && log.level !== levelFilter.value) {
      return false;
    }
    if (subsystemFilter.value !== 'ALL') {
      const cleanTag = log.tag.replace(/[\[\]]/g, '');
      if (!cleanTag.toLowerCase().includes(subsystemFilter.value.toLowerCase())) {
        return false;
      }
    }
    return true;
  });
});

const close = () => {
  uiStore.closeLogModal();
};

const copyLogs = async () => {
  const text = logger.exportLogsText();
  try {
    await navigator.clipboard.writeText(text);
    copySuccess.value = true;
    setTimeout(() => {
      copySuccess.value = false;
    }, 2000);
  } catch (err) {
    logger.error('UI', 'Failed to copy logs to clipboard', err);
  }
};

const clearLogs = () => {
  logger.clearLogs();
};
</script>

<template>
  <Teleport to="body">
    <Transition name="fade-slide">
      <div
        v-if="uiStore.logModal.isOpen"
        class="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm font-code text-xs"
        @click.self="close"
        @wheel.self.prevent
        @touchmove.self.prevent
      >
        <div class="hud-panel-bright w-full max-w-4xl h-[85vh] bg-[var(--color-bg-panel)] p-6 flex flex-col justify-between corner-ticks relative space-y-4 overscroll-contain">
          <!-- Header -->
          <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-3 shrink-0">
            <div class="space-y-0.5">
              <h3 class="text-base sm:text-lg font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow flex items-center gap-2">
                <FileText class="w-5 h-5 text-[var(--color-primary)]" />
                SYSTEM RUNTIME LOGS & OBSERVABILITY ENGINE
              </h3>
              <p class="text-xs text-[var(--color-subtle)]">
                // RING BUFFER CAPACITY: {{ logState.logs.length }} / 2000 ENTRIES
              </p>
            </div>

            <button
              type="button"
              class="p-1.5 text-[var(--color-subtle)] hover:text-[var(--color-danger)] transition cursor-pointer"
              @click="close"
            >
              <X class="w-5 h-5" />
            </button>
          </div>

          <!-- Filters Bar -->
          <div class="flex flex-wrap items-center justify-between gap-3 p-3 border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm shrink-0">
            <div class="flex items-center gap-4 flex-wrap">
              <div class="flex items-center gap-2">
                <span class="text-[10px] text-[var(--color-subtle)] uppercase">SEVERITY:</span>
                <select
                  v-model="levelFilter"
                  class="px-2 py-1 bg-[var(--color-bg-panel)] border border-[var(--color-muted)] text-[var(--color-primary)] text-xs font-code outline-none cursor-pointer chamfer-sm"
                >
                  <option v-for="l in levelsList" :key="l" :value="l">{{ l }}</option>
                </select>
              </div>

              <div class="flex items-center gap-2">
                <span class="text-[10px] text-[var(--color-subtle)] uppercase">SUBSYSTEM:</span>
                <select
                  v-model="subsystemFilter"
                  class="px-2 py-1 bg-[var(--color-bg-panel)] border border-[var(--color-muted)] text-[var(--color-primary)] text-xs font-code outline-none cursor-pointer chamfer-sm"
                >
                  <option v-for="s in subsystemList" :key="s" :value="s">{{ s }}</option>
                </select>
              </div>
            </div>

            <div class="flex items-center gap-2">
              <Button variant="outline" size="sm" @click="copyLogs">
                <template #icon-left>
                  <Check v-if="copySuccess" class="w-4 h-4 text-[var(--color-primary)]" />
                  <Copy v-else class="w-4 h-4" />
                </template>
                {{ copySuccess ? 'COPIED TO CLIPBOARD!' : 'COPY FULL LOG' }}
              </Button>

              <Button variant="danger" size="sm" @click="clearLogs">
                <template #icon-left><Trash2 class="w-4 h-4" /></template>
                CLEAR LOGS
              </Button>
            </div>
          </div>

          <!-- Log Content Area -->
          <div class="flex-1 min-h-0 p-4 border border-[var(--color-muted)] bg-[var(--color-bg-void)] overflow-y-auto space-y-1.5 font-mono text-[11px] leading-relaxed">
            <div v-if="!filteredLogs.length" class="text-[var(--color-subtle)] italic text-center py-8">
              No log entries match the selected filters.
            </div>

            <div
              v-for="entry in filteredLogs"
              :key="entry.id"
              class="flex flex-wrap items-start gap-2 border-b border-[var(--color-muted)]/40 pb-1"
            >
              <span class="text-[var(--color-subtle)] shrink-0">{{ entry.timestamp.split('T')[1].replace('Z','') }}</span>
              <span
                :class="[
                  'px-1.5 py-0.2 text-[10px] font-bold rounded-xs shrink-0',
                  entry.level === 'ERROR' ? 'bg-[var(--color-danger-dim)] text-[var(--color-danger)] border border-[var(--color-danger)]' : '',
                  entry.level === 'WARN' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40' : '',
                  entry.level === 'INFO' ? 'bg-[var(--color-primary-dim)] text-[var(--color-primary)]' : '',
                  entry.level === 'DEBUG' ? 'text-[var(--color-subtle)]' : '',
                ]"
              >
                {{ entry.level }}
              </span>
              <span class="text-[var(--color-secondary)] font-bold shrink-0">{{ entry.tag }}</span>
              <span class="text-[var(--color-body)] flex-1 break-words">{{ entry.message }}</span>
              <span v-if="entry.payload" class="w-full text-[10px] text-[var(--color-subtle)] pl-4">
                {{ JSON.stringify(entry.payload) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

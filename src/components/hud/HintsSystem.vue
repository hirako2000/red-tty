<script setup>
import { ref } from 'vue';
import { levelStore } from '@/stores/levelStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { getInfoEntry } from '@/services/info/infoRegistry.js';
import { HelpCircle, Lock, Unlock, ChevronDown, ChevronUp } from '@lucide/vue';
import Button from '@/components/Button.vue';

const expandedIndex = ref(null);

const toggleCollapse = (index) => {
  if (expandedIndex.value === index) {
    expandedIndex.value = null;
  } else {
    expandedIndex.value = index;
  }
};

const isUnlocked = (index) => {
  return levelStore.unlockedHints.includes(index);
};

const handleUnlock = async (index) => {
  await levelStore.unlockHint(index);
  expandedIndex.value = index;
};

const triggerInfo = (toolRef) => {
  if (!toolRef) return;
  const resolved = getInfoEntry(toolRef, levelStore.levelData);
  if (resolved) {
    uiStore.openInfoDrawer(toolRef, resolved);
  }
};

const escapeHtml = (unsafe) => {
  return (unsafe || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const renderFormattedInlineCode = (text) => {
  if (!text) return '';
  const escaped = escapeHtml(text);
  return escaped.replace(
    /`([^`]+)`/g,
    '<code class="px-1.5 py-0.5 bg-[var(--color-bg-void)] border border-[var(--color-primary)]/70 text-[var(--color-primary)] font-mono text-[11px] chamfer-sm">$1</code>'
  );
};
</script>

<template>
  <div class="hud-panel chamfer-lg p-6 space-y-4 relative font-code">
    <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-3">
      <div class="flex items-center gap-2">
        <HelpCircle class="w-5 h-5 text-[var(--color-primary)]" />
        <h3 class="text-sm sm:text-base font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow">
          PROGRESSIVE HINTS SYSTEM
        </h3>
      </div>
      <span class="text-xs text-[var(--color-subtle)]">
        UNLOCKED: {{ levelStore.unlockedHints.length }} / {{ levelStore.levelData?.hints?.length || 0 }}
      </span>
    </div>

    <!-- Hints Accordion -->
    <div class="space-y-3">
      <div
        v-for="(hint, idx) in levelStore.levelData?.hints"
        :key="hint.id"
        class="border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm overflow-hidden"
      >
        <!-- Hint Header Bar -->
        <div
          class="flex items-center justify-between p-3 cursor-pointer hover:bg-[var(--color-primary-dim)] transition"
          @click="isUnlocked(idx) ? toggleCollapse(idx) : null"
        >
          <div class="flex items-center gap-3">
            <Unlock v-if="isUnlocked(idx)" class="w-4 h-4 text-[var(--color-primary)] shrink-0" />
            <Lock v-else class="w-4 h-4 text-[var(--color-subtle)] shrink-0" />

            <span class="text-xs font-bold" :class="isUnlocked(idx) ? 'text-[var(--color-primary)]' : 'text-[var(--color-subtle)]'">
              {{ hint.title }}
            </span>
          </div>

          <div class="flex items-center gap-2">
            <Button
              v-if="!isUnlocked(idx)"
              variant="outline"
              size="sm"
              @click.stop="handleUnlock(idx)"
            >
              UNLOCK HINT #{{ idx + 1 }}
            </Button>

            <template v-else>
              <button
                v-if="hint.toolRef"
                type="button"
                class="px-2 py-0.5 text-[10px] border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] hover:bg-[var(--color-primary)] hover:text-[var(--color-bg-void)] transition chamfer-sm cursor-pointer"
                title="Inspect Info Entry"
                @click.stop="triggerInfo(hint.toolRef)"
              >
                INFO: {{ hint.toolRef }}
              </button>

              <ChevronDown v-if="expandedIndex !== idx" class="w-4 h-4 text-[var(--color-subtle)]" />
              <ChevronUp v-else class="w-4 h-4 text-[var(--color-primary)]" />
            </template>
          </div>
        </div>

        <!-- Hint Body Content -->
        <div
          v-if="isUnlocked(idx) && expandedIndex === idx"
          class="p-4 border-t border-[var(--color-muted)] bg-[var(--color-bg-panel)] text-xs text-[var(--color-body)] leading-relaxed space-y-2"
        >
          <p v-html="renderFormattedInlineCode(hint.text)"></p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { uiStore } from '@/stores/uiStore.js';
import { levelStore } from '@/stores/levelStore.js';
import { getInfoEntry } from '@/services/info/infoRegistry.js';
import { X, Info as InfoIcon, ChevronDown, ChevronRight, ExternalLink } from '@lucide/vue';
import Button from '@/components/Button.vue';

const expandedItems = ref(new Set());

const entry = computed(() => {
  const drawer = uiStore.infoDrawer;
  if (!drawer || (!drawer.key && !drawer.title && !drawer.entryKey)) return drawer;
  const keyToLookup = drawer.key || drawer.entryKey;
  const resolved = getInfoEntry(keyToLookup, levelStore.levelData);
  if (resolved) {
    return resolved;
  }
  return drawer;
});

const getItemSummary = (item) => {
  if (typeof item === 'object' && item.summary) {
    return item.summary;
  }
  if (typeof item === 'string') {
    return 'Usage';
  }
  return 'Concept';
};

const toggleItem = (idx) => {
  const newSet = new Set(expandedItems.value);
  if (newSet.has(idx)) {
    newSet.delete(idx);
  } else {
    newSet.add(idx);
  }
  expandedItems.value = newSet;
};

const close = () => {
  expandedItems.value = new Set();
  uiStore.closeInfoDrawer();
};
</script>

<template>
  <Teleport to="body">
    <Transition name="fade-slide">
      <div
        v-if="uiStore.infoDrawer.isOpen"
        class="fixed inset-0 z-[1100] flex justify-end bg-black/60 backdrop-blur-xs font-code text-xs"
        @click.self="close"
      >
        <div class="hud-panel-bright w-full max-w-md h-full bg-[var(--color-bg-panel)] border-l border-[var(--color-primary)] p-6 flex flex-col justify-between shadow-2xl corner-ticks overflow-y-auto space-y-6">
          <!-- Drawer Header -->
          <div class="space-y-4 border-b border-[var(--color-muted)] pb-4">
            <div class="flex items-center justify-between">
              <span class="px-2 py-0.5 text-[10px] font-bold uppercase border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] chamfer-sm">
                INFO // {{ entry.category || 'EXPLANATION' }}
              </span>
              <button
                type="button"
                class="p-1 text-[var(--color-subtle)] hover:text-[var(--color-danger)] transition cursor-pointer"
                @click="close"
              >
                <X class="w-5 h-5" />
              </button>
            </div>

            <h3 class="text-lg font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow flex items-center gap-2">
              <InfoIcon class="w-5 h-5 text-[var(--color-primary)] shrink-0" />
              {{ entry.title }}
            </h3>
          </div>

          <!-- Main Explanation Content -->
          <div class="flex-1 space-y-5">
            <div class="hud-panel chamfer-sm p-4 text-[var(--color-body)] leading-relaxed text-xs">
              {{ entry.description }}
            </div>

            <!-- Collapsible Details Section -->
            <div v-if="entry.details && entry.details.length" class="space-y-3">
              <div class="flex items-center justify-between text-[10px] font-bold text-[var(--color-subtle)] uppercase tracking-wider">
                <span>// TECHNICAL CONTEXT & CONCEPTS</span>
                <span>{{ entry.details.length }} CONCEPTS</span>
              </div>

              <div class="space-y-2">
                <div
                  v-for="(item, idx) in entry.details"
                  :key="idx"
                  class="border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm font-code overflow-hidden"
                >
                  <!-- Collapsible Item Header -->
                  <div
                    class="p-3 flex items-center justify-between cursor-pointer hover:bg-[var(--color-primary-dim)]/50 transition-colors"
                    @click="toggleItem(idx)"
                  >
                    <div class="flex items-center gap-2 min-w-0">
                      <ChevronDown v-if="expandedItems.has(idx)" class="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                      <ChevronRight v-else class="w-4 h-4 text-[var(--color-subtle)] shrink-0" />
                      <span class="text-xs font-bold text-[var(--color-primary)] uppercase truncate">
                        {{ getItemSummary(item) }}
                      </span>
                    </div>
                    <span class="text-[10px] text-[var(--color-subtle)] uppercase shrink-0 font-mono">
                      {{ expandedItems.has(idx) ? '[-]' : '[+]' }}
                    </span>
                  </div>

                  <!-- Collapsible Item Body (Collapsed by Default) -->
                  <Transition name="fade-slide">
                    <div v-if="expandedItems.has(idx)" class="p-3.5 border-t border-[var(--color-muted)]/60 bg-[var(--color-bg-panel)] space-y-2.5 text-xs">
                      <p class="text-[var(--color-body)] leading-relaxed">
                        {{ typeof item === 'object' ? item.explanation : item }}
                      </p>

                      <!-- Wikipedia Reference Link -->
                      <div v-if="typeof item === 'object' && item.wikiUrl" class="pt-2 border-t border-[var(--color-muted)]/40 flex items-center gap-1.5 text-[11px]">
                        <ExternalLink class="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <a
                          :href="item.wikiUrl"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="text-cyan-400 hover:underline font-mono flex items-center gap-1"
                        >
                          Wikipedia: {{ item.wikiTitle || item.summary }} <span class="text-[9px]">↗</span>
                        </a>
                      </div>
                    </div>
                  </Transition>
                </div>
              </div>
            </div>
          </div>

          <!-- Footer Actions -->
          <div class="pt-4 border-t border-[var(--color-muted)] flex justify-end">
            <Button variant="outline" size="sm" @click="close">
              CLOSE [ESC]
            </Button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

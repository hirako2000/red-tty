<script setup>
import { ref, computed } from 'vue';
import { uiStore } from '@/stores/uiStore.js';
import { levelStore } from '@/stores/levelStore.js';
import { getInfoEntry } from '@/services/info/infoRegistry.js';
import { useScrollLock } from '@/composables/useScrollLock.js';
import { X, Info as InfoIcon, ChevronDown, ChevronRight, ExternalLink, Terminal } from '@lucide/vue';
import Button from '@/components/Button.vue';

const expandedItems = ref(new Set());
const isOpen = computed(() => uiStore.infoDrawer.isOpen);
useScrollLock(isOpen);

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

const parseExplanationContent = (explanationText) => {
  if (!explanationText) return [];
  const rawLines = String(explanationText).split('\n').map((l) => l.trim()).filter(Boolean);
  const blocks = [];

  for (let i = 0; i < rawLines.length; i++) {
    const line = rawLines[i];

    // Case 1: Comment line starting with '#'
    if (line.startsWith('#')) {
      const commentText = line.slice(1).trim();
      const nextLine = rawLines[i + 1] ? rawLines[i + 1].trim() : '';

      // If next line is a code command enclosed in backticks e.g. `ping -c 4 <target-ip>`
      if (nextLine.startsWith('`') && nextLine.endsWith('`')) {
        const cleanCode = nextLine.slice(1, -1).trim();
        blocks.push({
          type: 'code-block',
          comment: commentText,
          code: cleanCode,
        });
        i++; // consume next line as code
        continue;
      }

      blocks.push({
        type: 'comment',
        text: commentText,
      });
      continue;
    }

    // Case 2: Pure code command enclosed in backticks e.g. `nmap -sn 10.10.1.0/24`
    if (line.startsWith('`') && line.endsWith('`')) {
      const cleanCode = line.slice(1, -1).trim();
      blocks.push({
        type: 'code-block',
        comment: null,
        code: cleanCode,
      });
      continue;
    }

    // Case 3: Bullet item starting with '•' or '-'
    if (line.startsWith('•') || line.startsWith('-')) {
      const cleanText = line.replace(/^[•\-]\s*/, '').trim();
      blocks.push({
        type: 'bullet',
        text: cleanText,
      });
      continue;
    }

    // Case 4: Standard short paragraph text
    blocks.push({
      type: 'paragraph',
      text: line,
    });
  }

  return blocks;
};
</script>

<template>
  <Teleport to="body">
    <Transition name="fade-slide">
      <div
        v-if="uiStore.infoDrawer.isOpen"
        class="fixed inset-0 z-[1100] flex justify-end bg-black/60 backdrop-blur-xs font-code text-xs"
        @click.self="close"
        @wheel.self.prevent
        @touchmove.self.prevent
      >
        <div class="hud-panel-bright w-full max-w-md h-full bg-[var(--color-bg-panel)] border-l border-[var(--color-primary)] p-6 flex flex-col justify-between shadow-2xl corner-ticks overflow-y-auto overscroll-contain space-y-6">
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
                    <div v-if="expandedItems.has(idx)" class="p-3.5 border-t border-[var(--color-muted)]/60 bg-[var(--color-bg-panel)] space-y-3 text-xs">
                      <div class="space-y-2 leading-relaxed">
                        <template v-for="(block, bIdx) in parseExplanationContent(typeof item === 'object' ? item.explanation : item)" :key="bIdx">
                          <!-- Pure Code Block with # Comment Header -->
                          <div v-if="block.type === 'code-block'" class="my-2 border border-[var(--color-primary)]/60 bg-[var(--color-bg-void)] chamfer-sm font-mono text-[11px] overflow-hidden">
                            <div v-if="block.comment" class="px-3 py-1 bg-[var(--color-bg-panel)] border-b border-[var(--color-muted)] text-[var(--color-subtle)] text-[10px] flex items-center gap-1.5">
                              <Terminal class="w-3 h-3 text-[var(--color-primary)] shrink-0" />
                              <span># {{ block.comment }}</span>
                            </div>
                            <div class="p-2.5 text-[var(--color-primary)] text-glow font-bold overflow-x-auto">
                              $ {{ block.code }}
                            </div>
                          </div>

                          <!-- Comment Line -->
                          <div v-else-if="block.type === 'comment'" class="text-[var(--color-subtle)] font-mono text-[11px] italic">
                            # {{ block.text }}
                          </div>

                          <!-- Bullet Item -->
                          <div v-else-if="block.type === 'bullet'" class="pl-3 border-l-2 border-[var(--color-primary)]/80 bg-[var(--color-bg-void)] p-2 chamfer-sm text-[11px] font-mono text-[var(--color-primary)]">
                            <span class="text-[var(--color-primary)] font-bold mr-1.5">›</span>
                            <span v-html="renderFormattedInlineCode(block.text)"></span>
                          </div>

                          <!-- Short Paragraph -->
                          <p v-else class="text-[var(--color-body)] leading-relaxed" v-html="renderFormattedInlineCode(block.text)"></p>
                        </template>
                      </div>

                      <!-- Reference Links (Wikipedia / NIST NVD) -->
                      <div v-if="typeof item === 'object' && (item.wikiUrl || item.nistUrl || item.refUrl)" class="pt-2 border-t border-[var(--color-muted)]/40 space-y-1.5 text-[11px]">
                        <div v-if="item.wikiUrl" class="flex items-center gap-1.5">
                          <ExternalLink class="w-3.5 h-3.5 text-[var(--color-tertiary)] shrink-0" />
                          <a
                            :href="item.wikiUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-[var(--color-tertiary)] hover:underline font-mono flex items-center gap-1"
                          >
                            Wikipedia: {{ item.wikiTitle || item.summary }} <span class="text-[9px]">↗</span>
                          </a>
                        </div>

                        <div v-if="item.nistUrl" class="flex items-center gap-1.5">
                          <ExternalLink class="w-3.5 h-3.5 text-[var(--color-tertiary)] shrink-0" />
                          <a
                            :href="item.nistUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-[var(--color-tertiary)] hover:underline font-mono flex items-center gap-1"
                          >
                            NIST NVD: {{ item.nistTitle || 'CVE-2026-123158 Detail' }} <span class="text-[9px]">↗</span>
                          </a>
                        </div>

                        <div v-if="item.refUrl && !item.wikiUrl && !item.nistUrl" class="flex items-center gap-1.5">
                          <ExternalLink class="w-3.5 h-3.5 text-[var(--color-tertiary)] shrink-0" />
                          <a
                            :href="item.refUrl"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="text-[var(--color-tertiary)] hover:underline font-mono flex items-center gap-1"
                          >
                            Reference: {{ item.refTitle || item.summary }} <span class="text-[9px]">↗</span>
                          </a>
                        </div>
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

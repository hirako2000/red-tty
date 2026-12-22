<script setup>
import { uiStore } from '@/stores/uiStore.js';
import { X, HelpCircle, Info as InfoIcon, ArrowRight } from '@lucide/vue';
import Button from '@/components/Button.vue';

const close = () => {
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
                INFO // {{ uiStore.infoDrawer.category || 'EXPLANATION' }}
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
              {{ uiStore.infoDrawer.title }}
            </h3>
          </div>

          <!-- Main Explanation Content -->
          <div class="flex-1 space-y-5">
            <div class="hud-panel chamfer-sm p-4 text-[var(--color-body)] leading-relaxed text-xs">
              {{ uiStore.infoDrawer.description }}
            </div>

            <div v-if="uiStore.infoDrawer.details && uiStore.infoDrawer.details.length" class="space-y-3">
              <div class="text-[10px] font-bold text-[var(--color-subtle)] uppercase tracking-wider">// TECHNICAL CONTEXT & DETAILS</div>
              <ul class="space-y-2">
                <li
                  v-for="(detail, idx) in uiStore.infoDrawer.details"
                  :key="idx"
                  class="flex items-start gap-2 p-2.5 border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm text-xs text-[var(--color-secondary)]"
                >
                  <ArrowRight class="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0 mt-0.5" />
                  <span>{{ detail }}</span>
                </li>
              </ul>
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

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useScrollLock } from '@/composables/useScrollLock.js';
import { Info as InfoIcon } from '@lucide/vue';
import Button from './Button.vue';

const props = defineProps({
  text: {
    type: String,
    default: '',
  },
  title: {
    type: String,
    default: 'SYSTEM ADVISORY',
  },
  size: {
    type: String,
    default: 'md',
  },
});

const isOpen = ref(false);
useScrollLock(isOpen);

const openInfo = (e) => {
  e?.stopPropagation();
  isOpen.value = true;
};

const closeInfo = () => {
  isOpen.value = false;
};

const handleKeyDown = (e) => {
  if (e.key === 'Escape' && isOpen.value) {
    closeInfo();
  }
};

onMounted(() => {
  window.addEventListener('keydown', handleKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
});
</script>

<template>
  <div class="inline-block select-none shrink-0">
    <!-- Info Trigger Icon Button -->
    <button
      type="button"
      :class="[
        'inline-flex items-center justify-center rounded-xs transition-all duration-150 cursor-pointer outline-none border border-[var(--color-muted)] bg-[var(--color-bg-panel)] text-[var(--color-primary)] hover:border-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] hover:shadow-[0_0_10px_var(--color-primary-glow)] shrink-0',
        size === 'sm' ? 'w-5 h-5 text-[10px]' : 'w-6 h-6 text-xs',
      ]"
      :title="title"
      @click="openInfo"
    >
      <InfoIcon class="w-3.5 h-3.5 shrink-0" />
    </button>

    <!-- Info Teleported Modal Dialog Overlay -->
    <Teleport to="body">
      <Transition name="fade-slide">
        <div
          v-if="isOpen"
          class="fixed inset-0 z-[1050] flex items-center justify-center p-4 bg-[var(--color-bg-void)]/80 backdrop-blur-sm"
          @click.self="closeInfo"
          @wheel.self.prevent
          @touchmove.self.prevent
        >
          <div
            class="w-full max-w-md p-5 hud-panel-bright chamfer-md space-y-4 corner-ticks relative shadow-[0_0_24px_var(--color-primary-glow)] font-code text-xs max-h-[90vh] overflow-y-auto overscroll-contain"
          >
            <!-- Header -->
            <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-2.5">
              <span class="font-bold text-[var(--color-primary)] text-glow tracking-[0.16em] uppercase flex items-center gap-2 text-sm min-w-0">
                <InfoIcon class="w-4 h-4 text-[var(--color-primary)] shrink-0" />
                <span class="truncate">{{ title }}</span>
              </span>
              <button
                type="button"
                class="px-2 py-0.5 text-xs font-code border border-[var(--color-muted)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)] transition cursor-pointer text-[var(--color-subtle)] shrink-0"
                @click="closeInfo"
              >
                ESC [X]
              </button>
            </div>

            <!-- Body -->
            <div class="text-[var(--color-body)] leading-relaxed text-xs sm:text-sm space-y-2">
              <slot>{{ text }}</slot>
            </div>

            <!-- Footer -->
            <div class="pt-3 border-t border-[var(--color-muted)]/80 flex justify-end">
              <Button
                variant="primary"
                size="sm"
                @click="closeInfo"
              >
                ACKNOWLEDGE
              </Button>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

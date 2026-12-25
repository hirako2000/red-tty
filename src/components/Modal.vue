<script setup>
import { computed, onMounted, onUnmounted } from 'vue';
import { useScrollLock } from '@/composables/useScrollLock.js';
import Button from './Button.vue';

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: '',
  },
  confirmText: {
    type: String,
    default: 'CONFIRM',
  },
  cancelText: {
    type: String,
    default: 'CANCEL',
  },
  confirmVariant: {
    type: String,
    default: 'primary',
  },
  cancelVariant: {
    type: String,
    default: 'outline',
  },
  showCancel: {
    type: Boolean,
    default: true,
  },
  bright: {
    type: Boolean,
    default: true,
  },
  closeOnBackdrop: {
    type: Boolean,
    default: true,
  },
});

const emit = defineEmits(['update:modelValue', 'confirm', 'cancel', 'close']);

const isOpen = computed(() => props.modelValue);
useScrollLock(isOpen);

const close = () => {
  emit('update:modelValue', false);
  emit('close');
};

const handleConfirm = () => {
  emit('confirm');
  close();
};

const handleCancel = () => {
  emit('cancel');
  close();
};

const handleBackdropClick = () => {
  if (props.closeOnBackdrop) {
    handleCancel();
  }
};

const handleKeyDown = (e) => {
  if (e.key === 'Escape' && props.modelValue) {
    handleCancel();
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
  <Teleport to="body">
    <Transition name="fade-slide">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-[var(--color-bg-void)]/85 backdrop-blur-sm"
        @click.self="handleBackdropClick"
        @wheel.self.prevent
        @touchmove.self.prevent
      >
        <div
          :class="[
            'w-full max-w-lg p-6 space-y-5 chamfer-lg relative max-h-[90vh] overflow-y-auto overscroll-contain',
            bright ? 'hud-panel-bright corner-ticks' : 'hud-panel',
          ]"
        >
          <!-- Modal Header -->
          <div class="flex items-start justify-between border-b border-[var(--color-muted)] pb-3">
            <div class="space-y-0.5">
              <h3 v-if="title || $slots.title" class="text-base sm:text-lg tracking-[0.2em] font-bold text-glow text-[var(--color-primary)] uppercase flex items-center gap-2">
                <slot name="title">{{ title }}</slot>
              </h3>
              <p v-if="subtitle" class="text-xs font-code text-[var(--color-subtle)] tracking-[0.14em]">
                // {{ subtitle }}
              </p>
            </div>

            <button
              type="button"
              class="px-2.5 py-1 text-xs font-code border border-[var(--color-muted)] hover:border-[var(--color-danger)] hover:text-[var(--color-danger)] transition cursor-pointer text-[var(--color-subtle)]"
              @click="handleCancel"
            >
              ESC [X]
            </button>
          </div>

          <!-- Modal Body Content -->
          <div class="font-code text-xs sm:text-sm text-[var(--color-body)] leading-relaxed space-y-3">
            <slot />
          </div>

          <!-- Modal Footer with Confirm & Cancel Action Buttons -->
          <div v-if="$slots.footer || confirmText || showCancel" class="flex items-center justify-end gap-3 pt-3 border-t border-[var(--color-muted)]/80">
            <slot name="footer">
              <Button
                v-if="showCancel"
                :variant="cancelVariant"
                size="sm"
                @click="handleCancel"
              >
                {{ cancelText }}
              </Button>

              <Button
                :variant="confirmVariant"
                size="sm"
                @click="handleConfirm"
              >
                {{ confirmText }}
              </Button>
            </slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

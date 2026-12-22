<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: '',
  },
  modelValue: {
    type: Boolean,
    default: undefined,
  },
  defaultOpen: {
    type: Boolean,
    default: true,
  },
  bright: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:modelValue', 'toggle']);

const internalOpen = ref(props.modelValue !== undefined ? props.modelValue : props.defaultOpen);

watch(() => props.modelValue, (val) => {
  if (val !== undefined) {
    internalOpen.value = val;
  }
});

const toggle = () => {
  internalOpen.value = !internalOpen.value;
  emit('update:modelValue', internalOpen.value);
  emit('toggle', internalOpen.value);
};
</script>

<template>
  <div
    :class="[
      'chamfer-md transition-all duration-200 relative overflow-hidden',
      bright ? 'hud-panel-bright corner-ticks' : 'hud-panel',
    ]"
  >
    <!-- Expandable Header Bar / Trigger -->
    <button
      type="button"
      class="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer select-none outline-none group"
      @click="toggle"
    >
      <div class="space-y-0.5">
        <div v-if="title || $slots.title" class="text-xs sm:text-sm tracking-[0.2em] text-[var(--neon-green)] text-glow font-bold uppercase flex items-center gap-2">
          <slot name="title">{{ title }}</slot>
        </div>
        <p v-if="subtitle" class="text-xs font-code text-[var(--color-subtle)] tracking-[0.14em]">
          // {{ subtitle }}
        </p>
      </div>

      <div class="flex items-center gap-2 text-[var(--neon-green)] shrink-0">
        <span class="text-[10px] font-code opacity-70 group-hover:opacity-100 uppercase transition-opacity">
          {{ internalOpen ? 'COLLAPSE [-]' : 'EXPAND [+]' }}
        </span>
        <div
          :class="[
            'transition-transform duration-300 transform',
            internalOpen ? 'rotate-180' : 'rotate-0',
          ]"
        >
          <svg class="w-4 h-4 text-[var(--neon-green)] drop-shadow-[0_0_6px_var(--neon-green-glow)]" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="4,6 20,6 12,18"></polygon>
          </svg>
        </div>
      </div>
    </button>

    <!-- Collapsible Body Content -->
    <Transition name="collapse-transition">
      <div v-show="internalOpen" class="px-4 sm:px-5 pb-5 pt-1 border-t border-[var(--muted-green)]/60">
        <div class="font-code text-xs sm:text-sm text-[var(--color-text-body)] leading-relaxed">
          <slot />
        </div>
      </div>
    </Transition>
  </div>
</template>

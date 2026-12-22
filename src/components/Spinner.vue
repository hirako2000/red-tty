<script setup>
import { computed } from 'vue';

const props = defineProps({
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v),
  },
  label: {
    type: String,
    default: '',
  },
});

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'w-4 h-4';
    case 'lg':
      return 'w-8 h-8';
    case 'md':
    default:
      return 'w-6 h-6';
  }
});
</script>

<template>
  <div class="inline-flex items-center gap-2.5 text-[var(--neon-green)]">
    <div :class="['relative flex items-center justify-center animate-spin', sizeClasses]">
      <svg class="w-full h-full text-[var(--neon-green)] drop-shadow-[0_0_8px_var(--neon-green-glow)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <path d="M12 2a10 10 0 1 0 10 10" stroke-dasharray="32" stroke-dashoffset="10" />
      </svg>
    </div>
    <span v-if="label" class="text-xs font-code tracking-[0.16em] uppercase text-[var(--color-secondary)] fade-smooth">{{ label }}</span>
  </div>
</template>

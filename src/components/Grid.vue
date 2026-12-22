<script setup>
import { computed } from 'vue';

const props = defineProps({
  cols: {
    type: [Number, String],
    default: 3,
  },
  gap: {
    type: String,
    default: 'md',
    validator: (v) => ['none', 'sm', 'md', 'lg', 'xl'].includes(v),
  },
});

const colsClass = computed(() => {
  const c = Number(props.cols);
  switch (c) {
    case 1:
      return 'grid-cols-1';
    case 2:
      return 'grid-cols-1 sm:grid-cols-2';
    case 4:
      return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
    case 6:
      return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6';
    case 12:
      return 'grid-cols-4 sm:grid-cols-6 lg:grid-cols-12';
    case 3:
    default:
      return 'grid-cols-1 md:grid-cols-3';
  }
});

const gapClass = computed(() => {
  switch (props.gap) {
    case 'none':
      return 'gap-0';
    case 'sm':
      return 'gap-3';
    case 'lg':
      return 'gap-8';
    case 'xl':
      return 'gap-10';
    case 'md':
    default:
      return 'gap-6';
  }
});
</script>

<template>
  <div :class="['grid w-full', colsClass, gapClass]">
    <slot />
  </div>
</template>

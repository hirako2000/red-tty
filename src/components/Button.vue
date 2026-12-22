<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: (v) => ['primary', 'secondary', 'outline', 'danger', 'ghost'].includes(v),
  },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v),
  },
  type: {
    type: String,
    default: 'button',
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['click']);

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'primary':
      return 'cyber-btn-primary';
    case 'secondary':
      return 'cyber-btn-secondary';
    case 'outline':
      return 'cyber-btn-outline';
    case 'danger':
      return 'cyber-btn-danger';
    case 'ghost':
      return 'cyber-btn-ghost';
    default:
      return 'cyber-btn-primary';
  }
});

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return '!py-1.5 !px-3.5 !text-xs';
    case 'lg':
      return '!py-3.5 !px-7 !text-base';
    case 'md':
    default:
      return '!py-2.5 !px-5 !text-sm';
  }
});
</script>

<template>
  <button
    :type="type"
    :disabled="disabled"
    :class="[
      'cyber-btn',
      variantClasses,
      sizeClasses,
    ]"
    @click="$emit('click', $event)"
  >
    <slot name="icon-left" />
    <slot />
    <slot name="icon-right" />
  </button>
</template>

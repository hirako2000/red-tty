<script setup>
import { ref } from 'vue';
import { Clock } from '@lucide/vue';

defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  id: {
    type: String,
    default: () => `time-${Math.random().toString(36).substr(2, 9)}`,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  min: {
    type: String,
    default: '',
  },
  max: {
    type: String,
    default: '',
  },
  step: {
    type: [String, Number],
    default: '',
  },
});

defineEmits(['update:modelValue']);

const inputRef = ref(null);

const handleInputClick = () => {
  if (inputRef.value && typeof inputRef.value.showPicker === 'function') {
    try {
      inputRef.value.showPicker();
    } catch (err) {
      // showPicker requires user gesture or browser support
    }
  }
};
</script>

<template>
  <div class="space-y-1.5">
    <label v-if="label" :for="id" class="block text-[11px] tracking-[0.18em] text-[var(--color-subtle)] uppercase font-code">
      {{ label }}
    </label>
    <div class="relative cursor-pointer" @click="handleInputClick">
      <span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--color-primary)] pointer-events-none drop-shadow-[0_0_6px_var(--color-primary-glow)]">
        <Clock class="w-4 h-4" />
      </span>
      <input
        :id="id"
        ref="inputRef"
        type="time"
        :value="modelValue"
        :disabled="disabled"
        :min="min"
        :max="max"
        :step="step"
        class="block w-full pl-7 pr-3 py-2.5 bg-[var(--color-bg-void)] border border-[var(--color-muted)] focus:border-[var(--color-primary)] focus:shadow-[0_0_12px_var(--color-primary-glow)] outline-none font-code text-sm text-[var(--color-primary)] placeholder:text-[var(--color-subtle)] chamfer-sm transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed [color-scheme:dark] cursor-pointer"
        @input="$emit('update:modelValue', $event.target.value)"
      />
    </div>
  </div>
</template>

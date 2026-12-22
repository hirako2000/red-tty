<script setup>
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  label: {
    type: String,
    default: '',
  },
  id: {
    type: String,
    default: () => `toggle-${Math.random().toString(36).substr(2, 9)}`,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  variant: {
    type: String,
    default: 'switch', // 'switch' | 'checkbox'
  },
  size: {
    type: String,
    default: 'md',
  },
});

const emit = defineEmits(['update:modelValue']);

const toggleState = () => {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue);
  }
};
</script>

<template>
  <label
    :for="id"
    :class="[
      'inline-flex items-center gap-3 pr-3 mr-1 cursor-pointer select-none font-code text-xs tracking-[0.16em]',
      disabled ? 'opacity-40 cursor-not-allowed pointer-events-none' : '',
    ]"
  >
    <!-- Hidden input for form compatibility -->
    <input
      :id="id"
      type="checkbox"
      :checked="modelValue"
      :disabled="disabled"
      class="sr-only"
      @change="toggleState"
    />

    <!-- Switch Variant -->
    <template v-if="variant === 'switch'">
      <div
        :class="[
          'w-11 h-6 border p-[3px] flex items-center transition-all duration-200 chamfer-sm relative shrink-0',
          modelValue
            ? 'border-[var(--color-primary)] bg-[var(--color-primary-dim)] shadow-[0_0_10px_var(--color-primary-glow)]'
            : 'border-[var(--color-muted)] bg-[var(--color-bg-void)]',
        ]"
      >
        <div
          :class="[
            'w-4 h-4 transition-all duration-200 transform',
            modelValue
              ? 'translate-x-5 bg-[var(--color-primary)] shadow-[0_0_8px_var(--color-primary-glow)]'
              : 'translate-x-0 bg-[var(--color-muted)]',
          ]"
        ></div>
      </div>
    </template>

    <!-- Checkbox Variant -->
    <template v-else>
      <div
        :class="[
          'w-5 h-5 border flex items-center justify-center transition-all duration-150 chamfer-sm shrink-0',
          modelValue
            ? 'border-[var(--color-primary)] bg-[var(--color-primary)] shadow-[0_0_10px_var(--color-primary-glow)]'
            : 'border-[var(--color-muted)] bg-[var(--color-bg-void)]',
        ]"
      >
        <svg
          :class="[
            'w-3.5 h-3.5 text-[var(--color-bg-void)] transition-all duration-150 transform',
            modelValue ? 'opacity-100 scale-100' : 'opacity-0 scale-50',
          ]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      </div>
    </template>

    <span v-if="label" class="text-[var(--color-primary)] uppercase font-bold whitespace-nowrap">
      {{ label }}
    </span>
  </label>
</template>

<script setup>
defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
  label: {
    type: String,
    default: '',
  },
  type: {
    type: String,
    default: 'text',
  },
  placeholder: {
    type: String,
    default: '',
  },
  hint: {
    type: String,
    default: '',
  },
  error: {
    type: String,
    default: '',
  },
  id: {
    type: String,
    default: () => `input-${Math.random().toString(36).substr(2, 9)}`,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['update:modelValue']);
</script>

<template>
  <div class="space-y-1.5">
    <label v-if="label" :for="id" class="block text-[11px] tracking-[0.18em] text-[var(--color-subtle)] uppercase font-code">
      {{ label }}
    </label>
    <div class="relative">
      <span class="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--neon-green)] font-code text-sm pointer-events-none">&gt;</span>
      <input
        :id="id"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :class="[
          'w-full pl-8 pr-4 py-2.5 bg-[var(--bg-void)] border font-code text-sm text-[var(--neon-green)] placeholder:text-[var(--color-subtle)] outline-none chamfer-sm transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed',
          error
            ? 'border-[#ff4d5a] focus:border-[#ff4d5a] focus:shadow-[0_0_12px_rgba(255,77,90,0.4)] text-[#ff4d5a]'
            : 'border-[var(--muted-green)] focus:border-[var(--neon-green)] focus:shadow-[0_0_12px_var(--neon-green-glow)]',
        ]"
        @input="$emit('update:modelValue', $event.target.value)"
      />
    </div>
    <p v-if="error" class="text-xs font-code text-[#ff4d5a]">
      &gt; ERR: {{ error }}
    </p>
    <p v-else-if="hint" class="text-xs font-code text-[var(--color-subtle)]">
      // {{ hint }}
    </p>
  </div>
</template>

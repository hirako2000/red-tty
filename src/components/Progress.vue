<script setup>
import { computed } from 'vue';

const props = defineProps({
  value: {
    type: Number,
    default: 0,
  },
  max: {
    type: Number,
    default: 100,
  },
  label: {
    type: String,
    default: '',
  },
  showPercentage: {
    type: Boolean,
    default: true,
  },
  color: {
    type: String,
    default: 'neon',
  },
});

const percentage = computed(() => {
  if (props.max <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((props.value / props.max) * 100)));
});

const barStyle = computed(() => {
  if (props.color === 'red') {
    return {
      width: `${percentage.value}%`,
      background: 'linear-gradient(90deg, #b81d2c 0%, #ff4d5a 100%)',
      boxShadow: '0 0 12px rgba(255, 77, 90, 0.55)',
    };
  } else if (props.color === 'cyan') {
    return {
      width: `${percentage.value}%`,
      background: 'linear-gradient(90deg, #0077a8 0%, #00c8ff 100%)',
      boxShadow: '0 0 12px rgba(0, 200, 255, 0.55)',
    };
  }
  return {
    width: `${percentage.value}%`,
    background: 'linear-gradient(90deg, var(--muted-green) 0%, var(--neon-green) 100%)',
    boxShadow: '0 0 12px var(--neon-green-glow)',
  };
});

const valueClass = computed(() => {
  if (props.color === 'red') return 'text-[#ff4d5a] text-glow-red';
  if (props.color === 'cyan') return 'text-[#00c8ff] text-glow-cyan';
  return 'text-[var(--neon-green)] text-glow';
});
</script>

<template>
  <div class="space-y-2 w-full">
    <div v-if="label || showPercentage" class="flex justify-between items-center text-xs tracking-[0.16em] uppercase">
      <span class="text-[var(--neon-green)]">{{ label }}</span>
      <span v-if="showPercentage" class="font-code" :class="valueClass">{{ percentage }}%</span>
    </div>
    <div class="w-full h-7 p-1 border border-[var(--neon-green)] bg-[var(--bg-void)] chamfer-sm relative overflow-hidden">
      <div
        class="h-full bar-stripe-overlay transition-all duration-300 ease-out"
        :style="barStyle"
      ></div>
    </div>
  </div>
</template>

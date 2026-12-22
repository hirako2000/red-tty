<script setup>
defineProps({
  title: {
    type: String,
    default: '',
  },
  subtitle: {
    type: String,
    default: '',
  },
  hoverable: {
    type: Boolean,
    default: true,
  },
  bright: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <div
    :class="[
      'chamfer-md p-6 flex flex-col justify-between transition-all duration-200 relative',
      bright ? 'hud-panel-bright corner-ticks' : 'hud-panel',
      hoverable ? 'hover:border-[var(--neon-green)] hover:shadow-[0_0_16px_var(--neon-green-dim)]' : '',
    ]"
  >
    <div>
      <slot name="media" />
      <slot name="header">
        <div v-if="title || subtitle" class="mb-4 space-y-1">
          <h3 v-if="title" class="text-base sm:text-lg tracking-[0.16em] uppercase text-[var(--neon-green)] text-glow font-bold">
            {{ title }}
          </h3>
          <p v-if="subtitle" class="text-xs font-code text-[var(--color-subtle)] tracking-[0.14em]">
            // {{ subtitle }}
          </p>
        </div>
      </slot>

      <div class="font-code text-xs sm:text-sm text-[var(--color-text-body)] leading-relaxed">
        <slot />
      </div>
    </div>

    <div v-if="$slots.footer" class="mt-6 pt-4 border-t border-[var(--muted-green)]/80">
      <slot name="footer" />
    </div>
  </div>
</template>

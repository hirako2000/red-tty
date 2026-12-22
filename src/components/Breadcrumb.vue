<script setup>
defineProps({
  items: {
    type: Array,
    required: true,
  },
});
</script>

<template>
  <nav aria-label="Breadcrumb" class="flex items-center text-xs font-code tracking-[0.14em] uppercase text-[var(--color-secondary)]">
    <ol class="inline-flex items-center gap-2 flex-wrap">
      <li v-for="(item, index) in items" :key="index" class="inline-flex items-center gap-2">
        <span v-if="index > 0" class="text-[var(--muted-green)] font-bold">//</span>

        <router-link
          v-if="item.to && index < items.length - 1"
          :to="item.to"
          class="hover:text-[var(--neon-green)] transition-colors"
        >
          <span>{{ item.label }}</span>
        </router-link>

        <span
          v-else
          class="font-bold text-[var(--neon-green)] text-glow cursor-default"
        >
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>

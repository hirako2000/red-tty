<script setup>
import { onMounted } from 'vue';
import { RouterView } from 'vue-router';
import Navbar from '@/components/Navbar.vue';
import Footer from '@/components/Footer.vue';
import { useTheme } from '@/composables/useTheme';

const { initTheme } = useTheme();

onMounted(() => {
  initTheme();
});
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[var(--bg-void)] text-[var(--neon-green)] transition-colors duration-300 font-display selection:bg-[var(--neon-green)] selection:text-[var(--bg-void)] relative overflow-x-hidden">
    <Navbar />
    <div class="flex-1 relative z-10">
      <RouterView v-slot="{ Component }">
        <Transition name="fade-slide" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </div>
    <Footer />
  </div>
</template>

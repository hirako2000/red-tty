<script setup>
</script>

<template>
  <footer class="border-t border-[var(--color-muted)] bg-[var(--color-bg-void)] text-[var(--color-subtle)] text-xs tracking-[0.14em] uppercase transition-colors duration-300 relative z-10 font-code">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
        <!-- Brand Title -->
        <div class="flex items-center gap-3">
          <div class="w-2.5 h-2.5 bg-[var(--color-primary)] rotate-45 shadow-[0_0_8px_var(--color-primary-glow)]"></div>
          <span class="font-bold tracking-[0.18em] text-[var(--color-primary)] text-glow font-display">
            RED TTY
          </span>
          <span class="text-[var(--color-muted)] hidden sm:inline">//</span>
          <span class="text-[var(--color-secondary)] text-[11px] hidden md:inline">
            OFFENSIVE SECURITY PLAYGROUND IN THE BROWSER.
          </span>
        </div>

        <!-- Navigation Links -->
        <div class="flex items-center gap-6 font-code text-xs text-[var(--color-secondary)]">
          <router-link to="/" class="hover:text-[var(--color-primary)] transition-colors cursor-pointer">
            01. HOME
          </router-link>
          <router-link to="/playground/level-1" class="hover:text-[var(--color-primary)] transition-colors cursor-pointer">
            02. PLAYGROUND
          </router-link>

          <router-link to="/missions" class="hover:text-[var(--color-primary)] transition-colors cursor-pointer">
            03. MISSIONS
          </router-link>
        </div>
      </div>
    </div>
  </footer>
</template>

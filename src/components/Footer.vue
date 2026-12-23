<script setup>
import { ExternalLink } from '@lucide/vue';
</script>

<template>
  <footer class="border-t border-[var(--color-muted)] bg-[var(--color-bg-void)] text-[var(--color-subtle)] text-xs tracking-[0.14em] uppercase transition-colors duration-300 relative z-10 font-code">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-4">
      <div class="flex flex-col md:flex-row items-center justify-between gap-4">
        <!-- Brand Title -->
        <div class="flex items-center gap-3 shrink-0">
          <div class="w-2.5 h-2.5 bg-[var(--color-primary)] rotate-45 shadow-[0_0_8px_var(--color-primary-glow)]"></div>
          <span class="font-bold tracking-[0.18em] text-[var(--color-primary)] text-glow font-display">
            RED TTY
          </span>
          <span class="text-[var(--color-muted)] hidden sm:inline">//</span>
          <span class="text-[var(--color-secondary)] text-[11px] hidden lg:inline">
            OFFENSIVE SECURITY PLAYGROUND IN THE BROWSER.
          </span>
        </div>

        <!-- Concise Navigation Links -->
        <nav class="flex items-center gap-4 sm:gap-6 font-code text-xs text-[var(--color-secondary)] flex-wrap justify-center">
          <router-link to="/" class="hover:text-[var(--color-primary)] transition-colors cursor-pointer">
            HOME
          </router-link>
          <router-link to="/playground" class="hover:text-[var(--color-primary)] transition-colors cursor-pointer">
            PLAYGROUND
          </router-link>
          <router-link to="/missions" class="hover:text-[var(--color-primary)] transition-colors cursor-pointer">
            MISSIONS
          </router-link>
          <router-link to="/blog" class="hover:text-[var(--color-primary)] transition-colors cursor-pointer">
            BLOG
          </router-link>
          <router-link to="/about" class="hover:text-[var(--color-primary)] transition-colors cursor-pointer">
            ABOUT
          </router-link>
        </nav>

        <!-- Source Code GitHub Link -->
        <div class="flex items-center gap-3 shrink-0">
          <a
            href="https://github.com/hirako2000/red-tty"
            target="_blank"
            rel="noopener noreferrer"
            class="flex items-center gap-1.5 px-3 py-1.5 border border-[var(--color-primary)]/80 bg-[var(--color-bg-panel)] text-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] chamfer-sm transition text-xs font-bold text-glow"
            title="Open Source Code on GitHub"
          >
            <!-- GitHub SVG Icon -->
            <svg class="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
              <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
            </svg>
            <span>SOURCE</span>
            <ExternalLink class="w-3 h-3 text-[var(--color-subtle)]" />
          </a>
        </div>
      </div>
    </div>
  </footer>
</template>

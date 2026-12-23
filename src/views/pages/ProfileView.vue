<script setup>
import { ref } from 'vue';
import Breadcrumb from '@/components/Breadcrumb.vue';
import Button from '@/components/Button.vue';
import Collapse from '@/components/Collapse.vue';
import { User, ExternalLink, Code2, Cpu, GitPullRequest } from '@lucide/vue';

const breadcrumbItems = [
  { label: 'Home', to: '/' },
  { label: 'Profile' },
  { label: 'Hirako San' },
];
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 font-code">
    <!-- Header & Breadcrumbs -->
    <div class="space-y-4 border-b border-[var(--color-muted)] pb-6">
      <Breadcrumb :items="breadcrumbItems" />
      <div class="space-y-1">
        <h1 class="text-3xl sm:text-5xl tracking-[0.14em] uppercase font-bold text-glow text-[var(--color-primary)] font-display">
          DEVELOPER PROFILE // HIRAKO SAN
        </h1>
        <p class="text-xs sm:text-sm text-[var(--color-secondary)]">
          Systems Software Engineer & Machine Learning Engineer.
        </p>
      </div>
    </div>

    <!-- Profile Bio Card -->
    <div class="border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-md p-6 sm:p-8 space-y-6 font-code">
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b border-[var(--color-muted)] pb-6">
        <div class="flex items-center gap-4">
          <div class="w-16 h-16 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] chamfer-md flex items-center justify-center text-[var(--color-primary)] text-glow shrink-0">
            <User class="w-8 h-8" />
          </div>

          <div>
            <div class="flex items-center gap-2">
              <h2 class="text-xl sm:text-2xl font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow">
                HIRAKO SAN
              </h2>
              <span class="px-2 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[10px] text-[var(--color-primary)] font-bold uppercase chamfer-sm">
                CREATOR
              </span>
            </div>
            <p class="text-xs text-[var(--color-secondary)] font-mono">
              Systems Software Engineer & Machine Learning Engineer
            </p>
          </div>
        </div>

        <!-- GitHub Link -->
        <a
          href="https://github.com/hirako2000"
          target="_blank"
          rel="noopener noreferrer"
          class="flex items-center gap-2 px-3.5 py-2 border border-[var(--color-primary)]/80 bg-[var(--color-bg-panel)] text-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] chamfer-sm transition text-xs font-bold text-glow"
        >
          <svg class="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24">
            <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
          <span>github.com/hirako2000</span>
          <ExternalLink class="w-3 h-3 text-[var(--color-subtle)]" />
        </a>
      </div>

      <!-- Bio Text -->
      <div class="space-y-4 text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
        <div class="text-xs font-bold text-[var(--color-primary)] uppercase tracking-wider">// DEVELOPER DOSSIER</div>
        <p>
          Hirako San is a Systems Software Engineer and Machine Learning Engineer, and creator of Red TTY.
        </p>
        <p>
          <strong class="text-[var(--color-primary)]">Red TTY</strong> is designed to make hands-on network security exercises accessible directly in the browser without requiring local Docker container setups, virtual machine installations, or cloud VPN tunnels.
        </p>
      </div>

      <!-- Core Focus Areas -->
      <div class="pt-4 border-t border-[var(--color-muted)] space-y-3">
        <div class="text-xs font-bold text-[var(--color-subtle)] uppercase tracking-wider">// ENGINEERING FOCUS</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="border border-[var(--color-muted)] bg-[var(--color-bg-panel)] p-3.5 chamfer-sm space-y-1">
            <div class="flex items-center gap-2 text-xs font-bold text-[var(--color-primary)]">
              <Cpu class="w-4 h-4 text-[var(--color-primary)] shrink-0" />
              <span>Systems Software Engineering</span>
            </div>
            <p class="text-[11px] text-[var(--color-secondary)]">
              Virtualization, WebAssembly Linux kernels, and client-side PTY terminal architectures.
            </p>
          </div>

          <div class="border border-[var(--color-muted)] bg-[var(--color-bg-panel)] p-3.5 chamfer-sm space-y-1">
            <div class="flex items-center gap-2 text-xs font-bold text-[var(--color-primary)]">
              <Code2 class="w-4 h-4 text-[var(--color-primary)] shrink-0" />
              <span>Machine Learning Engineering</span>
            </div>
            <p class="text-[11px] text-[var(--color-secondary)]">
              Machine learning models, intelligent agent solvers, and high-performance computing pipelines.
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Want a Profile Featured Here? (Collapsible, Collapsed by Default) -->
    <div class="border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-md p-2 font-code">
      <Collapse
        title="WANT A PROFILE FEATURED HERE?"
        subtitle="Contribution & Contributor Dossier Protocol"
        :default-open="false"
        :bright="false"
      >
        <div class="space-y-4 pt-2 font-code text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
          <p>
            Would you like your developer profile featured in this dossier?
          </p>
          <p>
            If you intend to contribute to Red TTY by creating new exercise levels, submitting bug fixes, adding WebAssembly kernel features, or improving UI components, open an issue or pull request on GitHub!
          </p>

          <div class="pt-2">
            <a
              href="https://github.com/hirako2000/red-tty/issues"
              target="_blank"
              rel="noopener noreferrer"
              class="inline-flex items-center gap-2"
            >
              <Button variant="primary" size="md">
                <template #icon-left><GitPullRequest class="w-4 h-4" /></template>
                RAISE A GITHUB ISSUE
                <template #icon-right><ExternalLink class="w-3.5 h-3.5" /></template>
              </Button>
            </a>
          </div>
        </div>
      </Collapse>
    </div>
  </main>
</template>

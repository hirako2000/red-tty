<script setup>
import Breadcrumb from '@/components/Breadcrumb.vue';
import Button from '@/components/Button.vue';
import Collapse from '@/components/Collapse.vue';
import { profilesData } from '@/data/profilesData.js';
import { User, ArrowRight, ExternalLink, GitPullRequest, Code2, Cpu } from '@lucide/vue';

const breadcrumbItems = [
  { label: 'Home', to: '/' },
  { label: 'Profiles' },
];
</script>

<template>
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 font-code">
    <!-- Header & Breadcrumbs -->
    <div class="space-y-4 border-b border-[var(--color-muted)] pb-6">
      <Breadcrumb :items="breadcrumbItems" />
      <div class="space-y-1">
        <h1 class="text-3xl sm:text-5xl tracking-[0.14em] uppercase font-bold text-glow text-[var(--color-primary)] font-display">
          RED-TEAMING DEVELOPER PROFILES
        </h1>
        <p class="text-xs sm:text-sm text-[var(--color-secondary)]">
          Explore dossiers of systems engineers, machine learning engineers, and contributors behind Red TTY.
        </p>
      </div>
    </div>

    <!-- Profiles Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <!-- Profile Card: Hirako San -->
      <div
        v-for="profile in profilesData"
        :key="profile.slug"
        class="border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-md p-6 space-y-5 flex flex-col justify-between hover:border-[var(--color-primary)] hover:shadow-[0_0_20px_var(--color-primary-dim)] transition duration-200 font-code group"
      >
        <div class="space-y-4">
          <div class="flex items-center justify-between gap-4 border-b border-[var(--color-muted)] pb-4">
            <div class="flex items-center gap-3 min-w-0">
              <div class="w-12 h-12 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] chamfer-sm flex items-center justify-center text-[var(--color-primary)] text-glow shrink-0">
                <User class="w-6 h-6" />
              </div>
              <div class="min-w-0">
                <h2 class="text-lg font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow group-hover:text-cyan-300 transition truncate">
                  {{ profile.name }}
                </h2>
                <p class="text-[11px] text-[var(--color-secondary)] font-mono truncate">
                  {{ profile.role }}
                </p>
              </div>
            </div>

            <!-- Right Aligned MAINTAINER Badge -->
            <span class="px-1.5 py-0.2 border border-[var(--color-primary)]/70 bg-[var(--color-primary-dim)] text-[var(--color-primary)] text-[7px] font-mono uppercase tracking-widest chamfer-sm shrink-0 self-start mt-1">
              {{ profile.badge }}
            </span>
          </div>

          <p class="text-xs text-[var(--color-body)] leading-relaxed">
            {{ profile.bio }}
          </p>

          <!-- Focus Areas Pills -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
            <div
              v-for="f in profile.focus"
              :key="f.title"
              class="border border-[var(--color-muted)] bg-[var(--color-bg-panel)] p-2.5 chamfer-sm text-[11px]"
            >
              <span class="font-bold text-[var(--color-primary)] block truncate">{{ f.title }}</span>
              <span class="text-[10px] text-[var(--color-subtle)] block truncate">{{ f.desc }}</span>
            </div>
          </div>
        </div>

        <div class="pt-4 border-t border-[var(--color-muted)] flex items-center justify-between">
          <a
            :href="profile.github"
            target="_blank"
            rel="noopener noreferrer"
            class="text-[11px] text-[var(--color-subtle)] hover:text-[var(--color-primary)] hover:underline flex items-center gap-1 transition"
          >
            github.com/{{ profile.githubHandle }} <ExternalLink class="w-3 h-3" />
          </a>

          <router-link :to="`/profiles/${profile.slug}`">
            <Button variant="primary" size="md">
              VIEW PROFILE DOSSIER
              <template #icon-right><ArrowRight class="w-4 h-4" /></template>
            </Button>
          </router-link>
        </div>
      </div>

      <!-- Want Your Profile Featured Here Card -->
      <div class="border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-md p-6 space-y-4 flex flex-col justify-between font-code">
        <div class="space-y-3">
          <div class="flex items-center gap-2 text-xs font-bold text-[var(--color-primary)] uppercase border-b border-[var(--color-muted)] pb-3">
            <GitPullRequest class="w-4 h-4 text-[var(--color-primary)] shrink-0" />
            <span>WANT YOUR PROFILE FEATURED HERE?</span>
          </div>

          <h3 class="text-lg font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow">
            CONTRIBUTOR DOSSIER PROTOCOL
          </h3>

          <p class="text-xs text-[var(--color-body)] leading-relaxed">
            Would you like your developer profile featured in this directory? If you intend to contribute to Red TTY with new exercise levels, bug fixes, WebAssembly kernel features, or UI improvements, submit an issue or pull request on GitHub!
          </p>
        </div>

        <div class="pt-4 border-t border-[var(--color-muted)] flex justify-end">
          <a
            href="https://github.com/hirako2000/red-tty/issues"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="outline" size="md">
              <template #icon-left><GitPullRequest class="w-4 h-4" /></template>
              RAISE GITHUB ISSUE
              <template #icon-right><ExternalLink class="w-3.5 h-3.5" /></template>
            </Button>
          </a>
        </div>
      </div>
    </div>
  </main>
</template>

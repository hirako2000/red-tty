<script setup>
import { ref, computed } from 'vue';
import Breadcrumb from '@/components/Breadcrumb.vue';
import Button from '@/components/Button.vue';
import { blogArticles } from '@/data/blogData.js';
import {
  Calendar,
  Clock,
  User,
  ArrowRight,
  BookOpen
} from '@lucide/vue';

const selectedTag = ref('ALL');

const breadcrumbItems = [
  { label: 'Home', to: '/' },
  { label: 'Blog' },
];

const allTags = computed(() => {
  const set = new Set();
  blogArticles.forEach((a) => a.tags?.forEach((t) => set.add(t)));
  return ['ALL', ...Array.from(set)];
});

const filteredArticles = computed(() => {
  if (selectedTag.value === 'ALL') return blogArticles;
  return blogArticles.filter((a) => a.tags?.includes(selectedTag.value));
});
</script>

<template>
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 font-code">
    <!-- Header & Breadcrumbs -->
    <div class="space-y-4 border-b border-[var(--color-muted)] pb-6">
      <Breadcrumb :items="breadcrumbItems" />
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div class="space-y-1">
          <h1 class="text-3xl sm:text-5xl tracking-[0.14em] uppercase font-bold text-glow text-[var(--color-primary)] font-display">
            RED-TEAMING BLOG & TECHNICAL INSIGHTS
          </h1>
          <p class="text-xs sm:text-sm text-[var(--color-secondary)]">
            Technical briefings on WebAssembly Linux execution, in-browser networking, and lab design.
          </p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <router-link to="/playground">
            <Button variant="primary" size="md">
              LAUNCH PLAYGROUND
              <template #icon-right><ArrowRight class="w-4 h-4" /></template>
            </Button>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Tag Filter Bar -->
    <div class="border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-md p-4 space-y-3">
      <div class="flex items-center justify-between text-xs font-bold text-[var(--color-subtle)] uppercase">
        <span class="flex items-center gap-2">
          <BookOpen class="w-4 h-4 text-[var(--color-primary)]" />
          FILTER ARTICLES BY TOPIC
        </span>
        <span class="text-[var(--color-primary)]">FILTER: {{ selectedTag }}</span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="tag in allTags"
          :key="tag"
          type="button"
          :class="[
            'px-3 py-1.5 text-xs font-code uppercase border chamfer-sm transition cursor-pointer',
            selectedTag === tag
              ? 'border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] font-bold text-glow shadow-[0_0_10px_var(--color-primary-glow)]'
              : 'border-[var(--color-muted)] bg-[var(--color-bg-void)] text-[var(--color-subtle)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]',
          ]"
          @click="selectedTag = tag"
        >
          {{ tag }}
        </button>
      </div>
    </div>

    <!-- Articles Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <article
        v-for="article in filteredArticles"
        :key="article.slug"
        class="border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-md p-6 space-y-4 flex flex-col justify-between hover:border-[var(--color-primary)] hover:shadow-[0_0_20px_var(--color-primary-dim)] transition duration-200 font-code group"
      >
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2 flex-wrap text-[11px] text-[var(--color-secondary)] border-b border-[var(--color-muted)] pb-3">
            <span class="px-2 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] font-bold uppercase chamfer-sm">
              {{ article.category }}
            </span>
            <div class="flex items-center gap-3">
              <span class="flex items-center gap-1"><Calendar class="w-3.5 h-3.5 text-[var(--color-primary)]" /> {{ article.date }}</span>
              <span class="flex items-center gap-1"><Clock class="w-3.5 h-3.5 text-[var(--color-primary)]" /> {{ article.readingTime }}</span>
            </div>
          </div>

          <h2 class="text-xl sm:text-2xl font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow group-hover:text-cyan-300 transition">
            {{ article.title }}
          </h2>

          <p class="text-xs text-[var(--color-secondary)] font-mono leading-relaxed italic">
            {{ article.subtitle }}
          </p>

          <p class="text-xs text-[var(--color-body)] leading-relaxed pt-1">
            {{ article.summary }}
          </p>

          <!-- Theme-Aware Discreet Tags -->
          <div class="flex flex-wrap gap-1 pt-2">
            <span
              v-for="t in article.tags"
              :key="t"
              class="px-1.5 py-0.5 border border-[var(--color-muted)] bg-[var(--color-bg-panel)] text-[var(--color-subtle)] font-mono tracking-wide chamfer-sm uppercase text-[9px]"
            >
              #{{ t }}
            </span>
          </div>
        </div>

        <div class="pt-4 border-t border-[var(--color-muted)] flex items-center justify-between">
          <router-link to="/profiles/hirakosan" class="text-[11px] text-[var(--color-subtle)] hover:text-[var(--color-primary)] hover:underline flex items-center gap-1 transition">
            <User class="w-3.5 h-3.5 text-[var(--color-primary)]" /> BY HIRAKO SAN
          </router-link>

          <router-link :to="`/blog/${article.slug}`">
            <Button variant="primary" size="md">
              READ ARTICLE
              <template #icon-right><ArrowRight class="w-4 h-4" /></template>
            </Button>
          </router-link>
        </div>
      </article>
    </div>
  </main>
</template>

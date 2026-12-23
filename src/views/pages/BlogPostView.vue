<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Breadcrumb from '@/components/Breadcrumb.vue';
import Button from '@/components/Button.vue';
import { getArticleBySlug } from '@/data/blogData.js';
import {
  Calendar,
  Clock,
  User,
  ArrowLeft,
  ArrowRight,
  Terminal
} from '@lucide/vue';

const route = useRoute();

const article = computed(() => {
  return getArticleBySlug(route.params.slug) || getArticleBySlug('introducing-red-tty');
});

const breadcrumbItems = computed(() => [
  { label: 'Home', to: '/' },
  { label: 'Blog', to: '/blog' },
  { label: article.value?.title || 'Article' },
]);

const escapeHtml = (unsafe) => {
  return (unsafe || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const renderInlineFormattedText = (text) => {
  if (!text) return '';
  const escaped = escapeHtml(text);
  return escaped.replace(
    /`([^`]+)`/g,
    '<code class="px-1.5 py-0.5 bg-[var(--color-bg-void)] border border-[var(--color-primary)]/70 text-[var(--color-primary)] font-mono text-xs chamfer-sm">$1</code>'
  );
};
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10 font-code">
    <!-- Header & Breadcrumbs -->
    <div class="space-y-4 border-b border-[var(--color-muted)] pb-6">
      <Breadcrumb :items="breadcrumbItems" />

      <div class="space-y-3 pt-2">
        <div class="flex items-center gap-3 flex-wrap text-xs text-[var(--color-secondary)]">
          <span class="px-2.5 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] font-bold uppercase chamfer-sm text-glow">
            {{ article.category }}
          </span>
          <span class="flex items-center gap-1"><Calendar class="w-3.5 h-3.5 text-[var(--color-primary)]" /> {{ article.date }}</span>
          <span class="flex items-center gap-1"><Clock class="w-3.5 h-3.5 text-[var(--color-primary)]" /> {{ article.readingTime }}</span>
          <router-link to="/profiles/hirakosan" class="flex items-center gap-1 hover:text-[var(--color-primary)] hover:underline text-[var(--color-secondary)] transition font-bold">
            <User class="w-3.5 h-3.5 text-[var(--color-primary)]" /> BY HIRAKO SAN
          </router-link>
        </div>

        <h1 class="text-3xl sm:text-5xl tracking-[0.12em] uppercase font-bold text-glow text-[var(--color-primary)] font-display leading-tight">
          {{ article.title }}
        </h1>

        <p class="text-sm sm:text-base text-[var(--color-secondary)] font-mono leading-relaxed italic">
          {{ article.subtitle }}
        </p>
      </div>
    </div>

    <!-- Article Body Container -->
    <article class="border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-md p-6 sm:p-10 space-y-8 font-code leading-relaxed text-sm text-[var(--color-body)]">
      <template v-for="(block, idx) in article.content" :key="idx">
        <!-- Section Heading -->
        <h2 v-if="block.type === 'heading'" class="text-xl sm:text-2xl font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow pt-4 border-b border-[var(--color-muted)] pb-2">
          {{ block.text }}
        </h2>

        <!-- Short Paragraph with Inline Backtick Code Support -->
        <p v-else-if="block.type === 'paragraph'" class="text-[var(--color-body)] text-xs sm:text-sm leading-relaxed" v-html="renderInlineFormattedText(block.text)"></p>

        <!-- Dedicated Code Block with Comment Header -->
        <div v-else-if="block.type === 'code'" class="my-4 border border-[var(--color-primary)]/70 bg-[var(--color-bg-panel)] chamfer-sm font-mono text-xs overflow-hidden">
          <div v-if="block.comment" class="px-3.5 py-1.5 bg-[var(--color-bg-void)] border-b border-[var(--color-muted)] text-[var(--color-subtle)] text-xs flex items-center gap-2">
            <Terminal class="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
            <span># {{ block.comment }}</span>
          </div>
          <div class="p-3.5 text-[var(--color-primary)] text-glow font-bold overflow-x-auto whitespace-pre font-mono">
            $ {{ block.code }}
          </div>
        </div>
      </template>

      <!-- Launch Level CTA Button (Rendered at the end of Level Articles) -->
      <div v-if="article.levelUrl" class="pt-6 border-t border-[var(--color-primary)] flex justify-end">
        <router-link :to="article.levelUrl">
          <Button variant="primary" size="lg">
            LAUNCH LEVEL {{ article.levelNum || 1 }} PLAYGROUND
            <template #icon-right><ArrowRight class="w-4 h-4" /></template>
          </Button>
        </router-link>
      </div>

      <!-- Theme-Aware Discreet Tags Footer & Navigation -->
      <div class="pt-6 border-t border-[var(--color-muted)] flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-1.5 flex-wrap">
          <span class="text-[10px] font-bold text-[var(--color-subtle)] uppercase mr-1">TOPICS:</span>
          <span
            v-for="t in article.tags"
            :key="t"
            class="px-1.5 py-0.5 border border-[var(--color-muted)] bg-[var(--color-bg-panel)] text-[var(--color-subtle)] chamfer-sm font-mono uppercase tracking-wide text-[9px]"
          >
            #{{ t }}
          </span>
        </div>

        <router-link to="/blog">
          <Button variant="outline" size="sm">
            <template #icon-left><ArrowLeft class="w-4 h-4" /></template>
            BACK TO ALL ARTICLES
          </Button>
        </router-link>
      </div>
    </article>
  </main>
</template>

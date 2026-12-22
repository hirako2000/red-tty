<script setup>
import { ref, computed } from 'vue';
import Breadcrumb from '@/components/Breadcrumb.vue';
import Button from '@/components/Button.vue';
import Card from '@/components/Card.vue';
import Grid from '@/components/Grid.vue';
import { missionLevels, categories } from '@/levels/missionsData.js';
import {
  Target,
  ArrowRight,
  Play,
  Lock,
  Terminal as TerminalIcon,
  Wifi,
  ShieldAlert,
  CheckCircle2,
  Filter
} from '@lucide/vue';

const selectedCategory = ref('ALL');

const breadcrumbItems = [
  { label: 'Home', to: '/' },
  { label: 'Missions Hub' },
];

const filteredLevels = computed(() => {
  if (selectedCategory.value === 'ALL') {
    return missionLevels;
  }
  return missionLevels.map((lvl) => {
    const matchingMissions = lvl.missions.filter(
      (m) => m.category === selectedCategory.value
    );
    return {
      ...lvl,
      missions: matchingMissions,
    };
  }).filter((lvl) => lvl.missions.length > 0);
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
            RED-TEAMING MISSIONS HUB
          </h1>
          <p class="text-xs sm:text-sm text-[var(--color-secondary)]">
            Explore all security lab missions organized by levels, attack vectors, and target subnets.
          </p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <router-link to="/playground/level-1">
            <Button variant="primary" size="md">
              LAUNCH LEVEL 1 PLAYGROUND
              <template #icon-right><ArrowRight class="w-4 h-4" /></template>
            </Button>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Category Filter Bar -->
    <div class="hud-panel chamfer-md p-4 space-y-3">
      <div class="flex items-center justify-between text-xs font-bold text-[var(--color-subtle)] uppercase">
        <span class="flex items-center gap-2">
          <Filter class="w-4 h-4 text-[var(--color-primary)]" />
          FILTER MISSIONS BY ATTACK CATEGORY
        </span>
        <span class="text-[var(--color-primary)]">CATEGORY: {{ selectedCategory }}</span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          :class="[
            'px-3 py-1.5 text-xs font-code uppercase border chamfer-sm transition cursor-pointer',
            selectedCategory === cat
              ? 'border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] font-bold text-glow shadow-[0_0_10px_var(--color-primary-glow)]'
              : 'border-[var(--color-muted)] bg-[var(--color-bg-void)] text-[var(--color-subtle)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]',
          ]"
          @click="selectedCategory = cat"
        >
          {{ cat }}
        </button>
      </div>
    </div>

    <!-- Levels & Missions List -->
    <div class="space-y-12">
      <div
        v-for="level in filteredLevels"
        :key="level.levelId"
        class="space-y-6"
      >
        <!-- Level Header -->
        <div class="hud-panel-bright chamfer-md p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-[var(--color-primary)]">
          <div class="space-y-1">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] text-xs font-bold uppercase chamfer-sm">
                LEVEL {{ level.levelNumber }}
              </span>
              <span class="px-2 py-0.5 border border-[var(--color-muted)] bg-[var(--color-bg-void)] text-[var(--color-subtle)] text-xs font-bold uppercase chamfer-sm">
                SUBNET: {{ level.subnet }}
              </span>
              <span
                :class="[
                  'px-2 py-0.5 text-xs font-bold uppercase chamfer-sm border',
                  level.status === 'PLAYABLE'
                    ? 'bg-[var(--color-primary-dim)] text-[var(--color-primary)] border-[var(--color-primary)] text-glow'
                    : 'bg-[var(--color-bg-void)] text-[var(--color-subtle)] border-[var(--color-muted)]',
                ]"
              >
                {{ level.status }}
              </span>
            </div>

            <h2 class="text-xl sm:text-2xl font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow">
              {{ level.title }}
            </h2>

            <p class="text-xs text-[var(--color-body)] leading-relaxed max-w-3xl">
              {{ level.description }}
            </p>
          </div>

          <div v-if="level.playableUrl" class="shrink-0">
            <router-link :to="level.playableUrl">
              <Button variant="primary" size="lg">
                <template #icon-left><Play class="w-4 h-4" /></template>
                ENTER LEVEL {{ level.levelNumber }}
              </Button>
            </router-link>
          </div>
        </div>

        <!-- Level Missions Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div
            v-for="mission in level.missions"
            :key="mission.id"
            class="hud-panel chamfer-md p-5 space-y-3 flex flex-col justify-between hover:border-[var(--color-primary)] transition relative group"
          >
            <div class="space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-[var(--color-primary)] uppercase">
                  MISSION {{ mission.number }}
                </span>
                <span class="px-2 py-0.5 border border-[var(--color-muted)] bg-[var(--color-bg-void)] text-[10px] text-[var(--color-secondary)] uppercase font-bold chamfer-sm">
                  [{{ mission.category }}]
                </span>
              </div>

              <h3 class="text-sm sm:text-base font-bold text-[var(--color-primary)] font-display uppercase">
                {{ mission.title }}
              </h3>

              <div class="p-2 border border-[var(--color-muted)] bg-[var(--color-bg-void)] text-[11px] text-[var(--color-primary)] font-mono chamfer-sm truncate">
                $ {{ mission.command }}
              </div>

              <p class="text-xs text-[var(--color-body)] leading-relaxed">
                {{ mission.summary }}
              </p>

              <div class="flex items-center justify-between text-[11px] text-[var(--color-subtle)] border-t border-[var(--color-muted)] pt-2">
                <span>TARGET: <strong class="text-[var(--color-secondary)]">{{ mission.target }}</strong></span>
                <span>PORT: <strong class="text-[var(--color-secondary)]">{{ mission.port }}</strong></span>
              </div>
            </div>

            <div class="pt-3 border-t border-[var(--color-muted)] flex items-center justify-between">
              <span
                :class="[
                  'text-[10px] font-bold uppercase',
                  mission.status === 'PLAYABLE' ? 'text-[var(--color-primary)] text-glow' : 'text-[var(--color-subtle)]',
                ]"
              >
                STATUS: {{ mission.status }}
              </span>

              <router-link v-if="mission.status === 'PLAYABLE'" to="/playground/level-1">
                <Button variant="primary" size="sm">
                  LAUNCH
                  <template #icon-right><ArrowRight class="w-3.5 h-3.5" /></template>
                </Button>
              </router-link>
              <span v-else class="text-[10px] text-[var(--color-subtle)] flex items-center gap-1">
                <Lock class="w-3.5 h-3.5" /> LOCKED
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

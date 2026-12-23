<script setup>
import { ref, onMounted, computed } from 'vue';
import { getFirstIncompleteLevelId } from '@/services/db.js';
import Button from '@/components/Button.vue';
import Card from '@/components/Card.vue';
import Grid from '@/components/Grid.vue';
import {
  ArrowRight,
  Cpu,
  Target,
  Terminal as TerminalIcon,
  Play,
  HelpCircle,
  Wifi,
  FileText
} from '@lucide/vue';

const currentIncompleteLevelId = ref('level-01');

onMounted(async () => {
  currentIncompleteLevelId.value = await getFirstIncompleteLevelId();
});

const nextLevelNum = computed(() => {
  return currentIncompleteLevelId.value === 'level-02' ? 2 : 1;
});

const nextLevelUrl = computed(() => {
  return currentIncompleteLevelId.value === 'level-02' ? '/playground/level-2' : '/playground/level-1';
});

const gameFeatures = [
  {
    icon: Cpu,
    title: 'Real Linux Kernel in WASM',
    subtitle: 'IN-BROWSER EXECUTION',
    desc: 'Boots real x86 Linux kernel instances inside WebAssembly. Every terminal command executes against real system processes and network interfaces without requiring Docker setup.',
  },
  {
    icon: Wifi,
    title: 'Virtual Network Switch',
    subtitle: 'L2/L3 PACKET ROUTING',
    desc: 'Real Ethernet frame routing, ICMP pings, and TCP sockets between attacker and target nodes inside an isolated 10.10.1.0/24 virtual subnet.',
  },
  {
    icon: TerminalIcon,
    title: 'Interactive PTY Terminal',
    subtitle: 'XTERM.JS & AUTOCOMPLETE',
    desc: 'Full-featured xterm.js terminal with smart Tab autocompletion, Arrow Up/Down command history, font size controls, and output scrollback.',
  },
  {
    icon: Play,
    title: 'Guided & Auto Solver',
    subtitle: 'STEP-BY-STEP REPLAY',
    desc: 'Real-time solver executes actual exploit sequences in the attacker PTY, verifies stdout responses, and records step execution history.',
  },
  {
    icon: HelpCircle,
    title: 'Progressive Hints & Info',
    subtitle: 'CONTEXTUAL LEARNING',
    desc: 'Collapsible hints persisted in IndexedDB and contextual Info triggers explaining every tool, IP, port, protocol, and black-box concept.',
  },
  {
    icon: FileText,
    title: 'Centralized System Logger',
    subtitle: 'FULL OBSERVABILITY',
    desc: '2,000-entry ring buffer logger tracking VM boot events, packet routing, and solver runs with one-click log copy and export.',
  },
];

const levelSteps = [
  {
    step: '01',
    title: 'Subnet Range Discovery',
    command: 'nmap -sn <subnet-range>',
    desc: 'Perform a ping sweep across the subnet CIDR range 10.10.1.0/24 to discover all active target host IP addresses.',
  },
  {
    step: '02',
    title: 'Host Reachability Verification',
    command: 'ping -c 2 <target-ip>',
    desc: 'Send ICMP echo request packets to verify specific reachability and round-trip latency to a discovered target IP.',
  },
  {
    step: '03',
    title: 'TCP Port & Service Audit',
    command: 'nmap <target-ip>',
    desc: 'Audit listening TCP ports and identify exposed services across the discovered target hosts.',
  },
];
</script>

<template>
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-16 font-code">
    <!-- HERO SECTION -->
    <section class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[var(--color-muted)]/70">
      <div class="space-y-4 max-w-3xl">
        <div class="inline-flex items-center gap-2 text-xs tracking-[0.22em] text-[var(--color-secondary)] font-code">
          <span class="inline-block w-2 h-2 rounded-full bg-[var(--color-primary)] animate-ping"></span>
          <span>RED TTY // LEVEL {{ nextLevelNum }} READY</span>
        </div>

        <h1 class="text-4xl sm:text-6xl lg:text-7xl tracking-[0.14em] uppercase text-glow font-bold leading-tight text-[var(--color-primary)] font-display">
          RED TTY
        </h1>

        <p class="font-code text-sm sm:text-base text-[var(--color-primary)] text-glow font-bold uppercase tracking-wider">
          Offensive Security playground in the browser.
        </p>

        <p class="font-code text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
          Develop practical offensive security skills inside an in-browser Linux lab. Boot real WebAssembly Linux instances, probe virtual subnets, and execute guided exploit sequences with 100% real execution—zero server setup required.
        </p>

        <!-- CTA Buttons -->
        <div class="flex flex-wrap items-center gap-4 pt-4">
          <router-link :to="nextLevelUrl">
            <Button variant="primary" size="lg">
              START LEVEL {{ nextLevelNum }} PLAYGROUND
              <template #icon-right><ArrowRight class="w-4 h-4" /></template>
            </Button>
          </router-link>

          <router-link to="/missions">
            <Button variant="outline" size="lg">
              EXPLORE MISSIONS
              <template #icon-right><ArrowRight class="w-4 h-4" /></template>
            </Button>
          </router-link>
        </div>
      </div>

      <!-- Active Level Telemetry Card -->
      <div class="border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-md p-5 space-y-3 min-w-[260px] shrink-0 font-code">
        <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-2 text-xs font-bold text-[var(--color-primary)] uppercase">
          <span>ACTIVE LAB</span>
          <span class="px-1.5 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[10px] chamfer-sm">LEVEL 0{{ nextLevelNum }}</span>
        </div>

        <div class="space-y-1.5 text-xs">
          <div class="flex justify-between text-[11px] text-[var(--color-secondary)]">
            <span>SUBNET:</span> <strong class="text-[var(--color-primary)] font-mono">10.10.1.0/24</strong>
          </div>
          <div class="flex justify-between text-[11px] text-[var(--color-secondary)]">
            <span>MODE:</span> <strong class="text-[var(--color-primary)]">{{ nextLevelNum === 1 ? 'Subnet Recon' : 'Service Exploitation' }}</strong>
          </div>
          <div class="flex justify-between text-[11px] text-[var(--color-secondary)]">
            <span>DIFFICULTY:</span> <strong class="text-[var(--color-primary)]">Beginner</strong>
          </div>
        </div>

        <div class="pt-2 border-t border-[var(--color-muted)]">
          <router-link :to="nextLevelUrl" class="block w-full">
            <Button variant="primary" size="sm" class="w-full justify-center">
              LAUNCH LEVEL {{ nextLevelNum }}
            </Button>
          </router-link>
        </div>
      </div>
    </section>

    <!-- SECTION 1: CORE GAME ARCHITECTURE & FEATURES -->
    <section class="space-y-6">
      <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-2">
        <h2 class="text-lg sm:text-xl tracking-[0.2em] uppercase flex items-center gap-2 text-glow text-[var(--color-primary)] font-display">
          <span class="text-[var(--color-muted)]">[01]</span> RED TTY PLATFORM ARCHITECTURE
        </h2>
        <span class="text-xs text-[var(--color-subtle)] tracking-[0.14em] hidden sm:inline font-code">GAME ENGINE MODULES</span>
      </div>

      <Grid cols="3" gap="md">
        <Card
          v-for="item in gameFeatures"
          :key="item.title"
          :title="item.title"
          :subtitle="item.subtitle"
          :bright="true"
        >
          <template #media>
            <div class="mb-3">
              <component :is="item.icon" class="w-6 h-6 text-[var(--color-primary)] drop-shadow-[0_0_8px_var(--color-primary-glow)]" />
            </div>
          </template>
          {{ item.desc }}
        </Card>
      </Grid>
    </section>

    <!-- SECTION 2: RECONNAISSANCE WORKFLOW -->
    <section class="space-y-6">
      <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-2">
        <h2 class="text-lg sm:text-xl tracking-[0.2em] uppercase flex items-center gap-2 text-glow text-[var(--color-primary)] font-display">
          <Target class="w-5 h-5 text-[var(--color-primary)]" />
          [02] LEVEL 1 — RECONNAISSANCE WORKFLOW
        </h2>
        <span class="text-xs text-[var(--color-subtle)] tracking-[0.14em] hidden sm:inline font-code">OFFENSIVE SEQUENCE</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          v-for="s in levelSteps"
          :key="s.step"
          class="border border-[var(--color-primary)]/80 bg-[var(--color-bg-void)] chamfer-md p-6 space-y-3 relative corner-ticks font-code"
        >
          <div class="flex items-center justify-between">
            <span class="text-2xl font-bold text-[var(--color-primary)] font-display text-glow">
              PHASE {{ s.step }}
            </span>
            <span class="px-2 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[10px] font-bold text-[var(--color-primary)] chamfer-sm uppercase">
              RECON VECTOR
            </span>
          </div>

          <h3 class="text-sm font-bold text-[var(--color-primary)] uppercase font-display">
            {{ s.title }}
          </h3>

          <div class="p-2.5 border border-[var(--color-muted)] bg-[var(--color-bg-panel)] text-xs text-[var(--color-primary)] font-mono chamfer-sm">
            $ {{ s.command }}
          </div>

          <p class="text-xs text-[var(--color-body)] leading-relaxed">
            {{ s.desc }}
          </p>
        </div>
      </div>
    </section>

    <!-- FOOTER CTA BANNER -->
    <section class="border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-md p-8 sm:p-10 corner-ticks flex flex-col md:flex-row items-center justify-between gap-6 font-code">
      <div class="space-y-2 text-center md:text-left max-w-2xl">
        <h3 class="text-2xl sm:text-3xl tracking-[0.18em] uppercase font-bold text-[var(--color-primary)] text-glow font-display">
          READY TO START LEVEL {{ nextLevelNum }}?
        </h3>
        <p class="font-code text-xs sm:text-sm text-[var(--color-secondary)]">
          Launch your interactive terminal, sweep the 10.10.1.0/24 subnet, and grasp hands-on offensive security concepts.
        </p>
      </div>

      <div class="shrink-0 flex items-center gap-4">
        <router-link :to="nextLevelUrl">
          <Button variant="primary" size="lg">
            ENTER LEVEL {{ nextLevelNum }} PLAYGROUND
            <template #icon-right><ArrowRight class="w-4 h-4" /></template>
          </Button>
        </router-link>
      </div>
    </section>
  </main>
</template>

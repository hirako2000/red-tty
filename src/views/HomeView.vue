<script setup>
import { ref } from 'vue';
import Button from '@/components/Button.vue';
import Card from '@/components/Card.vue';
import Grid from '@/components/Grid.vue';
import {
  ArrowRight,
  Zap,
  Cpu,
  ShieldAlert,
  Target,
  Terminal as TerminalIcon,
  Play,
  HelpCircle,
  Award,
  CheckCircle2,
  Wifi,
  Layers,
  FileText
} from '@lucide/vue';

const gameFeatures = [
  {
    icon: Cpu,
    title: 'Real Linux Kernel in WASM',
    subtitle: 'ZERO SIMULATION',
    desc: 'Boots real x86 Linux kernel instances inside WebAssembly. Every terminal command executes against real system processes and network interfaces.',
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
    title: 'Recon & Host Discovery',
    command: 'ping -c 2 10.10.1.20',
    desc: 'Send ICMP echo requests across the 10.10.1.0/24 virtual subnet to discover liveness on the black-box target node.',
  },
  {
    step: '02',
    title: 'Service & Port Enumeration',
    command: 'curl -i http://10.10.1.20:8080/',
    desc: 'Probe open HTTP ports to inspect daemon banners, response headers, and unauthenticated diagnostic routes.',
  },
  {
    step: '03',
    title: 'Exploitation & Flag Retrieval',
    command: 'curl http://10.10.1.20:8080/flag',
    desc: 'Exploit the unauthenticated debug route to retrieve /root/flag.txt and submit the proof artifact to mark target as COMPROMISED.',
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
          <span>RED TTY // LEVEL 1 READY</span>
        </div>

        <h1 class="text-4xl sm:text-6xl lg:text-7xl tracking-[0.14em] uppercase text-glow font-bold leading-tight text-[var(--color-primary)] font-display">
          RED TTY
        </h1>

        <p class="font-code text-sm sm:text-base text-[var(--color-primary)] text-glow font-bold uppercase tracking-wider">
          Offensive Security playground in the browser.
        </p>

        <p class="font-code text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
          Master hands-on offensive security skills inside an in-browser Linux lab. Boot real WebAssembly Linux instances, probe virtual subnets, and execute guided exploit sequences with 100% real execution—no simulated outputs or fake shells.
        </p>

        <!-- CTA Buttons -->
        <div class="flex flex-wrap items-center gap-4 pt-4">
          <router-link to="/playground/level-1">
            <Button variant="primary" size="lg">
              START LEVEL 1 PLAYGROUND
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

      <!-- Quick Level 1 Telemetry Card -->
      <div class="hud-panel-bright chamfer-md p-5 space-y-3 min-w-[260px] shrink-0 font-code border-[var(--color-primary)]">
        <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-2 text-xs font-bold text-[var(--color-primary)] uppercase">
          <span>ACTIVE LAB</span>
          <span class="px-1.5 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[10px] chamfer-sm">LEVEL 01</span>
        </div>

        <div class="space-y-1.5 text-xs">
          <div class="flex justify-between text-[11px] text-[var(--color-secondary)]">
            <span>TARGET HOST:</span> <strong class="text-[var(--color-primary)]">10.10.1.20</strong>
          </div>
          <div class="flex justify-between text-[11px] text-[var(--color-secondary)]">
            <span>SUBNET:</span> <strong class="text-[var(--color-primary)]">10.10.1.0/24</strong>
          </div>
          <div class="flex justify-between text-[11px] text-[var(--color-secondary)]">
            <span>EXPOSED PORT:</span> <strong class="text-[var(--color-primary)]">8080/tcp</strong>
          </div>
          <div class="flex justify-between text-[11px] text-[var(--color-secondary)]">
            <span>DIFFICULTY:</span> <strong class="text-[var(--color-primary)]">Beginner (3-7 min)</strong>
          </div>
        </div>

        <div class="pt-2 border-t border-[var(--color-muted)]">
          <router-link to="/playground/level-1" class="block w-full">
            <Button variant="primary" size="sm" class="w-full justify-center">
              LAUNCH PLAYGROUND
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

    <!-- SECTION 2: HOW LEVEL 1 WORKS (3-STEP ATTACK FLOW) -->
    <section class="space-y-6">
      <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-2">
        <h2 class="text-lg sm:text-xl tracking-[0.2em] uppercase flex items-center gap-2 text-glow text-[var(--color-primary)] font-display">
          <Target class="w-5 h-5 text-[var(--color-primary)]" />
          [02] LEVEL 1 — 3-STEP ATTACK WORKFLOW
        </h2>
        <span class="text-xs text-[var(--color-subtle)] tracking-[0.14em] hidden sm:inline font-code">OFFENSIVE SEQUENCE</span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div
          v-for="s in levelSteps"
          :key="s.step"
          class="hud-panel-bright chamfer-md p-6 space-y-3 relative corner-ticks font-code border-[var(--color-primary)]"
        >
          <div class="flex items-center justify-between">
            <span class="text-2xl font-bold text-[var(--color-primary)] font-display text-glow">
              PHASE {{ s.step }}
            </span>
            <span class="px-2 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[10px] font-bold text-[var(--color-primary)] chamfer-sm uppercase">
              ATTACK VECTOR
            </span>
          </div>

          <h3 class="text-sm font-bold text-[var(--color-primary)] uppercase font-display">
            {{ s.title }}
          </h3>

          <div class="p-2.5 border border-[var(--color-muted)] bg-[var(--color-bg-void)] text-xs text-[var(--color-primary)] font-mono chamfer-sm">
            $ {{ s.command }}
          </div>

          <p class="text-xs text-[var(--color-body)] leading-relaxed">
            {{ s.desc }}
          </p>
        </div>
      </div>
    </section>

    <!-- FOOTER CTA BANNER -->
    <section class="hud-panel-bright chamfer-md p-8 sm:p-10 corner-ticks flex flex-col md:flex-row items-center justify-between gap-6">
      <div class="space-y-2 text-center md:text-left max-w-2xl">
        <h3 class="text-2xl sm:text-3xl tracking-[0.18em] uppercase font-bold text-[var(--color-primary)] text-glow font-display">
          READY TO BREACH LEVEL 1 PERIMETER?
        </h3>
        <p class="font-code text-xs sm:text-sm text-[var(--color-secondary)]">
          Boot the interactive terminal, scan 10.10.1.0/24 virtual subnet, and exploit the exposed debug endpoint.
        </p>
      </div>

      <div class="shrink-0 flex items-center gap-4">
        <router-link to="/playground/level-1">
          <Button variant="primary" size="lg">
            ENTER LEVEL 1 PLAYGROUND
            <template #icon-right><ArrowRight class="w-4 h-4" /></template>
          </Button>
        </router-link>
      </div>
    </section>
  </main>
</template>

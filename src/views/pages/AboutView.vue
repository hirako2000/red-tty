<script setup>
import { ref } from 'vue';
import Breadcrumb from '@/components/Breadcrumb.vue';
import Button from '@/components/Button.vue';
import Card from '@/components/Card.vue';
import Grid from '@/components/Grid.vue';
import Collapse from '@/components/Collapse.vue';
import Info from '@/components/Info.vue';
import {
  ShieldAlert,
  Cpu,
  Wifi,
  Terminal as TerminalIcon,
  Play,
  HelpCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers
} from '@lucide/vue';

const breadcrumbItems = [
  { label: 'Home', to: '/' },
  { label: 'Pages' },
  { label: 'About' },
];

const gamePillars = [
  {
    icon: Cpu,
    title: 'Real WASM Linux Execution',
    subtitle: 'IN-BROWSER KERNEL',
    desc: 'Every node runs a real Linux kernel instance in WebAssembly (v86) directly inside your browser without requiring local Docker container setups or remote VPN tunnels.',
  },
  {
    icon: Wifi,
    title: 'Virtual Ethernet Networking',
    subtitle: 'IN-BROWSER SWITCH',
    desc: 'Attacker and target nodes communicate over a real virtual Ethernet switch routing L2 frames, ARP requests, ICMP pings, and TCP HTTP sockets.',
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
    subtitle: 'REAL-TIME VERIFICATION',
    desc: 'Guided step-by-step and auto-play solver that injects real commands into the attacker PTY, verifies stdout responses, and records step execution history.',
  },
  {
    icon: HelpCircle,
    title: 'Contextual Info System',
    subtitle: 'JARGON-FREE EXPLANATIONS',
    desc: 'Every tool, IP address, port, protocol, and black-box concept exposes an Info trigger opening concise, jargon-free explanations.',
  },
  {
    icon: Lock,
    title: 'Air-Gapped Privacy',
    subtitle: '100% CLIENT-SIDE',
    desc: 'The entire playground runs locally inside your browser with zero external compute server dependencies or data tracking.',
  },
];
</script>

<template>
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12 font-code">
    <!-- Header & Breadcrumbs -->
    <div class="space-y-4 border-b border-[var(--color-muted)] pb-6">
      <Breadcrumb :items="breadcrumbItems" />
      <div class="space-y-1">
        <h1 class="text-3xl sm:text-5xl tracking-[0.14em] uppercase font-bold text-glow text-[var(--color-primary)] font-display">
          RED-TEAMING PLAYGROUND // GAME DOSSIER
        </h1>
        <p class="text-xs sm:text-sm text-[var(--color-secondary)]">
          Mission statement, WebAssembly architecture, educational design, and CTF lab specifications.
        </p>
      </div>
    </div>

    <!-- Mission Statement Section -->
    <section class="space-y-6">
      <div class="border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-md p-6 space-y-4 font-code">
        <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-3">
          <div>
            <h2 class="text-lg font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow">
              MISSION STATEMENT & GAME PHILOSOPHY
            </h2>
            <p class="text-xs text-[var(--color-secondary)]">// EDUCATIONAL SCOPE #0451</p>
          </div>
          <Info
            title="PLAYGROUND PHILOSOPHY"
            text="The Red-Teaming Playground provides authentic, zero-setup offensive cybersecurity learning inside WebAssembly Linux environments."
          />
        </div>

        <div class="space-y-4 text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
          <p>
            The <strong class="text-[var(--color-primary)]">Red-Teaming Playground</strong> is an educational, browser-based attack-surface exploration game inspired by real-world penetration testing and Capture The Flag (CTF) workflows.
          </p>
          <p>
            While traditional CTF environments typically require configuring local virtual machines, installing Docker containers, or connecting to remote cloud servers, this playground <strong class="text-[var(--color-primary)]">runs entirely inside your web browser via WebAssembly</strong>. All machines execute real Linux kernel instances in client browser memory, allowing you to run standard tools like <code class="text-[var(--color-primary)]">ping</code>, <code class="text-[var(--color-secondary)]">curl</code>, <code class="text-[var(--color-secondary)]">nc</code>, and <code class="text-[var(--color-secondary)]">nmap</code> with zero setup overhead.
          </p>
        </div>
      </div>
    </section>

    <!-- Game Architecture Pillars -->
    <section class="space-y-6">
      <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-2">
        <h2 class="text-lg sm:text-xl font-bold tracking-[0.18em] uppercase text-[var(--color-primary)] text-glow font-display flex items-center gap-2">
          <Cpu class="w-5 h-5 text-[var(--color-primary)]" />
          [02] TECHNICAL ARCHITECTURE & PILLARS
        </h2>
        <span class="text-xs text-[var(--color-subtle)] tracking-[0.14em] hidden sm:inline">GAME ENGINE SPECS</span>
      </div>

      <Grid cols="3" gap="md">
        <div
          v-for="item in gamePillars"
          :key="item.title"
          class="border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-md p-5 space-y-3 hover:border-[var(--color-primary)] transition font-code"
        >
          <div class="mb-2">
            <component :is="item.icon" class="w-6 h-6 text-[var(--color-primary)] drop-shadow-[0_0_8px_var(--color-primary-glow)]" />
          </div>
          <div>
            <h3 class="text-sm font-bold text-[var(--color-primary)] font-display uppercase">{{ item.title }}</h3>
            <p class="text-[10px] text-[var(--color-secondary)] font-mono uppercase">{{ item.subtitle }}</p>
          </div>
          <p class="text-xs text-[var(--color-body)] leading-relaxed">{{ item.desc }}</p>
        </div>
      </Grid>
    </section>

    <!-- Expandable Briefings & FAQ -->
    <section class="space-y-6">
      <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-2">
        <h2 class="text-lg sm:text-xl font-bold tracking-[0.18em] uppercase text-[var(--color-primary)] text-glow font-display flex items-center gap-2">
          <HelpCircle class="w-5 h-5 text-[var(--color-primary)]" />
          [03] TECHNICAL BRIEFINGS & FAQ
        </h2>
        <span class="text-xs text-[var(--color-subtle)] tracking-[0.14em] hidden sm:inline">EXPANDABLE DOSSIER</span>
      </div>

      <div class="space-y-4">
        <Collapse
          title="BRIEFING 01: WHY IN-BROWSER WASM LINUX INSTEAD OF REMOTE DOCKER LABS?"
          subtitle="Zero setup friction in cybersecurity education"
          :bright="false"
          :default-open="true"
        >
          <p>
            Traditional CTF labs offer genuine environments but often require setting up local hypervisors, installing Docker containers, or configuring VPN tunnels. Red TTY brings real Linux kernel execution directly into your browser via WebAssembly, removing environment configuration friction while maintaining authentic system behavior.
          </p>
        </Collapse>

        <Collapse
          title="BRIEFING 02: HOW DOES THE VIRTUAL ETHERNET SWITCH ROUTE PACKETS?"
          subtitle="In-browser virtual L2/L3 networking bus"
          :default-open="false"
        >
          <p>
            The virtual network switch routes Ethernet frames (<code class="text-[var(--color-primary)]">net0-send</code> / <code class="text-[var(--color-primary)]">net0-receive</code>), ARP requests, ICMP pings, and TCP sockets directly between sandbox VM nodes inside the client browser.
          </p>
        </Collapse>

        <Collapse
          title="BRIEFING 03: HOW DOES THE GUIDED & AUTO SOLVER WORK?"
          subtitle="Real-time PTY command runner and verifier"
          :default-open="false"
        >
          <p>
            The solver injects real commands into the attacker VM's PTY serial interface in real time, reads actual stdout responses, verifies output against expected patterns, and records step execution history in IndexedDB.
          </p>
        </Collapse>

        <Collapse
          title="BRIEFING 04: IS OUTBOUND INTERNET ACCESS RESTRICTED?"
          subtitle="Air-gapped lab safety boundary"
          :default-open="false"
        >
          <p>
            Yes. By design, the 10.10.1.0/24 virtual subnet operates in an isolated, air-gapped sandbox without external WAN gateways or public DNS servers. This ensures complete privacy and prevents outbound network traffic outside the browser.
          </p>
        </Collapse>
      </div>
    </section>

    <!-- Footer CTA Section -->
    <section class="border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-md p-6 sm:p-8 corner-ticks flex flex-col sm:flex-row items-center justify-between gap-6 font-code">
      <div class="space-y-2 text-center sm:text-left">
        <h3 class="text-xl sm:text-2xl tracking-[0.18em] uppercase font-bold text-[var(--color-primary)] text-glow font-display">
          READY TO START PLAYGROUND LABS?
        </h3>
        <p class="text-xs sm:text-sm text-[var(--color-secondary)]">
          Launch Playground to sweep internal subnets and grasp hands-on security concepts.
        </p>
      </div>

      <div class="shrink-0 flex items-center gap-3">
        <router-link to="/playground">
          <Button variant="primary" size="lg">
            LAUNCH PLAYGROUND
            <template #icon-right><ArrowRight class="w-4 h-4" /></template>
          </Button>
        </router-link>
      </div>
    </section>
  </main>
</template>

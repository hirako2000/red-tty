<script setup>
import { computed } from 'vue';
import { uiStore } from '@/stores/uiStore.js';
import { levelStore } from '@/stores/levelStore.js';
import { getInfoEntry } from '@/services/info/infoRegistry.js';
import { Terminal, Play, Zap } from '@lucide/vue';
import Button from '@/components/Button.vue';

const emit = defineEmits(['execute-command']);

const tools = computed(() => {
  if (levelStore.currentLevelId === 'level-03') {
    return [
      { id: 'nmap-pivot', label: 'nmap -sn <subnet-range>', toolKey: 'nmap', cmd: 'nmap -sn <subnet-range>', desc: 'Sweep secondary internal subnet range' },
      { id: 'nc-ssh', label: 'nc -v <target-ip> 22', toolKey: 'nc', cmd: 'nc -v <target-ip> 22', desc: 'Audit internal SSH daemon port & grab banner' },
      { id: 'python-payload', label: 'python3 -c \'print("A"*<length>)\'', toolKey: 'python3', cmd: 'python3 -c \'print("A"*<length>)\'', desc: 'Generate 300-byte oversized password payload' },
      { id: 'ssh-shell', label: 'ssh <user>@<target-ip>', toolKey: 'ssh', cmd: 'ssh <user>@<target-ip>', desc: 'Connect interactive SSH shell session' },
      { id: 'ping-internal', label: 'ping -c 2 <target-ip>', toolKey: 'ping', cmd: 'ping -c 2 <target-ip>', desc: 'Verify target host reachability' },
      { id: 'whoami-priv', label: 'whoami', toolKey: 'whoami', cmd: 'whoami', desc: 'Check effective shell user privileges' },
    ];
  }

  if (levelStore.currentLevelId === 'level-02') {
    return [
      { id: 'ping', label: 'ping -c 2 <target-ip>', toolKey: 'ping', cmd: 'ping -c 2 <target-ip>', desc: 'Verify target host reachability' },
      { id: 'curl-banner', label: 'curl -i http://<target-ip>:<port>/', toolKey: 'curl', cmd: 'curl -i http://<target-ip>:<port>/', desc: 'Inspect root HTTP server banner & headers' },
      { id: 'curl-info', label: 'curl http://<target-ip>:<port>/<endpoint>', toolKey: 'curl', cmd: 'curl http://<target-ip>:<port>/<endpoint>', desc: 'Enumerate unauthenticated diagnostic route' },
      { id: 'curl-flag', label: 'curl http://<target-ip>:<port>/<discovered-route>', toolKey: 'curl', cmd: 'curl http://<target-ip>:<port>/<discovered-route>', desc: 'Extract root proof flag' },
      { id: 'nc', label: 'nc -v <target-ip> <port>', toolKey: 'nc', cmd: 'nc -v <target-ip> <port>', desc: 'Raw TCP socket connection' },
      { id: 'id', label: 'id', toolKey: 'whoami', cmd: 'id', desc: 'Check shell user privileges' },
    ];
  }

  // Level 1: Subnet Recon & Host Discovery (Zero Spoilers / Syntax Templates Only)
  return [
    { id: 'nmap-sn', label: 'nmap -sn <subnet-range>', toolKey: 'nmap', cmd: 'nmap -sn <subnet-range>', desc: 'Sweep subnet range for live host IPs' },
    { id: 'nmap-host', label: 'nmap <target-ip>', toolKey: 'nmap', cmd: 'nmap <target-ip>', desc: 'Audit open TCP ports on discovered target host' },
    { id: 'ping-host', label: 'ping -c 2 <target-ip>', toolKey: 'ping', cmd: 'ping -c 2 <target-ip>', desc: 'Verify specific host liveness' },
    { id: 'nc-port', label: 'nc -v <target-ip> <port>', toolKey: 'nc', cmd: 'nc -v <target-ip> <port>', desc: 'Probe open TCP listening port' },
    { id: 'curl-http', label: 'curl -i http://<target-ip>:<port>/', toolKey: 'curl', cmd: 'curl -i http://<target-ip>:<port>/', desc: 'Inspect web service HTTP banner' },
    { id: 'whoami', label: 'whoami', toolKey: 'whoami', cmd: 'whoami', desc: 'Check workstation user' },
  ];
});

const runCommand = (cmd) => {
  emit('execute-command', cmd);
};

const triggerInfo = (toolKey) => {
  if (!toolKey) return;
  const resolved = getInfoEntry(toolKey, levelStore.levelData);
  if (resolved) {
    uiStore.openInfoDrawer(toolKey, resolved);
  }
};
</script>

<template>
  <div class="hud-panel chamfer-lg p-5 space-y-4 font-code">
    <div class="flex items-center justify-between border-b border-[var(--color-muted)] pb-2.5 flex-wrap gap-2">
      <div class="flex items-center gap-2 min-w-0">
        <Zap class="w-4 h-4 text-[var(--color-primary)] shrink-0" />
        <h3 class="text-xs sm:text-sm font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow truncate">
          CURATED SECURITY TOOL DOCK & COMMAND PALETTE
        </h3>
      </div>
      <span class="text-[10px] text-[var(--color-subtle)] uppercase shrink-0">1-CLICK TERMINAL INJECTION</span>
    </div>

    <!-- Tool Buttons Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <div
        v-for="t in tools"
        :key="t.id"
        class="border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm p-3 flex flex-col justify-between space-y-2 hover:border-[var(--color-primary)] transition group"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold text-[var(--color-primary)] font-mono flex items-center gap-1.5 min-w-0">
            <Terminal class="w-3.5 h-3.5 text-[var(--color-primary)] shrink-0" />
            <span class="truncate">{{ t.label }}</span>
          </span>

          <button
            v-if="t.toolKey"
            type="button"
            class="w-4 h-4 rounded-full border border-[var(--color-primary)] text-[10px] flex items-center justify-center text-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] cursor-pointer shrink-0"
            title="Inspect Tool Info"
            @click.stop="triggerInfo(t.toolKey)"
          >
            i
          </button>
        </div>

        <p class="text-[10px] text-[var(--color-subtle)]">{{ t.desc }}</p>

        <div class="pt-1 flex justify-end">
          <Button variant="primary" size="sm" @click="runCommand(t.cmd)">
            <template #icon-left><Play class="w-3 h-3" /></template>
            INJECT PTY
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

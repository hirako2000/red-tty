<script setup>
import { uiStore } from '@/stores/uiStore.js';
import { levelStore } from '@/stores/levelStore.js';
import { Terminal, Play, Zap } from '@lucide/vue';
import Button from '@/components/Button.vue';

const emit = defineEmits(['execute-command']);

const tools = [
  { id: 'ping', label: 'ping 10.10.1.20', toolKey: 'ping', cmd: 'ping -c 2 10.10.1.20', desc: 'Recon host liveness' },
  { id: 'curl-banner', label: 'curl -i 10.10.1.20:8080', toolKey: 'curl', cmd: 'curl -i http://10.10.1.20:8080/', desc: 'Inspect HTTP banner & routes' },
  { id: 'curl-status', label: 'curl 10.10.1.20:8080/status', toolKey: 'curl', cmd: 'curl http://10.10.1.20:8080/status', desc: 'Query status route' },
  { id: 'nc', label: 'nc 10.10.1.20 8080', toolKey: 'nc', cmd: 'nc 10.10.1.20 8080', desc: 'Raw TCP socket probe' },
  { id: 'nmap', label: 'nmap 10.10.1.20', toolKey: null, cmd: 'nmap 10.10.1.20', desc: 'Scan target open ports' },
  { id: 'id', label: 'id', toolKey: null, cmd: 'id', desc: 'Check current user' },
];

const runCommand = (cmd) => {
  emit('execute-command', cmd);
};

const triggerInfo = (toolKey) => {
  if (!toolKey) return;
  const infoObj = levelStore.levelData?.infoEntries?.[toolKey];
  if (infoObj) {
    uiStore.openInfoDrawer(toolKey, infoObj);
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
        class="hud-panel chamfer-sm p-3 flex flex-col justify-between space-y-2 hover:border-[var(--color-primary)] transition group"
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
            RUN IN PTY
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>

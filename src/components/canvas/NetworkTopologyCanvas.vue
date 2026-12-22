<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { vmStore } from '@/stores/vmStore.js';
import { levelStore } from '@/stores/levelStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { networkSwitch } from '@/services/network/switch.js';
import { Terminal as TerminalIcon, ShieldAlert, CheckCircle, Cpu, Wifi } from '@lucide/vue';

const isTrafficActive = ref(false);
const lastPacketInfo = ref('Network bus idle');
let unbindNetworkListener = null;

onMounted(() => {
  unbindNetworkListener = networkSwitch.onPacket((event) => {
    isTrafficActive.value = true;
    lastPacketInfo.value = `${event.protocol} ${event.info} (${event.bytes}B)`;
    setTimeout(() => {
      isTrafficActive.value = false;
    }, 600);
  });
});

onUnmounted(() => {
  if (unbindNetworkListener) unbindNetworkListener();
});

const triggerInfo = (entryKey) => {
  const infoObj = levelStore.levelData?.infoEntries?.[entryKey];
  if (infoObj) {
    uiStore.openInfoDrawer(entryKey, infoObj);
  }
};
</script>

<template>
  <div class="hud-panel-bright chamfer-lg p-5 sm:p-6 space-y-4 relative corner-ticks font-code">
    <!-- Canvas Header -->
    <div class="flex flex-wrap items-center justify-between border-b border-[var(--color-muted)] pb-3 gap-2">
      <div class="flex items-center gap-2.5 min-w-0">
        <Wifi class="w-5 h-5 text-[var(--color-primary)] animate-pulse shrink-0" />
        <div class="space-y-0.5 min-w-0">
          <h2 class="text-sm sm:text-base font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow truncate">
            VIRTUAL NETWORK TOPOLOGY CANVAS
          </h2>
          <div class="text-[11px] text-[var(--color-secondary)] flex items-center gap-2 flex-wrap">
            <span>SUBNET: <strong class="text-[var(--color-primary)] cursor-pointer hover:underline" @click="triggerInfo('10.10.1.0/24')">10.10.1.0/24</strong></span>
            <button
              type="button"
              class="w-4 h-4 rounded-full border border-[var(--color-primary)] text-[10px] flex items-center justify-center text-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] cursor-pointer shrink-0"
              title="Subnet Info"
              @click.stop="triggerInfo('10.10.1.0/24')"
            >
              i
            </button>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2 text-xs shrink-0">
        <span class="px-2 py-0.5 border border-[var(--color-muted)] bg-[var(--color-bg-void)] text-[var(--color-subtle)] chamfer-sm">
          BUS STATUS: <strong :class="isTrafficActive ? 'text-[var(--color-primary)] text-glow' : 'text-[var(--color-subtle)]'">{{ isTrafficActive ? 'TRAFFIC ACTIVE' : 'IDLE' }}</strong>
        </span>
      </div>
    </div>

    <!-- Interactive Canvas Visualizer -->
    <div class="relative w-full h-[260px] sm:h-[280px] border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-md flex items-center justify-between p-4 sm:p-8 overflow-hidden gap-4">
      <!-- Background Grid -->
      <div class="absolute inset-0 hatch-green opacity-30 pointer-events-none"></div>

      <!-- Network Link SVG Line & Animated Packet Pulse -->
      <svg class="absolute inset-0 w-full h-full pointer-events-none z-0">
        <line x1="25%" y1="50%" x2="50%" y2="50%" stroke="var(--color-primary)" stroke-width="2" stroke-dasharray="4 4" />
        <line x1="50%" y1="50%" x2="75%" y2="50%" stroke="var(--color-primary)" stroke-width="2" stroke-dasharray="4 4" />

        <circle v-if="isTrafficActive" cx="37%" cy="50%" r="5" fill="var(--color-primary)" class="animate-ping" />
        <circle v-if="isTrafficActive" cx="63%" cy="50%" r="5" fill="var(--color-primary)" class="animate-ping" />
      </svg>

      <!-- ATTACKER NODE (Left) -->
      <div
        class="relative z-20 w-44 sm:w-52 shrink-0 p-3.5 sm:p-4 hud-panel-bright chamfer-md cursor-pointer hover:scale-105 transition-all duration-200 border-[var(--color-primary)] space-y-2 group"
        @click="vmStore.activeTerminalNodeId = 'attacker-1'"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-[10px] font-bold uppercase text-[var(--color-primary)] flex items-center gap-1 min-w-0">
            <TerminalIcon class="w-3.5 h-3.5 shrink-0" />
            <span class="truncate">ATTACKER NODE</span>
          </span>
          <button
            type="button"
            class="w-4 h-4 rounded-full border border-[var(--color-primary)] text-[10px] flex items-center justify-center text-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] cursor-pointer shrink-0"
            title="Attacker IP Info"
            @click.stop="triggerInfo('10.10.1.10')"
          >
            i
          </button>
        </div>

        <div class="text-xs font-bold text-[var(--color-primary)] text-glow font-mono truncate">
          IP: 10.10.1.10
        </div>
        <div class="text-[10px] text-[var(--color-subtle)] truncate">
          MAC: 52:54:00:10:10:10
        </div>

        <div class="pt-2 border-t border-[var(--color-muted)] flex items-center justify-between text-[10px]">
          <span class="px-1.5 py-0.5 bg-[var(--color-primary-dim)] text-[var(--color-primary)] font-bold uppercase border border-[var(--color-primary)] chamfer-sm shrink-0">
            {{ vmStore.nodes['attacker-1']?.status?.toUpperCase() || 'READY' }}
          </span>
          <span class="text-[var(--color-secondary)] group-hover:text-[var(--color-primary)] shrink-0">PTY &gt;</span>
        </div>
      </div>

      <!-- Center Virtual Switch Hub -->
      <div class="relative z-10 flex flex-col items-center gap-1 shrink-0">
        <div :class="['w-11 h-11 border flex items-center justify-center chamfer-sm transition-all duration-300', isTrafficActive ? 'border-[var(--color-primary)] bg-[var(--color-primary-dim)] shadow-[0_0_15px_var(--color-primary-glow)]' : 'border-[var(--color-muted)] bg-[var(--color-bg-panel)]']">
          <Cpu class="w-5 h-5 text-[var(--color-primary)] shrink-0" />
        </div>
        <span class="text-[9px] uppercase tracking-wider text-[var(--color-subtle)] font-bold whitespace-nowrap">V-SWITCH</span>
      </div>

      <!-- TARGET NODE (Right) -->
      <div
        :class="[
          'relative z-20 w-44 sm:w-52 shrink-0 p-3.5 sm:p-4 chamfer-md transition-all duration-200 space-y-2',
          vmStore.nodes['target-1']?.isCompromised || levelStore.status.includes('solved')
            ? 'hud-panel-bright border-[var(--color-primary)] shadow-[0_0_15px_var(--color-primary-glow)]'
            : 'hud-panel border-[var(--color-danger)] shadow-[0_0_10px_rgba(255,77,90,0.2)]',
        ]"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-[10px] font-bold uppercase flex items-center gap-1 min-w-0" :class="vmStore.nodes['target-1']?.isCompromised ? 'text-[var(--color-primary)]' : 'text-[var(--color-danger)]'">
            <CheckCircle v-if="vmStore.nodes['target-1']?.isCompromised" class="w-3.5 h-3.5 shrink-0" />
            <ShieldAlert v-else class="w-3.5 h-3.5 shrink-0" />
            <span class="truncate">TARGET-1 HOST</span>
          </span>
          <button
            type="button"
            class="w-4 h-4 rounded-full border text-[10px] flex items-center justify-center cursor-pointer shrink-0"
            :class="vmStore.nodes['target-1']?.isCompromised ? 'border-[var(--color-primary)] text-[var(--color-primary)]' : 'border-[var(--color-danger)] text-[var(--color-danger)]'"
            title="Target IP Info"
            @click.stop="triggerInfo('10.10.1.20')"
          >
            i
          </button>
        </div>

        <div class="text-xs font-bold font-mono truncate" :class="vmStore.nodes['target-1']?.isCompromised ? 'text-[var(--color-primary)] text-glow' : 'text-[var(--color-body)]'">
          IP: 10.10.1.20
        </div>
        <div class="text-[10px] text-[var(--color-subtle)] flex items-center justify-between gap-1">
          <span class="truncate">PORT: <strong class="text-[var(--color-secondary)]">8080</strong></span>
          <button
            type="button"
            class="w-3.5 h-3.5 rounded-full border border-[var(--color-subtle)] text-[9px] flex items-center justify-center text-[var(--color-subtle)] hover:text-[var(--color-primary)] hover:border-[var(--color-primary)] cursor-pointer shrink-0"
            title="Port 8080 Info"
            @click.stop="triggerInfo('8080')"
          >
            i
          </button>
        </div>

        <div class="pt-2 border-t border-[var(--color-muted)] flex items-center justify-between text-[10px] gap-1">
          <span
            :class="[
              'px-1.5 py-0.5 font-bold uppercase chamfer-sm border shrink-0',
              vmStore.nodes['target-1']?.isCompromised || levelStore.status.includes('solved')
                ? 'bg-[var(--color-primary-dim)] text-[var(--color-primary)] border-[var(--color-primary)] text-glow'
                : 'bg-[var(--color-danger-dim)] text-[var(--color-danger)] border-[var(--color-danger)]',
            ]"
          >
            {{ vmStore.nodes['target-1']?.isCompromised || levelStore.status.includes('solved') ? 'COMPROMISED' : 'BLACK-BOX' }}
          </span>

          <button
            type="button"
            class="text-[10px] text-[var(--color-subtle)] hover:text-[var(--color-primary)] underline cursor-pointer truncate"
            @click.stop="triggerInfo('Black-Box Target')"
          >
            CONCEPT [i]
          </button>
        </div>
      </div>
    </div>

    <!-- Packet Telemetry Footer -->
    <div class="flex items-center justify-between text-[11px] text-[var(--color-secondary)] bg-[var(--color-bg-panel)] p-2.5 border border-[var(--color-muted)] chamfer-sm gap-2 flex-wrap">
      <span class="flex items-center gap-2 min-w-0">
        <span class="w-2 h-2 rounded-full shrink-0" :class="isTrafficActive ? 'bg-[var(--color-primary)] animate-ping' : 'bg-[var(--color-subtle)]'"></span>
        <span class="truncate">LAST BUS EVENT: <strong class="text-[var(--color-primary)] font-mono">{{ lastPacketInfo }}</strong></span>
      </span>
      <span class="text-[var(--color-subtle)] shrink-0">ROUTER: VIRTUAL SWITCH L2/L3</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { vmStore } from '@/stores/vmStore.js';
import { levelStore } from '@/stores/levelStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { getInfoEntry } from '@/services/info/infoRegistry.js';
import { networkSwitch } from '@/services/network/switch.js';
import { Terminal as TerminalIcon, ShieldAlert, CheckCircle, Cpu, Wifi, HelpCircle, Server } from '@lucide/vue';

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

const discoveredTargets = computed(() => {
  return Object.values(vmStore.nodes).filter((n) => n.id !== 'attacker-1' && n.isDiscovered);
});

const hasUndiscoveredTargets = computed(() => {
  return Object.values(vmStore.nodes).some((n) => n.id !== 'attacker-1' && !n.isDiscovered);
});

const undiscoveredSubnetIp = computed(() => {
  const subnet = levelStore.levelData?.subnet || '10.10.1.0/24';
  return subnet.replace(/\.0\/\d+$/, '.?');
});

const triggerInfo = (entryKey) => {
  if (!entryKey) return;
  const resolved = getInfoEntry(entryKey, levelStore.levelData);
  if (resolved) {
    uiStore.openInfoDrawer(entryKey, resolved);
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
            <span class="text-[var(--color-subtle)]">• DISCOVERED: <strong class="text-[var(--color-primary)]">{{ discoveredTargets.length }}</strong> TARGET HOSTS</span>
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
    <div class="relative w-full min-h-[260px] sm:min-h-[280px] border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-md flex flex-wrap items-center justify-between p-4 sm:p-6 overflow-x-auto gap-4">
      <!-- Background Grid -->
      <div class="absolute inset-0 hatch-green opacity-30 pointer-events-none"></div>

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
      <div class="relative z-10 flex flex-col items-center gap-1 shrink-0 my-2">
        <div :class="['w-11 h-11 border flex items-center justify-center chamfer-sm transition-all duration-300', isTrafficActive ? 'border-[var(--color-primary)] bg-[var(--color-primary-dim)] shadow-[0_0_15px_var(--color-primary-glow)]' : 'border-[var(--color-muted)] bg-[var(--color-bg-panel)]']">
          <Cpu class="w-5 h-5 text-[var(--color-primary)] shrink-0" />
        </div>
        <span class="text-[9px] uppercase tracking-wider text-[var(--color-subtle)] font-bold whitespace-nowrap">V-SWITCH</span>
      </div>

      <!-- RIGHT SIDE: TARGET NODES (Discovered Cards + Undiscovered Question Mark Node) -->
      <div class="flex items-center gap-4 flex-wrap z-20">
        <!-- Discovered Target Nodes -->
        <div
          v-for="target in discoveredTargets"
          :key="target.id"
          :class="[
            'w-44 sm:w-52 shrink-0 p-3.5 sm:p-4 chamfer-md transition-all duration-200 space-y-2',
            target.isCompromised || levelStore.status.includes('solved')
              ? 'hud-panel-bright border-[var(--color-primary)] shadow-[0_0_15px_var(--color-primary-glow)]'
              : 'hud-panel-bright border-[var(--color-tertiary)] shadow-[0_0_10px_var(--color-tertiary-glow)]',
          ]"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold uppercase flex items-center gap-1 min-w-0" :class="target.isCompromised ? 'text-[var(--color-primary)]' : 'text-[var(--color-tertiary)]'">
              <CheckCircle v-if="target.isCompromised" class="w-3.5 h-3.5 shrink-0" />
              <Server v-else class="w-3.5 h-3.5 shrink-0" />
              <span class="truncate">{{ target.name.split(' ')[0] }}</span>
            </span>
          </div>

          <div class="text-xs font-bold font-mono truncate" :class="target.isCompromised ? 'text-[var(--color-primary)] text-glow' : 'text-[var(--color-tertiary)]'">
            IP: {{ target.ip }}
          </div>

          <!-- Services Display: Shows ports ONLY when discovered via port scan -->
          <div v-if="target.hasDiscoveredPorts()" class="text-[10px] text-[var(--color-subtle)] space-y-0.5">
            <div v-for="s in target.getDiscoveredPorts()" :key="s.port" class="truncate">
              PORT: <strong class="text-[var(--color-primary)] font-mono">{{ s.port }}</strong> ({{ s.serviceName }})
            </div>
          </div>
          <div v-else class="text-[10px] text-amber-400/90 font-mono italic">
            PORTS: NOT AUDITED YET (?)
          </div>

          <div class="pt-2 border-t border-[var(--color-muted)] flex items-center justify-between text-[10px]">
            <span
              :class="[
                'px-1.5 py-0.5 font-bold uppercase chamfer-sm border shrink-0',
                target.isCompromised || levelStore.status.includes('solved')
                  ? 'bg-[var(--color-primary-dim)] text-[var(--color-primary)] border-[var(--color-primary)] text-glow'
                  : target.hasDiscoveredPorts()
                  ? 'bg-[var(--color-bg-panel)] text-[var(--color-tertiary)] border-[var(--color-tertiary)]'
                  : 'bg-[var(--color-bg-void)] text-amber-400 border border-[var(--color-muted)]',
              ]"
            >
              {{ target.isCompromised || levelStore.status.includes('solved') ? 'COMPROMISED' : target.hasDiscoveredPorts() ? 'AUDITED' : 'DISCOVERED' }}
            </span>
          </div>
        </div>

        <!-- Undiscovered Target Cluster Card (?) -->
        <div
          v-if="hasUndiscoveredTargets"
          class="w-44 sm:w-52 shrink-0 p-3.5 sm:p-4 border border-[var(--color-muted)] bg-[var(--color-bg-panel)] chamfer-md space-y-2 opacity-90 font-code"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold uppercase text-[var(--color-subtle)] flex items-center gap-1 min-w-0">
              <HelpCircle class="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
              <span class="truncate">UNDISCOVERED TARGETS</span>
            </span>
          </div>

          <div class="text-xs font-bold font-mono text-[var(--color-secondary)]">
            IP: {{ undiscoveredSubnetIp }}
          </div>
          <div class="text-[10px] text-[var(--color-subtle)] leading-relaxed">
            Run ping or nmap to reveal active target hosts.
          </div>

          <div class="pt-2 border-t border-[var(--color-muted)] flex items-center justify-between text-[10px]">
            <span class="px-1.5 py-0.5 bg-[var(--color-bg-void)] text-[var(--color-subtle)] font-bold uppercase border border-[var(--color-muted)] chamfer-sm shrink-0">
              HIDDEN [?]
            </span>
          </div>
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

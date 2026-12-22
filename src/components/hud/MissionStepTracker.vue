<script setup>
import { ref, computed } from 'vue';
import { levelStore } from '@/stores/levelStore.js';
import Progress from '@/components/Progress.vue';
import { CheckCircle2, Circle, Target, ChevronRight, ChevronDown, ChevronUp } from '@lucide/vue';

const isCollapsed = ref(true);

const sequence = computed(() => {
  return levelStore.levelData?.solverSequence || [
    { step: 1, name: 'Verify Host Liveness (ICMP Echo)', command: 'ping -c 2 10.10.1.20', hintCommand: 'ping -c 2 <target-ip>', explanation: 'Sends ICMP echo packets to 10.10.1.20.' },
    { step: 2, name: 'Inspect Exposed Service (HTTP Banner)', command: 'curl -i http://10.10.1.20:8080/', hintCommand: 'curl -i http://<target-ip>:<port>/', explanation: 'Queries HTTP server root on port 8080.' },
    { step: 3, name: 'Diagnostic Endpoint Exploration', command: 'curl http://10.10.1.20:8080/info', hintCommand: 'curl http://<target-ip>:<port>/<endpoint>', explanation: 'Queries diagnostic endpoint to discover unauthenticated routes.' },
    { step: 4, name: 'Unauthenticated Flag Extraction', command: 'curl http://10.10.1.20:8080/flag', hintCommand: 'curl http://<target-ip>:<port>/<discovered-route>', explanation: 'Fetches /root/flag.txt from route.' },
  ];
});

const progressPct = computed(() => {
  if (!sequence.value.length) return 0;
  return Math.round((levelStore.completedSteps.length / sequence.value.length) * 100);
});

const isStepDone = (idx) => {
  return levelStore.completedSteps.includes(idx);
};

const isStepActive = (idx) => {
  if (isStepDone(idx)) return false;
  for (let i = 0; i < sequence.value.length; i++) {
    if (!isStepDone(i)) return i === idx;
  }
  return false;
};
</script>

<template>
  <div class="hud-panel-bright chamfer-lg p-4 sm:p-5 space-y-3 relative corner-ticks font-code border-[var(--color-primary)]">
    <!-- Tracker Header Bar (Always Visible & Clickable) -->
    <div
      class="flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-[var(--color-primary-dim)]/50 p-2 rounded-xs transition-colors"
      @click="isCollapsed = !isCollapsed"
    >
      <div class="flex items-center gap-2 min-w-0">
        <Target class="w-5 h-5 text-[var(--color-primary)] shrink-0" />
        <h3 class="text-sm sm:text-base font-bold text-[var(--color-primary)] font-display uppercase tracking-wider text-glow truncate">
          MISSION STEP PROGRESSION TRACKER
        </h3>
      </div>

      <div class="flex items-center gap-3 shrink-0">
        <span class="px-2.5 py-0.5 border border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-[var(--color-primary)] font-bold uppercase chamfer-sm text-xs text-glow">
          {{ levelStore.completedSteps.length }} / {{ sequence.length }} STEPS DONE ({{ progressPct }}%)
        </span>

        <button
          type="button"
          class="p-1 text-[var(--color-primary)] hover:bg-[var(--color-primary-dim)] transition rounded-xs cursor-pointer flex items-center justify-center shrink-0 border border-[var(--color-primary)]"
          :title="isCollapsed ? 'Expand Steps' : 'Collapse Steps'"
        >
          <ChevronUp v-if="!isCollapsed" class="w-4 h-4" />
          <ChevronDown v-else class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Always Visible Mini Progress Bar -->
    <Progress :value="progressPct" label="OVERALL PROGRESSION STATUS" color="neon" />

    <!-- Expandable Detailed Step Progression List -->
    <Transition name="fade-slide">
      <div v-if="!isCollapsed" class="space-y-3 pt-2 border-t border-[var(--color-muted)]">
        <div
          v-for="(s, idx) in sequence"
          :key="s.step"
          :class="[
            'p-3.5 chamfer-sm transition-all duration-200 space-y-1.5',
            isStepDone(idx)
              ? 'border border-[var(--color-primary)] bg-[var(--color-primary-dim)] shadow-[0_0_12px_var(--color-primary-dim)]'
              : 'border border-slate-800 bg-slate-900/60',
          ]"
        >
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <div class="flex items-center gap-2 font-bold text-xs">
              <CheckCircle2 v-if="isStepDone(idx)" class="w-4 h-4 text-[var(--color-primary)] shrink-0" />
              <ChevronRight v-else-if="isStepActive(idx)" class="w-4 h-4 text-cyan-400 animate-pulse shrink-0" />
              <Circle v-else class="w-4 h-4 text-slate-500 shrink-0" />

              <span :class="isStepDone(idx) ? 'text-[var(--color-primary)] text-glow' : isStepActive(idx) ? 'text-cyan-300' : 'text-slate-400'">
                STEP 1.{{ s.step }}: {{ s.name }}
              </span>
            </div>

            <span
              :class="[
                'px-2 py-0.5 text-[10px] font-bold uppercase border chamfer-sm shrink-0',
                isStepDone(idx)
                  ? 'bg-[var(--color-primary-dim)] text-[var(--color-primary)] border-[var(--color-primary)] text-glow'
                  : isStepActive(idx)
                  ? 'bg-cyan-950/60 text-cyan-400 border-cyan-700/80'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700',
              ]"
            >
              {{ isStepDone(idx) ? 'ACCOMPLISHED [✓]' : isStepActive(idx) ? 'IN PROGRESS [>]' : 'PENDING [...]' }}
            </span>
          </div>

          <div :class="['text-[11px] leading-relaxed pl-6', isStepDone(idx) ? 'text-[var(--color-body)]' : 'text-slate-400']">
            {{ s.explanation }}
          </div>

          <div :class="['flex items-center justify-between pl-6 text-[10px] pt-1 border-t', isStepDone(idx) ? 'border-[var(--color-muted)]/50 text-[var(--color-subtle)]' : 'border-slate-800 text-slate-500']">
            <span>RECOMMENDED COMMAND: <code :class="[isStepDone(idx) ? 'text-[var(--color-primary)]' : 'text-slate-300', 'font-mono']">$ {{ s.hintCommand || s.command }}</code></span>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

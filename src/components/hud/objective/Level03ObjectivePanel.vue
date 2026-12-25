<script setup>
import { levelStore } from '@/stores/levelStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { getInfoEntry } from '@/services/info/infoRegistry.js';
import { ShieldCheck } from '@lucide/vue';
import BaseObjectivePanel from './BaseObjectivePanel.vue';

const triggerInfo = (entryKey) => {
  if (!entryKey) return;
  const resolved = getInfoEntry(entryKey, levelStore.levelData);
  if (resolved) {
    uiStore.openInfoDrawer(entryKey, resolved);
  }
};
</script>

<template>
  <BaseObjectivePanel
    title="Level 3: SSH Auth Bypass (CVE-2026-123158)"
    difficulty="Intermediate"
    estimated-time="10–15 minutes"
    summary="1. Sweep subnet 10.10.2.0/24 for live target hosts. 2. Fingerprint OpenSSH & musl libc build. 3. Construct an oversized password payload. 4. Bypass SSH authentication to spawn a root shell."
  >
    <template #metadata>
      <div class="flex items-center gap-4 pt-1 text-[11px] text-[var(--color-secondary)] flex-wrap border-t border-[var(--color-muted)]/50 mt-2 font-code">
        <span>SUBNET RANGE: <strong class="text-[var(--color-primary)] hover:underline cursor-pointer font-mono" @click="triggerInfo('10.10.2.0/24')">10.10.2.0/24</strong></span>
        <span>VULNERABILITY: <strong class="text-[var(--color-primary)] hover:underline cursor-pointer font-mono" @click="triggerInfo('cve-2026-123158')">CVE-2026-123158</strong></span>
        <span>SERVICE: <strong class="text-[var(--color-primary)] hover:underline cursor-pointer font-mono" @click="triggerInfo('ssh')">OpenSSH (musl)</strong></span>
      </div>
    </template>

    <template #actions>
      <!-- Exploitation Status Notice (Level 3 completes automatically upon root shell access) -->
      <div class="p-3 bg-[var(--color-bg-void)] border border-[var(--color-muted)] chamfer-sm text-xs font-code space-y-1">
        <div class="flex items-center justify-between font-bold">
          <span class="text-[var(--color-primary)] flex items-center gap-2">
            <ShieldCheck class="w-4 h-4 text-[var(--color-primary)]" />
            AUTOMATIC EXPLOIT VERIFICATION PROTOCOL
          </span>
          <button
            type="button"
            class="text-[10px] text-[var(--color-subtle)] hover:text-[var(--color-primary)] underline cursor-pointer"
            @click="triggerInfo('cve-2026-123158')"
          >
            VULNERABILITY INFO
          </button>
        </div>
        <p class="text-[11px] text-[var(--color-subtle)] leading-relaxed">
          Level 3 is accomplished when you successfully exploit CVE-2026-123158 to trigger password shadow truncation bypass and spawn an interactive root shell on the target host.
        </p>
      </div>
    </template>
  </BaseObjectivePanel>
</template>

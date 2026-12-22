<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import Breadcrumb from '@/components/Breadcrumb.vue';
import Button from '@/components/Button.vue';
import Card from '@/components/Card.vue';
import Grid from '@/components/Grid.vue';
import Input from '@/components/Input.vue';
import DatePicker from '@/components/DatePicker.vue';
import TimePicker from '@/components/TimePicker.vue';
import Spinner from '@/components/Spinner.vue';
import Progress from '@/components/Progress.vue';
import Toggle from '@/components/Toggle.vue';
import Collapse from '@/components/Collapse.vue';
import Modal from '@/components/Modal.vue';
import Info from '@/components/Info.vue';
import { useTheme } from '@/composables/useTheme';
import {
  LayoutGrid,
  Layers,
  MousePointer,
  FormInput,
  Calendar,
  Clock,
  Loader2,
  BarChart2,
  ChevronRight,
  Shield,
  Terminal as TerminalIcon,
  Crosshair,
  AlertTriangle,
  ToggleLeft,
  ChevronDown,
  Type as TypeIcon,
  RectangleEllipsis as ModalIcon,
  Info as InfoIcon
} from '@lucide/vue';

const { typoTheme, TYPO_THEMES, setTypoTheme } = useTheme();

const breadcrumbItems = [
  { label: 'Home', to: '/' },
  { label: 'Components' },
];

const activeSection = ref('layout-grid');

const navSections = [
  {
    category: 'Layout',
    items: [
      { id: 'layout-grid', label: 'Grid System', icon: LayoutGrid },
      { id: 'layout-cards', label: 'Cards', icon: Layers },
      { id: 'layout-breadcrumbs', label: 'Breadcrumbs', icon: ChevronRight },
      { id: 'layout-typography', label: 'Typography', icon: TypeIcon },
    ],
  },
  {
    category: 'Components',
    items: [
      { id: 'components-buttons', label: 'Buttons & Triggers', icon: MousePointer },
      { id: 'components-inputs', label: 'Form Controls', icon: FormInput },
      { id: 'components-toggles', label: 'Toggle Switches', icon: ToggleLeft },
      { id: 'components-collapse', label: 'Expand / Collapse', icon: ChevronDown },
      { id: 'components-modal', label: 'Modal Dialogs', icon: ModalIcon },
      { id: 'components-info', label: 'Info Popups', icon: InfoIcon },
      { id: 'components-datepicker', label: 'Date & Time Pickers', icon: Calendar },
      { id: 'components-progress', label: 'Progress Bars', icon: BarChart2 },
      { id: 'components-spinners', label: 'Loading Indicators', icon: Loader2 },
    ],
  },
  {
    category: 'Tactical HUD',
    items: [
      { id: 'hud-status', label: 'Status Telemetry', icon: Shield },
      { id: 'hud-terminal', label: 'Mission Terminal', icon: TerminalIcon },
      { id: 'hud-widgets', label: 'Radar & Hotbar', icon: Crosshair },
    ],
  },
];

const scrollToSection = (id) => {
  activeSection.value = id;
  const element = document.getElementById(id);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
};

// Interactive Grid Demo State
const demoCols = ref(4);
const demoGap = ref('md');

// Form & Toggle States
const selectedDate = ref(new Date().toISOString().substr(0, 10));
const selectedTime = ref('14:30');
const textInput = ref('192.168.7.41:8080');
const emailInput = ref('operator@k0451.net');
const progressValue = ref(65);

const proxyShieldState = ref(true);
const ghostModeState = ref(false);
const decryptionSurgeState = ref(true);
const overclockingState = ref(false);

// Modal Dialog States
const isDemoModalOpen = ref(false);
const isConfirmModalOpen = ref(false);
const isDangerModalOpen = ref(false);
const modalActionResult = ref('awaiting modal user action...');

const handleModalConfirm = (modalType) => {
  modalActionResult.value = `CONFIRMED: ${modalType} protocol executed`;
  showToast(`MODAL CONFIRMED: ${modalType}`);
};

const handleModalCancel = (modalType) => {
  modalActionResult.value = `CANCELLED: ${modalType} dismissed`;
  showToast(`MODAL CANCELLED`);
};

// Interactive Operator Status States
const hpValue = ref(76);
const shieldValue = ref(48);
const energyLevel = ref(6);

const updateHp = (delta) => {
  hpValue.value = Math.max(0, Math.min(100, hpValue.value + delta));
};
const updateShield = (delta) => {
  shieldValue.value = Math.max(0, Math.min(100, shieldValue.value + delta));
};

// Action Triggers state & Toast
const lastActionText = ref('awaiting operator input...');
const toastMessage = ref('');
const showToast = (msg) => {
  toastMessage.value = msg;
  setTimeout(() => { toastMessage.value = ''; }, 2200);
};

const handleHack = () => {
  lastActionText.value = 'EXECUTING BREACH PROTOCOL...';
  appendTerminalLog('initiating hack sequence on node 7G...', 'text-[var(--color-primary)]');
  showToast('HACK SEQUENCE INITIATED');
};
const handleAbort = () => {
  lastActionText.value = 'OPERATION ABORTED';
  appendTerminalLog('connection terminated by operator', 'text-[#00c8ff]');
  showToast('UPLINK ABORTED');
};
const handlePurge = () => {
  isDangerModalOpen.value = true;
};

// Terminal Log state
const terminalLogs = ref([
  { id: 1, text: '> uplink established', color: 'text-[var(--color-secondary)]' },
  { id: 2, text: '> bypass firewall [####----] 52%', color: 'text-[var(--color-secondary)]' },
  { id: 3, text: '> locate data shard in SECTOR 7G', color: 'text-[var(--color-primary)]' },
  { id: 4, text: '> avoid security drones', color: 'text-[var(--color-secondary)]' },
  { id: 5, text: '> extract before 04:00', color: 'text-[var(--color-primary)]' },
]);
const commandInput = ref('');

const appendTerminalLog = (text, color = 'text-[var(--color-secondary)]') => {
  terminalLogs.value.push({ id: Date.now(), text: `> ${text}`, color });
};

const handleCommandSubmit = () => {
  const cmd = commandInput.value.trim();
  if (!cmd) return;
  if (cmd.toLowerCase() === 'clear') {
    terminalLogs.value = [{ id: Date.now(), text: '> terminal buffer cleared', color: 'text-[var(--color-secondary)]' }];
  } else if (cmd.toLowerCase() === 'scan') {
    appendTerminalLog('scanning SECTOR 7G... 3 signals detected', 'text-[#00c8ff]');
  } else if (cmd.toLowerCase() === 'status') {
    appendTerminalLog(`HP:${hpValue.value}% | SHIELD:${shieldValue.value}% | ENERGY:${energyLevel.value}/10`, 'text-[var(--color-primary)]');
  } else {
    appendTerminalLog(`exec: ${cmd} [OK]`, 'text-[var(--color-primary)]');
  }
  commandInput.value = '';
};

// Intrusion Countdown timer
const countdownDisplay = ref('00:42');
let traceSeconds = 42;
let timerInterval = null;

onMounted(() => {
  timerInterval = setInterval(() => {
    traceSeconds = traceSeconds > 0 ? traceSeconds - 1 : 42;
    const mins = String(Math.floor(traceSeconds / 60)).padStart(2, '0');
    const secs = String(traceSeconds % 60).padStart(2, '0');
    countdownDisplay.value = `${mins}:${secs}`;
  }, 1000);
});

onUnmounted(() => {
  if (timerInterval) clearInterval(timerInterval);
});

// Hotbar Dock state
const activeSlot = ref(3);
const activeToolName = ref('03 // SHIELD MATRIX');

const hotbarTools = [
  { id: 1, name: '01 // TERMINAL SHELL', svg: '<rect x="3" y="4" width="18" height="16" rx="1"/><polyline points="7 9 10 12 7 15"/><line x1="12" y1="15" x2="17" y2="15"/>' },
  { id: 2, name: '02 // DECRYPT KEY', svg: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>' },
  { id: 3, name: '03 // SHIELD MATRIX', svg: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>' },
  { id: 4, name: '04 // OVERCLOCK SURGE', svg: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>' },
  { id: 5, name: '05 // MALWARE INJECT', svg: '<rect x="8" y="6" width="8" height="12" rx="4"/><path d="M12 6V3M8 10H4M16 10h4M8 14H4M16 14h4M9 18l-2 3M15 18l2 3"/>' },
  { id: 6, name: '06 // OPTIC RECON', badge: true, svg: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>' },
  { id: 7, name: '07 // DATA SHARD', svg: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>' },
  { id: 8, name: '08 // KILL SWITCH', svg: '<circle cx="12" cy="11" r="7"/><path d="M9 18v3h6v-3"/><circle cx="9.5" cy="11" r="1" fill="currentColor"/><circle cx="14.5" cy="11" r="1" fill="currentColor"/>' }
];

const selectTool = (tool) => {
  activeSlot.value = tool.id;
  activeToolName.value = tool.name;
};
</script>

<template>
  <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
    <!-- Page Header & Breadcrumbs -->
    <div class="space-y-4 mb-6 border-b border-[var(--color-muted)] pb-6">
      <Breadcrumb :items="breadcrumbItems" />
      <div class="space-y-1">
        <h1 class="text-2xl sm:text-4xl tracking-[0.16em] uppercase font-bold text-glow text-[var(--color-primary)]">
          TACTICAL UI COMPONENTS & HUD DOCK
        </h1>
        <p class="font-code text-xs sm:text-sm text-[var(--color-secondary)]">
          Comprehensive showcase of layout grids, typography, chamfered cards, form controls, expandable components, modals, date & time pickers, and telemetry widgets.
        </p>
      </div>
    </div>

    <!-- Main Sidebar + Content Layout -->
    <div class="flex flex-col lg:flex-row gap-8 items-start relative">
      <!-- Sidebar Navigation -->
      <aside class="w-full lg:w-64 shrink-0 lg:sticky lg:top-20 hud-panel chamfer-md p-4 corner-ticks">
        <nav class="space-y-6 font-code">
          <div v-for="section in navSections" :key="section.category" class="space-y-2">
            <h3 class="text-xs uppercase tracking-wider text-[var(--color-subtle)] px-2 font-bold">
              // {{ section.category }}
            </h3>
            <ul class="space-y-1">
              <li v-for="item in section.items" :key="item.id">
                <button
                  type="button"
                  :class="[
                    'w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium transition-colors cursor-pointer text-left chamfer-sm',
                    activeSection === item.id
                      ? 'bg-[var(--color-primary-dim)] text-[var(--color-primary)] border border-[var(--color-primary)] font-bold text-glow'
                      : 'text-[var(--color-secondary)] hover:bg-[var(--color-primary-dim)] hover:text-[var(--color-primary)] border border-transparent',
                  ]"
                  @click="scrollToSection(item.id)"
                >
                  <component :is="item.icon" class="w-4 h-4 shrink-0" />
                  <span>{{ item.label }}</span>
                </button>
              </li>
            </ul>
          </div>
        </nav>
      </aside>

      <!-- Main Showcase Container -->
      <div class="flex-1 w-full space-y-12">

        <!-- ================================================================
             LAYOUT SECTION
             ================================================================ -->
        <div class="space-y-8">
          <div class="pb-2 border-b border-[var(--color-muted)]">
            <h2 class="text-lg sm:text-xl font-bold tracking-[0.18em] uppercase text-[var(--color-primary)] text-glow">
              [01] LAYOUT SYSTEM
            </h2>
          </div>

          <!-- 1. Grid Component -->
          <section id="layout-grid" class="scroll-mt-28 space-y-6">
            <Card title="COMPREHENSIVE RESPONSIVE GRID SYSTEM" subtitle="Grid.vue" :bright="true">
              <p class="mb-4 text-xs font-code text-[var(--color-secondary)]">
                Interactive demonstration of grid columns (1, 2, 3, 4, 6, 12) and gap spacing options.
              </p>

              <!-- Interactive Controls for Grid Demo -->
              <div class="mb-6 p-4 border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-4 font-code text-xs">
                  <div class="flex items-center gap-2">
                    <span class="text-[var(--color-subtle)]">COLUMNS:</span>
                    <button
                      v-for="c in [1, 2, 3, 4, 6, 12]"
                      :key="c"
                      type="button"
                      :class="[
                        'px-2.5 py-1 border transition-colors cursor-pointer chamfer-sm',
                        demoCols === c ? 'border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary-dim)] font-bold' : 'border-[var(--color-muted)] text-[var(--color-subtle)]',
                      ]"
                      @click="demoCols = c"
                    >
                      {{ c }} COL
                    </button>
                  </div>

                  <div class="flex items-center gap-2">
                    <span class="text-[var(--color-subtle)]">GAP:</span>
                    <button
                      v-for="g in ['none', 'sm', 'md', 'lg', 'xl']"
                      :key="g"
                      type="button"
                      :class="[
                        'px-2.5 py-1 border transition-colors cursor-pointer chamfer-sm uppercase',
                        demoGap === g ? 'border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary-dim)] font-bold' : 'border-[var(--color-muted)] text-[var(--color-subtle)]',
                      ]"
                      @click="demoGap = g"
                    >
                      {{ g }}
                    </button>
                  </div>
                </div>
              </div>

              <!-- Interactive Grid Preview -->
              <Grid :cols="demoCols" :gap="demoGap">
                <div
                  v-for="n in Number(demoCols)"
                  :key="n"
                  class="p-3 sm:p-4 bg-[var(--color-bg-void)] text-center font-code text-xs text-[var(--color-primary)] border border-[var(--color-muted)] chamfer-sm shadow-xs"
                >
                  SLOT {{ String(n).padStart(2, '0') }}
                </div>
              </Grid>

              <!-- Nested & Multi-Breakpoint Grid Samples -->
              <div class="mt-8 pt-6 border-t border-[var(--color-muted)] space-y-4">
                <div class="text-xs font-code tracking-[0.16em] text-[var(--color-subtle)] uppercase">
                  SAMPLE PRESETS: 12-COLUMN DASHBOARD & 4-COLUMN CARDS
                </div>

                <!-- 12 Column Grid -->
                <Grid cols="12" gap="sm">
                  <div class="col-span-12 md:col-span-8 p-3 bg-[var(--color-bg-void)] text-center font-code text-xs text-[var(--color-primary)] border border-[var(--color-muted)] chamfer-sm">
                    MAIN VIEW (COL-SPAN 8)
                  </div>
                  <div class="col-span-12 md:col-span-4 p-3 bg-[var(--color-bg-void)] text-center font-code text-xs text-[var(--color-secondary)] border border-[var(--color-muted)] chamfer-sm">
                    SIDEBAR (COL-SPAN 4)
                  </div>
                </Grid>
              </div>
            </Card>
          </section>

          <!-- 2. Cards Component -->
          <section id="layout-cards" class="scroll-mt-28">
            <Card title="CARD CONTAINER & HUD PANELS" subtitle="Card.vue" :bright="true">
              <template #media>
                <div class="flex justify-end mb-1">
                  <Info title="CARD CONTAINER INFO" text="HUD panels feature chamfered clip-path geometry, optional bright borders, and corner tick accents." />
                </div>
              </template>
              <p class="mb-4 text-xs font-code text-[var(--color-secondary)]">
                Versatile chamfered HUD containers with corner accents, header slots, and action footers.
              </p>

              <Grid cols="2" gap="md">
                <Card title="BASIC HUD PANEL" subtitle="Standard styling">
                  Clean clip-path border, inset scanline glow, and responsive surface.
                </Card>

                <Card title="PANEL WITH ACTION" subtitle="Footer slot example" :bright="true">
                  Telemetry panel with interactive cyber button in footer.
                  <template #footer>
                    <Button variant="primary" size="sm" class="w-full justify-center">
                      EXECUTE ACTION
                    </Button>
                  </template>
                </Card>
              </Grid>
            </Card>
          </section>

          <!-- 3. Breadcrumbs -->
          <section id="layout-breadcrumbs" class="scroll-mt-28">
            <Card title="BREADCRUMB NAVIGATION" subtitle="Breadcrumb.vue" :bright="true">
              <p class="mb-4 text-xs font-code text-[var(--color-secondary)]">
                Tactical monospace breadcrumb trail with glowing active markers.
              </p>
              <Breadcrumb
                :items="[
                  { label: 'Home', to: '/' },
                  { label: 'Components', to: '/components' },
                  { label: 'Layout' }
                ]"
              />
            </Card>
          </section>

          <!-- 4. Typography Showcase Section -->
          <section id="layout-typography" class="scroll-mt-28">
            <Card title="TYPOGRAPHY SYSTEM & SPECIMENS" subtitle="Font Sets & Heading Hierarchy" :bright="true">
              <p class="mb-4 text-xs font-code text-[var(--color-secondary)]">
                Self-hosted font sets (Tactical Mono, Retro CRT 8-Bit, Mecha Sci-Fi) supporting display headers, telemetry, and body text hierarchy.
              </p>

              <!-- Font Set Switcher Controls -->
              <div class="mb-6 p-4 border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm flex flex-wrap items-center justify-between gap-4 font-code text-xs">
                <div class="flex items-center gap-2">
                  <span class="text-[var(--color-subtle)]">ACTIVE TYPOGRAPHY SET:</span>
                  <button
                    v-for="ty in TYPO_THEMES"
                    :key="ty.id"
                    type="button"
                    :class="[
                      'px-3 py-1 border transition-colors cursor-pointer chamfer-sm uppercase',
                      typoTheme === ty.id ? 'border-[var(--color-primary)] text-[var(--color-primary)] bg-[var(--color-primary-dim)] font-bold' : 'border-[var(--color-muted)] text-[var(--color-subtle)]',
                    ]"
                    @click="setTypoTheme(ty.id)"
                  >
                    {{ ty.label }}
                  </button>
                </div>
                <span class="text-[var(--color-primary)] font-bold uppercase">&gt; {{ typoTheme }}</span>
              </div>

              <!-- Typography Specimens Grid -->
              <div class="hud-panel chamfer-md p-6 space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline border-b border-[var(--color-muted)]/60 pb-4">
                  <span class="md:col-span-3 text-xs tracking-[0.16em] text-[var(--color-subtle)] uppercase">H1 // DISPLAY HEADER</span>
                  <div class="md:col-span-9 text-2xl sm:text-3xl tracking-[0.14em] text-glow uppercase font-bold text-[var(--color-primary)] font-display">
                    OPERATOR // K-0451 — SECTOR 7G
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline border-b border-[var(--color-muted)]/60 pb-4">
                  <span class="md:col-span-3 text-xs tracking-[0.16em] text-[var(--color-subtle)] uppercase">H2 // ALERT HEADER</span>
                  <div class="md:col-span-9 text-xl tracking-[0.16em] text-[#ff4d5a] text-glow-red uppercase font-bold font-display">
                    INTRUSION DETECTED // TRACE IN PROGRESS
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline border-b border-[var(--color-muted)]/60 pb-4">
                  <span class="md:col-span-3 text-xs tracking-[0.16em] text-[var(--color-subtle)] uppercase">BODY // PARAGRAPH</span>
                  <div class="md:col-span-9 font-code text-sm text-[var(--color-body)] leading-relaxed">
                    The vault door runs on old firmware. Plug in and I'll walk you through it.
                  </div>
                </div>

                <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline">
                  <span class="md:col-span-3 text-xs tracking-[0.16em] text-[var(--color-subtle)] uppercase">TELEMETRY // ASCII CODE</span>
                  <div class="md:col-span-9 font-code text-sm tracking-wider text-[var(--color-primary)]">
                    &gt; bypass firewall <span class="text-[var(--color-tertiary)]">[####----]</span> 52%
                  </div>
                </div>
              </div>
            </Card>
          </section>
        </div>

        <!-- ================================================================
             COMPONENTS SECTION
             ================================================================ -->
        <div class="space-y-8 pt-6">
          <div class="pb-2 border-b border-[var(--color-muted)]">
            <h2 class="text-lg sm:text-xl font-bold tracking-[0.18em] uppercase text-[var(--color-primary)] text-glow">
              [02] INTERACTIVE COMPONENTS
            </h2>
          </div>

          <!-- 4. Buttons -->
          <section id="components-buttons" class="scroll-mt-28">
            <Card title="CYBER BUTTON VARIANTS & SIZES" subtitle="Button.vue" :bright="true">
              <div class="space-y-6">
                <div class="hud-panel chamfer-md p-5 space-y-4">
                  <div class="text-xs tracking-[0.18em] text-[var(--color-subtle)] uppercase">TACTICAL ACTION TRIGGERS</div>
                  <div class="flex flex-wrap items-center gap-4">
                    <Button variant="primary" @click="handleHack">
                      HACK
                    </Button>
                    <Button variant="secondary" @click="handleAbort">
                      ABORT
                    </Button>
                    <Button variant="danger" @click="handlePurge">
                      PURGE
                    </Button>
                    <Button variant="outline">
                      OUTLINE
                    </Button>
                    <Button variant="ghost">
                      GHOST
                    </Button>
                  </div>
                  <div class="pt-2 border-t border-[var(--color-muted)]/60 text-xs font-code text-[var(--color-secondary)]">
                    &gt; LAST ACTION: <span class="text-[var(--color-primary)] text-glow font-bold">{{ lastActionText }}</span>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-3">
                  <Button variant="primary" size="sm">SMALL BTN</Button>
                  <Button variant="primary" size="md">MEDIUM BTN</Button>
                  <Button variant="primary" size="lg">LARGE BTN</Button>
                  <Button variant="primary" size="sm" disabled>DISABLED</Button>
                </div>
              </div>
            </Card>
          </section>

          <!-- 5. Form Inputs -->
          <section id="components-inputs" class="scroll-mt-28">
            <Card title="FORM CONTROLS & TERMINAL INPUTS" subtitle="Input.vue" :bright="true">
              <Grid cols="2" gap="md">
                <Input
                  v-model="textInput"
                  label="TARGET IP / NODE"
                  placeholder="e.g. 192.168.7.41:8080"
                  hint="Active target IP address"
                />
                <Input
                  v-model="emailInput"
                  type="email"
                  label="OPERATOR EMAIL"
                  placeholder="operator@k0451.net"
                  hint="Encrypted comms address"
                />
              </Grid>
            </Card>
          </section>

          <!-- 6. Toggle Components -->
          <section id="components-toggles" class="scroll-mt-28">
            <Card title="CYBER TOGGLE SWITCHES" subtitle="Toggle.vue" :bright="true">
              <p class="mb-4 text-xs font-code text-[var(--color-secondary)]">
                Reusable toggle component featuring smooth sliding animations, glowing states, and v-model bindings.
              </p>

              <div class="hud-panel chamfer-md p-5 space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div class="space-y-4">
                    <div class="text-xs font-code text-[var(--color-subtle)] uppercase">// SWITCH VARIANT</div>
                    <Toggle
                      v-model="proxyShieldState"
                      label="PROXY SHIELD"
                      variant="switch"
                    />
                    <Toggle
                      v-model="decryptionSurgeState"
                      label="DECRYPTION SURGE"
                      variant="switch"
                    />
                  </div>

                  <div class="space-y-4">
                    <div class="text-xs font-code text-[var(--color-subtle)] uppercase">// CHECKBOX VARIANT</div>
                    <Toggle
                      v-model="ghostModeState"
                      label="GHOST_MODE"
                      variant="checkbox"
                    />
                    <Toggle
                      v-model="overclockingState"
                      label="OVERCLOCKING"
                      variant="checkbox"
                    />
                  </div>
                </div>

                <div class="pt-4 border-t border-[var(--color-muted)] font-code text-xs text-[var(--color-secondary)] flex flex-wrap gap-4">
                  <span>PROXY: <strong class="text-[var(--color-primary)]">{{ proxyShieldState ? 'ACTIVE' : 'OFF' }}</strong></span>
                  <span>GHOST: <strong class="text-[var(--color-primary)]">{{ ghostModeState ? 'ACTIVE' : 'OFF' }}</strong></span>
                  <span>DECRYPT: <strong class="text-[var(--color-primary)]">{{ decryptionSurgeState ? 'ACTIVE' : 'OFF' }}</strong></span>
                </div>
              </div>
            </Card>
          </section>

          <!-- 7. Expand / Collapse Component Section -->
          <section id="components-collapse" class="scroll-mt-28">
            <Card title="EXPAND / COLLAPSE COMPONENT" subtitle="Collapse.vue" :bright="true">
              <p class="mb-4 text-xs font-code text-[var(--color-secondary)]">
                Interactive expandable panels with smooth height transitions and rotating glowing indicators.
              </p>

              <div class="space-y-4">
                <Collapse
                  title="TACTICAL BRIEFING: SECTOR 7G"
                  subtitle="Primary objective telemetry"
                  :bright="true"
                  :default-open="true"
                >
                  <p>
                    Bypass primary firewall servers before security counter-traces reach 100%. Ensure Ghost Mode is active to prevent optical drone detection during data shard retrieval.
                  </p>
                </Collapse>

                <Collapse
                  title="ENCRYPTION ALGORITHM SPECS"
                  subtitle="AES-256 / SHA-512 Details"
                  :default-open="false"
                >
                  <p>
                    Vault security hardware utilizes legacy firmware revisions. Direct physical tap required to initialize decryption payload sequences.
                  </p>
                </Collapse>
              </div>
            </Card>
          </section>

          <!-- 8. Modal Dialog Component Section -->
          <section id="components-modal" class="scroll-mt-28">
            <Card title="MODAL DIALOGS WITH CONFIRM / CANCEL LOGIC" subtitle="Modal.vue" :bright="true">
              <p class="mb-4 text-xs font-code text-[var(--color-secondary)]">
                Tactical modal dialogs featuring backdrop blur, ESC key closing, custom header/body slots, and confirm/cancel action callbacks.
              </p>

              <div class="hud-panel chamfer-md p-5 space-y-4">
                <div class="flex flex-wrap items-center gap-3">
                  <Button variant="primary" size="sm" @click="isDemoModalOpen = true">
                    OPEN STANDARD MODAL
                  </Button>

                  <Button variant="secondary" size="sm" @click="isConfirmModalOpen = true">
                    OPEN CONFIRM DIALOG
                  </Button>

                  <Button variant="danger" size="sm" @click="isDangerModalOpen = true">
                    OPEN DANGER PURGE MODAL
                  </Button>
                </div>

                <div class="pt-2 border-t border-[var(--color-muted)] font-code text-xs text-[var(--color-secondary)]">
                  &gt; MODAL ACTION RESULT: <span class="text-[var(--color-primary)] text-glow font-bold">{{ modalActionResult }}</span>
                </div>
              </div>

              <!-- Standard Demo Modal -->
              <Modal
                v-model="isDemoModalOpen"
                title="SYSTEM DIAGNOSTIC OVERRIDE"
                subtitle="Sector 7G Node Authorization"
                confirm-text="EXECUTE OVERRIDE"
                cancel-text="ABORT"
                @confirm="handleModalConfirm('SYSTEM DIAGNOSTIC')"
                @cancel="handleModalCancel('SYSTEM DIAGNOSTIC')"
              >
                <p>
                  You are initializing an automated diagnostic sweep on Node 7G. Proceeding will analyze all firewall sub-nodes and reset active proxy routes.
                </p>
              </Modal>

              <!-- Confirm Dialog Modal -->
              <Modal
                v-model="isConfirmModalOpen"
                title="CONFIRM DATA EXTRACTION"
                subtitle="Clearance Level 4 Required"
                confirm-text="INITIATE EXTRACT"
                cancel-text="CANCEL"
                confirm-variant="primary"
                @confirm="handleModalConfirm('DATA EXTRACTION')"
                @cancel="handleModalCancel('DATA EXTRACTION')"
              >
                <p>
                  Confirm extraction of data shard payload #0451? Ensure Ghost Mode is active before confirming uplink.
                </p>
              </Modal>

              <!-- Danger Purge Modal -->
              <Modal
                v-model="isDangerModalOpen"
                title="WARNING: EMERGENCY MEMORY PURGE"
                subtitle="Irreversible security action"
                confirm-text="PURGE MEMORY LOGS"
                cancel-text="CANCEL"
                confirm-variant="danger"
                @confirm="handleModalConfirm('EMERGENCY PURGE')"
                @cancel="handleModalCancel('EMERGENCY PURGE')"
              >
                <div class="space-y-2 text-[#ff8a93]">
                  <p class="font-bold text-[#ff4d5a]">
                    CRITICAL WARNING: This action will permanently erase all terminal history and active trace logs!
                  </p>
                  <p class="text-xs">
                    Do you wish to authorize emergency purge protocol?
                  </p>
                </div>
              </Modal>
            </Card>
          </section>

          <!-- 9. Info Popup Component Section -->
          <section id="components-info" class="scroll-mt-28">
            <Card title="INFO POPUP WIDGET" subtitle="Info.vue" :bright="true">
              <p class="mb-4 text-xs font-code text-[var(--color-secondary)]">
                Compact info icon that can be placed on top right or anywhere near UI elements to provide interactive text explanation popups.
              </p>

              <div class="hud-panel chamfer-md p-5 space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                  <div class="p-4 border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm space-y-2 relative">
                    <div class="flex items-center justify-between">
                      <span class="font-code text-xs font-bold text-[var(--color-primary)]">PROXY SHIELD STATUS</span>
                      <Info
                        title="PROXY SHIELD ADVISORY"
                        text="Proxy shield routes all outbound telemetry traffic through encrypted relays, concealing origin IP addresses."
                      />
                    </div>
                    <p class="text-xs font-code text-[var(--color-subtle)]">
                      Tap info icon to view operational notes.
                    </p>
                  </div>

                  <div class="p-4 border border-[var(--color-muted)] bg-[var(--color-bg-void)] chamfer-sm space-y-2 relative">
                    <div class="flex items-center justify-between">
                      <span class="font-code text-xs font-bold text-[var(--color-primary)]">DECRYPTION ENGINE</span>
                      <Info
                        title="DECRYPTION HARDWARE"
                        text="Uses hardware-accelerated AES-256 decryption matrices for real-time payload extraction."
                      />
                    </div>
                    <p class="text-xs font-code text-[var(--color-subtle)]">
                      Hover or tap info icon for hardware specs.
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          </section>

          <!-- 10. Date & Time Pickers -->
          <section id="components-datepicker" class="scroll-mt-28">
            <Card title="DATE & TIME PICKERS" subtitle="DatePicker.vue & TimePicker.vue" :bright="true">
              <Grid cols="2" gap="md">
                <DatePicker
                  v-model="selectedDate"
                  label="SELECT TIMESTAMP (DATE)"
                />
                <TimePicker
                  v-model="selectedTime"
                  label="SELECT TIME (HH:MM)"
                />
              </Grid>
              <div class="mt-4 pt-3 border-t border-[var(--color-muted)] font-code text-xs text-[var(--color-secondary)] flex flex-wrap gap-6">
                <span>DATE: <strong class="text-[var(--color-primary)] text-glow">{{ selectedDate || 'NONE' }}</strong></span>
                <span>TIME: <strong class="text-[var(--color-primary)] text-glow">{{ selectedTime || 'NONE' }}</strong></span>
              </div>
            </Card>
          </section>

          <!-- 11. Progress Bar -->
          <section id="components-progress" class="scroll-mt-28">
            <Card title="PROGRESS BARS" subtitle="Progress.vue" :bright="true">
              <div class="space-y-6 max-w-md">
                <Progress :value="progressValue" label="FIREWALL BREACH" color="neon" />
                <Progress :value="hpValue" label="SYSTEM INTEGRITY (HP)" color="red" />
                <Progress :value="shieldValue" label="DEFENSE MATRIX (SHIELD)" color="cyan" />

                <div class="flex items-center gap-2 pt-2">
                  <Button variant="outline" size="sm" @click="progressValue = Math.max(0, progressValue - 15)">
                    - 15%
                  </Button>
                  <Button variant="outline" size="sm" @click="progressValue = Math.min(100, progressValue + 15)">
                    + 15%
                  </Button>
                </div>
              </div>
            </Card>
          </section>

          <!-- 12. Loading Indicators -->
          <section id="components-spinners" class="scroll-mt-28">
            <Card title="LOADING INDICATORS" subtitle="Spinner.vue" :bright="true">
              <p class="mb-4 text-xs font-code text-[var(--color-secondary)]">
                Spinning reticle indicators with smooth fading telemetry labels (no sudden step flashes).
              </p>
              <div class="flex items-center gap-8">
                <Spinner size="sm" />
                <Spinner size="md" label="SCANNING SECTOR 7G..." />
                <Spinner size="lg" />
              </div>
            </Card>
          </section>
        </div>

        <!-- ================================================================
             TACTICAL HUD WIDGETS SECTION
             ================================================================ -->
        <div class="space-y-8 pt-6">
          <div class="pb-2 border-b border-[var(--color-muted)]">
            <h2 class="text-lg sm:text-xl font-bold tracking-[0.18em] uppercase text-[var(--color-primary)] text-glow">
              [03] OPERATOR STATUS & HUD DOCK
            </h2>
          </div>

          <!-- STATUS TELEMETRY -->
          <section id="hud-status" class="scroll-mt-28">
            <div class="hud-panel-bright chamfer-md p-6 sm:p-8 corner-ticks">
              <div class="flex flex-col lg:flex-row gap-8 items-start lg:items-center">
                <!-- Chamfered Avatar Frame -->
                <div class="relative shrink-0">
                  <div class="w-32 h-32 sm:w-36 sm:h-36 chamfer-md border-2 border-[var(--color-primary)] bg-[var(--color-bg-panel)] flex items-center justify-center relative shadow-[0_0_20px_var(--color-primary-dim)]">
                    <svg class="w-20 h-20 text-[var(--color-primary)] drop-shadow-[0_0_10px_var(--color-primary-glow)]" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round">
                      <circle cx="32" cy="22" r="9.5"></circle>
                      <path d="M16 50c1.5-9.5 8-14 16-14s14.5 4.5 16 14"></path>
                    </svg>
                  </div>
                  <div class="absolute -bottom-2 right-0 px-2 py-0.5 bg-[var(--color-primary)] text-[var(--color-bg-void)] text-[10px] tracking-[0.18em] font-bold chamfer-sm">
                    ONLINE
                  </div>
                </div>

                <!-- Operator Stats & Interactive Sliders -->
                <div class="flex-1 w-full space-y-5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="text-xl sm:text-2xl tracking-[0.16em] text-glow font-bold uppercase text-[var(--color-primary)]">
                      OPERATOR // K-0451
                    </div>
                    <div class="text-xs font-code text-[var(--color-secondary)]">
                      CLEARANCE: <span class="text-[var(--color-primary)]">LVL-04</span>
                    </div>
                  </div>

                  <!-- HP SLIDER CONTROL -->
                  <div class="space-y-2">
                    <div class="flex items-center justify-between text-xs tracking-[0.16em]">
                      <span class="text-[var(--color-primary)]">HP</span>
                      <span class="font-code text-[#ff4d5a] text-glow-red font-bold">{{ hpValue }}%</span>
                    </div>
                    <div class="w-full h-7 p-1 border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-sm relative overflow-hidden">
                      <div
                        class="h-full bar-stripe-overlay transition-all duration-200"
                        :style="{ width: `${hpValue}%`, background: 'linear-gradient(90deg, #b81d2c 0%, #ff4d5a 100%)', boxShadow: '0 0 12px rgba(255,77,90,0.55)' }"
                      ></div>
                    </div>
                    <div class="flex items-center gap-3">
                      <button type="button" class="px-2 py-0.5 text-xs border border-[var(--color-muted)] hover:border-[#ff4d5a] hover:text-[#ff4d5a] transition cursor-pointer font-code" @click="updateHp(-10)">-10</button>
                      <input type="range" min="0" max="100" v-model.number="hpValue" class="cyber-slider red flex-1" />
                      <button type="button" class="px-2 py-0.5 text-xs border border-[var(--color-muted)] hover:border-[var(--color-primary)] transition cursor-pointer font-code" @click="updateHp(10)">+10</button>
                    </div>
                  </div>

                  <!-- SHIELD SLIDER CONTROL -->
                  <div class="space-y-2">
                    <div class="flex items-center justify-between text-xs tracking-[0.16em]">
                      <span class="text-[var(--color-primary)]">SHIELD</span>
                      <span class="font-code text-[#00c8ff] text-glow-cyan font-bold">{{ shieldValue }}%</span>
                    </div>
                    <div class="w-full h-7 p-1 border border-[var(--color-primary)] bg-[var(--color-bg-void)] chamfer-sm relative overflow-hidden">
                      <div
                        class="h-full bar-stripe-overlay transition-all duration-200"
                        :style="{ width: `${shieldValue}%`, background: 'linear-gradient(90deg, #0077a8 0%, #00c8ff 100%)', boxShadow: '0 0 12px rgba(0,200,255,0.55)' }"
                      ></div>
                    </div>
                    <div class="flex items-center gap-3">
                      <button type="button" class="px-2 py-0.5 text-xs border border-[var(--color-muted)] hover:border-[#00c8ff] hover:text-[#00c8ff] transition cursor-pointer font-code" @click="updateShield(-10)">-10</button>
                      <input type="range" min="0" max="100" v-model.number="shieldValue" class="cyber-slider cyan flex-1" />
                      <button type="button" class="px-2 py-0.5 text-xs border border-[var(--color-muted)] hover:border-[var(--color-primary)] transition cursor-pointer font-code" @click="updateShield(10)">+10</button>
                    </div>
                  </div>

                  <!-- Diagonal Segmented Energy Bar -->
                  <div class="pt-1 flex flex-wrap items-center justify-between gap-4">
                    <div class="flex items-center gap-2 flex-wrap">
                      <button
                        v-for="i in 10"
                        :key="i"
                        type="button"
                        :class="['energy-segment', i <= energyLevel ? 'active' : '']"
                        :title="`Set energy to ${i}/10`"
                        @click="energyLevel = i"
                      ></button>
                    </div>
                    <span class="text-xs font-code tracking-[0.14em] text-[var(--color-secondary)]">
                      ENERGY: <span class="text-[var(--color-primary)] font-bold">{{ energyLevel }}/10</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <!-- MISSION TERMINAL & COMMS -->
          <section id="hud-terminal" class="scroll-mt-28">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <!-- MISSION.LOG Terminal Window -->
              <div class="lg:col-span-7 hud-panel-bright chamfer-md overflow-hidden">
                <div class="flex items-center justify-between px-4 py-2 border-b border-[var(--color-primary)] bg-[var(--color-primary-dim)]">
                  <div class="flex items-center gap-2 text-xs sm:text-sm tracking-[0.16em] font-bold text-[var(--color-primary)]">
                    <span class="inline-block w-2.5 h-2.5 bg-[var(--color-primary)]"></span>
                    MISSION.LOG
                  </div>
                  <div class="flex items-center gap-1.5">
                    <span class="w-3.5 h-3.5 border border-[var(--color-primary)] inline-block"></span>
                    <span class="w-3.5 h-3.5 border border-[var(--color-primary)] inline-block"></span>
                  </div>
                </div>

                <div class="p-5 font-code text-xs sm:text-sm space-y-2.5 min-h-[210px] max-h-[260px] overflow-y-auto">
                  <div v-for="log in terminalLogs" :key="log.id" :class="log.color">
                    {{ log.text }}
                  </div>
                </div>

                <form class="flex items-center border-t border-[var(--color-muted)] bg-[var(--color-bg-void)]" @submit.prevent="handleCommandSubmit">
                  <span class="px-3 text-[var(--color-primary)] font-code text-sm">&gt;</span>
                  <input
                    v-model="commandInput"
                    type="text"
                    placeholder="type command (e.g., scan, status, clear)..."
                    class="flex-1 py-2.5 pr-3 bg-transparent outline-none font-code text-xs sm:text-sm text-[var(--color-primary)] placeholder:text-[var(--color-subtle)]"
                  />
                  <button type="submit" class="px-4 py-2.5 text-xs tracking-[0.16em] bg-[var(--color-primary-dim)] border-l border-[var(--color-muted)] hover:bg-[var(--color-primary)] hover:text-[var(--color-bg-void)] transition cursor-pointer font-code text-[var(--color-primary)]">
                    EXEC
                  </button>
                </form>
              </div>

              <!-- Intrusion Alert Banner + Interactive GHOST Dialogue Box -->
              <div class="lg:col-span-5 space-y-6">
                <div class="hud-panel-red chamfer-md p-5 flex items-center gap-4 alert-pulse">
                  <AlertTriangle class="w-12 h-12 shrink-0 text-[#ff4d5a] drop-shadow-[0_0_8px_rgba(255,77,90,0.6)]" />
                  <div class="min-w-0">
                    <div class="text-lg sm:text-xl tracking-[0.16em] text-[#ff4d5a] text-glow-red font-bold">
                      INTRUSION DETECTED
                    </div>
                    <div class="font-code text-xs sm:text-sm text-[#ff8a93] mt-1 flex items-center gap-2">
                      <span>trace in progress...</span>
                      <span class="text-[#ff4d5a] font-bold">{{ countdownDisplay }}</span>
                    </div>
                  </div>
                </div>

                <!-- EXPANDABLE GHOST DIALOGUE BOX -->
                <Collapse
                  title="GHOST // COMMS TRANSMISSION"
                  subtitle="Encrypted audio stream"
                  :bright="true"
                  :default-open="true"
                >
                  <p class="font-code text-xs sm:text-sm text-[var(--color-body)] leading-relaxed">
                    The vault door runs on old firmware.<br />
                    Plug in and I'll walk you through it.
                  </p>
                </Collapse>
              </div>
            </div>
          </section>

          <!-- RADAR, RETICLE & HOTBAR DOCK -->
          <section id="hud-widgets" class="scroll-mt-28 space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <!-- Radar Minimap -->
              <div class="hud-panel chamfer-md p-6 flex flex-col items-center justify-center gap-4">
                <div class="relative w-52 h-52 flex items-center justify-center">
                  <svg viewBox="0 0 200 200" class="w-full h-full">
                    <circle cx="100" cy="100" r="90" fill="rgba(2,14,10,0.8)" stroke="var(--color-primary)" stroke-width="2" />
                    <circle cx="100" cy="100" r="60" fill="none" stroke="var(--color-muted)" stroke-width="1" stroke-dasharray="4 4" />
                    <circle cx="100" cy="100" r="30" fill="none" stroke="var(--color-muted)" stroke-width="1" />
                    <line x1="10" y1="100" x2="190" y2="100" stroke="var(--color-muted)" stroke-width="1" />
                    <line x1="100" y1="10" x2="100" y2="190" stroke="var(--color-muted)" stroke-width="1" />
                    <line x1="100" y1="10" x2="100" y2="20" stroke="var(--color-primary)" stroke-width="2" />
                    <line x1="100" y1="180" x2="100" y2="190" stroke="var(--color-primary)" stroke-width="2" />
                    <line x1="10" y1="100" x2="20" y2="100" stroke="var(--color-primary)" stroke-width="2" />
                    <line x1="180" y1="100" x2="190" y2="100" stroke="var(--color-primary)" stroke-width="2" />
                    <polygon points="94,4 106,4 100,15" fill="var(--color-primary)" />

                    <g class="radar-sweep">
                      <path d="M100,100 L100,10 A90,90 0 0,1 163.6,36.4 Z" fill="url(#sweepGradComp)" />
                      <line x1="100" y1="100" x2="100" y2="10" stroke="var(--color-primary)" stroke-width="1.5" opacity="0.85" />
                    </g>

                    <defs>
                      <radialGradient id="sweepGradComp" cx="0%" cy="100%" r="100%">
                        <stop offset="0%" stop-color="var(--color-primary)" stop-opacity="0.32" />
                        <stop offset="100%" stop-color="var(--color-primary)" stop-opacity="0" />
                      </radialGradient>
                    </defs>

                    <rect x="97" y="97" width="6" height="6" fill="#ff4d5a" />
                    <rect x="74" y="138" width="6" height="6" fill="var(--color-primary)" />
                    <rect x="132" y="156" width="6" height="6" fill="var(--color-primary)" />
                  </svg>
                </div>
                <div class="text-sm tracking-[0.22em] text-[var(--color-primary)] text-glow font-bold">SECTOR 7G</div>
              </div>

              <!-- Reticle / Lock Component -->
              <div class="hud-panel chamfer-md p-6 flex flex-col items-center justify-center gap-4">
                <div class="w-52 h-52 flex items-center justify-center">
                  <svg viewBox="0 0 120 120" class="w-36 h-36 text-[var(--color-primary)] drop-shadow-[0_0_8px_var(--color-primary-glow)]" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round">
                    <path d="M46 22 A40 40 0 0 0 22 46" />
                    <path d="M74 22 A40 40 0 0 1 98 46" />
                    <path d="M22 74 A40 40 0 0 0 46 98" />
                    <path d="M98 74 A40 40 0 0 1 74 98" />
                    <line x1="60" y1="28" x2="60" y2="42" />
                    <line x1="60" y1="78" x2="60" y2="92" />
                    <line x1="28" y1="60" x2="42" y2="60" />
                    <line x1="78" y1="60" x2="92" y2="60" />
                    <circle cx="60" cy="60" r="2.2" fill="currentColor" stroke="none" />
                  </svg>
                </div>
                <div class="text-sm tracking-[0.22em] text-[var(--color-secondary)]">TACTICAL RETICLE // LOCK</div>
              </div>
            </div>

            <!-- 8-Slot Interactive Hotbar Dock -->
            <div class="hud-panel chamfer-md p-6 flex flex-col items-center gap-5">
              <div class="text-xs tracking-[0.2em] text-[var(--color-secondary)]">
                ACTIVE TOOL: <span class="text-[var(--color-primary)] text-glow font-bold">{{ activeToolName }}</span>
              </div>

              <div class="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
                <button
                  v-for="tool in hotbarTools"
                  :key="tool.id"
                  type="button"
                  :class="['hotbar-slot', tool.id === activeSlot ? 'active' : '']"
                  :aria-label="tool.name"
                  @click="selectTool(tool)"
                >
                  <span class="absolute top-1 left-1.5 text-[10px] font-code opacity-60">{{ tool.id }}</span>
                  <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" v-html="tool.svg"></svg>
                  <span v-if="tool.badge" class="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 bg-[#ff4d5a] shadow-[0_0_8px_#ff4d5a]" style="clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);"></span>
                  <svg class="hotbar-bracket" viewBox="0 0 68 68" fill="none" stroke="var(--color-primary)" stroke-width="2.5">
                    <path d="M2 16 V2 H16" />
                    <path d="M52 2 H66 V16" />
                    <path d="M66 52 V66 H52" />
                    <path d="M16 66 H2 V52" />
                  </svg>
                </button>
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>

    <!-- Toast Notification -->
    <Teleport to="body">
      <div
        v-if="toastMessage"
        class="fixed bottom-6 right-6 z-[1000] hud-panel-bright chamfer-sm px-4 py-2.5 text-xs font-code tracking-[0.16em] text-[var(--color-primary)] flex items-center gap-2 shadow-[0_0_14px_var(--color-primary-glow)]"
      >
        <span class="w-2 h-2 bg-[var(--color-primary)]"></span>
        <span>{{ toastMessage }}</span>
      </div>
    </Teleport>
  </main>
</template>

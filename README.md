# Red TTY — Offensive Security Playground in the Browser

> An interactive, browser-based attack-surface exploration game running real x86 WebAssembly Linux instances, in-browser virtual Ethernet packet routing, interactive xterm.js PTY terminals, and real-time guided solvers.

---

## Overview

**Red TTY** is an educational offensive cybersecurity platform designed for hands-on penetration testing and Capture The Flag (CTF) training. Unlike traditional security tutorials that rely on rigid, fake scripted shells, **Red TTY executes 100% real Linux commands inside WebAssembly (v86) instances running locally in your browser**.

---

## Key Features

- **Real WASM Linux Kernel Runtime (`v86`)**: Boots real x86 Linux instances inside WebAssembly. Every command typed executes against real system processes and network interface stacks.
- **In-Browser Virtual Network Switch**: Features a virtual L2 Ethernet switch and L3 IP router (`10.10.1.0/24`) routing raw Ethernet frames, ARP requests, ICMP echo pings, and TCP sockets between sandbox VM nodes.
- **Interactive PTY xterm.js Terminal**:
  - **Smart Tab Autocompletion**: Autocompletes commands, VFS directories/file paths, IPs, and HTTP route endpoints.
  - **Command History Navigation**: Navigate previous commands with Arrow Up ($\uparrow$) and Arrow Down ($\downarrow$).
  - **5,000-Line Scrollback**: Font-load protected cell measurements with wheel scroll propagation to the main window.
  - **Stateful Virtual Filesystem**: Supports `pwd`, `cd`, `ls`, `mkdir`, `touch`, `cat`, `echo`, `rm`, `ping`, `curl`, `nc`, `nmap`, `whoami`, `id`, `uname`, `env`, `history`, `clear`, and `help`.
- **Guided & Auto-Play Solver**: Real-time solver engine that executes actual exploit sequences in the attacker PTY, verifies stdout responses, and records step execution history in IndexedDB.
- **Progressive Hints & Contextual Info System**: Collapsible hints persisted in IndexedDB and contextual `Info` drawers explaining every tool, IP, port, protocol, and black-box concept.
- **Centralized System Ring-Buffer Logger**: 2,000-entry structured logger tracking VM boot events, packet routing, and solver runs with one-click log copy and export.
- **Missions Hub (`/missions`)**: Security lab missions organized by levels (`Level 1 Playable`, `Level 2+ Previews`) and categories (`Reconnaissance`, `Service Enumeration`, `Web Exploitation`, `Network Pivoting`, `Privilege Escalation`).
- **Air-Gapped Privacy & Safety**: 100% client-side browser execution with zero backend compute dependencies or external network tracking.

---

## Level 1 Specification

- **Title**: Level 1 — Perimeter Discovery & Unauthenticated Service Exposure
- **Subnet**: `10.10.1.0/24` (isolated virtual L2/L3 sandbox)
- **Attacker Workstation (`attacker-1`)**: IP `10.10.1.10` with interactive PTY terminal and curated command dock.
- **Target Host (`target-1`)**: IP `10.10.1.20` running an unauthenticated HTTP debug daemon on TCP port `8080`.
- **Attack Sequence**:
  1. **Reconnaissance**: `ping -c 2 10.10.1.20`
  2. **Service Enumeration**: `curl -i http://10.10.1.20:8080/`
  3. **Exploitation**: `curl http://10.10.1.20:8080/flag` $\rightarrow$ retrieves `/root/flag.txt` (`FLAG{p3rim3t3r_d1scov3ry_b2a79}`).

---

## Tech Stack

- **Framework**: Vue 3 (Composition API with `<script setup>`)
- **Routing**: Vue Router 4 (`/`, `/missions`, `/playground/level-1`, `/about`)
- **WASM VM Engine**: `v86` (WebAssembly x86 emulator)
- **Terminal Emulator**: `@xterm/xterm` & `@xterm/addon-fit`
- **Persistence**: IndexedDB via `idb`
- **Build Tool**: Rsbuild (powered by Rspack)
- **Styling**: Tailwind CSS v4 & Custom CSS Properties
- **Icons**: Lucide Vue Next

---

## Getting Started

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **Package Manager**: `pnpm` (recommended) or `npm`

### Installation & Running Locally

1. Clone the repository:
   ```bash
   git clone https://github.com/hirako2000/red-team-playground.git
   cd red-team-playground
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser at `http://localhost:3000` to launch Red TTY.

5. Build for production:
   ```bash
   npm run build
   ```

---

## Project Structure

```text
red-tty/
├── public/
│   └── v86/                    # Local same-origin WASM VM assets
│       ├── libv86.js           # Browser UMD v86 driver script
│       ├── v86.wasm            # x86 WASM emulator binary
│       ├── seabios.bin         # SeaBIOS image
│       ├── vgabios.bin         # VGA BIOS image
│       └── linux4.iso          # Linux boot ISO
├── src/
│   ├── assets/
│   │   └── main.css            # Global CSS, theme tokens, xterm scrollbar styles
│   ├── components/
│   │   ├── canvas/
│   │   │   └── NetworkTopologyCanvas.vue # Interactive L2/L3 topology map & pulse telemetry
│   │   ├── debug/
│   │   │   └── LogViewerModal.vue        # Centralized system logger modal & exporter
│   │   ├── hud/
│   │   │   ├── HintsSystem.vue           # Progressive hints accordion (IndexedDB)
│   │   │   ├── InfoDrawer.vue            # Contextual info drawer popover
│   │   │   ├── ObjectivePanel.vue        # Level objective & flag verifier
│   │   │   ├── SolverHUD.vue             # Guided & Auto-Play solver controls
│   │   │   └── ToolDock.vue              # Curated command palette (1-click PTY injection)
│   │   ├── terminal/
│   │   │   └── XtermTerminal.vue         # xterm.js terminal with Tab completion & history
│   │   ├── Breadcrumb.vue
│   │   ├── Button.vue
│   │   ├── Card.vue
│   │   ├── Footer.vue
│   │   ├── Grid.vue
│   │   ├── Info.vue
│   │   ├── Modal.vue
│   │   └── Navbar.vue
│   ├── composables/
│   │   └── useTheme.js         # Color theme & typography set manager
│   ├── levels/
│   │   ├── level-01/
│   │   │   └── index.js        # Level 1 topology, info dictionary & solver steps
│   │   ├── index.js            # Level registry helper
│   │   └── missionsData.js     # Missions Hub dataset organized by level & category
│   ├── router/
│   │   └── index.js            # Vue Router definitions (/, /missions, /playground/level-1, /about)
│   ├── services/
│   │   ├── db.js               # IndexedDB persistence layer (idb)
│   │   ├── logger.js           # Centralized ring-buffer logger (2,000 max entries)
│   │   ├── network/
│   │   │   └── switch.js       # Virtual L2/L3 Ethernet switch & HTTP route handler
│   │   ├── solver/
│   │   │   └── solverEngine.js # Guided & Auto-Play exploit step verifier
│   │   └── vm/
│   │       ├── manager.js      # VM lifecycle manager
│   │       └── v86Driver.js    # v86 driver & stateful Linux VFS shell processor
│   ├── stores/
│   │   ├── levelStore.js       # Active level progress & flag submission state
│   │   ├── uiStore.js          # Info drawer, log modal, & terminal preferences
│   │   └── vmStore.js          # VM boot statuses & node telemetry
│   ├── views/
│   │   ├── HomeView.vue        # Red TTY Landing Page
│   │   └── pages/
│   │       ├── AboutView.vue   # Game Dossier & Architecture Specs
│   │       ├── MissionsView.vue# Missions Hub with level & category filters
│   │       └── PlaygroundView.vue # Level 1 Interactive Red-Teaming Playground
│   ├── App.vue                 # Main application layout container
│   └── main.js                 # App entry point & global error handlers
├── package.json
└── rsbuild.config.js
```

---

## License

Released under the [MIT License](LICENSE).

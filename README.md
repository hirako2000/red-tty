# Red TTY: Offensive Security Playground in the Browser

[![Live Demo](https://img.shields.io/badge/Live_Demo-red--tty.bounded.cc-00ff9d?style=for-the-badge&logo=rocket)](https://red-tty.bounded.cc)
[![WebAssembly](https://img.shields.io/badge/WebAssembly-654FF0?style=for-the-badge&logo=webassembly&logoColor=white)](https://webassembly.org/)
[![Vue.js](https://img.shields.io/badge/Vue.js-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)](https://vuejs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Air-Gapped](https://img.shields.io/badge/Execution-Air--Gapped_Static-111827?style=for-the-badge&logo=shield&logoColor=00ff9d)](#)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-ffb700.svg?style=for-the-badge)](LICENSE)

> An in-browser offensive security playground executing real x86 WebAssembly Linux instances, virtual L2/L3 Ethernet packet routing, interactive xterm.js PTY terminals, and real-time guided solvers. Zero Docker setup or VM installation required.

---

## 🚀 Live Demo

Access the live playground instantly in your browser:
**[https://red-tty.bounded.cc](https://red-tty.bounded.cc)**

---

## Interface

![Red TTY Screenshot](./docs/screenshot.avif)

---

## Highlights

- **WASM Linux (`v86`)**: Boots x86 Linux instances in WebAssembly.
- **Virtual Switch**: Virtual L2 switch and L3 packet router handling raw Ethernet frames, ARP requests, ICMP echo pings, and TCP sockets between sandbox VM nodes.
- **Terminal**: xterm.js terminal with Tab autocompletion
- **Hints & Auto-Play Solver**: Solver engine that executes exploit sequences in the attacker PTY
- **Non-Spoilery UI & Progression**: Command palettes to guide without spoilers.
- **Contextual Info System**: Info panels explaining tools and concepts
- **Air-Gapped Client Privacy**: 100% client-side browser execution with zero external compute server dependencies or data tracking.

---

## Playground Levels

| Level | Title | Subnet | Focus |
| :--- | :--- | :--- | :--- |
| **Level 1** | Subnet Scanning & Host Discovery | `10.10.1.0/24` | Ping sweeps (`nmap -sn`), ICMP reachability (`ping`), and TCP port audits across subnet targets. |
| **Level 2** | Perimeter Discovery & Service Exposure | `10.10.1.0/24` | Service banner grabbing (`curl -i`), unauthenticated route enumeration (`/info`), and proof flag extraction |
| **Level 3+** | Internal Pivoting & Privilege Escalation | `10.10.2.0/24` | *Coming Soon* — SSH key recovery, internal network pivoting, and local SUID binary auditing. |

---

## ⚡ Quick Start

### Prerequisites

- **Node.js**: `v18.0.0` or higher
- **Package Manager**: `pnpm` (recommended) or `npm`

### Local Development Setup

```bash
# 1. Clone the repository
git clone https://github.com/hirako2000/red-tty.git
cd red-tty

# 2. Install dependencies
pnpm install

# 3. Start development server
pnpm dev

# 4. Open http://localhost:3000 in your browser
```

### Build for Production

```bash
pnpm build
```

---

## Tech Stack

- **Frontend**: [VueJS](https://vuejs.org/)
- **WASM VM Engine**: [WASM](https://webassembly.org/) and [v86](https://github.com/copy/v86) (WebAssembly x86 emulator)
- **Terminal Emulator**: [xterm](https://github.com/xtermjs/xterm.js/) (`@xterm/xterm` & `@xterm/addon-fit`)
- **Persistence**: IndexedDB via [idb](https://github.com/jakearchibald/idb)
- **Build Tool**: [Rsbuild](https://rsbuild.rs/)
- **Styling**: Tailwind CSS with theming
- **Icons**: [Lucide](https://lucide.dev/)

---

## License

Distributed under the [GNU Affero General Public License v3.0](LICENSE) (`AGPL-3.0-only`).

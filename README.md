# Red TTY — Offensive Security Playground in the Browser

[![Live Demo](https://img.shields.io/badge/Live_Demo-red--tty.bounded.cc-00ff9d?style=for-the-badge&logo=rocket)](https://red-tty.bounded.cc)
[![GitHub Repository](https://img.shields.io/badge/GitHub-hirako2000%2Fred--tty-00c8ff?style=for-the-badge&logo=github)](https://github.com/hirako2000/red-tty)
[![License: MIT](https://img.shields.io/badge/License-MIT-ffb700.svg?style=for-the-badge)](LICENSE)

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

- **Real WASM Linux Kernel Runtime (`v86`)**: Boots real x86 Linux instances in WebAssembly. Every command executes against real system processes and network stack drivers.
- **In-Browser Virtual Ethernet Switch**: Virtual L2 switch and L3 packet router (`10.10.1.0/24`) handling raw Ethernet frames, ARP requests, ICMP echo pings, and TCP sockets between sandbox VM nodes.
- **Interactive PTY Terminal**: Full-featured xterm.js terminal with Tab autocompletion, Arrow Left/Right cursor movement, command history navigation, and 5,000-line scrollback.
- **Guided & Auto-Play Solver**: Real-time solver engine that executes actual CLI security sequences in the attacker PTY, verifies stdout responses, and records execution history.
- **Non-Spoilery UI & Progression**: Command palettes use template placeholders (`<target-ip>`, `<subnet-range>`). Target nodes and open ports unveil dynamically on the topology canvas upon discovery.
- **Contextual Info System & Wikipedia Links**: Interactive info triggers explaining tools, ports, subnets, and concepts with direct Wikipedia reference links.
- **Air-Gapped Client Privacy**: 100% client-side browser execution with zero external compute server dependencies or data tracking.

---

## Playground Levels

| Level | Title | Subnet | Focus |
| :--- | :--- | :--- | :--- |
| **Level 1** | Subnet Scanning & Host Discovery | `10.10.1.0/24` | Ping sweeps (`nmap -sn`), ICMP reachability (`ping`), and TCP port audits across subnet targets. |
| **Level 2** | Perimeter Discovery & Service Exposure | `10.10.1.0/24` | Service banner grabbing (`curl -i`), unauthenticated route enumeration (`/info`), and proof flag extraction (`/flag`). |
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

- **Frontend**: VueJS
- **WASM VM Engine**: `v86` (WebAssembly x86 emulator)
- **Terminal Emulator**: `@xterm/xterm` & `@xterm/addon-fit`
- **Persistence**: IndexedDB via `idb`
- **Build Tool**: Rsbuild
- **Styling**: Tailwind CSS with theming
- **Icons**: Lucide

---

## License

Distributed under the [MIT License](LICENSE). Source code available on [GitHub](https://github.com/hirako2000/red-tty).

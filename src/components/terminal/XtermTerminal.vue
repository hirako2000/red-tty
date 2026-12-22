<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { Terminal } from '@xterm/xterm';
import { FitAddon } from '@xterm/addon-fit';
import '@xterm/xterm/css/xterm.css';

import { vmStore } from '@/stores/vmStore.js';
import { uiStore } from '@/stores/uiStore.js';
import { vmManager } from '@/services/vm/manager.js';
import { solverEngine } from '@/services/solver/solverEngine.js';
import { logger } from '@/services/logger.js';
import { Terminal as TerminalIcon, Trash2, ZoomIn, ZoomOut, ArrowUp, ArrowDown } from '@lucide/vue';

const terminalContainer = ref(null);
let term = null;
let fitAddon = null;

let inputBuffer = '';
let tabCount = 0;

// Command History State
const cmdHistory = [];
let historyIndex = -1;
let currentInputDraft = '';

const getPrompt = () => {
  const driver = vmManager.getDriver('attacker-1');
  return driver ? driver.getPrompt() : 'root@attacker-1:~# ';
};

const handleWheel = (e) => {
  if (!terminalContainer.value) return;
  const viewport = terminalContainer.value.querySelector('.xterm-viewport');
  if (!viewport) {
    window.scrollBy({ top: e.deltaY, behavior: 'auto' });
    return;
  }

  const hasScrollableHistory = viewport.scrollHeight > viewport.clientHeight + 4;
  const isAtTop = viewport.scrollTop <= 0;
  const isAtBottom = Math.abs(viewport.scrollHeight - viewport.clientHeight - viewport.scrollTop) <= 4;

  if (hasScrollableHistory) {
    if ((e.deltaY < 0 && !isAtTop) || (e.deltaY > 0 && !isAtBottom)) {
      return;
    }
  }

  window.scrollBy({ top: e.deltaY, behavior: 'auto' });
};

const replaceInputBufferOnScreen = (newText) => {
  if (!term) return;
  term.write('\b \b'.repeat(inputBuffer.length));
  term.write(newText);
  inputBuffer = newText;
};

const initTerminal = () => {
  if (!terminalContainer.value) return;

  term = new Terminal({
    cursorBlink: true,
    fontFamily: 'JetBrains Mono, monospace',
    fontWeight: 'normal',
    fontSize: uiStore.terminal.fontSize || 13,
    letterSpacing: 0,
    lineHeight: 1.1,
    scrollback: 5000,
    scrollOnUserInput: true,
    rightClickSelectsWord: true,
    theme: {
      background: '#04110c',
      foreground: '#00ff9d',
      cursor: '#00ff9d',
      selectionBackground: 'rgba(0, 255, 157, 0.3)',
      black: '#020806',
      red: '#ff4d5a',
      green: '#00ff9d',
      yellow: '#ffb700',
      blue: '#00c8ff',
      magenta: '#b05cff',
      cyan: '#00c8ff',
      white: '#89e8c2',
    },
    convertEol: true,
  });

  fitAddon = new FitAddon();
  term.loadAddon(fitAddon);
  term.open(terminalContainer.value);

  // Ensure font loading does not cause shifted selection offsets
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      if (fitAddon) fitAddon.fit();
    });
  }

  setTimeout(() => {
    if (fitAddon) fitAddon.fit();
  }, 100);

  // Register solver write callback
  solverEngine.setTerminalWriteCallback((data) => {
    if (term) {
      term.write(data);
      term.scrollToBottom();
    }
  });

  // Handle keystrokes
  term.onData(async (data) => {
    const isArrowUp = data === '\x1b[A' || data === '\x1bOA' || data === '\u001b[A';
    const isArrowDown = data === '\x1b[B' || data === '\x1bOB' || data === '\u001b[B';

    if (data === '\r') {
      term.write('\r\n');
      const cmd = inputBuffer.trim();
      inputBuffer = '';
      tabCount = 0;

      if (cmd) {
        if (!cmdHistory.length || cmdHistory[cmdHistory.length - 1] !== cmd) {
          cmdHistory.push(cmd);
        }
      }
      historyIndex = -1;
      currentInputDraft = '';

      try {
        const result = await vmManager.executeAttackerCommand(cmd);
        term.write(result);
        term.scrollToBottom();
      } catch (err) {
        term.write(`\r\n\x1b[31mError executing command: ${err.message}\x1b[0m\r\n${getPrompt()}`);
      }
    } else if (isArrowUp) {
      // Arrow Up Key (History Back)
      const driver = vmManager.getDriver('attacker-1');
      const historyList = (driver && driver.history && driver.history.length) ? driver.history : cmdHistory;

      if (historyList.length > 0) {
        if (historyIndex === -1) {
          currentInputDraft = inputBuffer;
          historyIndex = historyList.length - 1;
        } else if (historyIndex > 0) {
          historyIndex--;
        }
        replaceInputBufferOnScreen(historyList[historyIndex]);
      }
    } else if (isArrowDown) {
      // Arrow Down Key (History Forward)
      const driver = vmManager.getDriver('attacker-1');
      const historyList = (driver && driver.history && driver.history.length) ? driver.history : cmdHistory;

      if (historyIndex !== -1) {
        if (historyIndex < historyList.length - 1) {
          historyIndex++;
          replaceInputBufferOnScreen(historyList[historyIndex]);
        } else {
          historyIndex = -1;
          replaceInputBufferOnScreen(currentInputDraft);
        }
      }
    } else if (data === '\t') {
      // Smart Tab Autocompletion
      tabCount++;
      const driver = vmManager.getDriver('attacker-1');
      if (driver) {
        const res = driver.autocomplete(inputBuffer);
        if (res.completed && res.completed !== inputBuffer) {
          replaceInputBufferOnScreen(res.completed);
          tabCount = 0;
        } else if (res.matches && res.matches.length > 1 && tabCount >= 2) {
          term.write(`\r\n${res.matches.join('  ')}\r\n${getPrompt()}${inputBuffer}`);
          tabCount = 0;
        }
      }
    } else if (data === '\u007F') {
      // Backspace
      tabCount = 0;
      if (inputBuffer.length > 0) {
        inputBuffer = inputBuffer.slice(0, -1);
        term.write('\b \b');
      }
    } else if (data === '\u0003') {
      // Ctrl+C
      tabCount = 0;
      inputBuffer = '';
      historyIndex = -1;
      term.write(`^C\r\n${getPrompt()}`);
    } else if (data >= ' ' && !data.startsWith('\x1b')) {
      tabCount = 0;
      inputBuffer += data;
      term.write(data);
    }
  });

  // Attach wheel listener to propagate page scroll when at viewport boundary
  terminalContainer.value.addEventListener('wheel', handleWheel, { passive: true });
  window.addEventListener('resize', handleResize);
};

const handleResize = () => {
  if (fitAddon) {
    try {
      fitAddon.fit();
    } catch (e) {
      // ignore fit errors during resize transitions
    }
  }
};

const writeStream = (chunk) => {
  if (term && chunk) {
    term.write(chunk);
  }
};

const writeCommand = (cmdText, executeImmediately = true) => {
  if (!term) return;
  const cleanCmd = (cmdText || '').trim();
  if (cleanCmd) {
    if (!cmdHistory.length || cmdHistory[cmdHistory.length - 1] !== cleanCmd) {
      cmdHistory.push(cleanCmd);
    }
  }
  historyIndex = -1;
  currentInputDraft = '';

  if (executeImmediately) {
    term.write(`${cleanCmd}\r\n`);
    inputBuffer = '';
    vmManager.executeAttackerCommand(cleanCmd).then((res) => {
      term.write(res);
      term.scrollToBottom();
    });
  } else {
    inputBuffer = cleanCmd;
    term.write(cleanCmd);
  }
};

const clearTerminal = () => {
  if (!term) return;
  inputBuffer = '';
  historyIndex = -1;
  tabCount = 0;
  term.write('\x1b[2J\x1b[H');
  term.write(getPrompt());
};

const scrollToTop = () => {
  if (term) term.scrollToTop();
};

const scrollToBottom = () => {
  if (term) term.scrollToBottom();
};

const adjustFontSize = (delta) => {
  const newSize = Math.max(10, Math.min(20, uiStore.terminal.fontSize + delta));
  uiStore.terminal.fontSize = newSize;
  if (term) {
    term.options.fontSize = newSize;
    fitAddon.fit();
  }
};

onMounted(() => {
  initTerminal();
});

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize);
  if (terminalContainer.value) {
    terminalContainer.value.removeEventListener('wheel', handleWheel);
  }
  if (term) {
    term.dispose();
  }
});

defineExpose({
  writeStream,
  writeCommand,
  clearTerminal,
});
</script>

<template>
  <div class="hud-panel-bright chamfer-lg overflow-hidden flex flex-col font-code border-[var(--color-primary)] shadow-[0_0_20px_var(--color-primary-dim)] w-full">
    <!-- Terminal Header Bar -->
    <div class="flex flex-wrap items-center justify-between px-4 py-2 border-b border-[var(--color-primary)] bg-[var(--color-primary-dim)] text-xs text-[var(--color-primary)] font-bold">
      <div class="flex items-center gap-2">
        <TerminalIcon class="w-4 h-4 shrink-0" />
        <span class="tracking-wider uppercase">ATTACKER CONSOLE // root@attacker-1</span>
        <span class="px-2.5 py-0.5 border border-[var(--color-primary)] bg-[var(--color-bg-void)] text-[10px] chamfer-sm">
          {{ vmStore.nodes['attacker-1']?.status?.toUpperCase() || 'READY' }}
        </span>
      </div>

      <div class="flex items-center gap-3">
        <!-- Scroll Helpers -->
        <div class="flex items-center gap-1 border border-[var(--color-muted)] px-1.5 py-0.5 bg-[var(--color-bg-void)] chamfer-sm text-[10px]">
          <button
            type="button"
            class="hover:text-[var(--color-primary)] cursor-pointer"
            title="Scroll To Top Output"
            @click="scrollToTop"
          >
            <ArrowUp class="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            class="hover:text-[var(--color-primary)] cursor-pointer"
            title="Scroll To Bottom Output"
            @click="scrollToBottom"
          >
            <ArrowDown class="w-3.5 h-3.5" />
          </button>
        </div>

        <!-- Font Size Controls -->
        <div class="flex items-center gap-1 border border-[var(--color-muted)] px-1.5 py-0.5 bg-[var(--color-bg-void)] chamfer-sm text-[10px]">
          <button
            type="button"
            class="hover:text-[var(--color-primary)] cursor-pointer"
            title="Decrease Font Size"
            @click="adjustFontSize(-1)"
          >
            <ZoomOut class="w-3.5 h-3.5" />
          </button>
          <span>{{ uiStore.terminal.fontSize }}px</span>
          <button
            type="button"
            class="hover:text-[var(--color-primary)] cursor-pointer"
            title="Increase Font Size"
            @click="adjustFontSize(1)"
          >
            <ZoomIn class="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          class="p-1 hover:text-[var(--color-danger)] transition cursor-pointer"
          title="Clear Terminal Output"
          @click="clearTerminal"
        >
          <Trash2 class="w-4 h-4" />
        </button>
      </div>
    </div>

    <!-- Terminal Canvas Wrapper -->
    <div class="p-3 bg-[var(--color-bg-panel)] min-h-[340px] max-h-[460px] flex-1 overflow-hidden relative w-full">
      <div ref="terminalContainer" class="w-full h-full min-h-[320px]"></div>
    </div>
  </div>
</template>

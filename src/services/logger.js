import { reactive } from 'vue';

const MAX_LOG_ENTRIES = 2000;

// Reactive state for UI observation
export const logState = reactive({
  logs: [],
});

/**
 * Creates a structured log entry and adds it to the ring buffer.
 * @param {'DEBUG'|'INFO'|'WARN'|'ERROR'} level
 * @param {string} tag - Subsystem tag (e.g. '[VM:attacker]', '[NET:switch]', '[SOLVER]', '[IDB]', '[UI:canvas]')
 * @param {string} message
 * @param {any} [payload]
 */
function createEntry(level, tag, message, payload = null) {
  const entry = {
    id: Date.now() + Math.random().toString(36).substr(2, 5),
    timestamp: new Date().toISOString(),
    level,
    tag: tag.startsWith('[') ? tag : `[${tag}]`,
    message,
    payload: payload ? JSON.parse(JSON.stringify(payload, getCircularReplacer())) : null,
  };

  logState.logs.push(entry);
  if (logState.logs.length > MAX_LOG_ENTRIES) {
    logState.logs.shift();
  }

  // Also print to browser console for developer convenience
  const consoleMsg = `${entry.timestamp} ${entry.level} ${entry.tag} ${entry.message}`;
  if (level === 'ERROR') {
    console.error(consoleMsg, payload || '');
  } else if (level === 'WARN') {
    console.warn(consoleMsg, payload || '');
  } else if (level === 'DEBUG') {
    console.debug(consoleMsg, payload || '');
  } else {
    console.log(consoleMsg, payload || '');
  }

  return entry;
}

function getCircularReplacer() {
  const seen = new WeakSet();
  return (key, value) => {
    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) return '[Circular]';
      seen.add(value);
    }
    return value;
  };
}

export const logger = {
  debug(tag, message, payload) {
    return createEntry('DEBUG', tag, message, payload);
  },
  info(tag, message, payload) {
    return createEntry('INFO', tag, message, payload);
  },
  warn(tag, message, payload) {
    return createEntry('WARN', tag, message, payload);
  },
  error(tag, message, payload) {
    return createEntry('ERROR', tag, message, payload);
  },
  getLogs() {
    return logState.logs;
  },
  clearLogs() {
    logState.logs.splice(0, logState.logs.length);
    createEntry('INFO', 'LOGGER', 'Log ring buffer cleared');
  },
  exportLogsText() {
    return logState.logs
      .map((l) => `${l.timestamp} [${l.level}] ${l.tag} ${l.message}${l.payload ? ' | ' + JSON.stringify(l.payload) : ''}`)
      .join('\n');
  },
  exportLogsJson() {
    return JSON.stringify(logState.logs, null, 2);
  },
};

/**
 * Initializes global uncaught error listeners for full observability.
 * @param {import('vue').App} [app]
 */
export function initGlobalErrorLogging(app) {
  if (app) {
    app.config.errorHandler = (err, instance, info) => {
      logger.error('VUE:ERROR', err?.message || String(err), {
        stack: err?.stack,
        componentInfo: info,
      });
    };
  }

  window.addEventListener('error', (event) => {
    logger.error('WINDOW:ERROR', event.message || 'Uncaught error', {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
      error: event.error?.stack || event.error,
    });
  });

  window.addEventListener('unhandledrejection', (event) => {
    logger.error('PROMISE:UNHANDLED', event.reason?.message || String(event.reason), {
      reason: event.reason,
    });
  });

  logger.info('LOGGER', 'Global error monitoring initialized');
}

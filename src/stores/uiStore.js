import { reactive } from 'vue';

export const uiStore = reactive({
  // Info drawer state
  infoDrawer: {
    isOpen: false,
    key: null,
    entryKey: null,
    title: '',
    description: '',
    category: '',
    details: [],
  },

  // Log viewer modal state
  logModal: {
    isOpen: false,
    levelFilter: 'ALL',
    subsystemFilter: 'ALL',
  },

  // Terminal preferences
  terminal: {
    fontSize: 13,
    theme: 'dark',
  },

  // Solver HUD settings
  solverSettings: {
    stepDelayMs: 1200,
    confirmModalOpen: false,
  },

  openInfoDrawer(entryKey, infoObj) {
    uiStore.infoDrawer.isOpen = true;
    uiStore.infoDrawer.key = entryKey;
    uiStore.infoDrawer.entryKey = entryKey;
    uiStore.infoDrawer.title = infoObj?.title || entryKey;
    uiStore.infoDrawer.description = infoObj?.description || infoObj?.text || '';
    uiStore.infoDrawer.category = infoObj?.category || 'General';
    uiStore.infoDrawer.details = infoObj?.details || [];
  },

  closeInfoDrawer() {
    uiStore.infoDrawer.isOpen = false;
  },

  openLogModal() {
    uiStore.logModal.isOpen = true;
  },

  closeLogModal() {
    uiStore.logModal.isOpen = false;
  },
});

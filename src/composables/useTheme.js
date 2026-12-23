import { ref } from 'vue';

const colorTheme = ref('emerald');
const typoTheme = ref('tactical');
let initialized = false;

export const COLOR_THEMES = [
  { id: 'white', label: 'HIGH READABILITY', hex: '#ffffff' },
  { id: 'emerald', label: 'EMERALD CRT', hex: '#00ff9d' },
  { id: 'amber', label: 'SOLAR AMBER', hex: '#ffb700' },
  { id: 'cyan', label: 'SHIELD CYAN', hex: '#00c8ff' },
];

export const TYPO_THEMES = [
  { id: 'tactical', label: 'TACTICAL MONO', sample: 'Share Tech' },
  { id: 'retro', label: 'RETRO CRT 8-BIT', sample: 'VT323' },
  { id: 'mecha', label: 'MECHA SCI-FI', sample: 'Orbitron' },
];

export function useTheme() {
  const updateDom = () => {
    document.documentElement.setAttribute('data-color-theme', colorTheme.value);
    document.documentElement.setAttribute('data-typo-theme', typoTheme.value);
  };

  const initTheme = () => {
    if (initialized) return;
    initialized = true;

    const savedColor = localStorage.getItem('colorTheme');
    if (savedColor && COLOR_THEMES.some(t => t.id === savedColor)) {
      colorTheme.value = savedColor;
    } else {
      colorTheme.value = 'white'; // Default to ultra-readable White theme
    }

    const savedTypo = localStorage.getItem('typoTheme');
    if (savedTypo && TYPO_THEMES.some(t => t.id === savedTypo)) {
      typoTheme.value = savedTypo;
    } else {
      typoTheme.value = 'tactical';
    }

    updateDom();
  };

  const setColorTheme = (themeId) => {
    if (COLOR_THEMES.some(t => t.id === themeId)) {
      colorTheme.value = themeId;
      localStorage.setItem('colorTheme', themeId);
      updateDom();
    }
  };

  const setTypoTheme = (typoId) => {
    if (TYPO_THEMES.some(t => t.id === typoId)) {
      typoTheme.value = typoId;
      localStorage.setItem('typoTheme', typoId);
      updateDom();
    }
  };

  return {
    colorTheme,
    COLOR_THEMES,
    setColorTheme,
    typoTheme,
    TYPO_THEMES,
    setTypoTheme,
    initTheme,
  };
}

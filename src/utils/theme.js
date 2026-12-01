import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const THEME_KEY = '@natys_theme';

export const darkColors = {
  bg: '#0b1020', card: '#161c2e', border: '#232b42', text: '#f1f5f9',
  muted: '#94a3b8', red: '#dc2626', green: '#16a34a', head: '#1e2538',
  sidebar: '#000000', redSoft: '#f87171', danger: '#7f1d1d',
  surface: '#1e293b', input: '#0f172a', warning: '#fbbf24',
  successText: '#4ade80', successBg: '#14532d', loginBg: '#12070b', stripe: 'rgba(255,255,255,0.025)',
};

// Preserve the old export while Metro replaces previously cached modules.
// Current UI components read the palette through useTheme/useThemeStyles.
export const colors = darkColors;

export const lightColors = {
  ...darkColors,
  bg: '#f3f5f9', card: '#ffffff', border: '#cbd5e1', text: '#172033',
  muted: '#526176', head: '#e8edf4', sidebar: '#ffffff', redSoft: '#b91c1c',
  surface: '#e8edf4', input: '#f8fafc', warning: '#946200',
  successText: '#15803d', successBg: '#dcfce7', loginBg: '#fff5f5', stripe: '#f8fafc',
};

const ThemeContext = createContext({ mode: 'dark', colors: darkColors, toggleTheme: () => {} });

function initialMode() {
  if (Platform.OS === 'web') {
    try { return window.localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'; } catch {}
  }
  return 'dark';
}

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(initialMode);
  const [ready, setReady] = useState(Platform.OS === 'web');
  const saveQueue = useRef(Promise.resolve());

  useEffect(() => {
    if (Platform.OS === 'web') return;
    let active = true;
    AsyncStorage.getItem(THEME_KEY).then((saved) => {
      if (active && (saved === 'light' || saved === 'dark')) setMode(saved);
    }).catch(() => {}).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Serialize writes so rapid toggles cannot save an older selection last.
    saveQueue.current = saveQueue.current.then(() => AsyncStorage.setItem(THEME_KEY, mode)).catch(() => {});
    if (Platform.OS === 'web') {
      document.documentElement.style.colorScheme = mode;
      document.body.style.backgroundColor = mode === 'dark' ? darkColors.bg : lightColors.bg;
    }
  }, [mode, ready]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const sync = (event) => {
      if (event.key === THEME_KEY && ['light', 'dark'].includes(event.newValue)) setMode(event.newValue);
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const toggleTheme = useCallback(() => setMode((value) => value === 'dark' ? 'light' : 'dark'), []);
  const value = useMemo(() => ({ mode, colors: mode === 'dark' ? darkColors : lightColors, toggleTheme }), [mode, toggleTheme]);
  return <ThemeContext.Provider value={value}>{ready ? children : null}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

// Style factories are cached per palette and react to the shared theme context.
const styleCache = new WeakMap();
export function useThemeStyles(createStyles) {
  const theme = useTheme();
  let palettes = styleCache.get(createStyles);
  if (!palettes) { palettes = new WeakMap(); styleCache.set(createStyles, palettes); }
  let styles = palettes.get(theme.colors);
  if (!styles) { styles = createStyles(theme.colors); palettes.set(theme.colors, styles); }
  return { ...theme, styles };
}

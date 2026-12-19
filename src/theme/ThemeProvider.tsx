import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

import { SettingsRepository } from '../data';
import { useHighContrast, useReducedMotion } from './accessibility';
import { resolveTheme } from './resolveTheme';
import { DEFAULT_THEME_MODE, THEME_MODES } from './themes';
import type { ColorScheme, ThemeMode, ThemeTokens } from './tokens';

export type ThemeContextValue = {
  mode: ThemeMode;
  tokens: ThemeTokens;
  colorScheme: ColorScheme | null;
  highContrast: boolean;
  reduceMotion: boolean;
  setThemeMode: (mode: ThemeMode) => Promise<void>;
  applyThemeMode: (mode: ThemeMode) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

const settingsRepository = new SettingsRepository();

export type ThemeProviderProps = {
  children: ReactNode;
  initialMode?: ThemeMode;
};

/** Provides resolved tokens and theme controls to the whole app. */
export function ThemeProvider({ children, initialMode }: ThemeProviderProps) {
  const osScheme = useRNColorScheme();
  const [mode, setMode] = useState<ThemeMode>(initialMode ?? DEFAULT_THEME_MODE);
  const highContrast = useHighContrast();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let active = true;
    settingsRepository.getSetting('theme')
      .then((value) => {
        if (!active || initialMode) return;
        const candidate = value as ThemeMode | null;
        if (candidate && THEME_MODES.includes(candidate)) setMode(candidate);
      })
      .catch(() => {
        // Keep the safe default. The caller that writes settings owns errors.
      });
    return () => {
      active = false;
    };
  }, [initialMode]);

  /** Persists first, then updates Context, so UI never disagrees with storage. */
  const setThemeMode = useCallback(async (next: ThemeMode) => {
    await settingsRepository.setSetting('theme', next);
    setMode(next);
  }, []);

  /** Context only. Used after another owner has already persisted the mode. */
  const applyThemeMode = useCallback((next: ThemeMode) => {
    setMode(next);
  }, []);

  const tokens = useMemo(() => {
    const resolved = resolveTheme(mode, osScheme as ColorScheme | null);
    if (!highContrast) return resolved;
    // Strengthen UI graphics when the OS asks for higher contrast.
    return {
      ...resolved,
      border: resolved.textSecondary,
      disabled: resolved.textPrimary,
    };
  }, [mode, osScheme, highContrast]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      tokens,
      colorScheme: osScheme as ColorScheme | null,
      highContrast,
      reduceMotion,
      setThemeMode,
      applyThemeMode,
    }),
    [mode, tokens, osScheme, highContrast, reduceMotion, setThemeMode, applyThemeMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

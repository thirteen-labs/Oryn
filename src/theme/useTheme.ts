import { useContext } from 'react';
import { useColorScheme } from 'react-native';

import { useHighContrast, useReducedMotion } from './accessibility';
import { ThemeContext } from './ThemeProvider';
import type { ThemeMode, ThemeTokens } from './tokens';

function useThemeContext() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('Theme hooks must be used inside a ThemeProvider');
  }
  return context;
}

/** Full resolved token object for the current mode and OS appearance. */
export function useTheme(): ThemeTokens {
  return useThemeContext().tokens;
}

/** The user's stored preference, before System is resolved. */
export function useThemeMode(): ThemeMode {
  return useThemeContext().mode;
}

/** Persists the mode first, then updates Context. */
export function useSetThemeMode(): (mode: ThemeMode) => Promise<void> {
  return useThemeContext().setThemeMode;
}

/** Updates Context only, with no settings write. */
export function useApplyThemeMode(): (mode: ThemeMode) => void {
  return useThemeContext().applyThemeMode;
}

/** Hook aliases matching the spec's `setThemeMode()` / `applyThemeMode()` names. */
export const setThemeMode = useSetThemeMode;
export const applyThemeMode = useApplyThemeMode;

export { useColorScheme, useHighContrast, useReducedMotion };

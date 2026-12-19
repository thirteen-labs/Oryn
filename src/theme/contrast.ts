import { hex, score } from 'wcag-contrast';

import pairsData from './contrastPairs.json';
import { THEME_MODES } from './themes';
import { resolveTheme } from './resolveTheme';
import type { ColorScheme, SemanticColorToken, ThemeMode } from './tokens';

export type ContrastPair = {
  foreground: SemanticColorToken;
  background: SemanticColorToken;
  minRatio: number;
  textSize: 'normal' | 'large' | 'ui';
};

export type ContrastResult = ContrastPair & {
  theme: string;
  ratio: number;
  grade: string;
  pass: boolean;
};

export type TestResults = {
  results: ContrastResult[];
  failures: ContrastResult[];
  passed: boolean;
};

export const REQUIRED_CONTRAST_PAIRS: readonly ContrastPair[] =
  pairsData as ContrastPair[];

type ThemeCase = { label: string; mode: ThemeMode; scheme: ColorScheme | null };

/** Explicit themes plus both concrete themes System resolves to (AC-15). */
export const CONTRAST_THEME_CASES: readonly ThemeCase[] = [
  ...THEME_MODES.filter((mode) => mode !== 'system').map((mode) => ({
    label: mode,
    mode,
    scheme: null as ColorScheme | null,
  })),
  { label: 'system(light)', mode: 'system', scheme: 'light' },
  { label: 'system(dark)', mode: 'system', scheme: 'dark' },
];

/** Checks every required pair on every theme case using wcag-contrast. */
export function testAllContrast(): TestResults {
  const results: ContrastResult[] = [];

  for (const themeCase of CONTRAST_THEME_CASES) {
    const tokens = resolveTheme(themeCase.mode, themeCase.scheme);
    for (const pair of REQUIRED_CONTRAST_PAIRS) {
      const ratio = hex(tokens[pair.foreground], tokens[pair.background]);
      const pass = ratio >= pair.minRatio;
      results.push({
        theme: themeCase.label,
        foreground: pair.foreground,
        background: pair.background,
        minRatio: pair.minRatio,
        textSize: pair.textSize,
        ratio,
        grade: score(ratio),
        pass,
      });
    }
  }

  const failures = results.filter((result) => !result.pass);
  return { results, failures, passed: failures.length === 0 };
}

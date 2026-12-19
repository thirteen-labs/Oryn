import { Platform } from 'react-native';

import sourceData from '../../data.json';
import type {
  ConcreteTheme,
  RadiiTokens,
  SemanticColorToken,
  SystemTheme,
  ThemeDefinition,
  ThemeMode,
  TypographyRole,
  TypographyTokens,
  SpacingTokens,
} from './tokens';

type ThemeSource = {
  themes: Record<
    string,
    {
      name: string;
      scheme?: string;
      colors?: Record<string, string>;
      lightScheme?: string;
      darkScheme?: string;
    }
  >;
  spacingScale: Record<string, number>;
  radiusScale: Record<string, number>;
};

const source = sourceData as ThemeSource;

export const THEME_MODES: readonly ThemeMode[] = [
  'obsidian',
  'midnight',
  'amethyst',
  'forest',
  'ivory',
  'system',
];

function concreteTheme(mode: Exclude<ThemeMode, 'system'>): ConcreteTheme {
  const entry = source.themes[mode];
  return {
    name: entry.name,
    scheme: entry.scheme === 'light' ? 'light' : 'dark',
    colors: entry.colors as Record<SemanticColorToken, string>,
  };
}

const systemSource = source.themes.system;

const systemTheme: SystemTheme = {
  name: systemSource.name,
  scheme: 'system',
  lightScheme: (systemSource.lightScheme ?? 'ivory') as 'ivory',
  darkScheme: (systemSource.darkScheme ?? 'obsidian') as 'obsidian',
};

/** Frozen theme definitions. Colors and scales come from data.json exactly. */
export const THEME_DEFINITIONS: Readonly<Record<ThemeMode, ThemeDefinition>> = {
  obsidian: concreteTheme('obsidian'),
  midnight: concreteTheme('midnight'),
  amethyst: concreteTheme('amethyst'),
  forest: concreteTheme('forest'),
  ivory: concreteTheme('ivory'),
  system: systemTheme,
};

const serifFamily = Platform.select({
  ios: 'ui-serif',
  default: 'serif',
}) ?? 'serif';

const sansFamily = Platform.select({
  ios: 'system-ui',
  default: 'normal',
}) ?? 'normal';

/**
 * Typography roles. data.json names the four roles; the mobile type scale
 * and families come from design.md.
 */
export const TYPOGRAPHY: Readonly<Record<TypographyRole, TypographyTokens>> = {
  display: {
    fontFamily: serifFamily,
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 36,
    letterSpacing: -0.25,
  },
  heading: {
    fontFamily: serifFamily,
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 34,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: sansFamily,
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    letterSpacing: 0.15,
  },
  caption: {
    fontFamily: sansFamily,
    fontSize: 12,
    fontWeight: '400',
    lineHeight: 16,
    letterSpacing: 0.5,
  },
};

export const RADII: Readonly<RadiiTokens> = {
  small: source.radiusScale.small,
  medium: source.radiusScale.medium,
  large: source.radiusScale.large,
  pill: source.radiusScale.pill,
};

export const SPACING: Readonly<SpacingTokens> = {
  xs: source.spacingScale.xs,
  sm: source.spacingScale.sm,
  md: source.spacingScale.md,
  lg: source.spacingScale.lg,
  xl: source.spacingScale.xl,
  xxl: source.spacingScale.xxl,
  bottomTabInset: Platform.select({ ios: 50, android: 80 }) ?? 0,
  maxContentWidth: 800,
};

/** Fallback while settings load. Onboarding writes obsidian on first install. */
export const DEFAULT_THEME_MODE: ThemeMode = 'system';

import { RADII, SPACING, THEME_DEFINITIONS, TYPOGRAPHY } from './themes';
import type {
  ColorScheme,
  ConcreteTheme,
  ThemeMode,
  ThemeTokens,
} from './tokens';

/**
 * Resolves a user preference plus the OS scheme into concrete tokens.
 * System maps to Ivory on light and Obsidian on dark. A null color scheme
 * (first render) is treated as light per AC-14.
 */
export function resolveTheme(
  mode: ThemeMode,
  colorScheme: ColorScheme | null
): ThemeTokens {
  const definition = THEME_DEFINITIONS[mode];

  let resolved: ConcreteTheme;
  if (definition.scheme === 'system') {
    const target = colorScheme === 'dark' ? definition.darkScheme : definition.lightScheme;
    resolved = THEME_DEFINITIONS[target] as ConcreteTheme;
  } else {
    resolved = definition as ConcreteTheme;
  }

  return {
    ...resolved.colors,
    name: resolved.name,
    scheme: resolved.scheme,
    typography: TYPOGRAPHY,
    radii: RADII,
    spacing: SPACING,
  };
}

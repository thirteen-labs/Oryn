/** Semantic color names used by every UI surface. No raw hex in components. */
export type SemanticColorToken =
  | 'background'
  | 'surface'
  | 'surfaceElevated'
  | 'textPrimary'
  | 'textSecondary'
  | 'accent'
  | 'accentStrong'
  | 'border'
  | 'danger'
  | 'success'
  | 'overlay'
  | 'disabled'
  | 'onAccent';

export type ThemeMode =
  | 'obsidian'
  | 'midnight'
  | 'amethyst'
  | 'forest'
  | 'ivory'
  | 'system';

export type ColorScheme = 'light' | 'dark';

export type TypographyRole = 'display' | 'heading' | 'body' | 'caption';

export type TypographyTokens = {
  fontFamily: string;
  fontSize: number;
  fontWeight: '400' | '500' | '600' | '700';
  lineHeight: number;
  letterSpacing: number;
};

export type RadiiTokens = {
  small: number;
  medium: number;
  large: number;
  pill: number;
};

export type SpacingTokens = {
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  bottomTabInset: number;
  maxContentWidth: number;
};

/** Flat color tokens plus the shared scales, so `tokens[type]` works for colors. */
export type ThemeTokens = Record<SemanticColorToken, string> & {
  name: string;
  scheme: ColorScheme;
  typography: Record<TypographyRole, TypographyTokens>;
  radii: RadiiTokens;
  spacing: SpacingTokens;
};

export type ConcreteTheme = {
  name: string;
  scheme: ColorScheme;
  colors: Record<SemanticColorToken, string>;
};

export type SystemTheme = {
  name: string;
  scheme: 'system';
  lightScheme: 'ivory';
  darkScheme: 'obsidian';
};

export type ThemeDefinition = ConcreteTheme | SystemTheme;

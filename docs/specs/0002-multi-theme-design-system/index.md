# 0002. Multi-theme design system

**Date**: 2026-12-18
**Status**: In Progress

## Summary

A complete 6-theme design system replacing the current minimal light/dark mode. Implements six themes (Obsidian Gold, Midnight Blue, Amethyst, Forest, Light Ivory, System) with 13 semantic color tokens, typography roles, radii scale, and spacing scale. Theme preference persists in `app_settings` table, System theme follows OS appearance instantly, and all token pairs must pass WCAG 2.2 AA contrast (build fails if not). Full migration from existing `Colors`/`useTheme`/`ThemedView`/`ThemedText` in one pass.

## Requirements

**User stories**:
- As a user, I want to choose from six distinct visual themes so the app feels personal and premium
- As a user, I want the System theme to follow my OS light/dark setting automatically
- As a user, I want my theme choice to persist across app restarts
- As a developer, I want semantic tokens so I never hardcode colors in feature components
- As a developer, I want contrast failures to fail the build so accessibility is enforced
- As a user with high contrast mode enabled, I want the app to remain readable

**Acceptance criteria**:
- **AC-1**: Six themes implemented (Obsidian Gold, Midnight Blue, Amethyst, Forest, Light Ivory, System) with all 13 color tokens, typography roles, radii scale, spacing scale matching data.json exactly
- **AC-2**: `ThemeProvider` wraps app root; provides resolved tokens, current mode, OS scheme, and setter
- **AC-3**: `useTheme()` returns full resolved token object; `useColorScheme()` returns OS scheme; `useThemeMode()` returns user preference; `setThemeMode(mode)` writes settings then changes theme instantly; `applyThemeMode(mode)` changes Context only, with no settings write, for callers that already persisted the mode per spec 0005
- **AC-4**: Theme preference persisted in `app_settings` table (key `theme`); survives app restart; defaults to `obsidian` on first install
- **AC-5**: System theme resolves to Light Ivory (light OS) or Obsidian Gold (dark OS); updates immediately when OS appearance changes; preference remains `system`
- **AC-6**: Theme switch is instant (no restart, no navigation reset, no layout jump); works with modals open
- **AC-7**: All semantic token foreground/background pairs pass WCAG 2.2 AA (4.5:1 normal text, 3:1 large text/UI graphics); CI fails if any pair fails
- **AC-8**: `ThemedView` and `ThemedText` updated to consume semantic tokens (e.g., `surface`, `textPrimary`, `accent`) not raw colors
- **AC-9**: Zero hardcoded colors in feature components (all color via semantic tokens)
- **AC-10**: Migration from old `Colors`/`useTheme` complete; old exports removed
- **AC-11**: Contrast test utility exported for CI; runs on all 6 themes × required pairs
- **AC-12**: Reduced motion respected; dynamic type supported; no color-only indicators; high contrast OS mode handled
- **AC-13**: `setThemeMode` updates Context only after `SettingsRepository.setSetting` resolves (no optimistic UI mismatch); `applyThemeMode` does not write settings and is used only after another owner has persisted the mode
- **AC-14**: `resolveTheme` handles `null` colorScheme (first render) by defaulting to light
- **AC-15**: Contrast test runs on both concrete themes System resolves to (Ivory and Obsidian), not just 6 explicit themes

## Decision

**Chosen option**: Option 1: React Context + hooks + SQLite persistence

Build a custom `ThemeProvider` using React Context, distribute resolved tokens via `useTheme()` hook, persist preference in `app_settings` via `SettingsRepository`, implement System theme resolution with `useColorScheme` listener, and write contrast test utility that runs in CI.

**Implementation skills**: `audit` (`.agents/skills/audit/`): project conventions and stack rules

## Feature design

**Data model sketch**:
- No new tables. Uses existing `app_settings` table:
  - `key` = `'theme'` (TEXT PRIMARY KEY)
  - `value` = `'obsidian' | 'midnight' | 'amethyst' | 'forest' | 'ivory' | 'system'`
  - `updated_at` = ISO timestamp
- In-memory: resolved `ThemeTokens` object (all 13 colors + typography + radii + spacing)

**Token definitions (frozen, source of truth from data.json)**:
| Category | Token names | Type |
|---|---|---|
| **Color (13)** | `background`, `surface`, `surfaceElevated`, `textPrimary`, `textSecondary`, `accent`, `accentStrong`, `border`, `danger`, `success`, `overlay`, `disabled`, `onAccent` | `string` (hex) |
| **Typography** | `display`, `heading`, `body`, `caption` | `{ fontFamily, fontSize, fontWeight, lineHeight, letterSpacing }` |
| **Radii** | `small`, `medium`, `large`, `pill` | `number` (px) |
| **Spacing** | `xs`, `sm`, `md`, `lg`, `xl`, `xxl`, `bottomTabInset`, `maxContentWidth` | `number` (px) |

**Contrast test pairs (required, all must pass WCAG 2.2 AA)**:
| Foreground | Background | Min ratio | Text size |
|---|---|---|---|
| `textPrimary` | `background` | 4.5:1 | normal |
| `textSecondary` | `background` | 4.5:1 | normal |
| `textPrimary` | `surface` | 4.5:1 | normal |
| `textSecondary` | `surface` | 4.5:1 | normal |
| `textPrimary` | `surfaceElevated` | 4.5:1 | normal |
| `onAccent` | `accent` | 4.5:1 | normal |
| `onAccent` | `accentStrong` | 4.5:1 | normal |
| `textPrimary` | `accent` | 3:1 | large/UI |
| `danger` | `surface` | 4.5:1 | normal |
| `success` | `surface` | 4.5:1 | normal |
| `disabled` | `surface` | 3:1 | UI graphic |
| `border` | `surface` | 3:1 | UI graphic |

These 12 pairs cover all meaningful foreground/background combinations in the app.

**State transitions**:
- App start → read `theme` from settings → resolve to tokens → provide via Context
- User selects theme → `setThemeMode(mode)` → write to settings → Context updates → all consumers re-render
- Caller persists the mode elsewhere → `applyThemeMode(mode)` → Context updates without a second settings write → all consumers re-render
- OS appearance changes (System mode) → `useColorScheme` fires → Context re-resolves → consumers re-render (preference unchanged)

**API surface**:
| Function / Component | Key inputs | Key outputs | Notes |
|---|---|---|---|
| `ThemeProvider` | `children`, `initialMode?` | Context provider | Wraps app root in `_layout.tsx` |
| `useTheme()` | — | `ThemeTokens` | Full resolved token object |
| `useColorScheme()` | — | `'light' \| 'dark'` | OS scheme (Expo's hook) |
| `useThemeMode()` | — | `ThemeMode` | User preference: `obsidian` \| `midnight` \| `amethyst` \| `forest` \| `ivory` \| `system` |
| `setThemeMode(mode)` | `ThemeMode` | `Promise<void>` | Updates settings, then Context (AC-13) |
| `applyThemeMode(mode)` | `ThemeMode` | `void` | Updates Context only, no settings write, used after an external owner persists the mode (spec 0005) |
| `ThemedView` | `type?: SemanticColorToken`, `style` | `View` | `backgroundColor: tokens[type]` |
| `ThemedText` | `type?: TextVariant`, `themeColor?: SemanticColorToken`, `style` | `Text` | `color: tokens[themeColor]` |
| `tokens` | — | `ThemeTokens` | Raw token object (escape hatch) |
| `contrastTest` | — | `TestResults` | CI utility: all pairs pass/fail |
| `useHighContrast()` | — | `boolean` | True if OS high contrast/increase contrast enabled |

**Value sourcing**:
| Action | Value produced | Source |
|---|---|---|
| `ThemeProvider` init | resolved `ThemeTokens` | `THEME_DEFINITIONS[mode]` + `useColorScheme()` for System (defaults to light if null, AC-14) |
| `setThemeMode` | updated Context | `await SettingsRepository.setSetting('theme', mode)` → re-resolve (AC-13) |
| `applyThemeMode` | updated Context | caller supplied mode → re-resolve, no settings write (spec 0005) |
| OS appearance change | new resolved tokens | `useColorScheme()` listener → re-resolve with same `mode === 'system'` |
| `useTheme()` | token object | Context value (resolved tokens) |
| `useThemeMode()` | user preference | Context value (raw mode from settings) |
| `contrastTest` | pass/fail per pair | `THEME_DEFINITIONS` + `wcag-contrast` package (not custom math) |
| `useHighContrast()` | boolean | `useAccessibilityInfo()` listener (highContrast on iOS, increaseContrast on Android) |

**Key invariants**:
- `mode` stored in settings is always one of 6 valid values
- System mode always resolves to a concrete theme (never `system` in resolved tokens)
- Resolved tokens always contain all 13 color keys + typography + radii + spacing
- Theme switch never unmounts/remounts app root (Context value updates in place)
- Contrast test runs on all 6 explicit themes PLUS both concrete themes System resolves to (Ivory for light, Obsidian for dark) (AC-15)
- No component imports raw hex colors — all via `useTheme()` or `ThemedView`/`ThemedText` props
- `setThemeMode` never leaves UI in a state that doesn't match persisted settings (AC-13)
- `resolveTheme('system', null)` returns Light Ivory tokens (AC-14)

**Security model**:
- No authentication, no network, no secrets
- Theme preference is local user preference only

**Configuration required**: None

**Critical test scenarios** (each maps to an acceptance criterion):
- Happy path: all 6 themes render correctly with correct tokens, verifies **AC-1**
- Happy path: `setThemeMode` cycles through all 6, UI updates instantly, verifies **AC-3**, **AC-6**
- Happy path: System theme with OS light → Ivory tokens; OS dark → Obsidian tokens, verifies **AC-5**
- Persistence: app restart reads `obsidian` from settings, renders Obsidian, verifies **AC-4**
- Persistence: first launch (no settings) defaults to Obsidian, verifies **AC-4**
- Modal open: theme change updates modal content without dismiss, verifies **AC-6**
- Navigation: theme change during navigation preserves stack, verifies **AC-6**
- Contrast: CI test passes for all 12 required pairs on all 6 explicit themes + Ivory + Obsidian (AC-15), verifies **AC-7**, **AC-11**
- Contrast: CI uses `wcag-contrast` package, not custom math
- Race: `setThemeMode` → DB write fails → UI unchanged (Context not updated), verifies **AC-13**
- Startup: `resolveTheme('system', null)` returns Ivory tokens, verifies **AC-14**
- High contrast: `useHighContrast()` returns true when OS setting enabled; tokens adjusted or high-contrast variant applied, verifies **AC-12**
- Migration: no `Colors` import remains; all components use semantic tokens, verifies **AC-8**, **AC-9**, **AC-10**
- Accessibility: reduced motion respected, dynamic type works, no color-only state, verifies **AC-12**
- Asset audit: `grep -r "#[0-9a-fA-F]\{3,8\}" src --include="*.tsx" | grep -v theme` returns zero matches, verifies **AC-9**

## Build plan

1. [x] Create `src/theme/tokens.ts` — type definitions (`ThemeMode`, `ColorScheme`, `ThemeTokens`, `SemanticColorToken`, `TypographyTokens`, `RadiiTokens`, `SpacingTokens`), satisfies **AC-1**
2. [x] Create `src/theme/themes.ts` — `THEME_DEFINITIONS` constant (6 themes, all tokens from data.json), satisfies **AC-1**
3. [x] Create `src/theme/resolveTheme.ts` — `resolveTheme(mode, colorScheme)` returns `ThemeTokens`; System maps to Ivory/Obsidian; defaults to light if colorScheme null, satisfies **AC-5**, **AC-14**
4. [x] Create `src/theme/contrast.ts` — `testAllContrast()` utility using `wcag-contrast` package; required token pairs list (12 pairs); runs on 6 explicit themes + Ivory + Obsidian, satisfies **AC-7**, **AC-11**, **AC-15**
5. [x] Create `src/theme/ThemeProvider.tsx` — Context + Provider, reads settings on mount, subscribes to `useColorScheme` + `useAccessibilityInfo`, exposes `setThemeMode` (awaits DB write before Context update), satisfies **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-6**, **AC-12**, **AC-13**
6. [x] Create `src/theme/useTheme.ts` — `useTheme()`, `useColorScheme()`, `useThemeMode()`, `setThemeMode()`, `applyThemeMode()`, `useHighContrast()` hooks, satisfies **AC-3**, **AC-12**, **AC-13**
7. [x] Create `src/theme/index.ts` — barrel exports, satisfies **AC-1**
8. [x] Update `src/components/themed-view.tsx` — consume semantic tokens via `useTheme()`, remove `ThemeColor` type, satisfies **AC-8**, **AC-9**
9. [x] Update `src/components/themed-text.tsx` — consume semantic tokens via `useTheme()`, remove `ThemeColor` type, satisfies **AC-8**, **AC-9**
10. [x] Update `src/app/_layout.tsx` — wrap with `ThemeProvider`, remove `ThemeProvider` from `expo-router`, satisfies **AC-2**, **AC-10**
11. [x] Delete `src/constants/theme.ts` — old `Colors`, `Spacing`, `Fonts`, `BottomTabInset`, `MaxContentWidth` (move constants to tokens), satisfies **AC-10**
12. [x] Update all feature components — replace `useTheme`/`ThemedView`/`ThemedText` imports from new paths, verify no hardcoded colors, satisfies **AC-9**, **AC-10**
13. [x] Add contrast test to CI — `npm run test:contrast` runs `testAllContrast()`, fails on any failure, satisfies **AC-7**, **AC-11**
14. [x] Asset audit — `grep -r "#[0-9a-fA-F]\{3,8\}" src --include="*.tsx" | grep -v theme` returns zero matches, satisfies **AC-9**
15. Manual QA matrix — test all 6 themes × System light/dark × restart × modal open × navigation × high contrast mode, satisfies **AC-6**, **AC-12** (deferred to `/check verify`, needs a device)

## Consequences

**Positive**:
- Complete design system matching spec exactly
- System theme behaves correctly (instant OS sync, preference preserved)
- Contrast enforced in CI — no accessibility regressions (uses `wcag-contrast`)
- Semantic tokens eliminate hardcoded colors (asset audit enforces)
- Integrates with existing SQLite settings layer
- High contrast OS mode supported via `useAccessibilityInfo`
- Race-free `setThemeMode` (DB write before Context update)
- Minimal dependencies (pure React + Expo + `wcag-contrast`)

**Negative / tradeoffs**:
- Custom implementation (more code than library)
- Must maintain contrast test utility
- Full migration in one pass = larger PR, higher review burden
- 13 color tokens per theme = more design decisions to validate
- `wcag-contrast` adds ~2KB to bundle

**Neutral**:
- `BottomTabInset`, `MaxContentWidth` move to tokens/spacing (no longer in `constants/theme.ts`)
- `Fonts` platform select moves to `TypographyTokens`
- Old `ThemedView` `type` prop changes from `ThemeColor` to `SemanticColorToken`
- System contrast tested on both concrete resolved themes (Ivory + Obsidian)

## Follow-up

- [x] If contrast fails on data.json values, adjust hex values and update data.json
- [ ] Consider adding `themeChange` event emitter for analytics (post-v1)
- [ ] Design review: validate all 6 themes visually on device before merge
- [ ] Define high-contrast token variants (or contrast boost algorithm) if base tokens fail in high contrast mode
- [ ] Memoization audit: ensure all theme consumers use `React.memo` + `useMemo` to prevent layout thrash on theme switch

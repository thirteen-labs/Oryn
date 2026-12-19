# 0002. Multi-theme design system, rationale

Decision record for spec 0002. The build contract lives in `index.md`.

## Context

ORYN currently has a basic light/dark theme with only 5 color tokens (`text`, `background`, `backgroundElement`, `backgroundSelected`, `textSecondary`) consumed via `useTheme()` hook and `ThemedView`/`ThemedText` components. The master specification requires six complete themes with semantic tokens covering every UI surface (background, surface, elevated, text primary/secondary, accent, border, danger, success, overlay, disabled, onAccent), plus typography, radii, and spacing scales. Theme selection must be user-controllable, persist across restarts, default to Obsidian Gold, and System theme must react to OS appearance changes without losing the "System" preference. Contrast must meet WCAG 2.2 AA for all meaningful foreground/background pairs.

## Options considered

### Option 1: React Context + hooks + SQLite persistence (chosen)

`ThemeProvider` at app root, React Context for token distribution, custom hooks for consumption, `app_settings` table for persistence.

**Pros**:
- Native React pattern, no external dependencies
- Integrates with existing SQLite/settings architecture
- Full control over resolution logic (System theme, instant updates)
- Tree-shakeable, minimal bundle impact

**Cons**:
- More boilerplate than a library
- Must implement contrast testing ourselves

### Option 2: Theme library (NativeWind, Tamagui, Unistyles)

Use a styling/theme library that provides theming out of the box.

**Pros**:
- Less boilerplate, built-in utilities
- May include contrast tools

**Cons**:
- Adds significant dependency (bundle size, learning curve)
- System theme behavior may not match spec exactly
- Lock-in to library patterns
- Master spec prefers recommended Expo modules over third-party

### Option 3: CSS variables / StyleSheet only

Define themes as CSS variables (web) or StyleSheet objects (native), swap at root.

**Pros**:
- Simple, no Context needed
- Performant

**Cons**:
- No React integration for dynamic System theme resolution
- Harder to consume tokens in component logic (not just styles)
- Persistence requires separate mechanism
- Web-only CSS variables don't work on native

## Rationale

Custom Context + hooks gives full control over the System theme resolution (instant OS change reaction, preference preservation) and integrates cleanly with the existing SQLite settings layer. A theme library would add bundle weight and constrain the exact System behavior the spec requires. The token structure is fixed by data.json; a custom implementation maps 1:1 without adaptation layer. Full migration in one pass avoids dual-system maintenance burden — the current codebase is small (3 components, 1 hook).

## References

**Project sources**:
- `ORYN_Agentic_Development_Master_Spec.md` (sections 6, 6.1, 6.2, 6.3, 6.4, 6.5, 11.2)
- `data.json` (themes, spacingScale, radiusScale, typography, accessibility)
- `AGENTS.md` (Expo/React Native stack, prefer Expo modules)
- `docs/scope/scope.md` (feature 2: Multi-theme design system)

**Practices & standards**:
- React Context for global theme state
- Semantic design tokens (no raw colors in components)
- WCAG 2.2 AA contrast requirements
- System theme follows OS appearance
- `wcag-contrast` for contrast ratio calculation
- `useAccessibilityInfo` for high contrast mode detection

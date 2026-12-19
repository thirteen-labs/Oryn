# Verify: Multi-theme design system · spec 0002 · updated 2026-12-19

_Steps derived from spec 0002 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## Commands

- [x] `npx tsc --noEmit` → no project errors → AC-1
- [ ] `npx expo lint` → one warning in `src/components/onboarding/dob-step.tsx` (unused `Pressable`, a file outside this feature that appeared after the build). No errors or warnings in `src/theme/` or migrated components → AC-9
- [x] `npm run test:contrast` → all 12 pairs pass on six themes plus System light and dark → AC-7, AC-11, AC-15
- [x] Temporarily change one `data.json` color to a failing value and rerun `npm run test:contrast` → exits 1 with `FAIL obsidian onAccent/accent: 1.06 < 4.5` and `FAIL system(dark) onAccent/accent: 1.06 < 4.5`; file restored → AC-7
- [x] `npx expo export --platform ios --output-dir <temp>` → bundle succeeds, `entry-71f67be2e9f3271f87aa3697806ac402.hbc` produced → AC-1
- [x] Grep `src` for hex colors and for `constants/theme` or `hooks/use-theme` → zero matches → AC-9, AC-10

## Tokens and resolution

- [x] All six modes exist, color tokens and scales match `data.json` exactly → AC-1
- [x] `resolveTheme('system', 'light')` → Light Ivory tokens; `resolveTheme('system', 'dark')` → Obsidian Gold tokens → AC-5
- [x] `resolveTheme('system', null)` → Light Ivory tokens → AC-14
- [x] An explicit mode ignores the OS scheme; resolved tokens always carry all 13 colors plus typography, radii and spacing → AC-1

## Persistence and switching

- [ ] On first launch with no theme key, the app renders safely; after onboarding writes `obsidian`, a restart renders Obsidian → AC-4
- [ ] `setThemeMode('midnight')` writes `app_settings.theme` before Context updates. Force the settings write to fail and confirm the visible theme does not change → AC-13
- [ ] `applyThemeMode('forest')` changes Context with no settings write → AC-13
- [ ] Cycle through all six modes; each switch is instant with no restart, navigation reset or layout jump, including while a modal is open → AC-3, AC-6
- [ ] In System mode, flip the OS light/dark setting and confirm tokens follow immediately while the stored preference stays `system` → AC-5

## Accessibility

- [ ] Enable OS high contrast and confirm border and disabled tokens strengthen → AC-12
- [ ] Enable reduce motion and confirm entrance animations are suppressed → AC-12
- [ ] Increase dynamic type and confirm no clipping or color-only state → AC-12
- [ ] Device QA matrix: six themes × System light and dark × restart × modal open × navigation × high contrast → AC-6, AC-12

_The unchecked steps above need a device or emulator. `adb devices` was empty in this run, so they are blocked, not failed. No scope box was ticked._

## Acceptance-criteria coverage

- AC-1 tokens and scales · AC-2 provider · AC-3 hooks · AC-4 persistence · AC-5 System mapping · AC-6 instant switching · AC-7 contrast gate · AC-8 themed components · AC-9 no hardcoded colors · AC-10 old exports removed · AC-11 contrast utility · AC-12 accessibility · AC-13 write before Context · AC-14 null scheme · AC-15 System contrast cases

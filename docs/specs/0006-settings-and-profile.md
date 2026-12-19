# 0006. Settings and profile

**Date**: 2026-12-18
**Status**: Proposed

## Summary

Settings is one scrollable screen where you can review your profile, change reminders and theme, read how calculations and privacy work, and manage your data. It opens from the gear icon on the Dashboard header and uses the local profile and settings already stored on your device. Changing your date of birth shows the new Life Path before saving, updates future readings only, and leaves past readings exactly as saved. Reminder controls save your choices now and hand scheduling off to the later notifications feature through a small hook.

## Context

ORYN stores a single local profile and local settings, with no account and no network. Scope feature 8 needs a place where a person can see and change date of birth, see the Life Path number, control reminders, choose a theme, read the calculation method and privacy explanation, clear history, or delete all local data. Specs 0001, 0002, and 0003 already define the contracts this screen must follow: Life Path comes from the numerology core, theme comes from the theme provider and `app_settings`, and profile, history, and settings changes go through repositories.

Spec 0004 already reserves the Settings route at `/settings` and places a Settings gear in the Dashboard header. Spec 0005 already owns onboarding at `/onboarding` and the first run save. The notifications feature (scope feature 9) is planned but not designed yet, so Settings cannot own notification scheduling. The design must still make reminder controls useful now by saving preferences and permission state, while leaving one clear boundary for feature 9 to plug in later.

The main tensions are safety and clarity. Date of birth is personal data and affects Life Path and future Personal Day readings, so the change needs a preview and a clear confirmation. History deletion is destructive, so it needs confirmation and a result the user can understand. Reminder permission is controlled by the operating system, so the app must stay fully usable when permission is denied.

## Requirements

**User stories**:
- As a user, I want one place to see and change my profile and app preferences so I can manage Oryn without leaving the app
- As a user, I want to change my date of birth carefully so I understand how it affects my Life Path and future readings
- As a user, I want to control reminders and notification privacy so the app respects my attention and lock screen comfort
- As a user, I want to clear history or delete all my data with clear confirmation so I do not lose data by accident
- As a user, I want to read how calculations and privacy work so I can trust what the app is doing

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):
- **AC-1**: Dashboard header gear pushes `/settings` (route `src/app/settings.tsx`). Settings shows one scrollable screen with sections in this order: Profile, Daily Reminder, Appearance, About, Data Management. The screen uses spec 0002 tokens and themed components with zero hardcoded colors.
- **AC-2**: On load, Settings reads profile with `ProfileRepository.getProfile()`. If profile is `null`, replace to `/onboarding`. While loading, show a quiet loading state with no editable values. If the read fails, show a plain error state with a Retry action that reloads. Profile section shows the saved date of birth as a localized date derived from `LocalDate.parseKey(birth_date)` parts (not UTC parsing) and the Life Path number (read only). For Life Path values 11, 22, or 33 also show the word Master.
- **AC-3**: Tapping Date of Birth opens an edit modal or sheet with a calendar picker and a manual YYYY-MM-DD fallback. The picker uses local calendar parts and ignores time. Manual input must match `^\d{4}-\d{2}-\d{2}$` before parsing. Continue to preview stays unavailable until the date is valid. Cancel or dismiss keeps the current saved date of birth unchanged.
- **AC-4**: Date of birth validation recomputes today from device local date (`LocalDate.toLocalParts(new Date())`) at validation and again before save. It rejects future dates (later than today local date), years outside 1900 to 2100, and impossible calendar dates. Invalid input shows a plain inline error message. If the entered date is the same as the saved date, no write happens.
- **AC-5**: Before saving a new valid date of birth, the screen shows a preview step with old date of birth, new date of birth, new Life Path number calculated by `calculateLifePathNumber` from spec 0001, and this notice in plain words: "Past readings stay unchanged. Future readings will use your new Life Path." The preview has Back and Confirm change actions. Confirming calls `ProfileRepository.updateDateOfBirth(newDob)`. On success, Settings rereads profile and shows updated values immediately. On failure, stay in the edit flow, keep the entered date, keep old saved values, and show a plain error message.
- **AC-6**: Daily Reminder section shows an Enable Reminder toggle, a Reminder Time control, and a Notification Privacy control. Reminder Time defaults to 08:00, is disabled when reminders are off, and can be changed when reminders are on. Notification Privacy offers Reading content and Generic reminder (stored as `reading` or `generic`) and can be changed whether reminders are on or off.
- **AC-7**: When a user turns reminders on, Settings first explains in plain words that Oryn can send one daily reminder. It then checks current permission status and requests permission if needed. If permission is granted, Settings saves `reminder_enabled` true with the chosen time and privacy using `ProfileRepository.updateReminderSettings`, then awaits `NotificationScheduler.reconcile()`. If permission is denied, undetermined, blocked, or the request throws, Settings keeps reminders off, saves `reminder_enabled` false, and shows a calm message with an action to open system settings.
- **AC-8**: When reminders are turned off, Settings saves `reminder_enabled` false and awaits `NotificationScheduler.reconcile()`. When reminders are enabled, changing time or privacy saves the new values then awaits `reconcile()`. When reminders are off, changing privacy saves the preference but does not request permission and does not call `reconcile()`. On save or reconcile failure, show a plain error and keep the last saved values as the source of truth.
- **AC-9**: Appearance section shows six theme choices in this order: Obsidian Gold (`obsidian`), Midnight Blue (`midnight`), Amethyst (`amethyst`), Forest (`forest`), Light Ivory (`ivory`), System (`system`). Selecting a theme uses `setThemeMode` from spec 0002 and updates the app immediately. The current selection is visible with text and an accessibility selected state, not color alone.
- **AC-10**: About section shows Calculation Methodology and Privacy and Data as expandable sections on the same screen. Both start collapsed, work independently, and announce expanded or collapsed state. Methodology explains that Oryn uses Day Energy, Universal Energy, and Personal Day Energy from local calendar numbers and your date of birth, and that readings are for reflection, not prediction. Privacy explains that date of birth and readings stay on this device, there is no account, and no network is required. App Version is shown as read only using `Constants.expoConfig?.version ?? Constants.nativeApplicationVersion ?? "unknown"`.
- **AC-11**: Data Management shows Clear history and Delete all data as destructive actions. Clear history asks for confirmation; if confirmed it calls `DailyHistoryRepository.clearHistory()`, which removes all saved daily history rows (including today). It keeps profile and settings, stays on Settings, and shows a success message. Dashboard will recreate today's reading on next load when needed. If it fails, data remains unchanged and a plain error message is shown.
- **AC-12**: Delete all data asks for confirmation with a warning that profile, history, and settings will be removed from this device. If confirmed it calls `ProfileRepository.clearAll()`. On success it resets local in memory app state used by this session (profile and settings caches) and resets navigation to `/onboarding` as the only route. After this, the app behaves like a fresh install with no local profile. If it fails, remain on Settings and show a plain error message.
- **AC-13**: While a save or destructive action is in progress, its controls are disabled to prevent double submit. On success or failure, controls return to a usable state. Errors are shown as plain text and raw database or validation object details are never shown.
- **AC-14**: The screen is accessible: section titles are readable by screen reader, controls have labels and roles, touch targets are at least 44 by 44 points, expandable sections expose expanded state, large text does not clip, and reduced motion is respected. The DOB modal traps focus visually by platform modal behavior and returns focus to the Date of Birth row when closed.
- **AC-15**: Settings never sends data over a network, never logs date of birth or raw stored reading content, and never includes date of birth in notification text. Opening system settings uses the operating system settings link only.

## Options considered

### Option 1: One scrollable settings screen with small dialogs (chosen)

One route at `src/app/settings.tsx` with section cards and small dialogs or sheets for date of birth edit and destructive confirmations.

**Pros**:
- Easy to scan because all settings are in one place
- Matches the small number of settings in v1
- Keeps navigation simple and works well with the Dashboard header entry

**Cons**:
- The screen can become long as more settings are added later
- Long text needs expandable sections to avoid clutter

### Option 2: Settings list with separate detail screens

A main settings screen that pushes to separate screens for profile edit, methodology, and privacy.

**Pros**:
- More room for long explanations and future settings
- Each screen can be simpler on its own

**Cons**:
- More routes and navigation state for a small v1 feature
- Slower for common tasks like changing theme or reminder time

### Option 3: Put settings into onboarding style step screens

Use separate step like flows for editing profile and reminders.

**Pros**:
- Focused one task at a time

**Cons**:
- Feels heavy for routine changes
- Conflicts with the user expectation that settings are quick to adjust

## Decision

**Chosen option**: Option 1: One scrollable settings screen with small dialogs

Settings is a single Expo Router screen at `src/app/settings.tsx`, opened from the Dashboard header gear. It reads data through repositories and theme hooks, uses small modal or sheet UI for date of birth editing and confirmation dialogs for destructive actions, and keeps methodology and privacy as expandable sections on the same screen. Reminder controls save preferences now and call a small notification scheduler interface that is a no-op until feature 9 provides the real implementation.

## Rationale

This feature is mostly a local control panel, not a complex multi step flow. A single screen makes the common actions fast: check Life Path, change theme, adjust reminder time, or read privacy notes. The risk of a long screen is handled by section grouping and expandable long text.

The date of birth flow needs more care than other fields because it changes numerology results. A preview plus confirm gives the user a clear moment to understand the impact before saving. The actual recalculation rule is already owned by spec 0003, which recalculates future rows only (`local_date > today`) and keeps past rows unchanged. That matches the chosen product behavior: today stays as saved, and future readings use the new Life Path.

Notifications are the one area with a cross feature dependency. Feature 9 owns scheduling, reconciliation, and notification content. Settings should not invent that logic now. Saving preferences and calling a narrow `reconcile()` hook keeps the boundary clean: Settings remains useful before feature 9, and feature 9 can plug in without redesigning the screen.

## Feature design

**Data model sketch**:
- No new tables or migrations. This feature reads and writes existing `user_profile`, `app_settings`, and `daily_history` through spec 0003 repositories.
- `user_profile` fields used: `birth_date`, `life_path_number`, `reminder_enabled`, `reminder_hour`, `reminder_minute`, `notification_privacy`, `updated_at`.
- `app_settings` key used: `theme` (source of truth for theme mode, default per spec 0003).
- `daily_history` is affected only by Clear history (`clearHistory()`) and Delete all data (`clearAll()` through profile repository).

**UI structure**:
- Route: `src/app/settings.tsx` (Stack screen, pushed from Dashboard header).
- Section 1 Profile: Date of Birth row (opens edit modal/sheet), Life Path Number row (read only).
- Section 2 Daily Reminder: Enable Reminder toggle, Reminder Time row (time picker, enabled only when reminders are on), Notification Privacy row (Reading content or Generic reminder).
- Section 3 Appearance: theme selector with 6 options and visible selected state.
- Section 4 About: Calculation Methodology expandable section, Privacy and Data expandable section, App Version read only row.
- Section 5 Data Management: Clear history destructive row, Delete all data destructive row.

**State transitions**:
- Screen load: `loading` -> `ready` or `loadError`. Load profile and current theme mode. If profile is `null`, replace to `/onboarding`.
- DOB edit: `idle` -> `editing` -> `preview` (shows old DOB, new DOB, new Life Path, notice) -> `saving` -> `saved` or `error`. Cancel returns to `idle` with no write. Same DOB means no write.
- Reminder toggle on: explain -> check/request permission -> granted => save enabled true + await `reconcile()`; denied/undetermined/blocked/error => save enabled false + show settings link message.
- Reminder toggle off: save enabled false + await `reconcile()`.
- Time change (enabled only): save through `updateReminderSettings` + await `reconcile()`.
- Privacy change: if enabled save + await `reconcile()`; if disabled save only.
- Clear history: confirm -> `clearing` -> success message or error.
- Delete all data: confirm -> `deleting` -> `clearAll()` success => reset local in memory state and reset navigation to `/onboarding`; failure => error message, remain on Settings.

**API surface**:
| Surface | Kind | Key inputs | Key outputs | Notes |
|---|---|---|---|---|
| `ProfileRepository.getProfile()` | read | none | `Promise<UserProfile \| null>` | Gate and initial values |
| `ProfileRepository.updateDateOfBirth(dob)` | write | `YYYY-MM-DD` | `Promise<void>` | Recalculates Life Path and future readings only (`local_date > today`) per spec 0003 |
| `ProfileRepository.updateReminderSettings(settings)` | write | `{enabled,hour,minute,privacy}` | `Promise<void>` | Persists reminder preferences |
| `ProfileRepository.clearAll()` | write | none | `Promise<void>` | Deletes profile, history, app settings, migrations rows per spec 0003 |
| `DailyHistoryRepository.clearHistory()` | write | none | `Promise<void>` | Clears reading history only |
| `useThemeMode()` / `setThemeMode(mode)` | read/write | `ThemeMode` | current mode / `Promise<void>` | Theme source of truth and instant apply per spec 0002 |
| `calculateLifePathNumber(dobParts)` | pure calc | `LocalDateParts` | `NumerologyNumber` | Preview only; no persistence |
| `LocalDate.parseKey` / date validation helper | pure validation | date string/parts | valid parts or error | Rejects future and invalid calendar dates |
| `NotificationScheduler.reconcile()` | boundary hook | none | `Promise<void>` | No-op until feature 9; save first, then await reconcile |
| `Linking.openSettings()` | OS link | none | `Promise<void>` | Used only when permission denied and user asks to open system settings |

**Value sourcing**:
| Action | Value produced | Source |
|---|---|---|
| Show DOB and Life Path | Current profile values | `ProfileRepository.getProfile()`; Master label when value is 11/22/33 |
| DOB display format | Human readable DOB | Localized format from `LocalDate.parseKey(birth_date)` parts |
| DOB preview Life Path | New Life Path number | `calculateLifePathNumber(LocalDate.parseKey(newDob))` |
| DOB validation | valid/invalid + reason | strict `YYYY-MM-DD` format, `LocalDate.parseKey`, year 1900-2100, today local date comparison |
| Save DOB | updated profile + future reading recalcs | `ProfileRepository.updateDateOfBirth(newDob)` (spec 0003 contract), then `getProfile()` reread |
| Reminder enabled state | on/off | toggle + notification permission result; stored by `updateReminderSettings` |
| Reminder time | hour/minute | native time picker; default 08:00; disabled when reminders off |
| Notification privacy | `reading` or `generic` | user selection; stored by `updateReminderSettings` |
| Theme selection | selected mode | `useThemeMode()` and `setThemeMode()` |
| App version | version string | `Constants.expoConfig?.version ?? Constants.nativeApplicationVersion ?? "unknown"` |
| Clear history | empty history | `DailyHistoryRepository.clearHistory()` |
| Delete all data | fresh install state | `ProfileRepository.clearAll()` then in memory reset + navigation reset to `/onboarding` |
| Open system settings | OS settings screen | `Linking.openSettings()` |

**Key invariants**:
- Date of birth is stored only locally in `user_profile.birth_date` and is never logged or sent anywhere.
- DOB change never rewrites past `daily_history.result_json` rows and never changes today snapshot; only future rows (`local_date > today`) may be recalculated by spec 0003.
- Theme has one source of truth: `app_settings.theme` via spec 0002.
- Reminder permission denial never blocks app use and never leaves toggle shown as on.
- Delete all data removes profile, history, and settings before navigation to onboarding.
- Settings does not schedule notifications directly; it only stores preferences and calls the scheduler hook.

**Security model**:
- No auth, no network, no analytics, no remote services.
- DOB is personal data; do not log it, do not include it in route params, do not put it in notifications.
- Destructive actions require explicit confirmation.
- Errors shown to users are plain messages; raw storage or validation details stay out of the UI.

**Configuration required**: None. Uses existing Expo modules (`expo-notifications` permission API only when reminders are enabled, `expo-linking` for system settings, `expo-constants` for version display).

**Critical test scenarios** (each maps to an acceptance criterion):
- Happy path: open Settings from Dashboard gear, all sections render in order, verifies **AC-1**
- Happy path: load shows DOB (localized) and Life Path with Master label when applicable; missing profile routes to onboarding, verifies **AC-2**
- Happy path: DOB edit shows picker and manual fallback, valid date enables preview, verifies **AC-3**, **AC-4**
- Happy path: DOB preview shows old/new DOB, new Life Path and notice; confirm saves, rereads profile, updates UI, verifies **AC-5**
- Edge case: future DOB and invalid date (2026-02-30) rejected; same DOB makes no write; cancel leaves old DOB, verifies **AC-3**, **AC-4**
- Edge case: DOB save failure keeps old DOB and shows plain error, verifies **AC-5**, **AC-13**
- Happy path: enable reminders with permission granted saves settings and calls reconcile hook, verifies **AC-6**, **AC-7**, **AC-8**
- Edge case: permission denied keeps reminder off and shows system settings action, verifies **AC-7**, **AC-15**
- Happy path: theme selection updates immediately and persists through spec 0002, verifies **AC-9**
- Happy path: methodology/privacy expand and collapse; version shown, verifies **AC-10**, **AC-14**
- Happy path: clear history confirm removes history only (including today row) and stays on Settings, verifies **AC-11**
- Happy path: delete all data confirm clears data and resets navigation to onboarding, verifies **AC-12**
- Accessibility: labels, roles, 44pt targets, expand state announced, large text no clip, verifies **AC-14**

## Build plan

1. **Create Settings route and section layout** (AC-1, AC-2, AC-10, AC-13, AC-14, AC-15). Add `src/app/settings.tsx` as a Stack screen pushed from Dashboard header. Build scrollable section layout (Profile, Daily Reminder, Appearance, About, Data Management) using spec 0002 themed components and tokens. Add loading, load error retry, and missing-profile gate (replace to `/onboarding`). Keep all copy static and local.
2. **Add profile DOB edit flow** (AC-2, AC-3, AC-4, AC-5, AC-13, AC-14, AC-15). Build DOB row + edit modal/sheet with calendar picker and manual YYYY-MM-DD fallback. Validate local date (strict format, no future, 1900-2100, real calendar date). Show Life Path preview via `calculateLifePathNumber` and confirmation notice. Save with `updateDateOfBirth`, reread profile, and handle success/error states.
3. **Add reminder controls and permission boundary** (AC-6, AC-7, AC-8, AC-13, AC-14, AC-15). Build enable toggle, time picker, and privacy selector. Check/request notification permission only when enabling. Save via `updateReminderSettings`. Add `NotificationScheduler` no-op interface and call `reconcile()` after saved changes that affect scheduling. Show system settings action on denied permission.
4. **Add theme, about, and data management actions** (AC-9, AC-10, AC-11, AC-12, AC-13, AC-14, AC-15). Wire 6-option theme selector to `useThemeMode`/`setThemeMode`. Add expandable methodology/privacy content and read-only app version from Expo constants. Implement clear history confirmation/action and delete all data confirmation/action with in-memory reset and navigation reset to onboarding.

## Consequences

**Positive**:
- Gives users one clear place to manage profile, reminders, appearance, and data
- Makes DOB changes safe with preview and explicit confirmation
- Keeps reminder UI useful now without guessing feature 9 scheduling behavior
- Reuses existing core/theme/data contracts instead of adding new storage

**Negative / tradeoffs**:
- One screen holds several responsibilities, so the file must be split into small components to stay readable
- Reminder controls are partially complete until feature 9 implements real scheduling
- Delete all data relies on a full local reset path; if in memory state is missed, stale UI could appear until restart

**Neutral**:
- Settings owns preference editing; notifications feature owns actual scheduling
- Methodology and privacy copy will be static content in code for v1

## Follow-up

- [ ] Feature 9 (Daily local notifications) should implement `NotificationScheduler.reconcile()` and connect it to reminder settings and app lifecycle.
- [ ] Add a root level profile gate if future routes need protection beyond Dashboard's current gate (noted by spec 0005).
- [ ] Consider moving DOB picker/manual entry into a shared component reused by onboarding and settings.
- [ ] Add tests when project test setup exists (deferred by project decisions for earlier features).
- [ ] Align upstream contracts called out by cross check: theme default (`obsidian` vs `system`) across specs 0002/0003/0006, data-layer read behavior for corrupt rows (no logging/delete), and DOB future-row recalculation details in spec 0003 (public calculation path, version/timestamp mapping, corrupt future row handling).

## References

**Project sources**:
- `docs/scope/scope.md` (feature 8: Settings & profile)
- `ORYN_Agentic_Development_Master_Spec.md` (sections 7.5, 8.3, 9.1, 9.3, 12)
- `docs/specs/0001-numerology-core-engine/index.md` (Life Path calculation contract)
- `docs/specs/0002-multi-theme-design-system/index.md` (theme tokens, provider, `setThemeMode`)
- `docs/specs/0003-local-data-layer/index.md` (Profile/DailyHistory/Settings repositories, DOB change recalculation, clearAll)
- `docs/specs/0004-dashboard-todays-reading.md` (Settings route and header entry)
- `docs/specs/0005-onboarding-flow.md` (onboarding route and fresh-start return path)
- `data.json` (settingsContent, onboarding/profile fields, notification templates/options)
- `AGENTS.md` (Expo Router, Expo modules, local-first constraints)

**Practices & standards**:
- Local-first data handling and explicit destructive confirmations
- OS permission request only after user intent
- Accessibility labels, roles, and minimum touch targets

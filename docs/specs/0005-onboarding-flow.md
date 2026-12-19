# 0005. Onboarding flow

**Date**: 2026-12-18
**Status**: Proposed

## Summary

Onboarding is the first run path that turns a new install into a configured local profile. Six guided steps introduce the app, explain the three energies, collect a date of birth, reveal the Life Path, ask about a reminder, and let the user choose a theme. The theme choice changes only a local preview until the final save. Nothing is written until then, where the profile, theme, and first reading are saved together in one transaction, then the user moves to the dashboard. The flow stays local only, asks for notification permission without blocking, and reuses the calculation, theme, and data contracts from the earlier specs.

## Context

ORYN has no account system and no network. A new install has an empty local database, so the app needs a short first run path that explains what the readings are, collects the one personal value it needs, and leaves the device ready to show today reading. Scope feature 4 names that path: brand intro, a three energy explanation, a validated date of birth picker, a Life Path reveal, a reminder opt in, and a theme choice with Obsidian Gold as the default. The scope also rules out contacts, location, and unrelated permissions.

The flow sits on contracts that are designed but not yet built. Spec 0001 defines the pure numerology engine and the canonical energy meanings. Spec 0002 defines six themes, semantic tokens, the theme setter, and a context only apply path added by this spec. Spec 0003 defines the SQLite tables and repositories, including a single profile row and one immutable reading per local date. Spec 0004 makes Dashboard the home screen and sends a user with no profile to onboarding by replace navigation. This spec must name the route and the return path that spec 0004 asks for, and must not disturb the null profile gate that Dashboard currently owns.

Three tensions shape the decision. First, spec 0001 keeps Life Path calculation internal, but onboarding must derive Life Path from a date of birth. Second, spec 0003 groups the profile save and first reading save in one transaction but keeps the theme in a separate settings write, and spec 0002 `setThemeMode` writes settings before updating context, so onboarding needs one transaction across all three and a way to apply the theme in memory afterward without a second write. Third, spec 0003 falls back to System when no theme key exists, while scope feature 4 says the default is Obsidian Gold. Writing the chosen theme during onboarding resolves that difference, because the fallback only applies when no key was ever written.

> ⚠️ Premise note: This spec assumes the contracts in specs 0001, 0002, 0003 and 0004 as written, and each is still Proposed with no finished build. It also assumes spec 0004 keeps the no profile gate inside Dashboard for now, so onboarding is reached by replace navigation and returns by replace navigation with no reading passed along. Notification scheduling belongs to scope feature 9, so this flow only asks permission and stores the preference. Those assumptions are stated as constraints below, with follow up items for the root level gate and the notification handoff.

## Requirements

**User stories**:
- As a new user, I want a short guided introduction so I understand what the daily reading is before I am asked for personal data
- As a new user, I want to enter my date of birth once and see my Life Path so I know the reading is personal to me
- As a user who cares about privacy, I want my date of birth kept on my device and never shown in a notification
- As a user, I want to choose a reminder without being blocked if I decline the permission
- As a user, I want to pick a visual theme that suits me and have it remembered only after I finish
- As a developer, I want the profile, theme, and first reading written together so a failure cannot leave a half onboarded device

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):
- **AC-1**: On a device with no `user_profile` row, the app shows onboarding at the route `src/app/onboarding.tsx`, reached by replace navigation from Dashboard per spec 0004. No reading is shown before a profile exists, and onboarding is not shown again through this entry path once a profile exists
- **AC-2**: The flow shows exactly six steps in order: brand intro, three energy explanation, date of birth entry, Life Path reveal, reminder opt in, theme choice. The brand intro shows the Oryn wordmark, the flare mark, one short line about daily reflection, and a Begin action. No step is skippable
- **AC-3**: Every step has an in app back action to the previous step, and answers from earlier steps remain intact when the user returns to them. System back mirrors the in app action on steps `2` to `6`, is ignored while `saving`, and leaves step `1` to default exit. (basis: React Native `BackHandler` behavior)
- **AC-4**: If the app restarts before completion, onboarding starts again at step one with no restored answers. No profile, setting, or reading row is written before the final save
- **AC-5**: The explanation step names Day Energy, Universal Energy, and Personal Day Energy. For each it shows the canonical theme phrase from `ENERGY_DEFINITIONS[value].theme` and the one line meaning from `ENERGY_DEFINITIONS[value].meaning`, in that order, with no prediction language
- **AC-6**: The date of birth step uses the community native date picker with no `minimumDate` or `maximumDate` clamp. Continue stays disabled until the first picker change. The picker `Date` is converted from local calendar parts with time ignored, future means later than today local parts, and `LocalDate.parseKey` validates real calendar dates with years 1900 through 2100, including February 29 in leap years. Out of range years, future dates, and invalid dates such as February 30 are rejected inline, and cancel or dismiss keeps the previous value
- **AC-7**: The Life Path reveal step shows the number derived from the entered date of birth by `calculateLifePathNumber` from spec 0001, the matching canonical theme phrase from spec 0001, and a continue action. Master numbers 11, 22 and 33 stay unreduced and carry the word Master
- **AC-8**: The reminder step explains the value before asking for notification permission and offers two actions, “Remind me” and “Not now”. “Remind me” calls `requestNotificationPermissions()` and stores `reminder_enabled` true only on granted. Denied, undetermined, or a thrown error stores false and shows a calm note. “Not now” stores false with no prompt. Re entry shows the prior choice and does not prompt again unless “Remind me” is tapped. The step fixes `reminder_hour` at 8 and `reminder_minute` at 0, schedules no notification, and never blocks completion
- **AC-9**: The theme step shows six themes as swatches with a live preview of a sample card. Swatch and preview tokens come from `THEME_DEFINITIONS` and `resolveTheme` in spec 0002, with System resolved from the OS scheme. The step preselects Obsidian Gold and changes only local candidate state. `completeOnboarding` writes the chosen value to `app_settings.theme`, then spec 0002 applies it in memory through a context only method. A chosen System theme follows the OS appearance afterward
- **AC-10**: On completion the profile, theme setting, and first reading for the current local date are written in one transaction through the spec 0003 repository surface. Save is single flight and non interactive. The calculation and the transaction run inside one try. A failure leaves no partial profile, setting, or reading row, keeps step `6` on screen with every answer intact, shows a generic message rather than a raw database error, and offers Retry with a fresh local date snapshot
- **AC-11**: The first reading is calculated by `calculateDailyReading` from spec 0001 using a snapshot of local date parts taken for that save attempt and the Life Path derived once on the reveal step. `local_date` comes from `DailyReading.localDate`. No combined fourth number is created
- **AC-12**: After a successful save, onboarding navigates with replace to Dashboard at `src/app/index.tsx` and passes no reading, profile, or birth date object. Dashboard loads the saved snapshot through spec 0004 AC-1
- **AC-13**: Active step surfaces use spec 0002 tokens through `useTheme()` and themed components, with zero hardcoded colors in onboarding files. Candidate swatches and preview use `THEME_DEFINITIONS` and `resolveTheme` from spec 0002, not the active token set. No new image asset is added
- **AC-14**: The flow follows the accessibility rules from spec 0002: each step has a spoken title, controls have labels, touch targets are at least 44 by 44 points, large text does not clip or overlap, reduced motion is respected, and meaning never rests on color alone
- **AC-15**: The birth date is stored only in the local profile. It is never sent over a network, never written to a log, never included in notification text, never shown after the date step, and never passed as a route parameter
- **AC-16**: All onboarding copy, control labels, validation messages, the calm note, saving and error text, accessibility labels, and sample card content come from the copy and glyph checklist in the onboarding section of `design.md`. The flare mark is the named icon glyph recorded there, so meaning never comes from an unnamed asset

## Options considered

### Option 1: One screen with local step state (chosen)

A single Expo Router screen at `src/app/onboarding.tsx` holds the current step in local state and renders one of six step views. Back handling and the final save live in that screen, with presentational step views kept outside `src/app/` as `AGENTS.md` requires.

**Pros**:
- One route to reach from Dashboard and one route to leave after save, which matches the handoff spec 0004 asks for
- No navigation stack to configure, so step order is controlled in one place
- State lives only until completion, which fits the decision to restart from step one after a restart

**Cons**:
- System back must be intercepted explicitly because a single screen has no route history to unwind
- The route file carries the step state machine and save states beside rendering, so isolated unit testing takes a little more setup
- Six step views in one screen can grow large, so they must stay as small presentational components

### Option 2: One route per step

Each step is its own Expo Router screen inside an onboarding group, with stack navigation between them.

**Pros**:
- Each step is independently testable and the route names describe the flow
- Native back gestures come for free from the navigator

**Cons**:
- Six routes plus a group layout for a linear flow that must restart from step one anyway
- Back gestures can leave the flow at an arbitrary step after a restart, which conflicts with the chosen resume rule
- More surface for spec 0004 to navigate into and out of

### Option 3: Root level gate with a dedicated onboarding navigator

A gate in the root layout checks for a profile on launch and swaps the whole navigator for an onboarding navigator until the profile is saved.

**Pros**:
- No screen can show a reading before onboarding, even if a new screen is added later
- Centralises the null profile check instead of leaving it in Dashboard

**Cons**:
- Changes the root layout owned by the theme and data specs, and duplicates the gate that spec 0004 already owns
- Larger change for a single profile app where Dashboard is the only entry today
- Root navigation reset on save can disturb theme provider state and the saved snapshot load

## Decision

**Chosen option**: Option 1: One screen with local step state

Onboarding is a single screen at `src/app/onboarding.tsx` with six step views and local step state. It derives Life Path through the newly public helper from spec 0001, asks notification permission only on explicit opt in without scheduling, writes profile, theme, and first reading through one repository transaction from spec 0003, applies the saved theme in memory through the new context only method from spec 0002, then replaces to Dashboard with no parameters. (basis: your `AGENTS.md` routing rule, specs 0001 to 0004, and scope feature 4)

The three contract changes this decision needs are made in this spec set: spec 0001 exports `calculateLifePathNumber`, spec 0003 gains one `completeOnboarding` method that writes all three rows in one transaction, and spec 0002 gains `applyThemeMode` so a caller that already persisted the mode can update context without a second settings write. All are small additions to specs that are still Proposed and have no build behind them.

## Rationale

A linear first run flow with no saved progress does not need a navigator. One screen keeps the restart rule honest, because there is no route history to return to after a relaunch, and it gives spec 0004 exactly one destination to replace into and one destination to return to. System back is handled in screen state so it mirrors the visible Back action instead of escaping the flow. (basis: React Native `BackHandler` behavior, `AGENTS.md` routing rule, spec 0004)

Deriving Life Path in the core rather than in the screen keeps one source of truth for the formula. Spec 0001 already owns reduction and master number rules, so a second copy in onboarding would drift the moment those rules change. (basis: single source of truth for calculation formulas, spec 0001)

One transaction at the end follows directly from the local only promise. A device that fails mid save should look exactly like a device that never started, so the user can retry with the same answers. This is stronger than writing the profile first and recovering later, which would leave a profile with no theme or reading for Dashboard to patch. (basis: atomic writes for local first data, spec 0003)

Theme choice stays in local candidate state so `setThemeMode` cannot write a setting before the final save. After `completeOnboarding` succeeds, the context only apply method updates the active theme without a second database write. Failures to apply cannot roll back a save that already succeeded, and spec 0002 owns the visual resolution rules. (basis: atomic writes for local first data, spec 0002, spec 0003)

Obsidian Gold as the preselected theme resolves the wording difference between scope feature 4 and the System fallback in spec 0003. Since onboarding always writes a theme key, the fallback never runs for a completed first run. (basis: scope feature 4, specs 0002 and 0003)

## Feature design

**Data model sketch**:
No new tables, columns, or migrations. All three entities already exist in spec 0003 and are written only through its repositories.

| Entity | Key | Fields onboarding writes | Required or nullable |
|---|---|---|---|
| `user_profile` | `id` always 1 | `birth_date` as YYYY-MM-DD, `life_path_number`, `reminder_enabled`, `reminder_hour` 8, `reminder_minute` 0, `notification_privacy` as `generic`, `created_at`, `updated_at` | All required, one row only |
| `app_settings` | `key` | `theme` as one of the six spec 0002 modes, `updated_at` | Required, one row for this key |
| `daily_history` | `local_date` unique | First reading for the current local date through the spec 0003 mapping | All required, one row per date |

`user_profile` to `app_settings` is a one to one logical link on theme with no foreign key. `user_profile` to `daily_history` is one to many with no foreign key, because each snapshot carries its own Life Path number. `daily_history.local_date` is unique per local calendar date.

**Onboarding completion input**:
Spec 0003 types the final write as `completeOnboarding(input)` where `input` holds `profile` with `birthDate`, `lifePathNumber`, `reminderEnabled`, `reminderHour`, `reminderMinute`, and `notificationPrivacy`, plus `theme` as a `ThemeMode` and `reading` as a `DailyReading`. The caller passes no timestamps and no `daily_history` key. The repository builds `birth_date` from the validated parts, takes `local_date` from `DailyReading.localDate`, and creates ISO UTC timestamps from one call time, all inside the single transaction.

**State transitions**:

Flow states: `step1` brand, `step2` explanation, `step3` date, `step4` reveal, `step5` reminder, `step6` theme, `saving`, `saveError`, `done`.

- Enter from Dashboard replace with no profile → `step1` with empty answers
- `stepN` forward → `stepN+1`, carrying entered answers in local state. `stepN` back through the in app action or system back → `stepN-1` with those answers intact. `step1` has no back action and leaves default exit to the platform
- `step3` starts with an untouched flag and Continue disabled. First picker change sets the flag and converts `Date` to local parts. Invalid or future parts keep Continue disabled with inline text. Cancel or dismiss keeps the previous value. Valid parts → `step4`, derive Life Path and show the canonical theme phrase
- `step5` “Remind me” requests permission and stores true only on granted. Denied, undetermined, or error stores false and shows the calm note. “Not now” stores false without a prompt. Either path moves to `step6`. Re entry shows the prior choice without a prompt
- `step6` swatch choice updates candidate theme state and preview only, with no write. Forward → `saving`, which is single flight and non interactive. Save ok → `done`, apply the candidate in memory through spec 0002, then replace to Dashboard. Save throws → `saveError`
- `saveError` keeps `step6` visible with a generic message. Retry → `saving` with the same answers and a fresh local date snapshot. Success → `done`
- System back during `saving` is ignored. System back on `saveError` returns to `step6` with answers intact
- App restart before `done` → `step1` with empty answers and no saved rows, because no write happens before the final save
- `done` → Dashboard at `src/app/index.tsx` by replace, with no reading, profile, or birth date in params

**API surface**:

| Surface | Kind | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| No profile gate from spec 0004 | navigation replace | none | `src/app/onboarding.tsx` | none, local single user | Dashboard owns this gate for now |
| `calculateLifePathNumber(dobParts)` from spec 0001 | internal pure call | `LocalDateParts` from the picker (req) | `NumerologyNumber`, masters preserved | none | core throw on invalid date parts |
| Date picker change | UI event | native `Date` value and untouched flag (req) | local date parts, inline validation text, Continue enabled state | none | future date, year out of range, invalid calendar date |
| Local date conversion from spec 0001 | internal pure call | `Date` from picker or device clock (req) | `LocalDateParts` from local calendar with time ignored | none | core throw on invalid input |
| `LocalDate.parseKey` and `LocalDate.formatKey` from spec 0001 | internal pure call | validated parts (req) | `YYYY-MM-DD` key and parsed parts | none | future date, year out of range, invalid calendar date |
| System back from React Native `BackHandler` | platform event | hardware back press | in app Back on steps `2` to `6`, ignored while `saving`, default exit on step `1` | none | none, event is handled in screen state |
| “Remind me” action | UI event plus platform call | explicit tap (req) | `requestNotificationPermissions()` status | runtime permission | denied, undetermined, or thrown error becomes false plus calm note |
| “Not now” action | UI event | explicit tap (req) | `reminder_enabled` false with no prompt | none | none |
| Candidate theme selection | UI event | one of six modes (req) | candidate mode and preview tokens from `THEME_DEFINITIONS` and `resolveTheme` | none | System resolved from OS scheme |
| `applyThemeMode(mode)` from spec 0002, added here | internal context call | one of six modes (req) | active context tokens after the save succeeds | none | failure does not undo saved data |
| `calculateDailyReading(parts, lifePathNumber)` from spec 0001 | internal pure call | local parts from the attempt snapshot and derived Life Path (both req) | `DailyReading` | none | core throw on invalid input, shown as a generic save error |
| `ProfileRepository.completeOnboarding(input)` from spec 0003, updated here | internal write | typed onboarding completion input (req) | `Promise<void>`, one transaction | none, local single user | any insert failure rolls back all three writes |
| Success navigation | navigation replace | none | Dashboard at `src/app/index.tsx` | none | route must exist, provided by spec 0004 |

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| Entry gate | whether to show onboarding | `ProfileRepository.getProfile()` returning null, gate owned by spec 0004 AC-5 |
| Step screen | step order, step titles, body copy and button labels | this spec AC-2 and the copy and glyph checklist in the onboarding section of `design.md` |
| Explanation step | canonical theme phrase and one line meaning | `ENERGY_DEFINITIONS[value].theme` and `.meaning` from spec 0001, in that order, no new dictionary |
| Date step | untouched flag and Continue enabled state | local picker state, first change sets the flag, per this spec AC-6 |
| Date step | birth date value | native picker `Date` converted by `LocalDate.toLocalParts` from spec 0001 with time ignored |
| Date step | bounds and inline message | `LocalDate.parseKey` calendar rules from spec 0001, future compared with `LocalDate.toLocalParts(new Date())`, message text from the `design.md` checklist |
| Date step | cancel or dismiss result | native picker event, previous value and flag kept, per this spec AC-6 |
| Reveal step | Life Path number | `calculateLifePathNumber(dobParts)` from spec 0001, computed once from the validated picker value and kept in local state |
| Reveal step | theme phrase and Master word | `ENERGY_DEFINITIONS[value].theme` from spec 0001 and membership in 11, 22, 33 per spec 0001 |
| Reminder step | `reminder_enabled` | explicit “Remind me” or “Not now” answer plus permission status mapping per this spec AC-8 |
| Reminder step | `reminder_hour` and `reminder_minute` | 8 and 0, fixed by this spec AC-8 and scope feature 9 default |
| Reminder step | `notification_privacy` | `generic`, fixed by this spec AC-8 and AC-15 |
| Reminder step | permission status and calm note | `expo-notifications` response, note text from the `design.md` checklist, never a stored date of birth |
| Theme step | selected candidate theme | swatch choice in local state, `obsidian` preselected per this spec AC-9 |
| Theme step | swatches and live preview tokens | `THEME_DEFINITIONS` and `resolveTheme` from spec 0002, System resolved by `useColorScheme` |
| Every step | active colors, type, spacing and radii | `useTheme()` tokens from spec 0002, zero hardcoded colors |
| Every step | copy, labels, accessibility text, sample card and glyphs | copy and glyph checklist in the onboarding section of `design.md` |
| Final save | attempt local date parts | `LocalDate.toLocalParts(new Date())` from spec 0001 at each save attempt, device local calendar |
| Final save | Life Path input | derived once on the reveal step and reused, never recomputed at save |
| Final save | `birth_date` key | `LocalDate.formatKey` from spec 0001 on the validated parts |
| Final save | first reading and `local_date` | `calculateDailyReading(parts, lifePathNumber)` from spec 0001, `local_date` from `DailyReading.localDate` |
| Final save | stored rows and timestamps | `completeOnboarding` through spec 0003 repositories in one transaction, ISO UTC timestamps owned by spec 0003 |
| Success | active theme after save | `applyThemeMode` from spec 0002, after `completeOnboarding` resolves |
| Success | Dashboard destination | route `src/app/index.tsx` from spec 0004, replace with no params |
| Success | displayed reading after return | Dashboard loads the saved snapshot through spec 0004 AC-1, onboarding displays none |

**Key invariants**:
- No database write of any kind before the final save succeeds
- Theme swatch choice writes nothing, and `completeOnboarding` is the only database writer in this flow
- All three final writes share one transaction and roll back together, so a failed save leaves no profile, no theme key, and no reading
- Save is single flight and non interactive, so a double tap cannot start a second write
- One profile only, enforced by spec 0003 `CHECK id = 1` and repository logic
- One reading per local date, enforced by spec 0003 UNIQUE on `local_date`
- Life Path comes only from spec 0001, is derived once on the reveal step, and is reused at save
- Master numbers stay unreduced everywhere in the flow
- No notification scheduling call exists in this flow, and no birth date or Life Path appears in notification text
- Platform back mirrors the in app step Back and cannot skip a step while saving
- No root level gate is added in this spec; Dashboard keeps the null profile check from spec 0004
- Birth date never appears in a route param, a log, or a message shown after the date step

**Security model**:
No accounts, no network, no secrets, no remote push. The device owner is the only user. Birth date is private local data and gets the strictest handling here: written to the local profile only, never logged, never transmitted, never shown after the date step, never passed in navigation, and never used in notification text. Permission is requested at runtime only after an explicit opt in with a plain explanation, and denial is non fatal. At rest protection stays as spec 0003 states it, app private local storage with no encryption claim. No compliance standard applies to this flow beyond the local data rules already recorded.

**Configuration required**: None. Notification permission is a runtime prompt, not a build setting.

**Critical test scenarios** (each maps to an acceptance criterion in Requirements):
- Happy path: new install, six steps in order, profile and theme and first reading saved once, theme applied in memory, replace to Dashboard showing the saved snapshot, verifies **AC-1**, **AC-2**, **AC-5**, **AC-7**, **AC-9**, **AC-10**, **AC-11**, **AC-12**, **AC-16**
- Happy path: Master Life Path from a date that reduces to 11, 22, or 33 shows unreduced with the word Master, verifies **AC-7**
- Date pipeline: Continue stays disabled while untouched, years 1899 and 2101 are rejected inline, February 30 is rejected by `LocalDate.parseKey`, February 29 in a leap year is accepted, a future date is rejected against local parts, and cancel keeps the previous value, verifies **AC-6**
- Navigation: back from each step through the in app action and system back returns to the previous step with earlier answers intact, verifies **AC-3**
- Restart: force stop before the final save, relaunch, and confirm the flow starts at step one with no saved rows, verifies **AC-4**
- Reminder matrix: “Not now” stores false with no prompt, granted stores true, denied and undetermined and a thrown error each store false with the calm note, and re entry does not prompt again, verifies **AC-8**
- Theme write: swatch choice changes preview only with no setting row, a save failure leaves no theme key, and success applies the candidate in memory, verifies **AC-9**, **AC-10**, **AC-13**
- Save safety: double tap starts one write only, a core calculation throw shows a generic error, step `6` stays visible, and Retry after a local date change uses a fresh local date snapshot, verifies **AC-10**, **AC-11**
- Failure: make the final transaction throw, confirm no profile, no theme key, and no reading row exist, all answers stay on screen, and Retry with the same answers succeeds, verifies **AC-10**
- Privacy: code pass finds no birth date in logs, route params, or notification text, and no network call in the flow, verifies **AC-15**
- Access: screen reader speaks each step title and control, large text does not clip, 44 by 44 point targets, reduced motion honored, verifies **AC-14**
- Copy sweep: every visible string and the flare glyph match the `design.md` checklist, and candidate preview restyles without using active tokens only, verifies **AC-13**, **AC-16**

## Build plan

Ordered as a Tracer Bullet (project default from `docs/scope/scope.md`): establish the design source, stand up a thin end to end thread from entry through date entry, Life Path, one transaction, and return to Dashboard, then thicken the explanation, reminder, theme preview, access, and privacy layers around it. No schema work, since the target model already lives in spec 0003 and this spec changes no table.

1. Extend `design.md` with the six onboarding screens and a copy and glyph checklist using its existing tokens and components. Record exact strings for titles, body copy, Begin and Continue labels, validation messages, the calm note, saving and error text, accessibility labels, sample card content, and the named flare glyph, satisfies **AC-2**, **AC-13**, **AC-16**
2. Add `src/app/onboarding.tsx` with the six step state machine, in app and system back handling, step shell, and the date entry step with the native picker, untouched flag, local parts conversion, and `LocalDate.parseKey` validation. Keep step views outside `src/app/` in `src/components/onboarding/`, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-6**, **AC-16**
3. Wire the Life Path reveal to `calculateLifePathNumber` from spec 0001, the canonical theme phrase, and the Master word. Keep the derived value in local state for the final save, satisfies **AC-5**, **AC-7**
4. Wire the reminder step with the value explanation, the “Remind me” and “Not now” actions, the full permission status mapping, fixed time, non blocking calm note, and no scheduling call, satisfies **AC-8**
5. Wire the theme step with six swatches, a live sample card preview from `THEME_DEFINITIONS` and `resolveTheme`, Obsidian Gold preselected, and local candidate state only. Add `applyThemeMode` to spec 0002 so the saved mode can be applied in memory after success, satisfies **AC-9**, **AC-13**
6. Add `completeOnboarding` to `ProfileRepository` per the updated spec 0003 typed input and call it from the final step so profile, theme, and first reading save in one transaction. Make save single flight, compute reading and transaction in one try, use a fresh local date snapshot per attempt, show a generic error, and keep all answers for Retry, satisfies **AC-10**, **AC-11**
7. Wire success navigation with replace to `src/app/index.tsx` and no params, apply the candidate theme in memory through spec 0002, then confirm Dashboard loads the saved snapshot through spec 0004 AC-1, satisfies **AC-1**, **AC-12**
8. Finish access behavior: spoken step titles and control labels, 44 by 44 point targets, large text layout, reduced motion, and meaning in text rather than color, satisfies **AC-14**
9. Run the privacy sweep: no birth date in logs, route params, or notification text, no network call, and no raw database error on screen, satisfies **AC-15**
10. Install the two new packages with `npx expo install @react-native-community/datetimepicker expo-notifications` since this project has no `bun.lock`, then verify with `npx expo lint` and `npx tsc --noEmit` per `AGENTS.md` and walk the flow on a device build including permission denial and Retry, satisfies **AC-6**, **AC-8**, **AC-10**, **AC-14**

## Consequences

**Positive**:
- One route in and one route out, which gives spec 0004 the exact handoff it asked for
- No writes before the final save, so a restart or abandoned flow leaves a clean device
- One transaction for profile, theme, and first reading, so Dashboard always finds a complete first run state
- Theme preview stays honest because candidate tokens come from all theme definitions, not the active theme
- Life Path and all meaning text come from spec 0001, so onboarding and the reading cannot disagree
- Permission denial is a normal path, not an error path
- No new image assets and no new visual language, since `design.md` and spec 0002 supply everything

**Negative / tradeoffs**:
- The route file carries the step machine and save states, which makes isolated unit testing harder than one route per step
- System back needs explicit interception, which adds a little platform code to the screen
- Adding `completeOnboarding` to `ProfileRepository` widens that repository beyond pure profile rows, but keeps SQL out of the screen as spec 0003 requires
- Exposing `calculateLifePathNumber` from spec 0001 grows the public core surface by one function, which is simpler than duplicating the formula
- Adding `applyThemeMode` to spec 0002 grows the theme surface by one hook, which avoids a second settings write during onboarding
- The community date picker is a native module, so a development build may be needed if it is not bundled in the current Expo Go
- Six step views plus a live theme preview add UI work before the first reading is visible
- Restart from step one throws away answers after an interruption, which is the deliberate cost of keeping onboarding stateless

**Neutral**:
- Dashboard keeps the no profile gate. A root level gate can be centralised later without changing the null profile contract in spec 0004
- Notification scheduling stays with scope feature 9. This flow only asks permission and stores the preference
- Obsidian Gold is written during onboarding, so the System fallback in spec 0003 only applies to devices that never completed onboarding
- The flare mark uses a named glyph from the `design.md` checklist instead of an image file
- No environment variable or third party account is needed

## Follow-up

- [ ] Design review the six onboarding screens and freeze the copy and glyph checklist on a physical device before merge, since `design.md` is extended rather than pulled from a design tool
- [ ] Confirm whether the community date picker is bundled in the current Expo Go; if not, use a development build per `AGENTS.md`
- [ ] When scope feature 9 lands, confirm it reuses the stored `reminder_enabled` and time and does not ask permission a second time
- [ ] Consider moving the no profile gate from Dashboard to the root layout as the app gains more entry screens, keeping the null profile contract from spec 0004
- [ ] Order tests through `/test` for the date pipeline, permission matrix, rollback, restart, and save safety cases in the Critical test scenarios, since the Beta workflow expects a test stage after build
- [ ] If step views grow large, extract them into separate files under `src/components/onboarding/` without changing the single route contract
- [ ] Track the three contract changes made here: spec 0001 exports `calculateLifePathNumber`, spec 0003 has `completeOnboarding` with a typed input, and spec 0002 has `applyThemeMode`

## References

**Project sources**:
- `AGENTS.md` (Expo and React Native stack, Expo Router, `npx expo install`, lint and typecheck rules)
- `design.md` (tokens, components, channels, screen patterns and the onboarding copy and glyph checklist)
- `docs/scope/scope.md` (feature 4 Onboarding flow, Tracer Bullet build approach, Beta workflow)
- `spec 0001` (pure numerology core, canonical themes, local date rules)
- `spec 0002` (six themes, semantic tokens, theme setter, context only apply path and accessibility rules)
- `spec 0003` (SQLite tables, repositories, single transaction writes)
- `spec 0004` (Dashboard no profile gate and the return path after onboarding)

**Practices & standards**:
- Local first personal data handling with no network and no logging of private values
- Runtime permission after an explicit opt in and a plain value explanation, with denial treated as a normal path
- Atomic final writes so a failure leaves no partial profile
- Single source of truth for calculation formulas
- System back interception with React Native `BackHandler`
- WCAG AA accessibility from spec 0002, including large text and reduced motion

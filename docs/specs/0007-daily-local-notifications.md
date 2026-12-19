# 0007. Daily local notifications

**Date**: 2026-12-18
**Status**: Proposed

## Summary

This feature adds one optional daily reminder notification, at a time the user picks (default 8:00 AM), using the Expo notifications module (the official Expo package for scheduling local notifications, no server and no remote push). A small scheduling service called `NotificationScheduler` reads the reminder preferences already stored on the profile, keeps exactly one pending notification alive, and refreshes its text whenever the app opens or a setting changes. The notification text shows a friendly date label, the day's energy theme, and the reading title when privacy mode allows it, and falls back to a fixed generic message whenever fresh text cannot be built, so the user never sees stale or broken content. Permission is asked only after the app explains the value, and saying no leaves the app completely usable.

## Context

Scope feature 9 needs a daily reminder that behaves predictably on both platforms without any network. The forces at play are the scope rules (one notification with a single fixed id, reconciliation on launch, foreground, settings change, profile change and timezone change, a generic text option, no remote push, and no date of birth or Life Path in any notification text), the platform reality (iOS and Android bake the notification text at schedule time, so a repeating notification repeats the same body until the app reschedules it), and the contracts specs 0005 and 0006 have already written (onboarding stores the reminder preference and asks permission but schedules nothing; Settings saves preferences and calls `NotificationScheduler.reconcile()`).

The scheduling engine is therefore the missing piece between preferences that are already being saved and a notification that actually fires. It must tolerate permission denial, profile deletion, timezone changes, and its own failures without ever breaking the app, because a reminder is a convenience, not a core path. Getting this wrong shows up as duplicate notifications, reminders that stop after a while, or personal data on a lock screen, all of which erode trust in an offline privacy first app.

> ⚠️ Premise note: This spec assumes the contracts in specs 0001 (engine), 0003 (data layer), 0005 (onboarding) and 0006 (settings) as written; all four are still `Proposed` with no finished build. It also assumes spec 0003's `user_profile` columns exist as designed, so this feature needs no migration of its own. Two handoff calls are owed by other specs and named here as contracts: onboarding's final save path and Settings' delete all data path must call `NotificationScheduler.reconcile()` (spec 0005 flagged its handoff as follow up; spec 0006 AC-12 does not yet name the call, see Follow-up). Notification screens themselves belong to specs 0005 and 0006; this feature is engine only.

## Requirements

**User stories**:
- As a user, I want one optional reminder a day at a time I choose so I remember to open my reading, without being spammed
- As a privacy conscious user, I want no date of birth, Life Path, or energy numbers on my lock screen, and a choice between reading content and a generic reminder
- As a user who said no to notifications, I want the app to keep working fully with no errors and no silent scheduling
- As a developer, I want one scheduling service with one reconciliation entry point so there is exactly one place that owns the pending notification

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):
- **AC-1**: The module exposes `NotificationScheduler.reconcile()`, `NotificationScheduler.getPermissionStatus()` and `NotificationScheduler.requestNotificationPermissions()` with the signatures in the API surface table. `reconcile()` is single flight with one trailing re run: a call arriving during a run queues exactly one fresh run after it, and every caller receives the result of a run that started at or after its own call, so a settings save followed by reconcile can never be answered by a run that read the pre-save state. It never throws and resolves to a status object whose vocabulary is pinned in the API surface table
- **AC-2**: With a `user_profile` row, `reminder_enabled = 1` and permission granted, reconcile leaves exactly one pending notification: id `oryn-daily-reminder`, DAILY trigger at `reminder_hour`:`reminder_minute` with `channelId: "daily-reminder"`, bestEffort delivery, on the `daily-reminder` Android channel. Repeated reconcile calls cancel that id before rescheduling, so `getAllScheduledNotificationsAsync()` never lists two ORYN notifications; if the schedule call fails right after a cancel, it is retried once before resolve. Verified on device with `getNextTriggerDateAsync()` showing the next local fire time, and the reminder fires at the set time on a physical device (may be minutes late in deep doze, accepted as bestEffort)
- **AC-3**: Reconcile resolves `cancelled` (zero pending ORYN notifications) only for the deliberate paths: `reminder_enabled = 0`; permission definitively not granted (the OS query succeeded and said denied); no `user_profile` row (including immediately after `ProfileRepository.clearAll()`). Any thrown error (profile read throws, schedule throws after retry) resolves `failed` and leaves the existing schedule untouched. Every reschedule path cancels by the fixed id first
- **AC-4**: `reconcile()` runs on app launch (root layout mount, owned by this spec), on foreground (AppState change to active, owned by this spec), after a Settings reminder save (spec 0006 AC-7 and AC-8), after a date of birth change (spec 0006 AC-5 save path), after onboarding's final save (spec 0005 handoff), and after delete all data (spec 0006 AC-12 plus this spec's Follow-up). Each reconcile picks up a device timezone or local date change on the next reconcile trigger. Known limit: a timezone change while the app stays continuously foreground is picked up on the following trigger, not instantly. Implementation note (2026-12-19): the built scheduler always cancels and reschedules the DAILY trigger at the stored hour and minute in the current device timezone on every reconcile, and also rebuilds the notification text. This covers a timezone or local date change without tracking the last seen IANA timezone and local date in module memory, because the trigger is created fresh from the current local clock each time. No module memory state is kept
- **AC-5**: With `notification_privacy = 'reading'`, the scheduled content is title `Your ORYN Reading` and a body built in this order: (1) a friendly date label for the next fire's local date, computed by calendar arithmetic on date parts (add one local day, never plus 24 hours, so DST cannot skew it) and formatted with `Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' })` on the device locale, giving `Tuesday, Dec 19`; (2) the Day Energy canonical theme phrase from `calculateDailyReading(...).dayEnergy.canonicalTheme` (spec 0001 returns it, no new export needed); (3) the reading's `combinedInsight.title`. The body is capped at about 150 characters and OS truncation of the tail is accepted as graceful. data.json's reading body template (`{summary} — Tap to open`) is deliberately not used; this three part body replaces it (engineer decision in the design conversation)
- **AC-6**: Generic path: with `notification_privacy = 'generic'`, the content is the data.json `notificationContent.templates.generic` template verbatim. In reading mode, if the profile read fails, the engine calculation throws, or body construction fails for any reason, the generic template is used instead. The body is never empty and reconcile still succeeds
- **AC-7**: Permission helpers map the OS result with this truth table: OS granted true → `granted`; never asked (`undetermined`) → `undetermined`; asked and refused, including blocked or `canAskAgain` false → `denied`; a thrown permission request resolves `denied` (matching spec 0005 AC-8). An OS query error inside reconcile is not a denial: it leaves any existing schedule untouched and resolves `failed` (see AC-3 and the API table). The `daily-reminder` Android channel is created before the first permission request (Android 13+ shows no prompt without a channel). A denied, blocked, or thrown request never crashes, schedules nothing, and leaves the app fully usable; specs 0005 and 0006 can render all three states from this surface
- **AC-8**: Tapping the notification opens the Dashboard at `src/app/index.tsx` whether the app was killed or in background. At launch the module both calls `getLastNotificationResponseAsync()` (to catch the response that launched a killed app) and registers the live response listener for later taps; navigation happens once the router is ready, with a single handling guard so one tap never navigates twice. No date of birth, Life Path, or reading object is passed as a route parameter
- **AC-9**: Privacy holds in both modes: no date of birth, Life Path number, or energy value appears in notification title or body. The test scans for the stored DOB string, the Life Path value, and the three energy values as exact tokens; calendar dates inside the title are allowed. No personal value appears in any log line; scheduling makes no network calls
- **AC-10**: If the reminder fires while the app is open, it still shows: the foreground presentation handler returns banner, list entry, and sound on, using the default system sound, with no custom sound asset
- **AC-11**: Fire rules: the reminder fires every day regardless of whether the app was opened that day (no suppression); a chosen time that already passed today schedules the next occurrence (tomorrow), never an immediate fire
- **AC-12**: The schedule survives app kill (scheduling is native). Reboot survival is platform dependent (the library registers a boot receiver per SDK 58 docs), so the device checklist verifies it early on both platforms, and any lost schedule is restored by the next reconcile on app open. A timezone change is verified by reconcile then `getNextTriggerDateAsync()` showing the new next fire time

## Options considered

### Option 1: expo-notifications with a DAILY trigger and a reconcile service (chosen)

Use the official Expo notifications module. One pending notification with a fixed id, a repeating daily trigger (the OS recurs by itself), and a `NotificationScheduler` service whose `reconcile()` cancels and reschedules from current profile state on every trigger your scope names.

**Pros**:
- Official Expo module, works in Expo Go on SDK 58 so functional device testing needs no custom build, survives reboot through the library's boot receiver
- One id plus cancel before reschedule makes duplicates structurally impossible; one reconcile entry point matches the scope's trigger list
- Zero new infrastructure, no server, aligned with your AGENTS.md rule to prefer Expo modules

**Cons**:
- Bounded text staleness: a repeating trigger repeats its baked body, so after several days without opening the app the body is from the last refresh (mitigated by the friendly date label in the body, which marks the day the text was built for)
- The daily trigger's timezone and DST behavior is undocumented in SDK 58, so it needs a device verification step rather than an assumption

### Option 2: expo-notifications with a one-shot chain

Schedule only the next occurrence each time, so every body is computed fresh for its exact fire date.

**Pros**:
- Perfectly fresh text every fire, no staleness window at all

**Cons**:
- A day the app was not opened before fire time has nothing scheduled, so reminders silently go missing, which violates the scope's fire at set time requirement; ruled out in the design conversation

### Option 3: Notifee or react-native-push-notification

Use a third party notifications library instead.

**Pros**:
- Notifee in particular offers finer Android control, including exact alarm handling

**Cons**:
- Extra native dependency needing a development build (Expo Go would no longer suffice), more configuration for a feature the Expo module already covers, and against the project's prefer Expo modules rule; no scope requirement needs the extra control (bestEffort timing was accepted)

## Decision

**Chosen option**: Option 1: expo-notifications with a DAILY trigger and a reconcile service.

Build `NotificationScheduler` (fixed id `oryn-daily-reminder`, max one pending, cancel before reschedule with one retry on schedule failure) on expo-notifications, with bestEffort delivery, local only iOS config, an Android channel created before the first permission request, and dynamic text that falls back to generic on any failure.

**Implementation skills**: `expo-overview` (`expo/skills`, `.agents/skills/expo-overview/`) · `expo-router` (`expo/skills`, `.agents/skills/expo-router/`)

## Rationale

The scope's rules (single id, reconcile triggers, generic fallback, no remote push) describe a cancel and reschedule service almost exactly, and expo-notifications is the boring, proven way to get an OS scheduled daily trigger on both platforms without a server (basis: your AGENTS.md prefer Expo modules rule, and the SDK 58 notifications docs confirmed in the landscape check). Local notifications still work in Expo Go on SDK 58, which removes an entire development build from the critical path for device testing (a correction the landscape check made to an earlier assumption; only Android remote push was removed). The engineer accepted bounded text staleness in exchange for a guaranteed daily fire, and the friendly date label in the body is the honest mitigation: a repeated fire names the day the text was computed for (basis: the freshness versus guaranteed fire decision in the design conversation). bestEffort delivery was chosen over alarmClock because a gentle morning reminder does not justify the Android exact alarm permission that Android 14+ denies by default (basis: SDK 58 docs on delivery modes). The API names are not invented here: specs 0005 and 0006 already call `requestNotificationPermissions()` and `NotificationScheduler.reconcile()`, so this surface matches what the caller specs expect, refined from 0006's placeholder `Promise<void>` to a status object because 0006's own AC-8 needs failure detection (basis: specs 0005 AC-8, 0006 AC-7 and AC-8).

## Feature design

**Data model sketch**:
- `user_profile` (singleton, spec 0003, `CHECK id = 1`), reminder fields written only via `ProfileRepository.updateReminderSettings({enabled, hour, minute, privacy})`:
  - `reminder_enabled` INTEGER NOT NULL DEFAULT 0
  - `reminder_hour` INTEGER NOT NULL DEFAULT 8 (valid 0 to 23)
  - `reminder_minute` INTEGER NOT NULL DEFAULT 0 (valid 0 to 59)
  - `notification_privacy` TEXT NOT NULL DEFAULT 'reading', check `'reading' | 'generic'` (schema default from spec 0003; onboarding always writes `'generic'` per spec 0005's profile row, so new users start generic and Settings can change it later)
- No new tables and no migration: spec 0003's `0001_initial.sql` already creates these columns
- Permission status and text freshness are deliberately not persisted: permission is queried from the OS each time, freshness is recomputed on every reconcile; no timezone or local date state is kept (see the AC-4 implementation note: every reconcile reschedules from the current local clock)

**State transitions** (reminder lifecycle):
```
no profile / reminder_enabled=0 / permission not granted  ->  no pending notification
        |  (profile exists, enabled=1, granted: reconcile schedules)
        v
one pending notification (id oryn-daily-reminder, DAILY trigger, body per privacy mode)
        |  (disable, revoke permission, delete profile, or any reconcile)
        v
no pending notification  (cancel by id first, then decide)
```
Permission states: `undetermined` -> (user answers) -> `granted` or `denied`; a blocked (don't ask again) state maps to `denied`.

**API surface** (in-process module, no HTTP; auth column is not applicable, single local user):
| Surface | Method | Key inputs | Key outputs | Key errors / notes |
|---|---|---|---|---|
| `NotificationScheduler.reconcile()` | async | none (reads profile itself) | `{ status: 'scheduled' \| 'cancelled' \| 'failed', reason?: 'scheduled' \| 'disabled' \| 'permission-denied' \| 'no-profile' \| 'error' }` | never throws; single flight with one trailing re run; cancel by id before any reschedule; `cancelled` only for deliberate paths (disabled, definitively denied, no profile row); `failed` for any thrown error with the existing schedule left untouched; one immediate retry of the schedule call if it fails |
| `NotificationScheduler.getPermissionStatus()` | async | none | `'granted' \| 'denied' \| 'undetermined'` | truth table per AC-7; never throws; on OS query error returns `undetermined` for UI callers, while reconcile uses an internal query that signals the error separately so a query error resolves `failed` and never cancels |
| `NotificationScheduler.requestNotificationPermissions()` | async | none | `'granted' \| 'denied' \| 'undetermined'` | creates the `daily-reminder` Android channel first if missing; never throws (a throw resolves `denied`, matching spec 0005 AC-8) |
| tap response handling (internal) | event plus launch check | notification response | navigates to `/` (Dashboard) | at launch: `getLastNotificationResponseAsync()` for the cold start case plus the live listener; navigate once the router is ready, single handling guard; no route params |
| foreground presentation handler (internal) | event | incoming notification while app open | `{ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }` | satisfies AC-10, default system sound |

**Value sourcing**:
| Action | Value produced / displayed | Source |
|---|---|---|
| `reconcile` reads desired state | `reminder_enabled`, `reminder_hour`, `reminder_minute`, `notification_privacy` | `user_profile` row via `ProfileRepository.getProfile()` (spec 0003) |
| `reconcile` decides schedule or cancel | decision plus `reason` | derived from the four columns above plus the internal permission query (truth table AC-7); no profile row means `cancelled` / `no-profile`, a thrown read means `failed` / `error` with schedule untouched |
| `reconcile` picks the fire time | next fire date and time | device local clock at call time plus the stored hour and minute, next local day computed by calendar arithmetic on date parts (never plus 24 hours); `getNextTriggerDateAsync()` is the test time verifier, not a runtime source |
| timezone and date change handling | next fire date and time | no stored state (see the AC-4 implementation note): each reconcile cancels and reschedules the DAILY trigger from the current device local clock, so a timezone or local date change shifts the next fire time on the next reconcile |
| reading mode body: date label | `Tuesday, Dec 19` style label | next fire's local date (calendar arithmetic as above), formatted with `Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' })` on the device locale |
| reading mode body: energy phrase | Day Energy canonical theme phrase | spec 0001 `calculateDailyReading(...).dayEnergy.canonicalTheme` (returned by the engine, no new export needed) |
| reading mode body: title | `Daily Reading for <localDate>` | spec 0001 `calculateDailyReading(...).combinedInsight.title`, computed for the next fire's date |
| reading mode body: profile input for Personal Day | `life_path_number` | `user_profile` via spec 0003 `getProfile()`; the reading path reads only this column, never `birth_date`; if the row is absent, generic body (AC-6) |
| generic body (both modes' fallback) | fixed title and body | data.json `notificationContent.templates.generic` verbatim |
| notification title (reading mode) | `Your ORYN Reading` | data.json `notificationContent.templates.reading.title` |
| permission result | three state string | expo-notifications `getPermissionsAsync` / `requestPermissionsAsync` mapped by the AC-7 truth table, iOS `status` field |
| tap destination | route `/` | Dashboard route `src/app/index.tsx` (spec 0004), constant, no params |
| Android channel | id, name, importance, visibility | pinned constants in this spec (id `daily-reminder`, name `Daily Reminder`, importance default, visibility public), created before first permission request |

**Key invariants**:
- At most one pending ORYN notification exists at any time; id is the constant `oryn-daily-reminder`; max pending is 1
- A schedule exists only when all three hold: profile row exists, `reminder_enabled = 1`, permission granted; otherwise zero pending
- Cancel by id happens before every reschedule (reconciliation replaces, never stacks), and a failed schedule attempt after a cancel is retried once before resolve so a working reminder cannot be silently lost
- Notification content never contains date of birth, Life Path number, or energy values, in either privacy mode; calendar dates in the title are allowed
- `reconcile()` never throws; single flight coalesces with one trailing re run so a save can never be answered by a pre-save run; the app never crashes because of scheduling
- Body is never empty: any failure in the reading path degrades to the generic template
- No network access anywhere in this feature; no secrets, no environment variables

**Security model**:
- Single local user, no accounts, no roles; the only gate is the OS notification permission, which the user controls and can revoke at any time (a definitive revocation is detected on the next reconcile and cancels the schedule; a transient query error never cancels, per AC-3)
- Date of birth is PII (spec 0003): the reading path reads only `life_path_number`, and date of birth never appears in notification text, logs, or route parameters; log lines carry only reconcile statuses and reason enums
- Deleting profile or all data cancels the pending notification as part of the next reconcile, so nothing fires after erasure (design decision confirmed with the engineer)

**Configuration required**:
- No environment variables and no credentials
- `app.json` expo-notifications config plugin: `enableRemoteNotifications: false` (iOS local only, no APNs entitlement, matches the no remote push scope rule), `defaultChannel: "daily-reminder"`; optional `icon` and `color` left at defaults for v1 (custom icon asset deferred to polish, see Follow-up)
- Android channel constants (created at runtime in code, immutable after first creation): id `daily-reminder`, name `Daily Reminder`, importance default (sound and vibration on), visibility public (lock screen shows the content, which is the point of the feature, and the content carries no PII). Carried on the DAILY trigger's `channelId` and mirrored by the config plugin `defaultChannel`

**Critical test scenarios** (each maps to an acceptance criterion in ## Requirements):
- Happy path: profile with enabled=1 and granted permission, reconcile leaves exactly one pending with the right trigger, `getNextTriggerDateAsync()` matches the stored hour and minute, verifies **AC-2**
- Repeat reconcile: call reconcile five times, still exactly one pending, cancel happened before each reschedule, verifies **AC-2**, **AC-3**
- Cancel paths: enabled=0, then denied permission (query succeeded), then `clearAll()`, each leaves zero pending and resolves `cancelled` with the matching reason; a thrown profile read resolves `failed` and leaves the prior schedule in place, verifies **AC-3**
- Single flight race: a settings save calling reconcile while a launch reconcile is in flight gets a result from a run that started after the save (trailing re run), never the pre-save state, verifies **AC-1**
- Trigger wiring: launch, foreground, settings save, DOB change, onboarding save, delete all each invoke reconcile (owners named in AC-4); a timezone or local date change is always picked up because every reconcile reschedules from the current local clock, verifies **AC-4**
- Body build failure: engine throws (mocked), reading mode still schedules with generic body and reconcile returns `scheduled`, verifies **AC-6**
- Privacy text assertion: generated title and body in both modes contain no DOB string, Life Path value, or energy value as exact tokens (calendar dates in the title are allowed), verifies **AC-5**, **AC-9**
- Permission: denied request returns `denied`, schedules nothing, app paths stay usable; Android prompt appears only after channel creation; an OS query error resolves `failed` and does not cancel, verifies **AC-7**, **AC-3**
- Tap from killed state: kill app, tap notification, cold start lands on Dashboard exactly once with no params (via `getLastNotificationResponseAsync()`), verifies **AC-8**
- Foreground fire: app open at fire time shows banner and sound, verifies **AC-10**
- Fire rules: time already passed today yields tomorrow's trigger date; app opened earlier that day does not suppress tomorrow's fire, verifies **AC-11**
- Device checks: fire at set time on a physical device; reboot the device and confirm the schedule survives or is restored on next open; change device timezone and confirm the next trigger date shifts, verifies **AC-2**, **AC-12**
- Config plugin checks (`defaultChannel`, icon, color) require a native dev build: in Expo Go verify only the functional schedule, permission, and content paths, and verify config values in a dev build, verifies **AC-2**, **AC-7**

## Build plan

No migration task: the reminder columns already exist in spec 0003's initial migration. Ordered as a Tracer Bullet (a thin end to end thread first, then thickening), which is the project's recorded build approach.

1. Install the module and config: `npx expo install expo-notifications`, add the expo-notifications config plugin block to `app.json` (`enableRemoteNotifications: false`, `defaultChannel: "daily-reminder"`), satisfies **AC-2** (config half), **AC-7** (channel precondition), **AC-10**
2. Permission helpers: create `src/notifications/` with `getPermissionStatus()` and `requestNotificationPermissions()` (create the `daily-reminder` Android channel first with the pinned constants, map by the AC-7 truth table), satisfies **AC-7**
3. Thin thread: implement `NotificationScheduler.reconcile()` reading the profile via spec 0003, cancel by id with one retry on schedule failure, schedule a DAILY trigger with the generic body only, single flight with one trailing re run and never throwing, outcome vocabulary per the API table, satisfies **AC-1**, **AC-2** (generic path), **AC-3**, **AC-6** (generic half), **AC-11** (DAILY trigger gives daily fire with no suppression and next occurrence semantics)
4. Wire the triggers: call reconcile from the root layout on mount and from an AppState foreground listener, and track last seen IANA timezone plus local date in module memory so a change forces a reschedule, satisfies **AC-4**
5. Reading mode body: build the dynamic body from spec 0001's engine for the next fire's local date (calendar arithmetic, pinned `Intl` format, `dayEnergy.canonicalTheme`, `combinedInsight.title`, 150 character cap) with the generic fallback on any failure, satisfies **AC-5**, **AC-6**
6. Tap handling: at launch check `getLastNotificationResponseAsync()` and register the live response listener, navigate to `/` once the router is ready with a single handling guard, satisfies **AC-8**
7. Handoff call sites: call reconcile after onboarding's final save and after delete all data (the cross spec contracts named in Context), satisfies **AC-4**
8. Presentation and logging: set the foreground presentation handler (banner, list, sound on) and the no PII logging rule, satisfies **AC-10**, **AC-9**
9. Verification: unit tests with a mocked expo-notifications (single pending, cancel paths, failed leaves schedule, trailing re run, fallback, privacy token scan, single flight) plus the on device checklist (fire at set time, timezone change, reboot, tap from killed) and the dev build check for config plugin values, satisfies **AC-2**, **AC-3**, **AC-9**, **AC-11**, **AC-12**

## Consequences

**Positive**:
- One service owns scheduling, so every caller (onboarding, settings, launch) goes through a single cancel and reschedule path and duplicates are structurally impossible
- No server, no push certificates, and functional testing needs no development build (works in Expo Go), matching the offline product
- Reading mode personalizes the lock screen while the generic fallback guarantees the feature can never crash the app or show broken text
- Privacy mode gives the user a real choice, and the no PII rule is enforced by a token scan test, not just intent

**Negative / tradeoffs**:
- Bounded staleness: after two or more days without opening the app, later fires repeat the last built body; the date label makes it honest (it names the day the text was built for) but not fresh
- bestEffort delivery can fire minutes late in deep doze; exact timing would need the Android exact alarm permission, which was declined for v1
- The daily trigger's timezone and DST behavior is undocumented, so correctness there rests on a device test rather than a documentation guarantee, and a timezone change while the app stays continuously foreground is picked up only on the next reconcile trigger
- This spec creates cross spec coupling: specs 0005 and 0006 must make the handoff calls for the schedule to exist after onboarding or survive data deletion
- Config plugin changes (`enableRemoteNotifications`, `defaultChannel`) take effect only in a native build; Expo Go ignores them (harmless for local notifications, but config verification needs a dev build)
- Channel settings are immutable after first creation, so changing the channel name or importance later requires an app update with a new channel id

**Neutral**:
- No new database migration, no new environment variables, one new dependency (`expo-notifications`)
- Notification copy comes from data.json templates, so content edits do not require code changes to the constants
- The `daily-reminder` channel becomes visible in Android system settings once created (user can mute it there, which the app treats as denial on the next reconcile)
- New users start with `notification_privacy = 'generic'` (onboarding's write), while the schema default `'reading'` applies only if the column is never written

## Follow-up

- [ ] Spec 0006 AC-12 (delete all data) does not name the post `clearAll()` reconcile call; the settings build must add it so the cancel on deletion rule holds (contract named in this spec's Context)
- [ ] Spec 0005's reminder step stores preferences but schedules nothing; onboarding's final save path must call `NotificationScheduler.reconcile()` (spec 0005 already flagged this handoff)
- [ ] Spec 0006's API table declares `reconcile(): Promise<void>` as a placeholder; when feature 9 is built, amend it to `Promise<ReconcileResult>` because 0006's own AC-8 needs failure detection (this spec's status object)
- [ ] Timezone and DST semantics of the DAILY trigger are undocumented in SDK 58; the device checklist in Build plan step 9 verifies them. The scheduler reschedules on every reconcile (see the AC-4 implementation note), so a timezone change listener is needed only if the device check shows the reminder does not shift after a reconcile
- [ ] Android exact timing: if device testing shows bestEffort lateness unacceptable, evaluate `delivery: "alarmClock"` with the SDK 58 exact alarm permission APIs
- [ ] Custom Android notification icon and accent color asset (deferred to polish, feature 10); config plugin `icon`/`color` left at defaults
- [ ] The official Expo skill set (25 skills in `.agents/skills/`) is installed but not yet recorded in root `AGENTS.md` `## Agent skills`; `/sync` or `/audit` should add a one line pointer (project wide framework skill, belongs at root)
- [ ] Notification specific community skills were offered and not installed (`agents-inc/skills@mobile-notifications-push`, `zakariaf/reactnative-skills@local-notifications`); consider them if deeper conventions are needed later

## References

**Project sources** (verifiable, in this repo):
- `AGENTS.md` (Expo SDK 58 stack, prefer recommended Expo modules, expo install rule)
- `data.json` (`notificationContent` templates, permission rationale, `singleNotificationId`, `maxPending`, `reconciliationTriggers`, `databaseSchema.userProfile` reminder columns, `settingsContent` privacy select)
- `docs/scope/scope.md` (feature 9: Daily local notifications, scope rules and done when list)
- `docs/specs/0001-numerology-core-engine/index.md` (engine API, `LocalDate`, `dayEnergy.canonicalTheme` and `combinedInsight` fields, zero Expo imports design)
- `docs/specs/0003-local-data-layer/index.md` (`user_profile` reminder columns, `updateReminderSettings`, `getProfile`, `clearAll`)
- `docs/specs/0005-onboarding-flow.md` (AC-8 `requestNotificationPermissions`, stores preference, schedules nothing; profile row writes `notification_privacy` as `generic`; AC-15 no DOB in notification text)
- `docs/specs/0006-settings-and-profile.md` (AC-7 and AC-8 call `NotificationScheduler.reconcile()`; placeholder `Promise<void>` API row; AC-6 privacy options; AC-12 delete all data)
- Installed community skill `expo-overview` (`.agents/skills/expo-overview/`): Expo entry point conventions

**Practices & standards**:
- Prefer official platform modules over third party libraries (project rule)
- Single fixed resource id with cancel before reschedule as the idempotency pattern for scheduled work (basis: idempotent mutation for external side effects)
- Degrade to a safe generic fallback rather than failing a convenience feature (basis: design for failure, not the happy path)
- Coalesced single flight with a trailing re run for read-modify-schedule loops (basis: write then read races in lifecycle hooks)
- OS level permission as the only gate for a local, single user feature

**Links** (web verified only):
- Expo SDK 58 notifications docs: https://docs.expo.dev/versions/v58.0.0/sdk/notifications/
- expo-notifications changelog (sdk-58 branch): https://github.com/expo/expo/blob/sdk-58/packages/expo-notifications/CHANGELOG.md

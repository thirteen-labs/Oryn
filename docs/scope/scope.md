# Scope: ORYN

A premium, mystical numerology daily reflection app. Calculates three numerical energies from the current date and your birth date, presents a coherent daily reading, and stores local history. Works offline, no accounts, no network.

**Build approach:** Tracer Bullet (build a thin slice through all layers: numerology core, theme system, data, notifications, and UI; keep runnable after each phase).
**Workflow:** Beta (verify with `/check verify`, then `/test`; `/architect` first when a feature needs a decision).

_These are recommendations to keep your build orderly, not requirements. Skip anything that does not fit: if you already know how to build a feature, use `/develop` and skip `/architect`. You decide when a feature is `done`._

## At a glance

| # | Feature | Phase | Status |
|---|---------|-------|--------|
| 1 | Numerology core engine | Core | in-progress |
| 2 | Multi-theme design system | Core | in-progress |
| 3 | Local data layer (SQLite + repositories) | Core | in-progress |
| 4 | Onboarding flow | Slice 1 | in-progress |
| 5 | Dashboard (today's reading) | Slice 1 | in-progress |
| 6 | Energy detail views | Slice 1 | in-progress |
| 7 | History browser | Slice 2 | in-progress |
| 8 | Settings & profile | Slice 2 | in-progress |
| 9 | Daily local notifications | Slice 2 | in-progress |
| 10 | Polish, accessibility, device testing | Slice 3 | planned |

---

## Core Foundations

### 1. Numerology core engine · in-progress
Pure TypeScript numerology engine with zero React/Expo dependencies. Implements reduction, Day Energy, Universal Energy, Life Path, Personal Day Energy, canonical energy dictionary, context templates, and reading composer. Exhaustive unit and invariant tests.

**Done when:** every formula matches the canonical rules in the spec; master numbers 11, 22, 33 preserved; reduction and composition tests pass; no React or Expo imports in the core.
- [x] Design it (spec): `/architect numerology core engine`
- [x] Build it: `/develop numerology core engine`
   - [x] Types + reduceNumber + dateParts (AC-1,2,11)
   - [x] Day/Universal/LifePath/Personal calculations (AC-3,4,5,6)
   - [x] Energy definitions + contentVersion + context templates (AC-7,9)
   - [x] Composer + calculateDailyReading + barrel export (AC-8,9,12)
- [x] Verify it: `/check verify numerology core engine`
- [ ] Test it: `/test numerology core engine`
Spec [0001](../specs/0001-numerology-core-engine/index.md) · code in `src/core/numerology/`

### 2. Multi-theme design system · in-progress
Six complete themes (Obsidian Gold, Midnight Blue, Amethyst, Forest, Light Ivory, System) with semantic tokens, ThemeProvider, resolution logic, contrast testing, and persistence. Replaces the current basic light/dark with a full design system.

**Done when:** all six themes render correctly; theme switch is instant and persists; System theme reacts to OS appearance; contrast meets WCAG AA for all tokens; no hardcoded colors in feature components.
- [x] Design it (spec): `/architect multi-theme design system`
- [x] Build it: `/develop multi-theme design system`
   - [x] Tokens + themes + resolveTheme (AC-1,5,14)
   - [x] Contrast test with wcag-contrast (AC-7,11,15)
   - [x] ThemeProvider + hooks + high contrast (AC-2,3,4,5,6,12,13)
   - [x] Migration + asset audit (AC-8,9,10)
- [ ] Verify it: `/check verify multi-theme design system`
- [ ] Test it: `/test multi-theme design system`
Spec [0002](../specs/0002-multi-theme-design-system/index.md) · code in `src/theme/`

### 3. Local data layer (SQLite + repositories) · in-progress
SQLite schema (user_profile, daily_history, app_settings), migrations, and three repositories (Profile, DailyHistory, Settings) with transactions, validation, and snapshot immutability. No duplicate date keys; history snapshots never auto-update.

**Done when:** schema created and migrated; repositories cover all read/write paths; profile change recalculates future readings only; past snapshots stable; app works offline.
- [x] Design it (spec): `/architect local data layer`
- [x] Build it: `/develop local data layer`
   - [x] Database + migrations + initial SQL (AC-1,2,11,13)
   - [x] Schemas + validation + constants (AC-9,10,14,15)
   - [x] Profile + Settings repositories (AC-3,5,6,8,12)
   - [x] History repository + barrel + layout init (AC-4,7,10)
- [x] Verify it: `/check verify local data layer`
- [ ] Test it: `/test local data layer`
Spec [0003](../specs/0003-local-data-layer/index.md) · code in `src/data/`

---

## Slice 1: First reading on screen

### 4. Onboarding flow
Brand intro, three-energy explanation, date-of-birth picker with validation (no future dates, leap-day handling), Life Path reveal, reminder opt-in with permission request, theme choice (default Obsidian Gold). No contacts, location, or unrelated permissions.

**Done when:** new user completes onboarding, profile saved, Life Path calculated and shown, reminder permission asked (denial non-blocking), theme preference stored.
- [x] Design it (spec): `/architect onboarding flow`
- [ ] Build it: `/develop onboarding flow`
  - [x] Design source, route/step shell, DOB entry and validation (AC-1,2,3,4,6,13,16)
  - [x] Life Path reveal, reminder step, theme preview/choice (AC-5,7,8,9,13)
  - [x] Complete onboarding transaction, save safety, success navigation (AC-1,10,11,12)
  - [x] Access, privacy sweep, install/checks and device walk (AC-6,8,10,14,15)
- [ ] Verify it: `/check verify onboarding flow`
- [ ] Test it: `/test onboarding flow`
Spec [0005](../specs/0005-onboarding-flow.md) · code in `src/app/onboarding.tsx`, `src/components/onboarding/`

### 5. Dashboard (today's reading)
Shows current local date, three energy cards (Day, Universal, Personal) with numbers and labels, Life Path in profile area, combined title/summary, reflection prompt, affirmation, navigation to detail views and History. Cards visually distinct, no single "total" impression.

**Done when:** dashboard loads today's reading from history or calculates and saves new; reopening same date reuses saved snapshot; next local date creates new reading; all three energies labeled and distinct.
spec [0004](../specs/0004-dashboard-todays-reading.md)
- [x] Design it (spec): `/architect dashboard`
- [ ] Build it: `/develop dashboard`
  - [x] Load and render thread from snapshot (AC-1 to AC-4, AC-9, AC-14)
  - [x] Corrupt, unsaved and error states (AC-10 to AC-12, AC-15)
  - [x] Midnight and foreground freshness (AC-6)
  - [x] Stack root, named routes and navigation (AC-5, AC-7, AC-8)
  - [x] Access pass and conformance sweep (AC-3, AC-8, AC-13 to AC-15)
- [ ] Verify it: `/check verify dashboard`
- [ ] Test it: `/test dashboard`
Spec [0004](../specs/0004-dashboard-todays-reading.md) · code in `src/app/index.tsx`, `src/components/dashboard/`

### 6. Energy detail views · in-progress
Three detail screens (one per energy). Each shows: energy label/number, root notation (e.g. 22/4), layer name, calculation breakdown, canonical meaning, contextual framing, reflection prompt, back navigation. Personal Day shows full Universal + Life Path addition.

**Done when:** tapping an energy card opens its detail; calculation uses full master values; meaning uses canonical dictionary with contextual template; no prediction language.
- [x] Design it (spec): `/architect energy detail views`
- [ ] Build it: `/develop energy detail views`
   - [x] Route, load and focused block: param validation with canonical round trip, keyed snapshot read, custom header, focused block (AC-1, AC-2, AC-3, AC-12)
   - [x] Day context and states: compact rows, combined insight, loading, missing, corrupt and read error states with pinned copy (AC-3, AC-6, AC-7, AC-8, AC-9, AC-11)
   - [x] Navigation and access: sibling replace, pinned back handler, spoken labels, theme and large text sweep (AC-4, AC-5, AC-10)
   - [ ] Checks and device walk: lint, typecheck, critical scenarios on a device build (AC-1 to AC-12)
- [ ] Verify it: `/check verify energy detail views`
- [ ] Test it: `/test energy detail views`
Spec [0008](../specs/0008-energy-detail-views.md)

---

## Slice 2: History, settings, reminders

### 7. History browser
Monthly calendar or chronological list, one saved reading per local date. Open past reading shows frozen snapshot (no recalculation). Empty state before first reading. No backdated generation before profile creation. Date navigation does not change today's dashboard.

**Done when:** history lists dates with readings; tapping opens immutable snapshot; empty state clear; no duplicate date keys; timezone changes handled.
spec [0006](../specs/0006-history-browser.md)
- [x] Design it (spec): `/architect history browser`
- [ ] Build it: `/develop history browser`
  - [x] Calendar, markers and today ring (AC-1 to AC-4, AC-9, AC-12)
  - [x] Day summary and three energy detail pushes (AC-6, AC-7)
  - [x] Missing and corrupt row marking (AC-8)
  - [x] Empty, loading and error states (AC-5, AC-9, AC-10)
  - [x] Rollover freshness, access and privacy sweep (AC-2, AC-11, AC-13)
- [ ] Verify it: `/check verify history browser`
- [ ] Test it: `/test history browser`
Spec [0006-history](../specs/0006-history-browser.md) · code in `src/app/history.tsx`, `src/components/history/`

### 8. Settings & profile
Date of birth + Life Path display; reminder on/off + time picker; theme selector (6 themes); calculation methodology explanation; privacy/data explanation; clear history (confirm); delete profile + data (confirm); app version. Changing DOB recalculates Life Path and future Personal Day; preserves old snapshots; explains history unchanged.

**Done when:** all settings editable and persist; DOB change updates future readings only; clear/delete actions require confirmation and actually remove data; theme change instant.
- [x] Design it (spec): `/architect settings & profile`
- [ ] Build it: `/develop settings & profile`
  - [x] Settings route, sections, load/error states (AC-1,2,10,13,14,15)
  - [x] DOB edit, validation, preview, confirm save (AC-2,3,4,5,13,14,15)
  - [x] Reminder controls, permission, reconcile hook (AC-6,7,8,13,14,15)
  - [x] Theme, about, clear history, delete all data (AC-9,10,11,12,13,14,15)
- [ ] Verify it: `/check verify settings & profile`
- [ ] Test it: `/test settings & profile`
Spec [0006-settings](../specs/0006-settings-and-profile.md) · code in `src/app/settings.tsx`, `src/components/settings/`
Spec [0006](../specs/0006-settings-and-profile.md)

### 9. Daily local notifications
One optional daily reminder at user-chosen time (default 8:00 AM). Permission requested after value explanation; denial non-fatal. Reconciliation on launch, foreground, settings/profile change, date/timezone change. Single notification ID; cancel before reschedule; generic fallback if body cannot update reliably. No remote push. No DOB/Life Path in notification text.

**Done when:** reminder fires at set time (tested on device); reconciliation cancels stale schedules; only one pending ORYN notification; permission denial leaves app fully usable; generic text option available.
spec [0007](../specs/0007-daily-local-notifications.md)
- [x] Design it (spec): `/architect daily local notifications`
- [ ] Build it: `/develop daily local notifications`
  - [x] Module config + permission helpers, Android channel (AC-7, AC-10)
  - [x] Reconcile service + launch/foreground triggers (AC-1 to AC-4, AC-11)
  - [x] Reading body + cold-start tap handling (AC-5, AC-6, AC-8)
  - [x] Handoff call sites, presentation handler, no-PII logging (AC-4, AC-9, AC-10)
  - [ ] Unit tests + device checklist (AC-2, AC-3, AC-9, AC-11, AC-12)
- [ ] Verify it: `/check verify daily local notifications`
- [ ] Test it: `/test daily local notifications`

---

## Slice 3: Polish & release readiness

### 10. Polish, accessibility, device testing · needs a decision
Full theme QA matrix (6 themes × System light/dark × restart × modal open × navigation). Dynamic Type scaling, screen reader labels, visible focus, reduced-motion respect, contrast verification, no layout jumps on theme switch. Physical Android and iOS device testing (not simulator only). Midnight rollover, timezone change, DST, leap-day DOB, cold start after days offline.

**Done when:** all screens pass theme matrix; accessibility audit clean; contrast measured; reduced-motion honored; device tests pass lifecycle and boundary cases; no critical warnings.
- [ ] Design it (spec): `/architect polish accessibility device testing`
- [ ] Build it: `/develop polish accessibility device testing`
- [ ] Verify it: `/check verify polish accessibility device testing`
- [ ] Test it: `/test polish accessibility device testing`

---

## Deferred

Out of scope for v1, kept so the plan stays honest.
- Accounts, cloud sync, remote backup · needs a decision
- Social sharing, public profiles, community · needs a decision
- AI-generated readings, network content · needs a decision
- Tarot, astrology, zodiac, angel numbers · needs a decision
- Paid subscriptions, ads, purchases · needs a decision
- Multiple user profiles · needs a decision
- Location tracking · needs a decision
- Remote push notifications · needs a decision
- Automatic contact/calendar import · needs a decision
- Amend spec 0003 read seam so reads return typed results with no logging and no row deletion on read · from spec 0004
- Align spec 0001 label strings and data.json personal naming to the pinned labels in spec 0004 · from spec 0004
- Reconcile version constants and calculated time convention between specs 0001 and 0003 · from spec 0004
- Root level profile gate for direct cold start or deep link entry to post onboarding routes such as /history · from spec 0006
- Page getAllDates or add a date index if history length makes the full list read slow · from spec 0006
- Root level onboarding gate before any screen loads · from spec 0005
- Onboarding final save path must call NotificationScheduler.reconcile() · from spec 0007
- Spec 0006 delete-all-data path must call NotificationScheduler.reconcile() after clearAll() · from spec 0007
- Amend spec 0006 API row reconcile signature from Promise<void> to Promise<ReconcileResult> · from spec 0007
- Pin spec 0001 Personal Day calculation string format to full Universal plus Life Path values per master 7.3 before spec 0008 builds · from spec 0008

---

## Legend

**The decision box.** Every feature carries exactly one, the sub-task whose label ends with `(spec)`. Its wording varies (`Design it (spec)` normally, `Decide the stack (spec)` on Stack & architecture), so skills locate it by that `(spec)` suffix, never by an exact label. Every other box is an execution box and `/architect` never ticks one.

**Feature lifecycle**: the scope updates as a feature moves; each row is what it shows and who sets it:

| State | Set by | The feature shows |
|-------|--------|-------------------|
| `planned` · needs a decision | `/scope` | one box: `Design it (spec): /architect <feature>` |
| `in-progress` (designed) | **`/architect` at spec capture** | `Design it` ticked; spec linked; `Build it: /develop <feature>` + **2 to 5 milestones**; the tier's closing boxes (`Verify it` Alpha+, `Test it` Beta+, `Review it` + `Document it` GA); any surfaced follow-up enrolled |
| `in-progress` (building) | `/develop` | milestone sub-boxes tick one by one; code pointer filled |
| `in-progress` (verified) | `/check verify` | `Build it` + milestones ticked; `Verify it` ticked |
| `done` | **you, when you decide it is** (any skill sets it when you say so); `/sync` reconciles | boxes you ran ticked, skipped ones marked skipped; the tier's last stage (`Prototype` → after `/develop`; `Alpha` → after `/check verify`; `Beta`/`GA` → after `/test`) is the suggested point to call it done; `/sync` captures conventions |

- **Next step** = the first unticked box (always a command or a tracked milestone).
- **needs a decision** = run `/architect` first; otherwise straight to `/develop` (or `/audit` for standards & tooling). The tag drops once the spec is captured.
- **Atomic build tasks live in the spec's `## Build plan`, not here**: the scope carries only the milestone rollup.
- **Status** `planned` → `in-progress` → `done`, plus `existing` (pre-workflow) and `dropped` (de-scoped, kept for history).
- **Approach tag** beside a heading (e.g. `· Facade`) overrides the project default for that feature; no tag = inherits it.
- **Workflow tier tag** beside a heading (e.g. `· GA`, `· Prototype`) sets that one feature's rigor above or below the project default; no tag inherits the default. It decides the feature's check boxes and each skill's next suggestion.
- **Workflow** (header line) is the project default, what runs after `/develop`: **Prototype** = nothing (trust develop's own build time self check); **Alpha** = `/check verify`; **Beta** = `/check verify` then `/test`; **GA** = adds a fresh model `/check review` then `/document`. A feature built on an unratified decision (an `Assumed` spec) stays flagged, but that never blocks `done`.
- **Pointer line** (`spec <n> · code in <path>`): the spec link added by `/architect`, the code path by `/develop`.

## /scope plan · ORYN numerology daily reflection app

**10 features planned (0 already on the scope, 9 deferred), build approach Tracer Bullet, workflow Beta.**
Next: /clear, then `/architect numerology core engine`
Heads up: Numerology core engine is the foundation every other feature depends on — its correctness is non-negotiable. Multi-theme design system replaces the existing basic light/dark and touches every screen. Local data layer must be solid before onboarding saves anything.
Scope written to docs/scope/scope.md.


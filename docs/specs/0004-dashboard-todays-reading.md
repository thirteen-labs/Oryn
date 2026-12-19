# 0004. Dashboard (today's reading)

**Date**: 2026-12-18
**Status**: Proposed

## Summary

Dashboard becomes the home screen at `src/app/index.tsx`. It loads the saved reading for the local date, or calculates and saves it once when none exists. Every number and text on screen comes from that saved snapshot, so the same date always shows the same reading. Tapping a card opens its detail view, and a person with no profile goes to onboarding instead of seeing a reading.

## Context

The home screen today is still the Expo template welcome screen, so nothing turns the three foundation specs into a reading a person can see. Spec 0001 defines the pure calculation engine and the `DailyReading` shape. Spec 0002 defines the theme system with semantic tokens. Spec 0003 defines the local SQLite layer with repositories and immutable daily snapshots. Dashboard is the first screen that joins all three, and scope feature 5 in `docs/scope/scope.md` names it as the Slice 1 entry point after onboarding.

Three forces shape this decision. First, snapshot rules from spec 0003: one row per local date, past readings never update, and a reading is calculated and saved once. Second, date rules from spec 0001: the local calendar date on the device is the source of truth, never UTC, and master numbers keep their full value. Third, look and feel rules: colors must come from spec 0002 tokens, while `design.md` supplies layout patterns for the header, the three card row and the insight block. Where `design.md` conflicts with the master spec or with spec 0002 tokens, the master spec and spec 0002 win. That conflict matters here because `design.md` shows Month and Year cards and Search on the dashboard, and the master spec, the scope and `data.json` all list only the three energies for this screen.

> ⚠️ Premise note: This feature assumes the contracts in specs 0001, 0002 and 0003 as written, and each of those specs is still marked Proposed with no build finished yet. It also assumes onboarding (scope feature 4) will save a profile and today snapshot in one transaction as spec 0003 describes, and that detail views, History and Settings (scope features 6, 7 and 8) will own their routes later. Those assumptions are stated as constraints in this spec, with follow up items to design onboarding and the detail views before their parts are built.

## Requirements

**User stories**:
- As a returning user, I want my today reading shown from the saved snapshot so the numbers never change during the day
- As a new user with no profile, I want to be sent to onboarding so I never see a reading without a Personal Day Energy
- As a user who leaves the app open overnight, I want the new day reading to appear without restarting the app
- As a user with large text or a screen reader, I want each card readable as one clear unit so I can compare the three energies

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):
- **AC-1**: On first view for a local date with no snapshot, Dashboard calculates the reading with `calculateDailyReading` from that date and the profile Life Path number, saves exactly one `daily_history` row for that date, and shows it. Reopening on the same date loads the snapshot and never recalculates or saves again, and repeat triggers for the same date in one session join one load instead of saving twice
- **AC-2**: Every reading content value shown comes from the parsed snapshot for the displayed date (labels, values, theme phrases, combined insight fields and Life Path number). Dashboard never recomputes a shown content value on view, never mixes in `daily_history` columns beside the snapshot, and shows a saved snapshot as saved even when content has since changed. Fixed chrome words owned by Dashboard (Life Path, Master, History, Settings, and the notice and button texts in this spec) are constants here and come from no snapshot
- **AC-3**: Screen order from top is the date header with the Life Path area, then the three cards, then the combined insight block (title, summary, reflection prompt, affirmation). Each card shows the stored label, the full value with master numbers preserved plus the word Master when the value is 11, 22 or 33, and the stored `canonicalTheme` phrase. The three cards sit in one row in Day, Universal, Personal order, and are told apart by icon, label, theme phrase and border token, with meaning carried in text and not colour alone. None is styled as a total of the others. On narrow widths or large text scales the cards stack in the same order instead of squeezing: stacking applies when the window width is under 360 points or the font scale reaches 1.3. The screen scrolls vertically with safe area bottom padding so stacked cards and large text never clip
- **AC-4**: The Life Path area shows the words Life Path with the snapshot Life Path number, plus the word Master when that number is 11, 22 or 33. It does not show the birth date
- **AC-5**: When no profile exists, Dashboard shows no reading and navigates with replace to the onboarding flow at `/onboarding` owned by scope feature 4. After onboarding saves a profile, Dashboard loads through AC-1
- **AC-6**: The today date key is recomputed from the device local calendar on screen focus, on app foreground, and at the next local midnight while the screen stays open, with the midnight timer cleaned up on unmount. A changed key loads or creates the new date reading through AC-1, so timezone changes and day rollover while open both land on the correct date. Mechanisms are `useFocusEffect` from `expo-router` for focus, an `AppState` active listener for foreground, and one timeout reset each time to fire at the next local midnight
- **AC-7**: Tapping a card pushes the detail view route `/reading/[localDate]/[energyKind]` owned by scope feature 6 with segment params `localDate` from the snapshot and `energyKind` as one of `dayEnergy`, `universalEnergy`, `personalDayEnergy`. Dashboard passes no energy value and no reading object
- **AC-8**: A History button and a Settings gear in the header push `/history` (scope feature 7) and `/settings` (scope feature 8). Card taps, History and Settings controls meet a 44 by 44 point minimum touch target
- **AC-9**: While profile, snapshot or save work is in flight, Dashboard shows a quiet loading state with no card or insight numbers from any date, and the layout stays stable when the reading arrives (card area keeps a minimum height from spec 0002 spacing tokens). The date header may show the current key date during loading because it derives from the key alone
- **AC-10**: When today snapshot is corrupt or fails validation, Dashboard shows a plain error state with a recalculate action. Only tapping that action calculates today reading from key parts plus the profile Life Path number loaded for this key and saves it through the spec 0003 upsert for the same date, replacing the corrupt row, then shows the new reading. Recalculate never rereads the snapshot for that key, so a corrupt row still present can never loop the state. Raw corrupt text is never shown and never logged
- **AC-11**: When calculation succeeds but saving fails, Dashboard shows the calculated reading with a clear notice that it was not saved, plus a retry save action. Retry saves the same snapshot values without recalculating, and returning to the screen retries the save for the same date before any reload
- **AC-12**: When a profile or history read fails in any other way, Dashboard shows a plain error state with a retry action that reloads for the current local date. No partial numbers are shown
- **AC-13**: Each card is one accessible button whose spoken label holds the layer label, the value and the `canonicalTheme` phrase, with a hint saying it opens that layer detail view. Date, Life Path area and insight text read in screen order. Large text stacks the cards per AC-3, meaning never rests on colour alone, and Dashboard adds no entrance animation of its own so reduced motion needs no special case for entry movement (any press feedback added later must follow the system reduced motion setting). When the date rolls over while the screen is open, Dashboard announces the reading swap to screen readers
- **AC-14**: All Dashboard colour, type, spacing and radius values come from spec 0002 tokens through `useTheme()` and the themed components, with zero hardcoded colours in Dashboard files. A theme switch while Dashboard is open renders again instantly with the same snapshot and triggers no reload and no calculation
- **AC-15**: Dashboard never displays the birth date and never logs profile values, raw snapshot text or raw database errors. Error text on screen is plain Dashboard wording with no raw stored content

## Options considered

### Option 1: Snapshot first screen with inline load logic (chosen)

The route screen at `src/app/index.tsx` owns its load logic inline: read profile, load snapshot by local date or calculate and save once, then render only from the snapshot. Presentational pieces live outside `src/app/` in `src/components/` as `AGENTS.md` requires for Expo Router.

**Pros**:
- Proves the spec 0001, spec 0002 and spec 0003 contracts together in one thin thread, which fits the project Tracer Bullet approach from `docs/scope/scope.md`
- Snapshot rules stay simple to honour: load first, create only when missing, render only what was saved
- Fewest files and no new dependencies or tables for a single screen

**Cons**:
- Inline logic makes the route file carry load states beside layout, so isolated unit testing of the load steps is harder
- Depends on specs 0001 to 0003 landing first, and on later features owning the tap targets

### Option 2: Separate dashboard hook

A dedicated hook in `src/hooks/` owns loading and creation, and the screen only renders the state the hook exposes.

**Pros**:
- Load logic can be tested without rendering the screen
- Screen file stays focused on layout and state display

**Cons**:
- One extra file and indirection for exactly one consumer in v1
- The hook still faces the same corrupt, unsaved and date change states, so the complexity moves rather than shrinks

### Option 3: Shared today store

A global store created at the app root holds today reading for Dashboard, notifications and later screens to share.

**Pros**:
- One shared today value ready for notifications and future screens
- Dashboard reads a ready value instead of loading on view

**Cons**:
- Shared state must stay fresh across midnight, timezone changes and profile edits, which is the hardest part of this screen
- Premature for v1, where only Dashboard consumes today creation and other screens read snapshots by date

## Decision

**Chosen option**: Option 1: Snapshot first screen with inline load logic

Dashboard is the Expo Router screen at `src/app/index.tsx`. Inline load logic reads the profile, loads the snapshot for the recomputed local date key or calculates and saves it once, handles the loading, corrupt, error, unsaved and no profile states in the screen, and renders only from snapshot data with spec 0002 tokens. Card theme text is the stored `canonicalTheme` phrase from spec 0001, so Dashboard needs no second dictionary and shows no invented title words. Card label strings shown from the snapshot are pinned by this spec as Day Energy, Universal Energy and Personal Day Energy: the spec 0001 build must produce exactly these as `EnergyResult.label` values, and a follow up aligns spec 0001 and `data.json` wording to them.

## Rationale

Snapshot immutability is the load bearing force here. Spec 0003 promises that a saved date never changes, and spec 0001 promises deterministic calculation with content versions. A screen that loads first and creates only when missing honours both promises with the least machinery, and showing only snapshot fields means today view, detail views and History can never disagree about a date. The master spec content wins over the `design.md` dashboard extras because Month and Year calculations exist in neither spec 0001 nor the scope for Slice 1, and Search is a separate screen that v1 never planned.

Inline logic was picked over a separate hook. One screen consumes today creation in v1, so the hook would buy test isolation at the price of indirection now. The cost is accepted with eyes open: the route file carries the load states and is harder to test alone, so load steps stay as small functions inside the screen module and rendering reads only snapshot data, which keeps a later extraction mechanical if a second consumer appears. A shared store was set aside for the same reason: date freshness across midnight and timezone changes is hard enough in one screen, and sharing it before a second consumer exists only spreads that risk.

## Feature design

**Data model sketch**:
- No new tables, entities, fields or migrations. This feature reads and writes through spec 0003 repositories only
- `user_profile` (read): single row via `ProfileRepository.getProfile()`. Dashboard uses `life_path_number` as the calculation input and the presence of a row as the onboarding gate. It does not use `birth_date` for display or calculation
- `daily_history` (read and write): at most one row per `local_date` with UNIQUE constraint from spec 0003. Read via `DailyHistoryRepository.getReadingForDate(key)`. Written only through `DailyHistoryRepository.saveReading()` with the spec 0003 mapping from a `DailyReading` (date, three energy values, Life Path number, `result_json`, calculation and content versions, calculated time)
- Snapshot shape from spec 0001: `DailyReading` with `localDate`, `dayEnergy`, `universalEnergy` and `personalDayEnergy` as `EnergyResult` values (`value`, `rootNumber`, `label`, `canonicalTheme`, `contextualMeaning`, `calculation`), `lifePathNumber`, `combinedInsight` (`title`, `summary`, `reflectionPrompt`, `affirmation`), `calculationVersion`, `contentVersion` and `calculatedAt`
- `app_settings` is not read by Dashboard. Theme arrives through the spec 0002 `ThemeProvider` and `useTheme()`
- Dashboard config, decided here: three card slots in fixed order mapping kind `dayEnergy`, `universalEnergy`, `personalDayEnergy` to the matching snapshot field, with icons by meaning from `data.json` dashboard content (calendar for Day, globe for Universal, person for Personal, clock for History, gear for Settings) drawn from `@solar-icons/react-native`, which is already in `package.json` and renders on both platforms. No new dependency and no new image assets
- Routes and navigator, decided here: the root layout at `src/app/_layout.tsx` becomes a Stack when Dashboard lands, and the template tab navigator plus the template explore screen are removed. Named routes: onboarding `/onboarding` (scope feature 4), Dashboard `/` as the index route (this feature), detail `/reading/[localDate]/[energyKind]` (scope feature 6), History `/history` (scope feature 7), Settings `/settings` (scope feature 8). Card taps and header buttons push these paths, with `localDate` and `energyKind` as the dynamic segment names

**State transitions**:

Screen states: `loading`, `noProfile`, `ready` (saved snapshot), `readyUnsaved` (calculated snapshot held in memory, save pending), `corrupt`, `error`.

- Mount, screen focus, app foreground, or midnight timer fire: recompute the local date key. If the key matches the key already loading or showing, join the work in flight or keep the showing state (with the unsaved retry in the next bullet). If the key changed, discard the showing reading including any unsaved pending snapshot, enter `loading` for the new key, and load. When the screen was already showing a reading, announce the swap to screen readers per AC-13
- Load for a key: read profile and keep the profile with the load so later states for this key can use its Life Path number. No profile → `noProfile` and navigate with replace to `/onboarding`. Profile present → read snapshot for the key. Snapshot present and valid → `ready`. Snapshot corrupt or invalid → `corrupt`. Snapshot missing → calculate from parts parsed from the key plus profile Life Path number, then save. Save ok → `ready`. Save throws → `readyUnsaved` with the calculated snapshot kept in memory
- In `readyUnsaved` for the same key, screen focus or the retry action saves the kept snapshot again without recalculating. Success → `ready`. Failure → stay in `readyUnsaved` with the notice showing
- In `corrupt`, the recalculate action calculates from `LocalDate.parseKey(key)` parts plus the Life Path number from the profile loaded for this key (reread the profile only if none is held) and saves through the spec 0003 upsert for the same date, without rereading the snapshot for that key. The corrupt row is replaced only by that save. Lands in `ready` or `readyUnsaved`, and a further corrupt result is impossible on this path because no snapshot read happens
- In `error`, the retry action reruns the load for the recomputed current key
- A load in flight for a key is never duplicated: repeat triggers for that key join the same work, so calculate and save run at most once per key per load. Every load is tagged with its key, and a result that arrives after the key has changed or after unmount is ignored and never updates the shown state

**API surface**:

| Surface | Kind | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `ProfileRepository.getProfile()` (spec 0003) | internal read | none | profile with `life_path_number`, or null | none, local single user | validation or database error → `error` state |
| `DailyHistoryRepository.getReadingForDate(localDate)` (spec 0003) | internal read | `localDate`: string YYYY-MM-DD (req) | saved row, null, or `CorruptReading` | none, local single user | corrupt or invalid snapshot → `corrupt` state |
| `calculateDailyReading(parts, lifePathNumber)` (spec 0001) | internal pure call | parts from `LocalDate.parseKey(key)`, `lifePathNumber` from profile (both req) | `DailyReading` | none | core throw on invalid input → `error` state |
| `DailyHistoryRepository.saveReading(reading)` (spec 0003) | internal write | mapped insert from `DailyReading` (req) | void, one row for `reading.localDate` | none, local single user | save throw → `readyUnsaved` state |
| Card tap | navigation push | `localDate`, `energyKind` segment params (both req) | detail view at `/reading/[localDate]/[energyKind]` (scope feature 6) | none | target route belongs to feature 6 |
| History button, Settings gear | navigation push | none | `/history` (feature 7) and `/settings` (feature 8) | none | target routes belong to features 7 and 8 |
| No profile gate | navigation replace | none | onboarding at `/onboarding` (scope feature 4) | none | target route belongs to feature 4 |

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| Load trigger | today date key | `LocalDate.formatKey(LocalDate.toLocalParts(new Date()))` at trigger time, device local calendar per spec 0001 |
| Freshness checks | check times | `useFocusEffect` from `expo-router` on focus, `AppState` `active` listener on foreground, one timeout reset each time to the next local midnight (AC-6) |
| Calculate path | date parts for the reading | `LocalDate.parseKey(key)`, so calc parts always match the key being loaded even near midnight |
| Calculate path | Life Path input | `life_path_number` on the profile row from `getProfile()` per spec 0003, never recomputed from `birth_date` on this screen |
| Saved snapshot path | all shown reading content | parsed `result_json` snapshot for the key via `getReadingForDate()` per spec 0003 |
| New reading path | all shown reading content | `calculateDailyReading()` return per spec 0001, saved through the spec 0003 mapping before the saved state shows it |
| Saved row | version columns and calculated time | `calculation_version` and `content_version` copy the snapshot `calculationVersion` and `contentVersion` fields (not schema constants). Repository mapping derives `calculated_at` as UTC ISO at save time per spec 0003 |
| Date header text | human readable date | snapshot `localDate` parts through `LocalDate.parseKey()`, formatted with an `Intl.DateTimeFormat` in device locale with weekday long, month long, day numeric and year numeric (the `EEEE, MMMM d, yyyy` pattern from `data.json`). The key string is never parsed as a UTC date, which could shift the day. During loading the header may instead derive the same text from parts parsed from the current key |
| Card label strings | Day Energy, Universal Energy, Personal Day Energy | pinned in this spec (see Decision) as the contract for `EnergyResult.label` in the spec 0001 build. Dashboard displays the snapshot label, which must equal these strings |
| Card label, value and theme phrase | three cards in order | `reading[kind].label`, `reading[kind].value` and `reading[kind].canonicalTheme` for kinds `dayEnergy`, `universalEnergy`, `personalDayEnergy` |
| Master word on cards and Life Path area | shown or hidden | derived from the shown value: present when the value is 11, 22 or 33 per the spec 0001 supported set |
| Life Path area number | Life Path number | snapshot `lifePathNumber` |
| Insight block | title, summary, affirmation | snapshot `combinedInsight` fields verbatim |
| Insight block | reflection prompt row | snapshot `combinedInsight.reflectionPrompt`, hidden when the stored string is empty |
| Card tap | `localDate` and `energyKind` params | snapshot `localDate` and the tapped card kind from this spec |
| Unsaved notice and retry visibility | shown or hidden | screen `readyUnsaved` state, set only when `saveReading()` throws for the showing key |
| Loading, corrupt and error visibility | shown or hidden | screen state from the load outcome for the current key |
| Colours, type, spacing and radii | every visual value | `useTheme()` tokens from the spec 0002 provider. Zero hardcoded colours in Dashboard files |
| Card, History and Settings icons | glyphs | `@solar-icons/react-native` from packages already in `package.json`, mapped by meaning (calendar, globe, person, clock, gear per `data.json` dashboard content). No new dependency and no new image assets |

**Key invariants**:
- One saved row per local date, enforced by the spec 0003 UNIQUE constraint as backstop behind the in flight guard in this screen
- Shown always equals saved, except in `readyUnsaved` where the unsaved notice says otherwise and the values are the exact values the retry will save
- No fourth combined number is ever calculated or shown from the three energies
- Snapshot values are never recomputed on view, on theme change, on focus reload for the same key, or on retry of a load error
- The displayed date, the snapshot key and the detail params always agree: all three come from the one snapshot being shown. Travelling to an earlier local date (for example west across the date line) therefore shows that date saved snapshot under that date header, correctly
- A load result updates the screen only when its tagged key still equals the current key and the screen is still mounted
- Dashboard writes only through `saveReading()` from spec 0003 and only for the key being loaded, plus the user tapped corrupt recalculate for that same key

**Security model**:
- No accounts, no authentication, no network, no secrets. The single local profile is the implicit user, and Dashboard adds no new reader or writer
- Birth date is private local data (spec 0003). Dashboard never shows it, passes it to no route, and logs nothing from the profile or the snapshot. Corrupt raw text and raw database errors never reach the screen or any log from this feature
- At rest protection stays as spec 0003 states it: app private local storage with no encryption claim

**Configuration required**: None

**Critical test scenarios** (each maps to an acceptance criterion in ## Requirements):
- Happy path: profile exists and today snapshot is saved, so Dashboard shows date, three cards, Life Path area and insight from the snapshot with no calculation, verifies **AC-1**, **AC-2**, **AC-3**, **AC-4**
- Happy path: first view on a new date calculates and saves exactly one row, and a second mount the same date reuses it, verifies **AC-1**
- Failure case: screen stays open past local midnight and rolls to the new date reading without a restart, verifies **AC-6**
- Failure case: no profile routes to onboarding with replace and shows no numbers, verifies **AC-5**
- Failure case: corrupt today snapshot shows an error with recalculate only, and tapping it replaces the row and shows the new reading, verifies **AC-10**
- Failure case: save throws after calculation, so the reading shows with the unsaved notice and retry saves the same values, verifies **AC-11**
- Failure case: a generic read failure shows an error state and the retry action reloads, verifies **AC-12**
- Failure case: repeat focus triggers during one load produce one calculation and one save, verifies **AC-1**
- Navigation case: tapping the Personal card pushes the detail route with the snapshot date and `personalDayEnergy` params, verifies **AC-7**
- Navigation case: History and Settings header buttons reach their named routes with touch targets of at least 44 by 44 points, verifies **AC-8**
- Loading case: during a slow load no card or insight numbers appear, verifies **AC-9**
- Access case: large text stacks the cards in order and each card speaks as one labelled button, verifies **AC-3**, **AC-13**
- Theme case: switching theme with Dashboard open restyles instantly from the same snapshot, verifies **AC-14**
- Privacy case: a code pass over Dashboard files finds no birth date display, no raw logging and no hardcoded colours, verifies **AC-15**, **AC-14**

## Build plan

Ordered as a Tracer Bullet (project default from `docs/scope/scope.md`): one thin thread from profile read through snapshot load or create and save to real rendering first, then the state, freshness, navigation and access layers thicken around it. No schema work, since the target model already lives in spec 0003.

1. Build the end to end thread in `src/app/index.tsx` with presentational pieces in `src/components/`: inline load for the recomputed local date key (profile gate with replace to `/onboarding`, snapshot load, missing snapshot calculated from key parts plus profile Life Path number and saved once, in flight guard per key with stale result tagging), rendering date header, Life Path area, three cards and insight block from snapshot data only with spec 0002 tokens in a vertical scroll view with safe area padding, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-4**, **AC-5**, **AC-9**, **AC-14**
2. Harden the screen states: `readyUnsaved` with notice and same value retry save, `corrupt` state with the tapped recalculate path that calculates and saves through the spec 0003 upsert without rereading the snapshot, and `error` state with retry reload. No raw stored content in any message, satisfies **AC-10**, **AC-11**, **AC-12**, **AC-15**
3. Add freshness triggers: `useFocusEffect` from `expo-router` plus an `AppState` active listener plus one timeout reset each time to the next local midnight, cleanup on unmount, discard the showing reading and any unsaved pending snapshot when the key changes, ignore results for stale keys, satisfies **AC-6**
4. Convert the root layout to a Stack (remove the template tab navigator and explore screen), wire navigation to the named routes in Feature design (card taps with `localDate` and `energyKind` segment params, header History and Settings pushes, onboarding replace). Where a destination route from features 4, 6, 7 or 8 does not exist yet, add a minimal placeholder route file at that path so pushes resolve, marked for the owning feature spec to replace, satisfies **AC-5**, **AC-7**, **AC-8**
5. Finish responsive and access behaviour: cards stack under 360 points width or at font scale 1.3 and above in the same order with a minimum card height from spacing tokens, each card is one accessible button with a spoken label and detail hint, 44 by 44 point targets, meaning carried by text and not colour alone, reading swap announced on date rollover, satisfies **AC-3**, **AC-8**, **AC-13**
6. Run the conformance sweep over Dashboard files: spec 0002 tokens only with zero hardcoded colours, no birth date display or route params, no logging of profile or snapshot values, satisfies **AC-14**, **AC-15**
7. Verify with `npx expo lint` and `npx tsc --noEmit` per `AGENTS.md`, then walk the critical test scenarios on a device build (saved day reuse, new day create, midnight rollover with the screen open, corrupt recalculate, save failure retry, large text, theme switch), satisfies **AC-1**, **AC-6**, **AC-10**, **AC-11**, **AC-13**

## Consequences

**Positive**:
- One display source per date: the saved snapshot, so Dashboard, detail views and History cannot disagree
- The Tracer Bullet thread proves specs 0001, 0002 and 0003 together on a real screen early
- No new tables, dependencies, assets or configuration

**Negative / tradeoffs**:
- Inline load logic in the route screen is harder to unit test than a separate hook. Accepted for one consumer in v1, with extraction kept mechanical by rendering only from snapshot data
- `readyUnsaved` can show values that are not yet in the database. The notice states this plainly, retry saves the identical deterministic values, and a date change discards the pending snapshot, so nothing silently pretends to be saved. History will show no entry for a day whose unsaved reading is dropped at midnight, which is correct because nothing was saved for that date
- The midnight timer and foreground checks add lifecycle care (timer cleanup, in flight joining, stale result tagging) that a mount only screen would avoid
- Tap targets belong to unspeced features 4, 6, 7 and 8, so placeholder routes may be needed until those specs land
- The spec 0003 read seam as drafted (log and delete bad rows on read, per its AC-9) conflicts with AC-10 and AC-15 here. This spec governs Dashboard handling until spec 0003 is amended per the follow up below, and the build must not delete rows on read in the path Dashboard uses

**Neutral**:
- Dashboard owns today freshness only. History and detail views load snapshots by their own date through the same repository and inherit the same immutability
- The no profile gate lives in this screen for now. A root level gate from the onboarding spec can centralise it later without changing the null profile contract used here
- Card theme text is the stored `canonicalTheme` phrase from spec 0001, not the short title words in `data.json`. If the dictionary later gains title words, they must enter through the core snapshot, never through Dashboard alone
- The root navigator changes from the template tabs to a Stack as part of this feature. If History or Settings later want tabs, their specs revisit this with the named routes already fixed

## Follow-up

- [ ] Amend spec 0003 read seam: repository reads return typed corrupt or invalid results to calling code, with no logging of raw values and no row deletion on read (profile rows included), reconciling its AC-9 and AC-10 with AC-10 and AC-15 in this spec
- [ ] Align spec 0001 `EnergyResult.label` values and `data.json` personal energy naming to the pinned strings in this spec (Day Energy, Universal Energy, Personal Day Energy)
- [ ] Reconcile calculation and content version constants and the calculated time convention between specs 0001 and 0003 at build time. Until then the mapping rule in Value sourcing governs Dashboard saves
- [ ] Design the onboarding flow (scope feature 4) at `/onboarding` and confirm the return path into Dashboard after the profile is saved
- [ ] Design the energy detail views (scope feature 6) at `/reading/[localDate]/[energyKind]` against the params contract in AC-7, and replace any placeholder detail route from the build plan
- [ ] Design History (scope feature 7) at `/history` and Settings (scope feature 8) at `/settings`, and replace their placeholder routes from the build plan when built
- [ ] Revisit extracting the inline load logic into a hook if notifications or another screen needs today creation, so creation logic stays in one place
- [ ] Full theme matrix and device access testing stay with scope feature 10, which builds on the Dashboard states in AC-13 and AC-14

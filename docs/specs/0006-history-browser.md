# 0006. History browser

**Date**: 2026-12-18
**Status**: Proposed

## Summary

History becomes a monthly calendar screen at `src/app/history.tsx` that browses saved readings by local date. It marks dates that have a saved reading, shows today with a ring so the marker meaning stays readable without relying on colour, and never creates or recalculates any reading. Tapping a marked date shows a day summary from the frozen snapshot with one button per energy, and each button opens the existing detail view route for that saved date and that energy kind. A person with no profile never reaches History through Dashboard, because Dashboard keeps the gate from spec 0004.

## Context

Scope feature 7 in `docs/scope/scope.md` asks for one saved reading per local date, a monthly calendar or chronological list, a frozen snapshot when a past reading is opened, a clear empty state before the first reading, no backdated generation, and date navigation that never changes the Dashboard date. Spec 0003 provides the reads: one date key per local date with a UNIQUE constraint, `getAllDates()` for the marker list, and `getReadingForDate()` for a summary or corrupt check. Spec 0004 already fixed the History route at `/history` and the detail route at `/reading/[localDate]/[energyKind]`, so History pushes those paths and owns no new route shape.

Three forces shape the decision. First, snapshot immutability from spec 0003: a saved date shows exactly what was saved, and a date without a row stays empty forever unless something outside History saves it. Second, date rules from spec 0001: the device local calendar is the source of truth, and a key is never parsed as a UTC date. Third, the calendar is a browsing surface, not a generator. The scope rules out silent backdated generation, so the calendar marks what exists and does nothing for gaps. The read seam with spec 0003 follows the same rule spec 0004 recorded: reads return typed results with no logging and no row deletion on read, and any repair or delete action belongs to a later settings feature.

> ⚠️ Premise note: This feature assumes the contracts in specs 0001 to 0005 as written, and each is still marked Proposed with no build finished yet. It assumes the Stack root and the named routes in spec 0004, the Dashboard no profile gate in spec 0004 AC-5, and the frozen detail contract in spec 0004 AC-7, since the detail view itself is scope feature 6 and has no spec yet. It also assumes the spec 0003 read seam follows the follow up in spec 0004 (typed results, no logging, no row deletion on read). Those assumptions are stated as constraints below, with follow up items for the detail views, the Settings entry, the spec 0003 amendment, and a root level gate for direct route entry.

## Requirements

**User stories**:
- As a returning user, I want a calendar of my saved readings so I can find and reopen any day I read
- As a user who wants to trust my history, I want each past reading shown exactly as it was saved, with no recalculation
- As a user who missed days, I want those dates to look empty rather than invented or filled in for me
- As a user with large text or a screen reader, I want calendar navigation and day entries labelled clearly so I can browse without relying on colour

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):
- **AC-1**: History is the route `src/app/history.tsx` at `/history` on the Stack root from spec 0004. It is reached by push navigation from Dashboard and Settings (scope feature 8). Dashboard's no profile gate in spec 0004 AC-5 routes to onboarding before Dashboard, so History is not shown through that path when no profile exists, and History reads no profile itself. Direct cold start or deep link entry to `/history` with no profile is not covered by that gate and is tracked as a follow up for a root level gate
- **AC-2**: History opens on a monthly calendar for the month containing the device local date on mount, on focus, on app foreground, and at the next local midnight while open, using the same freshness triggers as spec 0004 AC-6 with cleanup on unmount. History remembers the last seen local date key. When that key moves forward, and only when the viewed month was the previous current month, the view jumps to the new current month, so a deliberately browsed past month survives focus, foreground and rollover. A backward key change (for example west across the date line) updates the last seen key and does not move the viewed month. A deliberately viewed future month is out of range and cannot be reached. Month navigation through the app must not change the Dashboard date or the today reading, and History creates no reading for any date. The next local midnight is computed from local calendar parts (the next local day at 00:00), never as a fixed 24 hour delay, and is recomputed on every focus and foreground event so a timezone change while the app stays open is caught by the next timer fire or the next focus
- **AC-3**: Each day cell shows the day number. Dates with a saved reading are marked with a marker dot plus a screen reader label saying that date has a saved reading. Today's date also shows a ring so the reading state does not rely on colour alone. Future dates with no saved reading show no reading action, and past dates with no saved reading show no reading action
- **AC-4**: On mount, on focus and on date rollover, History reads the saved date list once with `getAllDates()` and uses that list for markers and day summary decisions. Repeated triggers while a read is in flight join the same work. The first load shows the calendar shell with no markers until the list arrives, and a refresh keeps the existing calendar data quietly on screen until the new result arrives
- **AC-5**: The empty state shows only when `getAllDates()` returns no saved dates at all, and replaces the day area with the empty state from `data.json` history content (title "No Readings Yet" and the description about daily readings appearing here), with calm wording and no action that generates readings. When history exists in other months but the viewed month has no readings, History shows a normal marker free calendar instead of the empty state. History never writes to `daily_history`
- **AC-6**: Tapping a marked date cell shows an inline day summary panel below the calendar for that saved date: the date, the three energy rows with each row's label, full value with the word Master when the value is 11, 22 or 33, and canonical theme phrase, plus the combined insight title, summary, reflection prompt when the stored string is non empty, and affirmation. Every value is read from the snapshot for that date with no recalculation and no blend of other dates. Each of the three energy rows is its own button that opens that energy's detail view. Tapping another marked date replaces the summary, a close action returns to the calendar state, and the summary clears when the viewed month changes. During `missingOrCorrupt` the calendar stays visible with the invalid mark kept, and the summary area shows the plain error from AC-8. The invalid mark stays in memory for the date until a fresh date list read revalidates that date
- **AC-7**: Each energy row button in the day summary pushes the existing detail route `/reading/[localDate]/[energyKind]` owned by scope feature 6 with the snapshot `localDate` and that row's kind as one of `dayEnergy`, `universalEnergy`, `personalDayEnergy`. History passes no energy value and no reading object. The detail screen loads the frozen snapshot for that date per spec 0004 AC-7 and never recalculates it
- **AC-8**: When a date exists in the date list but its reading row is missing, corrupt (`CorruptReading`) or fails column validation (`ValidationError`), History keeps the date in the calendar, marks the cell invalid with plain text, keeps the calendar visible, and shows a plain error in the day summary with no recalculate action and no row deletion. A general database read failure for a date maps to the AC-10 error state instead. History never repairs or replaces a stored row
- **AC-9**: While the saved date list is loading on first load, the calendar shell stays in place with no markers and a quiet loading state in the day area, and the layout stays stable when data arrives. A failed date list read replaces the day area with the error state and retry from AC-10. Existing markers stay visible during a refresh until the new result arrives
- **AC-10**: When the saved date list read fails, History shows a plain error state with a retry action that repeats the read for the current local date and viewed month, joining any read already in flight. A failed month jump keeps the target month and retries only the missing or failed reads for that month. No partial markers are shown from a first failed read
- **AC-11**: Month jump buttons and marked date cells are buttons with at least 44 by 44 point touch targets, spoken labels, and hints describing the action (month jump, open that energy's detail view). Unmarked date cells are static accessible text with no button role. Day summary text stacks at large text sizes. Meaning never rests on colour alone, reduced motion is respected, History adds no entrance animation of its own, and the day summary announces itself to screen readers when it opens
- **AC-12**: All History colour, type, spacing and radius values come from spec 0002 tokens through `useTheme()` and themed components, with zero hardcoded colours in History files. A theme switch while History is open renders again instantly with the same reads and triggers no reload
- **AC-13**: History never displays the birth date and never logs profile values, raw snapshot text or raw database errors. Error text on screen is plain History wording with no raw stored content

## Options considered

### Option 1: One calendar screen with inline load logic (chosen)

The route screen at `src/app/history.tsx` owns month state and the date list read inline. Presentational pieces stay outside `src/app/` in `src/components/`, matching `AGENTS.md` and the pattern in spec 0004.

**Pros**:
- Reuses the repository reads spec 0003 already names (`getAllDates`, `getReadingForDate`) with no new queries or tables
- One consumer for list and summary reads in v1, so no shared state to keep fresh across midnight and timezone changes
- The one date list read keeps marker dots cheap while month jumps stay local with no further reads

**Cons**:
- The route file carries month state and the read paths beside layout, so isolated unit testing is harder than a hook
- A second consumer of the saved date list would need an extraction later

### Option 2: Chronological list instead of calendar

A list of saved dates newest first, grouped by month, as the scope also allows.

**Pros**:
- Simpler on small screens and easier to scan titles
- No month grid or marker semantics to test

**Cons**:
- Dates with no reading look like gaps in a list, which hides the one entry per date rule
- Repeated browsing by date is slower, and the scope names the calendar as the richer of the two views

### Option 3: Shared history store

A global store holds the saved date list and readings for History and later screens.

**Pros**:
- One cached list for any future feed or search surface
- Month jumps skip repository calls after the first read

**Cons**:
- The store must stay fresh across date changes, timezone changes and profile edits, which is the hard part of this screen
- Premature for v1, where History is the only consumer and spec 0003 reads are cheap locally

## Decision

**Chosen option**: Option 1: One calendar screen with inline load logic

History is the Expo Router screen at `src/app/history.tsx`. It opens on the month containing the device local date, marks saved dates from one `getAllDates()` read, shows a day summary from the frozen snapshot with one button per energy before pushing the existing detail route for a saved date and that energy kind, and never writes or recalculates anything. Missing, corrupt or invalid rows are marked and explained with no repair action. Load logic stays inline in the screen, following the same choice spec 0004 made for one consumer in v1. Month state is `{ year, month }` with month jumps clamped between January 1900 and the current month, and all calendar geometry derives from local date parts through `LocalDate` from spec 0001 without constructing `Date` objects from key strings.

## Rationale

A calendar makes the one entry per date rule visible at a glance, and the date list read already exists in spec 0003, so no new query shape is needed. Reusing the detail route keeps one frozen reading renderer for today and for history, and the saved date in the path means the detail screen can load the same snapshot by date with no extra params. Each energy row gets its own detail button because the summary shows all three layers at once and each layer has its own detail contract. Marking invalid rows without repair keeps History inside the scope rule against backdated generation and leaves repair to the settings feature that owns destructive actions.

Inline logic follows the same trade spec 0004 accepted: one screen consumes these reads in v1, so a hook would add indirection without a second consumer. The cost is a larger route file, which stays workable if the read steps remain small functions and rendering reads only repository results. A shared store was set aside because date freshness across midnight and timezone changes is the hard part of browsing history, and sharing it before a second consumer exists spreads that risk rather than shrinking it.

## Feature design

**Data model sketch**:
- No new tables, entities, fields or migrations. History reads through spec 0003 repositories only and writes nothing
- `daily_history` (read): one row per `local_date` with UNIQUE constraint from spec 0003. Date list read via `getAllDates()`, single date via `getReadingForDate(key)`. Snapshot shape from spec 0001: `DailyReading` with `localDate`, `dayEnergy`, `universalEnergy`, `personalDayEnergy` as `EnergyResult` values (`value`, `rootNumber`, `label`, `canonicalTheme`, `contextualMeaning`, `calculation`), `lifePathNumber`, `combinedInsight` (`title`, `summary`, `reflectionPrompt`, `affirmation`), `calculationVersion`, `contentVersion` and `calculatedAt`
- `user_profile` is not read by History. The no profile gate belongs to Dashboard per spec 0004 AC-5
- `app_settings` is not read by History. Theme arrives through the spec 0002 `ThemeProvider` and `useTheme()`
- Dashboard config, decided here: History is one calendar screen with a month header, previous and next month buttons, a weekday header row, day cells, an optional inline day summary panel below the calendar, and the empty or error states in the day area. Day cells and month jumps use `@solar-icons/react-native` glyphs where an icon helps, already in `package.json`, with no new image assets. Month state is `{ year, month }` with month 1 to 12. Month range keys are inclusive first and last day of that month through `LocalDate.formatKey()`. Weekday labels come from `Intl.DateTimeFormat` in the device locale with an explicit week start (Monday), so locale and week start are pinned here. The month header uses `Intl.DateTimeFormat` in the device locale with month long and year numeric. The day summary date uses the same day, month and year pattern as spec 0004 (weekday long, month long, day numeric, year numeric). Leading and trailing day cells outside the month are blank, not adjacent month dates, and are not tappable. Month jumps are previous and next buttons only, clamped between January 1900 and the current month, with disabled states at both bounds. Future months cannot be reached
- Routes and navigator, decided here: History is `/history` on the Stack root from spec 0004. It pushes the existing detail route `/reading/[localDate]/[energyKind]` with the saved date and each row's kind. It adds no new route shape and no dynamic segments of its own. The Settings entry belongs to scope feature 8, which owns its route and its push to History

**Copy and glyph table** (every user facing History string is a constant here; no string is generated from raw data):

| Surface | Copy constant | Source |
|---|---|---|
| Screen title | `History` | this spec |
| Month header | month long and year numeric via `Intl.DateTimeFormat`, device locale | this spec |
| Previous and next month | glyphs from `@solar-icons/react-native`, spoken labels `Previous month` and `Next month`, hints `Show the previous month` and `Show the next month` | this spec |
| Saved date cell | marker dot plus spoken label `Saved reading for {date}` and hint `Open the day summary` | this spec |
| Today ring | ring graphic plus the same saved or unmarked cell label | this spec |
| Unmarked date cell | static accessible text with the day number only, no button role | this spec |
| Invalid cell | marker plus spoken label `Saved reading for {date} is unavailable` and plain text note `Unavailable` in the summary | this spec |
| Day summary heading | `Day summary` | this spec |
| Day summary date | day, month and year via `Intl.DateTimeFormat`, device locale | this spec |
| Energy row buttons | snapshot label (pinned as Day Energy, Universal Energy, Personal Day Energy by spec 0004) plus value and theme phrase, hint `Open the {label} detail view` | this spec plus spec 0004 pinned labels |
| Summary insight | snapshot combined insight fields verbatim | spec 0001 snapshot |
| Summary close | glyph from `@solar-icons/react-native`, spoken label `Close day summary`, hint `Return to the calendar` | this spec |
| Loading | `Loading your readings` | this spec |
| Empty state | `No Readings Yet` plus the daily readings description | `data.json` historyContent |
| Error | `History is unavailable right now` plus a `Try again` action with hint `Load the saved readings again` | this spec |
| Summary error | `This reading is unavailable` | this spec |

**State transitions**:

Screen states: `loadingList`, `ready` (calendar with markers), `daySummary` (saved date summary open), `missingOrCorrupt` (date in list with no valid row, calendar still visible), `error`.

- Mount, screen focus, app foreground, or midnight timer fire: recompute the device local date key. If it differs from the last seen key and moved forward, and the viewed month was the previous current month, jump to the new current month. A backward key change only updates the last seen key. Then read the date list (joined if a read for that work is already in flight). First load shows the shell with no markers until the list arrives; a refresh keeps existing data quietly until the new result arrives
- Month jump: clamp to January 1900 through the current month, change the viewed month state, and clear the day summary. No repository read is needed for the month, because markers come from the date list in memory. A failed read keeps its target month and retries only the missing or failed reads for that month
- Day cell tap for a marked date: read that date's snapshot through `getReadingForDate()`. Valid snapshot → `daySummary` with that snapshot. Missing, `CorruptReading` or `ValidationError` → `missingOrCorrupt` for that date, with the calendar still visible and the cell marked invalid. A general database read failure → `error`
- Day cell tap for an unmarked date: no action. No read, no calculation, no write
- `daySummary` open reading action: each energy row button pushes `/reading/[localDate]/[energyKind]` with the snapshot date and that row's kind, passing no value and no reading object. The detail screen loads the frozen snapshot for that date
- Date list read failure → `error` with a retry action that repeats the read for the current local date and viewed month, joining any read already in flight
- A read in flight for a date list or day is never duplicated: repeat triggers join the same work. Every read is tagged with its key or date, and a result that arrives after the key or date has changed or after unmount is ignored

**API surface**:

| Surface | Kind | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| `DailyHistoryRepository.getAllDates()` (spec 0003) | internal read | none | descending list of saved `local_date` strings | none, local single user | read failure → `error` state |
| `DailyHistoryRepository.getReadingForDate(localDate)` (spec 0003) | internal read | `localDate`: string YYYY-MM-DD (req) | saved row, null, `CorruptReading` or `ValidationError` | none, local single user | null, `CorruptReading` or `ValidationError` → `missingOrCorrupt` state; other read failure → `error` state |
| Day summary | internal display | snapshot for the tapped date (req) | date, three energy rows with labels, values, Master word and theme phrases, combined insight fields | none | invalid snapshot → `missingOrCorrupt` state |
| Energy row buttons | navigation push | `localDate`, `energyKind` segment params (both req) | detail view at `/reading/[localDate]/[energyKind]` (scope feature 6) | none | target route belongs to feature 6 |
| Month jump controls | UI event | target month (req) | viewed month state, no repository read | none | clamped at January 1900 and current month |
| Settings entry | navigation push from feature 8 | none | `/history` (this feature) | none | push belongs to feature 8 |

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| Load trigger | current local date key and viewed month | `LocalDate.toLocalParts(new Date())` at trigger time, device local calendar per spec 0001, formatted into month state and the last seen key |
| Freshness checks | check times | `useFocusEffect` from `expo-router` on focus, `AppState` `active` listener on foreground, one timeout reset each time to the next local midnight computed from local calendar parts (AC-2) |
| Month state | `{ year, month }` | derived from the current local date parts on mount, or changed by clamped previous and next month jumps |
| Month range keys | inclusive first and last day of the viewed month | `LocalDate.formatKey()` from spec 0001 on month parts, no `Date` built from key strings |
| Weekday labels and month header | locale text | `Intl.DateTimeFormat` in the device locale with pinned options (weekday short with Monday week start for the header row, month long and year numeric for the month header) |
| Marker dots | which dates have readings | `getAllDates()` return per spec 0003, intersected with the viewed month for display |
| Day cell labels | spoken marker text | derived from whether the date key appears in the date list: saved reading marker, today ring, invalid mark, or static unmarked text |
| Day summary | date, three rows with values, Master word, theme phrases, insight fields | parsed snapshot from `getReadingForDate()` per spec 0003, same snapshot fields as spec 0004 displays |
| Energy row buttons | `localDate` and `energyKind` params | snapshot `localDate` and each row's kind (`dayEnergy`, `universalEnergy`, `personalDayEnergy`) from this spec |
| Invalid cell and summary | invalid state | `getReadingForDate()` returning null, `CorruptReading` or `ValidationError` for a date that exists in the date list (AC-8) |
| Empty state | title and description | `data.json` history content (`No Readings Yet` plus the daily readings description) |
| Colours, type, spacing and radii | every visual value | `useTheme()` tokens from the spec 0002 provider. Zero hardcoded colours in History files |
| Month jump, close and cell glyphs | glyphs | `@solar-icons/react-native` from packages already in `package.json`. No new dependency and no new image assets |

**Key invariants**:
- History writes nothing to `daily_history` or any other table and never recalculates a stored reading
- A date without a saved row stays without a reading, including past gaps, and is never backfilled from this screen
- One saved row per local date, enforced by the spec 0003 UNIQUE constraint behind the date list read
- Shown always equals the saved snapshot for the date, including the day summary and the detail view it opens
- The displayed month, marker list and day summary always come from reads tagged for that month or date, and a stale result never updates the shown state
- Month keys are derived from local parts through `LocalDate` from spec 0001, never by constructing `Date` from key strings, so no UTC shift can move a day
- Date navigation in History never changes the device date or the Dashboard reading, and Dashboard freshness is unaffected by History month state

**Security model**:
- No accounts, no authentication, no network, no secrets. The single local profile is the implicit user, and History adds no new reader or writer beyond the spec 0003 repository reads it already names
- Birth date is private local data (spec 0003). History never shows it, passes it to no route, and logs nothing from the profile or the snapshot. Corrupt raw text and raw database errors never reach the screen or any log from this feature
- At rest protection stays as spec 0003 states it: app private local storage with no encryption claim

**Configuration required**: None

**Critical test scenarios** (each maps to an acceptance criterion in ## Requirements):
- Happy path: a month with saved readings shows marker dots on those dates and no marker on gaps, verifies **AC-3**, **AC-4**
- Happy path: opening a saved date shows the day summary with three energy rows and insight from that snapshot, and each row button pushes the detail route with that date and the matching energy kind and no reading object, verifies **AC-6**, **AC-7**
- Happy path: month jumps clamp at January 1900 and the current month with disabled states at bounds and no repository read for a jump, verifies **AC-2**
- Empty state: a device with no saved readings shows the empty state and generates nothing, while a month with no readings inside existing history shows a marker free calendar instead, verifies **AC-5**
- Failure case: a date in the list with a missing, corrupt or validation error row keeps the cell marked invalid, keeps the calendar visible, and shows no recalculate action, verifies **AC-8**
- Failure case: a failed date list read shows an error and the retry action repeats the read for the current local date and viewed month, verifies **AC-10**
- Loading case: during a first slow read the calendar shell stays in place with no markers, and a refresh keeps existing markers until the new result arrives, verifies **AC-9**
- Date case: a screen left open past local midnight jumps to the new month only when the viewed month was the previous current month, and returning from the detail screen does not throw away a deliberately browsed past month, verifies **AC-2**
- Navigation case: History is reached by push from Dashboard and back returns to Dashboard, and the no profile gate means History is not shown through Dashboard when no profile exists, verifies **AC-1**
- Access case: month jumps and marked date cells speak as labelled buttons with hints, unmarked cells are static text, the day summary announces itself, large text stacks summary text, and today ring plus marker text carry meaning without colour alone, verifies **AC-11**
- Theme case: switching theme with History open restyles instantly from the same reads, verifies **AC-12**
- Privacy case: a code pass over History files finds no birth date display, no raw logging and no hardcoded colours, and error copy contains no raw stored content, verifies **AC-13**, **AC-12**

## Build plan

Ordered as a Tracer Bullet (project default from `docs/scope/scope.md`): one thin thread from the date list read to a marked calendar first, then day summary, invalid marking, freshness and access layers thicken around it. No schema work, since the target model already lives in spec 0003.

1. Build the end to end thread in `src/app/history.tsx` with presentational pieces in `src/components/`: open on the current month with `{ year, month }` state, read the date list once, render the weekday header with `Intl.DateTimeFormat` and pinned Monday week start, day cells with markers and the today ring, and the blank leading and trailing cells, all from spec 0002 tokens in a stable shell, satisfies **AC-1**, **AC-3**, **AC-4**, **AC-9**, **AC-12**
2. Add clamped previous and next month jumps between January 1900 and the current month with disabled states at bounds, no repository read for a jump, and summary clearing on month change, satisfies **AC-2**, **AC-4**
3. Add the day summary read on a marked date tap, the full snapshot insight display with reflection prompt when non empty and the Master word on master values, and three energy row buttons that push `/reading/[localDate]/[energyKind]` with the saved date and each row's kind, satisfies **AC-6**, **AC-7**
4. Handle missing, corrupt and validation error rows: keep the date in the calendar, keep the calendar visible, mark the cell invalid with plain text, and show the summary error with no recalculate and no deletion, satisfies **AC-8**
5. Add the empty state from `data.json` history content when the date list is empty, the quiet loading shell, and the error state with retry for a failed list read, satisfies **AC-5**, **AC-9**, **AC-10**
6. Add freshness triggers with `useFocusEffect`, an `AppState` active listener and one timeout reset each time to the next local midnight from local calendar parts, forward key rollover only when the viewed month was the previous current month, cleanup on unmount, and stale result tagging, satisfies **AC-2**
7. Finish access and conformance: labelled month jumps and marked date cells with hints, static unmarked cells, day summary announcement, 44 by 44 point targets, stacked summary text, meaning in text not colour alone, spec 0002 tokens only with zero hardcoded colours, no birth date or raw logging, satisfies **AC-11**, **AC-12**, **AC-13**
8. Verify with `npx expo lint` and `npx tsc --noEmit` per `AGENTS.md`, then walk the critical test scenarios on a device build (marker dots, month bounds, day summary and three detail pushes, invalid row marking, empty versus marker free month, first load and refresh loading, large text, theme switch, midnight rollover and return from detail), satisfies **AC-1** to **AC-4**, **AC-6** to **AC-11**

## Consequences

**Positive**:
- The one entry per date rule is visible on screen, so history gaps are honest rather than hidden
- Reusing the detail route keeps one frozen reading renderer for today and for history
- No new tables, dependencies, assets, configuration or query shapes, and no dead month range read

**Negative / tradeoffs**:
- Inline load logic in the route file is harder to unit test than a separate hook. Accepted for one consumer in v1, with extraction kept mechanical by rendering only repository results
- A full `getAllDates()` read grows with history length over years. Acceptable for a local single profile app in v1, with a follow up if the date list becomes large enough to page
- Invalid rows stay visible and unexplained beyond plain text until a repair feature exists, which is honest but leaves a known gap
- The detail route belongs to scope feature 6 and has no spec yet, so History depends on that contract until it lands
- Direct cold start or deep link entry to `/history` with no profile is not covered by the Dashboard gate, so a root level gate follow up is needed for that path

**Neutral**:
- History is reached through Dashboard or Settings after onboarding, so the no profile gate stays in Dashboard per spec 0004 AC-5. A root level gate from a later spec can centralise it without changing this screen
- Month freshness follows the same triggers as spec 0004, so the two screens behave the same across midnight and timezone changes
- The Settings push to History belongs to scope feature 8, which owns that entry point and its route
- If a future feed or search screen needs the saved date list, the inline read logic can move to a hook then, without changing the repository contract used here

## Follow-up

- [ ] Design the energy detail views (scope feature 6) at `/reading/[localDate]/[energyKind]` against the params contract in AC-7, including how a saved date loads the frozen snapshot with no recalculation
- [ ] Design the Settings entry at `/settings` (scope feature 8), which owns the push to `/history` named in AC-1
- [ ] Amend spec 0003 read seam per the follow up in spec 0004: typed missing, corrupt and invalid results from all reads, no logging of raw values, no row deletion on read
- [ ] Consider a root level profile gate for direct cold start or deep link entry to `/history` and other post onboarding routes, keeping the null profile contract from spec 0004
- [ ] Consider paging `getAllDates()` or a date index if history length makes the full list read slow on device
- [ ] Revisit extracting the inline read logic into a hook if a second consumer of the saved date list appears
- [ ] Full theme matrix and device access testing stay with scope feature 10, which builds on the History states in AC-11 and AC-12

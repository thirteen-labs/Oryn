# 0008. Energy detail views

**Date**: 2026-12-18
**Status**: Proposed

## Summary

The energy detail screen shows one saved energy for one date, in full: how the number was calculated, what it means, and how it sits in the day's reading. It lives at `/reading/[localDate]/[energyKind]`, the route specs 0004 and 0006 already push to, and it loads the frozen snapshot (the reading saved for that date) itself with a single read. The screen never calculates, never saves and never edits, so a past date always shows exactly what was stored. Missing, corrupt or broken links land on one plain error state with a way back.

## Context

Dashboard (spec 0004) and History (spec 0006) both end in a tap that must open one energy in detail, and both pinned the route contract in advance: params only, `localDate` and `energyKind`, no reading object passed. Neither screen can hand over its snapshot, so the detail screen must load the row itself through the spec 0003 repository. The master spec (7.3) lists what the view must contain: energy label and number, root notation such as 22/4 as a clearly secondary detail, layer name, calculation breakdown, canonical meaning, contextual explanation, a short optional reflection prompt, and navigation back to the dashboard. For Personal Day the breakdown must show the full Universal and Life Path values added, never their roots.

Three forces shape the design. Snapshot immutability from spec 0003: a saved date never changes, so a detail view for an old date must show the stored reading as stored, even after content versions change. Single writer discipline: readings enter the table only through Dashboard's load path, and Settings rewrites future rows only when the date of birth changes, so this screen must never calculate or save, or a tap could race the unique date key. Content sourcing from spec 0001: the snapshot already carries label, value, root number, theme phrase, contextual sentence, calculation string and the day's combined insight, so the screen needs no live dictionary reads and cannot drift from what was saved.

> ⚠️ Premise note: This feature assumes the contracts in specs 0001, 0003, 0004 and 0006 as written, and all are still marked Proposed with no build finished yet. It resolves the open follow up items in specs 0004 and 0006 that ask for this design against the AC-7 params contract. If those contracts change, this spec follows.

## Requirements

**User stories**:
- As a user who tapped an energy card, I want the full breakdown of that one number so I can see how it was derived and what it means
- As a user comparing the three layers, I want to switch energy without walking back to the dashboard
- As a user opening a past date from History, I want the detail to show exactly what was saved for that date
- As a user following an old or broken link, I want a plain message and a way back, never a crash or a number that was never saved

**Acceptance criteria** (the contract, each criterion is IDed and independently checkable):
- **AC-1**: The screen lives at `src/app/reading/[localDate]/[energyKind].tsx`. Both segment params arrive as single strings, since a missing segment is the router's own unmatched route and never reaches this screen. `energyKind` must be exactly one of `dayEnergy`, `universalEnergy`, `personalDayEnergy`. `localDate` must pass `LocalDate.parseKey` from spec 0001 and round trip through `LocalDate.formatKey` back to the same string, so only canonical keys: array values, whitespace and shapes like `2026-1-8` are rejected. Any other value is an invalid link and shows the plain error state of AC-7 with no raw param text on screen
- **AC-2**: The screen performs one automatic `DailyHistoryRepository.getReadingForDate(localDate)` read per set of params per push of the route, plus at most one read per explicit retry tap, reads no profile, and performs no write of any kind (no calculate, save, upsert or delete). Each push of the route mounts a fresh screen with one fresh read; pop discards the screen and any in-flight work. A theme switch, an app foreground event or a local date rollover while the screen is open triggers no reload, and the params date keeps showing its frozen snapshot. Nothing displayed is recomputed on view
- **AC-3**: In the ready state, section order from top is: a custom date header with back control, since the native Stack header is hidden for this route, then the focused energy block, the remaining two energies as compact rows, and the combined insight block. The header date shows the validated snapshot `localDate` parts, equal to the route param after validation, formatted per the Value sourcing row and never parsed as UTC. The focused block shows, in order: layer caption (`Day layer`, `Universal layer` or `Personal layer` by kind), the snapshot label as heading, the full value with the word Master when the value is 11, 22 or 33, root notation as `value/rootNumber` secondary and only for master values, the snapshot `calculation` string verbatim, the `canonicalTheme` phrase, the `contextualMeaning` sentence, and the day's `combinedInsight.reflectionPrompt` hidden when the string is blank after trim. The compact rows show the remaining two kinds in Day, Universal, Personal relative order with icon, label, value with Master word and theme phrase. The combined insight block shows title, summary and affirmation verbatim, with no prompt repeat. No Life Path area appears, and no fourth combined number is ever shown
- **AC-4**: Each compact row is a button that replaces the current route with the same `localDate` and that row's `energyKind`, so back never walks through sibling energies. When the replaced screen reaches `ready` it announces `Showing {label}` to screen readers, and only then: never on first mount and never from a failure state
- **AC-5**: The back control runs one pinned handler in every state, including every failure state: `router.canGoBack() ? router.back() : router.replace('/')`, so it returns to Dashboard or History depending on who pushed, and on a cold deep link lands on Dashboard. The control is labelled `Go back`, is at least 44 by 44 points with that accessible name, and the hardware back button stays native
- **AC-6**: When the read returns no saved reading for the date, the screen shows a plain state with the pinned missing copy and a way back through the AC-5 control. It never calculates or saves, shows no numbers, and generates no backdated reading
- **AC-7**: The screen owns a pure parse and schema check of the row's `result_json` into the spec 0001 `DailyReading` shape, including checking that `snapshot.localDate` equals the route param. When that parse or schema check fails, the stored snapshot is corrupt, the date mismatches, or params are invalid, the screen shows the same family of plain error state with back only: no recalculate action (that lives on Dashboard per spec 0004 AC-10), no partial render, no row deletion, and no raw stored text shown or logged
- **AC-8**: When the repository read throws for any reason other than parse or schema failure, such as the database being unavailable or locked, the screen shows the plain error state with the pinned copy, a retry action, and the AC-5 back control. Each retry tap triggers at most one re-read for the same params, and if it throws again the screen returns to the same error state. Error wording is screen owned, and no raw database error reaches the screen or any log
- **AC-9**: While the read is in flight the screen shows a quiet loading state with the pinned loading copy and no reading numbers from any date. The custom header and the AC-5 back control stay available, the header date derives from the validated param parts, and the content area keeps a minimum height from the spec 0002 `xxl` spacing token. Routine loads are not announced to screen readers
- **AC-10**: All colour, type, spacing and radius values come from spec 0002 tokens through `useTheme()` and the themed components, with zero hardcoded colours. A theme switch while the screen is open restyles instantly with no reload and no navigation reset. Large text scrolls vertically without clipping. The back control and compact rows are 44 by 44 point buttons using the spoken labels and hints pinned in the screen constants. Meaning is carried in text and never colour alone, and the screen adds no entrance animation so reduced motion needs no special case
- **AC-11**: The screen never displays the birth date and never logs route params, snapshot values, raw corrupt text or raw database errors. All wording on screen for states is this screen's own plain text
- **AC-12**: Every reading value shown comes from the parsed snapshot for the params date. The `calculation` string is displayed verbatim with no re-reduction on screen. Fixed chrome strings (layer captions, state messages, back label) are constants owned by this screen. No prediction wording is added anywhere by this screen

## Options considered

### Option 1: Read only detail over the saved snapshot (chosen)

The route screen validates params, reads the snapshot once through the spec 0003 repository, and renders everything from it.

**Pros**:
- Immutability and the single writer rule hold by construction; Dashboard stays the writer for readings created while viewing
- One failure surface (missing, corrupt, invalid, read error) and no duplicated calculation logic
- Matches the params only contract that specs 0004 and 0006 already push against

**Cons**:
- A corrupt date cannot be repaired from here; the person must go back to Dashboard to recalculate
- A cold deep link to an unsaved date shows an error instead of a reading

### Option 2: Detail creates missing readings like Dashboard

The screen calculates and saves when no snapshot exists for the params date.

**Pros**:
- A deep link to today always ends in a reading
- Symmetric with Dashboard's create once path

**Cons**:
- Two writers on one unique date key invite duplicate handling and race risk for no gain, since Dashboard already owns creation
- History browsing must never backdate readings, so creation would need date checks that add risk at a tap target

### Option 3: Pass the reading through navigation

The pushing screen hands its snapshot object via route params or a shared store.

**Pros**:
- No repository read on the detail screen
- Values guaranteed identical to the pushing screen

**Cons**:
- Route params should carry identifiers, not payloads, and a shared store must stay fresh across dates, the same risk spec 0004 rejected for Dashboard
- History and Dashboard would each need to carry the object, and a cold deep link has no object to carry

## Decision

**Chosen option**: Option 1: Read only detail over the saved snapshot

The screen at `/reading/[localDate]/[energyKind]` validates params, performs one automatic `getReadingForDate` read under the keyed state owner, and renders the focused energy block first, then the remaining two energies as tappable compact rows that replace the route, then the day's combined insight. All reading content comes from that one snapshot; fixed chrome (layer captions, state messages, back label) is owned by this screen as constants. Missing, corrupt, invalid and read failure states are plain and write free, and only a repository throw earns a retry action.

## Rationale

Snapshot immutability and the single writer rule are the load bearing forces here: spec 0003 promises a saved date never changes, and readings enter the table only through Dashboard's load path, so a read only detail view is the design where this screen can never disagree with History or Dashboard. Loading by params also satisfies both sibling specs without amending them, because spec 0004 AC-7 passes no reading object and spec 0006 opens the same route from its day summary.

Content comes from the snapshot only because `contentVersion` exists to detect content drift: reading the live dictionary on an old date would show current wording under an old version stamp. The day's saved reflection prompt sits in the focused block because that is where master 7.3 lists the optional prompt, and the combined insight block keeps title, summary and affirmation without repeating it. Sibling rows replace rather than push so the back chain stays one hop to the origin, which matters from both entry points.

## Feature design

**Data model sketch**:
- No new tables, entities, fields or migrations. This feature is read only
- `daily_history` (read): at most one row per `local_date`, via `DailyHistoryRepository.getReadingForDate(localDate)` per spec 0003, returning a saved row, null, or a corrupt result
- Parsing: spec 0003 may flag unparseable JSON as a corrupt result, and the screen performs the schema check of the parsed object into the spec 0001 `DailyReading` shape. Failure at either layer becomes the `corrupt` state, with no row deletion and no logging at this screen
- Snapshot fields consumed: `localDate`, the three `EnergyResult` values (`value`, `rootNumber`, `label`, `canonicalTheme`, `contextualMeaning`, `calculation`), `lifePathNumber` (only inside the Personal Day calculation string, never as its own element), `combinedInsight` (`title`, `summary`, `reflectionPrompt`, `affirmation`). Version fields and `calculatedAt` are stored but not displayed
- `user_profile` is not read, and `app_settings` is not read (theme arrives through the spec 0002 `ThemeProvider`)
- Route file `src/app/reading/[localDate]/[energyKind].tsx`, with presentational pieces in `src/features/energy-detail/` (focused block, compact row, state views) styled through spec 0002 tokens

**State transitions**:

Screen states: `loading`, `ready`, `missing`, `corrupt` (also used for invalid params), `readError`.

Ownership: one screen local state owner, a small hook or reducer inside the route module, keyed by canonical `localDate|energyKind`. A key change resets to `loading` synchronously, results arriving after unmount or for a stale key are ignored, and the retry action is ignored while a read is in flight.

Outcome classification. Parse and schema failures never delete a row and never log, and this table supersedes the spec 0003 AC-9 caller rule (log and delete on validation failure) for this screen, per the scope follow up amending spec 0003's read seam:

| Outcome | State |
|---|---|
| Params invalid (AC-1) | `corrupt` |
| Read returns null | `missing` |
| Parse or schema failure of `result_json`, or stored `localDate` mismatch | `corrupt` |
| Read throws otherwise, database unavailable or locked | `readError` |
| Valid snapshot | `ready` |

- Mount with params: validate params, then one automatic read, then land per the table
- `readError` retry action: at most one re-read per tap for the same params, then land per the table again
- Sibling row tap: replace route with new `energyKind`, new key, synchronous reset to `loading`, one fresh read
- Theme switch: re-render tokens only, no state change, no read
- Date rollover while open: no state change, the params date snapshot stays shown

**API surface**:

| Surface | Kind | Key inputs | Key outputs | Auth | Key errors |
|---|---|---|---|---|---|
| Route push from Dashboard or History | navigation push | `localDate`: string YYYY-MM-DD (req), `energyKind`: one of three kinds (req) | detail screen | none, local single user | invalid params → plain error state |
| `DailyHistoryRepository.getReadingForDate(localDate)` (spec 0003) | internal read | `localDate`: string YYYY-MM-DD (req) | saved snapshot, null, or corrupt result | none, local single user | throw → `readError` state, corrupt → `corrupt` state |
| Compact row tap | navigation replace | `localDate`, new `energyKind` (req) | same route, new kind | none, local single user | owned by this screen |
| Back control | pop, else replace to `/` | none | origin screen or Dashboard | none | empty stack → replace `/` |

**Value sourcing**:

| Action | Value produced / displayed | Source |
|---|---|---|
| Load trigger | read key | route `localDate` param as a single string, `parseKey` valid and `formatKey` round trip equal (AC-1), device local calendar, never parsed as UTC |
| Date header | human readable date | validated snapshot `localDate` parts, equal to the route param after validation, built into a local `Date` with `new Date(year, monthIndex, day)` and formatted by `Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })` in the device locale. Never `new Date('YYYY-MM-DD')`. The `EEEE, MMMM d, yyyy` pattern in `data.json` is the visual reference for the same output |
| Focused block | label, value, theme phrase, contextual sentence, calculation | snapshot `reading[kind]` for `kind = energyKind` |
| Focused block | layer caption | constant map by kind: `Day layer`, `Universal layer`, `Personal layer`, pinned in this spec |
| Focused block | Master word | derived from the shown value being 11, 22 or 33 (spec 0001 supported set) |
| Focused block | root notation | `value/rootNumber` from the snapshot, shown only for master values |
| Focused block | reflection prompt | snapshot `combinedInsight.reflectionPrompt`, shown only when `trim()` is non empty |
| Compact rows | the two non focused kinds in Day, Universal, Personal relative order | snapshot fields for those kinds |
| Compact row tap | replace params | validated snapshot `localDate` plus that row's kind |
| Combined insight block | title, summary, affirmation | snapshot `combinedInsight` verbatim |
| Focused block and rows | icons | `@solar-icons/react-native` mapping pinned by spec 0004 from `data.json`: calendar for Day, globe for Universal, person for Personal. Already in `package.json`, no new dependency or asset |
| Back control | destination | `router.canGoBack() ? router.back() : router.replace('/')`, the AC-5 handler, in every state |
| All visuals | colour, type, spacing, radius | spec 0002 tokens via `useTheme()`, zero hardcoded colours |
| State screens | message wording and control labels | the screen constants table below, fixed strings owned by this screen, no snapshot content |

**Screen constants** (fixed strings owned by this screen, no snapshot content):

| Use | Value |
|---|---|
| Loading copy | `Loading reading` |
| Missing copy | `No reading is saved for this date.` |
| Corrupt or invalid copy | `This reading could not be read.` |
| Read error copy | `The reading could not be loaded.` |
| Retry control | label `Retry` |
| Back control | label `Go back` |
| Row spoken label | `{label}, {value} Master, {canonicalTheme}`, with ` Master` present only for 11, 22 and 33 |
| Row hint | `Open the {label} detail view`, same style as the spec 0006 row hints |
| Sibling announcement | `Showing {label}`, only on reaching `ready` after a replace |
| Focused block icon | the kind icon, decorative, hidden from screen readers |
| Focused block sublabels | none, the AC-3 order carries the structure |
| Prompt visibility | shown when `combinedInsight.reflectionPrompt.trim()` is non empty, verbatim |
| Combined insight heading | snapshot `combinedInsight.title` |

**Key invariants**:
- Read only: no calculate, save, upsert or delete from this screen, ever
- Shown equals saved: every reading value equals the snapshot for the params date; no fourth combined number is ever computed or shown; master values display full with root notation secondary only
- One automatic read per param set per push of the route, plus at most one per retry tap; no reload on theme change, foreground or date rollover
- Failure classification: parse or schema failure and stored date mismatch are `corrupt` with no row deletion and no logging; any other read throw is `readError`
- The params date is frozen: rollover while open keeps showing that date's snapshot
- No birth date on screen; no params, snapshot values, corrupt text or database errors in any log

**Security model**:
- No accounts, no authentication, no network, no secrets. The single local profile is the implicit user, and this screen adds no writer plus one read path
- Read access limited to the one saved row for the requested date through the spec 0003 repository, so parameterised SQL stays inside the repository and route params are never concatenated into SQL
- Birth date is private local data per spec 0003: never displayed, never passed as a route param, never logged. The Life Path number appears only inside the snapshot calculation string for Personal Day
- At rest protection stays as spec 0003 states it: app private local storage, no encryption claim

**Configuration required**: None

**Critical test scenarios** (each maps to an acceptance criterion in ## Requirements):
- Happy path: tap the Universal card on Dashboard → route opens with the snapshot date and `universalEnergy` → focused Universal block with calculation, two compact rows, insight block, verifies **AC-1**, **AC-3**
- Happy path: open a past date from History and tap its Personal row → same route shows that date's frozen snapshot with no recalculation, verifies **AC-2**, **AC-3**
- Navigation case: tap the Day compact row → route replaces so back returns to the origin and not through siblings, new energy label announced, verifies **AC-4**, **AC-5**
- Failure case: cold deep link to a date with no saved row → plain missing state with back, no calculation, no numbers, verifies **AC-6**
- Failure case: corrupt `result_json` → plain error, no raw text, no recalculate action, verifies **AC-7**
- Failure case: invalid `energyKind` or malformed date → same plain error with no raw param echo, verifies **AC-1**, **AC-7**
- Failure case: repository throw → plain error, each retry tap re-reads once and a second throw returns to the same state, verifies **AC-8**
- Failure case: row whose stored `localDate` differs from the route param → corrupt state with no content shown, verifies **AC-7**
- Loading case: slow read shows quiet loading with no numbers and a stable layout, verifies **AC-9**
- Access case: large text scrolls without clipping, back and rows speak as labelled 44 point buttons, meaning not colour alone, verifies **AC-10**
- Theme case: switch theme while open → instant restyle, no reload, no navigation reset, verifies **AC-10**, **AC-2**
- Privacy case: code pass over screen files finds no birth date display, no raw logging, no hardcoded colours, verifies **AC-11**, **AC-10**
- Content case: calculation string shown verbatim, master values full, no fourth number, no prediction wording added, verifies **AC-12**, **AC-3**

## Build plan

Ordered as a Tracer Bullet (project default from `docs/scope/scope.md`): one thin thread from params through the single snapshot read to the focused block first, then day context, states, navigation and the access sweep thicken around it. No schema work, since the model is read only.

1. Create the route at `src/app/reading/[localDate]/[energyKind].tsx` with presentational pieces in `src/features/energy-detail/`: param validation with the canonical round trip, one automatic snapshot read under the keyed state owner, the custom header with the native Stack header hidden, date and pinned back handler, and the focused energy block rendered from the snapshot with spec 0002 tokens, satisfies **AC-1**, **AC-2**, **AC-3**, **AC-12**
2. Add day context below: the remaining two energies as compact rows in fixed order with icons, and the combined insight block with title, summary and affirmation, satisfies **AC-3**
3. Add the states: quiet loading, missing plain error with back, corrupt plain error with back, read error with retry, invalid params folded into the plain error, outcome classification per the state table, all copy from the screen constants with no raw content anywhere, satisfies **AC-6**, **AC-7**, **AC-8**, **AC-9**, **AC-11**
4. Wire navigation: sibling rows replace the route, back pops or replaces to `/` on an empty stack, 44 point targets with spoken labels and hints, kind change announced to screen readers, satisfies **AC-4**, **AC-5**, **AC-10**
5. Run the access and theme sweep: tokens only, large text scroll layout, meaning not colour alone, no entrance animation, instant theme restyle with no reload, satisfies **AC-10**, **AC-2**, **AC-11**
6. Verify with `npx expo lint` and `npx tsc --noEmit` per `AGENTS.md`, then walk the critical test scenarios on a device build (both entry points, sibling switch, deep link back fallback, missing, corrupt, read error retry, large text, theme switch), satisfies **AC-1** through **AC-12**

## Consequences

**Positive**:
- One display source per date: Dashboard, History and detail can never disagree, and the spec 0003 immutability promise holds by construction
- No schema, dependency, asset or configuration change, and the route contract both sibling specs pinned is honoured without amending them
- One plain failure family plus one retry state keeps the screen small and cheap to test

**Negative / tradeoffs**:
- A corrupt date cannot be repaired from this screen; the person must go back to Dashboard to recalculate, one extra hop on a rare path
- A cold deep link to an unsaved date shows an error instead of a reading, which is honest but less seamless than creating on tap
- Load once per params means a row replaced elsewhere (Dashboard recalculate) can show stale state while this screen stays mounted; each push mounts a fresh screen, so the practical window is tiny but not zero

**Neutral**:
- Layer captions, state messages and back label are new fixed strings owned by this spec, and they enter no snapshot
- The deferred root level profile gate from the scope will later sit above this route; until then the missing state covers a profileless deep link, because an install with no profile has no saved readings
- This screen displays the spec 0001 `calculation` string verbatim, so the promise that Personal Day shows full Universal plus Life Path values stays owned by spec 0001

## Follow-up

- [ ] Spec 0001 must pin its `calculation` string format for Personal Day to show the full Universal and Life Path values added, per master spec 7.3, before this feature builds; this screen displays the string verbatim and cannot fix a rooted breakdown
- [ ] Replace any placeholder `/reading/[localDate]/[energyKind]` route file left by the spec 0004 build plan step 4 with this screen
- [ ] The deferred root level profile gate (scope, raised by spec 0006) should cover this route when it lands; no gate is built here

# 0001. Numerology core engine

**Date**: 2026-12-18
**Status**: In Progress

## Summary

A pure TypeScript numerology calculation engine with zero React or Expo dependencies. It implements digit reduction preserving master numbers 11, 22, 33; calculates Day Energy, Universal Energy, Life Path, and Personal Day Energy; provides a frozen canonical dictionary of 12 energy meanings; composes a daily reading with title, summary, three layer explanations, reflection prompt, and affirmation; and exports local date utilities for correct calendar date handling. The engine throws descriptive errors on invalid input and includes a content version hash in every reading so stored snapshots can detect content drift.

## Requirements

**User stories**:
- As a developer, I want a pure TypeScript numerology engine so I can calculate energies in any layer without platform coupling
- As a user, I want my daily reading to use the exact canonical formulas so the numbers are consistent and verifiable
- As a developer, I want to inspect how each number was derived so I can show calculation breakdowns in the UI
- As a system, I want stored readings to carry a content version so I can detect when definitions have changed

**Acceptance criteria**:
- **AC-1**: `reduceNumber` returns one of 12 supported values (1-9, 11, 22, 33) for any valid positive integer input; master numbers 11, 22, 33 are never reduced further
- **AC-2**: `reduceNumber(33)` returns 33 (not 6); `reduceNumber(22)` returns 22 (not 4); `reduceNumber(11)` returns 11 (not 2)
- **AC-3**: `calculateDayEnergy(day)` equals `reduceNumber(day)` for day 1-31; day 22 returns 22; day 29 returns 11; day 31 returns 4
- **AC-4**: `calculateUniversalEnergy` sums all digits of DDMMYYYY (including leading zeros in day/month) then reduces; 18/12/2026 yields 22 (1+8+1+2+2+0+2+6=22)
- **AC-5**: `calculateLifePathNumber` sums all digits of DOB in DDMMYYYY order then reduces; 24/08/1995 yields 11 (2+4+0+8+1+9+9+5=38→11)
- **AC-6**: `calculatePersonalDayEnergy` adds full universalEnergy + full lifePathNumber (not roots) then reduces; universal 22 + lifePath 11 = 33; universal 22 + lifePath 7 = 11
- **AC-7**: Canonical energy definitions cover all 12 values with the exact meanings from the master spec; master meanings override root meanings (11 uses Emotional Day, not Connections)
- **AC-8**: `calculateDailyReading` returns a complete DailyReading with localDate, three EnergyResult objects (each with value, rootNumber, label, canonicalTheme, contextualMeaning, calculation), lifePathNumber, combinedInsight (title, summary, reflectionPrompt, affirmation), calculationVersion, contentVersion, calculatedAt
- **AC-9**: Combined insight uses non-deterministic language ("may be", "consider", "could support", "invitation to reflect"); never predicts events; shows all three layers; describes balance/tension when themes differ
- **AC-10**: Invalid input (negative, NaN, Infinity, decimals, zero final value) throws a descriptive Error with the input value and reason
- **AC-11**: `LocalDate.toLocalParts(Date)` extracts day, month, year in local time; `formatKey(parts)` returns YYYY-MM-DD; `parseKey(key)` returns parts; no UTC conversion
- **AC-12**: Engine has zero React, React Native, or Expo imports

## Decision

**Chosen option**: Option 1: Individual pure functions + composer

The engine exports: `reduceNumber`, `calculateDayEnergy`, `calculateUniversalEnergy`, `calculateLifePathNumber`, `calculatePersonalDayEnergy`, `calculateDailyReading`, `LocalDate` utilities, and types `NumerologyNumber`, `EnergyResult`, `DailyReading`, `LocalDateParts`, `EnergyDefinitions`, `ContentVersion`. Canonical definitions are a frozen constant with the 12 entries below. Content version is SHA-256 of the definitions JSON truncated to 16 hex chars. Errors are thrown for invalid input with a standardized format. All functions are pure with no side effects. Internal functions (`reduceNumber`, `calculateDayEnergy`, `calculateUniversalEnergy`, `calculatePersonalDayEnergy`, `sumDigits`) are not re-exported from the barrel; `calculateDailyReading`, `calculateLifePathNumber`, `LocalDate`, and types are public. `calculateLifePathNumber` is public so onboarding can derive a Life Path from a date of birth without duplicating the reduction formula, per spec 0005.

**Implementation skills**: `audit` (`.agents/skills/audit/`): project conventions and stack rules

## Feature design

**Data model sketch**:
- No persistence in this engine (handled by data layer feature)
- Types only:
  - `NumerologyNumber = 1|2|3|4|5|6|7|8|9|11|22|33`
  - `LocalDateParts = { day: number; month: number; year: number }`
  - `EnergyResult = { value: NumerologyNumber; rootNumber: 1|2|3|4|5|6|7|8|9; label: string; canonicalTheme: string; contextualMeaning: string; calculation: string }`
  - `DailyReading = { localDate: string; dayEnergy: EnergyResult; universalEnergy: EnergyResult; personalDayEnergy: EnergyResult; lifePathNumber: NumerologyNumber; combinedInsight: { title: string; summary: string; reflectionPrompt: string; affirmation: string }; calculationVersion: number; contentVersion: string; calculatedAt: string }`
  - `EnergyDefinitions = Record<NumerologyNumber, { theme: string; meaning: string }>`

**Canonical energy definitions (frozen, source of truth)**:
| Value | Theme | Meaning |
|-------|-------|---------|
| 1 | Begin / Start | Initiate, launch something, take a first step, begin a project or move an idea forward |
| 2 | Connections, peace and relationships | Build connections, nurture relationships, cooperate, seek peace and resolve conflict constructively |
| 3 | Communication, parties and fun | Communicate, socialize, express ideas, attend gatherings and enjoy life |
| 4 | Working hard, putting in effort | Discipline, practical tasks, organization, steady effort and productivity |
| 5 | Travel, sex and change | Travel, exploration, sexuality, spontaneity, transformation and new experiences |
| 6 | Home and family | Family, home, loved ones, care, domestic responsibilities and stability |
| 7 | Learn, no body exercise, just mind day | Mental activity, study, research, reading and reflection |
| 8 | Money focus | Money, business, finances, material goals, career and resources |
| 9 | Complete/end something | Closure, finishing tasks, settling unfinished business, completion and release |
| 11 | Emotional day / love | Emotions, love, affection, sensitivity and emotional connections |
| 22 | Build something | Construction, creation, building, long-term projects, foundations and turning ideas into tangible form |
| 33 | Ego / influence universally | Ego, visibility, influence, authority, broader impact and the way actions affect others |

Master meanings override root meanings: 11 uses Emotional Day (not Connections), 22 uses Build Something (not Working Hard), 33 uses Ego/Universal Influence (not Home/Family).

**API surface**:
| Function | Key inputs | Key outputs | Errors |
|---|---|---|---|
| `reduceNumber(value: number)` | finite non-negative integer | `NumerologyNumber` | throws if invalid |
| `calculateDayEnergy(day: number)` | 1-31 | `NumerologyNumber` | throws if invalid |
| `calculateUniversalEnergy(date: LocalDateParts)` | day, month, year | `NumerologyNumber` | throws if invalid |
| `calculateLifePathNumber(dob: LocalDateParts)` | day, month, year | `NumerologyNumber` | throws if invalid |
| `calculatePersonalDayEnergy(universal, lifePath)` | two NumerologyNumber | `NumerologyNumber` | throws if invalid |
| `calculateDailyReading(localDate, lifePathNumber)` | LocalDateParts, NumerologyNumber | `DailyReading` | throws if invalid |
| `LocalDate.toLocalParts(date: Date)` | Date | `LocalDateParts` | throws if invalid |
| `LocalDate.formatKey(parts)` | LocalDateParts | string (YYYY-MM-DD) | throws if invalid |
| `LocalDate.parseKey(key: string)` | string | `LocalDateParts` | throws if invalid |

Internal functions (not barrel-exported): `reduceNumber`, `calculateDayEnergy`, `calculateUniversalEnergy`, `calculatePersonalDayEnergy`, `sumDigits`. `calculateLifePathNumber` is barrel-exported, per spec 0005.

**Value sourcing**:
| Action | Value produced | Source |
|---|---|---|
| `reduceNumber` | reduced NumerologyNumber | digit sum loop on input `value` |
| `calculateDayEnergy` | dayEnergy value | `reduceNumber(dayOfMonth)` |
| `calculateUniversalEnergy` | universalEnergy value | `reduceNumber(sumDigits(day)+sumDigits(month)+sumDigits(year))` |
| `calculateLifePathNumber` | lifePathNumber value | `reduceNumber(sumDigits(dob.day)+sumDigits(dob.month)+sumDigits(dob.year))` |
| `calculatePersonalDayEnergy` | personalDayEnergy value | `reduceNumber(universalEnergy + lifePathNumber)` (full values, never roots) |
| `calculateDailyReading` | three EnergyResult objects | each via above functions |
| `calculateDailyReading` | canonicalTheme | `ENERGY_DEFINITIONS[value].theme` |
| `calculateDailyReading` | contextualMeaning | context template + `ENERGY_DEFINITIONS[value].meaning` |
| `calculateDailyReading` | combinedInsight fields | deterministic composer (see Composer algorithm below) |
| `calculateDailyReading` | contentVersion | `SHA256(JSON.stringify(ENERGY_DEFINITIONS)).slice(0, 16)` (stable across runs) |
| `calculateDailyReading` | calculationVersion | `1` (increments only when reduction formula, energy calc, or composer logic changes; not for typo fixes) |
| `calculateDailyReading` | calculatedAt | local ISO string: `new Date().toLocaleString('sv-SE') + 'T' + new Date().toLocaleTimeString('sv-SE')` (matches localDate, no UTC shift) |
| `LocalDate.toLocalParts` | day, month, year | `date.getDate()`, `date.getMonth()+1`, `date.getFullYear()` |
| `LocalDate.formatKey` | YYYY-MM-DD string | zero-padded parts |
| `LocalDate.parseKey` | LocalDateParts | split on '-', parse ints, validate real calendar date (year 1900-2100, month 1-12, day valid for month/year including leap years) |

**Context templates** (used for `contextualMeaning`):
- Day Energy: "The day carries a theme of {meaning}."
- Universal Energy: "The wider atmosphere is associated with {meaning}."
- Personal Day Energy: "Your personal theme invites you to reflect on {meaning}."

**Composer algorithm** (deterministic, produces `combinedInsight`):
1. Title: "Daily Reading for {localDate}" (e.g., "Daily Reading for 2026-12-18")
2. Summary: Concatenate three layer summaries: "{Day label}: {Day meaning}. {Universal label}: {Universal meaning}. {Personal label}: {Personal meaning}." If two or three share the same theme, merge: "{Label1} and {Label2} both emphasize {shared meaning}; {Label3} brings {different meaning}."
3. Reflection prompt: Select from theme-matched pool (e.g., for 1: "What first step could you take today?"; for 11: "What emotional connection needs your attention?"); always phrased as invitation ("Consider...", "You might...", "An opportunity to...")
4. Affirmation: Theme-matched positive statement (e.g., for 4: "Steady effort builds lasting results."; for 33: "Your influence extends further than you know."); never guarantees outcomes
5. Language guard: Never use "will", "guarantee", "predict", "must"; always use "may", "could", "might", "invites", "consider"

**Error message format** (all functions):
`throw new Error(\`[FunctionName] Invalid input: \${JSON.stringify(input)} — \${reason}\`)`
Example: `[reduceNumber] Invalid input: -5 — must be a finite non-negative integer`

**Key invariants**:
- `reduceNumber` output ∈ {1,2,3,4,5,6,7,8,9,11,22,33} for all valid inputs
- `reduceNumber(11) === 11`, `reduceNumber(22) === 22`, `reduceNumber(33) === 33`
- Day Energy ≠ 33 (max day 31 → max sum 4 → max 22)
- Personal Day Energy uses full universal + full lifePath (never roots)
- No combined fourth energy (never `reduceNumber(day + universal + personal)`)
- Content version changes iff `ENERGY_DEFINITIONS` object changes
- All date operations use local calendar components (no UTC)
- `calculatedAt` and `localDate` always agree (same local calendar day)
- `LocalDate.parseKey` rejects invalid calendar dates (2026-02-30, 2026-13-01, year <1900 or >2100)
- Error messages follow standard format with function name, input, and reason

**Security model**:
- No authentication, no network, no secrets
- Date of birth never logged or transmitted
- Pure functions: no side effects, no global state

**Configuration required**: None

**Critical test scenarios** (each maps to an acceptance criterion):
- Happy path: reduceNumber for every supported output (1-9, 11, 22, 33), verifies **AC-1**, **AC-2**
- Happy path: Day Energy for days 1-31, verifies **AC-3**
- Happy path: Universal Energy for representative dates across months/years including 18/12/2026=22, verifies **AC-4**
- Happy path: Life Path for known DOBs (24/08/1995=11), verifies **AC-5**
- Happy path: Personal Day with master combinations (22+11=33, 22+7=11, 11+11=22), verifies **AC-6**
- Canonical definitions completeness: all 12 values present with exact themes/meanings from master spec table, verifies **AC-7**
- DailyReading structure: all fields present, contentVersion stable (SHA256 16-char), calculationVersion=1, verifies **AC-8**
- Composer language: non-deterministic phrasing, all three layers shown, no predictions, summary merges shared themes, verifies **AC-9**
- Invalid inputs: negative, NaN, Infinity, 1.5, zero final value all throw with standard format, verifies **AC-10**
- LocalDate: toLocalParts/formatKey/parseKey roundtrip, no UTC shift; parseKey rejects 2026-02-30, 2026-13-01, year 1899/2101, verifies **AC-11**
- No React/Expo imports in built bundle, verifies **AC-12**
- calculatedAt and localDate agree at timezone boundaries (e.g., 23:59 local = next day UTC)

## Build plan

1. [x] Create `src/core/numerology/types.ts` with all type definitions (`NumerologyNumber`, `LocalDateParts`, `EnergyResult`, `DailyReading`, `EnergyDefinitions`), satisfies **AC-1**, **AC-7**, **AC-8**
2. [x] Create `src/core/numerology/reduceNumber.ts` with digit reduction preserving masters, satisfies **AC-1**, **AC-2**
3. [x] Create `src/core/numerology/dateParts.ts` with `sumDigits`, `LocalDate` utilities (toLocalParts, formatKey, parseKey with calendar validation), satisfies **AC-11**
4. [x] Create `src/core/numerology/calculateDayEnergy.ts`, satisfies **AC-3**
5. [x] Create `src/core/numerology/calculateUniversalEnergy.ts`, satisfies **AC-4**
6. [x] Create `src/core/numerology/calculateLifePath.ts`, satisfies **AC-5**
7. [x] Create `src/core/numerology/calculatePersonalDay.ts`, satisfies **AC-6**
8. [x] Create `src/core/numerology/energyDefinitions.ts` with frozen `ENERGY_DEFINITIONS` constant (12 entries from master spec table) and `contentVersion` = SHA256(JSON).slice(0,16), satisfies **AC-7**, **AC-8**
9. [x] Create `src/core/numerology/contextTemplates.ts` with three context templates (Day/Universal/Personal), satisfies **AC-9**
10. [x] Create `src/core/numerology/composeDailyInsight.ts` deterministic composer (title, summary with merge logic, reflection prompt pool, affirmation pool, language guard), satisfies **AC-8**, **AC-9**
11. [x] Create `src/core/numerology/calculateDailyReading.ts` orchestrating all calculations, using canonical definitions only (no content param), local ISO calculatedAt, satisfies **AC-8**, **AC-9**
12. [x] Create `src/core/numerology/index.ts` public exports (`calculateDailyReading`, `calculateLifePathNumber`, `LocalDate`, types), satisfies **AC-12**
13. [x] Verify zero React/Expo imports in `src/core/numerology/`, satisfies **AC-12**

## Consequences

**Positive**:
- Pure functions: trivial to unit test, no mocking needed, runs in any JS environment
- Explicit formulas: matches master spec exactly, calculation breakdowns derivable for UI
- Content versioning: stored snapshots can detect definition drift automatically (SHA256 16-char)
- Tracer Bullet ready: UI can consume individual energies immediately
- Local ISO `calculatedAt` agrees with `localDate` at timezone boundaries
- Standardized error format aids debugging and logging

**Negative / tradeoffs**:
- No tests written per engineer decision (violates master spec requirement for exhaustive tests)
- Throws errors: callers must validate at boundaries (UI, data layer) before calling
- Frozen definitions: localization or alternate interpretations require engine change
- Internal functions not exported: callers needing individual energies must use `calculateDailyReading` and destructure

**Neutral**:
- Calculation version hardcoded to 1; future formula changes need version bump and migration consideration
- `contentVersion` uses SHA256 truncated to 16 hex chars; collision risk negligible for 12-entry object
- `parseKey` validates calendar dates; year range 1900-2100 covers all realistic DOBs

## Follow-up

- [ ] Add Jest/vitest config and write exhaustive tests for all ACs (master spec requires this)
- [ ] Consider `Result<T, E>` return type if error handling proves cumbersome at call sites
- [ ] If localization needed, make `ENERGY_DEFINITIONS` injectable in `calculateDailyReading` (would require `contentSource` field in `DailyReading`)
- [ ] Reflection prompt and affirmation pools per theme: define full pools in `composeDailyInsight.ts` (currently only examples given)

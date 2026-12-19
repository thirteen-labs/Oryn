# Verify: Numerology core engine · spec 0001 · updated 2026-12-19

_Steps derived from spec 0001 acceptance criteria and its Value sourcing table. `/check verify` runs these; `/test` locks the durable ones._

## Commands

- [x] `npx tsc --noEmit` → no errors in `src/core/numerology/` (pre-existing CSS module errors in template files are out of scope) → AC-12
- [x] Grep `src/core/numerology/` for imports from react, react-native, or expo → zero matches → AC-12

## Acceptance criteria coverage

### Reduction and masters

- [x] Call `reduceNumber(11)`, `reduceNumber(22)`, `reduceNumber(33)` → each returns itself unchanged → AC-1, AC-2
- [x] Call `reduceNumber(29)` and `reduceNumber(38)` → 11 → AC-1
- [x] Call `reduceNumber(10)` → 1, `reduceNumber(999)` → 9 → AC-1
- [x] Call `reduceNumber(-5)`, `NaN`, `Infinity`, `1.5`, `0` → each throws an Error whose message includes the function name, input, and reason → AC-10

### Energy calculations

- [x] `calculateDayEnergy(22)` → 22, `calculateDayEnergy(29)` → 11, `calculateDayEnergy(31)` → 4, `calculateDayEnergy(1)` → 1 → AC-3
- [x] `calculateDayEnergy(0)` and `calculateDayEnergy(32)` → throw → AC-3
- [x] `calculateUniversalEnergy({day:18, month:12, year:2026})` → 22; confirm all four year digits summed (1+8+1+2+2+0+2+6) → AC-4
- [x] `calculateLifePathNumber({day:24, month:8, year:1995})` → 11 → AC-5
- [x] `calculatePersonalDayEnergy(22, 11)` → 33, `(22, 7)` → 11, `(11, 11)` → 22, `(22, 2)` → 6 → full master values, never roots → AC-6

### Definitions and reading

- [x] `ENERGY_DEFINITIONS` has exactly 12 keys; 11 theme is Emotional day / love, 22 is Build something, 33 is Ego / influence universally → master meanings override roots → AC-7
- [x] `calculateDailyReading({day:18, month:12, year:2026}, 11)` returns every field: localDate, three EnergyResult objects, lifePathNumber, combinedInsight (four fields), calculationVersion, contentVersion, calculatedAt → AC-8
- [x] Labels are exactly Day Energy, Universal Energy, Personal Day Energy → AC-8, spec 0004 pinned wording
- [x] universalEnergy.value → 22, personalDayEnergy.value → 33 (22+11), personalDayEnergy.rootNumber → 6, lifePathNumber → 11, calculationVersion → 1 → AC-8
- [x] `contentVersion` is 16 lowercase hex characters and equals `sha256(JSON.stringify(ENERGY_DEFINITIONS)).slice(0, 16)`; recompute twice → identical → AC-8
- [x] combinedInsight.title → "Daily Reading for 2026-12-18" → AC-9
- [x] combinedInsight summary, reflectionPrompt and affirmation show all three layers, merge shared themes, and are deterministic for the same input → AC-9
- [x] Lowercased combined insight text contains none of will, guarantee, predict, must → AC-9

### Dates

- [x] `LocalDate.formatKey({day:1, month:2, year:2026})` → "2026-02-01" → AC-11
- [x] `LocalDate.parseKey("2024-02-29")` → `{day:29, month:2, year:2024}` (leap day) → AC-11
- [x] `LocalDate.toLocalParts(new Date(2026, 11, 18))` → `{day:18, month:12, year:2026}`, local time, no UTC shift → AC-11
- [x] `LocalDate.parseKey` rejects "2026-02-30", "2026-13-01", "1899-01-01", "2101-01-01" → AC-11
- [x] Build a Date at 23:59 local where UTC is the next day → toLocalParts and calculatedAt agree with localDate → AC-11

### Value sourcing rows

- [x] `reduceNumber` value produced by the digit sum loop on its input; vary input and confirm the loop, not a hardcoded map → AC-1
- [x] `calculateDayEnergy` value sourced from `reduceNumber(dayOfMonth)`, not a table → AC-3
- [x] `calculateUniversalEnergy` value sourced from `reduceNumber(sumDigits(day)+sumDigits(month)+sumDigits(year))`; vary the year digits → AC-4
- [x] `calculateLifePathNumber` value sourced from the DOB digits in DDMMYYYY order; vary the DOB → AC-5
- [x] `calculatePersonalDayEnergy` value sourced from `reduceNumber(universal + lifePath)` with full values; vary both inputs including masters → AC-6
- [x] `calculateDailyReading` EnergyResult values come from the three calculation functions; canonicalTheme comes from `ENERGY_DEFINITIONS[value].theme` → AC-7, AC-8
- [x] contextualMeaning comes from the layer context template plus `ENERGY_DEFINITIONS[value].meaning` → AC-9
- [x] combinedInsight fields come from the deterministic composer; recompute the same reading and compare → AC-9
- [x] contentVersion comes from SHA-256 of definitions JSON truncated to 16 hex chars; edit a definition in a scratch copy and confirm the version changes → AC-8
- [x] calculationVersion is the constant 1 → AC-8
- [x] calculatedAt comes from the local ISO string formula and matches localDate → AC-11
- [x] `LocalDate.toLocalParts` reads getDate, getMonth+1, getFullYear in local time → AC-11
- [x] `LocalDate.formatKey` zero-pads parts; `LocalDate.parseKey` splits, parses ints and validates the calendar date → AC-11

## Acceptance-criteria coverage

- AC-1 reduction outputs · AC-2 masters preserved · AC-3 Day Energy · AC-4 Universal Energy · AC-5 Life Path · AC-6 Personal Day full masters · AC-7 definitions · AC-8 reading shape · AC-9 composer language and layers · AC-10 invalid input errors · AC-11 local dates · AC-12 no platform imports

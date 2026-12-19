# Verify: Local data layer · spec 0003 · updated 2026-12-19

_Steps derived from spec 0003 acceptance criteria. `/check verify` runs these; `/test` locks the durable ones._

## Commands

- [x] `npx tsc --noEmit` → no errors in `src/data/` (pre-existing CSS module errors in template files are out of scope) → AC-1
- [x] `npx expo lint` → no errors or warnings in `src/data/` → AC-9
- [x] Apply `src/data/migrations/0001_initial.sql` to a fresh SQLite database → all four tables created with exact columns from the spec → AC-1, AC-2
- [x] `npx expo export --platform ios --output-dir <temp>` → bundle succeeds and the generated `.hbc` contains `CREATE TABLE IF NOT EXISTS user_profile` → AC-1, AC-11

## Schema and migrations

- [x] Fresh install → `getDatabase()` opens `oryn.db`, `migrations` has version 1, tables `user_profile`, `daily_history`, `app_settings`, `migrations` exist → AC-1, AC-2, AC-11
- [x] `user_profile` has `CHECK (id = 1)`; inserting id 2 is rejected → AC-2
- [x] `daily_history.local_date` is UNIQUE; same date inserted twice leaves one row → AC-7
- [x] Second init applies zero new migrations; `resetDatabase()` drops all four tables and a fresh init reruns them → AC-11
- [x] `getDatabase()` called twice returns the same instance → AC-13
- [x] Device local date drives `local_date`; changing timezone across midnight still keys by local calendar, not UTC → AC-14

## Repositories

- [x] `completeOnboarding({ profile, theme, reading })` writes profile, `app_settings.theme` and first reading in one transaction. Force a failure midway and confirm all three roll back → AC-8
- [x] `getProfile()` roundtrips birth date, Life Path, reminder fields and merges `theme` from settings; missing theme returns `system` → AC-3, AC-12
- [x] `saveProfile()` twice → second throws, profile count stays 1 → AC-2, AC-3
- [x] `updateTheme('forest')` writes only `app_settings.theme`, not `user_profile` → AC-12
- [x] `setSetting('theme', 'midnight')` then `getSetting('theme')` returns `midnight`; `getAllSettings()` includes it → AC-5
- [x] `getSetting('theme')` with no row returns `system` → AC-12
- [x] `saveReading` for a date then `getReadingForDate` returns a parsed `DailyHistoryRow` with a valid `reading` snapshot → AC-4, AC-9
- [x] Save the same `local_date` twice → one row, second values win → AC-7
- [x] `getReadingsInRange(start, end)` is inclusive and newest first; `getAllDates()` is newest first → AC-4
- [x] Insert a row whose `result_json` is invalid JSON → `getReadingForDate` returns `CorruptReading { raw, error }` and does not throw → AC-10
- [x] Insert a row with an invalid column type → read throws `ValidationError { row, issues }`, no crash → AC-9
- [x] `updateDateOfBirth` with a different DOB: past `result_json` is byte identical, future rows have the new Life Path and recalculated Personal Day, rows beyond 365 days untouched, processing in groups of 100 → AC-6, AC-8
- [x] `clearAll()` empties all four tables including `migrations`; the next read defaults theme to `system` → AC-11, AC-12
- [x] `calculation_version` equals the numerology core major and `content_version` equals the core content hash constant → AC-15

## Acceptance-criteria coverage

- AC-1 database and schema · AC-2 exact columns and single profile · AC-3 profile methods · AC-4 history methods · AC-5 settings methods · AC-6 snapshot immutability and future recalc · AC-7 unique date keys · AC-8 transactions and batching · AC-9 Zod validation · AC-10 corrupt JSON · AC-11 migrations · AC-12 theme in settings · AC-13 singleton · AC-14 local dates · AC-15 version constants

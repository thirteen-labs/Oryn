# 0003. Local data layer (SQLite + repositories)

**Date**: 2026-12-18
**Status**: In Progress

## Summary

A local-only SQLite persistence layer using `expo-sqlite` with three tables (`user_profile`, `daily_history`, `app_settings`), a custom lightweight migration runner, and three repository interfaces (`ProfileRepository`, `DailyHistoryRepository`, `SettingsRepository`). Enforces snapshot immutability (past readings never auto-update), single-profile constraint, unique daily date keys, and transaction safety for multi-step writes. Zod validation on read, recoverable error handling for corrupted JSON. Theme preference stored only in `app_settings`. No tests per engineer decision (deferred to follow-up).

## Requirements

**User stories**:
- As a user, I want my profile (DOB, Life Path, reminders, theme) saved locally so it persists across app restarts
- As a user, I want each day's reading saved once so history builds up over time
- As a user, I want past readings to never change even if the app updates its interpretations
- As a developer, I want repository interfaces so feature code doesn't contain raw SQL
- As a developer, I want migrations so schema changes are safe and reversible
- As a system, I want corrupt data handled gracefully without crashing the app

**Acceptance criteria**:
- **AC-1**: `expo-sqlite` database opens on first use; schema created via migration runner (version table + numbered SQL files)
- **AC-2**: Three tables exist with exact columns from data.json (minus `theme` from `user_profile`): `user_profile` (single row, `CHECK id=1`), `daily_history` (`local_date` UNIQUE), `app_settings` (key-value, includes `theme`), `migrations` (version, applied_at)
- **AC-3**: `ProfileRepository` implements: `getProfile`, `saveProfile`, `completeOnboarding`, `updateTheme`, `updateReminderSettings`, `updateDateOfBirth`, `clearAll`
- **AC-4**: `DailyHistoryRepository` implements: `getReadingForDate`, `saveReading`, `getReadingsInRange`, `getAllDates`, `clearHistory`, `deleteReading`
- **AC-5**: `SettingsRepository` implements: `getSetting`, `setSetting`, `getAllSettings`
- **AC-6**: Snapshot immutability: `saveReading` inserts new row (or updates same `local_date`); never auto-updates existing rows when content version changes; `updateDateOfBirth` recalculates future Personal Day readings only (existing rows where `local_date > today`, up to 365 days), preserves past `result_json`
- **AC-7**: No duplicate date keys: `daily_history.local_date` UNIQUE constraint; `saveReading` uses `INSERT OR REPLACE` on conflict
- **AC-8**: Transactions: `completeOnboarding` writes profile, `app_settings.theme` and initial `saveReading` in one transaction for onboarding; `updateDateOfBirth` + future readings recalculation in one transaction (batched in chunks of 100)
- **AC-9**: Zod validation on every repository read; invalid rows throw `ValidationError { row, issues }`; calling code catches, logs, deletes corrupt row, returns `null`/empty
- **AC-10**: Corrupted `result_json`: catch parse error, return `CorruptReading { raw: string, error: Error }` instead of `DailyHistoryRow`, never crash app
- **AC-11**: Migration runner: `migrations` table (version, applied_at); numbered `.sql` files (`NNNN_name.sql`, 4-digit zero-padded) in `src/data/migrations/`; runs on DB init; idempotent via `CREATE TABLE IF NOT EXISTS` and version check; forward-only (no rollback), `resetDatabase()` drops all tables for dev
- **AC-12**: Theme preference only in `app_settings` (key `theme`); `ProfileRepository.updateTheme` delegates to `SettingsRepository.setSetting`; default theme `'system'` if key missing
- **AC-13**: Database singleton with lazy init; `getDatabase(): Promise<SQLiteDatabase>` caches the promise; all callers `await`
- **AC-14**: `local_date` derived from device local calendar date at calculation time (`format(deviceLocalDate, 'yyyy-MM-dd')`); not UTC
- **AC-15**: `calculation_version` = numerology core semver major; `content_version` = interpretation content hash/version; defined as constants in `schemas.ts`

## Decision

**Chosen option**: Option 1: expo-sqlite + custom migration runner + repositories

Use `expo-sqlite` (Expo's recommended wrapper). Build a ~50-line migration runner (`migrations` table + `0001_initial.sql`, `0002_...sql` in `src/data/migrations/`). Implement three repository classes with Zod validation on read. Transactions for multi-step writes. Corrupt JSON handled gracefully. Theme only in `app_settings`.

**Implementation skills**: `audit` (`.agents/skills/audit/`): project conventions and stack rules

## Feature design

**Data model sketch**:
- `user_profile` (single row enforced by application logic in `ProfileRepository.saveProfile` — throws if profile exists; `CHECK (id = 1)` kept as defense-in-depth):
  - `id` INTEGER PRIMARY KEY CHECK (id = 1)
  - `birth_date` TEXT NOT NULL (YYYY-MM-DD)
  - `life_path_number` INTEGER NOT NULL
  - `reminder_enabled` INTEGER NOT NULL DEFAULT 0
  - `reminder_hour` INTEGER NOT NULL DEFAULT 8
  - `reminder_minute` INTEGER NOT NULL DEFAULT 0
  - `notification_privacy` TEXT NOT NULL DEFAULT 'reading' ('reading' | 'generic')
  - `created_at` TEXT NOT NULL (ISO UTC, `new Date().toISOString()`)
  - `updated_at` TEXT NOT NULL (ISO UTC)
- `daily_history` (one per local date):
  - `id` INTEGER PRIMARY KEY AUTOINCREMENT
  - `local_date` TEXT NOT NULL UNIQUE (YYYY-MM-DD, derived from device local calendar at calculation time)
  - `day_energy` INTEGER NOT NULL
  - `universal_energy` INTEGER NOT NULL
  - `personal_energy` INTEGER NOT NULL
  - `life_path_number` INTEGER NOT NULL
  - `result_json` TEXT NOT NULL (full DailyReading snapshot)
  - `calculation_version` INTEGER NOT NULL (numerology core semver major)
  - `content_version` TEXT NOT NULL (interpretation content hash/version)
  - `calculated_at` TEXT NOT NULL (ISO UTC)
- `app_settings` (key-value):
  - `key` TEXT PRIMARY KEY
  - `value` TEXT NOT NULL
  - `updated_at` TEXT NOT NULL (ISO UTC)
  - Keys used: `theme` (obsidian|midnight|amethyst|forest|ivory|system; default `'system'`), plus future settings
- `migrations` (migration runner):
  - `version` INTEGER PRIMARY KEY
  - `applied_at` TEXT NOT NULL (ISO UTC)

**Onboarding completion input**:
`ProfileRepository.completeOnboarding(input)` takes `input = { profile, theme, reading }`, where `profile` holds `birthDate` as YYYY-MM-DD, `lifePathNumber`, `reminderEnabled`, `reminderHour`, `reminderMinute`, and `notificationPrivacy`, `theme` is a `ThemeMode`, and `reading` is a `DailyReading` from spec 0001. The caller passes no timestamps and no `daily_history` key. The repository derives `birth_date` from the validated profile input, takes `local_date` from `reading.localDate`, and creates ISO UTC `created_at` and `updated_at` values from one call time, then writes all three rows in one transaction.

**State transitions**:
- App start → `await getDatabase()` → migration runner checks `migrations` table → applies pending SQL (`CREATE TABLE IF NOT EXISTS` + version check) → done
- Onboarding → `ProfileRepository.completeOnboarding(input)` writes profile, `app_settings.theme`, and the first `DailyHistoryRepository.saveReading()` row in one transaction
- Daily read → `DailyHistoryRepository.getReadingForDate(today)` → if exists return `DailyHistoryRow`; if `CorruptReading` return error UI; if `null` → calculate via numerology core → `saveReading()`
- Profile DOB change → `ProfileRepository.updateDateOfBirth(dob)` → compute new Life Path (numerology core) → update profile `life_path_number` + `updated_at` → for each existing `daily_history` row where `local_date > today` (up to 365 days): recalc Personal Day using full Universal + new Life Path → `saveReading()` upsert each in same transaction (batched 100)
- Theme change → `SettingsRepository.setSetting('theme', mode)` → `ProfileRepository.getProfile()` reads theme from settings on next call

**API surface**:
| Repository | Method | Input | Output | Notes |
|---|---|---|---|---|
| ProfileRepository | `getProfile()` | — | `Promise<UserProfile \| null>` | Returns null if not onboarded; merges `theme` from settings (default `'system'`) |
| ProfileRepository | `saveProfile(profile)` | `UserProfileInsert` | `Promise<void>` | Transaction; throws if profile exists |
| ProfileRepository | `completeOnboarding(input)` | `{ profile, theme, reading }` as defined above | `Promise<void>` | One transaction for profile, `app_settings.theme`, and the first reading; repository owns date keys and ISO UTC timestamps |
| ProfileRepository | `updateTheme(theme)` | `ThemeMode` | `Promise<void>` | Delegates to `SettingsRepository.setSetting('theme', theme)` |
| ProfileRepository | `updateReminderSettings(s)` | `{enabled, hour, minute, privacy}` | `Promise<void>` | |
| ProfileRepository | `updateDateOfBirth(dob)` | `string (YYYY-MM-DD)` | `Promise<void>` | Transaction + future recalc (batched 100) |
| ProfileRepository | `clearAll()` | — | `Promise<void>` | Deletes rows from all 4 tables (including `migrations`) |
| DailyHistoryRepository | `getReadingForDate(date)` | `string (YYYY-MM-DD)` | `Promise<DailyHistoryRow \| CorruptReading \| null>` | Zod validated; corrupt JSON returns `CorruptReading` |
| DailyHistoryRepository | `saveReading(reading)` | `DailyHistoryInsert` | `Promise<void>` | Upsert on `local_date` (`INSERT OR REPLACE`) |
| DailyHistoryRepository | `getReadingsInRange(start, end)` | `string, string` | `Promise<DailyHistoryRow[]>` | Inclusive range, descending (newest first) |
| DailyHistoryRepository | `getAllDates()` | — | `Promise<string[]>` | Descending, no limit; for calendar view |
| DailyHistoryRepository | `clearHistory()` | — | `Promise<void>` | |
| DailyHistoryRepository | `deleteReading(date)` | `string (YYYY-MM-DD)` | `Promise<void>` | |
| SettingsRepository | `getSetting(key)` | `string` | `Promise<string \| null>` | |
| SettingsRepository | `setSetting(key, value)` | `string, string` | `Promise<void>` | |
| SettingsRepository | `getAllSettings()` | — | `Promise<Record<string, string>>` | |

**Value sourcing**:
| Action | Value produced | Source |
|---|---|---|
| `getProfile` | `UserProfile` | `user_profile` row + `app_settings.theme` (default `'system'`) |
| `saveProfile` | inserted row | input params + `created_at`/`updated_at` = `new Date().toISOString()` |
| `completeOnboarding` | profile, theme setting and first reading rows | `input.profile` → `user_profile`, `input.theme` → `app_settings.theme`, `input.reading` → `DailyHistoryInsert`; `local_date` from `reading.localDate`, timestamps from one `new Date().toISOString()` call |
| `updateDateOfBirth` | updated profile + future readings | DOB input → Life Path calc (numerology core spec `calculateLifePathNumber`) → future Personal Day recalc (numerology core `calculatePersonalDayEnergy`) for existing rows `local_date > today` (max 365) |
| `getReadingForDate` | `DailyHistoryRow \| CorruptReading \| null` | `daily_history` row → Zod parse; corrupt JSON → `CorruptReading { raw, error }` |
| `saveReading` | upserted row | `DailyReading` from numerology core (`calculateDailyReading`) → `DailyHistoryInsert` mapping → JSON stringify `result_json` |
| `getReadingsInRange` | `DailyHistoryRow[]` | `daily_history` where `local_date BETWEEN ? AND ?` ORDER BY `local_date DESC` |
| `getSetting('theme')` | `ThemeMode` | `app_settings` where `key = 'theme'` (default `'system'`) |
| `setSetting` | upserted row | input + `updated_at` = `new Date().toISOString()` |
| `clearAll` | all tables empty | `DELETE FROM` each table (including `migrations`) |
| `getDatabase()` | `SQLiteDatabase` | `expo-sqlite.openDatabaseSync('oryn.db')` (native) / `openDatabaseAsync` (web); promise cached |

**Key invariants**:
- `user_profile` has exactly 0 or 1 rows (enforced by `ProfileRepository.saveProfile` + `CHECK id=1`)
- `daily_history.local_date` is unique (no duplicate daily readings)
- `result_json` is immutable once written (never auto-updated by content version change)
- `updateDateOfBirth` only affects future `local_date > today` (device local date at call time), up to 365 days
- All timestamps stored as ISO UTC strings (`new Date().toISOString()`); `local_date` stored as YYYY-MM-DD (device local calendar)
- Transactions are serializable (SQLite default)
- Zod schemas validate every column on read; invalid data throws `ValidationError { row, issues }`
- Corrupt `result_json` returns `CorruptReading { raw: string, error: Error }` instead of crashing
- Migration runner is idempotent: `CREATE TABLE IF NOT EXISTS` + version check before each file; forward-only (no rollback)
- `clearAll` deletes rows from all 4 tables including `migrations` (clean re-onboard)
- `getDatabase()` returns cached promise; all callers `await` (handles native sync / web async)
- Future recalculation batches 100 rows per transaction chunk (avoids SQLite limits)

**Security model**:
- No authentication, no network, no secrets
- Date of birth is PII — stored locally only, never logged
- `clearAll` actually deletes all three tables (GDPR-style right to deletion)
- No encryption at rest (SQLite file is app-private on iOS/Android); spec says "Do not claim encryption at rest unless implemented and verified"

**Configuration required**: None

**Critical test scenarios** (each maps to an acceptance criterion):
- Migration: fresh install → schema created at version 1, verifies **AC-1**, **AC-2**, **AC-11**
- Migration: existing DB at version 1 → `0002_add_column.sql` applies, version increments, verifies **AC-11**
- Migration: runner idempotent — second init applies zero files, verifies **AC-11**
- Migration: `resetDatabase()` drops all tables + migrations, fresh init works, verifies **AC-11**
- Profile: `saveProfile` + `getProfile` roundtrip, Zod validation passes, verifies **AC-3**, **AC-9**
- Profile: `saveProfile` twice → second throws, verifies single-profile invariant
- Profile: `updateDateOfBirth` recalculates Life Path (numerology core), future Personal Day updated (max 365 days), past readings unchanged, verifies **AC-6**, **AC-8**
- Profile: `updateDateOfBirth` with 400 future rows → batches 100 per transaction chunk, verifies **AC-8**
- History: `saveReading` for today → `getReadingForDate` returns `DailyHistoryRow`, verifies **AC-4**
- History: `saveReading` same date twice → second upserts (no duplicate), verifies **AC-7**
- History: `getReadingForDate` with corrupt JSON → returns `CorruptReading`, no crash, verifies **AC-10**
- History: `getReadingsInRange` returns correct inclusive range, descending, verifies **AC-4**
- History: `getAllDates` returns descending, no limit, verifies **AC-4**
- Settings: `setSetting('theme', 'midnight')` → `getSetting('theme')` returns 'midnight', verifies **AC-5**, **AC-12**
- Settings: `getSetting('theme')` missing → returns `'system'`, verifies **AC-12**
- Transaction: onboarding `completeOnboarding` writes profile, theme setting and first reading atomically (all succeed or all fail), verifies **AC-8**
- Singleton: multiple `await getDatabase()` calls return same instance, verifies **AC-13**
- `local_date` derivation: device local midnight used, not UTC, verifies **AC-14**
- `calculation_version` = core semver major; `content_version` = hash constant, verifies **AC-15**
- `clearAll` deletes `migrations` rows → re-onboard runs all migrations, verifies **AC-11**, **AC-12**

## Build plan

1. [x] Create `src/data/database.ts` — `getDatabase(): Promise<SQLiteDatabase>` singleton, lazy init (caches promise), opens `oryn.db`, verifies **AC-1**, **AC-13**
2. [x] Create `src/data/migrations.ts` — migration runner: `migrations` table, `runMigrations(db)`, reads `src/data/migrations/*.sql` in ascending 4-digit order, `CREATE TABLE IF NOT EXISTS`, version check, `resetDatabase()` drops all 4 tables, verifies **AC-11**
3. [x] Create `src/data/migrations/0001_initial.sql` — creates 4 tables (user_profile, daily_history, app_settings, migrations) with exact columns, verifies **AC-1**, **AC-2**
4. [x] Create `src/data/schemas.ts` — Zod schemas for `UserProfile`, `DailyHistoryRow`, `CorruptReading`, `AppSetting`, `MigrationRow`; constants `CALCULATION_VERSION`, `CONTENT_VERSION`; `ValidationError` class, verifies **AC-9**, **AC-10**, **AC-15**
5. [x] Create `src/data/repositories/ProfileRepository.ts` — implements all 7 methods, transactions for `completeOnboarding` and `updateDateOfBirth` plus future recalc (batch 100), merges theme from settings (default `'system'`), verifies **AC-3**, **AC-6**, **AC-8**, **AC-12**
6. [x] Create `src/data/repositories/DailyHistoryRepository.ts` — implements all 6 methods, upsert on `local_date`, Zod validation, corrupt JSON → `CorruptReading`, `getAllDates` descending, verifies **AC-4**, **AC-7**, **AC-9**, **AC-10**, **AC-14**
7. [x] Create `src/data/repositories/SettingsRepository.ts` — implements 3 methods, verifies **AC-5**, **AC-12**
8. [x] Create `src/data/repositories/index.ts` — barrel exports, verifies **AC-3**, **AC-4**, **AC-5**
9. [x] Update `src/app/_layout.tsx` — `await getDatabase()` on app start (during splash), verifies **AC-1**
10. [x] Add `expo-sqlite` and `zod` to dependencies (`npx expo install expo-sqlite zod`), verifies **AC-1**

## Consequences

**Positive**:
- Pure local storage, no network dependencies
- Repository pattern isolates SQL from features
- Snapshot immutability guaranteed by schema + repo logic
- Migration runner enables safe schema evolution (idempotent, forward-only)
- `expo-sqlite` is Expo-recommended, CNG compatible, works on web
- Minimal dependencies (2 packages: `expo-sqlite`, `zod`)
- Single-profile enforced at application level (portable, testable) + `CHECK` defense
- Corrupt JSON handled gracefully via `CorruptReading` union type
- Future recalc batched (100) avoids SQLite limits
- `clearAll` includes `migrations` for clean re-onboard

**Negative / tradeoffs**:
- No tests written (spec violation, deferred to follow-up)
- Manual migration SQL (error-prone vs ORM auto-gen)
- No compile-time query safety (raw SQL strings)
- `CorruptReading` union type requires call-site handling (adds complexity)
- Single-profile constraint; multi-profile would need schema + logic change
- `expo-sqlite` async on web / sync native — all methods async, callers must `await`

**Neutral**:
- Theme in `app_settings` only — single source of truth
- `clearAll` deletes everything — no soft delete
- ISO UTC timestamps for `created_at`/`updated_at`/`calculated_at`; `local_date` is YYYY-MM-DD device local
- All repository methods return `Promise` (handles native/web uniformly)
- Migration runner forward-only (no rollback); `resetDatabase()` for dev

## Follow-up

- [ ] Add unit tests for repositories (mock `expo-sqlite`)
- [ ] Add integration tests with real `expo-sqlite` (device/simulator)
- [ ] Add migration tests (apply, idempotency, `resetDatabase`)
- [ ] Consider Drizzle/Kysely if schema grows beyond ~10 tables
- [ ] Add `PRAGMA journal_mode=WAL` for better concurrency if needed
- [ ] Profile change notification: emit event when `updateDateOfBirth` completes so UI can refresh
- [ ] Minimal query builder helper (tagged template) to reduce raw SQL string errors

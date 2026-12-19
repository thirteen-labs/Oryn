# 0003. Local data layer, rationale

Decision record for spec 0003. The build contract lives in `index.md`.

## Context

ORYN is an offline-first, local-only numerology app. It needs structured persistence for: a single user profile (date of birth, Life Path, reminder settings, theme), daily history readings (one per local date, immutable snapshots), and key-value settings. The master specification mandates: SQLite for structured data, migrations (not destructive recreation), repository interfaces so UI code doesn't execute SQL directly, transactions for multi-step updates, snapshot immutability (historical readings frozen), and no duplicate date keys. No existing data layer exists — this is a greenfield implementation.

## Options considered

### Option 1: expo-sqlite + custom migration runner + repositories (chosen)

Native Expo SQLite wrapper, hand-written migration runner, TypeScript repository classes.

**Pros**:
- Expo-recommended, CNG compatible, works on web (via polyfill)
- Zero extra dependencies beyond `expo-sqlite` and `zod`
- Full control over migration logic, transactions, validation
- Repository pattern keeps SQL out of feature code

**Cons**:
- More boilerplate than an ORM
- Manual migration SQL maintenance
- No compile-time query verification

### Option 2: Drizzle ORM + drizzle-kit migrations

Type-safe ORM with schema definition in TypeScript, auto-generates migrations.

**Pros**:
- Excellent DX, type-safe queries, auto migrations
- Lightweight (~2KB runtime)

**Cons**:
- Extra dependency (Drizzle, drizzle-kit)
- Migration workflow requires CLI (`drizzle-kit generate/migrate`)
- Overkill for 3 tables, 15 columns total
- Expo web support requires extra config

### Option 3: Kysely + kysely-migration

Type-safe query builder with migration support.

**Pros**:
- Type-safe, lighter than Drizzle
- Flexible query building

**Cons**:
- Still extra dependency
- Migration runner less mature
- Same overkill concern

## Rationale

`expo-sqlite` is the Expo-recommended choice — it's maintained by the Expo team, works with Continuous Native Generation, and has a web polyfill. A custom migration runner is trivial for 3 tables and avoids CLI tooling dependencies. The repository pattern is explicitly required by the master spec ("Use repository interfaces so UI code does not execute SQL directly"). Zod validation on read satisfies "Validate all data read from local storage." Deferring tests is a conscious deviation from the spec, noted in Follow-up.

## References

**Project sources**:
- `ORYN_Agentic_Development_Master_Spec.md` (sections 8, 8.1, 8.2, 8.3, 10, 10.1, 10.2, 10.3, 11.1, 13.4)
- `data.json` (databaseSchema, repositoryInterfaces, validation)
- `AGENTS.md` (Expo/React Native stack, prefer Expo modules)
- `docs/scope/scope.md` (feature 3: Local data layer)

**Practices & standards**:
- Repository pattern (data access isolation)
- SQLite migrations (versioned, idempotent)
- Zod runtime validation
- Snapshot immutability (append-only history)
- Single-profile constraint via CHECK

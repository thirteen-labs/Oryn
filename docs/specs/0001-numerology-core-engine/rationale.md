# 0001. Numerology core engine, rationale

Decision record for spec 0001. The build contract lives in `index.md`.

## Context

ORYN needs a deterministic numerology core that can run in any JavaScript environment (React Native, Node, web) without platform dependencies. The master specification defines exact formulas for reduction, three energy calculations, Life Path, and Personal Day Energy, with strict rules: master numbers must never be reduced prematurely, all four year digits must be summed for Universal Energy, and Personal Day must add full master values not their roots. The engine must be pure functions so it can be unit tested exhaustively and used by the UI layer, data layer, and notification scheduler without coupling to React or Expo. No existing code provides this capability.

## Options considered

### Option 1: Individual pure functions + composer (chosen)

Export each calculation separately plus `calculateDailyReading` composer. Types and utilities co-located.

**Pros**:
- Maximum testability: each formula testable in isolation
- Flexible consumption: UI can show individual energies, data layer can store components, notifications can use just the summary
- Tree-shakeable: consumers import only what they need
- Matches the master spec's explicit API signatures

**Cons**:
- Larger public surface than a single facade
- Callers must assemble the reading themselves if they want the full object (mitigated by `calculateDailyReading`)

### Option 2: Single facade function

One `calculateAll(localDate, dob)` returning the full DailyReading.

**Pros**:
- Simpler for consumers that always need everything
- Smaller public API surface

**Cons**:
- Less flexible: UI showing just Day Energy still runs all calculations
- Harder to test individual formulas in isolation
- Couples calculation to a specific output shape
- Notification scheduler would compute unused energies

### Option 3: Class-based API with configuration

`NumerologyEngine` class with options for content, templates, error handling.

**Pros**:
- Extensible for future customization (localization, alternate definitions)
- Encapsulates related logic

**Cons**:
- Over-engineering for v1 requirements (frozen definitions, no configuration)
- Adds instantiation ceremony for pure functions
- Statefulness risk in a stateless domain
- Spec explicitly requires pure functions

## Rationale

Individual functions match the master spec's explicit signatures and enable the Tracer Bullet build approach: the UI layer can consume Day Energy alone for the dashboard card, the data layer stores component values for history, and the notification scheduler uses only the composed summary. A single facade would couple all consumers to the full calculation. Class-based API adds ceremony for no v1 benefit. The frozen definitions with content hash satisfy the spec's snapshot immutability requirement: stored readings carry `contentVersion` so the app can detect if a future content update would change a past reading's meaning. Throwing errors follows the spec's "reject invalid input rather than silently coercing" rule and keeps the engine simple (no Result/Option wrapper needed; callers validate at boundaries). Local date utilities encapsulate the spec's strict date rules (local calendar, no UTC) in one place so callers cannot accidentally introduce timezone bugs.

## References

**Project sources**:
- `ORYN_Agentic_Development_Master_Spec.md` (sections 3, 4, 5, 11.2, 11.3, 13.1, 14.1)
- `AGENTS.md` (Expo/React Native stack, pure TS core requirement)
- `docs/scope/scope.md` (feature 1: Numerology core engine)

**Practices & standards**:
- Pure function architecture for calculation engines
- Content hashing for snapshot immutability
- Local calendar date handling (no UTC conversion)

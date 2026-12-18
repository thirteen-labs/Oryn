# ORYN --- Agentic Development Master Specification

**Product:** ORYN\
**Document type:** Product requirements, technical architecture,
implementation plan, security review and red-team checklist\
**Target:** Autonomous / agent-assisted software development\
**Platform:** Expo + React Native + TypeScript\
**Architecture:** Offline-first, local-only v1\
**Status:** Implementation specification\
**Version:** 1.0\
**Date:** 18 December 2026

------------------------------------------------------------------------

## 0. Instructions to the coding agent

You are the lead product engineer implementing ORYN. Treat this document
as the source of truth.

### Non-negotiable engineering rules

1.  Read this entire document before changing files.
2.  Inspect the existing repository before choosing libraries, changing
    configuration or creating architecture. Preserve working code and
    established conventions unless there is a documented reason to
    change them.
3.  Do not invent product behavior. Where this specification marks a
    decision as configurable, implement the stated default and expose
    the setting only where requested.
4.  Keep numerology calculations pure, deterministic, typed and
    independent from React Native, storage and notifications.
5.  Master numbers **11, 22 and 33 must be preserved** throughout every
    calculation. Never reduce them to 2, 4 or 6 before a subsequent
    calculation.
6.  The user-defined interpretations in this document are canonical
    product content. Do not silently substitute conventional numerology
    meanings.
7.  The three daily energies are separate dimensions. Never sum Day,
    Universal and Personal Energy into a fourth number.
8.  The app must work without an account, network connection, backend or
    analytics service.
9.  Do not claim numerology is scientifically proven or that a number
    guarantees an event. Phrase content as spiritual themes, reflection
    and possibilities.
10. Multi-theme support must be implemented as a complete design-system
    capability, not as scattered conditional colors.
11. Do not add packages without first checking whether the current
    project already provides the capability. Pin compatible versions and
    validate Expo SDK compatibility.
12. Do not leave placeholder screens, fake persistence, nonfunctional
    controls, TODO-only features or silently swallowed errors.
13. Add tests before or alongside implementation. Never weaken or delete
    tests merely to make a build pass.
14. Keep user data local. Do not introduce remote telemetry, advertising
    SDKs, tracking or unnecessary permissions.
15. After each implementation phase, run the relevant tests, type
    checks, linting and platform build checks. Report failures honestly.

### Required agent workflow

For each phase: - Inspect relevant files and identify existing
patterns. - State a short implementation plan. - Implement the smallest
coherent change. - Add/update tests. - Run checks and inspect the actual
output. - Review the diff for regressions, accidental scope expansion,
secrets and accessibility issues. - Update this document only when a
deliberate product decision changes. - Do not proceed to the next phase
while a critical failure remains.

If repository reality conflicts with this specification, explain the
conflict and propose the smallest safe adjustment before making a
breaking change.

------------------------------------------------------------------------

# 1. Product vision

ORYN is a premium, mystical, numerology-only daily reflection and
reminder app. It calculates three numerical themes from the current
local calendar date and the user's date of birth, presents their
interpretations as one coherent daily reading, sends one optional daily
local notification and preserves a local history.

**Working brand name:** ORYN\
**Working tagline:** "Your Daily Numerical Compass"\
**Alternative brand line:** "The Language of Numbers"

The brand direction is premium, mysterious and calm: obsidian surfaces,
refined champagne-gold accents, celestial details and
sacred-geometry-inspired motifs. The visual system must remain legible,
restrained and usable rather than becoming decorative noise.

The app is not a horoscope feed, social network, AI chatbot, prediction
engine or numerology marketplace.

## 1.1 Product principles

-   **Reflective, not deterministic:** Offer a lens for reflection, not
    a prediction or command.
-   **Transparent calculations:** Users can inspect how each number was
    derived.
-   **Offline-first:** Core functionality remains available without
    connectivity.
-   **Stable history:** A past reading should not silently change
    because content was edited later.
-   **Respectful reminders:** One daily reminder, optional and
    user-controlled.
-   **Personal without overcollection:** Date of birth is used locally
    to calculate Life Path and Personal Day.
-   **Accessible luxury:** Premium visual design must preserve contrast,
    readable type and reduced-motion support.
-   **User agency:** Users can change themes, reminder settings and
    personal data without friction.

## 1.2 Explicit v1 non-goals

Do not implement unless separately approved: - Accounts, sign-in, cloud
sync or remote backup. - Social sharing feeds, public profiles or
community features. - AI-generated readings or network-dependent
content. - Tarot, astrology, zodiac, angel numbers or other divination
systems. - Paid subscriptions, ads, purchases or referral systems. -
Health, financial, legal or relationship advice. - Multiple user
profiles. - Location tracking. - Remote push notifications. - Automatic
import of contacts, calendar events or other personal data.

------------------------------------------------------------------------

# 2. Core user journey

1.  User opens ORYN.
2.  Onboarding explains the app's reflective numerology approach and
    requests date of birth.
3.  App validates the date and calculates the user's Life Path Number.
4.  User may enable one daily local reminder and choose a reminder time.
    Permission is optional.
5.  Dashboard displays the three energies for the current local date:
    -   Day Energy
    -   Universal Day Energy
    -   Personal Day Energy
6.  User opens any energy to inspect its calculation and meaning.
7.  User can browse saved daily readings in History.
8.  User can change appearance, theme, reminder time, date of birth or
    privacy-related settings.
9.  App recalculates future readings when the date or profile changes,
    while preserving historical snapshots.

------------------------------------------------------------------------

# 3. Numerology rules --- canonical and testable

This section is authoritative. Do not reinterpret the formulas.

## 3.1 Supported numerology values

-   Ordinary values: `1` through `9`.
-   Master values: `11`, `22`, `33`.
-   A displayed master value may optionally include its root notation:
    `11/2`, `22/4`, `33/6`.
-   Root notation is explanatory only. The master value's own
    interpretation takes precedence.

## 3.2 Reduction function

Implement one pure function:

``` ts
type NumerologyNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 11 | 22 | 33;

function reduceNumber(value: number): NumerologyNumber;
```

Rules: 1. Accept only finite, non-negative integers in the supported
calculation domain. Reject invalid input rather than silently coercing
it. 2. Repeatedly sum the decimal digits. 3. Stop when the result is
1--9, 11, 22 or 33. 4. Do not reduce a master number further. 5. Zero is
not a valid final numerology number. A zero intermediate sum should be
handled explicitly as invalid or according to a documented guard; valid
app inputs must never produce it.

Examples:

    Input   Output
  ------- --------
       18        9
       29       11
       44        8
       56       11
       99        9
       38       11
       33       33
       22       22

Important: `reduceNumber(33)` returns `33`, not `6`.

## 3.3 Date representation

-   Use the device's **local calendar date**.
-   Internal date key format: `YYYY-MM-DD`.
-   Build date keys using local date getters (`getFullYear`, `getMonth`,
    `getDate`) or an equally safe local-date utility.
-   Do not derive the local calendar date by slicing
    `new Date().toISOString()`. UTC conversion can shift the date.
-   Parse date-only strings as calendar components, not as UTC
    timestamps.
-   Validate real calendar dates, including leap years.
-   Store date-only values as date-only strings, not midnight UTC
    timestamps.

## 3.4 Day Energy

Input: day-of-month only.

``` ts
dayEnergy = reduceNumber(dayOfMonth);
```

Possible outputs: `1–9`, `11`, `22`. Day Energy cannot be `33` because a
valid day-of-month is at most 31.

Examples: - Day 18 → 9 - Day 22 → 22 - Day 29 → 11 - Day 31 → 4

## 3.5 Universal Day Energy

Input: every digit of the full local date, including the complete
four-digit year.

``` ts
universalEnergy = reduceNumber(
  sumDigits(day) + sumDigits(month) + sumDigits(fullYear)
);
```

Equivalent implementation: sum all digits of `DDMMYYYY`, then reduce.

Example: `18/12/2026`

`1 + 8 + 1 + 2 + 2 + 0 + 2 + 6 = 22`

Therefore Universal Day Energy is **22**, not 3.

Possible outputs: `1–9`, `11`, `22`, `33`.

Do not omit leading zero digits from the month or day representation.
They contribute zero, so the numeric sum remains the same, but the
implementation should operate on a canonical padded date representation
to avoid inconsistent formatting.

## 3.6 Life Path Number

Input: full date of birth in `DDMMYYYY` digit order.

``` ts
lifePathNumber = reduceNumber(sumOfAllDigitsOfDateOfBirth);
```

Example: `24/08/1995`

`2 + 4 + 0 + 8 + 1 + 9 + 9 + 5 = 38`

`38 → 11`

Life Path Number = **11**.

Store the validated date of birth and the calculated Life Path Number.
The date of birth is the source of truth; the stored number is a cached
value and must be verifiable/recomputable.

## 3.7 Personal Day Energy

Input: full preserved Universal Energy and full preserved Life Path
Number.

``` ts
personalDayEnergy = reduceNumber(
  universalEnergy + lifePathNumber
);
```

Examples: - Universal 22 + Life Path 2 = 24 → 6 - Universal 22 + Life
Path 7 = 29 → 11 - Universal 22 + Life Path 11 = 33 → 33 - Universal
11 + Life Path 11 = 22

**Critical:** Do not replace Universal 22 with root 4 before adding Life
Path. Do not replace Life Path 11 with root 2 before adding. The
original master values must be used.

## 3.8 Keep all three energies separate

The app must never calculate:

``` ts
reduceNumber(dayEnergy + universalEnergy + personalDayEnergy)
```

There is no fourth combined number.

The three values represent different layers: - **Day Energy:** the
character of the calendar day. - **Universal Energy:** the broader
numerical theme of the full date. - **Personal Day Energy:** the user's
individual theme, based on Universal Energy plus Life Path.

------------------------------------------------------------------------

# 4. Canonical energy meanings

These meanings are supplied by the product owner and override generic
numerology interpretations. Use one canonical dictionary as the source
of truth. Do not create three divergent copies of the same meaning for
Day, Universal and Personal contexts.

  ------------------------------------------------------------------------
                        Number Canonical theme       Meaning and content
                                                     direction
  ---------------------------- --------------------- ---------------------
                             1 Begin / Start         Initiate, launch,
                               something             take a first step,
                                                     begin a project or
                                                     move an idea forward.

                             2 Connections, peace    Build connections,
                               and relationships     nurture
                                                     relationships,
                                                     cooperate, seek peace
                                                     and resolve conflict
                                                     constructively.

                             3 Communication,        Communicate,
                               parties and fun       socialize, express
                                                     ideas, attend
                                                     gatherings and enjoy
                                                     life.

                             4 Working hard, putting Discipline, practical
                               in effort             tasks, organization,
                                                     steady effort and
                                                     productivity.

                             5 Travel, sex and       Travel, exploration,
                               change                sexuality,
                                                     spontaneity,
                                                     transformation and
                                                     new experiences. Do
                                                     not pressure users
                                                     into any activity.

                             6 Home and family       Family, home, loved
                                                     ones, care, domestic
                                                     responsibilities and
                                                     stability.

                             7 Learn, no body        Mental activity,
                               exercise, just mind   study, research,
                               day                   reading and
                                                     reflection. Present
                                                     this as a
                                                     mind-focused
                                                     numerology theme;
                                                     never claim exercise
                                                     is harmful or
                                                     medically
                                                     inappropriate.

                             8 Money focus           Money, business,
                                                     finances, material
                                                     goals, career and
                                                     resources. Do not
                                                     give investment or
                                                     financial
                                                     instructions.

                             9 Complete/end          Closure, finishing
                               something             tasks, settling
                                                     unfinished business,
                                                     completion and
                                                     release.

                            11 Emotional day / love  Emotions, love,
                                                     affection,
                                                     sensitivity and
                                                     emotional
                                                     connections.

                            22 Build something       Construction,
                                                     creation, building,
                                                     long-term projects,
                                                     foundations and
                                                     turning ideas into
                                                     tangible form.

                            33 Ego / influence       Ego, visibility,
                               universally           influence, authority,
                                                     broader impact and
                                                     the way actions
                                                     affect others. Avoid
                                                     diagnosing the user's
                                                     ego or asserting
                                                     universal power as
                                                     fact.
  ------------------------------------------------------------------------

## 4.1 Master number precedence

Master number interpretations override root meanings:

-   `11` must use Emotional Day / Love, not ordinary 2's Connections /
    Peace.
-   `22` must use Build Something, not ordinary 4's Working Hard.
-   `33` must use Ego / Universal Influence, not ordinary 6's Home /
    Family.

A UI may display `11/2`, `22/4` or `33/6`, but the interpretation must
remain the master-number interpretation.

## 4.2 Contextual interpretation

The canonical meaning is shared, but its sentence framing may differ by
layer:

-   Day Energy: "The day carries a theme of..."
-   Universal Energy: "The wider atmosphere is associated with..."
-   Personal Day Energy: "Your personal theme invites you to reflect
    on..."

Do not duplicate all meaning data for each layer. Use: - one canonical
`energyDefinitions` dictionary; - a context-specific phrase/template
layer; - a deterministic composer that combines the three dimensions.

------------------------------------------------------------------------

# 5. Reading composition and conflict handling

The three energies can agree, complement or conflict. The reading
composer must preserve all three meanings without forcing a false single
interpretation.

## 5.1 Composition model

Produce: - A short title. - A concise combined summary. - Three clearly
distinguishable layer explanations. - One practical, optional reflection
prompt or gentle suggestion. - One short affirmation. - Optional "watch
for" note only when it can be phrased constructively and
non-deterministically.

The reading should not claim that an event will happen. Use wording such
as "may be a useful theme," "consider," "could support," "an invitation
to reflect," and "you might choose."

## 5.2 Priority and disagreement rules

No energy number should erase another. Use this deterministic
composition policy:

1.  Always show all three energies and their individual meanings.
2.  The Personal Day Energy is the most individually relevant layer, but
    it does not overwrite Day or Universal Energy.
3.  Day Energy describes the date's immediate theme.
4.  Universal Energy describes the wider context.
5.  Personal Energy describes the user's individual lens.
6.  If two or three energies share a theme, describe the shared emphasis
    once and explain the reinforcing layers.
7.  If themes differ, describe the combination as a balance or tension,
    not a contradiction or prediction.
8.  Master numbers retain their unique meanings.
9.  Never infer an event, mood, relationship outcome, financial outcome
    or health outcome from the numbers.
10. If content cannot be composed safely or clearly, fall back to a
    neutral template that explains the three separate themes.

## 5.3 Example conflict

Day 5 = travel/change.\
Universal 4 = effort/structure.\
Personal 6 = home/family.

Acceptable interpretation: "The day's theme points toward movement and
new experiences, while the wider numerical theme emphasizes structure
and steady effort. Your personal layer brings attention to home and
family. You might find it useful to balance exploration with practical
responsibilities and the people who matter to you."

Unacceptable: "You will travel today, face work problems and have family
conflict."

## 5.4 Content safety

-   Numerology is a spiritual or reflective framework, not a
    scientifically established predictive method.
-   Do not guarantee outcomes.
-   Do not encourage risky sexual behavior, impulsive spending,
    gambling, unsafe travel or abandoning responsibilities.
-   Do not provide financial, medical, legal or mental-health advice.
-   Avoid fear-based language, doom, curses, threats, shame or coercion.
-   Never tell users to stop medication, exercise, work, study or seek
    professional help.
-   Do not imply that a low or "bad" number exists.
-   Make the user's agency explicit.

------------------------------------------------------------------------

# 6. Multi-theme design system

Multi-theming is a first-class feature. The app must support multiple
complete visual themes while keeping layout, content hierarchy and
interaction behavior consistent.

## 6.1 Required themes

Implement these themes in v1:

1.  **Obsidian Gold** --- default brand theme; deep black/charcoal,
    champagne gold, restrained celestial accents.
2.  **Midnight Blue** --- deep navy surfaces, cool silver/ice-blue
    accents, calm night-sky character.
3.  **Amethyst** --- dark violet/plum surfaces, soft lavender and muted
    lilac accents.
4.  **Forest** --- deep evergreen surfaces, sage and muted antique-gold
    accents.
5.  **Light Ivory** --- warm ivory/paper surfaces, dark ink text and
    restrained bronze/gold accents.
6.  **System** --- follow OS light/dark preference, mapping to
    accessible light and dark variants. If system appearance changes,
    update immediately without losing the user's selected System
    preference.

The exact hex values may be tuned during visual QA, but all tokens must
be centralized and contrast-tested. Suggested starting tokens:

  -----------------------------------------------------------------------------
  Token             Obsidian    Midnight    Amethyst    Forest      Light Ivory
                    Gold (dark) Blue (dark) (dark)      (dark)      
  ----------------- ----------- ----------- ----------- ----------- -----------
  background        `#090A0D`   `#080E19`   `#100B18`   `#09120F`   `#F5F0E6`

  surface           `#14161B`   `#111C2B`   `#1D1428`   `#14211B`   `#FFFCF5`

  surfaceElevated   `#1C1F26`   `#1A293B`   `#291D36`   `#1E3026`   `#FFFFFF`

  textPrimary       `#F4F0E7`   `#EDF3FA`   `#F5EFFB`   `#EFF5EF`   `#211F1A`

  textSecondary     `#AAA69D`   `#AAB8CA`   `#B9AFC5`   `#AAB9AD`   `#625D54`

  accent            `#D6B779`   `#9CC8F5`   `#C4A0E8`   `#A8C49A`   `#98713B`

  accentStrong      `#E8CB91`   `#C0DEFA`   `#D7B9F2`   `#C1D9B2`   `#76501F`

  border            `#303039`   `#29384B`   `#3B2D49`   `#2C4034`   `#DDD4C5`

  danger            `#E58A83`   `#F08D91`   `#E995A8`   `#E58E82`   `#B3433A`

  success           `#91B99A`   `#8CC5B7`   `#9CC6B0`   `#9BC49D`   `#3F7950`
  -----------------------------------------------------------------------------

These are starting values, not a guarantee of WCAG compliance. Measure
actual foreground/background pairs and adjust as needed.

## 6.2 Theme behavior

-   Theme selection must be available in Settings.
-   Persist the selected theme locally.
-   Default to Obsidian Gold on first install unless product owner
    chooses System as default.
-   System is a selectable preference, not a one-time detection.
-   Apply theme changes immediately without requiring an app restart.
-   Theme changes must not alter calculations, saved readings,
    notification content, font scaling or data.
-   Preserve selection after app restart.
-   Support app-wide consistency: status bar, navigation, cards,
    dialogs, inputs, charts/calendar marks, icons, separators, empty
    states, loading states and notification-permission screens.
-   Do not hardcode colors inside feature components. All colors must
    come from semantic tokens.
-   Avoid using accent color as the only indication of selection or
    status.
-   Theme switching must not cause layout jumps or reset navigation
    state.

## 6.3 Theme architecture

Use semantic tokens rather than referencing a theme by name inside
components.

``` ts
type ThemeMode =
  | 'obsidian'
  | 'midnight'
  | 'amethyst'
  | 'forest'
  | 'ivory'
  | 'system';

type ColorScheme = 'light' | 'dark';

interface ThemeTokens {
  name: string;
  scheme: ColorScheme;
  colors: {
    background: string;
    surface: string;
    surfaceElevated: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    accentStrong: string;
    border: string;
    danger: string;
    success: string;
    overlay: string;
    disabled: string;
    onAccent: string;
  };
  typography: {
    // Semantic type roles; font family can be mapped by platform.
    display: string;
    heading: string;
    body: string;
    caption: string;
  };
  radii: {
    small: number;
    medium: number;
    large: number;
    pill: number;
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
}
```

Implementation recommendations: - `src/theme/tokens.ts`: token types and
base scales. - `src/theme/themes.ts`: theme definitions. -
`src/theme/resolveTheme.ts`: resolve explicit theme or System + OS
scheme. - `src/theme/ThemeProvider.tsx`: expose resolved tokens and
selected mode. - `src/theme/useTheme.ts`: typed hook. -
`src/theme/contrast.ts`: test helpers for color contrast. -
`src/theme/index.ts`: public exports.

Persist only the user's theme preference, e.g. `obsidian`, `midnight`,
`amethyst`, `forest`, `ivory` or `system`. Do not persist a copied
resolved token object.

## 6.4 Visual and accessibility requirements

-   Maintain readable contrast for body text, labels, icons and
    interactive states.
-   Target WCAG 2.2 AA contrast: 4.5:1 for normal text and 3:1 for large
    text and meaningful UI graphics where applicable.
-   Do not rely on color alone to convey meaning.
-   Support Dynamic Type / system font scaling without clipping.
-   Provide accessibility labels and roles for icon-only controls.
-   Provide visible focus states where platform supports them.
-   Respect reduced-motion preferences. Avoid parallax, flashing,
    excessive particle effects or essential information conveyed through
    animation.
-   Ensure decorative celestial art does not sit behind text in a way
    that reduces legibility.
-   Keep animations subtle and non-blocking; the app must remain usable
    with animation disabled.
-   Test every screen in all themes, both compact and large font sizes.

## 6.5 Theme QA matrix

For every screen, test: - All five explicit themes. - System theme with
OS set to light and dark. - App restart persistence. - Theme change
while a modal is open. - Theme change while navigating between
screens. - Empty, loading, error and populated states. - Text scaling
and screen reader labels. - Contrast for primary, secondary, disabled
and selected states.

------------------------------------------------------------------------

# 7. Screens and product behavior

## 7.1 Onboarding

Required: - Brand introduction and concise explanation of the three
energies. - Clear statement that readings are for reflection and not
scientific predictions. - Date-of-birth input with calendar picker and
manual entry if feasible. - Validation for impossible/future dates and
leap-day edge cases. - Show calculated Life Path Number and a short
explanation. - Reminder opt-in step; permission denial must not block
app usage. - Theme choice may be offered during onboarding, but do not
overload the first-run flow. Default to Obsidian Gold.

Do not request contacts, location, microphone, camera, files or
unrelated permissions.

## 7.2 Dashboard

Display: - Current local date in a human-friendly format. - Day
Energy. - Universal Day Energy. - Personal Day Energy. - Life Path
Number in a secondary profile area. - Combined daily title and
summary. - Optional reflection prompt. - Affirmation. - Clear navigation
to individual energy detail and History.

The three energy cards must be visually distinguishable and semantically
labeled. Avoid making one number appear to be the "total" of the others.

## 7.3 Energy detail

Each energy detail view must include: - Energy label and number. - Root
notation when relevant (e.g. 22/4), clearly secondary. - Layer name:
Day, Universal or Personal. - Calculation breakdown. - Canonical
meaning. - Contextual explanation. - A short optional reflection
prompt. - Navigation back to the dashboard.

For Personal Day, show the Universal Energy + Life Path calculation
using full values.

## 7.4 History

-   Show one saved reading per local calendar date.
-   Provide a monthly calendar or chronological list.
-   Allow opening a past date's saved reading.
-   Do not recalculate historical readings when viewing them.
-   Show a clear empty state before the first saved reading.
-   Avoid silently generating backdated readings before profile
    creation.
-   Date navigation must not accidentally change the device date or
    current dashboard date.

## 7.5 Settings and profile

Include: - Date of birth and Life Path Number. - Reminder
enabled/disabled. - Reminder time. - Theme selection. - Calculation
methodology explanation. - Privacy/data explanation. - Clear history
action with confirmation. - Delete/reset local profile and app data
action with explicit confirmation. - App version/build information.

Changing date of birth: - Recalculate Life Path and future Personal Day
readings. - Preserve old history snapshots by default. - Explain that
prior readings remain as originally saved. - Do not silently rewrite
history.

------------------------------------------------------------------------

# 8. Daily lifecycle and history rules

## 8.1 One reading per date

-   Unique local date key: `YYYY-MM-DD`.
-   A single-profile v1 app has at most one canonical history record per
    date.
-   If the app is opened repeatedly on the same date, reuse the saved
    result.
-   If the app is opened on a new local date, calculate and save a new
    result.
-   If the device timezone changes and the local calendar date changes,
    reconcile the current date. Do not create duplicate rows for the
    same date key.
-   If the user manually browses a past/future date, do not overwrite
    the current date's dashboard record.

## 8.2 Snapshot immutability

Persist the computed numbers and the complete interpretation snapshot
used on that date. Include `contentVersion` and calculation version. Do
not regenerate a past reading using newer content unless the user
explicitly invokes a future, clearly labeled recalculation feature (not
required in v1).

## 8.3 Profile edits

When date of birth changes: - Validate the new date. - Recompute Life
Path. - Update future Personal Day calculations. - Preserve old daily
snapshots. - Reconcile the next reminder content. - Avoid duplicate
history records.

## 8.4 Calendar boundaries

Test: - Local midnight rollover. - App kept open across midnight. -
Device timezone change. - Daylight saving transitions on devices/regions
that observe them. - Date of birth on 29 February. - Month and year
boundaries. - Manual date changes. - App cold start after several days
offline.

------------------------------------------------------------------------

# 9. Notifications

## 9.1 Requirements

-   Exactly one optional daily local reminder.
-   Default time: 8:00 AM local time.
-   User may change the time.
-   No additional morning/evening reminders, streak reminders or
    promotional notifications.
-   Request permission only after explaining the value and asking the
    user.
-   If permission is denied, the app remains fully functional.
-   Do not use remote push notifications in v1.
-   Notification title/body must be respectful, concise and
    non-deterministic.
-   Notification must not expose the user's date of birth or other
    private profile details.

## 9.2 Scheduling strategy

Use `expo-notifications` after verifying compatibility with the
project's Expo SDK.

The daily reading is date-dependent. Use a robust local scheduling
strategy: 1. Reconcile notification state on app launch. 2. Reconcile
when app returns to foreground. 3. Reconcile after reminder setting or
profile changes. 4. Reconcile after local date/timezone changes where
detectable. 5. Schedule only the next intended daily reminder with that
day's content, then reschedule when the app next runs or when a reliable
notification lifecycle callback is available. 6. Do not assume
JavaScript will run at midnight while the app is terminated. 7. If the
platform cannot reliably update a repeating notification's body, prefer
a generic daily reminder that opens ORYN to the current reading rather
than showing stale content. 8. Maintain a single known ORYN notification
identifier or tag and cancel/replace the prior scheduled notification
before scheduling a new one. 9. Verify pending scheduled notifications
and clean up duplicates. 10. Handle OS scheduling limits and permission
changes gracefully.

Important platform caveat: mobile operating systems constrain background
execution. Do not promise that the app can run arbitrary code every
midnight while terminated. Test real devices, not only simulators.

## 9.3 Notification privacy

-   Keep notification content minimal.
-   Offer a generic notification option if the user prefers not to show
    reading content on the lock screen.
-   Never include date of birth or Life Path source data in notification
    text.
-   Respect OS notification permission and channel settings.
-   Do not repeatedly nag after denial.

------------------------------------------------------------------------

# 10. Local data architecture

Use SQLite for structured profile/history data, subject to project
compatibility. Use a small key-value store only for simple preferences
if necessary. Avoid duplicating the same source of truth across storage
systems.

## 10.1 Suggested schema

``` sql
CREATE TABLE IF NOT EXISTS user_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  birth_date TEXT NOT NULL,
  life_path_number INTEGER NOT NULL,
  reminder_enabled INTEGER NOT NULL DEFAULT 0,
  reminder_hour INTEGER NOT NULL DEFAULT 8,
  reminder_minute INTEGER NOT NULL DEFAULT 0,
  notification_privacy TEXT NOT NULL DEFAULT 'reading',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  local_date TEXT NOT NULL UNIQUE,
  day_energy INTEGER NOT NULL,
  universal_energy INTEGER NOT NULL,
  personal_energy INTEGER NOT NULL,
  life_path_number INTEGER NOT NULL,
  result_json TEXT NOT NULL,
  calculation_version INTEGER NOT NULL,
  content_version TEXT NOT NULL,
  calculated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

Notes: - Store date of birth as `YYYY-MM-DD`. - Store local date as
`YYYY-MM-DD`. - Store timestamps as ISO 8601 UTC instants where an
instant is actually intended. - Validate enum values and JSON payloads
on read. - Use transactions for profile updates and history writes. -
Use migrations, not destructive schema recreation. - The `id = 1`
constraint reflects the single-profile v1 scope. - If multi-profile
support is approved later, add profile IDs and change uniqueness to
`(profile_id, local_date)`.

## 10.2 Daily result shape

``` ts
interface EnergyResult {
  value: NumerologyNumber;
  rootNumber: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
  label: string;
  canonicalTheme: string;
  contextualMeaning: string;
  calculation: string;
}

interface DailyReading {
  localDate: string; // YYYY-MM-DD
  dayEnergy: EnergyResult;
  universalEnergy: EnergyResult;
  personalDayEnergy: EnergyResult;
  lifePathNumber: NumerologyNumber;
  combinedInsight: {
    title: string;
    summary: string;
    reflectionPrompt: string;
    affirmation: string;
  };
  calculationVersion: number;
  contentVersion: string;
  calculatedAt: string;
}
```

Use runtime validation (e.g. Zod if already available or justified) when
reading persisted JSON. A corrupted snapshot must not crash the entire
app; show a recoverable error and preserve the raw data until a safe
recovery path is chosen.

## 10.3 Repository boundaries

Use repository interfaces so UI code does not execute SQL directly:

-   `ProfileRepository`
-   `DailyHistoryRepository`
-   `SettingsRepository`

Keep storage implementations behind these interfaces. Use transactions
for multi-step updates.

------------------------------------------------------------------------

# 11. Technical architecture

## 11.1 Recommended stack

-   Expo + React Native + TypeScript.
-   Expo Router if already used or selected for navigation.
-   `expo-notifications` for local reminders.
-   `expo-sqlite` for local structured persistence.
-   `date-fns` only if it provides clear value; local date-only handling
    must still be tested.
-   `zod` for runtime validation if not duplicating existing validation.
-   Jest / jest-expo or the repository's established test runner.
-   React Native accessibility APIs and platform-native status bar
    handling.

Do not blindly install the newest version of each package. Check
compatibility with the current Expo SDK and lockfile.

## 11.2 Separation of concerns

The core numerology engine must be pure TypeScript:

-   No React imports.
-   No Expo imports.
-   No database imports.
-   No notification imports.
-   No device clock reads inside calculation functions; pass the date
    explicitly.
-   No implicit timezone conversions.
-   No UI-specific strings embedded in calculation functions.

Recommended modules:

``` text
src/
  core/
    numerology/
      types.ts
      reduceNumber.ts
      dateParts.ts
      calculateDayEnergy.ts
      calculateUniversalEnergy.ts
      calculateLifePath.ts
      calculatePersonalDay.ts
      calculateDailyReading.ts
    interpretation/
      energyDefinitions.ts
      contextTemplates.ts
      composeDailyInsight.ts
      contentVersions.ts
  data/
    repositories/
      ProfileRepository.ts
      DailyHistoryRepository.ts
      SettingsRepository.ts
    sqlite/
      database.ts
      migrations/
  notifications/
    permissions.ts
    scheduler.ts
    reconciliation.ts
  theme/
    tokens.ts
    themes.ts
    resolveTheme.ts
    ThemeProvider.tsx
    useTheme.ts
    contrast.ts
  components/
    EnergyCard.tsx
    ThemedText.tsx
    ThemedSurface.tsx
    ThemePreview.tsx
    ...
  features/
    onboarding/
    dashboard/
    energy-detail/
    history/
    settings/
  hooks/
  utils/
  types/
```

Adapt to the existing repository rather than creating duplicate
structures.

## 11.3 Calculation API

Prefer explicit, testable function signatures:

``` ts
calculateDayEnergy(day: number): NumerologyNumber;

calculateUniversalEnergy(date: {
  day: number;
  month: number;
  year: number;
}): NumerologyNumber;

calculateLifePathNumber(dateOfBirth: {
  day: number;
  month: number;
  year: number;
}): NumerologyNumber;

calculatePersonalDayEnergy(
  universalEnergy: NumerologyNumber,
  lifePathNumber: NumerologyNumber
): NumerologyNumber;

calculateDailyReading(
  localDate: LocalDateParts,
  lifePathNumber: NumerologyNumber,
  content: EnergyContent
): DailyReading;
```

The caller obtains and validates the current local date. Calculation
functions receive explicit date parts and never call `new Date()`
internally.

------------------------------------------------------------------------

# 12. Security, privacy and data integrity

ORYN has a small local data footprint, but birth dates are personal
information and must be treated carefully.

Requirements: - Do not transmit date of birth, Life Path, daily readings
or usage data. - Do not add analytics or crash-reporting SDKs without
explicit product approval and a privacy review. - Do not log full date
of birth or reading data in production logs. - Avoid storing unnecessary
copies of date of birth. - Validate all data read from local storage. -
Use parameterized SQL statements. - Never concatenate user input into
SQL. - Keep dependencies minimal and review package provenance. - Do not
add secrets, API keys or signing credentials to source control. - Ensure
reset/delete actions actually remove local profile, history and app
preferences covered by the action. - Explain what data is stored locally
and what is not collected. - Do not claim encryption at rest unless it
is implemented and verified. - Use platform secure storage only if a
real secret is introduced; the v1 app should not need secrets.

------------------------------------------------------------------------

# 13. Red-team review: failure modes and abuse cases

The agent must treat this section as a mandatory adversarial review, not
optional polish.

## 13.1 Calculation attacks and edge cases

  -----------------------------------------------------------------------
  Threat / failure        Expected defense        Test
  ----------------------- ----------------------- -----------------------
  Master 11 reduced to 2  Preserve full value in  Universal 22 + LP 11 =
  too early               all downstream          33
                          arithmetic              

  Master 22 reduced to 4  Preserve full value     Universal 22 + LP 7 =
                                                  11

  Master 33 reduced to 6  Preserve full value and reduceNumber(33) = 33
                          master meaning          

  Incorrect year omitted  Sum all four year       18/12/2026 = 22
                          digits                  

  UTC date shifts local   Use local date          Test around UTC/local
  date                    components              midnight

  Invalid date accepted   Strict calendar         Reject 31 April and
                          validation              invalid leap dates

  Future DOB accepted     Reject future dates     DOB tomorrow

  Negative / decimal /    Validate numeric domain `-1`, `1.5`, `NaN`,
  NaN input                                       `Infinity`

  Zero loops or invalid   Explicit guard          `0` and zero
  final value                                     intermediate

  Incorrect personal      Add full U + full LP    Unit tests for all
  formula                                         master combinations

  Three energies          No aggregate            Static/code review and
  accidentally combined   calculation exists      test
  -----------------------------------------------------------------------

## 13.2 Date and lifecycle attacks

-   User changes device date backward or forward.
-   User changes timezone while app is running.
-   App remains open across midnight.
-   App is terminated for several days.
-   Device clock is incorrect.
-   App is restored from backup with stale scheduled notification IDs.
-   Leap-day birth date is used in non-leap years.
-   History record already exists when a daily calculation is requested.
-   Same day is opened repeatedly.
-   A future date is browsed and accidentally stored as today's reading.

Expected behavior: - Local date is recalculated on foreground and
lifecycle reconciliation. - A unique date key prevents duplicate daily
records. - Past snapshots are stable. - The app must not pretend it can
reliably execute JavaScript in the background when the OS does not allow
it.

## 13.3 Notification attacks and failures

-   Permission denied.
-   Permission later revoked in OS settings.
-   User changes reminder time repeatedly.
-   Multiple scheduled reminders accumulate.
-   App is reinstalled or restored.
-   Scheduled body becomes stale after date/profile change.
-   Device timezone changes.
-   Notification channel is disabled.
-   OS drops or delays a notification.

Expected behavior: - Permission denial is non-fatal. - Reconciliation
cancels stale ORYN schedules before creating a new one. - Only one
intended reminder is pending. - Stale-content risk is addressed with
generic notification text or a tested next-occurrence strategy. - UI
reflects actual permission/schedule state as far as platform APIs
allow. - Never claim guaranteed delivery.

## 13.4 Persistence and corruption attacks

-   SQLite database is unavailable or locked.
-   Migration is interrupted.
-   JSON snapshot is malformed.
-   Stored number is outside supported values.
-   Duplicate date row is inserted concurrently.
-   Date of birth is changed during history creation.
-   App crashes between profile update and notification reconciliation.
-   Storage is full.

Expected behavior: - Use transactions and unique constraints. - Validate
persisted JSON. - Recover without silently deleting user history. - Make
migrations idempotent and versioned. - Surface actionable errors. -
Reconcile notifications after successful profile/settings persistence. -
Never silently replace corrupted history with a newly calculated
reading.

## 13.5 UI and accessibility attacks

-   User switches theme while a modal is open.
-   OS switches between light and dark while System theme is selected.
-   Large font scaling breaks energy cards.
-   Low contrast makes secondary text unreadable.
-   Color is the only indicator of selected state.
-   Screen reader cannot identify icon-only controls.
-   Animation causes discomfort or blocks interaction.
-   A long date or translated string overflows the screen.

Expected behavior: - Semantic theme tokens cover every component. -
System theme reacts to OS appearance changes. - Layout remains
responsive at large font sizes. - Contrast is measured. - Every
interactive control has an accessible name, role and state. -
Reduced-motion settings are respected.

## 13.6 Content and psychological safety attacks

-   A reading implies death, illness, betrayal, guaranteed romance or
    guaranteed wealth.
-   Number 7 tells users not to exercise.
-   Number 5 pressures users into sex or travel.
-   Number 8 gives investment instructions.
-   Number 33 labels a user arrogant or morally deficient.
-   A reading creates anxiety or tells users they are doomed.
-   Master-number content is accidentally replaced by root-number
    meaning.

Expected behavior: - Use non-deterministic, non-coercive reflective
wording. - Do not give medical, financial, legal or mental-health
advice. - Avoid shame and fear. - Master-number meanings take
precedence. - Review all seeded content against the canonical
definitions.

## 13.7 Supply-chain and agent risks

-   Agent installs an unmaintained package for a trivial feature.
-   Agent changes Expo SDK or native configuration without need.
-   Agent adds an analytics package or external API.
-   Agent stores secrets in code.
-   Agent disables TypeScript strictness or lint rules to hide defects.
-   Agent removes tests or weakens assertions.
-   Agent creates a fake notification implementation that only works in
    Expo Go or simulator.
-   Agent adds a theme library that conflicts with existing styling.
-   Agent introduces hidden network calls.

Expected behavior: - Review dependency changes individually. - Keep
lockfile changes intentional. - Do not weaken compiler or test
settings. - Verify behavior on real Android and iOS builds where
supported. - Inspect package scripts and transitive dependencies. -
Search for network requests, analytics, secrets and unexpected
permissions before release.

------------------------------------------------------------------------

# 14. Testing strategy and acceptance criteria

## 14.1 Unit tests

Required: - Reduction for every supported output and master number. -
Day Energy for day 1 through 31. - Universal Energy for representative
dates across months and years. - Life Path calculation. - Personal Day
using preserved master values. - Canonical dictionary completeness for
1--9, 11, 22, 33. - Master interpretation precedence. - Reading composer
agreement and disagreement cases. - Date validation and leap-year
handling. - Local date-key generation. - Theme resolver for all explicit
themes and System light/dark.

## 14.2 Integration tests

-   Onboarding saves profile and Life Path.
-   App launch creates today's reading once.
-   Reopening the same date does not duplicate history.
-   Next local date creates a new reading.
-   Historical view renders the saved snapshot.
-   Profile change affects future readings but not old snapshots.
-   Theme preference survives restart.
-   System theme responds to OS appearance.
-   Reminder setting updates the pending notification schedule.
-   Permission denial leaves app usable.
-   Clearing history requires confirmation and removes intended records.

## 14.3 Property-based / invariant tests

Where practical, test invariants: - `reduceNumber` always returns one of
the 12 supported values for valid positive integer input. -
`reduceNumber(11) === 11`, `reduceNumber(22) === 22`,
`reduceNumber(33) === 33`. - Day Energy is never 33. - All energy
outputs belong to the supported set. - Personal Day uses full values,
not roots. - No date can have more than one history row. - Theme changes
never alter a reading's calculation fields. - A saved historical
snapshot remains unchanged after content version changes.

## 14.4 Device testing

At minimum: - Android physical device. - iOS physical device if iOS is a
release target. - Light and dark System appearance. - Notification
permission granted and denied. - App foreground/background/terminated
lifecycle. - Timezone and date boundary cases. - Large font setting and
screen reader smoke test.

Do not report notification reliability based solely on a simulator.

## 14.5 Definition of done

A phase is complete only when: - TypeScript checks pass. - Lint checks
pass. - Relevant unit/integration tests pass. - No critical console
warnings or unhandled promise rejections remain. - No inaccessible
controls are knowingly shipped. - No unintended network requests or
permissions are introduced. - The app works offline for the implemented
scope. - UI is verified in all themes for affected screens. - Diff is
reviewed for scope, data integrity and regressions.

------------------------------------------------------------------------

# 15. Suggested implementation phases

Do not implement the entire app in one uncontrolled pass. Use these
phases and keep the app runnable after each.

## Phase 0 --- Repository reconnaissance

-   Inspect package manifest, Expo SDK, navigation, styling, database
    and test setup.
-   Identify existing reusable components and theme architecture.
-   Check dependency compatibility.
-   Produce a concise architecture assessment and risk list.
-   Do not modify files until the assessment is complete.

**Exit:** repository map, dependency plan and implementation plan
approved.

## Phase 1 --- Numerology core

-   Implement types, reduction, date parts and all formulas.
-   Implement canonical energy dictionary.
-   Implement context templates and reading composer.
-   Add exhaustive unit and invariant tests.
-   Keep UI out of this phase.

**Exit:** formulas and canonical meanings are tested and stable.

## Phase 2 --- Persistence and lifecycle

-   Add SQLite schema and migrations.
-   Add repositories and runtime validation.
-   Implement profile creation/update.
-   Implement one-reading-per-date behavior and immutable snapshots.
-   Add date/timezone lifecycle reconciliation.

**Exit:** profile and history persist correctly offline.

## Phase 3 --- Theme foundation

-   Implement semantic tokens and all six theme modes.
-   Add ThemeProvider and persistence.
-   Add reusable themed primitives.
-   Add contrast and theme resolver tests.
-   Verify System mode follows OS appearance.

**Exit:** theme switching is global, immediate and persistent.

## Phase 4 --- UI and navigation

-   Implement onboarding, dashboard, energy details, history and
    settings.
-   Use shared components and tokens.
-   Add loading, empty and error states.
-   Add accessibility labels, roles and large-text support.
-   Verify all screens across themes.

**Exit:** complete local-first product flow.

## Phase 5 --- Notifications

-   Implement permission education and request flow.
-   Implement scheduler and reconciliation.
-   Ensure only one intended daily reminder exists.
-   Handle stale content and platform limitations.
-   Test on real devices.

**Exit:** reminder behavior is reliable within OS constraints and
gracefully degrades.

## Phase 6 --- Red-team and release hardening

-   Run all red-team scenarios.
-   Inspect permissions and dependency tree.
-   Inspect for network calls, telemetry and secrets.
-   Test app restart, date changes, timezone changes and migrations.
-   Verify release builds and app metadata.
-   Produce a release checklist and known limitations.

**Exit:** no unresolved critical/high-severity defects.

------------------------------------------------------------------------

# 16. Suggested repository structure

Adapt to existing conventions; do not create duplicate layers.

``` text
oryn/
  app/
    _layout.tsx
    onboarding/
      index.tsx
    (tabs)/
      index.tsx
      history.tsx
      settings.tsx
    energy/
      [type].tsx
    history/
      [date].tsx
  src/
    core/
      numerology/
      interpretation/
    data/
      repositories/
      sqlite/
        migrations/
    notifications/
    theme/
    components/
    features/
      onboarding/
      dashboard/
      energy-detail/
      history/
      settings/
    hooks/
    utils/
    types/
  tests/
    unit/
    integration/
    fixtures/
```

------------------------------------------------------------------------

# 17. UX writing and brand voice

Voice: - Calm. - Clear. - Thoughtful. - Mystical but not theatrical. -
Premium but not pretentious. - Encouraging without pressure. - Never
fear-based or absolute.

Prefer: - "A theme of..." - "You may find it useful to..." - "Consider
making space for..." - "A moment to reflect on..." - "Your personal
layer emphasizes..."

Avoid: - "This will happen today." - "The universe guarantees..." - "You
must..." - "Bad energy." - "You are destined to..." - "Do not exercise
today." - "You will become rich." - "Your relationship will end."

The app should explain the calculation in plain language. Users must be
able to distinguish the numerical result from the interpretation.

------------------------------------------------------------------------

# 18. Final agent checklist

Before declaring ORYN complete, verify every item:

-   [ ] Repository inspected before implementation.
-   [ ] All calculations implemented as pure functions.
-   [ ] Master numbers 11, 22 and 33 preserved.
-   [ ] Full four-digit year included in Universal Energy.
-   [ ] Personal Day uses full Universal + full Life Path values.
-   [ ] Day, Universal and Personal energies remain separate.
-   [ ] Product owner's 12 canonical meanings are implemented exactly in
    intent.
-   [ ] Master meanings override root meanings.
-   [ ] Conflict composer is non-deterministic and preserves all layers.
-   [ ] Date handling uses local calendar dates safely.
-   [ ] Date of birth validation handles leap years and future dates.
-   [ ] One history record per local date.
-   [ ] Historical readings are immutable snapshots.
-   [ ] DOB edits affect future readings without silently rewriting
    history.
-   [ ] Offline operation works.
-   [ ] Six theme modes work and persist.
-   [ ] System theme follows OS appearance.
-   [ ] No hardcoded feature-level colors bypass semantic tokens.
-   [ ] Contrast, font scaling and screen-reader behavior checked.
-   [ ] One optional daily reminder only.
-   [ ] Permission denial is non-fatal.
-   [ ] Notification reconciliation avoids duplicates and stale content
    where possible.
-   [ ] No remote push, analytics, advertising or hidden network calls.
-   [ ] Local data and reset behavior are documented and tested.
-   [ ] Red-team scenarios completed.
-   [ ] Android release build tested; iOS tested if in scope.
-   [ ] Tests, type checks and lint pass.
-   [ ] Known limitations are documented honestly.

------------------------------------------------------------------------

# 19. Product decisions intentionally fixed for v1

  -----------------------------------------------------------------------
  Decision                            v1 rule
  ----------------------------------- -----------------------------------
  Product category                    Numerology-only daily
                                      reflection/reminder

  Profile                             One local profile

  DOB                                 Required for Personal Day

  Day Energy                          Day-of-month only

  Universal Energy                    All digits of full local date

  Life Path                           All digits of full DOB

  Personal Day                        Full Universal + full Life Path,
                                      then reduce

  Master numbers                      Preserve 11, 22, 33

  Meaning source                      Product-owner canonical definitions
                                      in this document

  Combined reading                    Three separate layers, no fourth
                                      number

  History                             One saved snapshot per local date

  Reminder                            One optional daily local reminder

  Default reminder time               8:00 AM local time

  Backend                             None

  Offline                             Core features fully offline

  Themes                              Obsidian Gold, Midnight Blue,
                                      Amethyst, Forest, Light Ivory,
                                      System

  Default theme                       Obsidian Gold

  Cloud sync                          Out of scope

  AI readings                         Out of scope

  Analytics                           Out of scope
  -----------------------------------------------------------------------

**End of specification.**

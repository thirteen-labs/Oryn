# Oryn Design System

## Overview

Oryn is a numerology-focused mobile application with a dark-first design system. The design emphasizes mystical elegance through a refined color palette, editorial typography, and deliberate motion. Built for Expo/React Native with Expo Router.

---

## Design Tokens

### Color Palette

#### Dark Theme (Primary)

| Token | Value | Usage |
|-------|-------|-------|
| `dark-primary` | `#ACC7FF` | Primary actions, selected states, key numbers |
| `dark-on-primary` | `#002F67` | Text on primary backgrounds |
| `dark-primary-container` | `#1E4B8F` | Primary containers, chips |
| `dark-on-primary-container` | `#9DBDFF` | Text on primary containers |
| `dark-secondary` | `#F0C056` | Accent numbers (Life Path, Personal Day), mystical highlights |
| `dark-on-secondary` | `#402D00` | Text on secondary |
| `dark-secondary-container` | `#956E00` | Secondary containers |
| `dark-on-secondary-container` | `#FFFBFF` | Text on secondary containers |
| `dark-tertiary` | `#FFB785` | Tertiary accents |
| `dark-on-tertiary` | `#502400` | Text on tertiary |
| `dark-tertiary-container` | `#7A3B00` | Tertiary containers |
| `dark-on-tertiary-container` | `#FFA96D` | Text on tertiary containers |
| `dark-error` | `#FFB4AB` | Destructive actions, errors |
| `dark-on-error` | `#690005` | Text on error |
| `dark-error-container` | `#93000A` | Error containers |
| `dark-on-error-container` | `#FFDAD6` | Text on error containers |
| `dark-background` | `#081324` | App background |
| `dark-on-background` | `#D8E3FB` | Primary text on background |
| `dark-surface` | `#081324` | Card/surface background |
| `dark-surface-dim` | `#081324` | Dimmed surfaces |
| `dark-surface-bright` | `#2F394C` | Elevated surfaces |
| `dark-surface-container-lowest` | `#040E1F` | Lowest elevation (inputs) |
| `dark-surface-container-low` | `#111C2D` | Low elevation (cards) |
| `dark-surface-container` | `#152031` | Standard cards |
| `dark-surface-container-high` | `#202A3C` | Higher elevation |
| `dark-surface-container-highest` | `#2B3547` | Highest elevation |
| `dark-on-surface` | `#D8E3FB` | Primary text on surfaces |
| `dark-surface-variant` | `#434751` | Muted surfaces, chip backgrounds |
| `dark-on-surface-variant` | `#C3C6D2` | Secondary text, labels |
| `dark-outline` | `#8D909C` | Borders, dividers |
| `dark-outline-variant` | `#434751` | Subtle borders |
| `dark-inverse-surface` | `#D8E3FB` | Inverse surfaces |
| `dark-inverse-on-surface` | `#263143` | Text on inverse |
| `dark-inverse-primary` | `#345DA2` | Primary on inverse |
| `dark-shadow` | `#000000` | Shadows |
| `dark-scrim` | `#000000` | Scrims/modals |

#### Light Theme (Supported)

| Token | Value |
|-------|-------|
| `light-primary` | `#003472` |
| `light-on-primary` | `#FFFFFF` |
| `light-primary-container` | `#1E4B8F` |
| `light-on-primary-container` | `#9DBDFF` |
| `light-secondary` | `#795900` |
| `light-on-secondary` | `#FFFFFF` |
| `light-secondary-container` | `#FFCD63` |
| `light-on-secondary-container` | `#765600` |
| `light-tertiary` | `#582900` |
| `light-on-tertiary` | `#FFFFFF` |
| `light-tertiary-container` | `#7A3B00` |
| `light-on-tertiary-container` | `#FFA96D` |
| `light-error` | `#BA1A1A` |
| `light-on-error` | `#FFFFFF` |
| `light-error-container` | `#FFDAD6` |
| `light-on-error-container` | `#93000A` |
| `light-background` | `#F9F9FF` |
| `light-on-background` | `#111C2D` |
| `light-surface` | `#F9F9FF` |
| `light-surface-dim` | `#D0DAF2` |
| `light-surface-bright` | `#F9F9FF` |
| `light-surface-container-lowest` | `#FFFFFF` |
| `light-surface-container-low` | `#F0F3FF` |
| `light-surface-container` | `#E7EEFF` |
| `light-surface-container-high` | `#DEE8FF` |
| `light-surface-container-highest` | `#D8E3FB` |
| `light-on-surface` | `#111C2D` |
| `light-surface-variant` | `#DFE2EE` |
| `light-on-surface-variant` | `#434751` |
| `light-outline` | `#737782` |
| `light-outline-variant` | `#C3C6D2` |
| `light-inverse-surface` | `#263143` |
| `light-inverse-on-surface` | `#ECF0FF` |
| `light-inverse-primary` | `#ACC7FF` |
| `light-shadow` | `#000000` |
| `light-scrim` | `#000000` |

#### Semantic Color Mapping

- **Primary numbers** (Life Path, Expression, etc.): `dark-primary`
- **Personal/Secondary numbers** (Personal Day, Soul Urge): `dark-secondary`
- **Master numbers** (11, 22, 33): `dark-secondary` with special styling
- **Error/Destructive**: `dark-error`
- **Body text**: `dark-on-surface`
- **Secondary labels**: `dark-on-surface-variant`
- **Borders**: `dark-outline-variant` (subtle), `dark-outline` (prominent)
- **Input backgrounds**: `dark-surface-container-lowest`
- **Card backgrounds**: `dark-surface-container-low`

### Typography

#### Font Families

| Family | Font | Weights | Usage |
|--------|------|---------|-------|
| `display` | Cormorant Garamond | 600, 700 | Large numbers, hero metrics |
| `headline` | Cormorant Garamond | 600, 700 | Section headers, card titles |
| `title` | Lato | 400, 700 | UI titles, button labels |
| `body` | Lato | 400, 700 | Body copy, descriptions |
| `label` | Lato | 400, 700 | Buttons, chips, form labels |
| `mono` | Spline Sans Mono | 500 | Dates, timestamps, tabular numbers |

#### Type Scale

| Token | Size | Line Height | Letter Spacing | Weight | Usage |
|-------|------|-------------|----------------|--------|-------|
| `display-lg` | 56px | 60px | -0.5px | 700 | Desktop hero numbers |
| `display-lg-mobile` | 32px | 36px | -0.25px | 700 | Mobile hero numbers (Life Path, Day) |
| `headline-lg` | 36px | 42px | -0.25px | 600 | Large section headers |
| `headline-lg-mobile` | 28px | 34px | -0.2px | 600 | Mobile section headers |
| `headline-md` | 24px | 30px | 0px | 600 | Card titles, screen titles |
| `title-lg` | 18px | 24px | 0px | 700 | List item titles |
| `title-md` | 16px | 22px | 0.1px | 700 | Profile names, settings headers |
| `body-lg` | 16px | 24px | 0.15px | 400 | Comfortable reading |
| `body-md` | 14px | 20px | 0.15px | 400 | Standard body copy |
| `label-lg` | 14px | 20px | 0.25px | 700 | Primary buttons |
| `label-md` | 12px | 16px | 0.4px | 700 | Chips, secondary buttons |
| `label-sm` | 12px | 14px | 0.5px | 700 | Card labels, captions |
| `mono-md` | 12px | 16px | 0.4px | 500 | Dates, metadata, tabular nums |

#### Special Typography Rules

- All numbers use `tabular-nums` for alignment
- Display/headline fonts use Cormorant Garamond for editorial/mystical feel
- UI fonts use Lato for clarity
- Mono font for technical/data display

### Spacing

| Token | Value | Usage |
|-------|-------|-------|
| `gutter-xs` | 4px | Tight element gaps |
| `gutter-sm` | 8px | Standard small gaps |
| `gutter-md` | 12px | Medium gaps |
| `gutter-lg` | 16px | Large gaps, card padding |
| `gutter-xl` | 20px | Section padding, large cards |
| `page-margin` | 24px | Horizontal page margins |
| `section` | 28px | Vertical section gaps |

### Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `sm` | 4px | Small elements, chips |
| `DEFAULT` | 8px | Buttons, inputs |
| `md` | 12px | Cards, containers |
| `lg` | 16px | Large cards, modals |
| `full` | 9999px | Pills, avatars, chips |

### Motion

| Token | Duration | Easing | Usage |
|-------|----------|--------|-------|
| `state-change` | 150ms | ease-out | Hover, focus, press, toggle |
| `surface-enter` | 250ms | cubic-bezier(0.2, 0, 0, 1) | Card/screen enter |
| `surface-exit` | 150ms | cubic-bezier(0.3, 0, 1, 1) | Card/screen exit |

---

## Component Library

### Buttons

#### `button-primary`
- **Background**: `dark-primary`
- **Text**: `dark-on-primary`
- **Hover**: `dark-primary-container` / `dark-on-primary-container`
- **Padding**: `px-gutter-xl py-gutter-md`
- **Radius**: `DEFAULT` (8px)
- **Font**: `label-lg`
- **Icon**: Optional trailing (arrow_forward, calculate)
- **Full width**: Often used as `w-full`

#### `button-secondary`
- **Background**: `dark-surface-container-low`
- **Border**: `dark-outline-variant`
- **Text**: `dark-error` (destructive) or `dark-on-surface`
- **Hover**: `dark-surface-container`
- **Padding**: `px-gutter-lg py-gutter-sm`
- **Radius**: `DEFAULT`
- **Font**: `label-lg`
- **Icon**: Leading (delete_outline)

#### `button-icon`
- **Size**: 40x40 (w-10 h-10)
- **Background**: `dark-surface-container-low`
- **Border**: `dark-outline-variant`
- **Icon**: Material Symbols Outlined, `title-lg` (22px)
- **Radius**: `DEFAULT`
- **Hover**: `dark-surface-container`
- **Variants**: Navigation (arrow_back), Actions (search, settings, calendar)

### Cards

#### `card-filled`
- **Background**: `dark-surface-container-low`
- **Border**: `dark-outline-variant`
- **Radius**: `md` (12px)
- **Padding**: `gutter-md` (12px)
- **Structure**: Label → Value → Metadata
- **Usage**: Daily number summary cards (3-column grid)

#### `card-outlined`
- **Background**: `dark-surface-container-low`
- **Border**: `dark-outline-variant`
- **Radius**: `md` (12px)
- **Padding**: `gutter-xl` (20px) or `gutter-lg` (16px)
- **Structure**: Header → Content → Footer (optional)
- **Usage**: Month/Year energy, Compatibility result, Settings sections

#### `card-interactive`
- **Base**: Same as `card-outlined` or `card-filled`
- **States**: Hover → `dark-surface-container`, Focus visible outline
- **Cursor**: Pointer
- **Radius**: `md`
- **Usage**: Number grid (Core & Extra Numbers), Search results

### Chips

#### `chip-with-icon`
- **Background**: `dark-surface-variant`
- **Text**: `dark-on-surface-variant`
- **Icon**: Material Symbols, `label-lg`, `dark-primary`
- **Padding**: `px-gutter-md py-gutter-xs`
- **Radius**: `full`
- **Font**: `label-md`
- **Variants**: 
  - Display (Life Path badge)
  - Interactive (filter chips, energy tabs)

#### Filter Chips / Energy Tabs
- **Active**: `dark-primary` / `dark-on-primary`
- **Inactive**: `dark-surface-variant` / `dark-on-surface-variant`
- **Hover (inactive)**: `dark-surface-container-high`
- **Radius**: `full`
- **Behavior**: Radio group (single selection)

### Form Elements

#### Text Input
- **Background**: `dark-surface-container-lowest`
- **Border**: `dark-outline-variant`
- **Focus**: Border `dark-primary`, outline `dark-primary`
- **Padding**: `px-gutter-md py-gutter-sm`
- **Radius**: `DEFAULT`
- **Font**: `body-md` (text), `mono-md` (dates/numbers)
- **Placeholder**: `dark-on-surface-variant`

#### Toggle Switch
- **Track (off)**: `dark-surface-variant`
- **Track (on)**: `dark-primary`
- **Thumb (off)**: `dark-on-surface-variant`
- **Thumb (on)**: `dark-on-primary`
- **Size**: 28x16 (track), 20x20 (thumb)
- **Animation**: `state-change` (150ms)
- **Accessibility**: `role="switch"`, `aria-checked`

#### Radio Group (System Selector)
- **Active**: `dark-primary` / `dark-on-primary`
- **Inactive**: `dark-surface-container-lowest` / `dark-on-surface-variant` with border
- **Radius**: `DEFAULT`
- **Padding**: `px-gutter-md py-gutter-sm`
- **Font**: `label-lg`

### Navigation

#### Top App Bar (Dashboard)
- **Height**: Auto (flex)
- **Background**: `dark-surface`
- **Border**: Bottom `dark-outline-variant`
- **Left**: Logo + App name (Cormorant Garamond, headline-md)
- **Right**: Icon buttons (search, settings)
- **Padding**: `px-page-margin py-gutter-md`

#### Contextual Top Bar (Sub-screens)
- **Height**: Auto
- **Background**: `dark-surface`
- **Border**: Bottom `dark-outline-variant`
- **Left**: Back button (icon) + Screen title (headline-md)
- **Padding**: `px-page-margin py-gutter-md`

### Layout

#### Screen Container
```css
min-h-screen (884px design height)
max-w-md (mobile width constraint)
mx-auto (centered)
bg-dark-surface
flex flex-col
pb-section (bottom padding for safe area)
```

#### Page Margins
- Horizontal: `page-margin` (24px)
- Vertical rhythm: `section` (28px) between major sections
- Card gaps: `gutter-xl` (20px) or `gutter-md` (12px)

#### Grid Systems
- **3-column**: Daily numbers summary (`grid-cols-3 gap-gutter-sm`)
- **2-column**: Birth date/time inputs (`grid-cols-2 gap-gutter-md`)
- **3-column**: Number grid (`grid-cols-3 gap-gutter-sm`)
- **3-column**: Metrics row (`grid-cols-3 gap-gutter-sm`)

---

## Screen Designs

### 1. Daily Reading Dashboard (`/`)

**Purpose**: Primary home screen showing today's numerology snapshot.

**Structure**:
```
Top App Bar
├── Logo + "Oryn"
├── Search (nav)
└── Settings (nav)

Header
├── Date (mono-md, on-surface-variant)
├── Greeting (headline-md)
├── Life Path Chip (chip-with-icon)
└── Calendar Button (button-icon)

Main Content
├── 3-Card Daily Numbers (card-filled ×3)
│   ├── Day (9) - primary
│   ├── Full Day (22) - primary (master)
│   └── Personal (7) - secondary
├── Month Energy Card (card-outlined)
│   ├── Header: "Month energy" + "DEC · CYCLE 4"
│   ├── Hero: Number (4) + Title "Steady Foundation"
│   ├── Description
│   └── Footer: Focus + Date range
├── Year Energy Card (card-outlined)
│   ├── Header: "Year energy" + "2026 · CYCLE 9"
│   ├── Hero: Number (9) + Title "Completion & Release"
│   ├── Description
│   └── Footer: Focus + Date range
└── Primary CTA: "Explore energy insights" (button-primary → EnergyInsights)
```

**Key Interactions**:
- Tap search → Search screen
- Tap settings → Profile Settings
- Tap calendar → Date picker (future)
- Tap CTA → Energy Insights

---

### 2. Numerology Profile Settings (`/numerology-profile-settings`)

**Purpose**: Manage birth data, calculation preferences, notifications.

**Structure**:
```
Contextual Top Bar
├── Back (button-icon)
└── Title: "Profile & Settings"

Main Content
├── Identity Card (card-outlined)
│   ├── Avatar (12×12, primary-container, initial)
│   ├── Name + Birth date
│   └── Life Path Chip (chip-with-icon)
├── Birth & Name Chart Section
│   ├── Header: Title + Expression badge
│   └── Card (outlined)
│       ├── Full birth name input
│       └── Birth date + Birth time inputs (2-col)
├── Calculation & Reminders Section
│   ├── System Selector (radio group: Pythagorean/Chaldean)
│   ├── Toggle Group (card with dividers)
│   │   ├── Master numbers (on)
│   │   ├── Karmic debt alerts (off)
│   │   └── Morning reading (on, 7:30 AM)
├── Save Action (button-primary)
│   └── Success toast (label-sm, secondary, hidden initially)
└── Destructive Action (button-secondary, isolated)
    └── "Reset natal chart data"
```

**Key Interactions**:
- Radio group: Single selection, visual toggle
- Toggles: Animated thumb + track color change
- Save: Shows confirmation message
- Back: Returns to Dashboard

---

### 3. Compatibility Calculator (`/compatibility-calculator`)

**Purpose**: Compare user's chart with another person.

**Structure**:
```
Contextual Top Bar
├── Back
└── Title: "Compatibility"

Main Content
├── Chart Comparison Input (card-outlined)
│   ├── Your Chart (fixed): Name + Life Path Chip
│   ├── Partner Inputs
│   │   ├── Name input
│   │   └── Birth date input (mono)
│   └── Calculate Button (button-primary with calculate icon)
├── Compatibility Result (card-outlined)
│   ├── Header: "Harmony score" + Pair badge
│   ├── Hero: Score (88%) + Title "Creative Resonance"
│   ├── Summary paragraph
│   └── 3-Metric Row (card-filled ×3)
│       ├── Emotional (92%, secondary)
│       ├── Dialogue (89%, primary)
│       └── Long-term (84%, primary)
└── Dynamics Summary (card-outlined, divided)
    ├── Shared Strength (secondary label + body)
    └── Growth Edge (primary label + body)
```

**Logic**:
- Life Path derived from birth date (digit reduction, master numbers preserved)
- Predefined compatibility profiles for LP 1-9 vs LP 3
- Updates all result fields on calculate

---

### 4. Search (`/search`)

**Purpose**: Global search across numbers, cycles, tools.

**Structure**:
```
Contextual Top Bar
├── Back
└── Title: "Search"

Main Content
├── Search Input
│   ├── Leading search icon
│   └── Input (placeholder: "Search numbers, cycles, or topics...")
├── Category Filter Chips (horizontal scroll)
│   ├── All (active)
│   ├── Numbers
│   ├── Cycles
│   └── Tools
├── Results Header
│   ├── Title: "Almanac Index"
│   └── Count: "5 entries"
└── Results List (card-interactive)
    ├── Life Path 3 · Creative Voice (numbers)
    ├── Personal Day 7 · Quiet Inquiry (cycles)
    ├── Master Number 22 · Master Builder (numbers)
    ├── Month Cycle 4 · Steady Foundation (cycles)
    └── Compatibility Calculator (tools, links to screen)
```

**Interactions**:
- Real-time filtering by query + category
- Keyboard accessible (tabindex, role=button)
- Empty state when no matches

---

### 5. Core & Extra Numbers (`/core-extra-numbers`)

**Purpose**: Browse all 9 core/extra numbers in a grid.

**Structure**:
```
Contextual Top Bar
├── Back
└── Title: "Core & Extra Numbers"

Chart Identity Strip
├── Name + Birth date
└── Badge: "9 NUMBERS"

3×3 Grid (card-interactive)
├── Life Path: 3 / Creative
├── Attitude: 1 / Spark
├── Generation: 5 / Bridge
├── Birth Day: 5 / Day 14
├── Expression: 8 / Vision
├── Soul Urge: 6 / Harmony
├── Personality: 2 / Diplomat
├── Maturity: 11 / Master (secondary color)
└── Lucky: 7 / Fortune (secondary color)

Footer hint: "Tap any number card to view full calculation..."
```

**Navigation**: Each card → Detail screen (future)

---

### 6. Energy Insights (`/energy-insights`)

**Purpose**: Detailed guidance for each active energy cycle.

**Structure**:
```
Contextual Top Bar
├── Back
└── Title: "Energy Insights"

Energy Selector Chips (horizontal scroll, radio)
├── Personal 7 (active)
├── Day 9
├── Full day 22
├── Month 4
└── Year 9

Active Energy Hero Card (card-outlined)
├── Header: Kicker + Badge (date/cycle)
├── Hero: Number (7, secondary) + Title "Quiet Inquiry"
├── Summary paragraph
└── Footer: Keyword + Optimal window

Practical Guidance (card-outlined, divided)
├── Work & Focus (work_outline icon)
├── Relationships (favorite_border icon)
└── Alignment Ritual (spa icon)
```

**Data-Driven**: Content switches via JS object keyed by energy type.

---

## Navigation Map

```
Daily Reading Dashboard (Home)
├── Top Bar → Search
├── Top Bar → Profile Settings
├── Header → Calendar (future)
├── CTA → Energy Insights
│
├── Profile Settings
│   └── Back → Dashboard
│
├── Compatibility Calculator
│   └── Back → Dashboard
│
├── Search
│   ├── Results → Number Detail (future)
│   ├── Results → Cycle Detail (future)
│   ├── Results → Compatibility Calculator
│   └── Back → Dashboard
│
├── Core & Extra Numbers
│   ├── Cards → Number Detail (future)
│   └── Back → Dashboard
│
└── Energy Insights
    └── Back → Dashboard
```

---

## Interaction Patterns

### Touch Targets
- Minimum 44×44px (button-icon: 40×40 with padding)
- Chips: Comfortable horizontal padding
- Cards: Full card tappable where interactive

### Focus Management
- Visible focus rings: `focus-visible:outline-2 focus-visible:outline-dark-primary`
- Offset: `focus-visible:outline-offset-2`
- Logical tab order

### Loading States
- Buttons: `active:opacity-90` for press feedback
- No skeleton screens in current design (future consideration)

### Transitions
- All interactive states: 150ms ease-out
- Surface enter: 250ms cubic-bezier(0.2, 0, 0, 1)
- Toggle switches: Transform + color simultaneous

### Accessibility
- Semantic HTML (nav, main, section, article, header, footer)
- ARIA labels on icon-only buttons
- `aria-pressed` on toggle chips
- `role="switch"` + `aria-checked` on toggles
- `role="radiogroup"` on system selector
- Tabindex on interactive cards
- Color contrast: WCAG AA minimum (dark theme verified)

---

## Numerology-Specific Design Decisions

### Number Color Coding
| Number Type | Color | Examples |
|-------------|-------|----------|
| Primary (Life Path, Expression, Day, Full Day, Month, Year) | `dark-primary` (#ACC7FF) | 3, 9, 4, 22 |
| Secondary (Personal Day, Soul Urge, Maturity, Lucky) | `dark-secondary` (#F0C056) | 7, 6, 11, 7 |
| Master Numbers (11, 22, 33) | `dark-secondary` + "Master" label | 11, 22 |

### Cycle Terminology
- **Personal Day**: 1-9 cycle based on birth date + current date
- **Day**: Calendar day reduced (1-9, master 11/22)
- **Full Day**: Full date reduction (MM+DD+YYYY)
- **Month**: Calendar month cycle (1-9)
- **Year**: Calendar year cycle (1-9)

### Data Display
- Dates: `mono-md` + `tabular-nums` (e.g., "Dec 18", "12·18·26")
- Birth dates: ISO format in inputs (YYYY-MM-DD)
- Time: 12-hour with AM/PM
- Cycles: "CYCLE X" format

---

## Responsive Considerations

### Breakpoints
- Design width: 393px (max-w-md ≈ 393px)
- Mobile-first, single column
- 3-column grids collapse on narrow screens (CSS Grid auto-fit)

### Safe Areas
- Bottom padding: `pb-section` (28px) for home indicator
- Top: Status bar handled by Expo
- Horizontal: `page-margin` (24px) from edges

---

## Implementation Notes for Expo/React Native

### Required Dependencies
```json
{
  "expo-router": "latest",
  "react-native-reanimated": "latest",  // for transitions
  "react-native-gesture-handler": "latest",
  "@expo/vector-icons": "latest"  // Material Symbols
}
```

### Font Loading
```typescript
// app/_layout.tsx
import { useFonts } from 'expo-font';

const [loaded] = useFonts({
  'CormorantGaramond_600SemiBold': require('./assets/fonts/CormorantGaramond-SemiBold.ttf'),
  'CormorantGaramond_700Bold': require('./assets/fonts/CormorantGaramond-Bold.ttf'),
  'Lato_400Regular': require('./assets/fonts/Lato-Regular.ttf'),
  'Lato_700Bold': require('./assets/fonts/Lato-Bold.ttf'),
  'SplineSansMono_500Medium': require('./assets/fonts/SplineSansMono-Medium.ttf'),
});
```

### Tailwind Config (NativeWind)
```javascript
// tailwind.config.js
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: { /* dark/light tokens from above */ },
      fontFamily: {
        display: ['CormorantGaramond_700Bold'],
        headline: ['CormorantGaramond_600SemiBold'],
        title: ['Lato_700Bold'],
        body: ['Lato_400Regular'],
        label: ['Lato_700Bold'],
        mono: ['SplineSansMono_500Medium'],
      },
      fontSize: { /* type scale from above */ },
      spacing: { /* spacing tokens */ },
      borderRadius: { /* radius tokens */ },
    },
  },
};
```

### Component Architecture
```
components/
├── ui/
│   ├── Button.tsx (primary, secondary, icon variants)
│   ├── Card.tsx (filled, outlined, interactive variants)
│   ├── Chip.tsx (with-icon, filter, energy-tab variants)
│   ├── Input.tsx
│   ├── ToggleSwitch.tsx
│   ├── RadioGroup.tsx
│   ├── TopAppBar.tsx
│   └── ContextualTopBar.tsx
├── numerology/
│   ├── NumberCard.tsx
│   ├── LifePathChip.tsx
│   ├── EnergyHeroCard.tsx
│   ├── MetricRow.tsx
│   └── GuidanceCard.tsx
└── layout/
    ├── ScreenContainer.tsx
    └── PageMargin.tsx
```

### Screen Structure (Expo Router)
```
app/
├── _layout.tsx (root layout, providers, fonts)
├── index.tsx (DailyReadingDashboard)
├── search/
│   └── index.tsx
├── numerology-profile-settings/
│   └── index.tsx
├── compatibility-calculator/
│   └── index.tsx
├── core-extra-numbers/
│   └── index.tsx
└── energy-insights/
    └── index.tsx
```

### State Management
- Profile: `AsyncStorage` or `expo-secure-store` for birth data
- Settings: `AsyncStorage` (system, toggles)
- Compatibility: Ephemeral (recalculate on demand)
- Energy insights: Computed from date + profile

---

## Future Extensions

### Planned Screens
- Number Detail (tap from Core & Extra Numbers)
- Cycle Detail (tap from Search/Energy Insights)
- Date Picker (from Dashboard calendar)
- Onboarding / Birth Data Entry
- Daily Notification Settings
- Almanac/Reference Library

### Advanced Features
- Widget support (iOS/Android)
- Share compatibility results
- Export chart PDF
- Apple Watch / Wear OS companion
- Widget: Today's numbers

---

## Design Handoff Checklist

- [ ] All design tokens documented
- [ ] Component variants specified
- [ ] Screen designs complete
- [ ] Navigation flow mapped
- [ ] Interaction states defined
- [ ] Accessibility requirements met
- [ ] Responsive behavior specified
- [ ] Implementation notes for React Native
- [ ] Font files sourced and licensed
- [ ] Icon set confirmed (Material Symbols Outlined)

---

*Generated from HTML design mockups. Last updated: 2026-12-18*
---

## UI Material Guidance (Glass)

Use a frosted glass look only in a few places. Keep readability and accessibility first.

### Where to use

- Top bars and headers when content scrolls behind them (subtle blur).
- Floating bottom surfaces or tab bars, if used later.
- Modal sheets and temporary overlays (for example date of birth edit sheet or confirmation sheets).
- Small temporary banners that sit above content.

### Where not to use

- Main reading content (dashboard cards, combined insight, energy detail text). Keep these on solid surfaces.
- Long scrolling lists such as history.
- Form inputs, pickers, and editable rows.
- Long text blocks such as methodology, privacy, and calculation explanations.
- The whole app background or every card by default.

### Rules

- Use theme tokens for text and borders. No hardcoded colors.
- If Reduce Transparency is on, use solid surface colors instead of blur.
- Respect Reduce Motion and contrast requirements.
- Check contrast in light and dark themes before placing text on blurred surfaces.
- Prefer native blur materials on iOS first and confirm Android behavior before shipping.
- Limit blur to a few layers at a time for performance.

---

## Onboarding Screens (spec 0005)

One route, `src/app/onboarding.tsx`, with six steps held in local state. Step views live in `src/components/onboarding/`. Active surfaces use semantic spec 0002 tokens only. Candidate theme swatches and the sample card preview use `THEME_DEFINITIONS` and `resolveTheme`.

### Copy and glyph checklist

All strings below are exact. Code keeps them in `src/components/onboarding/content.ts`.

#### Step 1 · Brand intro

| Item | Value |
|---|---|
| Wordmark | `ORYN` |
| Flare mark glyph | `SparklesIcon` from `@solar-icons/react-native/outline/sparkles` |
| Short line | `A moment of reflection for each day.` |
| Primary action | `Begin` |
| Accessibility label for flare mark | `Oryn flare mark` |
| Accessibility title | `ORYN. A moment of reflection for each day.` |

#### Step 2 · Three energy explanation

| Item | Value |
|---|---|
| Title | `Three energies, one day` |
| Body | `Each day carries three separate themes. Oryn never adds them into a single number.` |
| Card 1 name | `Day Energy` |
| Card 1 theme and meaning | `ENERGY_DEFINITIONS[9].theme` then `ENERGY_DEFINITIONS[9].meaning` |
| Card 2 name | `Universal Energy` |
| Card 2 theme and meaning | `ENERGY_DEFINITIONS[22].theme` then `ENERGY_DEFINITIONS[22].meaning` |
| Card 3 name | `Personal Day Energy` |
| Card 3 theme and meaning | `ENERGY_DEFINITIONS[7].theme` then `ENERGY_DEFINITIONS[7].meaning` |
| Primary action | `Continue` |
| Glyphs | `CalendarIcon` (`outline/calendar`), `GlobeIcon` (`outline/globe`), `UserIcon` (`outline/user`) |

#### Step 3 · Date of birth

| Item | Value |
|---|---|
| Title | `Your date of birth` |
| Body | `Oryn uses it to calculate your Life Path number. It stays on this device.` |
| Picker label | `Date of birth` |
| Untouched hint | `Choose your birth date to continue.` |
| Invalid date message | `Enter a real calendar date between 1900 and 2100.` |
| Future date message | `The date of birth cannot be in the future.` |
| Android open picker action | `Choose date` |
| Primary action | `Continue` |
| Glyph | `CalendarIcon` (`outline/calendar`) |

#### Step 4 · Life Path reveal

| Item | Value |
|---|---|
| Title | `Your Life Path number` |
| Body | `Derived from your date of birth. It shapes your Personal Day Energy every day.` |
| Master label | `Master` |
| Number source | `calculateLifePathNumber(dobParts)` |
| Theme phrase source | `ENERGY_DEFINITIONS[lifePath].theme` |
| Primary action | `Continue` |
| Glyph | `SparklesIcon` (`outline/sparkles`) |

#### Step 5 · Reminder opt in

| Item | Value |
|---|---|
| Title | `Daily reminder` |
| Body | `Get one gentle reminder each day at 8:00 AM. It never includes your date of birth. You can decline and still use every feature.` |
| Opt in action | `Remind me` |
| Decline action | `Not now` |
| Calm note | `No reminder set. You can turn it on later in Settings.` |
| Granted status | `Reminder set for 8:00 AM.` |
| Glyph | `BellIcon` (`outline/bell`) |

#### Step 6 · Theme choice

| Item | Value |
|---|---|
| Title | `Choose your theme` |
| Body | `Pick a look for Oryn. You can change it anytime in Settings.` |
| Swatch names | `THEME_DEFINITIONS[mode].name` for each of `THEME_MODES` |
| System swatch hint | `Follows device appearance` |
| Sample card label | `Sample card` |
| Sample card title | `Today's energy` |
| Sample card body | `A quiet moment to reflect.` |
| Selected swatch marker | `Selected` (text, not colour alone) |
| Primary action | `Finish` |
| Saving text | `Saving your profile…` |
| Error text | `We could not save your profile. Your answers are still here. Please try again.` |
| Retry action | `Retry` |
| Glyph | `PaletteIcon` (`outline/palette`) |

#### Shared chrome

| Item | Value |
|---|---|
| Back glyph | `AltArrowLeftIcon` (`outline/alt-arrow-left`) |
| Back accessibility label | `Go back` |
| Progress accessibility label | `Step {n} of 6` |
| Touch target minimum | 44 by 44 points |


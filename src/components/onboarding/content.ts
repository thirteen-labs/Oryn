import type { ThemeMode } from '@/theme';

/** Exact strings from the onboarding copy and glyph checklist in design.md. */
export const ONBOARDING_COPY = {
  brand: {
    wordmark: 'ORYN',
    flareGlyph: 'SparklesIcon',
    flareAccessibilityLabel: 'Oryn flare mark',
    line: 'A moment of reflection for each day.',
    begin: 'Begin',
    accessibilityTitle: 'ORYN. A moment of reflection for each day.',
  },
  energies: {
    title: 'Three energies, one day',
    body: 'Each day carries three separate themes. Oryn never adds them into a single number.',
    continue: 'Continue',
    cards: [
      { label: 'Day Energy', sampleValue: 9 },
      { label: 'Universal Energy', sampleValue: 22 },
      { label: 'Personal Day Energy', sampleValue: 7 },
    ],
  },
  dob: {
    title: 'Your date of birth',
    body: 'Oryn uses it to calculate your Life Path number. It stays on this device.',
    pickerLabel: 'Date of birth',
    untouchedHint: 'Choose your birth date to continue.',
    invalidMessage: 'Enter a real calendar date between 1900 and 2100.',
    futureMessage: 'The date of birth cannot be in the future.',
    openPicker: 'Choose date',
    continue: 'Continue',
  },
  lifePath: {
    title: 'Your Life Path number',
    body: 'Derived from your date of birth. It shapes your Personal Day Energy every day.',
    master: 'Master',
    continue: 'Continue',
  },
  reminder: {
    title: 'Daily reminder',
    body: 'Get one gentle reminder each day at 8:00 AM. It never includes your date of birth. You can decline and still use every feature.',
    optIn: 'Remind me',
    decline: 'Not now',
    calmNote: 'No reminder set. You can turn it on later in Settings.',
    grantedNote: 'Reminder set for 8:00 AM.',
  },
  theme: {
    title: 'Choose your theme',
    body: 'Pick a look for Oryn. You can change it anytime in Settings.',
    systemHint: 'Follows device appearance',
    sampleLabel: 'Sample card',
    sampleTitle: "Today's energy",
    sampleBody: 'A quiet moment to reflect.',
    selected: 'Selected',
    finish: 'Finish',
    saving: 'Saving your profile…',
    error: 'We could not save your profile. Your answers are still here. Please try again.',
    retry: 'Retry',
  },
  shared: {
    backLabel: 'Go back',
    stepLabel: (step: number) => `Step ${step} of 6`,
  },
} as const;

export const REMINDER_HOUR = 8;
export const REMINDER_MINUTE = 0;
export const NOTIFICATION_PRIVACY = 'generic' as const;
export const DEFAULT_ONBOARDING_THEME: ThemeMode = 'obsidian';

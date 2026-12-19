import { LocalDate, type LocalDateParts } from '@/core/numerology/index';

import { SETTINGS_COPY } from './content';

/** Localized display date from a YYYY-MM-DD key, using local calendar parts. */
export function formatDisplayDate(key: string): string {
  try {
    const parts = LocalDate.parseKey(key);
    const date = new Date(parts.year, parts.month - 1, parts.day);
    return new Intl.DateTimeFormat(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return key;
  }
}

export function isFutureParts(parts: LocalDateParts): boolean {
  const today = LocalDate.toLocalParts(new Date());
  if (parts.year !== today.year) return parts.year > today.year;
  if (parts.month !== today.month) return parts.month > today.month;
  return parts.day > today.day;
}

export type DobValidation =
  | { ok: true; dob: string; parts: LocalDateParts }
  | { ok: false; error: string };

/** Validates a manual date of birth key against the spec 0006 rules. */
export function validateDobText(text: string): DobValidation {
  const trimmed = text.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return { ok: false, error: SETTINGS_COPY.dob.formatError };
  }
  let parts: LocalDateParts;
  try {
    parts = LocalDate.parseKey(trimmed);
  } catch {
    return { ok: false, error: SETTINGS_COPY.dob.invalidError };
  }
  if (isFutureParts(parts)) {
    return { ok: false, error: SETTINGS_COPY.dob.futureError };
  }
  return { ok: true, dob: trimmed, parts };
}

export function formatTime(hour: number, minute: number): string {
  const date = new Date(2000, 0, 1, hour, minute);
  return new Intl.DateTimeFormat(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

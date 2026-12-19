import { LocalDate } from '@/core/numerology/index';

/** Formats a validated local date key in the device locale, never parsed as UTC. */
export function formatDetailDate(key: string): string {
  const parts = LocalDate.parseKey(key);
  const date = new Date(parts.year, parts.month - 1, parts.day);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

import { LocalDate } from '@/core/numerology/index';

/** Formats a local date key with weekday, month, day and year in device locale. */
export function formatLongDate(key: string): string {
  try {
    const parts = LocalDate.parseKey(key);
    const date = new Date(parts.year, parts.month - 1, parts.day);
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch {
    return key;
  }
}

/** Formats a local date key with month, day and year in device locale. */
export function formatMediumDate(key: string): string {
  try {
    const parts = LocalDate.parseKey(key);
    const date = new Date(parts.year, parts.month - 1, parts.day);
    return new Intl.DateTimeFormat(undefined, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(date);
  } catch {
    return key;
  }
}

/** Month header text: month long and year numeric in device locale. */
export function formatMonthLabel(year: number, month: number): string {
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/** Seven weekday short labels, pinned Monday first, in device locale. */
export function weekdayShortLabels(): string[] {
  // 2024-01-01 is a Monday. Weekday names do not depend on the viewed month.
  const monday = new Date(2024, 0, 1);
  const formatter = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index);
    return formatter.format(date);
  });
}

/** Number of days in a month from local calendar parts. */
export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** Monday-first column index (0..6) for the first day of a month. */
export function firstWeekdayIndex(year: number, month: number): number {
  return (new Date(year, month - 1, 1).getDay() + 6) % 7;
}

/** Month key comparison against January 1900 and the current month. */
export function isAtLowerBound(year: number, month: number): boolean {
  return year === 1900 && month === 1;
}

export function isAtCurrentMonth(
  year: number,
  month: number,
  todayYear: number,
  todayMonth: number
): boolean {
  return year === todayYear && month === todayMonth;
}

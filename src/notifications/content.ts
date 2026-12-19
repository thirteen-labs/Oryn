import {
  LocalDate,
  calculateDailyReading,
  type LocalDateParts,
  type NumerologyNumber,
} from '@/core/numerology/index';

import {
  GENERIC_BODY,
  GENERIC_TITLE,
  MAX_BODY_LENGTH,
  READING_TITLE,
} from './constants';

export type NotificationCopy = { title: string; body: string };

export function genericContent(): NotificationCopy {
  return { title: GENERIC_TITLE, body: GENERIC_BODY };
}

/** Next fire local date parts. Adds one calendar day, never 24 hours. */
export function nextFireDateParts(
  now: Date,
  hour: number,
  minute: number
): LocalDateParts {
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = hour * 60 + minute;
  const offset = nowMinutes >= targetMinutes ? 1 : 0;
  const nextDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + offset
  );
  return LocalDate.toLocalParts(nextDate);
}

export function formatFriendlyDate(parts: LocalDateParts): string {
  const date = new Date(parts.year, parts.month - 1, parts.day);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

/** Reading-mode body: date label, Day Energy theme phrase, combined title. */
export function buildReadingContent(
  lifePath: NumerologyNumber,
  now: Date,
  hour: number,
  minute: number
): NotificationCopy {
  const parts = nextFireDateParts(now, hour, minute);
  const label = formatFriendlyDate(parts);
  const reading = calculateDailyReading(parts, lifePath);
  const body = `${label} — ${reading.dayEnergy.canonicalTheme}. ${reading.combinedInsight.title}`;
  return {
    title: READING_TITLE,
    body: body.length > MAX_BODY_LENGTH ? body.slice(0, MAX_BODY_LENGTH) : body,
  };
}

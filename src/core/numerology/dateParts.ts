import type { LocalDateParts } from './types';

/**
 * Sums the digits of a non-negative integer.
 * Used by the calculation functions.
 * 
 * @param value A non-negative integer
 * @returns Sum of all decimal digits
 */
export function sumDigits(value: number): number {
  let total = 0;
  let remaining = Math.abs(value);
  while (remaining > 0) {
    total += remaining % 10;
    remaining = Math.floor(remaining / 10);
  }
  return total;
}

/**
 * Checks if a year is a leap year.
 */
function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Returns the number of days in a given month and year.
 */
function daysInMonth(month: number, year: number): number {
  switch (month) {
    case 1:
    case 3:
    case 5:
    case 7:
    case 8:
    case 10:
    case 12:
      return 31;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    case 2:
      return isLeapYear(year) ? 29 : 28;
    default:
      return 0;
  }
}

/**
 * Validates LocalDateParts represent a real calendar date.
 * Year range is not restricted here (parseKey enforces 1900-2100).
 */
function validateDateParts(parts: LocalDateParts): void {
  if (!Number.isInteger(parts.day) || !Number.isInteger(parts.month) || !Number.isInteger(parts.year)) {
    throw new Error('Date components must be integers');
  }
  if (parts.month < 1 || parts.month > 12) {
    throw new Error(`Invalid month: ${parts.month} — must be between 1 and 12`);
  }
  const maxDay = daysInMonth(parts.month, parts.year);
  if (parts.day < 1 || parts.day > maxDay) {
    throw new Error(`Invalid day: ${parts.day} — must be between 1 and ${maxDay} for month ${parts.month}, year ${parts.year}`);
  }
}

/**
 * LocalDate utility namespace.
 * All operations use local calendar components (no UTC conversion).
 */
export const LocalDate = {
  /**
   * Extracts day, month, and year from a Date in local time.
   * 
   * @param date A valid Date object
   * @returns LocalDateParts with day (1-31), month (1-12), year
   * @throws Error if date is invalid
   */
  toLocalParts(date: Date): LocalDateParts {
    if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
      throw new Error('[LocalDate.toLocalParts] Invalid date: must be a valid Date object');
    }
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();
    const parts = { day, month, year };
    validateDateParts(parts);
    return parts;
  },

  /**
   * Formats LocalDateParts to a YYYY-MM-DD string with zero-padded components.
   * 
   * @param parts LocalDateParts with day, month, year
   * @returns String in YYYY-MM-DD format
   * @throws Error if parts are invalid
   */
  formatKey(parts: LocalDateParts): string {
    validateDateParts(parts);
    const { day, month, year } = parts;
    return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
  },

  /**
   * Parses a YYYY-MM-DD string into LocalDateParts, validating the calendar date.
   * Year must be between 1900 and 2100 inclusive.
   * 
   * @param key String in YYYY-MM-DD format
   * @returns LocalDateParts with day, month, year
   * @throws Error if format is invalid or date is not a real calendar date
   */
  parseKey(key: string): LocalDateParts {
    if (typeof key !== 'string') {
      throw new Error('[LocalDate.parseKey] Invalid input: key must be a string');
    }
    const match = key.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) {
      throw new Error(
        `[LocalDate.parseKey] Invalid date format: "${key}" — must be YYYY-MM-DD`
      );
    }
    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const day = parseInt(match[3], 10);

    if (year < 1900 || year > 2100) {
      throw new Error(
        `[LocalDate.parseKey] Invalid year: ${year} — must be between 1900 and 2100`
      );
    }
    if (month < 1 || month > 12) {
      throw new Error(
        `[LocalDate.parseKey] Invalid month: ${month} — must be between 1 and 12`
      );
    }
    const maxDay = daysInMonth(month, year);
    if (day < 1 || day > maxDay) {
      throw new Error(
        `[LocalDate.parseKey] Invalid day: ${day} — must be between 1 and ${maxDay} for month ${month}, year ${year}`
      );
    }

    return { day, month, year };
  },
};
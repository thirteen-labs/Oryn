import { reduceNumber } from './reduceNumber';
import { sumDigits } from './dateParts';
import type { LocalDateParts, NumerologyNumber } from './types';

/**
 * Calculates the Universal Energy from a date in DDMMYYYY format.
 * 
 * @param date The date parts (day, month, year) in local time
 * @returns The reduced numerology number (1-9, 11, 22)
 * 
 * Acceptance criteria satisfied:
 * - AC-4: calculateUniversalEnergy sums all digits of DDMMYYYY then reduces
 * - 18/12/2026 yields 22 (1+8+1+2+2+0+2+6 = 22)
 */
export function calculateUniversalEnergy(date: LocalDateParts): NumerologyNumber {
  const sum = sumDigits(date.day) + sumDigits(date.month) + sumDigits(date.year);
  return reduceNumber(sum);
}
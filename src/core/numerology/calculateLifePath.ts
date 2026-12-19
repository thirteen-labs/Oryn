import { reduceNumber } from './reduceNumber';
import { sumDigits } from './dateParts';
import type { LocalDateParts, NumerologyNumber } from './types';

/**
 * Calculates the Life Path Number from a date of birth in DDMMYYYY format.
 * 
 * @param dob The date of birth parts (day, month, year) in local time
 * @returns The reduced numerology number (1-9, 11, 22)
 * 
 * Acceptance criteria satisfied:
 * - AC-5: calculateLifePathNumber sums all digits of DOB in DDMMYYYY order then reduces
 * - 24/08/1995 yields 11 (2+4+0+8+1+9+9+5 = 38 → 3+8 = 11)
 */
export function calculateLifePathNumber(dob: LocalDateParts): NumerologyNumber {
  const sum = sumDigits(dob.day) + sumDigits(dob.month) + sumDigits(dob.year);
  return reduceNumber(sum);
}
import { reduceNumber } from './reduceNumber';
import type { NumerologyNumber } from './types';

/**
 * Calculates the Day Energy from a day of the month (1-31).
 * 
 * @param day The day of the month (1-31)
 * @returns The reduced numerology number (1-9, 11, 22)
 * @throws Error if day is not an integer between 1 and 31
 * 
 * Acceptance criteria satisfied:
 * - AC-3: calculateDayEnergy(day) equals reduceNumber(day) for day 1-31
 * - Day 22 returns 22 (master number preserved)
 * - Day 29 returns 11 (master number preserved)
 * - Day 31 returns 4 (3+1=4)
 */
export function calculateDayEnergy(day: number): NumerologyNumber {
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    throw new Error(
      `[calculateDayEnergy] Invalid input: ${JSON.stringify(day)} — day must be an integer between 1 and 31`
    );
  }
  return reduceNumber(day);
}
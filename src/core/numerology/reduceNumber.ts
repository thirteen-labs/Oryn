import { sumDigits } from './dateParts';
import type { NumerologyNumber } from './types';

const MASTER_NUMBERS: ReadonlySet<number> = new Set([11, 22, 33]);

function isMaster(value: number): boolean {
  return MASTER_NUMBERS.has(value);
}

/**
 * Reduces a non-negative integer to a numerology number (1-9, 11, 22, 33).
 * Master numbers 11, 22, 33 are never reduced further.
 * 
 * @param value A finite non-negative integer
 * @returns The reduced numerology number
 * @throws Error with descriptive message for invalid input
 */
export function reduceNumber(value: number): NumerologyNumber {
  if (!Number.isFinite(value) || !Number.isInteger(value) || value < 0) {
    throw new Error(
      `[reduceNumber] Invalid input: ${JSON.stringify(value)} — must be a finite non-negative integer`
    );
  }

  let n = value;
  while (n > 9 && !isMaster(n)) {
    n = sumDigits(n);
  }

  if (n === 0) {
    throw new Error(
      `[reduceNumber] Invalid input: ${JSON.stringify(value)} — reduces to zero, which is not a valid numerology number`
    );
  }

  return n as NumerologyNumber;
}
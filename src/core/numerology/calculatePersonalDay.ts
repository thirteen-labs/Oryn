import { reduceNumber } from './reduceNumber';
import type { NumerologyNumber } from './types';

const VALID_NUMEROLOGY_VALUES: ReadonlySet<number> = new Set([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33
]);

/**
 * Calculates the Personal Day Energy from universal and life path values.
 * Uses FULL values (never roots) in the reduction.
 * 
 * @param universalEnergy The universal energy value (must be valid numerology number)
 * @param lifePathNumber The life path number (must be valid numerology number)
 * @returns The reduced numerology number (1-9, 11, 22, 33)
 * 
 * Acceptance criteria satisfied:
 * - AC-6: calculatePersonalDayEnergy adds full universalEnergy + full lifePathNumber (not roots) then reduces
 * - Universal 22 + Life Path 11 = 33 (full values preserved)
 * - Universal 22 + Life Path 7 = 29 → 11
 */
export function calculatePersonalDayEnergy(
  universalEnergy: NumerologyNumber,
  lifePathNumber: NumerologyNumber
): NumerologyNumber {
  if (!VALID_NUMEROLOGY_VALUES.has(universalEnergy)) {
    throw new Error(
      `[calculatePersonalDayEnergy] Invalid universalEnergy: ${universalEnergy} — must be a valid numerology number`
    );
  }
  if (!VALID_NUMEROLOGY_VALUES.has(lifePathNumber)) {
    throw new Error(
      `[calculatePersonalDayEnergy] Invalid lifePathNumber: ${lifePathNumber} — must be a valid numerology number`
    );
  }
  return reduceNumber(universalEnergy + lifePathNumber);
}
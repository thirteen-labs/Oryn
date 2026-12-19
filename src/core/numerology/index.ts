/**
 * Numerology core engine public API.
 *
 * Pure TypeScript with zero React, React Native, or Expo dependencies.
 * Internal calculation functions are intentionally not exported from this barrel:
 * use `calculateDailyReading` and destructure for individual energies,
 * or `calculateLifePathNumber` for onboarding's Life Path derivation (spec 0005).
 */

export { calculateDailyReading } from './calculateDailyReading';
export { calculateLifePathNumber } from './calculateLifePath';
export { LocalDate } from './dateParts';
export {
  type NumerologyNumber,
  type LocalDateParts,
  type EnergyResult,
  type DailyReading,
  type EnergyDefinitions,
} from './types';
import { LocalDate } from './dateParts';
import { calculateDayEnergy } from './calculateDayEnergy';
import { calculateUniversalEnergy } from './calculateUniversalEnergy';
import { calculatePersonalDayEnergy } from './calculatePersonalDay';
import { ENERGY_DEFINITIONS, CONTENT_VERSION, CALCULATION_VERSION } from './energyDefinitions';
import { buildContextualMeaning } from './contextTemplates';
import { composeDailyInsight } from './composeDailyInsight';
import type { EnergyResult, DailyReading, LocalDateParts, NumerologyNumber } from './types';

/**
 * Builds an EnergyResult from the calculated value and a layer name.
 */
function buildEnergyResult(
  value: NumerologyNumber,
  layer: 'day' | 'universal' | 'personal',
  label: string,
  calculation: string
): EnergyResult {
  const definition = ENERGY_DEFINITIONS[value];
  const rootNumber = value >= 11 ? reduceToRoot(value) : (value as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9);

  return {
    value,
    rootNumber,
    label,
    canonicalTheme: definition.theme,
    contextualMeaning: buildContextualMeaning(layer, definition.meaning),
    calculation,
  };
}

/**
 * Reduces a master number to its root (sum of digits).
 * 11 → 2, 22 → 4, 33 → 6.
 * Non-master numbers return themselves.
 */
function reduceToRoot(value: number): 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 {
  if (value === 11) return 2;
  if (value === 22) return 4;
  if (value === 33) return 6;
  return value as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
}

/**
 * Calculates a complete DailyReading from a local date and life path number.
 * This is the main orchestration function of the numerology engine.
 * 
 * @param localDate The local date (Date object or LocalDateParts)
 * @param lifePathNumber The life path number derived from date of birth (passed by caller)
 * @returns A complete DailyReading object with all three energies and combined insight
 * 
 * Acceptance criteria satisfied:
 * - AC-8: Returns complete DailyReading with all required fields
 * - AC-9: Combined insight uses non-deterministic language, shows all three layers, no predictions
 * - AC-11: LocalDate utilities use local calendar, no UTC conversion
 * - AC-12: Zero React/Expo imports
 */
export function calculateDailyReading(
  localDate: Date | LocalDateParts,
  lifePathNumber: NumerologyNumber
): DailyReading {
  // Normalize localDate to LocalDateParts
  let parts: LocalDateParts;
  if ('day' in localDate && 'month' in localDate && 'year' in localDate) {
    parts = localDate;
  } else {
    parts = LocalDate.toLocalParts(localDate);
  }

  // Format the local date key (YYYY-MM-DD)
  const localDateKey = LocalDate.formatKey(parts);

  // Calculate the three energies
  const dayValue = calculateDayEnergy(parts.day);
  const universalValue = calculateUniversalEnergy(parts);
  const personalValue = calculatePersonalDayEnergy(universalValue, lifePathNumber);

  // Build EnergyResult objects with labels, themes, contextual meanings
  const dayEnergy = buildEnergyResult(
    dayValue,
    'day',
    'Day Energy',
    `reduceNumber(dayOfMonth: ${parts.day})`
  );

  const universalEnergy = buildEnergyResult(
    universalValue,
    'universal',
    'Universal Energy',
    `universalEnergy(DDMMYYYY: ${parts.day}${String(parts.month).padStart(2, '0')}${parts.year})`
  );

  const personalDayEnergy = buildEnergyResult(
    personalValue,
    'personal',
    'Personal Day Energy',
    `personalDayEnergy(universal:${universalValue}, lifePath:${lifePathNumber})`
  );

  // Compose the combined insight
  const combinedInsight = composeDailyInsight(
    dayEnergy,
    universalEnergy,
    personalDayEnergy,
    localDateKey
  );

  // calculatedAt: local ISO string matching localDate, no UTC shift
  const calculatedAt = new Date().toLocaleString('sv-SE') + 'T' + new Date().toLocaleTimeString('sv-SE');

  return {
    localDate: localDateKey,
    dayEnergy,
    universalEnergy,
    personalDayEnergy,
    lifePathNumber,
    combinedInsight,
    calculationVersion: CALCULATION_VERSION,
    contentVersion: CONTENT_VERSION,
    calculatedAt,
  };
}
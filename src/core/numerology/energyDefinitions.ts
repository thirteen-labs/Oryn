import type { EnergyDefinitions } from './types';
import { sha256 } from './sha256';

/**
 * Canonical energy definitions: frozen, the source of truth.
 * Master meanings override root meanings:
 * - 11 uses Emotional Day (not 2's Connections)
 * - 22 uses Build Something (not 4's Working Hard)
 * - 33 uses Ego / Universal Influence (not 6's Home / Family)
 */
export const ENERGY_DEFINITIONS: Readonly<EnergyDefinitions> = Object.freeze({
  1: {
    theme: 'Begin / Start',
    meaning:
      'Initiate, launch something, take a first step, begin a project or move an idea forward',
  },
  2: {
    theme: 'Connections, peace and relationships',
    meaning:
      'Build connections, nurture relationships, cooperate, seek peace and resolve conflict constructively',
  },
  3: {
    theme: 'Communication, parties and fun',
    meaning:
      'Communicate, socialize, express ideas, attend gatherings and enjoy life',
  },
  4: {
    theme: 'Working hard, putting in effort',
    meaning:
      'Discipline, practical tasks, organization, steady effort and productivity',
  },
  5: {
    theme: 'Travel, sex and change',
    meaning:
      'Travel, exploration, sexuality, spontaneity, transformation and new experiences',
  },
  6: {
    theme: 'Home and family',
    meaning:
      'Family, home, loved ones, care, domestic responsibilities and stability',
  },
  7: {
    theme: 'Learn, no body exercise, just mind day',
    meaning: 'Mental activity, study, research, reading and reflection',
  },
  8: {
    theme: 'Money focus',
    meaning:
      'Money, business, finances, material goals, career and resources',
  },
  9: {
    theme: 'Complete/end something',
    meaning:
      'Closure, finishing tasks, settling unfinished business, completion and release',
  },
  11: {
    theme: 'Emotional day / love',
    meaning:
      'Emotions, love, affection, sensitivity and emotional connections',
  },
  22: {
    theme: 'Build something',
    meaning:
      'Construction, creation, building, long-term projects, foundations and turning ideas into tangible form',
  },
  33: {
    theme: 'Ego / influence universally',
    meaning:
      'Ego, visibility, influence, authority, broader impact and the way actions affect others',
  },
} as EnergyDefinitions);

/**
 * Content version: SHA-256 of the canonical definitions JSON,
 * truncated to the first 16 hex characters. Stable across runs;
 * changes if and only if ENERGY_DEFINITIONS changes.
 */
export const CONTENT_VERSION: string = sha256(
  JSON.stringify(ENERGY_DEFINITIONS)
).slice(0, 16);

/**
 * Calculation version. Increments only when the reduction formula,
 * an energy calculation, or the composer logic changes; not for typo fixes.
 */
export const CALCULATION_VERSION: number = 1;
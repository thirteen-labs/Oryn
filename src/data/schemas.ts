import { z } from 'zod';

import type { DailyReading, NumerologyNumber } from '../core/numerology/index';
import {
  CALCULATION_VERSION as CORE_CALCULATION_VERSION,
  CONTENT_VERSION as CORE_CONTENT_VERSION,
} from '../core/numerology/energyDefinitions';

export type ThemeMode =
  | 'obsidian'
  | 'midnight'
  | 'amethyst'
  | 'forest'
  | 'ivory'
  | 'system';

export type NotificationPrivacy = 'reading' | 'generic';

export type UserProfile = {
  id: number;
  birthDate: string;
  lifePathNumber: NumerologyNumber;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
  notificationPrivacy: NotificationPrivacy;
  theme: ThemeMode;
  createdAt: string;
  updatedAt: string;
};

export type UserProfileInsert = Pick<
  UserProfile,
  | 'birthDate'
  | 'lifePathNumber'
  | 'reminderEnabled'
  | 'reminderHour'
  | 'reminderMinute'
  | 'notificationPrivacy'
>;

export type DailyHistoryRow = {
  id: number;
  localDate: string;
  dayEnergy: NumerologyNumber;
  universalEnergy: NumerologyNumber;
  personalEnergy: NumerologyNumber;
  lifePathNumber: NumerologyNumber;
  reading: DailyReading;
  calculationVersion: number;
  contentVersion: string;
  calculatedAt: string;
};

export type CorruptReading = { raw: string; error: Error };

export type DailyHistoryInsert = Omit<DailyHistoryRow, 'id'>;

export type AppSetting = {
  key: string;
  value: string;
  updatedAt: string;
};

export type MigrationRow = {
  version: number;
  appliedAt: string;
};

/** Thrown when a stored row fails Zod validation on read. */
export class ValidationError extends Error {
  readonly row: unknown;
  readonly issues: z.ZodIssue[];

  constructor(row: unknown, issues: z.ZodIssue[]) {
    super('[ValidationError] Invalid stored row');
    this.name = 'ValidationError';
    this.row = row;
    this.issues = issues;
  }
}

const numerologyNumberSchema = z.union([
  z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5),
  z.literal(6), z.literal(7), z.literal(8), z.literal(9),
  z.literal(11), z.literal(22), z.literal(33),
]);

const rootNumberSchema = z.union([
  z.literal(1), z.literal(2), z.literal(3), z.literal(4), z.literal(5),
  z.literal(6), z.literal(7), z.literal(8), z.literal(9),
]);

const energyResultSchema = z.object({
  value: numerologyNumberSchema,
  rootNumber: rootNumberSchema,
  label: z.string(),
  canonicalTheme: z.string(),
  contextualMeaning: z.string(),
  calculation: z.string(),
});

export const DailyReadingSchema = z.object({
  localDate: z.string(),
  dayEnergy: energyResultSchema,
  universalEnergy: energyResultSchema,
  personalDayEnergy: energyResultSchema,
  lifePathNumber: numerologyNumberSchema,
  combinedInsight: z.object({
    title: z.string(),
    summary: z.string(),
    reflectionPrompt: z.string(),
    affirmation: z.string(),
  }),
  calculationVersion: z.number().int(),
  contentVersion: z.string(),
  calculatedAt: z.string(),
});

export const UserProfileRowSchema = z.object({
  id: z.number().int(),
  birth_date: z.string(),
  life_path_number: z.number().int(),
  reminder_enabled: z.number().int(),
  reminder_hour: z.number().int(),
  reminder_minute: z.number().int(),
  notification_privacy: z.enum(['reading', 'generic']),
  created_at: z.string(),
  updated_at: z.string(),
});

export const DailyHistoryRowSchema = z.object({
  id: z.number().int(),
  local_date: z.string(),
  day_energy: z.number().int(),
  universal_energy: z.number().int(),
  personal_energy: z.number().int(),
  life_path_number: z.number().int(),
  result_json: z.string(),
  calculation_version: z.number().int(),
  content_version: z.string(),
  calculated_at: z.string(),
});

export const AppSettingRowSchema = z.object({
  key: z.string(),
  value: z.string(),
  updated_at: z.string(),
});

export const MigrationRowSchema = z.object({
  version: z.number().int(),
  applied_at: z.string(),
});

/** Numerology core calculation version and content hash version for snapshots. */
export const CALCULATION_VERSION: number = CORE_CALCULATION_VERSION;
export const CONTENT_VERSION: string = CORE_CONTENT_VERSION;

/** Default values applied when a settings key is absent. */
export const DEFAULT_SETTINGS: Readonly<Record<string, string>> = {
  theme: 'system',
};

/** Maps a core DailyReading into the daily_history insert shape. */
export function toDailyHistoryInsert(reading: DailyReading): DailyHistoryInsert {
  return {
    localDate: reading.localDate,
    dayEnergy: reading.dayEnergy.value,
    universalEnergy: reading.universalEnergy.value,
    personalEnergy: reading.personalDayEnergy.value,
    lifePathNumber: reading.lifePathNumber,
    reading,
    calculationVersion: reading.calculationVersion,
    contentVersion: reading.contentVersion,
    calculatedAt: reading.calculatedAt,
  };
}

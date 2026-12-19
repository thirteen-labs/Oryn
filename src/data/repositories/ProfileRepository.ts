import type { SQLiteDatabase } from 'expo-sqlite';

import { getDatabase } from '../database';
import {
  UserProfileRowSchema,
  ValidationError,
  type ThemeMode,
  type UserProfile,
  type UserProfileInsert,
} from '../schemas';
import {
  LocalDate,
  calculateDailyReading,
  calculateLifePathNumber,
  type DailyReading,
  type NumerologyNumber,
} from '../../core/numerology/index';
import { SettingsRepository } from './SettingsRepository';
import { insertReading, toDailyHistoryInsert } from './DailyHistoryRepository';

type ProfileRow = {
  id: number;
  birth_date: string;
  life_path_number: number;
  reminder_enabled: number;
  reminder_hour: number;
  reminder_minute: number;
  notification_privacy: 'reading' | 'generic';
  created_at: string;
  updated_at: string;
};

export interface CompleteOnboardingInput {
  profile: UserProfileInsert;
  theme: ThemeMode;
  reading: DailyReading;
}

export interface ReminderSettings {
  enabled: boolean;
  hour: number;
  minute: number;
  privacy: 'reading' | 'generic';
}

async function insertProfileRow(
  db: SQLiteDatabase,
  profile: UserProfileInsert,
  now: string
): Promise<void> {
  await db.runAsync(
    `INSERT INTO user_profile
      (id, birth_date, life_path_number, reminder_enabled, reminder_hour,
       reminder_minute, notification_privacy, created_at, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?)`,
    profile.birthDate,
    profile.lifePathNumber,
    profile.reminderEnabled ? 1 : 0,
    profile.reminderHour,
    profile.reminderMinute,
    profile.notificationPrivacy,
    now,
    now
  );
}

/** Single profile. Theme is read through SettingsRepository, never stored here. */
export class ProfileRepository {
  private readonly settings = new SettingsRepository();

  async getProfile(): Promise<UserProfile | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<ProfileRow>(
      `SELECT id, birth_date, life_path_number, reminder_enabled, reminder_hour,
              reminder_minute, notification_privacy, created_at, updated_at
       FROM user_profile WHERE id = 1`
    );
    if (!row) return null;

    const parsed = UserProfileRowSchema.safeParse(row);
    if (!parsed.success) throw new ValidationError(row, parsed.error.issues);

    const theme = (await this.settings.getSetting('theme')) as ThemeMode | null;
    return {
      id: row.id,
      birthDate: row.birth_date,
      lifePathNumber: row.life_path_number as NumerologyNumber,
      reminderEnabled: row.reminder_enabled === 1,
      reminderHour: row.reminder_hour,
      reminderMinute: row.reminder_minute,
      notificationPrivacy: row.notification_privacy,
      theme: theme ?? 'system',
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async saveProfile(profile: UserProfileInsert): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      const existing = await db.getFirstAsync<{ id: number }>(
        'SELECT id FROM user_profile WHERE id = 1'
      );
      if (existing) {
        throw new Error('[ProfileRepository.saveProfile] A profile already exists');
      }
      await insertProfileRow(db, profile, new Date().toISOString());
    });
  }

  /** One transaction for profile, theme setting and the first daily snapshot. */
  async completeOnboarding(input: CompleteOnboardingInput): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      const now = new Date().toISOString();
      await insertProfileRow(db, input.profile, now);
      await db.runAsync(
        `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
        'theme',
        input.theme,
        now
      );
      await insertReading(db, toDailyHistoryInsert(input.reading));
    });
  }

  async updateTheme(theme: ThemeMode): Promise<void> {
    await this.settings.setSetting('theme', theme);
  }

  async updateReminderSettings(settings: ReminderSettings): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE user_profile
       SET reminder_enabled = ?, reminder_hour = ?, reminder_minute = ?,
           notification_privacy = ?, updated_at = ?
       WHERE id = 1`,
      settings.enabled ? 1 : 0,
      settings.hour,
      settings.minute,
      settings.privacy,
      new Date().toISOString()
    );
  }

  /**
   * Updates DOB and Life Path, then recalculates only future daily snapshots.
   * Past result_json is never touched. Batches recalculation in groups of 100.
   */
  async updateDateOfBirth(dob: string): Promise<void> {
    const dobParts = LocalDate.parseKey(dob);
    const lifePath = calculateLifePathNumber(dobParts);
    const today = LocalDate.formatKey(LocalDate.toLocalParts(new Date()));

    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        'UPDATE user_profile SET birth_date = ?, life_path_number = ?, updated_at = ? WHERE id = 1',
        dob,
        lifePath,
        new Date().toISOString()
      );

      const future = await db.getAllAsync<{ local_date: string }>(
        `SELECT local_date FROM daily_history
         WHERE local_date > ? ORDER BY local_date ASC LIMIT 365`,
        today
      );

      for (let i = 0; i < future.length; i += 100) {
        const chunk = future.slice(i, i + 100);
        for (const row of chunk) {
          const reading = calculateDailyReading(LocalDate.parseKey(row.local_date), lifePath);
          await insertReading(db, toDailyHistoryInsert(reading));
        }
      }
    });
  }

  /** Deletes every row from all four tables, including migrations. */
  async clearAll(): Promise<void> {
    const db = await getDatabase();
    await db.withTransactionAsync(async () => {
      await db.runAsync('DELETE FROM daily_history');
      await db.runAsync('DELETE FROM user_profile');
      await db.runAsync('DELETE FROM app_settings');
      await db.runAsync('DELETE FROM migrations');
    });
  }
}
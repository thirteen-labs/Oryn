import { getDatabase } from '../database';
import {
  AppSettingRowSchema,
  DEFAULT_SETTINGS,
  ValidationError,
  type AppSetting,
} from '../schemas';

type AppSettingRow = { key: string; value: string; updated_at: string };

/** Key-value settings. Theme lives here only, never in user_profile. */
export class SettingsRepository {
  /** Returns the stored value, the default for known keys, or null. */
  async getSetting(key: string): Promise<string | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<AppSettingRow>(
      'SELECT key, value, updated_at FROM app_settings WHERE key = ?',
      key
    );
    if (!row) return DEFAULT_SETTINGS[key] ?? null;

    const parsed = AppSettingRowSchema.safeParse(row);
    if (!parsed.success) throw new ValidationError(row, parsed.error.issues);
    return parsed.data.value;
  }

  async setSetting(key: string, value: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync(
      `INSERT INTO app_settings (key, value, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      key,
      value,
      new Date().toISOString()
    );
  }

  async getAllSettings(): Promise<Record<string, string>> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<AppSettingRow>(
      'SELECT key, value, updated_at FROM app_settings ORDER BY key ASC'
    );

    const settings: Record<string, string> = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      const parsed = AppSettingRowSchema.safeParse(row);
      if (!parsed.success) throw new ValidationError(row, parsed.error.issues);
      settings[parsed.data.key] = parsed.data.value;
    }
    return settings;
  }
}

export type { AppSetting };
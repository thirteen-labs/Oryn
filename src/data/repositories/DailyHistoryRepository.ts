import type { SQLiteDatabase } from 'expo-sqlite';

import { getDatabase } from '../database';
import {
  DailyHistoryRowSchema,
  DailyReadingSchema,
  ValidationError,
  toDailyHistoryInsert,
  type CorruptReading,
  type DailyHistoryInsert,
  type DailyHistoryRow,
} from '../schemas';
import type { DailyReading } from '../../core/numerology/index';

type HistoryRow = {
  id: number;
  local_date: string;
  day_energy: number;
  universal_energy: number;
  personal_energy: number;
  life_path_number: number;
  result_json: string;
  calculation_version: number;
  content_version: string;
  calculated_at: string;
};

/** Shared insert used by saveReading and by onboarding's transaction. */
export async function insertReading(
  db: SQLiteDatabase,
  insert: DailyHistoryInsert
): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO daily_history
      (local_date, day_energy, universal_energy, personal_energy, life_path_number,
       result_json, calculation_version, content_version, calculated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    insert.localDate,
    insert.dayEnergy,
    insert.universalEnergy,
    insert.personalEnergy,
    insert.lifePathNumber,
    JSON.stringify(insert.reading),
    insert.calculationVersion,
    insert.contentVersion,
    insert.calculatedAt
  );
}

/** Validates a row. Corrupt JSON becomes a CorruptReading, never a crash. */
function parseRow(row: HistoryRow): DailyHistoryRow | CorruptReading {
  const parsed = DailyHistoryRowSchema.safeParse(row);
  if (!parsed.success) throw new ValidationError(row, parsed.error.issues);

  try {
    const reading = DailyReadingSchema.parse(JSON.parse(row.result_json)) as DailyReading;
    return {
      id: row.id,
      localDate: row.local_date,
      dayEnergy: parsed.data.day_energy as DailyHistoryRow['dayEnergy'],
      universalEnergy: parsed.data.universal_energy as DailyHistoryRow['universalEnergy'],
      personalEnergy: parsed.data.personal_energy as DailyHistoryRow['personalEnergy'],
      lifePathNumber: parsed.data.life_path_number as DailyHistoryRow['lifePathNumber'],
      reading,
      calculationVersion: row.calculation_version,
      contentVersion: row.content_version,
      calculatedAt: row.calculated_at,
    };
  } catch (error) {
    return {
      raw: row.result_json,
      error: error instanceof Error ? error : new Error(String(error)),
    };
  }
}

function isCorrupt(value: DailyHistoryRow | CorruptReading): value is CorruptReading {
  return 'raw' in value;
}

/** Immutable daily snapshots. One row per local date. */
export class DailyHistoryRepository {
  async getReadingForDate(
    date: string
  ): Promise<DailyHistoryRow | CorruptReading | null> {
    const db = await getDatabase();
    const row = await db.getFirstAsync<HistoryRow>(
      'SELECT * FROM daily_history WHERE local_date = ?',
      date
    );
    return row ? parseRow(row) : null;
  }

  /** Upsert on local_date. Caller supplies a snapshot from the numerology core. */
  async saveReading(reading: DailyHistoryInsert): Promise<void> {
    const db = await getDatabase();
    await insertReading(db, reading);
  }

  /** Inclusive range, newest first. Corrupt snapshots are skipped, not thrown. */
  async getReadingsInRange(start: string, end: string): Promise<DailyHistoryRow[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<HistoryRow>(
      'SELECT * FROM daily_history WHERE local_date BETWEEN ? AND ? ORDER BY local_date DESC',
      start,
      end
    );
    return rows.map(parseRow).filter((row): row is DailyHistoryRow => !isCorrupt(row));
  }

  /** All saved date keys, newest first, no limit. */
  async getAllDates(): Promise<string[]> {
    const db = await getDatabase();
    const rows = await db.getAllAsync<{ local_date: string }>(
      'SELECT local_date FROM daily_history ORDER BY local_date DESC'
    );
    return rows.map((row) => row.local_date);
  }

  async clearHistory(): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM daily_history');
  }

  async deleteReading(date: string): Promise<void> {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM daily_history WHERE local_date = ?', date);
  }
}

export { toDailyHistoryInsert };
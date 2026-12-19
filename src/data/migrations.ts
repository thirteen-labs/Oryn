import type { SQLiteDatabase } from 'expo-sqlite';

import initialMigration from './migrations/0001_initial.sql';

export interface Migration {
  version: number;
  name: string;
  sql: string;
}

/**
 * Forward-only migrations in ascending version order.
 * Add new numbered .sql files to src/data/migrations/ and register them here.
 */
export const MIGRATIONS: readonly Migration[] = [
  { version: 1, name: '0001_initial', sql: initialMigration },
];

/**
 * Applies pending migrations once. The runner bootstraps its own version table,
 * then applies each SQL file whose version has not been recorded yet.
 * Idempotent: a second run applies nothing.
 */
export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(
    'CREATE TABLE IF NOT EXISTS migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL);'
  );

  const rows = await db.getAllAsync<{ version: number }>(
    'SELECT version FROM migrations ORDER BY version ASC'
  );
  const applied = new Set(rows.map((row) => row.version));

  for (const migration of MIGRATIONS) {
    if (applied.has(migration.version)) continue;
    await db.execAsync(migration.sql);
    await db.runAsync(
      'INSERT INTO migrations (version, applied_at) VALUES (?, ?)',
      migration.version,
      new Date().toISOString()
    );
  }
}

/**
 * Development only. Drops all four tables so a fresh init reruns every migration.
 * Application code should use ProfileRepository.clearAll() instead, which deletes
 * rows and keeps the schema in place.
 */
export async function resetDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    DROP TABLE IF EXISTS daily_history;
    DROP TABLE IF EXISTS user_profile;
    DROP TABLE IF EXISTS app_settings;
    DROP TABLE IF EXISTS migrations;
  `);
}
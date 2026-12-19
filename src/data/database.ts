import * as SQLite from 'expo-sqlite';

import { runMigrations } from './migrations';

const DATABASE_NAME = 'oryn.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

/**
 * Opens the local database on first use and runs pending migrations.
 * The promise is cached so every caller shares one initialized connection.
 * Forward-only migrations, no destructive recreation on normal startup.
 */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await db.execAsync('PRAGMA journal_mode = WAL;');
      await runMigrations(db);
      return db;
    })();

    // On failure allow a later caller to retry initialization cleanly.
    databasePromise.catch(() => {
      databasePromise = null;
    });
  }
  return databasePromise;
}
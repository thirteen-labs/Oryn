-- ORYN initial schema. Forward-only, idempotent.

CREATE TABLE IF NOT EXISTS user_profile (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  birth_date TEXT NOT NULL,
  life_path_number INTEGER NOT NULL,
  reminder_enabled INTEGER NOT NULL DEFAULT 0,
  reminder_hour INTEGER NOT NULL DEFAULT 8,
  reminder_minute INTEGER NOT NULL DEFAULT 0,
  notification_privacy TEXT NOT NULL DEFAULT 'reading',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  local_date TEXT NOT NULL UNIQUE,
  day_energy INTEGER NOT NULL,
  universal_energy INTEGER NOT NULL,
  personal_energy INTEGER NOT NULL,
  life_path_number INTEGER NOT NULL,
  result_json TEXT NOT NULL,
  calculation_version INTEGER NOT NULL,
  content_version TEXT NOT NULL,
  calculated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS migrations (
  version INTEGER PRIMARY KEY,
  applied_at TEXT NOT NULL
);

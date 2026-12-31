import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * The steps that build the database, oldest first. A phone may be at any step, so a step that was
 * published is never edited: a change is always a new step at the end.
 */
const MIGRATIONS = [
  `
  CREATE TABLE tasks (
    id           TEXT PRIMARY KEY,
    title        TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 200),
    due_date     TEXT CHECK (due_date IS date(due_date)),
    created_at   TEXT NOT NULL,
    completed_at TEXT,
    deleted_at   TEXT
  ) STRICT;

  CREATE TABLE activity (
    id          INTEGER PRIMARY KEY,
    at          TEXT NOT NULL,
    action      TEXT NOT NULL,
    item_id     TEXT NOT NULL,
    before_json TEXT,
    undone_at   TEXT
  ) STRICT;

  CREATE INDEX activity_item ON activity (item_id);
  `,
];

/** Brings the database to the last step. Each step is saved whole, or not at all. */
export async function migrate(db: SQLiteDatabase) {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const done = row?.user_version ?? 0;
  if (done > MIGRATIONS.length) throw new Error('This database was made by a newer version');

  for (const [index, sql] of MIGRATIONS.entries()) {
    if (index < done) continue;
    await db.withTransactionAsync(async () => {
      await db.execAsync(sql);
      await db.execAsync(`PRAGMA user_version = ${index + 1}`);
    });
  }
}

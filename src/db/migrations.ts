import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * The steps that build the database, oldest first. A phone may be at any step, so a step that was
 * published is never edited: a change is always a new step at the end.
 */
export const MIGRATIONS = [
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
  // The hour of a task. The tasks kept for Undo get it too, or they could not be put back.
  `
  ALTER TABLE tasks ADD COLUMN due_time TEXT
    CHECK (due_time IS NULL OR (due_date IS NOT NULL AND due_time IS strftime('%H:%M', due_time)));

  UPDATE activity SET before_json = json_set(before_json, '$.dueTime', NULL)
    WHERE before_json IS NOT NULL;
  `,
  // Plans. A task can belong to one, and there to a part, which is only a name.
  `
  CREATE TABLE plans (
    id         TEXT PRIMARY KEY,
    title      TEXT NOT NULL CHECK (length(title) BETWEEN 1 AND 60),
    created_at TEXT NOT NULL,
    deleted_at TEXT
  ) STRICT;

  ALTER TABLE tasks ADD COLUMN plan_id TEXT REFERENCES plans (id);
  ALTER TABLE tasks ADD COLUMN part TEXT
    CHECK (part IS NULL OR (plan_id IS NOT NULL AND length(part) BETWEEN 1 AND 60));

  UPDATE activity SET before_json = json_set(before_json, '$.planId', NULL, '$.part', NULL)
    WHERE before_json IS NOT NULL;
  `,
  // Notes. The title is the first line of the text.
  `
  CREATE TABLE notes (
    id         TEXT PRIMARY KEY,
    text       TEXT NOT NULL CHECK (length(text) BETWEEN 1 AND 20000),
    pinned     INTEGER NOT NULL DEFAULT 0 CHECK (pinned IN (0, 1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT
  ) STRICT;
  `,
  // The chat. A conversation is all the messages of a day, in the order of their ids.
  `
  CREATE TABLE messages (
    id    INTEGER PRIMARY KEY,
    day   TEXT NOT NULL CHECK (day IS date(day)),
    at    TEXT NOT NULL,
    role  TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
    text  TEXT NOT NULL CHECK (length(text) > 0),
    ended TEXT CHECK (ended IN ('done', 'cut', 'stopped')),
    CHECK ((role = 'assistant') = (ended IS NOT NULL))
  ) STRICT;

  CREATE INDEX messages_day ON messages (day);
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

import type { SQLiteDatabase } from 'expo-sqlite';

import { KEPT_DAYS } from '../activity/activity';
import { addDays, dayOf, type Day } from '../tasks/day';
import type { Said } from './conversation';

const COLUMNS = 'id, day, role, text, ended';

export async function addMessage(
  db: SQLiteDatabase,
  { day, role, text, ended }: Omit<Said, 'id'>,
  now: Date,
): Promise<Said> {
  const added = await db.getFirstAsync<Said>(
    `INSERT INTO messages (day, at, role, text, ended) VALUES (?, ?, ?, ?, ?) RETURNING ${COLUMNS}`,
    day,
    now.toISOString(),
    role,
    text,
    ended,
  );
  if (!added) throw new Error('The message was not saved');
  return added;
}

/** The conversation of one day. */
export const listDay = (db: SQLiteDatabase, day: Day) =>
  db.getAllAsync<Said>(`SELECT ${COLUMNS} FROM messages WHERE day = ? ORDER BY id`, day);

/** The last day before this one when something was said. */
export async function dayBefore(db: SQLiteDatabase, day: Day): Promise<Day | null> {
  const row = await db.getFirstAsync<{ day: Day | null }>(
    'SELECT max(day) AS day FROM messages WHERE day < ?',
    day,
  );
  return row?.day ?? null;
}

/** Erases the old conversations for good. */
export async function eraseOldDays(db: SQLiteDatabase, now: Date) {
  await db.runAsync('DELETE FROM messages WHERE day < ?', addDays(dayOf(now), -KEPT_DAYS));
}

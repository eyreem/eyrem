import type { SQLiteBindValue, SQLiteDatabase } from 'expo-sqlite';

import type { Note } from '../notes/note';
import { saveNote } from '../notes/noteTable';
import type { Plan } from '../tasks/plans/plan';
import { savePlan } from '../tasks/plans/planStore';
import type { Task } from '../tasks/task';
import { saveTask } from '../tasks/taskStore';
import { CAN_UNDO, IS_LAST, type Action, type Change } from './activity';

/** Each kind of thing in the log: where it lives, and how it is put back as it was. */
const KINDS = {
  task: {
    table: 'tasks',
    putBack: (db: SQLiteDatabase, before: string) => saveTask(db, JSON.parse(before) as Task),
  },
  plan: {
    table: 'plans',
    putBack: (db: SQLiteDatabase, before: string) => savePlan(db, JSON.parse(before) as Plan),
  },
  note: {
    table: 'notes',
    putBack: (db: SQLiteDatabase, before: string) => saveNote(db, JSON.parse(before) as Note),
  },
};

/** A change that was taken back, and the item as it was just before that, to put it there again. */
export type Undone = { change: Change; row: Record<string, SQLiteBindValue> };

const tableOf = (action: Action) => KINDS[action.split('.')[0] as keyof typeof KINDS];

/**
 * Puts something back as it was. Null when it changed again since, or was already undone.
 * Runs inside `inTransaction`, like all that changes the database.
 */
export async function undoChange(
  db: SQLiteDatabase,
  changeId: number,
  now: Date,
): Promise<Undone | null> {
  const line = await db.getFirstAsync<Change & { before: string | null }>(
    `SELECT id, action, item_id AS itemId, before_json AS before FROM activity AS line
     WHERE id = ? AND ${CAN_UNDO}`,
    changeId,
  );
  if (!line) return null;

  const { before, ...change } = line;
  const { table, putBack } = tableOf(change.action);
  const row = await db.getFirstAsync<Undone['row']>(
    `SELECT * FROM ${table} WHERE id = ?`,
    change.itemId,
  );
  if (!row) return null;

  const moment = now.toISOString();
  if (before) await putBack(db, before);
  // It was just added: nothing was there before.
  else await db.runAsync(`UPDATE ${table} SET deleted_at = ? WHERE id = ?`, moment, change.itemId);

  await db.runAsync('UPDATE activity SET undone_at = ? WHERE id = ?', moment, changeId);
  return { change, row };
}

/** Takes back an Undo. Null when the item changed since. */
export async function redoChange(
  db: SQLiteDatabase,
  { change, row }: Undone,
): Promise<Change | null> {
  const line = await db.getFirstAsync(
    `SELECT id FROM activity AS line WHERE id = ? AND undone_at IS NOT NULL AND ${IS_LAST}`,
    change.id,
  );
  if (!line) return null;

  const columns = Object.keys(row).map((name) => `${name} = ?`);
  await db.runAsync(
    `UPDATE ${tableOf(change.action).table} SET ${columns.join(', ')} WHERE id = ?`,
    ...Object.values(row),
    change.itemId,
  );
  await db.runAsync('UPDATE activity SET undone_at = NULL WHERE id = ?', change.id);
  return change;
}

import type { SQLiteDatabase } from 'expo-sqlite';

import type { Note } from '../notes/note';
import { saveNote } from '../notes/noteTable';
import type { Plan } from '../tasks/plans/plan';
import { savePlan } from '../tasks/plans/planStore';
import type { Task } from '../tasks/task';
import { saveTask } from '../tasks/taskStore';
import type { Action } from './activity';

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

/**
 * Puts something back as it was. False when it changed again since, or was already undone.
 * Runs inside `inTransaction`, like all that changes the database.
 */
export async function undoChange(
  db: SQLiteDatabase,
  changeId: number,
  now: Date,
): Promise<boolean> {
  const line = await db.getFirstAsync<{ action: Action; itemId: string; before: string | null }>(
    `SELECT action, item_id AS itemId, before_json AS before FROM activity AS line
     WHERE id = ? AND undone_at IS NULL AND NOT EXISTS (
       SELECT 1 FROM activity WHERE item_id = line.item_id AND id > line.id AND undone_at IS NULL
     )`,
    changeId,
  );
  if (!line) return false;

  const moment = now.toISOString();
  const { table, putBack } = KINDS[line.action.split('.')[0] as keyof typeof KINDS];
  if (line.before) await putBack(db, line.before);
  // It was just added: nothing was there before.
  else await db.runAsync(`UPDATE ${table} SET deleted_at = ? WHERE id = ?`, moment, line.itemId);

  await db.runAsync('UPDATE activity SET undone_at = ? WHERE id = ?', moment, changeId);
  return true;
}

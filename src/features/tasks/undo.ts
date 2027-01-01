import type { SQLiteDatabase } from 'expo-sqlite';

import type { Action } from './activity';
import type { Plan } from './plans/plan';
import { savePlan } from './plans/planStore';
import type { Task } from './task';
import { saveTask } from './taskStore';

/**
 * Puts a task or a plan back as it was. False when it changed again since, or was already undone.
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
  const isPlan = line.action.startsWith('plan.');
  if (!line.before) {
    const table = isPlan ? 'plans' : 'tasks';
    await db.runAsync(`UPDATE ${table} SET deleted_at = ? WHERE id = ?`, moment, line.itemId);
  } else if (isPlan) await savePlan(db, JSON.parse(line.before) as Plan);
  else await saveTask(db, JSON.parse(line.before) as Task);

  await db.runAsync('UPDATE activity SET undone_at = ? WHERE id = ?', moment, changeId);
  return true;
}

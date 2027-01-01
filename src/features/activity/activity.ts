import type { SQLiteDatabase } from 'expo-sqlite';

/** What can happen, as the log writes it: to what, then what. */
export type Action =
  | 'task.added'
  | 'task.changed'
  | 'task.done'
  | 'task.reopened'
  | 'task.removed'
  | 'plan.added'
  | 'plan.renamed'
  | 'plan.removed'
  | 'note.added'
  | 'note.changed'
  | 'note.pinned'
  | 'note.unpinned'
  | 'note.removed';

/** A line of the activity log. Its id is what Undo needs. */
export type Change = { id: number; action: Action; itemId: string };

/** What was removed can be found again during this time. Then it is erased for good. */
const KEPT_DAYS = 30;

/** What was removed before this moment must be erased. */
export function erasedBefore(now: Date): string {
  const limit = new Date(now);
  limit.setUTCDate(limit.getUTCDate() - KEPT_DAYS);
  return limit.toISOString();
}

/** Erases what was removed long ago, and its lines in the log, which also hold its words. */
export async function eraseOld(db: SQLiteDatabase, table: 'tasks' | 'plans' | 'notes', now: Date) {
  const moment = erasedBefore(now);
  await db.runAsync(
    `DELETE FROM activity WHERE item_id IN (SELECT id FROM ${table} WHERE deleted_at < ?)`,
    moment,
  );
  await db.runAsync(`DELETE FROM ${table} WHERE deleted_at < ?`, moment);
}

/** Writes a change in the log, with the item as it was, or null when it is new. */
export async function log(
  db: SQLiteDatabase,
  action: Action,
  itemId: string,
  before: object | null,
  now: Date,
): Promise<Change> {
  const { lastInsertRowId } = await db.runAsync(
    'INSERT INTO activity (at, action, item_id, before_json) VALUES (?, ?, ?, ?)',
    now.toISOString(),
    action,
    itemId,
    before && JSON.stringify(before),
  );
  return { id: lastInsertRowId, action, itemId };
}

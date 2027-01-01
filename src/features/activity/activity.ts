import type { SQLiteDatabase } from 'expo-sqlite';

/** What can happen, as the log writes it (to what, then what), and as the person reads it. */
export const WORDS = {
  'task.added': 'Task added',
  'task.changed': 'Task changed',
  'task.done': 'Task done',
  'task.reopened': 'Task open again',
  'task.removed': 'Task removed',
  'plan.added': 'Plan added',
  'plan.renamed': 'Plan renamed',
  'plan.removed': 'Plan removed. Its tasks stay.',
  'note.added': 'Note added',
  'note.changed': 'Note changed',
  'note.pinned': 'Note hung up',
  'note.unpinned': 'Note taken down',
  'note.removed': 'Note removed',
} as const;

export type Action = keyof typeof WORDS;

/** A change, as the log knows it. Its id is what Undo needs. */
export type Change = { id: number; action: Action; itemId: string };

// Conditions on a `line` of the log, in SQL.
/** Nothing else happened to its item since, except what was undone. */
export const IS_LAST = `NOT EXISTS (
  SELECT 1 FROM activity WHERE item_id = line.item_id AND id > line.id AND undone_at IS NULL
)`;
/** Each item is undone from its last change to its first one. */
export const CAN_UNDO = `line.undone_at IS NULL AND ${IS_LAST}`;

/**
 * How long a change can be found again. Then it is erased for good: the log holds old words, and the
 * person believes they are gone.
 */
export const KEPT_DAYS = 30;

/** What was changed or removed before this moment must be erased. */
export function erasedBefore(now: Date): string {
  const limit = new Date(now);
  limit.setUTCDate(limit.getUTCDate() - KEPT_DAYS);
  return limit.toISOString();
}

/** Erases what was removed long ago, and the old lines of the log. */
export async function eraseOld(db: SQLiteDatabase, table: 'tasks' | 'plans' | 'notes', now: Date) {
  const moment = erasedBefore(now);
  // The clock of a phone can jump, so a line never outlives its item, whatever its own date says.
  await db.runAsync(
    `DELETE FROM activity
     WHERE at < ? OR item_id IN (SELECT id FROM ${table} WHERE deleted_at < ?)`,
    moment,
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

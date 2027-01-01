import type { SQLiteDatabase } from 'expo-sqlite';

import { cleanTitle, type Task, type TaskDraft } from './task';

export type Action = 'added' | 'changed' | 'done' | 'reopened' | 'removed';

/** A line of the activity log. Its id is what Undo needs. */
export type Change = { id: number; action: Action };

/** Removed tasks can be found again during this time. Then they are erased for good. */
const KEPT_DAYS = 30;

const COLUMNS = `id, title, due_date AS dueDate, due_time AS dueTime, created_at AS createdAt,
  completed_at AS completedAt, deleted_at AS deletedAt`;

// Every function here runs inside `inTransaction`, so a task and its log line are saved together.

export function listTasks(db: SQLiteDatabase): Promise<Task[]> {
  return db.getAllAsync<Task>(`SELECT ${COLUMNS} FROM tasks WHERE deleted_at IS NULL`);
}

/** Null when the title cannot be used. */
export async function addTask(
  db: SQLiteDatabase,
  draft: TaskDraft,
  now: Date,
): Promise<Change | null> {
  const title = cleanTitle(draft.title);
  if (!title) return null;

  // 128 random bits: unique everywhere, so two phones could share their tasks one day.
  const task = await db.getFirstAsync<{ id: string }>(
    `INSERT INTO tasks (id, title, due_date, due_time, created_at)
     VALUES (lower(hex(randomblob(16))), ?, ?, ?, ?) RETURNING id`,
    title,
    draft.dueDate,
    draft.dueTime,
    now.toISOString(),
  );
  if (!task) throw new Error('The new task was not saved');
  return log(db, 'added', task.id, null, now);
}

export function editTask(db: SQLiteDatabase, id: string, draft: TaskDraft, now: Date) {
  const title = cleanTitle(draft.title);
  const { dueDate, dueTime } = draft;

  return change(db, 'changed', id, now, (task) => {
    const same = title === task.title && dueDate === task.dueDate && dueTime === task.dueTime;
    return !title || same ? null : { ...task, title, dueDate, dueTime };
  });
}

export function finishTask(db: SQLiteDatabase, id: string, now: Date) {
  return change(db, 'done', id, now, (task) =>
    task.completedAt ? null : { ...task, completedAt: now.toISOString() },
  );
}

export function reopenTask(db: SQLiteDatabase, id: string, now: Date) {
  return change(db, 'reopened', id, now, (task) =>
    task.completedAt ? { ...task, completedAt: null } : null,
  );
}

export function removeTask(db: SQLiteDatabase, id: string, now: Date) {
  return change(db, 'removed', id, now, (task) => ({ ...task, deletedAt: now.toISOString() }));
}

/** Puts the task back as it was. False when it changed again since, or was already undone. */
export async function undoChange(
  db: SQLiteDatabase,
  changeId: number,
  now: Date,
): Promise<boolean> {
  const line = await db.getFirstAsync<{ itemId: string; before: string | null }>(
    `SELECT item_id AS itemId, before_json AS before FROM activity AS line
     WHERE id = ? AND undone_at IS NULL AND NOT EXISTS (
       SELECT 1 FROM activity WHERE item_id = line.item_id AND id > line.id AND undone_at IS NULL
     )`,
    changeId,
  );
  if (!line) return false;

  const moment = now.toISOString();
  if (line.before) await save(db, JSON.parse(line.before) as Task);
  else await db.runAsync('UPDATE tasks SET deleted_at = ? WHERE id = ?', moment, line.itemId);
  await db.runAsync('UPDATE activity SET undone_at = ? WHERE id = ?', moment, changeId);
  return true;
}

/** Erases what was removed long ago, and its log, which also holds the words of the task. */
export async function eraseOldTasks(db: SQLiteDatabase, now: Date) {
  const limit = new Date(now);
  limit.setUTCDate(limit.getUTCDate() - KEPT_DAYS);
  const moment = limit.toISOString();

  await db.runAsync(
    'DELETE FROM activity WHERE item_id IN (SELECT id FROM tasks WHERE deleted_at < ?)',
    moment,
  );
  await db.runAsync('DELETE FROM tasks WHERE deleted_at < ?', moment);
}

/** Reads the task again before changing it. Null when it is gone or when nothing would change. */
async function change(
  db: SQLiteDatabase,
  action: Action,
  id: string,
  now: Date,
  next: (task: Task) => Task | null,
): Promise<Change | null> {
  const before = await db.getFirstAsync<Task>(
    `SELECT ${COLUMNS} FROM tasks WHERE id = ? AND deleted_at IS NULL`,
    id,
  );
  const after = before && next(before);
  if (!after) return null;

  await save(db, after);
  return log(db, action, id, before, now);
}

async function save(db: SQLiteDatabase, task: Task) {
  await db.runAsync(
    `UPDATE tasks SET title = ?, due_date = ?, due_time = ?, completed_at = ?, deleted_at = ?
     WHERE id = ?`,
    task.title,
    task.dueDate,
    task.dueTime,
    task.completedAt,
    task.deletedAt,
    task.id,
  );
}

async function log(
  db: SQLiteDatabase,
  action: Action,
  itemId: string,
  before: Task | null,
  now: Date,
): Promise<Change> {
  const { lastInsertRowId } = await db.runAsync(
    'INSERT INTO activity (at, action, item_id, before_json) VALUES (?, ?, ?, ?)',
    now.toISOString(),
    `task.${action}`,
    itemId,
    before && JSON.stringify(before),
  );
  return { id: lastInsertRowId, action };
}

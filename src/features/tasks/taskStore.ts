import type { SQLiteDatabase } from 'expo-sqlite';

import { erasedBefore, log, type Action, type Change } from './activity';
import { NAME_MAX } from './plans/plan';
import { cleanTitle, type Task, type TaskDraft } from './task';

const COLUMNS = `id, title, due_date AS dueDate, due_time AS dueTime, created_at AS createdAt,
  completed_at AS completedAt, deleted_at AS deletedAt`;

// Every function here runs inside `inTransaction`, so a task and its log line are saved together.

/** The tasks that were not removed. One whose plan was removed is a task without a plan. */
export function listTasks(db: SQLiteDatabase): Promise<Task[]> {
  return db.getAllAsync<Task>(
    `WITH kept AS (SELECT id FROM plans WHERE deleted_at IS NULL)
     SELECT ${COLUMNS}, iif(plan_id IN kept, plan_id, NULL) AS planId,
       iif(plan_id IN kept, part, NULL) AS part
     FROM tasks WHERE deleted_at IS NULL`,
  );
}

/** Null when the title cannot be used. */
export async function addTask(
  db: SQLiteDatabase,
  draft: TaskDraft,
  now: Date,
): Promise<Change | null> {
  const words = clean(draft);
  if (!words) return null;

  // 128 random bits: unique everywhere, so two phones could share their tasks one day.
  const task = await db.getFirstAsync<{ id: string }>(
    `INSERT INTO tasks (id, title, due_date, due_time, plan_id, part, created_at)
     VALUES (lower(hex(randomblob(16))), ?, ?, ?, ?, ?, ?) RETURNING id`,
    words.title,
    words.dueDate,
    words.dueTime,
    words.planId,
    words.part,
    now.toISOString(),
  );
  if (!task) throw new Error('The new task was not saved');
  return log(db, 'task.added', task.id, null, now);
}

export function editTask(db: SQLiteDatabase, id: string, draft: TaskDraft, now: Date) {
  const words = clean(draft);

  return change(db, 'task.changed', id, now, (task) => {
    if (!words) return null;
    const keys = Object.keys(words) as (keyof TaskDraft)[];
    return keys.every((key) => words[key] === task[key]) ? null : { ...task, ...words };
  });
}

export function finishTask(db: SQLiteDatabase, id: string, now: Date) {
  return change(db, 'task.done', id, now, (task) =>
    task.completedAt ? null : { ...task, completedAt: now.toISOString() },
  );
}

export function reopenTask(db: SQLiteDatabase, id: string, now: Date) {
  return change(db, 'task.reopened', id, now, (task) =>
    task.completedAt ? { ...task, completedAt: null } : null,
  );
}

export function removeTask(db: SQLiteDatabase, id: string, now: Date) {
  return change(db, 'task.removed', id, now, (task) => ({
    ...task,
    deletedAt: now.toISOString(),
  }));
}

/** Erases what was removed long ago, and its log, which also holds the words of the task. */
export async function eraseOldTasks(db: SQLiteDatabase, now: Date) {
  const moment = erasedBefore(now);
  await db.runAsync(
    'DELETE FROM activity WHERE item_id IN (SELECT id FROM tasks WHERE deleted_at < ?)',
    moment,
  );
  await db.runAsync('DELETE FROM tasks WHERE deleted_at < ?', moment);
}

/** Writes a task over the one that has its id. */
export async function saveTask(db: SQLiteDatabase, task: Task) {
  await db.runAsync(
    `UPDATE tasks SET title = ?, due_date = ?, due_time = ?, plan_id = ?, part = ?,
       completed_at = ?, deleted_at = ?
     WHERE id = ?`,
    task.title,
    task.dueDate,
    task.dueTime,
    task.planId,
    task.part,
    task.completedAt,
    task.deletedAt,
    task.id,
  );
}

/** What the person wrote, as it is saved. Null when the title cannot be used. */
function clean({ title, dueDate, dueTime, planId, part }: TaskDraft): TaskDraft | null {
  const words = cleanTitle(title);
  if (!words) return null;
  return {
    title: words,
    dueDate,
    dueTime,
    planId,
    part: planId && part && cleanTitle(part, NAME_MAX),
  };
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
    `SELECT ${COLUMNS}, plan_id AS planId, part FROM tasks WHERE id = ? AND deleted_at IS NULL`,
    id,
  );
  const after = before && next(before);
  if (!after) return null;

  await saveTask(db, after);
  return log(db, action, id, before, now);
}

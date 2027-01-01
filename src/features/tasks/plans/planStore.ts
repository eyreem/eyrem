import type { SQLiteDatabase } from 'expo-sqlite';

import { erasedBefore, log, type Change } from '../activity';
import { cleanTitle } from '../task';
import { NAME_MAX, type Plan } from './plan';

const COLUMNS = 'id, title, created_at AS createdAt, deleted_at AS deletedAt';

// Every function here runs inside `inTransaction`, so a plan and its log line are saved together.

export function listPlans(db: SQLiteDatabase): Promise<Plan[]> {
  return db.getAllAsync<Plan>(`SELECT ${COLUMNS} FROM plans WHERE deleted_at IS NULL`);
}

/** Null when the name cannot be used. */
export async function addPlan(db: SQLiteDatabase, name: string, now: Date): Promise<Change | null> {
  const title = cleanTitle(name, NAME_MAX);
  if (!title) return null;

  const plan = await db.getFirstAsync<{ id: string }>(
    `INSERT INTO plans (id, title, created_at)
     VALUES (lower(hex(randomblob(16))), ?, ?) RETURNING id`,
    title,
    now.toISOString(),
  );
  if (!plan) throw new Error('The new plan was not saved');
  return log(db, 'plan.added', plan.id, null, now);
}

/** Null when the plan is gone, or when its name would stay the same. */
export async function renamePlan(
  db: SQLiteDatabase,
  id: string,
  name: string,
  now: Date,
): Promise<Change | null> {
  const title = cleanTitle(name, NAME_MAX);
  const plan = await readPlan(db, id);
  if (!plan || !title || title === plan.title) return null;

  await savePlan(db, { ...plan, title });
  return log(db, 'plan.renamed', id, plan, now);
}

/** Its tasks stay, and still know their plan: if it comes back, they are in it again. */
export async function removePlan(
  db: SQLiteDatabase,
  id: string,
  now: Date,
): Promise<Change | null> {
  const plan = await readPlan(db, id);
  if (!plan) return null;

  await savePlan(db, { ...plan, deletedAt: now.toISOString() });
  return log(db, 'plan.removed', id, plan, now);
}

/** Erases the plans removed long ago, and the words they left in their tasks and in the log. */
export async function eraseOldPlans(db: SQLiteDatabase, now: Date) {
  const old = 'SELECT id FROM plans WHERE deleted_at < ?';
  const moment = erasedBefore(now);

  await db.runAsync(
    `UPDATE tasks SET plan_id = NULL, part = NULL WHERE plan_id IN (${old})`,
    moment,
  );
  await db.runAsync(
    `UPDATE activity SET before_json = json_set(before_json, '$.planId', NULL, '$.part', NULL)
     WHERE json_extract(before_json, '$.planId') IN (${old})`,
    moment,
  );
  await db.runAsync(`DELETE FROM activity WHERE item_id IN (${old})`, moment);
  await db.runAsync('DELETE FROM plans WHERE deleted_at < ?', moment);
}

/** Writes a plan over the one that has its id. */
export async function savePlan(db: SQLiteDatabase, { id, title, deletedAt }: Plan) {
  await db.runAsync(
    'UPDATE plans SET title = ?, deleted_at = ? WHERE id = ?',
    title,
    deletedAt,
    id,
  );
}

function readPlan(db: SQLiteDatabase, id: string): Promise<Plan | null> {
  return db.getFirstAsync<Plan>(
    `SELECT ${COLUMNS} FROM plans WHERE id = ? AND deleted_at IS NULL`,
    id,
  );
}

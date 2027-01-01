import type { SQLiteDatabase } from 'expo-sqlite';

import { MIGRATIONS, migrate } from '@/db/migrations';
import {
  addPlan,
  eraseOldPlans,
  listPlans,
  removePlan,
  renamePlan,
} from '@/features/tasks/plans/planStore';
import type { TaskDraft } from '@/features/tasks/task';
import { addTask, editTask, finishTask, listTasks } from '@/features/tasks/taskStore';
import { undoChange } from '@/features/activity/undo';

import { openTestDatabase } from '../testDatabase';

const NOW = new Date('2027-01-01T10:00:00.000Z');
const daysLater = (count: number) => new Date(NOW.getTime() + count * 24 * 60 * 60 * 1000);

let db: SQLiteDatabase;

beforeEach(async () => {
  db = openTestDatabase();
  await db.execAsync('PRAGMA foreign_keys = ON');
  await migrate(db);
});

async function plan(title: string) {
  const change = await addPlan(db, title, NOW);
  if (!change) throw new Error('The plan was not added');
  return change;
}

async function write(title: string, over: Partial<TaskDraft> = {}) {
  const draft = { title, dueDate: null, dueTime: null, planId: null, part: null, ...over };
  const change = await addTask(db, draft, NOW);
  if (!change) throw new Error('The task was not added');
  return change;
}

const everything = async () => JSON.stringify(await db.getAllAsync('SELECT * FROM activity'));

it('brings plans to a phone that already has tasks', async () => {
  const old = openTestDatabase();
  await old.execAsync(`${MIGRATIONS[0]}; ${MIGRATIONS[1]}; PRAGMA user_version = 2`);
  await old.execAsync(`INSERT INTO tasks (id, title, created_at) VALUES ('x', 'Call Sara', 'now')`);

  await migrate(old);
  expect(await listTasks(old)).toMatchObject([{ title: 'Call Sara', planId: null, part: null }]);
  expect(await listPlans(old)).toEqual([]);
});

describe('a plan', () => {
  it('is saved with a clean name, or not at all', async () => {
    await plan('  Interview \n prep ');
    expect(await listPlans(db)).toMatchObject([{ title: 'Interview prep', deletedAt: null }]);

    expect(await addPlan(db, '  ', NOW)).toBeNull();
    expect(await addPlan(db, 'a'.repeat(61), NOW)).toBeNull();
    expect(await listPlans(db)).toHaveLength(1);
  });

  it('gets another name, and its first one back', async () => {
    const { itemId } = await plan('Interview');
    expect(await renamePlan(db, itemId, ' Interview ', NOW)).toBeNull();

    const change = await renamePlan(db, itemId, 'Interview prep', NOW);
    expect(await listPlans(db)).toMatchObject([{ title: 'Interview prep' }]);
    expect(await undoChange(db, change?.id ?? -1, NOW)).not.toBeNull();
    expect(await listPlans(db)).toMatchObject([{ title: 'Interview' }]);
  });

  it('can be taken back when it was just added', async () => {
    const { id } = await plan('Interview');
    await undoChange(db, id, NOW);
    expect(await listPlans(db)).toEqual([]);
  });
});

describe('a task of a plan', () => {
  it('keeps its plan and its part', async () => {
    const { itemId: planId } = await plan('Interview');
    const { itemId } = await write('Node', { planId, part: ' Back  end ' });
    await finishTask(db, itemId, NOW);
    expect(await listTasks(db)).toMatchObject([{ title: 'Node', planId, part: 'Back end' }]);
  });

  it('moves to another part, and back', async () => {
    const { itemId: planId } = await plan('Interview');
    const { itemId } = await write('Node', { planId, part: 'Web' });
    const before = await listTasks(db);
    const [task] = before;
    if (!task) throw new Error('The task is missing');

    const change = await editTask(db, itemId, { ...task, part: 'Backend' }, NOW);
    expect(await listTasks(db)).toMatchObject([{ part: 'Backend' }]);
    await undoChange(db, change?.id ?? -1, NOW);
    expect(await listTasks(db)).toEqual(before);
  });

  it('has no part without a plan', async () => {
    await write('Node', { part: 'Backend' });
    expect(await listTasks(db)).toMatchObject([{ planId: null, part: null }]);

    const insert = `INSERT INTO tasks (id, title, part, created_at) VALUES ('x', 'x', 'y', 'now')`;
    await expect(db.execAsync(insert)).rejects.toThrow('CHECK');
  });
});

describe('a removed plan', () => {
  it('leaves its tasks, done or not, and takes them again when it comes back', async () => {
    const { itemId: planId } = await plan('Interview');
    await write('Node', { planId, part: 'Backend' });
    const { itemId } = await write('DNS', { planId, dueDate: '2027-01-04' });
    await finishTask(db, itemId, NOW);
    const before = await listTasks(db);

    const change = await removePlan(db, planId, NOW);
    expect(await listPlans(db)).toEqual([]);
    expect(await listTasks(db)).toEqual(
      before.map((task) => ({ ...task, planId: null, part: null })),
    );
    expect(await removePlan(db, planId, NOW)).toBeNull();

    await undoChange(db, change?.id ?? -1, NOW);
    expect(await listPlans(db)).toHaveLength(1);
    expect(await listTasks(db)).toEqual(before);
  });

  it('is erased with all its words after 30 days, never its tasks', async () => {
    const { itemId: planId } = await plan('Secret plan');
    await plan('Other');
    const { itemId } = await write('Node', { planId, part: 'Secret part' });
    await removePlan(db, planId, NOW);
    // A newer change of the task, which still remembers the plan.
    const done = await finishTask(db, itemId, daysLater(20));

    await eraseOldPlans(db, daysLater(30));
    expect(await everything()).toContain('Secret plan');

    await eraseOldPlans(db, daysLater(31));
    expect(await everything()).not.toContain('Secret');
    expect(await db.getAllAsync('SELECT title, plan_id, part FROM tasks')).toEqual([
      { title: 'Node', plan_id: null, part: null },
    ]);
    expect(await listPlans(db)).toMatchObject([{ title: 'Other' }]);

    // The change of the task can still be taken back, without its plan.
    expect(await undoChange(db, done?.id ?? -1, NOW)).not.toBeNull();
    expect(await listTasks(db)).toMatchObject([{ title: 'Node', completedAt: null }]);
  });
});

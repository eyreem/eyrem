import type { SQLiteDatabase } from 'expo-sqlite';

import { MIGRATIONS, migrate } from '@/db/migrations';
import { eraseOld } from '@/features/activity/activity';
import {
  addTask,
  editTask,
  finishTask,
  listTasks,
  removeTask,
  reopenTask,
} from '@/features/tasks/taskStore';
import { redoChange, undoChange } from '@/features/activity/undo';

import { openTestDatabase } from '../testDatabase';

const NOW = new Date('2026-12-31T10:00:00.000Z');
const daysLater = (count: number) => new Date(NOW.getTime() + count * 24 * 60 * 60 * 1000);

let db: SQLiteDatabase;

beforeEach(async () => {
  db = openTestDatabase();
  await migrate(db);
});

const draft = (title: string, dueDate: string | null = null, dueTime: string | null = null) => ({
  title,
  dueDate,
  dueTime,
  planId: null,
  part: null,
});

async function add(...words: Parameters<typeof draft>) {
  const [title] = words;
  const change = await addTask(db, draft(...words), NOW);
  const task = (await listTasks(db)).find((one) => one.title === title);
  if (!change || !task) throw new Error('The task was not added');
  return { change, id: task.id };
}

const count = async (table: string) =>
  (await db.getFirstAsync<{ n: number }>(`SELECT count(*) AS n FROM ${table}`))?.n;

describe('the database', () => {
  it('can be brought to the last step twice without harm', async () => {
    await add('Call Omar');
    await migrate(db);
    expect(await listTasks(db)).toHaveLength(1);
  });

  it('keeps the tasks of the first version, and their Undo', async () => {
    const old = openTestDatabase();
    await old.execAsync(`${MIGRATIONS[0]}; PRAGMA user_version = 1`);
    await old.execAsync(`
      INSERT INTO tasks (id, title, due_date, created_at) VALUES ('x', 'Call Sara', NULL, 'now');
      INSERT INTO activity (at, action, item_id, before_json) VALUES ('now', 'task.changed', 'x',
        '{"id":"x","title":"Call Omar","dueDate":"2027-01-04","createdAt":"now","completedAt":null,"deletedAt":null}')
    `);

    await migrate(old);
    expect(await listTasks(old)).toMatchObject([
      { title: 'Call Sara', dueTime: null, planId: null, part: null },
    ]);
    expect(await undoChange(old, 1, NOW)).not.toBeNull();
    expect(await listTasks(old)).toMatchObject([
      { title: 'Call Omar', dueDate: '2027-01-04', dueTime: null, planId: null, part: null },
    ]);
  });

  it('refuses to open when a newer version of the app made it', async () => {
    await db.execAsync('PRAGMA user_version = 99');
    await expect(migrate(db)).rejects.toThrow('newer version');
  });

  it.each([
    ['an empty title', "'x', '', NULL"],
    ['a title of 201 characters', `'x', '${'a'.repeat(201)}', NULL`],
    ['a day that does not exist', "'x', 'Call', '2027-02-30'"],
    ['a date written another way', "'x', 'Call', '4 Jan'"],
    ['an hour without a day', "'x', 'Call', NULL, '10:00'"],
    ['an hour that does not exist', "'x', 'Call', '2027-01-04', '25:00'"],
    ['an hour written another way', "'x', 'Call', '2027-01-04', '9:00'"],
  ])('refuses %s, even if the app forgets to check', async (_, values) => {
    const columns = ['id', 'title', 'due_date', 'due_time'].slice(0, values.split(', ').length);
    const insert = `INSERT INTO tasks (created_at, ${columns}) VALUES ('now', ${values})`;
    await expect(db.execAsync(insert)).rejects.toThrow('CHECK');
  });
});

describe('a task', () => {
  it('is saved as written', async () => {
    await add("Buy l'khobz; DROP TABLE tasks --", '2027-01-04', '09:05');

    expect(await listTasks(db)).toEqual([
      expect.objectContaining({
        title: "Buy l'khobz; DROP TABLE tasks --",
        dueDate: '2027-01-04',
        dueTime: '09:05',
        createdAt: NOW.toISOString(),
        completedAt: null,
      }),
    ]);
  });

  it('is not added without a title', async () => {
    expect(await addTask(db, draft('  '), NOW)).toBeNull();
    expect(await count('activity')).toBe(0);
  });

  it('is finished once, even when asked twice', async () => {
    const { id } = await add('Call Omar');

    expect(await finishTask(db, id, NOW)).toMatchObject({ action: 'task.done' });
    expect(await finishTask(db, id, daysLater(1))).toBeNull();
    expect((await listTasks(db))[0]?.completedAt).toBe(NOW.toISOString());
  });

  it('can be opened again, and only when it is done', async () => {
    const { id } = await add('Call Omar');

    expect(await reopenTask(db, id, NOW)).toBeNull();
    await finishTask(db, id, NOW);
    expect(await reopenTask(db, id, NOW)).toMatchObject({ action: 'task.reopened' });
    expect((await listTasks(db))[0]?.completedAt).toBeNull();
  });

  it('is not logged when the edit changes nothing', async () => {
    const { id } = await add('Call Omar');

    expect(await editTask(db, id, draft(' Call  Omar '), NOW)).toBeNull();
    expect(await editTask(db, id, draft(''), NOW)).toBeNull();
    expect(await count('activity')).toBe(1);
  });

  it('can change its hour only', async () => {
    const { id } = await add('Call Omar', '2027-01-04', '09:05');

    const later = draft('Call Omar', '2027-01-04', '10:00');
    expect(await editTask(db, id, later, NOW)).toMatchObject({ action: 'task.changed' });
    expect((await listTasks(db))[0]?.dueTime).toBe('10:00');
  });

  it('cannot change once it is removed', async () => {
    const { id } = await add('Call Omar');
    await removeTask(db, id, NOW);

    expect(await listTasks(db)).toEqual([]);
    expect(await finishTask(db, id, NOW)).toBeNull();
    expect(await removeTask(db, id, NOW)).toBeNull();
  });
});

describe('undo', () => {
  it('takes back a new task', async () => {
    const { change } = await add('Call Omar');

    expect(await undoChange(db, change.id, NOW)).not.toBeNull();
    expect(await listTasks(db)).toEqual([]);
  });

  it.each([
    ['an edit', (id: string) => editTask(db, id, draft('Call Sara'), NOW)],
    ['a finished task', (id: string) => finishTask(db, id, NOW)],
    ['a removed task', (id: string) => removeTask(db, id, NOW)],
  ])('takes back %s, exactly as it was', async (_, act) => {
    const { id } = await add('Call Omar', '2027-01-04', '09:05');
    const before = await listTasks(db);

    const change = await act(id);
    expect(await listTasks(db)).not.toEqual(before);

    expect(await undoChange(db, change?.id ?? -1, NOW)).not.toBeNull();
    expect(await listTasks(db)).toEqual(before);
  });

  it.each([
    ['a new task', null],
    ['an edit', (id: string) => editTask(db, id, draft('Call Sara', '2027-01-05'), NOW)],
    ['a removed task', (id: string) => removeTask(db, id, NOW)],
  ])('can itself be taken back: %s', async (_, act) => {
    const { id, change: added } = await add('Call Omar', '2027-01-04', '09:05');
    const change = act ? await act(id) : added;
    const after = await listTasks(db);
    const undone = await undoChange(db, change?.id ?? -1, NOW);
    if (!undone) throw new Error('Nothing was undone');

    expect(await redoChange(db, undone)).toEqual(change);
    expect(await listTasks(db)).toEqual(after);
    // As if nothing had happened: Undo works again, and Redo only after it.
    expect(await redoChange(db, undone)).toBeNull();
    expect(await undoChange(db, change?.id ?? -1, NOW)).not.toBeNull();
  });

  it('cannot be taken back over a newer change', async () => {
    const { id } = await add('Call Omar');
    const edit = await editTask(db, id, draft('Call Sara'), NOW);
    const undone = await undoChange(db, edit?.id ?? -1, NOW);
    await editTask(db, id, draft('Call Lina'), NOW);

    if (!undone) throw new Error('Nothing was undone');
    expect(await redoChange(db, undone)).toBeNull();
    expect(await listTasks(db)).toMatchObject([{ title: 'Call Lina' }]);
  });

  it('works once', async () => {
    const { change } = await add('Call Omar');
    await undoChange(db, change.id, NOW);
    expect(await undoChange(db, change.id, NOW)).toBeNull();
  });

  it('is refused when the same task changed again, not when another one did', async () => {
    const { change, id } = await add('Call Omar');
    await add('Buy bread');
    const edit = await editTask(db, id, draft('Call Sara'), NOW);

    expect(await undoChange(db, change.id, NOW)).toBeNull();
    expect(await undoChange(db, edit?.id ?? -1, NOW)).not.toBeNull();
    expect(await undoChange(db, change.id, NOW)).not.toBeNull();
  });
});

it('erases removed tasks and old changes after 30 days, never the other tasks', async () => {
  const { id } = await add('Private words');
  await add('Call Omar');
  await removeTask(db, id, NOW);

  await eraseOld(db, 'tasks', daysLater(30));
  expect(await count('tasks')).toBe(2);

  await eraseOld(db, 'tasks', daysLater(31));
  expect(await count('tasks')).toBe(1);
  expect(await count('activity')).toBe(0);
  expect((await listTasks(db))[0]?.title).toBe('Call Omar');
});

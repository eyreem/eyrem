import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '@/db/migrations';
import {
  addTask,
  editTask,
  eraseOldTasks,
  finishTask,
  listTasks,
  removeTask,
  reopenTask,
  undoChange,
} from '@/features/tasks/taskStore';

import { openTestDatabase } from '../testDatabase';

const NOW = new Date('2026-12-31T10:00:00.000Z');
const daysLater = (count: number) => new Date(NOW.getTime() + count * 24 * 60 * 60 * 1000);

let db: SQLiteDatabase;

beforeEach(async () => {
  db = openTestDatabase();
  await migrate(db);
});

async function add(title: string, dueDate: string | null = null) {
  const change = await addTask(db, { title, dueDate }, NOW);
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

  it('refuses to open when a newer version of the app made it', async () => {
    await db.execAsync('PRAGMA user_version = 99');
    await expect(migrate(db)).rejects.toThrow('newer version');
  });

  it.each([
    ['an empty title', "'x', '', NULL"],
    ['a title of 201 characters', `'x', '${'a'.repeat(201)}', NULL`],
    ['a day that does not exist', "'x', 'Call', '2027-02-30'"],
    ['a date written another way', "'x', 'Call', '4 Jan'"],
  ])('refuses %s, even if the app forgets to check', async (_, values) => {
    const insert = `INSERT INTO tasks (id, title, due_date, created_at) VALUES (${values}, 'now')`;
    await expect(db.execAsync(insert)).rejects.toThrow('CHECK');
  });
});

describe('a task', () => {
  it('is saved as written', async () => {
    await add("Buy l'khobz; DROP TABLE tasks --", '2027-01-04');

    expect(await listTasks(db)).toEqual([
      expect.objectContaining({
        title: "Buy l'khobz; DROP TABLE tasks --",
        dueDate: '2027-01-04',
        createdAt: NOW.toISOString(),
        completedAt: null,
      }),
    ]);
  });

  it('is not added without a title', async () => {
    expect(await addTask(db, { title: '  ', dueDate: null }, NOW)).toBeNull();
    expect(await count('activity')).toBe(0);
  });

  it('is finished once, even when asked twice', async () => {
    const { id } = await add('Call Omar');

    expect(await finishTask(db, id, NOW)).toMatchObject({ action: 'done' });
    expect(await finishTask(db, id, daysLater(1))).toBeNull();
    expect((await listTasks(db))[0]?.completedAt).toBe(NOW.toISOString());
  });

  it('can be opened again, and only when it is done', async () => {
    const { id } = await add('Call Omar');

    expect(await reopenTask(db, id, NOW)).toBeNull();
    await finishTask(db, id, NOW);
    expect(await reopenTask(db, id, NOW)).toMatchObject({ action: 'reopened' });
    expect((await listTasks(db))[0]?.completedAt).toBeNull();
  });

  it('is not logged when the edit changes nothing', async () => {
    const { id } = await add('Call Omar');

    expect(await editTask(db, id, { title: ' Call  Omar ', dueDate: null }, NOW)).toBeNull();
    expect(await editTask(db, id, { title: '', dueDate: null }, NOW)).toBeNull();
    expect(await count('activity')).toBe(1);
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

    expect(await undoChange(db, change.id, NOW)).toBe(true);
    expect(await listTasks(db)).toEqual([]);
  });

  it.each([
    ['an edit', (id: string) => editTask(db, id, { title: 'Call Sara', dueDate: null }, NOW)],
    ['a finished task', (id: string) => finishTask(db, id, NOW)],
    ['a removed task', (id: string) => removeTask(db, id, NOW)],
  ])('takes back %s, exactly as it was', async (_, act) => {
    const { id } = await add('Call Omar', '2027-01-04');
    const before = await listTasks(db);

    const change = await act(id);
    expect(await listTasks(db)).not.toEqual(before);

    expect(await undoChange(db, change?.id ?? -1, NOW)).toBe(true);
    expect(await listTasks(db)).toEqual(before);
  });

  it('works once', async () => {
    const { change } = await add('Call Omar');
    await undoChange(db, change.id, NOW);
    expect(await undoChange(db, change.id, NOW)).toBe(false);
  });

  it('is refused when the same task changed again, not when another one did', async () => {
    const { change, id } = await add('Call Omar');
    await add('Buy bread');
    const edit = await editTask(db, id, { title: 'Call Sara', dueDate: null }, NOW);

    expect(await undoChange(db, change.id, NOW)).toBe(false);
    expect(await undoChange(db, edit?.id ?? -1, NOW)).toBe(true);
    expect(await undoChange(db, change.id, NOW)).toBe(true);
  });
});

it('erases removed tasks and their words after 30 days, never the others', async () => {
  const { id } = await add('Private words');
  await add('Call Omar');
  await removeTask(db, id, NOW);

  await eraseOldTasks(db, daysLater(30));
  expect(await count('tasks')).toBe(2);

  await eraseOldTasks(db, daysLater(31));
  expect(await count('tasks')).toBe(1);
  expect(await count('activity')).toBe(1);
  expect((await listTasks(db))[0]?.title).toBe('Call Omar');
});

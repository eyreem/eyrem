import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '@/db/migrations';
import { eraseOld } from '@/features/activity/activity';
import { byDay, readHistory } from '@/features/activity/history';
import { redoChange, undoChange } from '@/features/activity/undo';
import { addNote, writeNote } from '@/features/notes/noteStore';
import { listNotes } from '@/features/notes/noteTable';
import { addPlan, renamePlan } from '@/features/tasks/plans/planStore';
import { addTask, finishTask, listTasks, removeTask } from '@/features/tasks/taskStore';

import { openTestDatabase } from '../testDatabase';

const NOW = new Date(2027, 0, 1, 10, 0);
const at = (day: number, hour: number) => new Date(2027, 0, day, hour, 30);

let db: SQLiteDatabase;

beforeEach(async () => {
  db = openTestDatabase();
  await migrate(db);
});

async function addBread(now = NOW) {
  const draft = { title: 'Buy bread', dueDate: null, dueTime: null, planId: null, part: null };
  const change = await addTask(db, draft, now);
  if (!change) throw new Error('The task was not added');
  return change;
}

/** Each change in short: what, to what, and what can be done with it. */
const inShort = async () =>
  (await readHistory(db)).map(
    ({ action, title, undone, canUndo }) =>
      `${action} ${title}${undone ? ' (undone)' : ''}${canUndo ? ' [Undo]' : ''}`,
  );

it('tells every change once, the last one first, with the name its item has now', async () => {
  await addBread();
  const plan = await addPlan(db, 'Flat', NOW);
  await renamePlan(db, plan?.itemId ?? '', 'New flat', NOW);
  await addNote(db, '\n  \n Gift ideas \nA plant', NOW);

  expect(await inShort()).toEqual([
    'note.added Gift ideas [Undo]',
    'plan.renamed New flat [Undo]',
    'plan.added New flat',
    'task.added Buy bread [Undo]',
  ]);
});

it('undoes each item from its last change to its first, and keeps what was undone', async () => {
  const { itemId } = await addBread();
  await finishTask(db, itemId, NOW);
  const removed = await removeTask(db, itemId, NOW);
  await addNote(db, 'Books', NOW);
  expect(await inShort()).toEqual([
    'note.added Books [Undo]',
    'task.removed Buy bread [Undo]',
    'task.done Buy bread',
    'task.added Buy bread',
  ]);

  const undone = await undoChange(db, removed?.id ?? -1, NOW);
  expect(await inShort()).toEqual([
    'note.added Books [Undo]',
    'task.removed Buy bread (undone)',
    'task.done Buy bread [Undo]',
    'task.added Buy bread',
  ]);

  if (!undone) throw new Error('Nothing was undone');
  await redoChange(db, undone);
  expect((await inShort())[1]).toBe('task.removed Buy bread [Undo]');
});

it('forgets a change after 30 days, but never what it was about', async () => {
  const note = await addNote(db, 'My secret', at(1, 10));
  await writeNote(db, note?.itemId ?? '', 'Books', null, at(1, 11));
  const { itemId } = await addBread(at(1, 10));
  await finishTask(db, itemId, at(20, 10));

  await eraseOld(db, 'tasks', at(31, 9));
  expect(await inShort()).toHaveLength(4);

  await eraseOld(db, 'tasks', at(31, 12));
  expect(await inShort()).toEqual(['task.done Buy bread [Undo]']);
  expect(JSON.stringify(await db.getAllAsync('SELECT * FROM activity'))).not.toContain('secret');
  expect(await listNotes(db)).toMatchObject([{ text: 'Books' }]);
  expect(await listTasks(db)).toMatchObject([{ title: 'Buy bread' }]);
});

it('puts the changes under the day they had on the clock of the phone', async () => {
  const change = (id: number, moment: Date) => ({
    id,
    at: moment.toISOString(),
    action: 'task.added' as const,
    itemId: 'x',
    title: 'x',
    undone: false,
    canUndo: true,
  });
  const days = byDay([change(3, at(2, 0)), change(2, at(1, 23)), change(1, at(1, 0))]);
  expect(days.map(({ day, data }) => [day, data.map(({ id }) => id)])).toEqual([
    ['2027-01-02', [3]],
    ['2027-01-01', [2, 1]],
  ]);
  expect(byDay([])).toEqual([]);
});

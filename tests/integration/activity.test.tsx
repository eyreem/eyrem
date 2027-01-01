import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Dimensions } from 'react-native';

import { inTransaction } from '@/db/database';
import { addNote, writeNote } from '@/features/notes/noteStore';
import { listNotes } from '@/features/notes/noteTable';
import { addTask, finishTask, listTasks, removeTask } from '@/features/tasks/taskStore';

import { phone } from '../testNotifications';
import { button, emptyPhone, fixDate } from '../taskScreen';

const TOMORROW = '2027-01-01';
const at = (day: number, hour: number, minutes = 5) => new Date(2026, 11, day, hour, minutes);

// The phone says Thursday 31 December 2026.
beforeEach(async () => {
  fixDate();
  phone.reset();
  await emptyPhone();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

/** A task to ring tomorrow, added on Tuesday, then done and removed today. */
async function useBread() {
  await inTransaction(async (db) => {
    const draft = { title: 'Buy bread', dueDate: TOMORROW, dueTime: '09:05' };
    const added = await addTask(db, { ...draft, planId: null, part: null }, at(29, 18));
    if (!added) throw new Error('The task was not added');
    await finishTask(db, added.itemId, at(31, 8));
    await removeTask(db, added.itemId, at(31, 9));
  });
}

async function openActivity() {
  await renderRouter('./src/app', { initialUrl: '/activity' });
  await waitFor(() => expect(screen.queryByText(/^Opening/)).toBeNull());
}

const undoOf = (what: string) => button(`Undo: ${what}`);
const undoButtons = () =>
  screen.queryAllByRole('button', { name: /^Undo: / }).map((one) => one.props.accessibilityLabel);

it('opens from the home, and invites when nothing changed yet', async () => {
  await renderRouter('./src/app', { initialUrl: '/' });
  await fireEvent.press(button('Activity'));
  await waitFor(() => expect(screen.getByText('Nothing yet')).toBeOnTheScreen());
  expect(screen).toHavePathname('/activity');

  await fireEvent.press(button('Back'));
  expect(screen).toHavePathname('/');
});

it('tells what changed under each day, with its hour', async () => {
  await useBread();
  await openActivity();

  expect(screen.getAllByRole('heading').map((one) => one.children[0])).toEqual([
    'Activity',
    'Today',
    'Tuesday',
  ]);
  expect(screen.getByText('29 December')).toBeOnTheScreen();
  expect(screen.getAllByText(/^\d\d:\d\d$/).map((one) => one.children[0])).toEqual([
    '09:05',
    '08:05',
    '18:05',
  ]);
  expect(screen.getByText('A change is kept 30 days.')).toBeOnTheScreen();
});

it('takes back the changes of a task one after the other, and its ringing follows', async () => {
  phone.allowed = true;
  await useBread();
  await openActivity();
  expect(undoButtons()).toEqual(['Undo: Task removed, Buy bread']);

  await fireEvent.press(undoOf('Task removed, Buy bread'));
  await waitFor(() => expect(screen.getByText('Task removed (undone)')).toBeOnTheScreen());
  expect(undoButtons()).toEqual(['Undo: Task done, Buy bread']);
  expect(phone.rings()).toEqual([]);

  await fireEvent.press(undoOf('Task done, Buy bread'));
  await waitFor(() => expect(screen.getByText('Task done (undone)')).toBeOnTheScreen());
  await waitFor(() => expect(phone.rings()).toHaveLength(1));
  expect(await inTransaction(listTasks)).toMatchObject([{ title: 'Buy bread', completedAt: null }]);

  await fireEvent.press(button('Redo'));
  await waitFor(() => expect(undoButtons()).toEqual(['Undo: Task done, Buy bread']));
  await waitFor(() => expect(phone.rings()).toEqual([]));
});

it('takes back a note too, and offers Redo for the last Undo only', async () => {
  await useBread();
  await inTransaction(async (db) => {
    const note = await addNote(db, 'Gift ideas\nA plant', at(30, 10));
    await writeNote(db, note?.itemId ?? '', 'Gift ideas\nA book', null, at(30, 11));
  });
  await openActivity();

  await fireEvent.press(undoOf('Task removed, Buy bread'));
  await waitFor(() => expect(button('Redo')).toBeOnTheScreen());
  await fireEvent.press(undoOf('Note changed, Gift ideas'));
  await waitFor(() => expect(screen.getByText('Note changed (undone)')).toBeOnTheScreen());
  expect(await inTransaction(listNotes)).toMatchObject([{ text: 'Gift ideas\nA plant' }]);

  await fireEvent.press(button('Redo'));
  await waitFor(() => expect(undoOf('Note changed, Gift ideas')).toBeOnTheScreen());
  expect(await inTransaction(listNotes)).toMatchObject([{ text: 'Gift ideas\nA book' }]);
  expect(screen.getByText('Task removed (undone)')).toBeOnTheScreen();
});

it('shows on the other screens what was taken back, without an old Redo', async () => {
  await useBread();
  await renderRouter('./src/app', { initialUrl: '/' });
  await fireEvent.press(button('Activity'));
  await waitFor(() => expect(undoOf('Task removed, Buy bread')).toBeOnTheScreen());
  await fireEvent.press(undoOf('Task removed, Buy bread'));
  await waitFor(() => expect(button('Redo')).toBeOnTheScreen());
  await fireEvent.press(button('Back'));

  await act(async () => router.push('/tasks'));
  await waitFor(() => expect(screen.getByRole('checkbox', { name: 'Buy bread' })).toBeChecked());
  expect(screen.queryByRole('button', { name: 'Redo' })).toBeNull();
});

it('works with a normal text size, where the hour is next to the words', async () => {
  const window = Dimensions.get('window');
  Dimensions.set({ window: { ...window, width: 360, height: 740, fontScale: 1 } });
  await useBread();
  await openActivity();
  await fireEvent.press(undoOf('Task removed, Buy bread'));
  await waitFor(() => expect(screen.getByText('Task removed (undone)')).toBeOnTheScreen());
  await act(async () => Dimensions.set({ window }));
});

it('offers to try again when it cannot be read', async () => {
  await useBread();
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  await inTransaction((db) => db.execAsync('ALTER TABLE activity RENAME COLUMN at TO lost'));
  await renderRouter('./src/app', { initialUrl: '/activity' });
  await waitFor(() =>
    expect(screen.getByText(/^Your changes could not be opened/)).toBeOnTheScreen(),
  );
  expect(warn).toHaveBeenCalled();

  await inTransaction((db) => db.execAsync('ALTER TABLE activity RENAME COLUMN lost TO at'));
  await fireEvent.press(button('Try again'));
  await waitFor(() => expect(undoOf('Task removed, Buy bread')).toBeOnTheScreen());
});

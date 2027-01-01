import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '@/db/migrations';
import { eraseOld } from '@/features/activity/activity';
import { undoChange } from '@/features/activity/undo';
import { TEXT_MAX } from '@/features/notes/note';
import { addNote, pinNote, removeEmptied, removeNote, writeNote } from '@/features/notes/noteStore';
import { listNotes } from '@/features/notes/noteTable';

import { openTestDatabase } from '../testDatabase';

const NOW = new Date('2027-01-01T10:00:00.000Z');
const LATER = new Date('2027-01-01T11:00:00.000Z');

let db: SQLiteDatabase;

beforeEach(async () => {
  db = openTestDatabase();
  await migrate(db);
});

async function add(text: string) {
  const change = await addNote(db, text, NOW);
  if (!change) throw new Error('The note was not added');
  return change;
}

const undo = (change: { id: number } | null) => undoChange(db, change?.id ?? -1, LATER);
const texts = async () => (await listNotes(db)).map(({ text }) => text);

it('keeps the words as they were written', async () => {
  await add("  L'khobz; DROP TABLE notes --\n\n  w l7lib 🥛 ");
  expect(await listNotes(db)).toEqual([
    expect.objectContaining({
      text: "  L'khobz; DROP TABLE notes --\n\n  w l7lib 🥛 ",
      pinned: false,
      createdAt: NOW.toISOString(),
      updatedAt: NOW.toISOString(),
    }),
  ]);
});

it('keeps nothing when nothing is written', async () => {
  expect(await addNote(db, ' \n ', NOW)).toBeNull();
  expect(await listNotes(db)).toEqual([]);
});

it.each([
  ['an empty text', "''", 0],
  ['a text that is too long', `'${'a'.repeat(TEXT_MAX + 1)}'`, 0],
  ['a pin that is not yes or no', "'x'", 2],
])('refuses %s, even if the app forgets to check', async (_, text, pinned) => {
  const insert = `INSERT INTO notes (id, text, pinned, created_at, updated_at)
    VALUES ('x', ${text}, ${pinned}, 'now', 'now')`;
  await expect(db.execAsync(insert)).rejects.toThrow('CHECK');
});

describe('writing', () => {
  it('is one change, however many times it is saved', async () => {
    const { itemId } = await add('Ideas');
    const first = await writeNote(db, itemId, 'Ideas for', null, LATER);
    const second = await writeNote(db, itemId, 'Ideas for the balcony', first, LATER);

    expect(second).toEqual(first);
    expect(await listNotes(db)).toMatchObject([
      { text: 'Ideas for the balcony', updatedAt: LATER.toISOString() },
    ]);
    expect(await undo(second)).not.toBeNull();
    expect(await listNotes(db)).toMatchObject([{ text: 'Ideas', updatedAt: NOW.toISOString() }]);
  });

  it('is not a change when the words are the same or are gone', async () => {
    const { itemId } = await add('Ideas');
    expect(await writeNote(db, itemId, 'Ideas', null, LATER)).toBeNull();
    expect(await writeNote(db, itemId, '  ', null, LATER)).toBeNull();
    expect(await listNotes(db)).toMatchObject([{ text: 'Ideas', updatedAt: NOW.toISOString() }]);
  });

  it('does not bring back a note that was removed', async () => {
    const { itemId } = await add('Ideas');
    await removeNote(db, itemId, NOW);
    expect(await writeNote(db, itemId, 'Ideas again', null, LATER)).toBeNull();
    expect(await texts()).toEqual([]);
  });
});

it('hangs a note and takes it down without calling it new', async () => {
  const { itemId } = await add('Ideas');
  const change = await pinNote(db, itemId, true, LATER);
  expect(await listNotes(db)).toMatchObject([{ pinned: true, updatedAt: NOW.toISOString() }]);
  expect(await pinNote(db, itemId, true, LATER)).toBeNull();

  await undo(change);
  expect(await listNotes(db)).toMatchObject([{ pinned: false }]);
});

describe('a note whose words were all deleted', () => {
  it('comes back whole with Undo', async () => {
    const { itemId } = await add('Ideas for the balcony');
    const change = await writeNote(db, itemId, 'I', null, LATER);
    const removed = await removeEmptied(db, itemId, change, LATER);
    expect(await texts()).toEqual([]);

    expect(await undo(removed)).not.toBeNull();
    expect(await texts()).toEqual(['Ideas for the balcony']);
  });

  it('leaves nothing to undo when it was new', async () => {
    const change = await add('I');
    expect(await removeEmptied(db, change.itemId, change, LATER)).toBeNull();
    expect(await texts()).toEqual([]);
  });
});

it('erases a removed note and all its words after 30 days', async () => {
  const { itemId } = await add('Secret');
  await writeNote(db, itemId, 'Secret words', null, NOW);
  await removeNote(db, itemId, NOW);
  await add('Books');

  await eraseOld(db, 'notes', new Date('2027-01-31T10:00:00.000Z'));
  expect(await db.getAllAsync('SELECT id FROM notes')).toHaveLength(2);
  await eraseOld(db, 'notes', new Date('2027-02-01T10:00:00.000Z'));
  expect(await texts()).toEqual(['Books']);
  expect(JSON.stringify(await db.getAllAsync('SELECT * FROM activity'))).not.toContain('Secret');
});

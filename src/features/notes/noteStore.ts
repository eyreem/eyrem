import type { SQLiteDatabase } from 'expo-sqlite';

import { log, type Change } from '../activity/activity';
import { undoChange } from '../activity/undo';
import { isEmpty } from './note';
import { readNote, saveNote } from './noteTable';

// Every function here runs inside `inTransaction`, so a note and its log line are saved together.

/** Null when there is nothing to keep. */
export async function addNote(db: SQLiteDatabase, text: string, now: Date): Promise<Change | null> {
  if (isEmpty(text)) return null;
  const moment = now.toISOString();
  const note = await db.getFirstAsync<{ id: string }>(
    `INSERT INTO notes (id, text, created_at, updated_at)
     VALUES (lower(hex(randomblob(16))), ?, ?, ?) RETURNING id`,
    text,
    moment,
    moment,
  );
  if (!note) throw new Error('The new note was not saved');
  return log(db, 'note.added', note.id, null, now);
}

/**
 * Saves the words of a note. Somebody who writes is saved many times, and all of it is one change:
 * give the `change` of the first time, and Undo goes back to before it.
 */
export async function writeNote(
  db: SQLiteDatabase,
  id: string,
  text: string,
  change: Change | null,
  now: Date,
): Promise<Change | null> {
  const note = await readNote(db, id);
  if (!note || isEmpty(text) || text === note.text) return change;

  await saveNote(db, { ...note, text, updatedAt: now.toISOString() });
  return change ?? log(db, 'note.changed', id, note, now);
}

/** Its place in the list stays: only its words count as news. */
export async function pinNote(
  db: SQLiteDatabase,
  id: string,
  pinned: boolean,
  now: Date,
): Promise<Change | null> {
  const note = await readNote(db, id);
  if (!note || note.pinned === pinned) return null;

  await saveNote(db, { ...note, pinned });
  return log(db, pinned ? 'note.pinned' : 'note.unpinned', id, note, now);
}

export async function removeNote(
  db: SQLiteDatabase,
  id: string,
  now: Date,
): Promise<Change | null> {
  const note = await readNote(db, id);
  if (!note) return null;

  await saveNote(db, { ...note, deletedAt: now.toISOString() });
  return log(db, 'note.removed', id, note, now);
}

/**
 * Removes a note whose words were all deleted. What was saved on the way is taken back first, so
 * that Undo brings back the whole note and not its last letter.
 */
export async function removeEmptied(
  db: SQLiteDatabase,
  id: string,
  change: Change | null,
  now: Date,
): Promise<Change | null> {
  if (change) await undoChange(db, change.id, now);
  return removeNote(db, id, now);
}

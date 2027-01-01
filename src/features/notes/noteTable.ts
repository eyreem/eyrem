import type { SQLiteDatabase } from 'expo-sqlite';

import type { Note } from './note';

/** SQLite has no true and false, only 1 and 0. */
type Line = Omit<Note, 'pinned'> & { pinned: number };

const COLUMNS = `id, text, pinned, created_at AS createdAt, updated_at AS updatedAt,
  deleted_at AS deletedAt`;

const toNote = (line: Line): Note => ({ ...line, pinned: line.pinned === 1 });

export async function listNotes(db: SQLiteDatabase): Promise<Note[]> {
  const lines = await db.getAllAsync<Line>(`SELECT ${COLUMNS} FROM notes WHERE deleted_at IS NULL`);
  return lines.map(toNote);
}

/** Null when the note is gone. */
export async function readNote(db: SQLiteDatabase, id: string): Promise<Note | null> {
  const line = await db.getFirstAsync<Line>(
    `SELECT ${COLUMNS} FROM notes WHERE id = ? AND deleted_at IS NULL`,
    id,
  );
  return line && toNote(line);
}

/** Writes a note over the one that has its id. */
export async function saveNote(
  db: SQLiteDatabase,
  { id, text, pinned, updatedAt, deletedAt }: Note,
) {
  await db.runAsync(
    'UPDATE notes SET text = ?, pinned = ?, updated_at = ?, deleted_at = ? WHERE id = ?',
    text,
    Number(pinned),
    updatedAt,
    deletedAt,
    id,
  );
}

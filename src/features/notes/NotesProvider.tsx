import type { SQLiteDatabase } from 'expo-sqlite';
import { createContext, use, type ReactNode } from 'react';

import { eraseOld, type Change } from '../activity/activity';
import { useSaved } from '../activity/useSaved';
import { addNote, pinNote, removeEmptied, removeNote, writeNote } from './noteStore';
import { listNotes } from './noteTable';

const NOTES = {
  erase: (db: SQLiteDatabase, now: Date) => eraseOld(db, 'notes', now),
  read: listNotes,
};

/** The notes of the phone, and everything that can be done with them. */
function useSavedNotes() {
  const { saved, notice, forgetNotice, retry, commit, run, undo, redo } = useSaved(NOTES);

  return {
    notes: saved,
    notice,
    forgetNotice,
    retry,
    undo,
    redo,

    /** Saves words. Without an id it is a new note. None of these saves may be skipped. */
    write: (id: string | null, text: string, change: Change | null) =>
      commit((db, now) => (id ? writeNote(db, id, text, change, now) : addNote(db, text, now))),
    removeEmptied: (id: string, change: Change | null) =>
      commit((db, now) => removeEmptied(db, id, change, now)),

    pin: (id: string, pinned: boolean) => run((db, now) => pinNote(db, id, pinned, now)),
    remove: (id: string) => run((db, now) => removeNote(db, id, now)),
  };
}

const NotesContext = createContext<ReturnType<typeof useSavedNotes> | null>(null);

export function NotesProvider({ children }: { children: ReactNode }) {
  return <NotesContext value={useSavedNotes()}>{children}</NotesContext>;
}

export function useNotes() {
  const value = use(NotesContext);
  if (!value) throw new Error('useNotes needs a NotesProvider above it');
  return value;
}

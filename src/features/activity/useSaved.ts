import type { SQLiteDatabase } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';

import { inTransaction } from '@/db/database';

import type { Change } from './activity';
import { redoChange, undoChange, type Undone } from './undo';

/** What went wrong, for the person. */
type Problem = 'not saved' | 'hour passed' | 'not set to ring';

/** What just happened: a change or an Undo, which can both be taken back, or what went wrong. */
export type Notice = Change | Undone | Problem | null;

type Work<Result> = (db: SQLiteDatabase, now: Date) => Promise<Result>;
export type ChangeWork = Work<Change | null>;

/** Always the same object, made outside the screens. */
type Options<Saved> = {
  /** Erases for good what was removed long ago. Done once, at the start. */
  erase: (db: SQLiteDatabase, now: Date) => Promise<void>;
  read: (db: SQLiteDatabase) => Promise<Saved>;
  /** What must follow each change. It can find a problem, but the change is saved either way. */
  afterChange?: () => Promise<Problem | null>;
};

async function open<Saved>(
  erase: Options<Saved>['erase'],
  read: Options<Saved>['read'],
): Promise<Saved | 'failed'> {
  try {
    return await inTransaction(async (db) => {
      await erase(db, new Date());
      return read(db);
    });
  } catch (error) {
    console.warn('The phone’s storage could not be read', error);
    return 'failed';
  }
}

/**
 * Something the phone holds, and the way to change it. It is always read again after a change,
 * never guessed. The last change can be undone, and the Undo too.
 */
export function useSaved<Saved>({ erase, read, afterChange }: Options<Saved>) {
  const [saved, setSaved] = useState<Saved | 'loading' | 'failed'>('loading');
  const [notice, setNotice] = useState<Notice>(null);
  const busy = useRef(false);

  useEffect(() => {
    void open(erase, read).then(setSaved);
  }, [erase, read]);

  /** Does the work once the ones before it are done. Gives its result, which is the new notice. */
  async function commit<Result extends Change | Undone | null>(
    work: Work<Result>,
  ): Promise<Result | 'failed'> {
    try {
      const [result, all] = await inTransaction(
        async (db) => [await work(db, new Date()), await read(db)] as const,
      );
      setSaved(all);
      setNotice(result);
      void afterChange?.().then((problem) => {
        if (problem) setNotice(problem);
      });
      return result;
    } catch (error) {
      console.warn('A change was not saved', error);
      setNotice('not saved');
      return 'failed';
    }
  }

  /** For a tap: true once it is saved. A second tap during the work is ignored. */
  async function run(work: Work<Change | Undone | null>): Promise<boolean> {
    if (busy.current) return false;
    busy.current = true;
    const result = await commit(work);
    busy.current = false;
    return result !== 'failed';
  }

  return {
    saved,
    notice,
    setNotice,
    /** What was said on a screen means nothing on the next one. */
    forgetNotice: useCallback(() => setNotice(null), []),
    retry: () => {
      setSaved('loading');
      void open(erase, read).then(setSaved);
    },
    commit,
    run,
    undo: (change: Change) => run((db, now) => undoChange(db, change.id, now)),
    redo: (undone: Undone) => run((db) => redoChange(db, undone)),
  };
}

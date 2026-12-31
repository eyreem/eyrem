import { useEffect, useRef, useState } from 'react';
import type { SQLiteDatabase } from 'expo-sqlite';

import { inTransaction } from '@/db/database';

import type { Task, TaskDraft } from './task';
import {
  addTask,
  editTask,
  eraseOldTasks,
  finishTask,
  listTasks,
  removeTask,
  reopenTask,
  undoChange,
  type Change,
} from './taskStore';

/** What just happened: the last change, which can be undone, or a change that was not saved. */
export type Notice = Change | 'not saved' | null;

type Work = (db: SQLiteDatabase, now: Date) => Promise<Change | null>;

async function readTasks(): Promise<Task[] | 'failed'> {
  try {
    return await inTransaction(async (db) => {
      await eraseOldTasks(db, new Date());
      return listTasks(db);
    });
  } catch (error) {
    console.warn('The tasks could not be read', error);
    return 'failed';
  }
}

/** The tasks of the phone, and everything that can be done with them. */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[] | 'loading' | 'failed'>('loading');
  const [notice, setNotice] = useState<Notice>(null);
  const busy = useRef(false);

  useEffect(() => {
    void readTasks().then(setTasks);
  }, []);

  /** True once the work is saved. A second tap during the work is ignored. */
  async function run(work: Work): Promise<boolean> {
    if (busy.current) return false;
    busy.current = true;
    try {
      const [change, saved] = await inTransaction(async (db) => [
        await work(db, new Date()),
        await listTasks(db),
      ]);
      setTasks(saved);
      setNotice(change);
      return true;
    } catch (error) {
      console.warn('A change to the tasks was not saved', error);
      setNotice('not saved');
      return false;
    } finally {
      busy.current = false;
    }
  }

  return {
    tasks,
    notice,
    retry: () => {
      setTasks('loading');
      void readTasks().then(setTasks);
    },
    add: (draft: TaskDraft) => run((db, now) => addTask(db, draft, now)),
    edit: (id: string, draft: TaskDraft) => run((db, now) => editTask(db, id, draft, now)),
    finish: (id: string) => run((db, now) => finishTask(db, id, now)),
    reopen: (id: string) => run((db, now) => reopenTask(db, id, now)),
    remove: (id: string) => run((db, now) => removeTask(db, id, now)),
    undo: (change: Change) =>
      run(async (db, now) => {
        await undoChange(db, change.id, now);
        return null;
      }),
  };
}

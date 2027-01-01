import { useEffect, useRef, useState } from 'react';
import type { SQLiteDatabase } from 'expo-sqlite';

import { inTransaction } from '@/db/database';

import type { Change } from './activity';
import { refreshReminders } from './notifications';
import type { Task, TaskDraft } from './task';
import {
  addTask,
  editTask,
  eraseOldTasks,
  finishTask,
  listTasks,
  removeTask,
  reopenTask,
} from './taskStore';
import { hourHasPassed } from './time';
import { undoChange } from './undo';

/** What just happened: a change, which can be undone, or what went wrong. */
export type Notice = Change | 'not saved' | 'hour passed' | 'not set to ring' | null;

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
      // The task is safe either way. Only its ringing can be missing.
      void refreshReminders().then((set) => {
        if (!set) setNotice('not set to ring');
      });
      return true;
    } catch (error) {
      console.warn('A change to the tasks was not saved', error);
      setNotice('not saved');
      return false;
    } finally {
      busy.current = false;
    }
  }

  /** Saves what the person wrote, unless the hour they chose is already over. */
  async function write(draft: TaskDraft, work: Work): Promise<boolean> {
    if (hourHasPassed(draft.dueDate, draft.dueTime, new Date())) {
      setNotice('hour passed');
      return false;
    }
    return run(work);
  }

  return {
    tasks,
    notice,
    retry: () => {
      setTasks('loading');
      void readTasks().then(setTasks);
    },
    add: (draft: TaskDraft) => write(draft, (db, now) => addTask(db, draft, now)),
    edit: (task: Task, draft: TaskDraft) => {
      const work: Work = (db, now) => editTask(db, task.id, draft, now);
      // New words for a task that is already late are fine. A new hour in the past is not.
      const sameHour = draft.dueDate === task.dueDate && draft.dueTime === task.dueTime;
      return sameHour ? run(work) : write(draft, work);
    },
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

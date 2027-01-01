import type { SQLiteDatabase } from 'expo-sqlite';
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import { inTransaction } from '@/db/database';

import type { Change } from './activity';
import { refreshReminders } from './notifications';
import type { Plan } from './plans/plan';
import { addPlan, eraseOldPlans, listPlans, removePlan, renamePlan } from './plans/planStore';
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

/** What the phone holds. It is always read again after a change, never guessed. */
type Saved = { tasks: Task[]; plans: Plan[] };

type Work = (db: SQLiteDatabase, now: Date) => Promise<Change | null>;

const readAll = async (db: SQLiteDatabase): Promise<Saved> => ({
  tasks: await listTasks(db),
  plans: await listPlans(db),
});

async function open(): Promise<Saved | 'failed'> {
  try {
    return await inTransaction(async (db) => {
      await eraseOldTasks(db, new Date());
      await eraseOldPlans(db, new Date());
      return readAll(db);
    });
  } catch (error) {
    console.warn('The tasks could not be read', error);
    return 'failed';
  }
}

/** The tasks and the plans of the phone, and everything that can be done with them. */
function useSavedTasks() {
  const [saved, setSaved] = useState<Saved | 'loading' | 'failed'>('loading');
  const [notice, setNotice] = useState<Notice>(null);
  const busy = useRef(false);

  useEffect(() => {
    void open().then(setSaved);
  }, []);

  /** True once the work is saved. A second tap during the work is ignored. */
  async function run(work: Work): Promise<boolean> {
    if (busy.current) return false;
    busy.current = true;
    try {
      const [change, all] = await inTransaction(async (db) => [
        await work(db, new Date()),
        await readAll(db),
      ]);
      setSaved(all);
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
    saved,
    notice,
    /** What was said on a screen means nothing on the next one. */
    forgetNotice: useCallback(() => setNotice(null), []),
    retry: () => {
      setSaved('loading');
      void open().then(setSaved);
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

    /** The id of the new plan, or null when it was not saved. */
    addPlan: async (name: string) => {
      let id: string | null = null;
      const added = await run(async (db, now) => {
        const change = await addPlan(db, name, now);
        id = change?.itemId ?? null;
        return change;
      });
      return added ? id : null;
    },
    renamePlan: (id: string, name: string) => run((db, now) => renamePlan(db, id, name, now)),
    removePlan: (id: string) => run((db, now) => removePlan(db, id, now)),

    undo: (change: Change) =>
      run(async (db, now) => {
        await undoChange(db, change.id, now);
        return null;
      }),
  };
}

const TasksContext = createContext<ReturnType<typeof useSavedTasks> | null>(null);

/** Around all the screens, so that what changes on one is already there on the others. */
export function TasksProvider({ children }: { children: ReactNode }) {
  return <TasksContext value={useSavedTasks()}>{children}</TasksContext>;
}

export function useTasks() {
  const value = use(TasksContext);
  if (!value) throw new Error('useTasks needs a TasksProvider above it');
  return value;
}

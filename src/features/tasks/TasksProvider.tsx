import type { SQLiteDatabase } from 'expo-sqlite';
import { createContext, use, type ReactNode } from 'react';

import { eraseOld } from '../activity/activity';
import { useSaved, type ChangeWork } from '../activity/useSaved';
import { refreshReminders } from './notifications';
import { addPlan, eraseOldPlans, listPlans, removePlan, renamePlan } from './plans/planStore';
import type { Task, TaskDraft } from './task';
import { addTask, editTask, finishTask, listTasks, removeTask, reopenTask } from './taskStore';
import { hourHasPassed } from './time';

const TASKS_AND_PLANS = {
  erase: async (db: SQLiteDatabase, now: Date) => {
    await eraseOld(db, 'tasks', now);
    await eraseOldPlans(db, now);
  },
  read: async (db: SQLiteDatabase) => ({
    tasks: await listTasks(db),
    plans: await listPlans(db),
  }),
  // The task is safe either way. Only its ringing can be missing.
  afterChange: async () => ((await refreshReminders()) ? null : ('not set to ring' as const)),
};

/** The tasks and the plans of the phone, and everything that can be done with them. */
function useSavedTasks() {
  const { saved, notice, setNotice, forgetNotice, retry, run, undo, redo } =
    useSaved(TASKS_AND_PLANS);

  /** Saves what the person wrote, unless the hour they chose is already over. */
  async function write(draft: TaskDraft, work: ChangeWork): Promise<boolean> {
    if (hourHasPassed(draft.dueDate, draft.dueTime, new Date())) {
      setNotice('hour passed');
      return false;
    }
    return run(work);
  }

  return {
    saved,
    notice,
    forgetNotice,
    retry,
    undo,
    redo,

    add: (draft: TaskDraft) => write(draft, (db, now) => addTask(db, draft, now)),
    edit: (task: Task, draft: TaskDraft) => {
      const work: ChangeWork = (db, now) => editTask(db, task.id, draft, now);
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

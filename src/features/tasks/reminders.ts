import type { Task } from './task';
import { momentOf, type Time } from './time';

/** One notification: which task, when, and what it says. */
export type Reminder = { taskId: string; at: number; title: string; time: Time };

/** Phones limit how many notifications can wait. The next ones are added when the app opens. */
const MOST_WAITING = 50;

/** The notifications that should be waiting: the open tasks with an hour to come, nearest first. */
export function planReminders(tasks: Task[], now: Date): Reminder[] {
  return tasks
    .flatMap(({ id, title, dueDate, dueTime, completedAt }) => {
      if (completedAt || !dueDate || !dueTime) return [];
      return [{ taskId: id, at: momentOf(dueDate, dueTime).getTime(), title, time: dueTime }];
    })
    .filter(({ at }) => at > now.getTime())
    .sort((a, b) => a.at - b.at)
    .slice(0, MOST_WAITING);
}

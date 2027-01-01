import { dayOf, type Day } from './day';
import type { Time } from './time';

/** The longest title. The database refuses more. */
export const TITLE_MAX = 200;

/** Moments are in UTC, such as '2026-12-31T22:10:00.000Z'. The due date is a day on the calendar. */
export type Task = {
  id: string;
  title: string;
  dueDate: Day | null;
  /** The hour to ring. Only with a date. */
  dueTime: Time | null;
  /** The plan it belongs to. */
  planId: string | null;
  /** The name of its part in the plan. Only with a plan. */
  part: string | null;
  createdAt: string;
  completedAt: string | null;
  deletedAt: string | null;
};

/** What the person writes. The rest is decided by the app. */
export type TaskDraft = Pick<Task, 'title' | 'dueDate' | 'dueTime' | 'planId' | 'part'>;

/** The title as it is saved: one line, with no useless spaces. Null when it cannot be a title. */
export function cleanTitle(text: string, max = TITLE_MAX): string | null {
  const title = text.trim().replace(/\s+/g, ' ');
  return title.length > 0 && title.length <= max ? title : null;
}

const AFTER_ANY_HOUR = '24:00';

export type Section = 'todo' | 'someday' | 'completed';

export type Row =
  | { kind: 'heading'; section: Section }
  | { kind: 'task'; task: Task; first: boolean }
  /** Nothing is left to do: nothing was ever written, all is finished, or the day is empty. */
  | { kind: 'free'; why: 'new' | 'finished' | 'empty' };

/**
 * The page of one day. The page of today also has the late tasks, first, and the ones without a
 * day, unless they wait in a plan. A finished task stays on its day, and on the day it was
 * finished, as a history.
 */
export function pageOf(tasks: Task[], day: Day, today: Day): Row[] {
  const todo = openOn(tasks, day, today);
  const someday = tasks.filter(
    (task) => !task.completedAt && !task.dueDate && !task.planId && day === today,
  );
  const completed = tasks.filter(
    ({ completedAt, dueDate }) =>
      completedAt && (dueDate === day || dayOf(new Date(completedAt)) === day),
  );
  someday.sort(byDay);
  completed.sort((a, b) => compare(b.completedAt ?? '', a.completedAt ?? ''));

  const free = tasks.length === 0 ? 'new' : completed.length > 0 ? 'finished' : 'empty';
  return [
    ...(todo.length > 0 ? sectionOf('todo', todo) : [{ kind: 'free', why: free } as const]),
    ...sectionOf('completed', completed),
    ...sectionOf('someday', someday),
  ];
}

function sectionOf(section: Section, tasks: Task[]): Row[] {
  if (tasks.length === 0) return [];
  return [
    { kind: 'heading', section },
    ...tasks.map((task, index): Row => ({ kind: 'task', task, first: index === 0 })),
  ];
}

/** How many tasks are left today, the late ones included, and the first one to do. */
export function leftToday(tasks: Task[], today: Day): { count: number; next: string | null } {
  const open = openOn(tasks, today, today);
  const next = open.find((task) => task.dueDate === today) ?? open[0];
  return { count: open.length, next: next?.title ?? null };
}

/** The tasks still to do on a day, in order. What is late waits on the page of today. */
function openOn(tasks: Task[], day: Day, today: Day): Task[] {
  return tasks
    .filter(
      ({ completedAt, dueDate }) =>
        !completedAt && dueDate && (dueDate === day || (day === today && dueDate < today)),
    )
    .sort(byDay);
}

function byDay(a: Task, b: Task): number {
  return (
    compare(a.dueDate ?? '', b.dueDate ?? '') ||
    compare(a.dueTime ?? AFTER_ANY_HOUR, b.dueTime ?? AFTER_ANY_HOUR) ||
    compare(a.createdAt, b.createdAt)
  );
}

function compare(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

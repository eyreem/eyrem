import type { Day } from './day';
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
  createdAt: string;
  completedAt: string | null;
  deletedAt: string | null;
};

/** What the person writes. The rest is decided by the app. */
export type TaskDraft = Pick<Task, 'title' | 'dueDate' | 'dueTime'>;

/** The title as it is saved: one line, with no useless spaces. Null when it cannot be a title. */
export function cleanTitle(text: string): string | null {
  const title = text.trim().replace(/\s+/g, ' ');
  return title.length > 0 && title.length <= TITLE_MAX ? title : null;
}

const AFTER_ANY_HOUR = '24:00';

export type Group = 'late' | 'today' | 'later' | 'someday' | 'done';

export type Row = { kind: 'heading'; group: Group } | { kind: 'task'; group: Group; task: Task };

function groupOf({ completedAt, dueDate }: Task, today: Day): Group {
  if (completedAt) return 'done';
  if (!dueDate) return 'someday';
  if (dueDate === today) return 'today';
  return dueDate < today ? 'late' : 'later';
}

/**
 * The list as it is shown: a heading, then its tasks, for each group that has some.
 * The nearest day comes first. The done tasks stay at the end as a history, the last one first.
 */
export function rowsOf(tasks: Task[], today: Day): Row[] {
  const groups: Record<Group, Task[]> = { late: [], today: [], later: [], someday: [], done: [] };
  for (const task of tasks) groups[groupOf(task, today)].push(task);

  groups.late.sort(byDay);
  groups.today.sort(byDay);
  groups.later.sort(byDay);
  groups.someday.sort(byDay);
  groups.done.sort((a, b) => compare(b.completedAt ?? '', a.completedAt ?? ''));

  return (Object.keys(groups) as Group[]).flatMap((group): Row[] => {
    const members = groups[group];
    if (members.length === 0) return [];
    return [
      { kind: 'heading', group },
      ...members.map((task): Row => ({ kind: 'task', group, task })),
    ];
  });
}

/** How many tasks are still open on a day, the late ones included, and the first one to do. */
export function leftOn(tasks: Task[], day: Day): { count: number; next: string | null } {
  const open = tasks
    .filter((task) => !task.completedAt && task.dueDate !== null && task.dueDate <= day)
    .sort(byDay);
  const next = open.find((task) => task.dueDate === day) ?? open[0];
  return { count: open.length, next: next?.title ?? null };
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

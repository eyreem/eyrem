import type { Task } from '../task';

/** The longest name of a plan, or of a part of it. The database refuses more. */
export const NAME_MAX = 60;

/** Something big, cut into tasks. Moments are in UTC, like the ones of a task. */
export type Plan = { id: string; title: string; createdAt: string; deletedAt: string | null };

/** How far a plan is. Always counted from its tasks and never saved, so it cannot be wrong. */
export type Progress = { done: number; total: number; percent: number };

/** A group of tasks inside a plan. The tasks that are in no part have no name above them. */
export type Part = { name: string | null; tasks: Task[] };

export function progressOf(tasks: Task[]): Progress {
  const total = tasks.length;
  const done = tasks.filter((task) => task.completedAt).length;
  // Rounded down: 100% must mean that nothing is left.
  return { done, total, percent: total === 0 ? 0 : Math.floor((done / total) * 100) };
}

/** "3 of 6 tasks done". */
export function sayProgress({ done, total }: Progress): string {
  if (total === 0) return 'No tasks yet';
  return `${done} of ${total} ${total === 1 ? 'task' : 'tasks'} done`;
}

export type PlanProgress = { plan: Plan; progress: Progress };

/** The plans with something left to do, then the finished ones. In each group, the newest first. */
export function sortPlans(
  plans: Plan[],
  tasks: Task[],
): { open: PlanProgress[]; completed: PlanProgress[] } {
  const all = [...plans]
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((plan) => ({ plan, progress: progressOf(tasksOf(plan.id, tasks)) }));

  return {
    open: all.filter(({ progress }) => progress.percent < 100),
    completed: all.filter(({ progress }) => progress.percent === 100),
  };
}

/** The tasks of a plan in the order they were written, so that nothing moves when one is done. */
export function tasksOf(planId: string, tasks: Task[]): Task[] {
  return tasks
    .filter((task) => task.planId === planId)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
}

/** The tasks that are in no part, then each part in the order it was made. */
export function partsOf(tasks: Task[]): Part[] {
  const parts = new Map<string | null, Task[]>([[null, []]]);
  for (const task of tasks) parts.set(task.part, [...(parts.get(task.part) ?? []), task]);

  return Array.from(parts, ([name, its]) => ({ name, tasks: its })).filter(
    (part) => part.tasks.length > 0,
  );
}

/** The name as the plan already writes it: "backend" joins "Backend" instead of a second part. */
export function joinPart(name: string, tasks: Task[]): string {
  const same = (one: string | null) => one?.toLowerCase() === name.toLowerCase();
  return tasks.find(({ part }) => same(part))?.part ?? name;
}

import { joinPart, partsOf, progressOf, sortPlans, tasksOf } from '@/features/tasks/plans/plan';
import type { Task } from '@/features/tasks/task';

const minute = (count: number) => new Date(Date.UTC(2027, 0, 1, 8, count)).toISOString();

/** A task written at a minute, in a part of the plan "trip" unless it says otherwise. */
function task(title: string, at: number, part: string | null, over: Partial<Task> = {}): Task {
  return {
    id: title,
    title,
    dueDate: null,
    dueTime: null,
    planId: 'trip',
    part,
    createdAt: minute(at),
    completedAt: null,
    deletedAt: null,
    ...over,
  };
}

const done = { completedAt: minute(30) };
const many = (total: number, finished: number) =>
  Array.from({ length: total }, (_, at) => task(`${at}`, at, null, at < finished ? done : {}));

describe('how far a plan is', () => {
  it.each([
    [0, 0, 0],
    [3, 0, 0],
    [3, 1, 33],
    [6, 3, 50],
    // Not 100: one is left.
    [300, 299, 99],
    [4, 4, 100],
  ])('with %i tasks and %i done is %i%%', (total, finished, percent) => {
    expect(progressOf(many(total, finished))).toEqual({ total, done: finished, percent });
  });
});

it('puts the newest plan first, and the finished ones after', () => {
  const plan = (id: string, at: number) => ({
    id,
    title: id,
    createdAt: minute(at),
    deletedAt: null,
  });
  const plans = [plan('trip', 1), plan('empty', 2), plan('old', 0), plan('flat', 3)];
  const tasks = [
    task('a', 1, null, done),
    task('b', 2, null, { planId: 'old' }),
    task('c', 3, null, { planId: 'flat', ...done }),
    task('loose', 4, null, { planId: null }),
  ];

  const { open, completed } = sortPlans(plans, tasks);
  expect(open.map((one) => one.plan.id)).toEqual(['empty', 'old']);
  expect(completed.map((one) => one.plan.id)).toEqual(['flat', 'trip']);
  expect(open[0]?.progress.total).toBe(0);
});

describe('the parts of a plan', () => {
  const tasks = [
    task('DNS', 3, 'Web'),
    task('Node', 2, 'Backend', done),
    task('CV', 4, null),
    task('HTTP', 1, 'Web', { ...done, dueDate: '2027-01-09' }),
    task('other plan', 0, 'Web', { planId: 'flat' }),
  ];

  it('keep the order of writing, done or not, with a day or not', () => {
    const parts = partsOf(tasksOf('trip', tasks));
    expect(parts.map(({ name, tasks: its }) => [name, ...its.map(({ title }) => title)])).toEqual([
      [null, 'CV'],
      ['Web', 'HTTP', 'DNS'],
      ['Backend', 'Node'],
    ]);
  });

  it('are none when the plan is empty', () => {
    expect(partsOf([])).toEqual([]);
  });

  it('are not made twice because of a capital letter', () => {
    expect(joinPart('backend', tasks)).toBe('Backend');
    expect(joinPart('Front', tasks)).toBe('Front');
  });
});

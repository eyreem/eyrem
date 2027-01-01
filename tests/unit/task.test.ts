import { cleanTitle, leftToday, pageOf, type Row, type Task } from '@/features/tasks/task';

const TODAY = '2026-12-31';

function task(title: string, over: Partial<Task> = {}): Task {
  return {
    id: title,
    title,
    dueDate: null,
    dueTime: null,
    planId: null,
    part: null,
    createdAt: '2026-12-01T08:00:00.000Z',
    completedAt: null,
    deletedAt: null,
    ...over,
  };
}

function say(row: Row): string {
  if (row.kind === 'task') return row.task.title;
  return row.kind === 'heading' ? `# ${row.section}` : `(${row.why})`;
}

const shown = (tasks: Task[], day = TODAY) => pageOf(tasks, day, TODAY).map(say);

describe('a title', () => {
  it('is one line, without useless spaces', () => {
    expect(cleanTitle('  Call \n  Omar ')).toBe('Call Omar');
    expect(cleanTitle('n3eyyet l Omar 📞')).toBe('n3eyyet l Omar 📞');
  });

  it('has 1 to 200 characters', () => {
    expect(cleanTitle('')).toBeNull();
    expect(cleanTitle(' \n ')).toBeNull();
    expect(cleanTitle('a'.repeat(200))).toHaveLength(200);
    expect(cleanTitle('a'.repeat(201))).toBeNull();
  });
});

describe('the page of a day', () => {
  const week = [
    task('someday'),
    task('tomorrow', { dueDate: '2027-01-01' }),
    task('now', { dueDate: TODAY }),
    task('yesterday', { dueDate: '2026-12-30' }),
    task('last week', { dueDate: '2026-12-24' }),
  ];

  it('of today starts with the late tasks, and ends with the ones without a day', () => {
    expect(shown(week)).toEqual([
      '# todo',
      'last week',
      'yesterday',
      'now',
      '# someday',
      'someday',
    ]);
  });

  it('of another day has only its own tasks', () => {
    expect(shown(week, '2027-01-01')).toEqual(['# todo', 'tomorrow']);
    expect(shown(week, '2026-12-30')).toEqual(['# todo', 'yesterday']);
  });

  it('follows the clock, then the tasks without an hour', () => {
    const at = (title: string, dueTime: string | null) => task(title, { dueDate: TODAY, dueTime });
    const tasks = [at('any time', null), at('evening', '18:00'), at('morning', '09:05')];

    expect(shown(tasks)).toEqual(['# todo', 'morning', 'evening', 'any time']);
  });

  it('keeps the order of writing when nothing else decides', () => {
    const second = task('second', { createdAt: '2026-12-02T08:00:00.000Z', dueDate: TODAY });
    expect(shown([second, task('first', { dueDate: TODAY })])).toEqual([
      '# todo',
      'first',
      'second',
    ]);
  });

  it('keeps a finished task on its day and on the day it was finished, the last one first', () => {
    const noon = (day: number) => new Date(2026, 11, day, 12).toISOString();
    const tasks = [
      task('late', { completedAt: noon(30), dueDate: '2026-12-29' }),
      task('early', { completedAt: noon(29), dueDate: '2026-12-30' }),
    ];

    expect(shown(tasks, '2026-12-30')).toEqual(['(finished)', '# completed', 'late', 'early']);
    expect(shown(tasks, '2026-12-29')).toEqual(['(finished)', '# completed', 'late', 'early']);
  });

  it('leaves a task without a day in its plan, until it has one', () => {
    const inPlan = { planId: 'plan', part: 'Backend' };
    const tasks = [task('someday', inPlan), task('now', { ...inPlan, dueDate: TODAY })];
    expect(shown(tasks)).toEqual(['# todo', 'now']);
  });

  it('says why nothing is left', () => {
    expect(shown([])).toEqual(['(new)']);
    expect(shown(week, '2027-01-02')).toEqual(['(empty)']);
    expect(shown([task('someday')])).toEqual(['(empty)', '# someday', 'someday']);
  });
});

describe('what is left today', () => {
  it('counts the late tasks, and names the first one of today', () => {
    const tasks = [
      task('late', { dueDate: '2026-12-30' }),
      task('evening', { dueDate: TODAY, dueTime: '18:00' }),
      task('morning', { dueDate: TODAY, dueTime: '09:05' }),
      task('someday'),
    ];
    expect(leftToday(tasks, TODAY)).toEqual({ count: 3, next: 'morning' });
  });

  it('names a late task when it is all there is', () => {
    const late = task('late', { dueDate: '2026-12-30' });
    expect(leftToday([late], TODAY)).toEqual({ count: 1, next: 'late' });
    expect(leftToday([task('someday')], TODAY)).toEqual({ count: 0, next: null });
  });
});

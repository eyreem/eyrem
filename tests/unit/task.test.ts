import { cleanTitle, rowsOf, type Task } from '@/features/tasks/task';

const TODAY = '2026-12-31';

function task(title: string, over: Partial<Task> = {}): Task {
  return {
    id: title,
    title,
    dueDate: null,
    createdAt: '2026-12-01T08:00:00.000Z',
    completedAt: null,
    deletedAt: null,
    ...over,
  };
}

const shown = (tasks: Task[], showDone = false) =>
  rowsOf(tasks, TODAY, showDone).map((row) =>
    row.kind === 'task' ? row.task.title : `${row.group} ${row.count}`,
  );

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

describe('the list', () => {
  it('has no heading when there is nothing', () => {
    expect(shown([])).toEqual([]);
  });

  it('puts each task in its group, the nearest day first', () => {
    const tasks = [
      task('someday'),
      task('next month', { dueDate: '2027-01-20' }),
      task('tomorrow', { dueDate: '2027-01-01' }),
      task('now', { dueDate: TODAY }),
      task('yesterday', { dueDate: '2026-12-30' }),
      task('last week', { dueDate: '2026-12-24' }),
    ];

    expect(shown(tasks)).toEqual([
      'late 2',
      'last week',
      'yesterday',
      'today 1',
      'now',
      'later 2',
      'tomorrow',
      'next month',
      'someday 1',
      'someday',
    ]);
  });

  it('keeps the order of writing for the same day', () => {
    const second = task('second', { createdAt: '2026-12-02T08:00:00.000Z' });
    expect(shown([second, task('first')])).toEqual(['someday 2', 'first', 'second']);
  });

  it('counts the done tasks, and shows them only when asked, the last one first', () => {
    const tasks = [
      task('old', { completedAt: '2026-12-30T10:00:00.000Z', dueDate: '2026-12-01' }),
      task('new', { completedAt: '2026-12-31T10:00:00.000Z' }),
    ];

    expect(shown(tasks)).toEqual(['done 2']);
    expect(shown(tasks, true)).toEqual(['done 2', 'new', 'old']);
  });
});

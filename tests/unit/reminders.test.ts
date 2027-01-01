import { planReminders } from '@/features/tasks/reminders';
import type { Task } from '@/features/tasks/task';

const NOW = new Date(2026, 11, 31, 10, 0);

function task(id: string, dueTime: string | null, over: Partial<Task> = {}): Task {
  return {
    id,
    title: `Do ${id}`,
    dueDate: '2026-12-31',
    dueTime,
    planId: null,
    part: null,
    createdAt: '2026-12-01T08:00:00.000Z',
    completedAt: null,
    deletedAt: null,
    ...over,
  };
}

const planned = (tasks: Task[]) => planReminders(tasks, NOW).map(({ taskId }) => taskId);

describe('the reminders', () => {
  it('say which task, and when', () => {
    expect(planReminders([task('a', '10:05')], NOW)).toEqual([
      { taskId: 'a', at: new Date(2026, 11, 31, 10, 5).getTime(), title: 'Do a', time: '10:05' },
    ]);
  });

  it('are only for open tasks with an hour to come', () => {
    const tasks = [
      task('no hour', null),
      task('over', '09:55'),
      task('right now', '10:00'),
      task('done', '11:00', { completedAt: '2026-12-31T08:00:00.000Z' }),
      task('to come', '11:00'),
    ];
    expect(planned(tasks)).toEqual(['to come']);
  });

  it('are the 50 nearest ones, because a phone keeps a limited number', () => {
    const far = task('far', '10:05', { dueDate: '2027-06-01' });
    const near = Array.from({ length: 50 }, (_, index) => task(`near ${index}`, '12:00'));

    expect(planned([far, ...near])).toHaveLength(50);
    expect(planned([far, ...near])).not.toContain('far');
  });
});

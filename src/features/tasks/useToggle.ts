import { Keyboard } from 'react-native';

import { useRobot } from '@/robot/RobotProvider';

import type { Task } from './task';
import { useTasks } from './TasksProvider';

/** The circle of a task: it finishes it, which makes Eyrem happy, or opens it again. */
export function useToggle() {
  const { finish, reopen } = useTasks();
  const { playWith } = useRobot();

  return async (task: Task) => {
    Keyboard.dismiss();
    if (task.completedAt) await reopen(task.id);
    else if (await finish(task.id)) playWith('cheer');
  };
}

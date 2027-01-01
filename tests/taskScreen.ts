import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { inTransaction } from '@/db/database';

export const button = (name: string | RegExp) => screen.getByRole('button', { name });
export const checkbox = (name: string) => screen.getByRole('checkbox', { name });
export const input = () => screen.getByLabelText('Task');

export async function open() {
  const app = await renderRouter('./src/app', { initialUrl: '/tasks' });
  await waitFor(() => expect(input()).toBeOnTheScreen());
  return app;
}

export async function write(title: string, day?: string) {
  await fireEvent.changeText(input(), title);
  if (day) await fireEvent.press(button(day));
  await fireEvent.press(button('Add the task'));
  await waitFor(() => expect(checkbox(title)).toBeOnTheScreen());
}

export const emptyTasks = () =>
  inTransaction((db) => db.execAsync('DELETE FROM tasks; DELETE FROM activity'));

export async function chooseHour(hour: string, minutes: string) {
  await fireEvent.press(button('Ring at…'));
  await fireEvent.press(button(`${hour} o’clock`));
  await fireEvent.press(button(`${hour}:${minutes}`));
}

/** Fixes the date to 31 December 2026 at 10:02. The clock of the timers stays real. */
export function fixDate() {
  jest.useFakeTimers({
    now: new Date(2026, 11, 31, 10, 2),
    doNotFake: [
      'cancelAnimationFrame',
      'cancelIdleCallback',
      'clearImmediate',
      'clearInterval',
      'clearTimeout',
      'hrtime',
      'nextTick',
      'performance',
      'queueMicrotask',
      'requestAnimationFrame',
      'requestIdleCallback',
      'setImmediate',
      'setInterval',
      'setTimeout',
    ],
  });
}

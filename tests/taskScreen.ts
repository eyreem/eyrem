import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';

import { inTransaction } from '@/db/database';
import { addDays, dayOf, longLabel } from '@/features/tasks/day';

export const button = (name: string | RegExp) => screen.getByRole('button', { name });
export const heading = (name: string) => screen.getByRole('heading', { name });
/** A day of the week on the screen. */
export const weekday = (name: string | RegExp) => screen.getByRole('radio', { name });
export const checkbox = (name: string) => screen.getByRole('checkbox', { name });
export const input = () => screen.getByLabelText('Task');

export async function open() {
  const app = await renderRouter('./src/app', { initialUrl: '/tasks' });
  await waitFor(() => expect(input()).toBeOnTheScreen());
  return app;
}

/** Goes to tomorrow with the calendar. On the last day of a month it is a page further. */
export async function goToTomorrow() {
  await fireEvent.press(button('Pick a day'));
  const tomorrow = longLabel(addDays(dayOf(new Date()), 1));
  if (!screen.queryByRole('button', { name: tomorrow })) {
    await fireEvent.press(button('Month after'));
  }
  await fireEvent.press(button(tomorrow));
}

export async function write(title: string) {
  await fireEvent.changeText(input(), title);
  await fireEvent.press(button('Add the task'));
  await waitFor(() => expect(checkbox(title)).toBeOnTheScreen());
}

export const emptyPhone = () =>
  inTransaction((db) =>
    db.execAsync(
      `DELETE FROM tasks; DELETE FROM plans; DELETE FROM notes; DELETE FROM activity;
       DELETE FROM messages`,
    ),
  );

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

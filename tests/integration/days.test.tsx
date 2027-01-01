import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { screen } from 'expo-router/testing-library';
import { AppState } from 'react-native';

import {
  button,
  checkbox,
  emptyTasks,
  fixDate,
  goToTomorrow,
  heading,
  input,
  open,
  weekday,
  write,
} from '../taskScreen';

// The phone says Thursday 31 December 2026.
beforeEach(async () => {
  fixDate();
  await emptyTasks();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it('opens on today, in its week', async () => {
  await open();
  expect(heading('Today')).toBeOnTheScreen();
  expect(screen.getByText('Thursday 31 December')).toBeOnTheScreen();
  expect(screen.getAllByRole('radio')).toHaveLength(7);
  expect(weekday(/^Thursday,? 31 December 2026$/)).toBeChecked();
});

it('goes to a day of the week with one tap, and back', async () => {
  await open();
  await write('Buy bread');
  await fireEvent.press(weekday(/^Saturday/));
  expect(heading('Saturday')).toBeOnTheScreen();
  expect(screen.getByText('2 January 2027')).toBeOnTheScreen();
  expect(screen.getByText('Nothing planned')).toBeOnTheScreen();
  expect(screen.queryByRole('checkbox')).toBeNull();

  await fireEvent.press(weekday(/^Thursday/));
  expect(heading('Today')).toBeOnTheScreen();
  expect(checkbox('Buy bread')).toBeOnTheScreen();
});

it('writes a new task on the day of the page, and marks that day', async () => {
  await open();
  await fireEvent.press(weekday(/^Saturday/));
  expect(input()).toHaveProp('placeholder', 'Add to Sat 2');
  await write('Call Omar');

  await fireEvent.press(weekday(/^Thursday/));
  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(weekday(/^Saturday.*, something to do$/)).toBeOnTheScreen();
  expect(weekday(/^Friday,? 1 January 2027$/)).toBeOnTheScreen();

  await fireEvent.press(weekday(/^Saturday/));
  await fireEvent.press(checkbox('Call Omar'));
  await waitFor(() => expect(weekday(/^Saturday,? 2 January 2027$/)).toBeOnTheScreen());
});

it('writes for today from a day that is over, and shows it there', async () => {
  await open();
  await fireEvent.press(weekday(/^Monday/));
  expect(input()).toHaveProp('placeholder', 'Add a task');
  await write('Call Omar');
  expect(heading('Today')).toBeOnTheScreen();
});

it('goes to any day with the calendar, also a day that is over', async () => {
  await open();
  await fireEvent.press(button('Pick a day'));
  await fireEvent.press(button('Month after'));
  await fireEvent.press(button('Month after'));
  await fireEvent.press(button(/ 15 February/));
  expect(heading('Monday')).toBeOnTheScreen();
  expect(weekday(/ 15 February/)).toBeChecked();

  await fireEvent.press(button('Pick a day'));
  await fireEvent.press(button('Month before'));
  await fireEvent.press(button('Month before'));
  await fireEvent.press(button('Month before'));
  await fireEvent.press(button(/ 20 November/));
  expect(screen.getByText('20 November')).toBeOnTheScreen();
});

it('keeps a late task on the page of today, with its day', async () => {
  const { unmount } = await open();
  await goToTomorrow();
  await write('Call Omar');
  await unmount();

  jest.setSystemTime(new Date(2027, 0, 3, 12, 0));
  await open();
  expect(heading('Today')).toBeOnTheScreen();
  expect(button('Change Call Omar, Fri 1')).toBeOnTheScreen();
});

it('follows a task that moves to another day', async () => {
  await open();
  await write('Call Omar');
  await fireEvent.press(button('Change Call Omar'));
  // The week would be a second way to say a day.
  expect(screen.queryByRole('radio')).toBeNull();

  await fireEvent.press(button('Today'));
  expect(button(/^Wednesday,? 30 December 2026$/)).toBeDisabled();
  expect(screen.queryByRole('button', { name: 'Month before' })).toBeNull();
  await fireEvent.press(button('Month after'));
  await fireEvent.press(button(/ 4 January/));
  await fireEvent.press(button('Save the task'));

  await waitFor(() => expect(heading('Monday')).toBeOnTheScreen());
  expect(checkbox('Call Omar')).toBeOnTheScreen();
});

it('stays on the day when only the words change', async () => {
  await open();
  await fireEvent.press(weekday(/^Saturday/));
  await write('Call Omar');
  await fireEvent.press(button('Change Call Omar'));
  await fireEvent.changeText(input(), 'Call Sara');
  await fireEvent.press(button('Save the task'));

  await waitFor(() => expect(checkbox('Call Sara')).toBeOnTheScreen());
  expect(heading('Saturday')).toBeOnTheScreen();
});

it('follows today past midnight, unless another day was picked', async () => {
  const listen = jest.spyOn(AppState, 'addEventListener');
  await open();
  const comeBack = () =>
    act(async () => {
      for (const [event, listener] of listen.mock.calls) if (event === 'change') listener('active');
    });

  jest.setSystemTime(new Date(2027, 0, 1, 8, 0));
  await comeBack();
  expect(screen.getByText('Friday 1 January')).toBeOnTheScreen();

  await fireEvent.press(weekday(/^Sunday/));
  jest.setSystemTime(new Date(2027, 0, 2, 8, 0));
  await comeBack();
  expect(heading('Tomorrow')).toBeOnTheScreen();
  expect(screen.getByText('Sunday 3 January')).toBeOnTheScreen();
});

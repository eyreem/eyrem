import { fireEvent, waitFor } from '@testing-library/react-native';
import { screen } from 'expo-router/testing-library';

import { longLabel } from '@/features/tasks/day';

import {
  button,
  checkbox,
  chooseHour,
  chooseTomorrow,
  emptyTasks,
  fixDate,
  input,
  open,
  tapTomorrow,
  write,
} from '../taskScreen';

beforeEach(async () => {
  fixDate();
  await emptyTasks();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('a task with an hour', () => {
  it('shows it in the list, and the form is empty again', async () => {
    await open();
    await chooseTomorrow();
    await chooseHour('09', '05');
    await write('Call Omar');

    expect(button('Change Call Omar, Tomorrow, 09:05')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: '09:05' })).toBeNull();
  });

  it('loses its hour with its day', async () => {
    await open();
    await chooseTomorrow();
    await chooseHour('09', '05');
    await fireEvent.press(button('Tomorrow'));
    await tapTomorrow();
    expect(screen.queryByRole('button', { name: '09:05' })).toBeNull();

    await chooseTomorrow();
    await write('Call Omar');
    expect(button('Change Call Omar, Tomorrow')).toBeOnTheScreen();
  });
});

describe('the bell in the field', () => {
  it('means today when no day is chosen', async () => {
    await open();
    await fireEvent.press(button('Ring at…'));
    expect(button('09 o’clock')).toBeDisabled();
    await fireEvent.press(button('18 o’clock'));
    await fireEvent.press(button('18:30'));

    expect(button('Today')).toBeSelected();
    await write('Call Omar');
    expect(button('Change Call Omar, 18:30')).toBeOnTheScreen();
  });

  it('takes the hour away with a second tap, and keeps the day', async () => {
    await open();
    await chooseTomorrow();
    await chooseHour('09', '05');
    await fireEvent.press(button('09:05'));

    expect(button('Ring at…')).toBeOnTheScreen();
    expect(button('Tomorrow')).toBeSelected();
  });

  it('keeps its hour when the task moves to another day', async () => {
    await open();
    await chooseTomorrow();
    await chooseHour('09', '05');
    await fireEvent.press(button('Tomorrow'));
    await fireEvent.press(button(longLabel('2027-01-04')));

    await write('Call Omar');
    expect(button('Change Call Omar, Monday, 09:05')).toBeOnTheScreen();
  });
});

describe('an hour that is over', () => {
  it('cannot be picked today', async () => {
    await open();
    await fireEvent.press(button('Today'));
    await fireEvent.press(button('Ring at…'));
    expect(button('09 o’clock')).toBeDisabled();

    await fireEvent.press(button('10 o’clock'));
    expect(button('10:00')).toBeDisabled();
    expect(button('10:05')).toBeEnabled();
  });

  it('is refused when the day changes after, and nothing is lost', async () => {
    await open();
    await fireEvent.changeText(input(), 'Call Omar');
    await chooseTomorrow();
    await chooseHour('09', '05');
    await fireEvent.press(button('Today'));
    await fireEvent.press(button('Add the task'));

    await waitFor(() => expect(screen.getByText(/already over/)).toBeOnTheScreen());
    expect(input()).toHaveDisplayValue('Call Omar');
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('does not stop the person from changing the words of a late task', async () => {
    await open();
    await chooseTomorrow();
    await chooseHour('09', '05');
    await write('Call Omar');
    jest.setSystemTime(new Date(2027, 0, 1, 12, 0));

    await fireEvent.press(button(/^Change Call Omar/));
    await fireEvent.changeText(input(), 'Call Sara');
    await fireEvent.press(button('Save the task'));
    await waitFor(() => expect(checkbox('Call Sara')).toBeOnTheScreen());
  });
});

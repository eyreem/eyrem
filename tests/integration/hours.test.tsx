import { fireEvent, waitFor } from '@testing-library/react-native';
import { screen } from 'expo-router/testing-library';

import {
  button,
  checkbox,
  chooseHour,
  emptyTasks,
  fixDate,
  input,
  open,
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
    await fireEvent.press(button('Tomorrow'));
    await chooseHour('09', '05');
    await write('Call Omar');

    expect(button('Change Call Omar, Tomorrow, 09:05')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: '09:05' })).toBeNull();
  });

  it('loses its hour with its day', async () => {
    await open();
    await fireEvent.press(button('Tomorrow'));
    await chooseHour('09', '05');
    await fireEvent.press(button('Tomorrow'));
    expect(screen.queryByRole('button', { name: '09:05' })).toBeNull();

    await write('Call Omar', 'Tomorrow');
    expect(button('Change Call Omar, Tomorrow')).toBeOnTheScreen();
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
    await fireEvent.press(button('Tomorrow'));
    await chooseHour('09', '05');
    await fireEvent.press(button('Today'));
    await fireEvent.press(button('Add the task'));

    await waitFor(() => expect(screen.getByText(/already over/)).toBeOnTheScreen());
    expect(input()).toHaveDisplayValue('Call Omar');
    expect(screen.queryByRole('checkbox')).toBeNull();
  });

  it('does not stop the person from changing the words of a late task', async () => {
    await open();
    await fireEvent.press(button('Tomorrow'));
    await chooseHour('09', '05');
    await write('Call Omar');
    jest.setSystemTime(new Date(2027, 0, 1, 12, 0));

    await fireEvent.press(button(/^Change Call Omar/));
    await fireEvent.changeText(input(), 'Call Sara');
    await fireEvent.press(button('Save the task'));
    await waitFor(() => expect(checkbox('Call Sara')).toBeOnTheScreen());
  });
});

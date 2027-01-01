import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { openDatabaseAsync } from 'expo-sqlite';
import { renderRouter, screen } from 'expo-router/testing-library';
import { BackHandler, Keyboard, TextInput } from 'react-native';

import { inTransaction } from '@/db/database';

import {
  button,
  checkbox,
  chooseTomorrow,
  emptyTasks,
  input,
  open,
  tapTomorrow,
  write,
} from '../taskScreen';

beforeEach(emptyTasks);

afterEach(() => {
  jest.restoreAllMocks();
});

it('invites to write when there is nothing', async () => {
  await open();
  expect(screen.getByText(/Nothing to do yet/)).toBeOnTheScreen();
});

it('keeps a new task after a restart', async () => {
  const { unmount } = await open();
  await chooseTomorrow();
  await write('Call Omar');
  expect(screen.getByRole('heading', { name: 'Later' })).toBeOnTheScreen();
  expect(input()).toHaveDisplayValue('');

  await unmount();
  await open();
  await waitFor(() => expect(checkbox('Call Omar')).toBeOnTheScreen());
});

it('shows which day is chosen, one at most', async () => {
  await open();
  await fireEvent.press(button('Today'));
  expect(button('Today')).toBeSelected();

  await chooseTomorrow();
  expect(button('Today')).not.toBeSelected();
  expect(button('Tomorrow')).toBeSelected();

  await fireEvent.press(button('Tomorrow'));
  await tapTomorrow();
  expect(button('Pick a day')).not.toBeSelected();
  expect(button('Today')).not.toBeSelected();
});

it('adds once when the button is tapped twice', async () => {
  await open();
  await fireEvent.changeText(input(), 'Call Omar');
  const add = button('Add the task');
  await act(async () => {
    const tap = add.props.onClick as (event: object) => void;
    tap({});
    tap({});
  });

  await waitFor(() => expect(screen.getByText('Task added')).toBeOnTheScreen());
  expect(screen.getAllByRole('checkbox')).toHaveLength(1);
});

it('does not add a task without words', async () => {
  await open();
  await fireEvent.changeText(input(), '   ');
  await fireEvent.press(button('Add the task'));

  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(screen.queryByText('Task added')).toBeNull();
});

// React Native ignores `focus` on a field that never let go, so the + button seemed broken.
it('lets go of the field when the phone hides the keyboard', async () => {
  const listen = jest.spyOn(Keyboard, 'addListener');
  const blur = jest.spyOn(TextInput.prototype as { blur: () => void }, 'blur');
  await open();

  const onHide = listen.mock.calls.findLast(([event]) => event === 'keyboardDidHide')?.[1];
  expect(blur).not.toHaveBeenCalled();
  (onHide as () => void)();
  expect(blur).toHaveBeenCalledTimes(1);
});

describe('the keyboard', () => {
  it('closes once the task is added, with the button or with its own Done key', async () => {
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    await open();
    await write('Call Omar');
    expect(dismiss).toHaveBeenCalledTimes(1);

    await fireEvent.changeText(input(), 'Call Sara');
    await fireEvent(input(), 'submitEditing');
    await waitFor(() => expect(checkbox('Call Sara')).toBeOnTheScreen());
    expect(dismiss).toHaveBeenCalledTimes(2);
  });

  it('closes with its Done key when nothing is written, and opens with the button', async () => {
    const focus = jest.spyOn(TextInput.prototype as { focus: () => void }, 'focus');
    // React Native's test setup shares this mock, so it still counts the tests before.
    focus.mockClear();
    await open();
    // Any other value keeps the keyboard open after Done.
    expect(input()).not.toHaveProp('submitBehavior');
    await fireEvent(input(), 'submitEditing');
    expect(focus).not.toHaveBeenCalled();

    await fireEvent.press(button('Add the task'));
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('closes when a task is ticked', async () => {
    await open();
    await write('Call Omar');
    const dismiss = jest.spyOn(Keyboard, 'dismiss');
    await fireEvent.press(checkbox('Call Omar'));
    expect(dismiss).toHaveBeenCalledTimes(1);
  });
});

it('finishes a task, keeps it as a history, and takes it back', async () => {
  await open();
  await fireEvent.press(button('Today'));
  await write('Call Omar');
  await fireEvent.press(checkbox('Call Omar'));

  await waitFor(() => expect(screen.getByRole('heading', { name: 'Done' })).toBeOnTheScreen());
  expect(checkbox('Call Omar')).toBeChecked();
  expect(screen.getByText('Finished today')).toBeOnTheScreen();

  await fireEvent.press(button('Undo'));
  await waitFor(() => expect(checkbox('Call Omar')).not.toBeChecked());
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
});

it('opens a done task again', async () => {
  await open();
  await write('Call Omar');
  await fireEvent.press(checkbox('Call Omar'));
  await waitFor(() => expect(checkbox('Call Omar')).toBeChecked());

  await fireEvent.press(checkbox('Call Omar'));
  await waitFor(() => expect(screen.getByText('Task open again')).toBeOnTheScreen());
  expect(checkbox('Call Omar')).not.toBeChecked();
});

it('changes the words and the day', async () => {
  await open();
  await fireEvent.press(button('Today'));
  await write('Call Omar');
  await fireEvent.press(button('Change Call Omar'));
  expect(input()).toHaveDisplayValue('Call Omar');

  await fireEvent.changeText(input(), 'Call Sara');
  await fireEvent.press(button('Today'));
  await fireEvent.press(button('Save the task'));

  await waitFor(() => expect(checkbox('Call Sara')).toBeOnTheScreen());
  expect(screen.getByRole('heading', { name: 'No date' })).toBeOnTheScreen();
  expect(button('Add the task')).toBeOnTheScreen();
});

it('removes a task, and brings it back', async () => {
  await open();
  await write('Call Omar');
  await fireEvent.press(button('Change Call Omar'));
  await fireEvent.press(button('Remove'));
  await waitFor(() => expect(screen.getByText('Task removed')).toBeOnTheScreen());
  expect(screen.queryByRole('checkbox')).toBeNull();

  await fireEvent.press(button('Undo'));
  await waitFor(() => expect(checkbox('Call Omar')).toBeOnTheScreen());
});

it('leaves a change with the back button of the phone, without saving', async () => {
  const listen = jest.spyOn(BackHandler, 'addEventListener');
  await open();
  await write('Call Omar');
  await fireEvent.press(button('Change Call Omar'));
  await fireEvent.changeText(input(), 'Something else');

  const pressBack = listen.mock.calls.at(-1)?.[1] as () => boolean;
  await act(async () => expect(pressBack()).toBe(true));

  await waitFor(() => expect(button('Add the task')).toBeOnTheScreen());
  expect(checkbox('Call Omar')).toBeOnTheScreen();
  expect(screen).toHavePathname('/tasks');
});

it('picks a day in another month', async () => {
  await open();
  await fireEvent.press(button('Pick a day'));
  await fireEvent.press(button('Month after'));
  await fireEvent.press(button('Month after'));
  await fireEvent.press(button(/ 15 /));
  await write('Pay the rent');

  expect(button(/^Change Pay the rent, 15 /)).toBeOnTheScreen();
});

it('keeps what was written when saving fails', async () => {
  const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  await open();
  await inTransaction((db) => db.execAsync('ALTER TABLE activity RENAME TO lost'));
  await fireEvent.changeText(input(), 'Call Omar');
  await fireEvent.press(button('Add the task'));

  await waitFor(() => expect(screen.getByText(/This was not saved/)).toBeOnTheScreen());
  expect(input()).toHaveDisplayValue('Call Omar');
  expect(screen.queryByRole('checkbox')).toBeNull();
  expect(warn).toHaveBeenCalledTimes(1);

  await inTransaction((db) => db.execAsync('ALTER TABLE lost RENAME TO activity'));
  await fireEvent.press(button('Add the task'));
  await waitFor(() => expect(checkbox('Call Omar')).toBeOnTheScreen());
});

it('offers to try again when the tasks cannot be opened', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  await inTransaction((db) => db.execAsync('ALTER TABLE tasks RENAME TO lost'));
  await renderRouter('./src/app', { initialUrl: '/tasks' });
  await waitFor(() => expect(screen.getByText(/could not be opened/)).toBeOnTheScreen());

  await inTransaction((db) => db.execAsync('ALTER TABLE lost RENAME TO tasks'));
  await fireEvent.press(button('Try again'));
  await waitFor(() => expect(input()).toBeOnTheScreen());
  expect(openDatabaseAsync).toHaveBeenCalledTimes(1);
});

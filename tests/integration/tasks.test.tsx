import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { openDatabaseAsync } from 'expo-sqlite';
import { renderRouter, screen } from 'expo-router/testing-library';
import { BackHandler, Dimensions, Keyboard, TextInput } from 'react-native';

import { inTransaction } from '@/db/database';

import {
  button,
  checkbox,
  emptyPhone,
  goToTomorrow,
  heading,
  input,
  open,
  write,
} from '../taskScreen';

/** What the phone says when its keyboard opens or closes. */
async function keyboard(listen: jest.SpyInstance, happened: string) {
  await act(async () => {
    for (const [event, listener] of listen.mock.calls) if (event === happened) listener();
  });
}

beforeEach(emptyPhone);

afterEach(() => {
  jest.restoreAllMocks();
});

it('invites to write when there is nothing', async () => {
  await open();
  expect(screen.getByText(/Nothing to do yet/)).toBeOnTheScreen();
});

it('keeps a new task after a restart, on its day', async () => {
  const { unmount } = await open();
  await goToTomorrow();
  await write('Call Omar');
  expect(heading('Tomorrow')).toBeOnTheScreen();
  expect(input()).toHaveDisplayValue('');

  await unmount();
  await open();
  expect(heading('Today')).toBeOnTheScreen();
  expect(screen.queryByRole('checkbox')).toBeNull();
  await goToTomorrow();
  await waitFor(() => expect(checkbox('Call Omar')).toBeOnTheScreen());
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

  expect(blur).not.toHaveBeenCalled();
  await keyboard(listen, 'keyboardDidHide');
  expect(blur).toHaveBeenCalledTimes(1);
});

describe('the keyboard', () => {
  it('takes the place of the bar below while it is open', async () => {
    const listen = jest.spyOn(Keyboard, 'addListener');
    await open();
    expect(screen.getByRole('tab', { name: 'Tasks' })).toBeSelected();

    await keyboard(listen, 'keyboardDidShow');
    expect(screen.queryByRole('tab')).toBeNull();
    expect(heading('Today')).toBeOnTheScreen();
    await keyboard(listen, 'keyboardDidHide');
    expect(screen.getByRole('tab', { name: 'Plans' })).toBeOnTheScreen();
  });

  it('also takes the place of the title on a short screen', async () => {
    const window = Dimensions.get('window');
    Dimensions.set({ window: { ...window, width: 360, height: 640 } });
    const listen = jest.spyOn(Keyboard, 'addListener');
    await open();
    expect(heading('Today')).toBeOnTheScreen();

    await keyboard(listen, 'keyboardDidShow');
    expect(screen.queryByRole('heading', { name: 'Today' })).toBeNull();
    expect(input()).toBeOnTheScreen();
    await act(async () => Dimensions.set({ window }));
  });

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
  await write('Call Omar');
  await fireEvent.press(checkbox('Call Omar'));

  await waitFor(() => expect(heading('Completed')).toBeOnTheScreen());
  expect(checkbox('Call Omar')).toBeChecked();
  expect(screen.getByText('All done')).toBeOnTheScreen();

  await fireEvent.press(button('Undo'));
  await waitFor(() => expect(checkbox('Call Omar')).not.toBeChecked());
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();

  await fireEvent.press(button('Redo'));
  await waitFor(() => expect(checkbox('Call Omar')).toBeChecked());
  expect(button('Undo')).toBeOnTheScreen();
});

it('tells the home what is left, and forgets Undo there', async () => {
  await open();
  await write('Call Omar');
  await fireEvent.press(button('Back'));
  expect(screen).toHavePathname('/');
  expect(screen.getByText('One thing left today. Next: Call Omar.')).toBeOnTheScreen();

  await act(async () => router.push('/tasks'));
  expect(checkbox('Call Omar')).toBeOnTheScreen();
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
  await write('Call Omar');
  await fireEvent.press(button('Change Call Omar'));
  expect(input()).toHaveDisplayValue('Call Omar');

  await fireEvent.changeText(input(), 'Call Sara');
  expect(button('Today')).toBeSelected();
  await fireEvent.press(button('Any day'));
  expect(button('Any day')).toBeSelected();
  await fireEvent.press(button('Save the task'));

  await waitFor(() => expect(checkbox('Call Sara')).toBeOnTheScreen());
  expect(heading('Any day')).toBeOnTheScreen();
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

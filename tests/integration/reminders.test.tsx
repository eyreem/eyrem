import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { AppState, Linking } from 'react-native';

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
import { phone } from '../testNotifications';

const TOMORROW_9_05 = new Date(2027, 0, 1, 9, 5);

/** Writes a task for tomorrow at 09:05, and waits until the phone knows it. */
async function writeWithHour(title: string) {
  await fireEvent.press(button('Tomorrow'));
  await chooseHour('09', '05');
  await write(title);
  await waitFor(() => expect(phone.rings()).toContainEqual([title, TOMORROW_9_05]));
}

/** The person leaves the app, then comes back. */
async function comeBack(listen: jest.SpyInstance) {
  await act(async () => {
    for (const [event, listener] of listen.mock.calls) if (event === 'change') listener('active');
  });
}

beforeEach(async () => {
  fixDate();
  phone.reset();
  await emptyTasks();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('a task with an hour', () => {
  it('rings at that hour', async () => {
    await open();
    await writeWithHour('Call Omar');

    expect(phone.rings()).toEqual([['Call Omar', TOMORROW_9_05]]);
  });

  it('stops ringing when it is done, and rings again after Undo', async () => {
    await open();
    await writeWithHour('Call Omar');

    await fireEvent.press(checkbox('Call Omar'));
    await waitFor(() => expect(phone.rings()).toEqual([]));

    await fireEvent.press(button('Undo'));
    await waitFor(() => expect(phone.rings()).toEqual([['Call Omar', TOMORROW_9_05]]));
  });

  it('stops ringing when it is removed', async () => {
    await open();
    await writeWithHour('Call Omar');

    await fireEvent.press(button(/^Change Call Omar/));
    await fireEvent.press(button('Remove'));
    await waitFor(() => expect(phone.rings()).toEqual([]));
  });

  it('rings once, at the new hour with the new words, when it changes', async () => {
    await open();
    await writeWithHour('Call Omar');

    await fireEvent.press(button(/^Change Call Omar/));
    await fireEvent.changeText(input(), 'Call Sara');
    await fireEvent.press(button('09:05'));
    await chooseHour('18', '30');
    await fireEvent.press(button('Save the task'));

    await waitFor(() =>
      expect(phone.rings()).toEqual([['Call Sara', new Date(2027, 0, 1, 18, 30)]]),
    );
  });

  it('rings with the new words when only the words change', async () => {
    await open();
    await writeWithHour('Call Omar');

    await fireEvent.press(button(/^Change Call Omar/));
    await fireEvent.changeText(input(), 'Call Sara');
    await fireEvent.press(button('Save the task'));
    await waitFor(() => expect(phone.rings()).toEqual([['Call Sara', TOMORROW_9_05]]));
  });
});

describe('the permission to ring', () => {
  it('is asked with the first hour, never before', async () => {
    await open();
    await write('Buy bread', 'Tomorrow');
    expect(phone.timesAsked).toBe(0);

    await writeWithHour('Call Omar');
    await waitFor(() => expect(phone.timesAsked).toBe(1));
    await writeWithHour('Call Sara');
    expect(phone.timesAsked).toBe(1);
    expect(screen.queryByText(/ring/)).toBeNull();
  });

  it('can be given later, when it was refused', async () => {
    phone.answer = false;
    await open();
    await writeWithHour('Call Omar');
    await waitFor(() => expect(screen.getByText(/Notifications are off/)).toBeOnTheScreen());

    phone.answer = true;
    await fireEvent.press(button('Allow'));
    await waitFor(() => expect(screen.queryByText(/Notifications are off/)).toBeNull());
  });

  it('is given in the settings, when the phone does not ask any more', async () => {
    const settings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    const listen = jest.spyOn(AppState, 'addEventListener');
    Object.assign(phone, { canAsk: false });
    await open();
    await writeWithHour('Call Omar');
    await waitFor(() => expect(button('Allow')).toBeOnTheScreen());
    await fireEvent.press(button('Allow'));
    expect(settings).toHaveBeenCalledTimes(1);

    phone.allowed = true;
    await comeBack(listen);
    await waitFor(() => expect(screen.queryByText(/Notifications are off/)).toBeNull());
  });

  it('says when Android may ring late, and repairs it', async () => {
    Object.assign(phone, { allowed: true, exact: false });
    await open();
    await writeWithHour('Call Omar');
    expect(screen.getByText(/a few minutes late/)).toBeOnTheScreen();

    await fireEvent.press(button('Be on time'));
    await waitFor(() => expect(screen.queryByText(/a few minutes late/)).toBeNull());
  });

  it('offers nothing when the person cannot repair it', async () => {
    Object.assign(phone, { allowed: true, exact: false, canAskExact: false });
    await open();
    await writeWithHour('Call Omar');

    expect(screen.getByText(/On this phone/)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: 'Be on time' })).toBeNull();
  });
});

it('says that a task may not ring when the phone refuses it', async () => {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  phone.broken = true;
  await open();
  await fireEvent.press(button('Tomorrow'));
  await chooseHour('09', '05');
  await write('Call Omar');

  await waitFor(() => expect(screen.getByText(/could not set the reminders/)).toBeOnTheScreen());
});

it('repairs the waiting notifications each time the person comes back', async () => {
  const listen = jest.spyOn(AppState, 'addEventListener');
  await open();
  await writeWithHour('Call Omar');
  const [known] = [...phone.waiting.values()];
  if (!known) throw new Error('Nothing is waiting');

  phone.waiting.clear();
  phone.waiting.set('forgotten', { ...known, identifier: 'forgotten' });
  await comeBack(listen);

  await waitFor(() => expect([...phone.waiting.keys()]).toEqual([known.identifier]));
});

describe('a tap on a reminder', () => {
  it('opens the tasks, from inside the app', async () => {
    await renderRouter('./src/app');
    await act(async () => phone.tap());
    expect(screen).toHavePathname('/tasks');
  });

  it('opens the tasks when it is what started the app, and counts once', async () => {
    phone.tap();
    const { unmount } = await renderRouter('./src/app');
    expect(screen).toHavePathname('/tasks');

    await unmount();
    await renderRouter('./src/app');
    expect(screen).toHavePathname('/');
  });
});

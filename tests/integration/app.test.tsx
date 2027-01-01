import { act, fireEvent } from '@testing-library/react-native';
import { renderRouter, screen, testRouter } from 'expo-router/testing-library';
import { Text, useColorScheme } from 'react-native';

const APP = './src/app';
const MIDNIGHT_TEXT = '#fdf7ea';
const DAYLIGHT_TEXT = '#14163a';
const MULBERRY_TEXT = '#f7e9e2';

// React Native's test setup replaces this hook with a mock.
const phoneLook = jest.mocked(useColorScheme);

beforeEach(() => {
  jest.useFakeTimers();
  localStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  phoneLook.mockReturnValue('light');
});

async function wait(ms: number) {
  await act(async () => jest.advanceTimersByTime(ms));
}

const greeting = (name: string | RegExp = /^Good /) => screen.getByRole('heading', { name });
const door = (name: RegExp) => screen.getByRole('button', { name });

describe('home', () => {
  it('shows the robot and the four topics', async () => {
    await renderRouter(APP);

    expect(greeting()).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Eyrem, the robot' })).toBeOnTheScreen();
    for (const topic of [/^Gmail/, /^Messages/, /^Notes/, /^Tasks/]) {
      expect(door(topic)).toBeOnTheScreen();
    }
  });

  it('answers when the robot is tapped', async () => {
    await renderRouter(APP);
    await fireEvent.press(screen.getByRole('button', { name: 'Eyrem, the robot' }));

    expect(greeting('Hey! That tickles.')).toBeOnTheScreen();
  });

  it('turns the crazy mode on and off', async () => {
    await renderRouter(APP);
    const crazy = screen.getByRole('switch', { name: 'Crazy mode' });

    await fireEvent.press(crazy);
    expect(crazy).toBeChecked();
    expect(greeting('Oh, it’s ON.')).toBeOnTheScreen();

    await fireEvent.press(crazy);
    expect(crazy).not.toBeChecked();
    expect(greeting()).toBeOnTheScreen();
  });
});

describe('topics', () => {
  it('goes into a topic and back', async () => {
    await renderRouter(APP);
    await fireEvent.press(door(/^Tasks/));
    await wait(600);

    expect(screen).toHavePathname('/tasks');
    expect(screen.getByRole('heading', { name: 'Today' })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(screen).toHavePathname('/');
  });

  it('opens a topic once when it is tapped twice', async () => {
    await renderRouter(APP);
    await fireEvent.press(door(/^Notes/));
    await fireEvent.press(door(/^Tasks/));
    await wait(600);
    expect(screen).toHavePathname('/notes');

    await testRouter.back();
    expect(screen).toHavePathname('/');
    expect(testRouter.canGoBack()).toBe(false);
  });
});

describe('look', () => {
  it.each([
    ['light', DAYLIGHT_TEXT],
    ['dark', MIDNIGHT_TEXT],
  ] as const)('follows the %s setting of the phone', async (scheme, color) => {
    phoneLook.mockReturnValue(scheme);
    await renderRouter(APP);

    expect(greeting()).toHaveStyle({ color });
  });

  it.each([
    ['Midnight', MIDNIGHT_TEXT],
    ['Mulberry', MULBERRY_TEXT],
  ])('can be %s, and is remembered', async (name, color) => {
    const { unmount } = await renderRouter(APP);
    await fireEvent.press(screen.getByRole('button', { name: 'Change the colours' }));
    await fireEvent.press(screen.getByText(name));

    expect(greeting()).toHaveStyle({ color });
    expect(screen.queryByText(name)).toBeNull();

    await unmount();
    await renderRouter(APP);
    expect(greeting()).toHaveStyle({ color });
    await fireEvent.press(screen.getByRole('button', { name: 'Change the colours' }));
    expect(screen.getByRole('radio', { checked: true, name })).toBeOnTheScreen();
  });

  it('ignores a saved value it does not know', async () => {
    localStorage.setItem('look', 'toString');
    await renderRouter(APP);

    expect(greeting()).toHaveStyle({ color: DAYLIGHT_TEXT });
  });

  it('still opens and changes when the storage of the phone fails', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const broken = () => {
      throw new Error('disk full');
    };
    jest.spyOn(localStorage, 'getItem').mockImplementation(broken);
    jest.spyOn(localStorage, 'setItem').mockImplementation(broken);

    await renderRouter(APP);
    await fireEvent.press(screen.getByRole('button', { name: 'Change the colours' }));
    await fireEvent.press(screen.getByText('Midnight'));

    expect(greeting()).toHaveStyle({ color: MIDNIGHT_TEXT });
    expect(warn).toHaveBeenCalledTimes(2);
  });
});

it.each(['/no/such/screen?id=1', '/nothing', '/toString'])(
  'opens the home screen for the unknown link %s',
  async (initialUrl) => {
    await renderRouter(APP, { initialUrl });

    expect(screen).toHavePathname('/');
    expect(greeting()).toBeOnTheScreen();
    expect(testRouter.canGoBack()).toBe(false);
  },
);

it('offers to try again after a crash, without showing the technical error', async () => {
  // React reports the crash in the console. It is expected here.
  jest.spyOn(console, 'error').mockImplementation(() => {});
  let broken = true;
  function UnstableHome() {
    if (broken) throw new Error('private detail');
    return <Text>Working again</Text>;
  }

  await renderRouter({ appDir: APP, overrides: { index: UnstableHome } });

  expect(screen.getByRole('header', { name: 'Something went wrong' })).toBeOnTheScreen();
  expect(screen.queryByText(/private detail/)).toBeNull();

  broken = false;
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));

  expect(screen.getByText('Working again')).toBeOnTheScreen();
});

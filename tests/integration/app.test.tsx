import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Text, useColorScheme } from 'react-native';

const APP = './src/app';
const MIDNIGHT_TEXT = '#ece0d7';
const DAYLIGHT_TEXT = '#3b2935';

// React Native's test setup replaces this hook with a mock.
const phoneLook = jest.mocked(useColorScheme);

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  jest.restoreAllMocks();
  phoneLook.mockReturnValue('light');
});

const brand = () => screen.getByText('Eyrem');

it('opens on the home screen', async () => {
  await renderRouter(APP);

  expect(screen).toHavePathname('/');
  expect(brand()).toBeOnTheScreen();
});

describe('look', () => {
  it.each([
    ['light', DAYLIGHT_TEXT],
    ['dark', MIDNIGHT_TEXT],
  ] as const)('follows the %s setting of the phone', async (scheme, color) => {
    phoneLook.mockReturnValue(scheme);
    await renderRouter(APP);

    expect(brand()).toHaveStyle({ color });
  });

  it('can be chosen, and is remembered', async () => {
    const { unmount } = await renderRouter(APP);
    await fireEvent.press(screen.getByRole('button', { name: 'Change the colours' }));
    await fireEvent.press(screen.getByText('Midnight'));

    expect(brand()).toHaveStyle({ color: MIDNIGHT_TEXT });
    expect(screen.queryByText('Midnight')).toBeNull();

    await unmount();
    await renderRouter(APP);
    expect(brand()).toHaveStyle({ color: MIDNIGHT_TEXT });
  });

  it('ignores a saved value it does not know', async () => {
    localStorage.setItem('look', 'toString');
    await renderRouter(APP);

    expect(brand()).toHaveStyle({ color: DAYLIGHT_TEXT });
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

    expect(brand()).toHaveStyle({ color: MIDNIGHT_TEXT });
    expect(warn).toHaveBeenCalledTimes(2);
  });
});

it.each(['/no/such/screen?id=1', '/nothing', '/toString'])(
  'opens the home screen for the unknown link %s',
  async (initialUrl) => {
    await renderRouter(APP, { initialUrl });

    expect(screen).toHavePathname('/');
    expect(brand()).toBeOnTheScreen();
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

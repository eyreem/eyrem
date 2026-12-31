import { fireEvent } from '@testing-library/react-native';
import { renderRouter, screen } from 'expo-router/testing-library';
import { Text, useColorScheme } from 'react-native';

const APP = './src/app';

// React Native's test setup replaces this hook with a mock.
const phoneLook = jest.mocked(useColorScheme);

afterEach(() => {
  jest.restoreAllMocks();
  phoneLook.mockReturnValue('light');
});

it('opens on the home screen', async () => {
  await renderRouter(APP);

  expect(screen).toHavePathname('/');
  expect(screen.getByRole('header', { name: 'Eyrem' })).toBeOnTheScreen();
});

it.each([
  ['light', '#3b2935'],
  ['dark', '#ece0d7'],
] as const)('follows the %s setting of the phone', async (scheme, textColor) => {
  phoneLook.mockReturnValue(scheme);

  await renderRouter(APP);

  expect(screen.getByRole('header', { name: 'Eyrem' })).toHaveStyle({ color: textColor });
});

it('opens the home screen for a link it does not know', async () => {
  await renderRouter(APP, { initialUrl: '/no/such/screen?id=1' });

  expect(screen).toHavePathname('/');
  expect(screen.getByRole('header', { name: 'Eyrem' })).toBeOnTheScreen();
});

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

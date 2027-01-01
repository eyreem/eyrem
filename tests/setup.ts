// The phone's storage and notifications are native code. In tests, others in memory take their place.
jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(async () => {
    const { openTestDatabase } =
      jest.requireActual<typeof import('./testDatabase')>('./testDatabase');
    return openTestDatabase();
  }),
}));
jest.mock('expo-sqlite/localStorage/install', () => ({}));
jest.mock(
  'expo-notifications',
  () => jest.requireActual<typeof import('./testNotifications')>('./testNotifications').service,
);

const saved = new Map<string, string>();

globalThis.localStorage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => void saved.set(key, value),
  clear: () => saved.clear(),
} as Storage;

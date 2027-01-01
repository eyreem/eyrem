// The phone's storage, notifications and network are native code. In tests, others in memory take
// their place.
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

jest.mock('expo/fetch', () => ({
  fetch: jest.requireActual<typeof import('./testServer')>('./testServer').serverFetch,
}));

const mockSafe = new Map<string, string>();
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockSafe.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => void mockSafe.set(key, value)),
  deleteItemAsync: jest.fn(async (key: string) => void mockSafe.delete(key)),
}));

const saved = new Map<string, string>();

globalThis.localStorage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => void saved.set(key, value),
  clear: () => saved.clear(),
} as Storage;

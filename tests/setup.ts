// The phone's storage is native code. In tests, two others in memory take its place.
jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(async () => {
    const { openTestDatabase } =
      jest.requireActual<typeof import('./testDatabase')>('./testDatabase');
    return openTestDatabase();
  }),
}));
jest.mock('expo-sqlite/localStorage/install', () => ({}));

const saved = new Map<string, string>();

globalThis.localStorage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => void saved.set(key, value),
  clear: () => saved.clear(),
} as Storage;

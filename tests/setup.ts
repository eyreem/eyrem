// The phone's storage is native code. In tests, a simple one in memory takes its place.
jest.mock('expo-sqlite/localStorage/install', () => ({}));

const saved = new Map<string, string>();

globalThis.localStorage = {
  getItem: (key: string) => saved.get(key) ?? null,
  setItem: (key: string, value: string) => void saved.set(key, value),
  clear: () => saved.clear(),
} as Storage;

import 'expo-sqlite/localStorage/install';

import { createContext, use, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

const midnight = {
  dark: true,
  canvas: '#231b22',
  surface: '#302530',
  text: '#ece0d7',
  soft: '#c6b3bd',
  line: '#58454e',
  edge: '#9d8391',
  accent: '#d4a7b7',
  onAccent: '#231b22',
  tint: '#44313d',
  tintEdge: '#705264',
  icon: '#47333f',
  gold: '#d9bb8c',
  glow: '#c98a3a',
};

export type Palette = typeof midnight;

const daylight: Palette = {
  dark: false,
  canvas: '#f2e9e4',
  surface: '#faf1ec',
  text: '#3b2935',
  soft: '#67505d',
  line: '#d2c2c2',
  edge: '#8a6c7a',
  accent: '#653a51',
  onAccent: '#faf1ec',
  tint: '#e4cad4',
  tintEdge: '#d5b9c5',
  icon: '#ebd8df',
  gold: '#79542d',
  glow: '#ffe9b8',
};

export const LOOKS = {
  auto: 'Follow the phone',
  daylight: 'Daylight',
  midnight: 'Midnight',
} as const;

export type Look = keyof typeof LOOKS;

const STORAGE_KEY = 'look';

// The choice is a comfort, not vital data: if the phone's storage fails, the app still opens.
function readSavedLook(): Look {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved !== null && Object.hasOwn(LOOKS, saved) ? (saved as Look) : 'auto';
  } catch (error) {
    console.warn('The saved look could not be read', error);
    return 'auto';
  }
}

function saveLook(look: Look) {
  try {
    localStorage.setItem(STORAGE_KEY, look);
  } catch (error) {
    console.warn('The look could not be saved', error);
  }
}

/** The palette of the phone's own light or dark setting. */
export function usePhonePalette(): Palette {
  return useColorScheme() === 'dark' ? midnight : daylight;
}

type LookContextValue = {
  look: Look;
  setLook: (look: Look) => void;
  palette: Palette;
};

const LookContext = createContext<LookContextValue | null>(null);

export function LookProvider({ children }: { children: ReactNode }) {
  const [look, setLook] = useState(readSavedLook);
  const phonePalette = usePhonePalette();
  const palettes = { auto: phonePalette, daylight, midnight };

  function chooseLook(next: Look) {
    setLook(next);
    saveLook(next);
  }

  return (
    <LookContext value={{ look, setLook: chooseLook, palette: palettes[look] }}>
      {children}
    </LookContext>
  );
}

export function useLook(): LookContextValue {
  const value = use(LookContext);
  if (!value) throw new Error('useLook needs a LookProvider above it');
  return value;
}

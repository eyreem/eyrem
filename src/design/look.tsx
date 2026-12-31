import 'expo-sqlite/localStorage/install';

import { createContext, use, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

const midnight = {
  dark: true,
  canvas: '#0d1230',
  surface: '#18204a',
  text: '#eef0ff',
  soft: '#b4bbe0',
  line: '#2f3a70',
  edge: '#7f8bc9',
  accent: '#a9b6ff',
  onAccent: '#0d1230',
  tint: '#26306a',
  tintEdge: '#46529a',
  icon: '#26306a',
  gold: '#f0c674',
  glow: '#5b6cff',
};

export type Palette = typeof midnight;

const mulberry: Palette = {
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

const daylight: Palette = {
  dark: false,
  canvas: '#f5f7ff',
  surface: '#ffffff',
  text: '#161c3d',
  soft: '#4d5680',
  line: '#d3d9f2',
  edge: '#7480b4',
  accent: '#3b49c4',
  onAccent: '#ffffff',
  tint: '#dfe4ff',
  tintEdge: '#bcc6f5',
  icon: '#e6eaff',
  gold: '#8a5a00',
  glow: '#c9d4ff',
};

export const LOOKS = {
  auto: 'Follow the phone',
  daylight: 'Daylight',
  midnight: 'Midnight',
  mulberry: 'Mulberry',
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
  const palettes = { auto: phonePalette, daylight, midnight, mulberry };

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

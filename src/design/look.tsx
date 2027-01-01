import 'expo-sqlite/localStorage/install';

import { createContext, use, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

/** Night speaks in round letters, day in the letters of a book. */
type TitleFont = 'HankenGrotesk_800ExtraBold' | 'SourceSerif4_600SemiBold';

/** One look: the colours of the screen, then the ones of the ink drawings. */
const midnight = {
  dark: true,
  titleFont: 'HankenGrotesk_800ExtraBold' as TitleFont,
  canvas: '#15161b',
  surface: '#2e2f36',
  text: '#fdf7ea',
  soft: '#aeaba6',
  line: '#4a4a50',
  accent: '#ffe27a',
  onAccent: '#15161b',
  warm: '#ff9f8a',
  body: '#fdf3e4',
  outline: '#15161b',
  stem: '#fdf3e4',
  ball: '#15161b',
  visor: '#15161b',
  eye: '#ffe27a',
  ear: '#15161b',
  spark: '#ffe27a',
  page: '#fdf3e4',
  metal: '#a19d97',
};

export type Palette = typeof midnight;

const mulberry: Palette = {
  dark: true,
  titleFont: 'HankenGrotesk_800ExtraBold',
  canvas: '#231b22',
  surface: '#3a2c37',
  text: '#f7e9e2',
  soft: '#c6b3bd',
  line: '#5d4a54',
  accent: '#f6b3c4',
  onAccent: '#2b1621',
  warm: '#ffab8a',
  body: '#f9ebe3',
  outline: '#231b22',
  stem: '#f9ebe3',
  ball: '#231b22',
  visor: '#231b22',
  eye: '#f6b3c4',
  ear: '#231b22',
  spark: '#f6b3c4',
  page: '#f9ebe3',
  metal: '#ab9aa2',
};

const daylight: Palette = {
  dark: false,
  titleFont: 'SourceSerif4_600SemiBold',
  canvas: '#fbf7f4',
  surface: '#efe9e8',
  text: '#14163a',
  soft: '#5c5d76',
  line: '#cfcacb',
  accent: '#0d2eaf',
  onAccent: '#ffffff',
  warm: '#b8321c',
  body: '#ffffff',
  outline: '#0c1f86',
  stem: '#0c1f86',
  ball: '#ffd03b',
  visor: '#17174a',
  eye: '#ffd95a',
  ear: '#ffd03b',
  spark: '#ffd03b',
  page: '#fbf7f4',
  metal: '#c9cbe0',
};

/** Any colour of a look, by its name. */
export type Colour = Exclude<keyof Palette, 'dark' | 'titleFont'>;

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

import { useColorScheme } from 'react-native';

const midnight = { canvas: '#231b22', text: '#ece0d7' };
const daylight = { canvas: '#f2e9e4', text: '#3b2935' };

/** The colours of the current look. It follows the phone's light or dark setting. */
export function usePalette() {
  return useColorScheme() === 'dark' ? midnight : daylight;
}

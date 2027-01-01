import { useEffect, useState } from 'react';
import { Keyboard, useWindowDimensions } from 'react-native';
import { useSafeAreaFrame } from 'react-native-safe-area-context';

const WIDEST_COLUMN = 440;

/** On a wide screen the app stays in a column in the middle, as wide as a large phone. */
export function columnOf(screenWidth: number): { left: number; width: number } {
  const width = Math.min(screenWidth, WIDEST_COLUMN);
  return { left: (screenWidth - width) / 2, width };
}

/**
 * The size the app really has. On Android the window's own height can leave out the system bars,
 * so the measured frame is used. The browser preview has no such frame, only a window.
 */
export function useScreenSize(): { width: number; height: number } {
  const frame = useSafeAreaFrame();
  const window = useWindowDimensions();
  const { width, height } = frame.width > 0 ? frame : window;
  return { width, height };
}

export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const shown = Keyboard.addListener('keyboardDidShow', () => setOpen(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setOpen(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);

  return open;
}

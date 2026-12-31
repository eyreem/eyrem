import { useCallback, useState } from 'react';
import {
  Easing,
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useLook } from '@/design/look';
import { useScreenSize } from '@/design/screen';

export type Box = { left: number; top: number; width: number; height: number };

const EASING = Easing.bezier(0.3, 0.9, 0.25, 1);
const ENTER_MS = 420;
const LEAVE_MS = 380;
const CARD_RADIUS = 16;

/**
 * The trip into a card. The card grows until it covers the screen, while the home comes closer
 * and fades. `scene` is the style of the home, `door` the style of the card that grows.
 */
export function useZoom() {
  const { palette } = useLook();
  const screen = useScreenSize();
  const [from, setFrom] = useState<Box | null>(null);
  const depth = useSharedValue(0);

  function zoomInto(box: Box, onArrival: () => void) {
    setFrom(box);
    // The arrival is called even if the phone stops the animation, so nobody stays stuck here.
    depth.set(withTiming(1, { duration: ENTER_MS, easing: EASING }, () => scheduleOnRN(onArrival)));
  }

  const zoomOut = useCallback(() => {
    depth.set(withTiming(0, { duration: LEAVE_MS, easing: EASING }));
  }, [depth]);

  const scene = useAnimatedStyle(() => ({
    opacity: interpolate(depth.get(), [0, 0.8], [1, 0]),
    transform: [{ scale: interpolate(depth.get(), [0, 1], [1, 1.9]) }],
  }));

  const door = useAnimatedStyle(() => {
    const at = depth.get();
    if (!from || at === 0) return { opacity: 0 };
    return {
      opacity: interpolate(at, [0, 0.15], [0, 1], 'clamp'),
      left: interpolate(at, [0, 1], [from.left, 0]),
      top: interpolate(at, [0, 1], [from.top, 0]),
      width: interpolate(at, [0, 1], [from.width, screen.width]),
      height: interpolate(at, [0, 1], [from.height, screen.height]),
      borderRadius: interpolate(at, [0, 1], [CARD_RADIUS, 0]),
      backgroundColor: interpolateColor(at, [0, 1], [palette.surface, palette.canvas]),
    };
  });

  const origin = from
    ? { transformOrigin: [from.left + from.width / 2, from.top + from.height / 2, 0] }
    : undefined;

  return { zoomInto, zoomOut, scene: [origin, scene], door };
}

import { useEffect, useState } from 'react';
import { AccessibilityInfo, AppState } from 'react-native';
import {
  cancelAnimation,
  Easing,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

/**
 * False when the person asked the phone for less motion, and while the app is in the background,
 * so that endless movement never uses the battery while nobody is looking.
 */
function useMotionAllowed(): boolean {
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const motion = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    const app = AppState.addEventListener('change', (state) => setVisible(state === 'active'));

    return () => {
      motion.remove();
      app.remove();
    };
  }, []);

  return visible && !reduced;
}

/**
 * A value that goes from 0 to 1 again and again, for movement that never ends.
 * It stays where it is while motion is not allowed. A new duration takes over without a jump.
 */
export function useLoop(duration: number): SharedValue<number> {
  const progress = useSharedValue(0);
  const allowed = useMotionAllowed();

  useEffect(() => {
    if (!allowed) return;
    const round = { duration, easing: Easing.linear };
    progress.set(
      withSequence(
        withTiming(1, { ...round, duration: duration * (1 - progress.get()) }),
        withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, round)), -1),
      ),
    );

    return () => cancelAnimation(progress);
  }, [allowed, duration, progress]);

  return progress;
}

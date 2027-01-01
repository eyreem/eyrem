import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useLook } from '@/design/look';

/** How full a plan is. A drawing only: the words next to it say the same to screen readers. */
export function ProgressBar({ percent }: { percent: number }) {
  const { palette } = useLook();
  const length = useSharedValue(percent);

  useEffect(() => {
    length.set(withTiming(percent, { duration: 450 }));
  }, [length, percent]);

  const filled = useAnimatedStyle(() => ({ width: `${length.get()}%` }));

  return (
    <View aria-hidden style={[styles.bar, { backgroundColor: palette.surface }]}>
      <Animated.View style={[styles.filled, { backgroundColor: palette.accent }, filled]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 12, borderRadius: 6, overflow: 'hidden' },
  filled: { height: 12, borderRadius: 6 },
});

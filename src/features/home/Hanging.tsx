import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useLook } from '@/design/look';
import { useLoop } from '@/design/motion';
import { useRobot } from '@/robot/RobotProvider';

const SWING_DEGREES = 2.2;
const CRAZY_SPEED = 7;
const PULL = 16;
const ELASTIC = { mass: 1, damping: 9, stiffness: 260 };

type Props = {
  /** For screen readers. */
  label: string;
  width: number;
  /** The length of its thread. */
  thread: number;
  /** Each thing has its own pace, so they never swing together. */
  swingMs: number;
  onPress: () => void;
  /** What hangs. */
  children: ReactNode;
};

/** A door that swings on a thread. The thread stretches under the finger. */
export function Hanging({ label, width, thread, swingMs, onPress, children }: Props) {
  const { palette } = useLook();
  const { crazy } = useRobot();
  const swing = useLoop(swingMs / (crazy ? CRAZY_SPEED : 1));
  const pull = useSharedValue(0);

  const swingStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${SWING_DEGREES * Math.sin(swing.get() * 2 * Math.PI)}deg` }],
  }));
  const threadStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: 1 + pull.get() / thread }],
  }));
  const endStyle = useAnimatedStyle(() => ({ transform: [{ translateY: pull.get() }] }));

  return (
    <Animated.View style={[styles.fromTheTop, swingStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPressIn={() => pull.set(withSpring(PULL, ELASTIC))}
        onPressOut={() => pull.set(withSpring(0, ELASTIC))}
        onPress={onPress}
        style={[styles.thing, { width }]}
      >
        <Animated.View
          style={[
            styles.fromTheTop,
            styles.thread,
            { height: thread, backgroundColor: palette.stem },
            threadStyle,
          ]}
        />
        <Animated.View style={[styles.end, endStyle]}>{children}</Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fromTheTop: { transformOrigin: 'top' },
  thing: { alignItems: 'center' },
  thread: { width: 2 },
  end: { alignItems: 'center', gap: 4, marginTop: -3 },
});

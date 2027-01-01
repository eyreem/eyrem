import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Eyes } from './Eyes';
import { EAR } from './material';
import { blink, BLINK_MS, useLoop } from './motion';

const WAKE = { mass: 1, damping: 11, stiffness: 220 };

/** The face of a button that was just chosen: the eyes open, and two ears come out of its sides. */
export function WakingFace() {
  const awake = useSharedValue(0);
  const loop = useLoop(BLINK_MS);

  useEffect(() => {
    awake.set(withSpring(1, WAKE));
  }, [awake]);

  const eyesStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: awake.get() * blink(loop.get()) }],
  }));
  const earStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: awake.get() }] }));

  return (
    <>
      <Animated.View style={[styles.ear, styles.left, EAR, earStyle]} />
      <Animated.View style={[styles.ear, styles.right, EAR, earStyle]} />
      <Animated.View style={eyesStyle}>
        <Eyes open />
      </Animated.View>
    </>
  );
}

// The ears sit outside the button, just after its rim.
const OUTSIDE = -7;

const styles = StyleSheet.create({
  ear: { position: 'absolute', top: '50%', width: 5, height: 18, marginTop: -9 },
  left: {
    left: OUTSIDE,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    transformOrigin: 'right',
  },
  right: {
    right: OUTSIDE,
    borderTopRightRadius: 5,
    borderBottomRightRadius: 5,
    transformOrigin: 'left',
  },
});

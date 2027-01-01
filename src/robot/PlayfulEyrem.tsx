import { useState } from 'react';
import { StyleSheet } from 'react-native';
// This Pressable knows about gestures: the end of a drag is not also a tap.
import { GestureDetector, Pressable, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Eyrem, type Doing } from './Eyrem';
import type { PoseName } from './poses';
import { useRobot } from './RobotProvider';

const THROW_BACK = { mass: 1, damping: 11, stiffness: 140 };

type Props = { pose: PoseName; width: number; doing?: Doing | null };

/** Eyrem, to be poked, dragged and thrown. It always comes back to its place. */
export function PlayfulEyrem({ pose, width, doing }: Props) {
  const { playWith } = useRobot();
  const [held, setHeld] = useState(false);
  const x = useSharedValue(0);
  const y = useSharedValue(0);

  function letGo() {
    setHeld(false);
    playWith('drop');
  }

  // These callbacks run on the UI thread, so it stays under the finger.
  const pan = usePanGesture({
    minDistance: 8,
    onActivate: () => {
      scheduleOnRN(setHeld, true);
    },
    onUpdate: (event) => {
      x.set(event.translationX);
      y.set(event.translationY);
    },
    onDeactivate: () => {
      x.set(withSpring(0, THROW_BACK));
      y.set(withSpring(0, THROW_BACK));
      scheduleOnRN(letGo);
    },
  });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }],
  }));

  return (
    <Animated.View style={[{ width }, style]}>
      <Eyrem pose={pose} width={width} held={held} doing={doing} />
      <GestureDetector gesture={pan}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Eyrem, the robot"
          accessibilityHint="Makes it hop"
          onPress={() => playWith('poke')}
          style={styles.touchable}
        />
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  touchable: { ...StyleSheet.absoluteFill },
});

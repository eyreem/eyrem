import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
// This Pressable knows about gestures: the end of a drag is not also a tap.
import { GestureDetector, Pressable, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  ZoomIn,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import type { Mood } from './drawing';
import { Robot, type Gaze } from './Robot';
import { useRobot } from './RobotProvider';
import type { Seat } from './seat';

/** The robot is drawn once at this width, then scaled to its seat. Moving never redraws it. */
const DRAWN_WIDTH = 260;
const SURPRISE_MS = 900;
const FLIGHT = { mass: 1, damping: 17, stiffness: 130 };
const THROW_BACK = { mass: 1, damping: 11, stiffness: 140 };

type Props = { seat: Seat; gaze: Gaze; asleep: boolean };

/** Flies to its seat, and can be poked, dragged and thrown. */
export function SeatedRobot({ seat, gaze, asleep }: Props) {
  const { crazy, play, playWith } = useRobot();
  const [held, setHeld] = useState(false);
  const shaken = useSurprise(play.count);
  const surprised = held || (shaken && play.last !== 'cheer');

  const x = useSharedValue(seat.x);
  const y = useSharedValue(seat.y);
  const scale = useSharedValue(seat.width / DRAWN_WIDTH);
  const dragX = useSharedValue(0);
  const dragY = useSharedValue(0);

  useEffect(() => {
    x.set(withSpring(seat.x, FLIGHT));
    y.set(withSpring(seat.y, FLIGHT));
    scale.set(withSpring(seat.width / DRAWN_WIDTH, FLIGHT));
  }, [seat, x, y, scale]);

  function letGo() {
    setHeld(false);
    playWith('drop');
  }

  // These callbacks run on the UI thread, so the robot stays under the finger.
  const pan = usePanGesture({
    minDistance: 8,
    onActivate: () => {
      scheduleOnRN(setHeld, true);
    },
    onUpdate: (event) => {
      dragX.set(event.translationX);
      dragY.set(event.translationY);
    },
    onDeactivate: () => {
      dragX.set(withSpring(0, THROW_BACK));
      dragY.set(withSpring(0, THROW_BACK));
      scheduleOnRN(letGo);
    },
  });

  const placeStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() + dragX.get() },
      { translateY: y.get() + dragY.get() },
      { scale: scale.get() },
    ],
  }));

  return (
    <Animated.View style={[styles.place, placeStyle]}>
      <Animated.View entering={ZoomIn.duration(450)} style={styles.passThrough}>
        <Robot
          width={DRAWN_WIDTH}
          mood={moodOf({ surprised, crazy, asleep })}
          gaze={gaze}
          hops={play.count}
        />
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
    </Animated.View>
  );
}

function moodOf(state: { surprised: boolean; crazy: boolean; asleep: boolean }): Mood {
  if (state.surprised) return 'surprised';
  if (state.crazy) return 'crazy';
  return state.asleep ? 'asleep' : 'happy';
}

/** True for a moment each time the count grows. */
function useSurprise(count: number): boolean {
  const [recoveredFrom, setRecoveredFrom] = useState(count);

  useEffect(() => {
    const timer = setTimeout(() => setRecoveredFrom(count), SURPRISE_MS);
    return () => clearTimeout(timer);
  }, [count]);

  return count !== recoveredFrom;
}

const styles = StyleSheet.create({
  place: {
    position: 'absolute',
    left: 0,
    top: 0,
    transformOrigin: '0 0',
    pointerEvents: 'box-none',
  },
  passThrough: { pointerEvents: 'box-none' },
  // Smaller than the picture, whose corners are empty, so it does not catch taps meant for cards.
  touchable: { position: 'absolute', left: '12%', right: '12%', top: '16%', bottom: '4%' },
});

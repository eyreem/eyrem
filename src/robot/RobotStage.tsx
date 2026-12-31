import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import type { Gaze } from './Robot';
import { useRobot } from './RobotProvider';
import { ROBOT_RATIO } from './seat';
import { SeatedRobot } from './SeatedRobot';

const SLEEP_AFTER_MS = 25_000;
/** Closer than this, the robot turns its head only a little. */
const FULL_TURN_DISTANCE = 140;

type Touch = { nativeEvent: { pageX: number; pageY: number } };

/** Shows the screens with the robot above them. It follows every touch with its eyes. */
export function RobotStage({ children }: { children: ReactNode }) {
  const { seat } = useRobot();
  const { asleep, stayAwake } = useSleep();
  const gazeX = useSharedValue(0);
  const gazeY = useSharedValue(0);
  const gaze: Gaze = { x: gazeX, y: gazeY };

  function follow({ nativeEvent }: Touch) {
    stayAwake();
    if (!seat) return;

    const dx = nativeEvent.pageX - (seat.x + seat.width / 2);
    const dy = nativeEvent.pageY - (seat.y + (seat.width * ROBOT_RATIO) / 2);
    const distance = Math.max(FULL_TURN_DISTANCE, Math.hypot(dx, dy));
    gazeX.set(withTiming(dx / distance, { duration: 150 }));
    gazeY.set(withTiming(dy / distance, { duration: 150 }));
  }

  function lookAhead() {
    gazeX.set(withDelay(700, withTiming(0)));
    gazeY.set(withDelay(700, withTiming(0)));
  }

  return (
    <View
      style={styles.stage}
      onTouchStart={follow}
      onTouchMove={follow}
      onTouchEnd={lookAhead}
      onTouchCancel={lookAhead}
      onPointerMove={follow}
    >
      {children}
      {seat && <SeatedRobot seat={seat} gaze={gaze} asleep={asleep} />}
    </View>
  );
}

/** The robot falls asleep when nobody touches the screen for a while. */
function useSleep() {
  const [asleep, setAsleep] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const waitForSleep = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAsleep(true), SLEEP_AFTER_MS);
  }, []);

  useEffect(() => {
    waitForSleep();
    return () => clearTimeout(timer.current);
  }, [waitForSleep]);

  function stayAwake() {
    setAsleep(false);
    waitForSleep();
  }

  return { asleep, stayAwake };
}

const styles = StyleSheet.create({
  stage: { flex: 1 },
});

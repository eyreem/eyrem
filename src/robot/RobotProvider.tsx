import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { StyleSheet, View } from 'react-native';
import { useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';

const SLEEP_AFTER_MS = 25_000;
const TURN_MS = 150;

type Event = 'poke' | 'drop' | 'cheer';

/**
 * What last made the robot hop, and how many times it did so far. The person can poke or drop it.
 * A screen makes it cheer, when something good is done.
 */
export type Play = { last: 'none' | Event; count: number };

/** Where the finger is on the screen, and how much the robot cares: 0 is not at all, 1 is fully. */
type Finger = {
  x: SharedValue<number>;
  y: SharedValue<number>;
  interest: SharedValue<number>;
};

type RobotContextValue = {
  asleep: boolean;
  /** Wakes it, and starts again the time before it sleeps. */
  stayAwake: () => void;
  crazy: boolean;
  toggleCrazy: () => void;
  play: Play;
  playWith: (how: Event) => void;
  finger: Finger;
};

const RobotContext = createContext<RobotContextValue | null>(null);

type Touch = { nativeEvent: { pageX: number; pageY: number } };

/**
 * Each screen draws Eyrem doing something else, but it is one robot: its mood, and what it
 * looks at, live here. Every touch on the screens inside wakes it and draws its eyes.
 */
export function RobotProvider({ children }: { children: ReactNode }) {
  const { asleep, stayAwake } = useSleep();
  const [crazy, setCrazy] = useState(false);
  const [play, setPlay] = useState<Play>({ last: 'none', count: 0 });
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const interest = useSharedValue(0);

  const toggleCrazy = useCallback(() => setCrazy((on) => !on), []);
  const playWith = useCallback(
    (how: Event) => setPlay(({ count }) => ({ last: how, count: count + 1 })),
    [],
  );

  function follow({ nativeEvent }: Touch) {
    stayAwake();
    x.set(withTiming(nativeEvent.pageX, { duration: TURN_MS }));
    y.set(withTiming(nativeEvent.pageY, { duration: TURN_MS }));
    interest.set(withTiming(1, { duration: TURN_MS }));
  }

  function lookAhead() {
    interest.set(withDelay(700, withTiming(0)));
  }

  const value = useMemo(
    () => ({ asleep, stayAwake, crazy, toggleCrazy, play, playWith, finger: { x, y, interest } }),
    [asleep, stayAwake, crazy, toggleCrazy, play, playWith, x, y, interest],
  );

  return (
    <RobotContext value={value}>
      <View
        style={styles.fill}
        onTouchStart={follow}
        onTouchMove={follow}
        onTouchEnd={lookAhead}
        onTouchCancel={lookAhead}
        onPointerMove={follow}
      >
        {children}
      </View>
    </RobotContext>
  );
}

export function useRobot(): RobotContextValue {
  const value = use(RobotContext);
  if (!value) throw new Error('useRobot needs a RobotProvider above it');
  return value;
}

/** It sleeps until somebody touches the screen, and again when nobody does for a while. */
function useSleep() {
  const [asleep, setAsleep] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const stayAwake = useCallback(() => {
    setAsleep(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAsleep(true), SLEEP_AFTER_MS);
  }, []);

  return { asleep, stayAwake };
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

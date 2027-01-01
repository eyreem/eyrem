import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg from 'react-native-svg';

import { blink, BLINK_MS, useLoop, useMomentAfter } from '@/design/motion';

import { Eyes, Head, HEAD_BOX, Mouth, MOUTH_Y, type Mood } from './Head';
import { POSES, type PoseName } from './poses';
import { useRobot } from './RobotProvider';

const BREATH_MS = { calm: 4600, crazy: 700 };
const HOP_HEIGHT = 12;
const LANDING = { mass: 1, damping: 12, stiffness: 180 };
/** Closer than this, it turns its head only a little. */
const FULL_TURN_DISTANCE = 140;
const HEAD_TURN = 5;
/** How long the mouth takes for a few syllables. */
const SYLLABLES_MS = 1100;

/** What turns or closes around a height of the face, inside the box of the head. */
const around = (y: number) => ({
  transformOrigin: [
    `${(-HEAD_BOX.left / HEAD_BOX.width) * 100}%`,
    `${((y - HEAD_BOX.top) / HEAD_BOX.height) * 100}%`,
    0,
  ],
});
/** The middle of the face, where the head turns and where the eyes close. */
const FACE = around(0);
const MOUTH = around(MOUTH_Y);

/** What it does in a conversation. */
export type Doing = 'thinking' | 'talking';

type Props = {
  pose: PoseName;
  width: number;
  /** True while a finger holds it. */
  held?: boolean;
  doing?: Doing | null;
};

/** Eyrem, drawn in ink and alive: it breathes, blinks, hops, and turns to the finger. */
export function Eyrem({ pose, width, held = false, doing = null }: Props) {
  const { width: gridWidth, height: gridHeight, head, ...drawing } = POSES[pose];
  const { asleep, stayAwake, crazy, play, finger } = useRobot();
  const shaken = useMomentAfter(play.count) && play.last !== 'cheer';
  const mood = moodOf({ surprised: held || shaken, crazy, asleep, doing });

  const unit = width / gridWidth;
  const size = { width, height: gridHeight * unit };
  const viewBox = `0 0 ${gridWidth} ${gridHeight}`;
  const layer = (inside: ReactNode) => (
    <Svg {...size} viewBox={viewBox} style={styles.layer}>
      {inside}
    </Svg>
  );

  const box = useRef<ComponentRef<typeof View>>(null);
  const faceX = useSharedValue(0);
  const faceY = useSharedValue(0);

  function findFace() {
    box.current?.measure((_x, _y, _width, _height, pageX, pageY) => {
      faceX.set(pageX + head.x * unit);
      faceY.set(pageY + head.y * unit);
    });
  }

  // A conversation keeps it awake. Once it is over, the time before sleep starts again.
  useEffect(() => {
    if (doing) return stayAwake;
  }, [doing, stayAwake]);

  const breath = useLoop(crazy ? BREATH_MS.crazy : BREATH_MS.calm);
  const thought = useSharedValue(0);
  useEffect(() => {
    thought.set(withTiming(doing === 'thinking' ? 1 : 0, { duration: 250 }));
  }, [doing, thought]);

  // From -1, far left or up, to 1, far right or down. Lost in thought, it looks up and around.
  const gaze = useDerivedValue(() => {
    const x = finger.x.get() - faceX.get();
    const y = finger.y.get() - faceY.get();
    const lost = thought.get();
    const reach =
      ((1 - lost) * finger.interest.get()) / Math.max(FULL_TURN_DISTANCE, Math.hypot(x, y));
    return {
      x: x * reach + lost * Math.cos(breath.get() * 2 * Math.PI),
      y: y * reach - lost,
    };
  });

  const lids = useLoop(BLINK_MS);
  const hop = useHop(play.count);

  const hopStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -HOP_HEIGHT * hop.get() }, { scaleY: 1 + 0.03 * hop.get() }],
  }));
  const breathStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -3 * unit * wave(breath.get()) }],
  }));
  const sparkleStyle = useAnimatedStyle(() => ({ opacity: 1 - 0.6 * wave(breath.get()) }));
  const headStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: gaze.get().x * 4 * unit },
      { translateY: gaze.get().y * 3 * unit },
      { rotate: `${head.turn + gaze.get().x * HEAD_TURN}deg` },
    ],
  }));
  const eyesStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: gaze.get().x * 10 * head.scale * unit },
      { translateY: gaze.get().y * 8 * head.scale * unit },
      { scaleY: mood === 'happy' || mood === 'thinking' ? blink(lids.get()) : 1 },
    ],
  }));

  const headSize = {
    width: HEAD_BOX.width * head.scale * unit,
    height: HEAD_BOX.height * head.scale * unit,
  };
  const headPlace = {
    left: (head.x + HEAD_BOX.left * head.scale) * unit,
    top: (head.y + HEAD_BOX.top * head.scale) * unit,
  };
  const headViewBox = `${HEAD_BOX.left} ${HEAD_BOX.top} ${HEAD_BOX.width} ${HEAD_BOX.height}`;

  return (
    <View ref={box} onLayout={findFace} style={size} aria-hidden>
      <Animated.View style={[styles.layer, hopStyle]}>
        {layer(drawing.scenery)}
        <Animated.View style={[styles.layer, sparkleStyle]}>{layer(drawing.sparkle)}</Animated.View>
        <Animated.View style={[styles.layer, breathStyle]}>
          {drawing.behind && layer(drawing.behind)}
          <Animated.View style={[styles.layer, headPlace, headSize, FACE, headStyle]}>
            <Svg {...headSize} viewBox={headViewBox} style={styles.layer}>
              <Head />
            </Svg>
            <Animated.View style={[styles.layer, headSize, FACE, eyesStyle]}>
              <Svg {...headSize} viewBox={headViewBox}>
                <Eyes mood={mood} />
              </Svg>
            </Animated.View>
            {doing === 'talking' && <TalkingMouth size={headSize} viewBox={headViewBox} />}
          </Animated.View>
          {layer(drawing.before)}
        </Animated.View>
      </Animated.View>
    </View>
  );
}

/** On its own, so that it costs nothing while Eyrem is quiet. */
function TalkingMouth({
  size,
  viewBox,
}: {
  size: { width: number; height: number };
  viewBox: string;
}) {
  const syllables = useLoop(SYLLABLES_MS);
  const style = useAnimatedStyle(() => {
    const turn = syllables.get() * 2 * Math.PI;
    // Two rhythms together, so that no two syllables are the same.
    return {
      transform: [{ scaleY: 0.2 + 0.8 * Math.abs(Math.sin(2 * turn) * Math.cos(1.5 * turn)) }],
    };
  });

  return (
    <Animated.View style={[styles.layer, size, MOUTH, style]}>
      <Svg {...size} viewBox={viewBox}>
        <Mouth />
      </Svg>
    </Animated.View>
  );
}

function moodOf(state: {
  surprised: boolean;
  crazy: boolean;
  asleep: boolean;
  doing: Doing | null;
}): Mood {
  if (state.surprised) return 'surprised';
  if (state.crazy) return 'crazy';
  if (state.doing) return state.doing === 'thinking' ? 'thinking' : 'happy';
  return state.asleep ? 'asleep' : 'happy';
}

/** Goes up to 1 and back each time the count grows. A screen that just opened does not hop. */
function useHop(count: number) {
  const hop = useSharedValue(0);
  const seen = useRef(count);

  useEffect(() => {
    if (seen.current === count) return;
    seen.current = count;
    hop.set(withSequence(withTiming(1, { duration: 180 }), withSpring(0, LANDING)));
  }, [count, hop]);

  return hop;
}

/** Turns a loop from 0 to 1 into a soft movement: 0, up to 1, and back to 0. */
function wave(progress: number): number {
  'worklet';
  return (1 - Math.cos(progress * 2 * Math.PI)) / 2;
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, top: 0 },
});

import { useEffect } from 'react';
import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { GLOW } from '@/design/material';
import { useLoop } from '@/design/motion';

import { Eye } from './Eye';
import { GRID, type Mood } from './drawing';
import { HOVER_HEIGHT } from './seat';

const HEAD: ImageSourcePropType = require('../../assets/robot/head.webp');
const BODY: ImageSourcePropType = require('../../assets/robot/body.webp');

const HOVER_MS = { calm: 4200, crazy: 900 };
const HOP_HEIGHT = 46;
const LANDING = { mass: 1, damping: 12, stiffness: 180 };
const HEAD_TURN = 7;

/** Where the robot looks: -1 is far left or up, 1 is far right or down. */
export type Gaze = { x: SharedValue<number>; y: SharedValue<number> };

type Props = {
  width: number;
  mood: Mood;
  gaze: Gaze;
  /** How many times it has hopped so far. It hops each time the number grows. */
  hops: number;
};

export function Robot({ width, mood, gaze, hops }: Props) {
  const unit = width / GRID.width;
  const hover = useLoop(mood === 'crazy' ? HOVER_MS.crazy : HOVER_MS.calm);
  const hop = useSharedValue(0);
  const nod = useSharedValue(0);

  useEffect(() => {
    if (hops === 0) return;
    hop.set(withSequence(withTiming(1, { duration: 220 }), withSpring(0, LANDING)));
  }, [hop, hops]);

  useEffect(() => {
    nod.set(withTiming(mood === 'asleep' ? 1 : 0, { duration: 600 }));
  }, [mood, nod]);

  const airStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: -HOVER_HEIGHT * wave(hover.get()) - HOP_HEIGHT * hop.get() },
      { scaleX: 1 - 0.03 * hop.get() },
      { scaleY: 1 + 0.05 * hop.get() },
    ],
  }));
  const shadowStyle = useAnimatedStyle(() => ({
    opacity: 1 - 0.3 * wave(hover.get()),
    transform: [{ scale: 1 - 0.18 * wave(hover.get()) - 0.2 * hop.get() }],
  }));
  const bodyStyle = useAnimatedStyle(() => ({ transform: [{ translateX: gaze.x.get() * 3 }] }));
  const headStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: gaze.x.get() * 7 },
      { translateY: gaze.y.get() * 5 + nod.get() * 4 },
      { rotate: `${gaze.x.get() * HEAD_TURN + nod.get() * 7}deg` },
    ],
  }));
  const eyesStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: gaze.x.get() * 34 * unit }, { translateY: gaze.y.get() * 22 * unit }],
  }));

  return (
    <View style={{ width, height: GRID.height * unit }} aria-hidden>
      <Animated.View style={[styles.shadow, shadowStyle]}>
        <Svg width="100%" height="100%" viewBox="0 0 100 20" preserveAspectRatio="none">
          <Defs>
            <RadialGradient id="shadow">
              <Stop offset="0" stopColor={GLOW} stopOpacity={0.5} />
              <Stop offset="1" stopColor={GLOW} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Ellipse cx={50} cy={10} rx={50} ry={10} fill="url(#shadow)" />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.fill, airStyle]}>
        <View style={styles.neck} />
        <Animated.View style={[styles.fill, bodyStyle]}>
          <Image source={BODY} style={styles.picture} />
        </Animated.View>
        <Animated.View style={[styles.fill, styles.head, headStyle]}>
          <Image source={HEAD} style={styles.picture} />
          <Animated.View style={[styles.fill, eyesStyle]}>
            <Eye side="left" unit={unit} mood={mood} />
            <Eye side="right" unit={unit} mood={mood} />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

/** Turns a loop from 0 to 1 into a soft movement: 0, up to 1, and back to 0. */
function wave(progress: number): number {
  'worklet';
  return (1 - Math.cos(progress * 2 * Math.PI)) / 2;
}

const styles = StyleSheet.create({
  fill: { ...StyleSheet.absoluteFill },
  picture: { width: '100%', height: '100%' },
  head: { transformOrigin: '50% 62%' },
  neck: {
    position: 'absolute',
    left: '38%',
    right: '38%',
    top: '59%',
    height: '7%',
    borderRadius: 20,
    backgroundColor: '#1c130b',
  },
  shadow: { position: 'absolute', left: '20%', right: '20%', bottom: '-12%', height: '8%' },
});

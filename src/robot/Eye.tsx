import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Defs, Ellipse, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { GLOW, LIGHT } from '@/design/material';
import { blink, BLINK_MS, useLoop } from '@/design/motion';

import type { Mood } from './drawing';

const CENTER = { left: 314, right: 566, y: 350 };
const SIZE = 180;
const VIEW_BOX = `${-SIZE / 2} ${-SIZE / 2} ${SIZE} ${SIZE}`;

const SPIN_MS = 1400;

const HAPPY_EYE = 'M-64 30C-52-18-26-34 0-34s52 16 64 64C46 2 24-10 0-10s-46 12-64 40z';

type Props = { side: 'left' | 'right'; unit: number; mood: Mood };

export function Eye({ side, unit, mood }: Props) {
  const size = SIZE * unit;
  const place = {
    left: CENTER[side] * unit - size / 2,
    top: CENTER.y * unit - size / 2,
    width: size,
    height: size,
  };

  return (
    <View style={[styles.layer, place]}>
      <Svg width={size} height={size} viewBox={VIEW_BOX} style={styles.layer}>
        <Defs>
          <RadialGradient id={`glow-${side}`}>
            <Stop offset="0" stopColor={GLOW} stopOpacity={mood === 'asleep' ? 0.2 : 0.7} />
            <Stop offset="1" stopColor={GLOW} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse rx={88} ry={52} fill={`url(#glow-${side})`} />
      </Svg>
      {mood === 'crazy' ? <SpinningStar size={size} /> : <BlinkingEye size={size} mood={mood} />}
    </View>
  );
}

function BlinkingEye({ size, mood }: { size: number; mood: Exclude<Mood, 'crazy'> }) {
  const loop = useLoop(BLINK_MS);
  const style = useAnimatedStyle(() => ({
    transform: [{ scaleY: mood === 'happy' ? blink(loop.get()) : 1 }],
  }));

  return (
    <Animated.View style={[styles.layer, style]}>
      <Svg width={size} height={size} viewBox={VIEW_BOX}>
        {mood === 'happy' && <Path d={HAPPY_EYE} fill={LIGHT} />}
        {mood === 'surprised' && (
          <Rect x={-32} y={-54} width={64} height={108} rx={32} fill={LIGHT} />
        )}
        {mood === 'asleep' && <Rect x={-52} y={8} width={104} height={14} rx={7} fill={LIGHT} />}
      </Svg>
    </Animated.View>
  );
}

function SpinningStar({ size }: { size: number }) {
  const loop = useLoop(SPIN_MS);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${loop.get() * 360}deg` }] }));

  return (
    <Animated.View style={[styles.layer, style]}>
      <Svg width={size} height={size} viewBox={VIEW_BOX}>
        <Path d="M0-60q8 52 60 60-52 8-60 60-8-52-60-60 52-8 60-60z" fill={LIGHT} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute' },
});

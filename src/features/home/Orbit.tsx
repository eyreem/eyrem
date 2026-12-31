import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useLook } from '@/design/look';
import { useLoop } from '@/design/motion';

const TURN_MS = { calm: 46_000, crazy: 5_000 };
const BEAT_MS = { calm: 3_400, crazy: 700 };

type Props = {
  /** The middle of the robot. Everything turns around it. */
  center: { x: number; y: number };
  size: number;
  crazy: boolean;
};

/** The light and the slow rings behind the robot, and the heartbeat under it. */
export function Orbit({ center, size, crazy }: Props) {
  const { palette } = useLook();
  const turn = useLoop(crazy ? TURN_MS.crazy : TURN_MS.calm);
  const beat = useLoop(crazy ? BEAT_MS.crazy : BEAT_MS.calm);

  const innerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.get() * 360}deg` }],
  }));
  const outerStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${turn.get() * -360}deg` }],
  }));
  const beatStyle = useAnimatedStyle(() => {
    // Two quick pulses, then rest, like a heart.
    const pulse = Math.max(0, Math.sin(beat.get() * Math.PI * 6)) * (beat.get() < 0.5 ? 1 : 0);
    return { opacity: 0.6 + 0.4 * pulse, transform: [{ scaleY: 1 + 0.25 * pulse }] };
  });

  const pulseWidth = size * 0.09;
  const box = { left: center.x - size / 2, top: center.y - size / 2, width: size, height: size };

  return (
    <View style={styles.behind} aria-hidden>
      <View style={[styles.layer, box]}>
        <Svg width={size} height={size} viewBox="0 0 100 100">
          <Defs>
            <RadialGradient id="light">
              <Stop offset="0" stopColor={palette.glow} stopOpacity={palette.dark ? 0.32 : 0.75} />
              <Stop offset="1" stopColor={palette.glow} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Rect width={100} height={100} fill="url(#light)" />
        </Svg>
      </View>
      <Animated.View style={[styles.layer, box, innerStyle]}>
        <Svg width={size} height={size} viewBox="0 0 390 390">
          <Ellipse
            cx={195}
            cy={195}
            rx={142}
            ry={128}
            transform="rotate(28 195 195)"
            fill="none"
            stroke={palette.line}
          />
        </Svg>
      </Animated.View>
      <Animated.View style={[styles.layer, box, outerStyle]}>
        <Svg width={size} height={size} viewBox="0 0 390 390">
          <Ellipse
            cx={195}
            cy={195}
            rx={170}
            ry={158}
            fill="none"
            stroke={palette.line}
            strokeDasharray="1 7"
            strokeLinecap="round"
          />
          <Circle cx={195} cy={37} r={3} fill={palette.gold} />
          <Circle cx={354} cy={250} r={3} fill={palette.accent} />
        </Svg>
      </Animated.View>
      <Animated.View
        style={[
          styles.layer,
          { left: center.x - pulseWidth / 2, top: center.y + size * 0.44 },
          beatStyle,
        ]}
      >
        <Svg width={pulseWidth} height={pulseWidth / 2} viewBox="0 0 80 40">
          <Path
            d="M1 20h12l6-7 7 14 9-24 8 34 8-20 5 8 5-5h18"
            fill="none"
            stroke={palette.accent}
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  behind: { ...StyleSheet.absoluteFill, pointerEvents: 'none' },
  layer: { position: 'absolute' },
});

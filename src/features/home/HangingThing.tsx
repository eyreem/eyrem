import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { useLook } from '@/design/look';
import { useLoop } from '@/design/motion';
import { Text } from '@/design/Text';

import { DRAWING_WIDTH } from './layout';
import { TopicDrawing } from './TopicDrawing';
import { TOPICS, type TopicId } from './topics';

const SWING_DEGREES = 2.2;
const PULL = 16;
const ELASTIC = { mass: 1, damping: 9, stiffness: 260 };

type Props = {
  topic: TopicId;
  width: number;
  /** The length of its thread. */
  thread: number;
  /** Each thing has its own pace, so they never swing together. */
  swingMs: number;
  onPress: () => void;
};

/** A door to one topic. It swings on its thread, which stretches under the finger. */
export function HangingThing({ topic, width, thread, swingMs, onPress }: Props) {
  const { palette } = useLook();
  const { name, blurb } = TOPICS[topic];
  const swing = useLoop(swingMs);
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
        accessibilityLabel={`${name}. ${blurb}`}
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
        <Animated.View style={[styles.end, endStyle]}>
          <TopicDrawing topic={topic} width={DRAWING_WIDTH} />
          <View style={{ backgroundColor: palette.canvas }}>
            <Text variant="small" numberOfLines={1} style={styles.name}>
              {name}
            </Text>
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fromTheTop: { transformOrigin: 'top' },
  thing: { alignItems: 'center' },
  thread: { width: 2 },
  end: { alignItems: 'center', gap: 4, marginTop: -3 },
  name: { fontFamily: 'HankenGrotesk_600SemiBold', lineHeight: 20 },
});

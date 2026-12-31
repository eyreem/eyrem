import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { useLoop } from '@/design/motion';
import { Text } from '@/design/Text';

import { CARD } from './layout';
import { TOPICS, type TopicId } from './topics';

type Props = { topic: TopicId; wide?: boolean; onPress: () => void };

/** A door to one topic. Wide: a full line of a list. Otherwise: a small card for the orbit. */
export function TopicCard({ topic, wide = false, onPress }: Props) {
  const { palette } = useLook();
  const { name, blurb, icon, tone } = TOPICS[topic];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${name}. ${blurb}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        !wide && styles.small,
        { backgroundColor: palette.surface, borderColor: pressed ? palette.edge : palette.line },
      ]}
    >
      <View style={styles.top}>
        <View style={[styles.badge, { backgroundColor: palette.icon }]}>
          <Icon name={icon} color={palette[tone]} />
        </View>
        <Icon name="open" color={palette.soft} size={14} />
      </View>
      <Text variant="strong">{name}</Text>
      <Text variant="small" color="soft">
        {blurb}
      </Text>
    </Pressable>
  );
}

/** Lets a card float gently. Each card has its own pace, so they never move together. */
export function Drift({ duration, children }: { duration: number; children: ReactNode }) {
  const loop = useLoop(duration);
  const style = useAnimatedStyle(() => {
    const angle = loop.get() * 2 * Math.PI;
    return {
      transform: [
        { translateX: 4 * Math.sin(angle) },
        { translateY: 5 * Math.sin(2 * angle) },
        { rotate: `${0.8 * Math.sin(angle)}deg` },
      ],
    };
  });

  return <Animated.View style={style}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 10, paddingVertical: 7, borderWidth: 1, borderRadius: 16 },
  small: { width: CARD.width, minHeight: CARD.height },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  badge: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
  },
});

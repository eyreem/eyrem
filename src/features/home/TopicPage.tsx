import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, type ReactNode } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/design/IconButton';
import { columnOf, useScreenSize } from '@/design/screen';
import { Text } from '@/design/Text';
import { useRobot } from '@/robot/RobotProvider';
import { cornerSeat, ROBOT_RATIO } from '@/robot/seat';

import { TOPICS, type TopicId } from './topics';

/** What every topic has: the robot in its corner, the way back, and room above the keyboard. */
export function TopicPage({ children }: { children: ReactNode }) {
  const { sitAt } = useRobot();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useScreenSize();
  const seat = cornerSeat(width, insets.top);

  useFocusEffect(
    useCallback(() => sitAt(cornerSeat(width, insets.top)), [sitAt, width, insets.top]),
  );

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fill}>
      <Animated.View
        entering={FadeIn.duration(220)}
        style={[styles.fill, styles.column, { width: columnOf(width).width }]}
      >
        {/* As tall as the robot, so that nothing scrolls behind it. */}
        <View style={[styles.header, { height: seat.y + seat.width * ROBOT_RATIO }]}>
          <IconButton icon="back" label="Back" onPress={() => router.dismissTo('/')} />
        </View>
        {children}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

export function TopicTitle({ topic }: { topic: TopicId }) {
  const { name, intro } = TOPICS[topic];

  return (
    <View style={styles.title}>
      <Text variant="title" role="heading">
        {name}
      </Text>
      <Text color="soft">{intro}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { alignSelf: 'center' },
  header: { justifyContent: 'flex-end', paddingHorizontal: 20, paddingBottom: 16 },
  title: { gap: 4, paddingBottom: 16 },
});

import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { columnOf, useScreenSize } from '@/design/screen';
import { IconButton } from '@/design/IconButton';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';
import { GoHome } from '@/features/home/GoHome';
import { isTopicId, TOPICS } from '@/features/home/topics';
import { useRobot } from '@/robot/RobotProvider';
import { cornerSeat } from '@/robot/seat';

/** One screen for the four topics. A topic gets its own file here when its feature is built. */
export default function TopicScreen() {
  const { topic } = useLocalSearchParams();
  const { palette } = useLook();
  const { sitAt } = useRobot();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useScreenSize();

  useFocusEffect(
    useCallback(() => sitAt(cornerSeat(width, insets.top)), [sitAt, width, insets.top]),
  );

  if (!isTopicId(topic)) return <GoHome />;
  const { name, intro } = TOPICS[topic];

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      style={[styles.screen, { width: columnOf(width).width, paddingTop: insets.top + 4 }]}
    >
      <View style={styles.header}>
        <IconButton icon="back" label="Back" onPress={() => router.dismissTo('/')} />
      </View>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}>
        <Text variant="title" role="heading">
          {name}
        </Text>
        <Text color="soft">{intro}</Text>
        <View
          style={[styles.note, { backgroundColor: palette.tint, borderColor: palette.tintEdge }]}
        >
          <Text variant="strong">I’m still learning this one.</Text>
          <Text color="soft">There is nothing to use here yet. It comes in a next version.</Text>
        </View>
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignSelf: 'center' },
  header: { paddingHorizontal: 20, paddingBottom: 12 },
  content: { paddingHorizontal: 20, gap: 4 },
  note: { gap: 4, marginTop: 16, padding: 16, borderWidth: 1, borderRadius: 18 },
});

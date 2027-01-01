import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLook } from '@/design/look';
import { useScreenSize } from '@/design/screen';
import { EyremSays } from '@/features/home/EyremSays';
import { HangingThing } from '@/features/home/HangingThing';
import { HomeHeader } from '@/features/home/HomeHeader';
import {
  DRAWING_WIDTH,
  homeLayout,
  RAIL_HEIGHT,
  thingHeight,
  WORDS_BOTTOM,
  wordsHeight,
} from '@/features/home/layout';
import { Rail } from '@/features/home/Rail';
import { TopicRow } from '@/features/home/TopicRow';
import { TOPIC_IDS, type TopicId } from '@/features/home/topics';
import { useZoom, type Box } from '@/features/home/useZoom';
import { leftToday } from '@/features/tasks/task';
import { useTasks } from '@/features/tasks/TasksProvider';
import { useToday } from '@/features/tasks/useToday';
import { PlayfulEyrem } from '@/robot/PlayfulEyrem';
import { restingPose } from '@/robot/poses';
import { useRobot } from '@/robot/RobotProvider';

const SWING_MS = { gmail: 5_200, messages: 6_400, notes: 5_800, tasks: 7_000 };
const CRAZY_SPEED = 7;
const LIST_EYREM_WIDTH = 190;

export default function HomeScreen() {
  const { palette } = useLook();
  const { crazy } = useRobot();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useScreenSize();
  const { fontScale } = useWindowDimensions();
  const { zoomInto, zoomOut, scene, door } = useZoom();
  const { saved, forgetNotice } = useTasks();
  const today = useToday();
  const leaving = useRef(false);

  const layout = useMemo(
    () => homeLayout({ width, height, fontScale }, insets),
    [width, height, fontScale, insets],
  );
  const { column } = layout;
  const pose = restingPose(palette.dark);
  // The home works without the tasks. Their own screen tells when they could not be opened.
  const left = typeof saved === 'string' ? null : leftToday(saved.tasks, today);

  // The things can be tapped again only once the home is back.
  useFocusEffect(
    useCallback(() => {
      leaving.current = false;
    }, []),
  );

  useFocusEffect(zoomOut);
  useFocusEffect(forgetNotice);

  function open(topic: TopicId, from: Box) {
    if (leaving.current) return;
    leaving.current = true;
    zoomInto(from, () => router.push(`/${topic}`));
  }

  return (
    <View style={[styles.fill, { backgroundColor: palette.canvas }]}>
      <Animated.View style={[styles.fill, scene]}>
        <HomeHeader column={column} />
        {layout.kind === 'hanging' ? (
          <>
            <View style={[styles.placed, { left: layout.scene.left, top: layout.scene.top }]}>
              <View style={[styles.scene, { height: layout.scene.height }]}>
                <PlayfulEyrem pose={pose} width={layout.scene.width} />
              </View>
            </View>
            <View style={[styles.placed, { left: column.left, top: layout.railTop }]}>
              <Rail width={column.width} />
            </View>
            {TOPIC_IDS.map((topic) => {
              const { left: start, thread } = layout.things[topic];
              const top = layout.railTop + RAIL_HEIGHT / 2;
              const box = {
                left: start,
                top: top + thread,
                width: layout.thingWidth,
                height: thingHeight(fontScale),
              };
              return (
                <View key={topic} style={[styles.placed, { left: start, top }]}>
                  <HangingThing
                    topic={topic}
                    width={layout.thingWidth}
                    thread={thread}
                    swingMs={SWING_MS[topic] / (crazy ? CRAZY_SPEED : 1)}
                    onPress={() => open(topic, box)}
                  />
                </View>
              );
            })}
            <View
              style={[
                styles.placed,
                {
                  left: column.left + 20,
                  width: column.width - 40,
                  bottom: insets.bottom + WORDS_BOTTOM,
                  height: wordsHeight(fontScale),
                },
              ]}
            >
              <EyremSays left={left} />
            </View>
          </>
        ) : (
          <ScrollView
            contentContainerStyle={[
              styles.list,
              { width: column.width, paddingBottom: insets.bottom + 20 },
            ]}
          >
            <View style={styles.listEyrem}>
              <PlayfulEyrem pose={pose} width={LIST_EYREM_WIDTH} />
            </View>
            <EyremSays left={left} />
            <View>
              {TOPIC_IDS.map((topic) => (
                <TopicRow
                  key={topic}
                  topic={topic}
                  onPress={() =>
                    open(topic, {
                      left: column.left + 20,
                      top: height / 2,
                      width: column.width - 40,
                      height: DRAWING_WIDTH,
                    })
                  }
                />
              ))}
            </View>
          </ScrollView>
        )}
      </Animated.View>
      <Animated.View style={[styles.door, door]} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  placed: { position: 'absolute' },
  // The two resting poses do not have the same height. Both sit at the bottom.
  scene: { justifyContent: 'flex-end' },
  list: { gap: 20, alignSelf: 'center', paddingHorizontal: 20 },
  listEyrem: { alignItems: 'center' },
  door: { position: 'absolute', pointerEvents: 'none' },
});

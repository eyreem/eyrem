import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useRef } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useLook } from '@/design/look';
import { useScreenSize } from '@/design/screen';
import { HomeHeader } from '@/features/home/HomeHeader';
import { Intro } from '@/features/home/Intro';
import { CARD, homeLayout } from '@/features/home/layout';
import { Orbit } from '@/features/home/Orbit';
import { Drift, TopicCard } from '@/features/home/TopicCard';
import { TOPIC_IDS, type TopicId } from '@/features/home/topics';
import { useZoom, type Box } from '@/features/home/useZoom';
import { useRobot } from '@/robot/RobotProvider';
import { cornerSeat, ROBOT_RATIO } from '@/robot/seat';

const DRIFT_MS = { gmail: 12_000, messages: 14_600, notes: 13_400, tasks: 16_000 };
const CRAZY_SPEED = 9;

export default function HomeScreen() {
  const { palette } = useLook();
  const { crazy, sitAt } = useRobot();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, height } = useScreenSize();
  const { fontScale } = useWindowDimensions();
  const { zoomInto, zoomOut, scene, door } = useZoom();
  const leaving = useRef(false);

  const layout = useMemo(
    () => homeLayout({ width, height, fontScale }, insets),
    [width, height, fontScale, insets],
  );
  const { seat, column } = layout;

  // The cards can be tapped again only once the home is back, not when the screen changes size.
  useFocusEffect(
    useCallback(() => {
      leaving.current = false;
    }, []),
  );

  useFocusEffect(
    useCallback(() => {
      sitAt(seat);
      zoomOut();
    }, [seat, sitAt, zoomOut]),
  );

  function open(topic: TopicId, card: Box) {
    if (leaving.current) return;
    leaving.current = true;
    sitAt(cornerSeat(width, insets.top));
    zoomInto(card, () => router.push(`/${topic}`));
  }

  return (
    <View style={[styles.screen, { backgroundColor: palette.canvas }]}>
      <Animated.View style={[styles.screen, scene]}>
        <HomeHeader column={column} />
        {layout.kind === 'orbit' ? (
          <>
            <Orbit
              center={{ x: width / 2, y: seat.y + (seat.width * ROBOT_RATIO) / 2 }}
              size={column.width}
              crazy={crazy}
            />
            <Intro />
            {TOPIC_IDS.map((topic) => {
              const { left, top } = layout.cards[topic];
              const box = { left: column.left + left, top: layout.stage.top + top, ...CARD };
              return (
                <View key={topic} style={[styles.floating, { left: box.left, top: box.top }]}>
                  <Drift duration={DRIFT_MS[topic] / (crazy ? CRAZY_SPEED : 1)}>
                    <TopicCard topic={topic} onPress={() => open(topic, box)} />
                  </Drift>
                </View>
              );
            })}
          </>
        ) : (
          <ScrollView
            style={{ marginTop: layout.robotSpace }}
            contentContainerStyle={[
              styles.list,
              { width: column.width, paddingBottom: insets.bottom + 20 },
            ]}
          >
            <Intro />
            {TOPIC_IDS.map((topic) => (
              <TopicCard
                key={topic}
                wide
                topic={topic}
                onPress={() =>
                  open(topic, {
                    left: column.left + 20,
                    top: height / 2,
                    width: column.width - 40,
                    height: CARD.height,
                  })
                }
              />
            ))}
          </ScrollView>
        )}
      </Animated.View>
      <Animated.View style={[styles.door, door]} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  floating: { position: 'absolute' },
  list: { gap: 10, alignSelf: 'center', paddingHorizontal: 20 },
  door: { position: 'absolute', pointerEvents: 'none' },
});

import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { columnOf, useScreenSize } from '@/design/screen';
import { HomeHeader } from '@/features/home/HomeHeader';
import { Intro } from '@/features/home/Intro';
import { useRobot } from '@/robot/RobotProvider';

const ROBOT_WIDTH = 220;

export default function HomeScreen() {
  const { palette } = useLook();
  const { sitAt } = useRobot();
  const { width, height } = useScreenSize();

  useFocusEffect(
    useCallback(
      () => sitAt({ x: (width - ROBOT_WIDTH) / 2, y: height / 2, width: ROBOT_WIDTH }),
      [sitAt, width, height],
    ),
  );

  return (
    <View style={[styles.screen, { backgroundColor: palette.canvas }]}>
      <HomeHeader column={columnOf(width)} />
      <Intro />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});

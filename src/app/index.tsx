import { StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { columnOf, useScreenSize } from '@/design/screen';
import { HomeHeader } from '@/features/home/HomeHeader';

export default function HomeScreen() {
  const { palette } = useLook();
  const { width } = useScreenSize();

  return (
    <View style={[styles.screen, { backgroundColor: palette.canvas }]}>
      <HomeHeader column={columnOf(width)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});

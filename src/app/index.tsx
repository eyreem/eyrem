import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePalette } from '@/design/palette';

export default function HomeScreen() {
  const { canvas, text } = usePalette();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: canvas }]}>
      <Text accessibilityRole="header" style={[styles.name, { color: text }]}>
        Eyrem
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  name: { fontSize: 32, textAlign: 'center' },
});

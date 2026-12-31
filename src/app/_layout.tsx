import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { usePalette } from '@/design/palette';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

// Expo Router's own error screen prints the error message, which can contain private text.
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const { canvas, text } = usePalette();

  return (
    <SafeAreaView style={[styles.crash, { backgroundColor: canvas }]}>
      <Text accessibilityRole="header" style={[styles.title, { color: text }]}>
        Something went wrong
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={retry}
        style={[styles.button, { borderColor: text }]}
      >
        <Text style={[styles.label, { color: text }]}>Try again</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  crash: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, padding: 24 },
  title: { fontSize: 22, textAlign: 'center' },
  button: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 24,
    borderWidth: 1,
    borderRadius: 24,
  },
  label: { fontSize: 16 },
});

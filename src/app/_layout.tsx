import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LookProvider, useLook, usePhonePalette } from '@/design/look';
import { FONTS } from '@/design/Text';

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts(FONTS);

  // Without its own fonts the app is less pretty but works, so a failure does not stop it.
  if (!fontsLoaded && !fontsError) return null;

  return (
    <LookProvider>
      <Screens />
    </LookProvider>
  );
}

function Screens() {
  const { palette } = useLook();

  return (
    <>
      <StatusBar style={palette.dark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.canvas },
        }}
      />
    </>
  );
}

// Expo Router's own error screen prints the error message, which can contain private text.
// This one stays independent from the rest of the app, because the rest may be what crashed.
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  const { canvas, text } = usePhonePalette();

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

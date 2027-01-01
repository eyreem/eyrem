import { useFonts } from 'expo-font';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LookProvider, useLook, usePhonePalette } from '@/design/look';
import { FONTS } from '@/design/Text';
import { useForgetOldDays } from '@/features/chat/useForgetOldDays';
import { NotesProvider } from '@/features/notes/NotesProvider';
import { TasksProvider } from '@/features/tasks/TasksProvider';
import { useReminders } from '@/features/tasks/useReminders';
import { RobotProvider } from '@/robot/RobotProvider';

/** The home screen is always under the others, even when a link opens the app somewhere else. */
export const unstable_settings = { anchor: 'index' };

export default function RootLayout() {
  const [fontsLoaded, fontsError] = useFonts(FONTS);

  // Without its own fonts the app is less pretty but works, so a failure does not stop it.
  if (!fontsLoaded && !fontsError) return null;

  return (
    <GestureHandlerRootView>
      <LookProvider>
        <RobotProvider>
          <TasksProvider>
            <NotesProvider>
              <Screens />
            </NotesProvider>
          </TasksProvider>
        </RobotProvider>
      </LookProvider>
    </GestureHandlerRootView>
  );
}

function Screens() {
  const { palette } = useLook();
  useReminders();
  useForgetOldDays();

  return (
    <>
      <StatusBar style={palette.dark ? 'light' : 'dark'} />
      {/* Only for the browser preview: a phone's browser may repaint light pages in dark brown. */}
      <Head>
        <meta name="color-scheme" content={palette.dark ? 'dark' : 'only light'} />
      </Head>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.canvas },
          // The home draws its own trip into a topic.
          animation: 'none',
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

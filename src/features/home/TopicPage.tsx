import { useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/design/IconButton';
import { columnOf, useKeyboardOpen, useScreenSize } from '@/design/screen';
import { Text } from '@/design/Text';
import { PlayfulEyrem } from '@/robot/PlayfulEyrem';
import type { PoseName } from '@/robot/poses';

/** A longer title is written smaller, to keep its place next to Eyrem. */
const SHORT_TITLE = 6;
const LONG_TITLE = 11;
/** On a screen less high than this, the keyboard takes the place of the title and Eyrem. */
const HIGH_SCREEN = 700;
/** Above this text size the words need the whole width, so Eyrem leaves it to them. */
const LARGEST_TEXT_WITH_EYREM = 1.3;
const LARGEST_EYREM = 142;

type Props = {
  title: string;
  subtitle?: string;
  pose: PoseName;
  /** One more button, across from the way back. */
  action?: ReactNode;
  /** The screen below this one. */
  backTo?: Href;
  children: ReactNode;
};

/** What every topic has: the way back, its title, Eyrem at work, and room above the keyboard. */
export function TopicPage({ title, subtitle, pose, action, backTo = '/', children }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const { width, height } = useScreenSize();
  const column = columnOf(width);
  const typing = useKeyboardOpen();

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fill}>
      <Animated.View
        entering={FadeIn.duration(220)}
        style={[styles.fill, styles.column, { width: column.width, paddingTop: insets.top + 4 }]}
      >
        <View style={styles.header}>
          <IconButton icon="back" label="Back" onPress={() => router.dismissTo(backTo)} />
          {action}
        </View>
        {(height >= HIGH_SCREEN || !typing) && (
          <View style={styles.hero}>
            <View style={styles.words}>
              <Text
                variant="title"
                role="heading"
                numberOfLines={3}
                style={[
                  title.length > SHORT_TITLE && styles.longTitle,
                  title.length > LONG_TITLE && styles.longestTitle,
                ]}
              >
                {title}
              </Text>
              {subtitle && <Text variant="small">{subtitle}</Text>}
            </View>
            {fontScale <= LARGEST_TEXT_WITH_EYREM && (
              <PlayfulEyrem pose={pose} width={Math.min(LARGEST_EYREM, column.width * 0.36)} />
            )}
          </View>
        )}
        {children}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { alignSelf: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 },
  // Eyrem's antenna rises between the two buttons of the header.
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginTop: -14,
    paddingLeft: 20,
    paddingRight: 36,
    paddingBottom: 12,
  },
  words: { flex: 1, paddingBottom: 6 },
  longTitle: { fontSize: 31, lineHeight: 38 },
  longestTitle: { fontSize: 26, lineHeight: 31, letterSpacing: -0.7 },
});

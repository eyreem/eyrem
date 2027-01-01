import type { ReactNode } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { IconButton } from '@/design/IconButton';
import { columnOf, useScreenSize } from '@/design/screen';

type Props = {
  onBack: () => void;
  /** More buttons, across from the way back. */
  action?: ReactNode;
  children: ReactNode;
};

/** Every screen but the home: the way back, one column, and room above the keyboard. */
export function Page({ onBack, action, children }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = columnOf(useScreenSize().width);

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.fill}>
      <Animated.View
        entering={FadeIn.duration(220)}
        style={[styles.fill, styles.column, { width, paddingTop: insets.top + 4 }]}
      >
        <View style={styles.header}>
          <IconButton icon="back" label="Back" onPress={onBack} />
          <View style={styles.action}>{action}</View>
        </View>
        {children}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  column: { alignSelf: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8 },
  action: { flexDirection: 'row' },
});

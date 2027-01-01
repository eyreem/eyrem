import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { SoftPressable } from '@/design/SoftPressable';
import { Text } from '@/design/Text';

const SIZE = 54;

/** Looks like the forms of the other screens, but a note needs a whole page, so it opens one. */
export function NewNote({ onPress }: { onPress: () => void }) {
  const { palette } = useLook();
  const insets = useSafeAreaInsets();

  return (
    <SoftPressable
      role="button"
      aria-label="New note"
      onPress={onPress}
      style={[styles.button, { marginBottom: insets.bottom + 12 }]}
    >
      <View style={[styles.field, { backgroundColor: palette.surface }]}>
        <Text color="soft" style={styles.words}>
          Write a note
        </Text>
      </View>
      <View style={[styles.round, { backgroundColor: palette.accent }]}>
        <Icon name="plus" color={palette.onAccent} size={28} />
      </View>
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    marginHorizontal: 20,
  },
  field: {
    flex: 1,
    minHeight: SIZE,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  words: { fontSize: 17 },
  round: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: SIZE / 2,
  },
});

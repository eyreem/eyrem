import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from './Icon';
import { useLook } from './look';
import { SoftPressable } from './SoftPressable';
import { Text } from './Text';

export const FIELD_BUTTON_HEIGHT = 54;

type Props = {
  label: string;
  /** What is written in it, as in an empty field. */
  words: string;
  icon: IconName;
  onPress: () => void;
};

/** Looks like a form with its main button. The words need a whole page, so it opens one. */
export function FieldButton({ label, words, icon, onPress }: Props) {
  const { palette } = useLook();

  return (
    <SoftPressable role="button" aria-label={label} onPress={onPress} style={styles.button}>
      <View style={[styles.field, { backgroundColor: palette.surface }]}>
        <Text color="soft" numberOfLines={1} style={styles.words}>
          {words}
        </Text>
      </View>
      <View style={[styles.round, { backgroundColor: palette.accent }]}>
        <Icon name={icon} color={palette.onAccent} size={28} />
      </View>
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  button: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  field: {
    flex: 1,
    minHeight: FIELD_BUTTON_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 14,
  },
  words: { fontSize: 17 },
  round: {
    width: FIELD_BUTTON_HEIGHT,
    height: FIELD_BUTTON_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: FIELD_BUTTON_HEIGHT / 2,
  },
});

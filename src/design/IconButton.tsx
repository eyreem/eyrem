import { Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from './Icon';
import { useLook } from './look';

/** The smallest size a finger can hit without effort, from Android's own guidelines. */
const TOUCH_TARGET = 48;

type Props = { icon: IconName; label: string; onPress: () => void };

export function IconButton({ icon, label, onPress }: Props) {
  const { palette } = useLook();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: palette.surface, borderColor: pressed ? palette.edge : palette.line },
      ]}
    >
      <Icon name={icon} color={palette.soft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 14,
  },
});

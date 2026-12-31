import { Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from './Icon';
import { useLook } from './look';

/** The smallest size a finger can hit without effort, from Android's own guidelines. */
const TOUCH_TARGET = 48;

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** The one action the screen is for. */
  main?: boolean;
};

export function IconButton({ icon, label, onPress, main = false }: Props) {
  const { palette } = useLook();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: main ? palette.accent : palette.surface,
          borderColor: pressed ? palette.edge : main ? palette.accent : palette.line,
        },
      ]}
    >
      <Icon name={icon} color={main ? palette.onAccent : palette.soft} />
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

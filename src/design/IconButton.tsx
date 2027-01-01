import { StyleSheet } from 'react-native';

import { Icon, type IconName } from './Icon';
import { useLook } from './look';
import { SoftPressable } from './SoftPressable';

/** The smallest size a finger can hit without effort, from Android's own guidelines. */
const TOUCH_TARGET = 48;

type Props = { icon: IconName; label: string; onPress: () => void };

export function IconButton({ icon, label, onPress }: Props) {
  const { palette } = useLook();

  return (
    <SoftPressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={[styles.button, { backgroundColor: palette.tint }]}
    >
      <Icon name={icon} color={palette.text} />
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: TOUCH_TARGET / 2,
  },
});

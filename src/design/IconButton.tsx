import { StyleSheet } from 'react-native';

import { Icon, type IconName } from './Icon';
import { useLook } from './look';
import { SoftPressable } from './SoftPressable';

/** The smallest size a finger can hit without effort, from Android's own guidelines. */
const TOUCH_TARGET = 48;

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** For something that is on or off. It is filled while it is on. */
  selected?: boolean;
};

export function IconButton({ icon, label, onPress, selected }: Props) {
  const { palette } = useLook();

  return (
    <SoftPressable
      role="button"
      aria-label={label}
      aria-selected={selected}
      onPress={onPress}
      style={styles.button}
    >
      <Icon
        name={icon}
        color={selected ? palette.accent : palette.text}
        size={26}
        filled={Boolean(selected)}
      />
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: TOUCH_TARGET,
    height: TOUCH_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

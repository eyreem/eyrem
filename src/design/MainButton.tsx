import { StyleSheet } from 'react-native';

import { Icon, type IconName } from './Icon';
import { useLook } from './look';
import { useMomentAfter } from './motion';
import { SoftPressable } from './SoftPressable';

const SIZE = 54;

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** How many times it did its work. A tick shows for a moment each time the number grows. */
  successes?: number;
};

/** The one action the screen is for. */
export function MainButton({ icon, label, onPress, successes = 0 }: Props) {
  const { palette } = useLook();
  const justDone = useMomentAfter(successes);

  return (
    <SoftPressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={[styles.button, { backgroundColor: palette.accent }]}
    >
      <Icon name={justDone ? 'tick' : icon} color={palette.onAccent} size={28} />
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: SIZE,
    height: SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: SIZE / 2,
  },
});

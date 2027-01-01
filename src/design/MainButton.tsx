import { StyleSheet } from 'react-native';

import { Eyes } from './Eyes';
import { Icon, type IconName } from './Icon';
import { BRASS, FACE, INK } from './material';
import { useMomentAfter } from './motion';
import { SoftPressable } from './SoftPressable';

const SIZE = 52;

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  /** How many times it did its work. Its eyes show for a moment each time the number grows. */
  successes: number;
};

/** The one action the screen is for, in brass like the robot. */
export function MainButton({ icon, label, onPress, successes }: Props) {
  const happy = useMomentAfter(successes);

  return (
    <SoftPressable
      role="button"
      aria-label={label}
      onPress={onPress}
      style={[styles.button, happy ? [styles.rim, FACE] : BRASS]}
    >
      {happy ? <Eyes open /> : <Icon name={icon} color={INK} size={26} />}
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
  rim: { borderWidth: 3 },
});

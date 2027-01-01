import { StyleSheet } from 'react-native';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { SoftPressable } from '@/design/SoftPressable';
import { useRobot } from '@/robot/RobotProvider';

const SIZE = 48;

/** Makes Eyrem, and everything that hangs, go wild. */
export function CrazySwitch() {
  const { palette } = useLook();
  const { crazy, toggleCrazy } = useRobot();

  return (
    <SoftPressable
      role="switch"
      aria-label="Crazy mode"
      aria-checked={crazy}
      onPress={toggleCrazy}
      style={[styles.button, crazy && { backgroundColor: palette.accent }]}
    >
      <Icon name="spark" color={crazy ? palette.onAccent : palette.text} size={24} filled={crazy} />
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

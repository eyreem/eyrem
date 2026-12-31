import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';
import { useRobot } from '@/robot/RobotProvider';

import { greeting } from './greeting';

/** The crazy mode switch, and what the robot says. */
export function Intro() {
  const { palette } = useLook();
  const { crazy, toggleCrazy, play } = useRobot();
  const { title, subtitle } = greeting(play, crazy);

  return (
    <View style={styles.intro}>
      <Pressable
        role="switch"
        aria-checked={crazy}
        onPress={toggleCrazy}
        hitSlop={8}
        style={[
          styles.crazy,
          {
            backgroundColor: crazy ? palette.accent : palette.tint,
            borderColor: palette.tintEdge,
          },
        ]}
      >
        <Icon name="spark" color={crazy ? palette.onAccent : palette.accent} size={12} filled />
        <Text variant="label" style={{ color: crazy ? palette.onAccent : palette.accent }}>
          Crazy mode
        </Text>
      </Pressable>
      <View accessibilityLiveRegion="polite">
        <Text variant="title" role="heading" style={styles.line}>
          {title}
        </Text>
        <Text color="soft" style={styles.line}>
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  intro: { alignItems: 'center', paddingTop: 16, paddingHorizontal: 20, gap: 10 },
  crazy: {
    minHeight: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderRadius: 16,
  },
  line: { textAlign: 'center' },
});

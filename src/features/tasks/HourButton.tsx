import { StyleSheet } from 'react-native';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { SoftPressable } from '@/design/SoftPressable';
import { Text } from '@/design/Text';

import type { Time } from './time';

type Props = { time: Time | null; onPress: () => void };

/** A bell, then the hour it will ring. Both take the same room, so nothing around it moves. */
export function HourButton({ time, onPress }: Props) {
  const { palette } = useLook();

  return (
    <SoftPressable
      role="button"
      aria-label={time ?? 'Ring at…'}
      aria-selected={time !== null}
      onPress={onPress}
      style={styles.button}
    >
      {time ? (
        <Text variant="strong" color="accent" maxFontSizeMultiplier={1.4}>
          {time}
        </Text>
      ) : (
        <Icon name="bell" color={palette.soft} />
      )}
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 64, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});

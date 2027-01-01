import { StyleSheet } from 'react-native';

import { Eyes } from './Eyes';
import { useLook } from './look';
import { FACE, LIGHT } from './material';
import { SoftPressable } from './SoftPressable';
import { Text } from './Text';
import { WakingFace } from './WakingFace';

type Props = {
  label: string;
  onPress: () => void;
  /** For a choice among others: true for the chosen one. Only a choice has a face. */
  selected?: boolean;
  /** `radio` when exactly one of the choices is always chosen. */
  role?: 'button' | 'radio';
};

/** A button made of words. A choice is a small robot, asleep until it is chosen. */
export function Button({ label, onPress, selected, role = 'button' }: Props) {
  const { palette } = useLook();
  const state = role === 'radio' ? { 'aria-checked': selected } : { 'aria-selected': selected };

  return (
    <SoftPressable
      role={role}
      {...state}
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor: palette.tint, borderColor: palette.tint },
        selected && FACE,
      ]}
    >
      {selected === false && <Eyes open={false} />}
      {selected && <WakingFace />}
      <Text variant="strong" style={[styles.label, selected && { color: LIGHT }]}>
        {label}
      </Text>
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 14,
    borderWidth: 2,
    borderRadius: 24,
  },
  label: { flexShrink: 1 },
});

import { StyleSheet } from 'react-native';

import { useLook } from './look';
import { SoftPressable } from './SoftPressable';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  /** For a choice among others: true for the chosen one. */
  selected?: boolean;
  /** `radio` when exactly one of the choices is always chosen. */
  role?: 'button' | 'radio';
};

/** A button made of words. The chosen one among several is filled. */
export function Button({ label, onPress, selected, role = 'button' }: Props) {
  const { palette } = useLook();
  const state = role === 'radio' ? { 'aria-checked': selected } : { 'aria-selected': selected };

  return (
    <SoftPressable
      role={role}
      {...state}
      onPress={onPress}
      style={[styles.button, { backgroundColor: selected ? palette.accent : palette.surface }]}
    >
      <Text variant="strong" color={selected ? 'onAccent' : 'text'} style={styles.label}>
        {label}
      </Text>
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    borderRadius: 14,
  },
  label: { textAlign: 'center' },
});

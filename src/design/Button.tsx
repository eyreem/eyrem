import { StyleSheet } from 'react-native';

import { useLook } from './look';
import { SoftPressable } from './SoftPressable';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  /** For a choice among others: true for the chosen one. */
  selected?: boolean;
  /** For screen readers, when the words alone do not say on what. */
  spokenLabel?: string;
  /** Without a background, for a button that is repeated on many rows. */
  quiet?: boolean;
  /** `radio` when exactly one of the choices is always chosen. */
  role?: 'button' | 'radio';
};

/** A button made of words. The chosen one among several is filled. */
export function Button({ label, spokenLabel, onPress, selected, quiet, role = 'button' }: Props) {
  const { palette } = useLook();
  const state = role === 'radio' ? { 'aria-checked': selected } : { 'aria-selected': selected };

  return (
    <SoftPressable
      role={role}
      {...state}
      aria-label={spokenLabel ?? label}
      onPress={onPress}
      style={[
        styles.button,
        !quiet && { backgroundColor: selected ? palette.accent : palette.surface },
      ]}
    >
      <Text
        variant="strong"
        color={selected ? 'onAccent' : quiet ? 'accent' : 'text'}
        style={styles.label}
      >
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

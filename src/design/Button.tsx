import { Pressable, StyleSheet } from 'react-native';

import { useLook } from './look';
import { Text } from './Text';

type Props = {
  label: string;
  onPress: () => void;
  /** For a choice among others: true for the chosen one. */
  selected?: boolean;
};

/** A button made of words. */
export function Button({ label, onPress, selected }: Props) {
  const { palette } = useLook();

  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={selected}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: selected ? palette.tint : palette.surface,
          borderColor: pressed || selected ? palette.edge : palette.line,
        },
      ]}
    >
      <Text variant="strong" color={selected ? 'accent' : 'text'}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: 14,
  },
});

import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { useLook } from '@/design/look';
import { FACE, LIGHT } from '@/design/material';
import { Text } from '@/design/Text';

type Props = {
  label: string;
  /** What a screen reader says, when the number alone is not enough. */
  spoken: string;
  onPress: () => void;
  /** For a day or an hour that is over. */
  disabled: boolean;
  chosen?: boolean;
  /** A ring around it, for today. */
  marked?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** A day or an hour to pick. It lights up under the finger, and when it is the chosen one. */
export function PickerNumber(props: Props) {
  const { label, spoken, onPress, disabled, chosen = false, marked = false, style } = props;
  const { palette } = useLook();

  return (
    <Pressable
      role="button"
      aria-label={spoken}
      aria-selected={chosen}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.number,
        marked && { borderColor: palette.edge },
        (chosen || pressed) && FACE,
        disabled && styles.over,
        style,
      ]}
    >
      {({ pressed }) => (
        <Text
          variant="strong"
          maxFontSizeMultiplier={1.4}
          style={(chosen || pressed) && { color: LIGHT }}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  number: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
    borderRadius: 24,
  },
  over: { opacity: 0.4 },
});

import { useEffect, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Keyboard, StyleSheet, TextInput, View } from 'react-native';

import { useLook } from './look';
import type { FONTS } from './Text';

export type FieldRef = ComponentRef<typeof TextInput>;

type Props = {
  ref: RefObject<FieldRef | null>;
  /** For screen readers. The placeholder disappears once something is written. */
  label: string;
  placeholder: string;
  value: string;
  onChange: (text: string) => void;
  max: number;
  /** The keyboard's own Done key. It also closes the keyboard. */
  onDone: () => void;
  autoFocus?: boolean;
  /** Something more at the end of the field. */
  children?: ReactNode;
};

/** One line to write in. */
export function TextField({ ref, label, value, onChange, max, onDone, children, ...rest }: Props) {
  const { palette } = useLook();

  // Android's back button hides the keyboard but leaves the field focused, and React Native does
  // not open the keyboard for a field that is focused already. So the field lets go too.
  useEffect(() => {
    const hidden = Keyboard.addListener('keyboardDidHide', () => ref.current?.blur());
    return () => hidden.remove();
  }, [ref]);

  return (
    <View style={[styles.field, { backgroundColor: palette.surface }]}>
      <TextInput
        {...rest}
        ref={ref}
        accessibilityLabel={label}
        placeholderTextColor={palette.soft}
        value={value}
        onChangeText={onChange}
        maxLength={max}
        returnKeyType="done"
        onSubmitEditing={onDone}
        selectionColor={palette.accent}
        style={[styles.input, { color: palette.text, paddingRight: children ? 0 : 16 }]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flex: 1, flexDirection: 'row', alignItems: 'center', borderRadius: 14 },
  input: {
    flex: 1,
    // Browsers give an input a width of its own, too wide for a small screen.
    minWidth: 0,
    minHeight: 54,
    paddingLeft: 16,
    paddingVertical: 8,
    fontFamily: 'HankenGrotesk_400Regular' satisfies keyof typeof FONTS,
    fontSize: 17,
  },
});

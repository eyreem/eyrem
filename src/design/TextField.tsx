import type { ComponentRef, ReactNode, RefObject } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { useLook } from './look';
import { useLetGoWithKeyboard } from './screen';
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
  /** For a code: the keyboard does not correct it, suggest it or learn it. */
  secret?: boolean;
  /** Something more at the end of the field. */
  children?: ReactNode;
};

/** It stays readable, because a long code is copied by hand and must be looked at twice. */
const SECRET = {
  autoCapitalize: 'none',
  autoComplete: 'off',
  autoCorrect: false,
  importantForAutofill: 'no',
  // The only way on Android to have no suggestions, which are also what the keyboard learns.
  keyboardType: Platform.OS === 'android' ? 'visible-password' : 'default',
  spellCheck: false,
} satisfies TextInputProps;

/** One line to write in. */
export function TextField({
  ref,
  label,
  value,
  onChange,
  max,
  onDone,
  secret = false,
  children,
  ...rest
}: Props) {
  const { palette } = useLook();
  useLetGoWithKeyboard(ref);

  return (
    <View style={[styles.field, { backgroundColor: palette.surface }]}>
      <TextInput
        {...rest}
        {...(secret && SECRET)}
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

import { useRef, useState } from 'react';
import { Keyboard, Platform, StyleSheet, TextInput, View, type TextStyle } from 'react-native';

import { useLook } from '@/design/look';
import { MainButton } from '@/design/MainButton';
import { useLetGoWithKeyboard } from '@/design/screen';
import type { FONTS } from '@/design/Text';
import type { FieldRef } from '@/design/TextField';

import { WORDS_MAX } from './conversation';

/** Five lines. A longer message scrolls inside the field. */
const TALLEST = 130;

/** A phone makes the field higher by itself. A browser must be asked, in a word only it knows. */
const GROWS = Platform.OS === 'web' && ({ fieldSizing: 'content' } as TextStyle);

type Props = {
  busy: boolean;
  /** True once the words are saved. Otherwise they stay in the field. */
  onSend: (words: string) => Promise<boolean>;
  onStop: () => void;
};

/** Where the person writes. While Eyrem is busy, the button that sends is the one that stops. */
export function ChatField({ busy, onSend, onStop }: Props) {
  const { palette } = useLook();
  const input = useRef<FieldRef>(null);
  const [words, setWords] = useState('');
  useLetGoWithKeyboard(input);

  async function send() {
    if (await onSend(words)) setWords('');
  }

  return (
    <View style={styles.line}>
      <View style={[styles.field, { backgroundColor: palette.surface }]}>
        <TextInput
          ref={input}
          accessibilityLabel="Message"
          placeholder="Ask Eyrem anything"
          placeholderTextColor={palette.soft}
          value={words}
          onChangeText={setWords}
          maxLength={WORDS_MAX}
          multiline
          autoFocus
          // The Send key also closes the keyboard. The second line says it to browsers.
          submitBehavior="blurAndSubmit"
          blurOnSubmit
          returnKeyType="send"
          onSubmitEditing={send}
          selectionColor={palette.accent}
          style={[styles.input, GROWS, { color: palette.text }]}
        />
      </View>
      <MainButton
        icon={busy ? 'stop' : 'send'}
        label={busy ? 'Stop' : 'Send'}
        onPress={() => {
          if (busy) {
            onStop();
          } else if (words.trim()) {
            Keyboard.dismiss();
            void send();
          } else {
            input.current?.focus();
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  // The button stays at the bottom while the field grows.
  line: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  field: { flex: 1, borderRadius: 14 },
  input: {
    minHeight: 54,
    maxHeight: TALLEST,
    paddingHorizontal: 16,
    paddingVertical: 15,
    fontFamily: 'HankenGrotesk_400Regular' satisfies keyof typeof FONTS,
    fontSize: 17,
    textAlignVertical: 'center',
    borderRadius: 14,
  },
});

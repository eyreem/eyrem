import { useRef, useState } from 'react';
import { Keyboard, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/design/Button';
import { Text } from '@/design/Text';
import { TextField, type FieldRef } from '@/design/TextField';
import { TopicPage } from '@/features/home/TopicPage';

import { KEPT_DAYS } from '../activity/activity';
import type { ConnectProblem } from './useAccess';

/** Room for a code and the spaces between its groups. */
const CODE_MAX = 100;

const PROBLEMS: Record<ConnectProblem, string> = {
  wrong: 'This is not the right code. Look at it once more.',
  offline: 'I can’t reach the server. Is the internet on?',
  'not saved': 'This phone could not keep the code. Try again.',
  refused: 'The server does not accept this code any more. Write the new one.',
};

type Props = {
  problem: ConnectProblem | null;
  /** Ends once the code is checked. */
  onConnect: (code: string) => Promise<void>;
};

/** Before the first message: what leaves the phone, and the code that says yes to it. */
export function Connect({ problem, onConnect }: Props) {
  const insets = useSafeAreaInsets();
  const input = useRef<FieldRef>(null);
  const [code, setCode] = useState('');
  const [checking, setChecking] = useState(false);

  async function connect() {
    if (checking) return;
    if (!code.trim()) {
      input.current?.focus();
      return;
    }
    Keyboard.dismiss();
    setChecking(true);
    await onConnect(code);
    setChecking(false);
  }

  const news = checking
    ? 'Checking the code…'
    : problem
      ? PROBLEMS[problem]
      : 'It opens your server, so that nobody else can use it. You write it only once.';

  return (
    <TopicPage title="Before we talk" pose="waiting">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.page, { paddingBottom: insets.bottom + 20 }]}
      >
        <View style={styles.part}>
          <Text variant="heading">What leaves this phone</Text>
          <Text>
            What you write to me, with the rest of our talk of the day. It goes to your own server,
            then to an AI at Cloudflare. Cloudflare says it does not keep it or learn from it.
          </Text>
        </View>
        <View style={styles.part}>
          <Text variant="heading">What stays here</Text>
          <Text>
            Your tasks, plans and notes. I can’t see them yet. Our talks are kept on this phone
            only, for {KEPT_DAYS} days.
          </Text>
        </View>
        <View style={styles.part}>
          <Text variant="heading">Your code</Text>
          <View accessibilityLiveRegion="polite" style={styles.news}>
            <Text variant={problem && !checking ? 'strong' : 'body'}>{news}</Text>
          </View>
          <View style={styles.field}>
            <TextField
              ref={input}
              label="Your code"
              placeholder="ab12 cd34 …"
              value={code}
              onChange={setCode}
              max={CODE_MAX}
              secret
              onDone={Keyboard.dismiss}
            />
          </View>
        </View>
        <Button label="Agree and connect" selected onPress={connect} />
      </ScrollView>
    </TopicPage>
  );
}

const styles = StyleSheet.create({
  page: { gap: 18, paddingHorizontal: 20 },
  part: { gap: 4 },
  field: { flexDirection: 'row', marginTop: 8 },
  // Two lines, so that the field stays in its place whatever is said.
  news: { minHeight: 44 },
});

import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardOpen, useScreenSize } from '@/design/screen';
import { HIGH_SCREEN } from '@/features/home/layout';
import { Page } from '@/features/home/Page';

import { NotOpen } from '../activity/NotOpen';
import { useToday } from '../tasks/useToday';
import { ChatField } from './ChatField';
import { Conversation } from './Conversation';
import { EyremSide } from './EyremSide';
import { useChat } from './useChat';

type Props = {
  code: string;
  /** The server does not know the code any more. */
  onRefused: () => void;
};

/** The talk with Eyrem: what was said, Eyrem itself, and where to write. */
export function Chat({ code, onRefused }: Props) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const typing = useKeyboardOpen();
  const { height } = useScreenSize();
  const chat = useChat(code, onRefused);
  const { shown, state, answer } = chat;

  const back = () => router.dismissTo('/');

  if (typeof shown === 'string') {
    return (
      <Page onBack={back}>
        <NotOpen what="messages" state={shown} onRetry={chat.reopen} />
      </Page>
    );
  }

  const last = shown.messages.at(-1);
  return (
    <Page onBack={back}>
      <View style={styles.fill}>
        <Conversation
          messages={shown.messages}
          answer={answer}
          today={today}
          earlier={shown.earlier}
          onEarlier={chat.showEarlier}
        />
      </View>
      <View style={[styles.foot, { paddingBottom: insets.bottom + 12 }]}>
        {(height >= HIGH_SCREEN || !typing) && (
          <EyremSide state={state} last={last} onRetry={() => last && chat.retry(last.day)} />
        )}
        <ChatField
          busy={state === 'thinking' || state === 'talking'}
          onSend={chat.send}
          onStop={chat.stop}
        />
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  foot: { paddingHorizontal: 20 },
});

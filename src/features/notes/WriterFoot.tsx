import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/design/Button';
import { Text } from '@/design/Text';
import { Eyrem } from '@/robot/Eyrem';

import type { WriterState } from './writer';

const EYREM_WIDTH = 64;

const WORDS = {
  new: 'I save while you write.',
  saving: 'Saving…',
  saved: 'Saved',
  empty: 'An empty note is not kept.',
};

type Props = {
  /** 'new' until something is written. */
  state: WriterState | 'new';
  onRetry: () => void;
  onDrop: () => void;
};

/** Under the words: Eyrem writes along, and says whether they are safe on the phone. */
export function WriterFoot({ state, onRetry, onDrop }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.foot, { paddingBottom: insets.bottom + 8 }]}>
      {state === 'failed' ? (
        <>
          <Button label="Try again" onPress={onRetry} />
          <Button label="Leave without saving" onPress={onDrop} />
        </>
      ) : (
        <>
          <Eyrem pose="notebook" width={EYREM_WIDTH} />
          <Text variant="small" color="soft" style={styles.words}>
            {WORDS[state]}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  foot: {
    minHeight: 72,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  words: { flex: 1 },
});

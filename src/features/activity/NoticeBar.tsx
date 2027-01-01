import { StyleSheet, View } from 'react-native';

import { Button } from '@/design/Button';
import { Text } from '@/design/Text';

import { WORDS, type Change } from './activity';
import type { Undone } from './undo';
import type { Notice } from './useSaved';

const PROBLEMS = {
  'not saved': 'This was not saved. Your phone may be full. Try again.',
  'hour passed': 'That hour is already over. Pick a later one.',
  'not set to ring': 'Saved, but I could not set the reminders. Open the app again to retry.',
};

type Props = {
  notice: Notice;
  onUndo: (change: Change) => void;
  onRedo: (undone: Undone) => void;
};

/** Says what was just saved, with a way back. It stays until the next change, so nobody misses it. */
export function NoticeBar({ notice, onUndo, onRedo }: Props) {
  let words: string | null = null;
  let way: { label: string; take: () => void } | null = null;

  if (typeof notice === 'string') {
    words = PROBLEMS[notice];
  } else if (notice && 'row' in notice) {
    words = 'Undone';
    way = { label: 'Redo', take: () => onRedo(notice) };
  } else if (notice) {
    words = WORDS[notice.action];
    way = { label: 'Undo', take: () => onUndo(notice) };
  }

  return (
    <View accessibilityLiveRegion="polite">
      {words && (
        <View style={styles.bar}>
          <Text variant="strong" style={styles.words}>
            {words}
          </Text>
          {way && <Button label={way.label} onPress={way.take} />}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 8,
  },
  words: { flex: 1 },
});

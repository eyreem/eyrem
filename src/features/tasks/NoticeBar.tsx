import { StyleSheet, View } from 'react-native';

import { Button } from '@/design/Button';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import type { Action, Change } from './taskStore';
import type { Notice } from './useTasks';

const WORDS: Record<Action, string> = {
  added: 'Task added',
  changed: 'Task changed',
  done: 'Task done',
  reopened: 'Task open again',
  removed: 'Task removed',
};

type Props = { notice: Notice; onUndo: (change: Change) => void };

/** Says what was just saved, with a way back. It stays until the next change, so nobody misses it. */
export function NoticeBar({ notice, onUndo }: Props) {
  const { palette } = useLook();

  return (
    <View accessibilityLiveRegion="polite">
      {notice && (
        <View style={[styles.bar, { backgroundColor: palette.tint }]}>
          <Text variant="strong" style={styles.words}>
            {notice === 'not saved'
              ? 'This was not saved. Your phone may be full. Try again.'
              : WORDS[notice.action]}
          </Text>
          {notice !== 'not saved' && <Button label="Undo" onPress={() => onUndo(notice)} />}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 20,
    marginBottom: 8,
    paddingVertical: 6,
    paddingLeft: 16,
    paddingRight: 6,
    borderRadius: 18,
  },
  words: { flex: 1 },
});

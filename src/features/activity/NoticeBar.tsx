import { StyleSheet, View } from 'react-native';

import { Button } from '@/design/Button';
import { Text } from '@/design/Text';

import type { Action, Change } from './activity';
import type { Notice } from './useSaved';

const WORDS: Record<Action, string> = {
  'task.added': 'Task added',
  'task.changed': 'Task changed',
  'task.done': 'Task done',
  'task.reopened': 'Task open again',
  'task.removed': 'Task removed',
  'plan.added': 'Plan added',
  'plan.renamed': 'Plan renamed',
  'plan.removed': 'Plan removed. Its tasks stay.',
  'note.added': 'Note added',
  'note.changed': 'Note changed',
  'note.pinned': 'Note hung up',
  'note.unpinned': 'Note taken down',
  'note.removed': 'Note removed',
};

const PROBLEMS = {
  'not saved': 'This was not saved. Your phone may be full. Try again.',
  'hour passed': 'That hour is already over. Pick a later one.',
  'not set to ring': 'Saved, but I could not set the reminders. Open the app again to retry.',
};

type Props = { notice: Notice; onUndo: (change: Change) => void };

/** Says what was just saved, with a way back. It stays until the next change, so nobody misses it. */
export function NoticeBar({ notice, onUndo }: Props) {
  return (
    <View accessibilityLiveRegion="polite">
      {notice && (
        <View style={styles.bar}>
          <Text variant="strong" style={styles.words}>
            {typeof notice === 'string' ? PROBLEMS[notice] : WORDS[notice.action]}
          </Text>
          {typeof notice !== 'string' && <Button label="Undo" onPress={() => onUndo(notice)} />}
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

import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { Button } from '@/design/Button';
import { Text } from '@/design/Text';

import { timeOf } from '../tasks/time';
import { WORDS } from './activity';
import type { PastChange } from './history';
import { Thread } from './Thread';

/** Above this text size the hour and Undo go around the words, to leave them the width. */
const LARGEST_TEXT_ON_ONE_LINE = 1.3;
const HOUR_WIDTH = 42;

type Props = {
  change: PastChange;
  /** The thread ends with the oldest change. */
  last: boolean;
  onUndo: () => void;
};

/** One change, tied to the thread. Once undone it stays, with its knot open. */
export function HistoryRow({ change, last, onUndo }: Props) {
  const { fontScale } = useWindowDimensions();
  const large = fontScale > LARGEST_TEXT_ON_ONE_LINE;
  const { action, title, undone, canUndo } = change;
  const what = undone ? `${WORDS[action]} (undone)` : WORDS[action];

  return (
    <View style={styles.row}>
      <Thread tied={undone ? 'loop' : 'knot'} last={last} />
      <View style={[styles.content, !large && styles.line]}>
        <Text
          variant="small"
          color="soft"
          style={[styles.hour, !large && { width: HOUR_WIDTH * fontScale }]}
        >
          {timeOf(new Date(change.at))}
        </Text>
        <View style={!large && styles.words}>
          <Text variant="strong" color={undone ? 'soft' : 'text'} numberOfLines={2}>
            {title}
          </Text>
          <Text variant="small" color="soft" accessibilityLiveRegion="polite">
            {what}
          </Text>
        </View>
        {canUndo && (
          <Button
            quiet
            label="Undo"
            spokenLabel={`Undo: ${WORDS[action]}, ${title}`}
            onPress={onUndo}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  content: { flex: 1, alignItems: 'flex-start', paddingTop: 11, paddingBottom: 5 },
  // As high with Undo as without it, so that nothing moves when it leaves.
  line: { flexDirection: 'row', gap: 8, minHeight: 64 },
  hour: { lineHeight: 22, fontVariant: ['tabular-nums'] },
  words: { flex: 1 },
});

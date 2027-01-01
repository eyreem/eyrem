import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { dayLabel, dayOf, type Day } from './day';
import type { Task } from './task';

type Props = {
  task: Task;
  today: Day;
  /** Tasks for today already sit under the word "Today". */
  showDay: boolean;
  onToggle: () => void;
  onOpen: () => void;
};

export function TaskRow({ task, today, showDay, onToggle, onOpen }: Props) {
  const { palette } = useLook();
  const { title, dueDate, dueTime, completedAt } = task;
  const done = completedAt !== null;
  const when = completedAt
    ? finishedLabel(completedAt, today)
    : [showDay && dueDate && dayLabel(dueDate, today), dueTime].filter(Boolean).join(', ');

  return (
    <View style={[styles.row, { backgroundColor: palette.surface, borderColor: palette.line }]}>
      <Pressable
        role="checkbox"
        aria-checked={done}
        accessibilityLabel={title}
        onPress={onToggle}
        style={styles.check}
      >
        <View
          style={[
            styles.circle,
            { borderColor: done ? palette.accent : palette.edge },
            done && { backgroundColor: palette.accent },
          ]}
        >
          {done && <Icon name="tick" color={palette.onAccent} size={16} />}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={when ? `Change ${title}, ${when}` : `Change ${title}`}
        onPress={onOpen}
        style={styles.words}
      >
        <Text variant="strong" color={done ? 'soft' : 'text'} style={done && styles.done}>
          {title}
        </Text>
        {when !== '' && (
          <Text variant="small" color="soft">
            {when}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

/** "Finished today", "Finished 28 Dec": what a history needs to say. */
function finishedLabel(completedAt: string, today: Day): string {
  const day = dayLabel(dayOf(new Date(completedAt)), today);
  return `Finished ${day.charAt(0).toLowerCase()}${day.slice(1)}`;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', borderWidth: 1, borderRadius: 16 },
  check: { width: 52, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  circle: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 12,
  },
  words: { flex: 1, minHeight: 52, justifyContent: 'center', paddingVertical: 8, paddingRight: 16 },
  done: { textDecorationLine: 'line-through' },
});

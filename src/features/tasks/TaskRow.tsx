import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { shortLabel, type Day } from './day';
import type { Task } from './task';

type Props = {
  task: Task;
  /** The day of the page. */
  day: Day;
  today: Day;
  /** The first of its section has no line above it. */
  first: boolean;
  onToggle: () => void;
  onOpen: () => void;
};

export function TaskRow({ task, day, today, first, onToggle, onOpen }: Props) {
  const { palette } = useLook();
  const { title, dueDate, dueTime } = task;
  const done = task.completedAt !== null;
  // A late task on the page of today says its day. Otherwise the page already does.
  const late = !done && dueDate !== null && dueDate < day;
  const when = done ? null : late ? shortLabel(dueDate, today) : dueTime;

  return (
    <View style={styles.row}>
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
            { borderColor: palette.text },
            done && { backgroundColor: palette.accent, borderColor: palette.accent },
          ]}
        >
          {done && <Icon name="tick" color={palette.onAccent} />}
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={when ? `Change ${title}, ${when}` : `Change ${title}`}
        onPress={onOpen}
        style={[styles.words, !first && { borderTopWidth: 1, borderColor: palette.line }]}
      >
        <Text color={done ? 'soft' : 'text'} style={[styles.title, done && styles.done]}>
          {title}
        </Text>
        {when && (
          <Text variant="strong" color={late ? 'warm' : 'accent'} style={styles.when}>
            {when}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  // The circle lines up with the words of the page, and its touch area goes a little outside.
  row: { flexDirection: 'row', marginLeft: -10 },
  check: { width: 48, minHeight: 54, alignItems: 'center', justifyContent: 'center' },
  circle: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderRadius: 14,
  },
  words: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 54,
    marginLeft: 4,
    paddingVertical: 8,
  },
  title: { flex: 1, fontSize: 17 },
  done: { textDecorationLine: 'line-through' },
  when: { fontVariant: ['tabular-nums'] },
});

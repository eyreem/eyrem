import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/design/Icon';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import type { Task } from './task';

type Props = {
  task: Task;
  /** Its day or its hour, whichever the page does not say already. */
  when: string | null;
  late: boolean;
  /** The name of its plan, where the page does not say it already. */
  plan?: string | undefined;
  /** The first of its section has no line above it. */
  first: boolean;
  onToggle: () => void;
  onOpen: () => void;
};

export function TaskRow({ task, when, late, plan, first, onToggle, onOpen }: Props) {
  const { palette } = useLook();
  const { title } = task;
  const done = task.completedAt !== null;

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
        accessibilityLabel={[`Change ${title}`, when, plan].filter(Boolean).join(', ')}
        onPress={onOpen}
        style={[styles.words, !first && { borderTopWidth: 1, borderColor: palette.line }]}
      >
        <View style={styles.names}>
          <Text color={done ? 'soft' : 'text'} style={[styles.title, done && styles.done]}>
            {title}
          </Text>
          {plan && (
            <View style={styles.plan}>
              <Icon name="folder" color={palette.soft} size={16} />
              <Text variant="small" color="soft" numberOfLines={1} style={styles.planName}>
                {plan}
              </Text>
            </View>
          )}
        </View>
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
  names: { flex: 1 },
  title: { fontSize: 17 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  planName: { flex: 1 },
  done: { textDecorationLine: 'line-through' },
  when: { fontVariant: ['tabular-nums'] },
});

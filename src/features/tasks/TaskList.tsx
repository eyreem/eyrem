import { useState, type ReactElement } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { Text } from '@/design/Text';

import type { Day } from './day';
import { rowsOf, type Group, type Row, type Task } from './task';
import { TaskRow } from './TaskRow';

const NAMES: Record<Exclude<Group, 'done'>, string> = {
  late: 'Late',
  today: 'Today',
  later: 'Later',
  someday: 'No date',
};

type Props = {
  tasks: Task[];
  today: Day;
  header: ReactElement;
  onToggle: (task: Task) => void;
  onOpen: (task: Task) => void;
};

/** All the tasks, by day. The done ones wait behind their heading. */
export function TaskList({ tasks, today, header, onToggle, onOpen }: Props) {
  const [showDone, setShowDone] = useState(false);

  function renderRow({ item }: { item: Row }) {
    if (item.kind === 'task') {
      const { task, group } = item;
      return (
        <TaskRow
          task={task}
          today={today}
          showDay={group !== 'today'}
          onToggle={() => onToggle(task)}
          onOpen={() => onOpen(task)}
        />
      );
    }
    if (item.group !== 'done') {
      return (
        <Text variant="label" color="soft" role="heading" style={styles.heading}>
          {NAMES[item.group]}
        </Text>
      );
    }
    return (
      <Pressable
        accessibilityRole="button"
        aria-expanded={showDone}
        onPress={() => setShowDone(!showDone)}
        style={styles.doneHeading}
      >
        <Text variant="strong" color="soft">
          {`${showDone ? 'Hide' : 'Show'} ${item.count} done`}
        </Text>
      </Pressable>
    );
  }

  return (
    <Animated.FlatList
      data={rowsOf(tasks, today, showDone)}
      keyExtractor={(row) => (row.kind === 'task' ? row.task.id : row.group)}
      renderItem={renderRow}
      itemLayoutAnimation={LinearTransition}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <Text color="soft">Nothing to do yet. Write the first task below: I’ll keep it here.</Text>
      }
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  content: { gap: 8, paddingHorizontal: 20, paddingBottom: 16 },
  heading: { paddingTop: 8 },
  doneHeading: { minHeight: 48, justifyContent: 'center' },
});

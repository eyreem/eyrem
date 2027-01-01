import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { Text } from '@/design/Text';

import type { Day } from './day';
import { rowsOf, type Group, type Row, type Task } from './task';
import { TaskRow } from './TaskRow';

const NAMES: Record<Group, string> = {
  late: 'Late',
  today: 'Today',
  later: 'Later',
  someday: 'No date',
  done: 'Done',
};

type Props = {
  tasks: Task[];
  today: Day;
  header: ReactElement | undefined;
  onToggle: (task: Task) => void;
  onOpen: (task: Task) => void;
};

/** All the tasks, by day, then the done ones as a history. */
export function TaskList({ tasks, today, header, onToggle, onOpen }: Props) {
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
    return (
      <Text variant="heading" role="heading" style={styles.heading}>
        {NAMES[item.group]}
      </Text>
    );
  }

  return (
    <Animated.FlatList
      data={rowsOf(tasks, today)}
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
});

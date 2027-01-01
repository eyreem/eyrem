import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import type { Day } from './day';
import { FreeDay } from './FreeDay';
import { pageOf, type Row, type Section, type Task } from './task';
import { TaskRow } from './TaskRow';

const NAMES: Record<Section, string> = {
  todo: 'To do',
  someday: 'Any day',
  completed: 'Completed',
};

type Props = {
  tasks: Task[];
  day: Day;
  today: Day;
  header: ReactElement | undefined;
  onToggle: (task: Task) => void;
  onOpen: (task: Task) => void;
};

/** The page of one day: what is left to do, then what is done. */
export function TaskList({ tasks, day, today, header, onToggle, onOpen }: Props) {
  const { palette } = useLook();

  function renderRow({ item, index }: { item: Row; index: number }) {
    switch (item.kind) {
      case 'free':
        return <FreeDay why={item.why} />;
      case 'heading':
        return (
          <Text
            variant="heading"
            role="heading"
            style={[styles.heading, index > 0 && [styles.next, { borderColor: palette.line }]]}
          >
            {NAMES[item.section]}
          </Text>
        );
      case 'task':
        return (
          <TaskRow
            task={item.task}
            day={day}
            today={today}
            first={item.first}
            onToggle={() => onToggle(item.task)}
            onOpen={() => onOpen(item.task)}
          />
        );
    }
  }

  return (
    <Animated.FlatList
      // Another day is another page: it opens at its top, and nothing slides across.
      key={day}
      data={pageOf(tasks, day, today)}
      keyExtractor={keyOf}
      renderItem={renderRow}
      itemLayoutAnimation={LinearTransition}
      ListHeaderComponent={header}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    />
  );
}

function keyOf(row: Row): string {
  if (row.kind === 'task') return row.task.id;
  return row.kind === 'heading' ? row.section : row.kind;
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 20, paddingBottom: 16 },
  heading: { paddingTop: 16, paddingBottom: 2 },
  next: { marginTop: 10, borderTopWidth: 1 },
});

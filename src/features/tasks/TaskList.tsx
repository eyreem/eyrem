import type { ReactElement } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { shortLabel, type Day } from './day';
import type { Plan } from './plans/plan';
import { Rest } from '@/features/home/Rest';
import { pageOf, type Row, type Section, type Task } from './task';
import { TaskRow } from './TaskRow';

const NAMES: Record<Section, string> = {
  todo: 'To do',
  someday: 'Any day',
  completed: 'Completed',
};

/** Why nothing is left to do on a day. */
const FREE: Record<Extract<Row, { kind: 'free' }>['why'], { title: string; more?: string }> = {
  new: { title: 'Nothing to do yet', more: 'Write the first task below: I’ll keep it here.' },
  finished: { title: 'All done' },
  empty: { title: 'Nothing planned' },
};

type Props = {
  tasks: Task[];
  plans: Plan[];
  day: Day;
  today: Day;
  header: ReactElement;
  onToggle: (task: Task) => void;
  onOpen: (task: Task) => void;
};

/** The page of one day: what is left to do, then what is done. */
export function TaskList({ tasks, plans, day, today, header, onToggle, onOpen }: Props) {
  const { palette } = useLook();
  const planNames = new Map(plans.map(({ id, title }) => [id, title]));

  function renderRow({ item, index }: { item: Row; index: number }) {
    switch (item.kind) {
      case 'free':
        return <Rest {...FREE[item.why]} />;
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
      case 'task': {
        const { task, first } = item;
        // A late task on the page of today says its day. Otherwise the page already does.
        const late = !task.completedAt && task.dueDate !== null && task.dueDate < day;
        const when = late && task.dueDate ? shortLabel(task.dueDate, today) : task.dueTime;
        return (
          <TaskRow
            task={task}
            when={task.completedAt ? null : when}
            late={late}
            plan={task.planId ? planNames.get(task.planId) : undefined}
            first={first}
            onToggle={() => onToggle(task)}
            onOpen={() => onOpen(task)}
          />
        );
      }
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

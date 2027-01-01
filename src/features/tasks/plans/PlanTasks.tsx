import type { ReactElement } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { Button } from '@/design/Button';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { shortLabel, type Day } from '../day';
import { Rest } from '@/features/home/Rest';
import type { Task } from '../task';
import { TaskRow } from '../TaskRow';
import { PartHeading } from './PartHeading';
import { partsOf, progressOf, sayProgress, type Part } from './plan';
import { ProgressBar } from './ProgressBar';

type Props = {
  /** The tasks of the plan, in order. */
  tasks: Task[];
  today: Day;
  header: ReactElement;
  /** The part that new tasks go to. */
  chosen: string | null;
  folded: ReadonlySet<string>;
  onChoose: (part: string) => void;
  onFold: (part: string) => void;
  onNewPart: () => void;
  onToggle: (task: Task) => void;
  onOpen: (task: Task) => void;
};

/** How far a plan is, then its tasks, part by part. */
export function PlanTasks({ tasks, today, header, folded, ...rest }: Props) {
  const { palette } = useLook();
  const progress = progressOf(tasks);

  function renderTask(task: Task, index: number) {
    const late = !task.completedAt && task.dueDate !== null && task.dueDate < today;
    return (
      <Animated.View key={task.id} layout={LinearTransition}>
        <TaskRow
          task={task}
          when={task.dueDate && !task.completedAt ? shortLabel(task.dueDate, today) : null}
          late={late}
          first={index === 0}
          onToggle={() => rest.onToggle(task)}
          onOpen={() => rest.onOpen(task)}
        />
      </Animated.View>
    );
  }

  const renderPart = ({ name, tasks: its }: Part) => (
    <Animated.View key={name ?? ''} layout={LinearTransition}>
      {name && (
        <PartHeading
          name={name}
          folded={folded.has(name)}
          chosen={name === rest.chosen}
          onFold={() => rest.onFold(name)}
          onChoose={() => rest.onChoose(name)}
        />
      )}
      {!(name && folded.has(name)) && its.map(renderTask)}
    </Animated.View>
  );

  return (
    <>
      <View style={[styles.progress, { borderColor: palette.line }]}>
        <View style={styles.line}>
          <Text>{sayProgress(progress)}</Text>
          {progress.total > 0 && <Text style={styles.percent}>{progress.percent}%</Text>}
        </View>
        <ProgressBar percent={progress.percent} />
      </View>
      <Animated.ScrollView
        style={styles.list}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        {header}
        {tasks.length === 0 && (
          <Rest title="An empty plan" more="Write its first task below, or start with a part." />
        )}
        {partsOf(tasks).map(renderPart)}
        <View style={styles.newPart}>
          <Button label="New part" onPress={rest.onNewPart} />
        </View>
      </Animated.ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  progress: {
    gap: 8,
    paddingTop: 6,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
  },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
  percent: { fontVariant: ['tabular-nums'] },
  list: { flex: 1 },
  content: { paddingTop: 4, paddingHorizontal: 20, paddingBottom: 16 },
  newPart: { alignItems: 'center', paddingTop: 16 },
});

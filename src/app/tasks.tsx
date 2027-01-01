import { useEffect, useState } from 'react';
import { BackHandler, Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/design/Button';
import { IconButton } from '@/design/IconButton';
import { Text } from '@/design/Text';
import { TopicPage } from '@/features/home/TopicPage';
import { TOPICS } from '@/features/home/topics';
import { dateLine, dayName, type Day } from '@/features/tasks/day';
import { DayPicker } from '@/features/tasks/DayPicker';
import { NoticeBar } from '@/features/tasks/NoticeBar';
import { RingingNote } from '@/features/tasks/RingingNote';
import type { Task, TaskDraft } from '@/features/tasks/task';
import { TaskForm } from '@/features/tasks/TaskForm';
import { TaskList } from '@/features/tasks/TaskList';
import { useRinging } from '@/features/tasks/useReminders';
import { useTasks } from '@/features/tasks/TasksProvider';
import { useToday } from '@/features/tasks/useToday';
import { WeekStrip } from '@/features/tasks/WeekStrip';
import { useRobot } from '@/robot/RobotProvider';

export default function TasksScreen() {
  const { playWith } = useRobot();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const { saved, notice, retry, add, edit, finish, reopen, remove, undo } = useTasks();
  const { ringing, ask, repair } = useRinging();
  const [editing, setEditing] = useState<Task | null>(null);
  // Null follows today, also past midnight.
  const [picked, setPicked] = useState<Day | null>(null);
  const [picking, setPicking] = useState(false);
  const day = picked ?? today;

  // While a task is being changed, Android's back button leaves the change, not the screen.
  useEffect(() => {
    if (!editing) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setEditing(null);
      return true;
    });
    return () => back.remove();
  }, [editing]);

  function goTo(next: Day) {
    setPicked(next === today ? null : next);
    setPicking(false);
  }

  async function toggle(task: Task) {
    Keyboard.dismiss();
    if (task.completedAt) await reopen(task.id);
    else if (await finish(task.id)) playWith('cheer');
  }

  async function save(draft: TaskDraft) {
    const saved = await (editing ? edit(editing, draft) : add(draft));
    if (!saved) return false;
    setEditing(null);
    // The page goes where the task now is. Late tasks and the ones without a day are on today's.
    if (draft.dueDate !== editing?.dueDate) {
      goTo(draft.dueDate && draft.dueDate > today ? draft.dueDate : today);
    }
    // The first hour is the moment to ask for permission: now the person knows what it is for.
    if (draft.dueTime) void ask();
    return true;
  }

  async function removeEdited(task: Task) {
    if (await remove(task.id)) setEditing(null);
  }

  const page = {
    title: dayName(day, today),
    subtitle: dateLine(day, today),
    pose: TOPICS.tasks.pose,
  };

  if (typeof saved === 'string') {
    return (
      <TopicPage {...page}>
        <View style={styles.message}>
          {saved === 'loading' ? (
            <Text color="soft">Opening your tasks…</Text>
          ) : (
            <>
              <Text>Your tasks could not be opened. They are still on this phone.</Text>
              <Button label="Try again" onPress={retry} />
            </>
          )}
        </View>
      </TopicPage>
    );
  }

  const { tasks } = saved;
  const open = tasks.filter((task) => !task.completedAt);

  return (
    <TopicPage
      {...page}
      // A change has its own choice of day, and needs the room.
      action={
        !editing && (
          <IconButton icon="calendar" label="Pick a day" onPress={() => setPicking(true)} />
        )
      }
    >
      {!editing && (
        <WeekStrip
          day={day}
          busy={new Set(open.flatMap(({ dueDate }) => dueDate ?? []))}
          onChoose={goTo}
        />
      )}
      <TaskList
        tasks={tasks}
        day={day}
        today={today}
        header={
          ringing && open.some((task) => task.dueTime) ? (
            <RingingNote ringing={ringing} onRepair={repair} />
          ) : undefined
        }
        onToggle={toggle}
        onOpen={setEditing}
      />
      {/* No Undo during a change: it could take away the task that is being changed. */}
      <NoticeBar notice={editing && typeof notice !== 'string' ? null : notice} onUndo={undo} />
      <View style={{ paddingBottom: insets.bottom + 12 }}>
        {editing ? (
          <TaskForm
            key={editing.id}
            day={day}
            today={today}
            onSave={save}
            editing={{
              task: editing,
              onRemove: () => removeEdited(editing),
              onCancel: () => setEditing(null),
            }}
          />
        ) : (
          <TaskForm key="new" day={day} today={today} onSave={save} />
        )}
      </View>
      {picking && (
        <DayPicker chosen={day} today={today} onChoose={goTo} onClose={() => setPicking(false)} />
      )}
    </TopicPage>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'flex-start', gap: 12, paddingHorizontal: 20 },
});

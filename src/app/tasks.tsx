import { useEffect, useState } from 'react';
import { BackHandler, Keyboard, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/design/Button';
import { Text } from '@/design/Text';
import { TopicPage } from '@/features/home/TopicPage';
import { TOPICS } from '@/features/home/topics';
import { NoticeBar } from '@/features/tasks/NoticeBar';
import { RingingNote } from '@/features/tasks/RingingNote';
import type { Task, TaskDraft } from '@/features/tasks/task';
import { TaskForm } from '@/features/tasks/TaskForm';
import { TaskList } from '@/features/tasks/TaskList';
import { useRinging } from '@/features/tasks/useReminders';
import { useTasks } from '@/features/tasks/useTasks';
import { useToday } from '@/features/tasks/useToday';
import { useRobot } from '@/robot/RobotProvider';

export default function TasksScreen() {
  const { playWith } = useRobot();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const { tasks, notice, retry, add, edit, finish, reopen, remove, undo } = useTasks();
  const { ringing, ask, repair } = useRinging();
  const [editing, setEditing] = useState<Task | null>(null);

  // While a task is being changed, Android's back button leaves the change, not the screen.
  useEffect(() => {
    if (!editing) return;
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setEditing(null);
      return true;
    });
    return () => back.remove();
  }, [editing]);

  async function toggle(task: Task) {
    Keyboard.dismiss();
    if (task.completedAt) await reopen(task.id);
    else if (await finish(task.id)) playWith('cheer');
  }

  async function save(draft: TaskDraft) {
    const saved = await (editing ? edit(editing, draft) : add(draft));
    if (!saved) return false;
    setEditing(null);
    // The first hour is the moment to ask for permission: now the person knows what it is for.
    if (draft.dueTime) void ask();
    return true;
  }

  async function removeEdited(task: Task) {
    if (await remove(task.id)) setEditing(null);
  }

  const { name, intro, pose } = TOPICS.tasks;

  if (tasks === 'loading' || tasks === 'failed') {
    return (
      <TopicPage title={name} subtitle={intro} pose={pose}>
        <View style={styles.message}>
          {tasks === 'loading' ? (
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

  return (
    <TopicPage title={name} subtitle={intro} pose={pose}>
      <TaskList
        tasks={tasks}
        today={today}
        header={
          ringing && tasks.some((task) => task.dueTime && !task.completedAt) ? (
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
            today={today}
            onSave={save}
            editing={{
              task: editing,
              onRemove: () => removeEdited(editing),
              onCancel: () => setEditing(null),
            }}
          />
        ) : (
          <TaskForm key="new" today={today} onSave={save} />
        )}
      </View>
    </TopicPage>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'flex-start', gap: 12, paddingHorizontal: 20 },
});

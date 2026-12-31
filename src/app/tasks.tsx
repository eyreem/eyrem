import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/design/Button';
import { Text } from '@/design/Text';
import { TopicPage, TopicTitle } from '@/features/home/TopicPage';
import { NoticeBar } from '@/features/tasks/NoticeBar';
import type { Task } from '@/features/tasks/task';
import { TaskForm } from '@/features/tasks/TaskForm';
import { TaskList } from '@/features/tasks/TaskList';
import { useTasks } from '@/features/tasks/useTasks';
import { useToday } from '@/features/tasks/useToday';
import { useRobot } from '@/robot/RobotProvider';

export default function TasksScreen() {
  const { playWith } = useRobot();
  const insets = useSafeAreaInsets();
  const today = useToday();
  const { tasks, notice, retry, add, edit, finish, reopen, remove, undo } = useTasks();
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
    if (task.completedAt) await reopen(task.id);
    else if (await finish(task.id)) playWith('cheer');
  }

  async function closeAfter(saving: Promise<boolean>) {
    const saved = await saving;
    if (saved) setEditing(null);
    return saved;
  }

  if (tasks === 'loading' || tasks === 'failed') {
    return (
      <TopicPage>
        <View style={styles.message}>
          <TopicTitle topic="tasks" />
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
    <TopicPage>
      <TaskList
        tasks={tasks}
        today={today}
        header={<TopicTitle topic="tasks" />}
        onToggle={toggle}
        onOpen={setEditing}
      />
      {/* No Undo during a change: it could take away the task that is being changed. */}
      <NoticeBar notice={editing && notice !== 'not saved' ? null : notice} onUndo={undo} />
      <View style={{ paddingBottom: insets.bottom + 12 }}>
        {editing ? (
          <TaskForm
            key={editing.id}
            today={today}
            onSave={(draft) => closeAfter(edit(editing.id, draft))}
            editing={{
              task: editing,
              onRemove: () => closeAfter(remove(editing.id)),
              onCancel: () => setEditing(null),
            }}
          />
        ) : (
          <TaskForm key="new" today={today} onSave={add} />
        )}
      </View>
    </TopicPage>
  );
}

const styles = StyleSheet.create({
  message: { alignItems: 'flex-start', gap: 12, paddingHorizontal: 20 },
});

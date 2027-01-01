import { useState } from 'react';

import { IconButton } from '@/design/IconButton';
import { NotOpen } from '@/features/activity/NotOpen';
import { TopicPage } from '@/features/home/TopicPage';
import { TOPICS } from '@/features/home/topics';
import { dateLine, dayName, shortLabel, type Day } from '@/features/tasks/day';
import { DayPicker } from '@/features/tasks/DayPicker';
import { Foot } from '@/features/tasks/Foot';
import { RingingNote } from '@/features/tasks/RingingNote';
import type { Task, TaskDraft } from '@/features/tasks/task';
import { TaskForm } from '@/features/tasks/TaskForm';
import { TaskList } from '@/features/tasks/TaskList';
import { useTasks } from '@/features/tasks/TasksProvider';
import { useEditing } from '@/features/tasks/useEditing';
import { useRinging } from '@/features/tasks/useReminders';
import { useToday } from '@/features/tasks/useToday';
import { useToggle } from '@/features/tasks/useToggle';
import { WeekStrip } from '@/features/tasks/WeekStrip';

export default function TasksScreen() {
  const today = useToday();
  const { saved, retry, add, edit, remove } = useTasks();
  const toggle = useToggle();
  const { ringing, ask, repair } = useRinging();
  const [editing, setEditing] = useEditing<Task>();
  // Null follows today, also past midnight.
  const [picked, setPicked] = useState<Day | null>(null);
  const [picking, setPicking] = useState(false);
  const day = picked ?? today;
  // Nothing new can be done on a day that is over, so it is for today.
  const newDay = day < today ? today : day;

  function goTo(next: Day) {
    setPicked(next === today ? null : next);
    setPicking(false);
  }

  async function save(draft: TaskDraft) {
    const done = await (editing ? edit(editing, draft) : add(draft));
    if (!done) return false;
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
        <NotOpen what="tasks" state={saved} onRetry={retry} />
      </TopicPage>
    );
  }

  const { tasks, plans } = saved;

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
          busy={new Set(tasks.flatMap((task) => (task.completedAt ? [] : (task.dueDate ?? []))))}
          onChoose={goTo}
        />
      )}
      <TaskList
        tasks={tasks}
        plans={plans}
        day={day}
        today={today}
        header={<RingingNote tasks={tasks} ringing={ringing} onRepair={repair} />}
        onToggle={toggle}
        onOpen={setEditing}
      />
      <Foot at="Tasks" changing={editing !== null}>
        {editing ? (
          <TaskForm
            key={editing.id}
            today={today}
            task={editing}
            place={editing}
            placeholder="Its words"
            onSave={save}
            top={{
              title: 'Change this task',
              onRemove: () => removeEdited(editing),
              onCancel: () => setEditing(null),
            }}
          />
        ) : (
          <TaskForm
            key="new"
            today={today}
            place={{ dueDate: newDay, planId: null, part: null }}
            placeholder={newDay === today ? 'Add a task' : `Add to ${shortLabel(newDay, today)}`}
            onSave={save}
          />
        )}
      </Foot>
      {picking && (
        <DayPicker chosen={day} today={today} onChoose={goTo} onClose={() => setPicking(false)} />
      )}
    </TopicPage>
  );
}

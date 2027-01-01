import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { IconButton } from '@/design/IconButton';
import { NotOpen } from '@/features/activity/NotOpen';
import { GoBack } from '@/features/home/GoBack';
import { TopicPage } from '@/features/home/TopicPage';
import { Foot } from '@/features/tasks/Foot';
import { joinPart, tasksOf, type Plan } from '@/features/tasks/plans/plan';
import { PlanForm } from '@/features/tasks/plans/PlanForm';
import { PlanTasks } from '@/features/tasks/plans/PlanTasks';
import { RingingNote } from '@/features/tasks/RingingNote';
import type { Task, TaskDraft } from '@/features/tasks/task';
import { TaskForm } from '@/features/tasks/TaskForm';
import { useTasks } from '@/features/tasks/TasksProvider';
import { useEditing } from '@/features/tasks/useEditing';
import { useRinging } from '@/features/tasks/useReminders';
import { useToday } from '@/features/tasks/useToday';
import { useToggle } from '@/features/tasks/useToggle';

export default function PlanScreen() {
  const { plan: id } = useLocalSearchParams();
  const { saved, retry } = useTasks();

  if (typeof saved === 'string') {
    return (
      <TopicPage title="Plan" pose="notebook" backTo="/plans">
        <NotOpen what="tasks" state={saved} onRetry={retry} />
      </TopicPage>
    );
  }

  // Also when it was just removed: its Undo waits on the list of plans.
  const plan = saved.plans.find((one) => one.id === id);
  if (!plan) return <GoBack to="/plans" />;
  return <PlanPage plan={plan} tasks={tasksOf(plan.id, saved.tasks)} />;
}

function PlanPage({ plan, tasks }: { plan: Plan; tasks: Task[] }) {
  const today = useToday();
  const { add, edit, remove, renamePlan, removePlan } = useTasks();
  const toggle = useToggle();
  const { ringing, ask, repair } = useRinging();
  const [editing, setEditing] = useEditing<Task | 'name' | 'new part'>();
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
  const [chosen, setChosen] = useState<string | null>(null);
  // A part is gone with its last task.
  const part = tasks.some((task) => task.part === chosen) ? chosen : null;
  const task = typeof editing === 'object' ? editing : null;

  const unfold = (name: string) => setFolded(new Set([...folded].filter((one) => one !== name)));

  function fold(name: string) {
    if (folded.has(name)) return unfold(name);
    setFolded(new Set([...folded, name]));
    // What is written next must be seen.
    if (name === part) setChosen(null);
  }

  function choose(name: string) {
    unfold(name);
    setChosen(name === part ? null : name);
  }

  async function save(written: TaskDraft) {
    const draft = { ...written, part: written.part && joinPart(written.part, tasks) };
    const done = await (task ? edit(task, draft) : add(draft));
    if (!done) return false;
    if (draft.part) unfold(draft.part);
    // The next task most likely goes to the same new part.
    if (editing === 'new part') setChosen(draft.part);
    setEditing(null);
    // The first hour is the moment to ask for permission: now the person knows what it is for.
    if (draft.dueTime) void ask();
    return true;
  }

  async function rename(name: string) {
    const done = await renamePlan(plan.id, name);
    if (done) setEditing(null);
    return done;
  }

  async function removeTask(id: string) {
    if (await remove(id)) setEditing(null);
  }

  const cancel = () => setEditing(null);
  const place = { dueDate: null, planId: plan.id, part };

  return (
    <TopicPage
      title={plan.title}
      pose="notebook"
      backTo="/plans"
      action={
        !editing && (
          <IconButton icon="pencil" label="Change this plan" onPress={() => setEditing('name')} />
        )
      }
    >
      <PlanTasks
        tasks={tasks}
        today={today}
        header={<RingingNote tasks={tasks} ringing={ringing} onRepair={repair} />}
        chosen={part}
        folded={folded}
        onChoose={choose}
        onFold={fold}
        onNewPart={() => setEditing('new part')}
        onToggle={toggle}
        onOpen={setEditing}
      />
      <Foot at="Plans" changing={editing !== null}>
        {editing === 'name' ? (
          <PlanForm
            plan={plan}
            onSave={rename}
            top={{
              title: 'Change this plan',
              onRemove: () => removePlan(plan.id),
              onCancel: cancel,
            }}
          />
        ) : task ? (
          <TaskForm
            key={task.id}
            today={today}
            task={task}
            place={task}
            placeholder="Its words"
            asksPart
            onSave={save}
            top={{
              title: 'Change this task',
              onRemove: () => removeTask(task.id),
              onCancel: cancel,
            }}
          />
        ) : editing === 'new part' ? (
          <TaskForm
            key="new part"
            today={today}
            place={place}
            placeholder="Its first task"
            asksPart
            onSave={save}
            top={{ title: 'New part', onCancel: cancel }}
          />
        ) : (
          <TaskForm
            key="new"
            today={today}
            place={place}
            placeholder={part ? `Add to ${part}` : 'Add a task'}
            onSave={save}
          />
        )}
      </Foot>
    </TopicPage>
  );
}

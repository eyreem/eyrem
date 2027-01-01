import { useRouter } from 'expo-router';

import { TopicPage } from '@/features/home/TopicPage';
import { Foot } from '@/features/tasks/Foot';
import { NotOpen } from '@/features/tasks/NotOpen';
import { PlanForm } from '@/features/tasks/plans/PlanForm';
import { PlanList } from '@/features/tasks/plans/PlanList';
import { useTasks } from '@/features/tasks/TasksProvider';

export default function PlansScreen() {
  const router = useRouter();
  const { saved, addPlan } = useTasks();

  // `navigate` opens a plan once, even when it is tapped twice.
  const open = (id: string) => router.navigate(`/plans/${id}`);

  async function add(name: string) {
    const id = await addPlan(name);
    if (!id) return false;
    // An empty plan is useless: go and fill it.
    open(id);
    return true;
  }

  return (
    <TopicPage title="Plans" subtitle="Something big, in small tasks" pose="notebook">
      {typeof saved === 'string' ? (
        <NotOpen />
      ) : (
        <>
          <PlanList {...saved} onOpen={(plan) => open(plan.id)} />
          <Foot at="Plans" changing={false}>
            <PlanForm onSave={add} />
          </Foot>
        </>
      )}
    </TopicPage>
  );
}

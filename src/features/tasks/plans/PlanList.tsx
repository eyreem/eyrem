import { ScrollView, StyleSheet } from 'react-native';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { Rest } from '@/features/home/Rest';
import type { Task } from '../task';
import { sortPlans, type Plan, type PlanProgress } from './plan';
import { PlanRow } from './PlanRow';

type Props = { plans: Plan[]; tasks: Task[]; onOpen: (plan: Plan) => void };

/** The plans to work on, then the finished ones as a history. */
export function PlanList({ plans, tasks, onOpen }: Props) {
  const { palette } = useLook();
  const { open, completed } = sortPlans(plans, tasks);

  const showRow = (one: PlanProgress, index: number) => (
    <PlanRow key={one.plan.id} {...one} first={index === 0} onOpen={() => onOpen(one.plan)} />
  );

  return (
    <ScrollView
      style={styles.list}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}
    >
      {open.map(showRow)}
      {plans.length === 0 && (
        <Rest title="No plans yet" more="Name something big below. Then cut it into small tasks." />
      )}
      {open.length === 0 && completed.length > 0 && <Rest title="All done" />}
      {completed.length > 0 && (
        <Text
          variant="heading"
          role="heading"
          style={[styles.heading, { borderColor: palette.line }]}
        >
          Completed
        </Text>
      )}
      {completed.map(showRow)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { paddingHorizontal: 20, paddingBottom: 16 },
  heading: { paddingTop: 16, borderTopWidth: 1 },
});

import { Pressable, StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { sayProgress, type PlanProgress } from './plan';
import { ProgressBar } from './ProgressBar';

/** `first`: the first of its group has no line above it. */
type Props = PlanProgress & { first: boolean; onOpen: () => void };

export function PlanRow({ plan, progress, first, onOpen }: Props) {
  const { palette } = useLook();
  const words = sayProgress(progress);

  return (
    <Pressable
      role="button"
      aria-label={`${plan.title}, ${words}`}
      onPress={onOpen}
      style={[styles.row, !first && { borderTopWidth: 1, borderColor: palette.line }]}
    >
      <View style={styles.line}>
        <Text variant="strong" style={styles.name}>
          {plan.title}
        </Text>
        <Text style={styles.percent}>{progress.percent}%</Text>
      </View>
      <ProgressBar percent={progress.percent} />
      <Text variant="small" color="soft">
        {words}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 16 },
  line: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  name: { flex: 1, fontSize: 17 },
  percent: { fontVariant: ['tabular-nums'] },
});

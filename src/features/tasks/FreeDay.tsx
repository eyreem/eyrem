import { StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';
import { Eyrem } from '@/robot/Eyrem';
import { restingPose } from '@/robot/poses';

import type { Row } from './task';

type Why = Extract<Row, { kind: 'free' }>['why'];

const WORDS: Record<Why, { title: string; more?: string }> = {
  new: { title: 'Nothing to do yet', more: 'Write the first task below: I’ll keep it here.' },
  finished: { title: 'All done' },
  empty: { title: 'Nothing planned' },
};

/** Eyrem rests, because nothing is left to do. */
export function FreeDay({ why }: { why: Why }) {
  const { palette } = useLook();
  const { title, more } = WORDS[why];

  return (
    <View style={styles.free}>
      <Eyrem pose={restingPose(palette.dark)} width={188} />
      <View style={styles.words}>
        <Text variant="heading">{title}</Text>
        {more && <Text color="soft">{more}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  free: { alignItems: 'center', gap: 12, paddingVertical: 20 },
  words: { alignItems: 'center', gap: 2 },
});

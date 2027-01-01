import { StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { SoftPressable } from '@/design/SoftPressable';
import { Text } from '@/design/Text';

import { DRAWING_WIDTH } from './layout';
import { TopicDrawing } from './TopicDrawing';
import { TOPICS, type TopicId } from './topics';

/** A door to one topic, as a line of a list. */
export function TopicRow({ topic, onPress }: { topic: TopicId; onPress: () => void }) {
  const { palette } = useLook();
  const { name, blurb } = TOPICS[topic];

  return (
    <SoftPressable
      role="button"
      aria-label={`${name}. ${blurb}`}
      onPress={onPress}
      style={[styles.row, { borderColor: palette.line }]}
    >
      <TopicDrawing topic={topic} width={DRAWING_WIDTH} />
      <View style={styles.words}>
        <Text variant="strong">{name}</Text>
        <Text color="soft">{blurb}</Text>
      </View>
    </SoftPressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  words: { flex: 1 },
});

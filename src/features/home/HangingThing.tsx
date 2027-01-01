import { StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { Hanging } from './Hanging';
import { DRAWING_WIDTH } from './layout';
import { TopicDrawing } from './TopicDrawing';
import { TOPICS, type TopicId } from './topics';

const SWING_MS = { gmail: 5_200, messages: 6_400, notes: 5_800, tasks: 7_000 };

type Props = { topic: TopicId; width: number; thread: number; onPress: () => void };

/** A topic of the home, at the end of its thread. */
export function HangingThing({ topic, onPress, ...size }: Props) {
  const { palette } = useLook();
  const { name, blurb } = TOPICS[topic];

  return (
    <Hanging label={`${name}. ${blurb}`} swingMs={SWING_MS[topic]} onPress={onPress} {...size}>
      <TopicDrawing topic={topic} width={DRAWING_WIDTH} />
      <View style={{ backgroundColor: palette.canvas }}>
        <Text variant="small" numberOfLines={1} style={styles.name}>
          {name}
        </Text>
      </View>
    </Hanging>
  );
}

const styles = StyleSheet.create({
  name: { fontFamily: 'HankenGrotesk_600SemiBold', lineHeight: 20 },
});

import { StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';
import { Eyrem } from '@/robot/Eyrem';
import { restingPose } from '@/robot/poses';

/** Eyrem rests, because nothing is left to do here. */
export function Rest({ title, more }: { title: string; more?: string | undefined }) {
  const { palette } = useLook();

  return (
    <View style={styles.rest}>
      <Eyrem pose={restingPose(palette.dark)} width={188} />
      <View style={styles.words}>
        <Text variant="heading">{title}</Text>
        {more && (
          <Text color="soft" style={styles.more}>
            {more}
          </Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rest: { alignItems: 'center', gap: 12, paddingVertical: 20 },
  words: { alignItems: 'center', gap: 2 },
  more: { textAlign: 'center' },
});

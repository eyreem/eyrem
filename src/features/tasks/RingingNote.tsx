import { StyleSheet, View } from 'react-native';

import { Button } from '@/design/Button';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import type { Ringing } from './notifications';

const NOTES: Record<Exclude<Ringing, 'on time'>, { words: string; repair?: string }> = {
  off: { words: 'Notifications are off, so I can’t ring for your tasks.', repair: 'Allow' },
  late: { words: 'Android may let me ring a few minutes late.', repair: 'Be on time' },
  'always late': { words: 'On this phone, I may ring a few minutes late.' },
  preview: { words: 'I ring on the phone, not in this preview.' },
};

/** Says the truth when a reminder may not ring, or not on time, and how to repair it. */
export function RingingNote({ ringing, onRepair }: { ringing: Ringing; onRepair: () => void }) {
  const { palette } = useLook();
  if (ringing === 'on time') return null;
  const { words, repair } = NOTES[ringing];

  return (
    <View style={[styles.note, { borderColor: palette.tintEdge }]}>
      <Text color="soft" style={styles.words}>
        {words}
      </Text>
      {repair && <Button label={repair} onPress={onRepair} />}
    </View>
  );
}

const styles = StyleSheet.create({
  note: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
    paddingVertical: 6,
    paddingLeft: 20,
    paddingRight: 6,
    borderWidth: 1,
    borderRadius: 30,
  },
  words: { flex: 1 },
});

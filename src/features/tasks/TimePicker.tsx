import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/design/Button';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { PickerNumber } from './PickerNumber';
import { HOURS, MINUTES, type Time } from './time';

type Props = {
  /** False for an hour that is over. */
  isPossible: (time: Time) => boolean;
  onChoose: (time: Time) => void;
  onClose: () => void;
};

/** Picks an hour, then the minutes. The last minutes tell if an hour still has some to come. */
export function TimePicker({ isPossible, onChoose, onClose }: Props) {
  const { palette } = useLook();
  const [hour, setHour] = useState<string | null>(null);

  const lastMinutes = MINUTES.at(-1);
  const choices = hour
    ? MINUTES.map((minutes) => ({ label: `${hour}:${minutes}`, time: `${hour}:${minutes}` }))
    : HOURS.map((one) => ({ label: one, time: `${one}:${lastMinutes}` }));

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.middle}>
        <Pressable
          accessibilityLabel="Close"
          onPress={onClose}
          style={[styles.outside, { backgroundColor: palette.canvas }]}
        />
        <View
          style={[styles.clock, { backgroundColor: palette.surface, borderColor: palette.line }]}
        >
          <View style={styles.header}>
            <Text variant="strong" role="heading" accessibilityLiveRegion="polite">
              {hour ? 'At what minute?' : 'At what hour?'}
            </Text>
            {hour && <Button label="Other hour" onPress={() => setHour(null)} />}
          </View>
          <View style={styles.choices}>
            {choices.map(({ label, time }) => (
              <PickerNumber
                key={label}
                label={label}
                spoken={hour ? label : `${label} o’clock`}
                disabled={!isPossible(time)}
                onPress={() => (hour ? onChoose(time) : setHour(label))}
                style={{ width: hour ? '33.33%' : '16.66%' }}
              />
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 8 },
  outside: { ...StyleSheet.absoluteFill, opacity: 0.8 },
  clock: { width: '100%', maxWidth: 360, padding: 6, borderWidth: 1, borderRadius: 22 },
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingLeft: 16,
  },
  choices: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 4 },
});

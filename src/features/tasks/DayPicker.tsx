import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { IconButton } from '@/design/IconButton';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { addMonths, dateNumber, longLabel, monthLabel, monthOf, weeksOf, type Day } from './day';
import { PickerNumber } from './PickerNumber';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

type Props = {
  chosen: Day | null;
  today: Day;
  /** The first day that can be picked. Without it, all of them can. */
  from?: Day;
  onChoose: (day: Day) => void;
  onClose: () => void;
};

/** A month to pick a day from. */
export function DayPicker({ chosen, today, from, onChoose, onClose }: Props) {
  const { palette } = useLook();
  const [month, setMonth] = useState(monthOf(chosen && !(from && chosen < from) ? chosen : today));

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.middle}>
        <Pressable
          accessibilityLabel="Close"
          onPress={onClose}
          style={[styles.outside, { backgroundColor: palette.canvas }]}
        />
        <View style={[styles.calendar, { backgroundColor: palette.surface }]}>
          <View style={styles.header}>
            {!from || month > monthOf(from) ? (
              <IconButton
                icon="back"
                label="Month before"
                onPress={() => setMonth(addMonths(month, -1))}
              />
            ) : (
              <View style={styles.noButton} />
            )}
            <Text variant="strong" role="heading" accessibilityLiveRegion="polite">
              {monthLabel(month)}
            </Text>
            <IconButton
              icon="next"
              label="Month after"
              onPress={() => setMonth(addMonths(month, 1))}
            />
          </View>
          <View style={styles.week} aria-hidden>
            {WEEKDAYS.map((name) => (
              <View key={name} style={styles.place}>
                <Text variant="small" color="soft" maxFontSizeMultiplier={1.4}>
                  {name}
                </Text>
              </View>
            ))}
          </View>
          {weeksOf(month).map((week, index) => (
            <View key={index} style={styles.week}>
              {week.map((day, place) =>
                day ? (
                  <PickerNumber
                    key={day}
                    label={dateNumber(day)}
                    spoken={longLabel(day)}
                    disabled={from !== undefined && day < from}
                    chosen={day === chosen}
                    marked={day === today}
                    onPress={() => onChoose(day)}
                    style={styles.place}
                  />
                ) : (
                  <View key={place} style={styles.place} />
                ),
              )}
            </View>
          ))}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 12 },
  outside: { ...StyleSheet.absoluteFill, opacity: 0.8 },
  calendar: { width: '100%', maxWidth: 360, padding: 12, borderRadius: 24 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  noButton: { width: 48 },
  week: { flexDirection: 'row' },
  place: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
});

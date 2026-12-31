import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';

import { IconButton } from '@/design/IconButton';
import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { addMonths, longLabel, monthLabel, monthOf, weeksOf, type Day } from './day';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

type Props = {
  chosen: Day | null;
  today: Day;
  onChoose: (day: Day) => void;
  onClose: () => void;
};

/** A month to pick a day from. Days that are over cannot be picked. */
export function DayPicker({ chosen, today, onChoose, onClose }: Props) {
  const { palette } = useLook();
  const [month, setMonth] = useState(monthOf(chosen && chosen > today ? chosen : today));

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.middle}>
        <Pressable
          accessibilityLabel="Close"
          onPress={onClose}
          style={[styles.outside, { backgroundColor: palette.canvas }]}
        />
        <View
          style={[styles.calendar, { backgroundColor: palette.surface, borderColor: palette.line }]}
        >
          <View style={styles.header}>
            {month > monthOf(today) ? (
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
                  <Pressable
                    key={day}
                    accessibilityRole="button"
                    accessibilityLabel={longLabel(day)}
                    aria-selected={day === chosen}
                    disabled={day < today}
                    onPress={() => onChoose(day)}
                    style={[
                      styles.place,
                      styles.day,
                      day === today && { borderColor: palette.edge },
                      day === chosen && { backgroundColor: palette.accent },
                      day < today && styles.over,
                    ]}
                  >
                    <Text
                      variant="strong"
                      maxFontSizeMultiplier={1.4}
                      style={day === chosen && { color: palette.onAccent }}
                    >
                      {Number(day.slice(-2))}
                    </Text>
                  </Pressable>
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
  calendar: { width: '100%', maxWidth: 360, padding: 12, borderWidth: 1, borderRadius: 22 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  noButton: { width: 48 },
  week: { flexDirection: 'row' },
  place: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  day: { borderWidth: 1, borderColor: 'transparent', borderRadius: 14 },
  over: { opacity: 0.4 },
});

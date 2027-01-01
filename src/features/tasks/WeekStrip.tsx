import { Pressable, StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';

import { dateNumber, longLabel, weekdayLabel, weekOf, type Day } from './day';

type Props = {
  day: Day;
  /** Days that have something left to do. */
  busy: ReadonlySet<Day>;
  onChoose: (day: Day) => void;
};

/** The week around the day on the screen. One tap goes to another day. */
export function WeekStrip({ day, busy, onChoose }: Props) {
  const { palette } = useLook();

  return (
    <View role="radiogroup" aria-label="Week" style={[styles.week, { borderColor: palette.line }]}>
      {weekOf(day).map((one) => {
        const chosen = one === day;
        return (
          <Pressable
            key={one}
            role="radio"
            aria-checked={chosen}
            aria-label={busy.has(one) ? `${longLabel(one)}, something to do` : longLabel(one)}
            onPress={() => onChoose(one)}
            style={styles.day}
          >
            <Text
              variant="small"
              color={chosen ? 'text' : 'soft'}
              maxFontSizeMultiplier={1.2}
              style={chosen && styles.chosenName}
            >
              {weekdayLabel(one)}
            </Text>
            <View style={[styles.number, chosen && { backgroundColor: palette.accent }]}>
              <Text
                variant="strong"
                color={chosen ? 'onAccent' : 'text'}
                maxFontSizeMultiplier={1.3}
              >
                {dateNumber(one)}
              </Text>
            </View>
            <View style={[styles.dot, busy.has(one) && { backgroundColor: palette.accent }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  week: {
    flexDirection: 'row',
    marginHorizontal: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  day: { flex: 1, alignItems: 'center', gap: 3 },
  chosenName: { fontFamily: 'HankenGrotesk_600SemiBold' },
  number: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
  },
  dot: { width: 5, height: 5, borderRadius: 3 },
});

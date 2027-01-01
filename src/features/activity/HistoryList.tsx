import { SectionList, StyleSheet, View } from 'react-native';

import { Text } from '@/design/Text';
import { Rest } from '@/features/home/Rest';

import { dateLine, dayName, type Day } from '../tasks/day';
import { KEPT_DAYS, type Change } from './activity';
import { byDay, type PastChange } from './history';
import { HistoryRow } from './HistoryRow';
import { Thread, THREAD_COLUMN, ThreadStart } from './Thread';

type Props = { history: PastChange[]; today: Day; onUndo: (change: Change) => void };

/** All the changes on one thread, day after day, the last one first. */
export function HistoryList({ history, today, onUndo }: Props) {
  if (history.length === 0) {
    return (
      <View style={styles.empty}>
        <Rest title="Nothing yet" more="What changes in your tasks, plans and notes comes here." />
      </View>
    );
  }

  const oldest = history.at(-1);
  return (
    <>
      <ThreadStart />
      <SectionList
        sections={byDay(history)}
        keyExtractor={(change) => String(change.id)}
        stickySectionHeadersEnabled={false}
        renderSectionHeader={({ section: { day } }) => (
          <View style={styles.day}>
            <Thread />
            <View style={styles.name}>
              <Text variant="heading" role="heading">
                {dayName(day, today)}
              </Text>
              <Text variant="small" color="soft">
                {dateLine(day, today)}
              </Text>
            </View>
          </View>
        )}
        renderItem={({ item }) => (
          <HistoryRow change={item} last={item === oldest} onUndo={() => onUndo(item)} />
        )}
        ListFooterComponent={
          <Text variant="small" color="soft" style={styles.end}>
            A change is kept {KEPT_DAYS} days.
          </Text>
        }
        style={styles.list}
        contentContainerStyle={styles.content}
      />
    </>
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { paddingLeft: 20, paddingRight: 8, paddingBottom: 16 },
  empty: { flex: 1, paddingHorizontal: 20 },
  day: { flexDirection: 'row', gap: 8 },
  name: { flex: 1, paddingTop: 8, paddingBottom: 6 },
  end: { marginTop: 8, marginLeft: THREAD_COLUMN + 8 },
});

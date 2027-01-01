import { FlatList, StyleSheet } from 'react-native';

import { Text } from '@/design/Text';
import { Rest } from '@/features/home/Rest';
import type { Day } from '@/features/tasks/day';

import { HungNotes } from './HungNotes';
import { findNotes, type Note } from './note';
import { NoteRow } from './NoteRow';

type Props = { notes: Note[]; query: string; today: Day; onOpen: (note: Note) => void };

/** The hung notes, then the others. During a search they are all together in one list. */
export function NoteList({ notes, query, today, onOpen }: Props) {
  const searching = query.trim() !== '';
  const found = findNotes(notes, query);
  const hung = searching ? [] : found.filter((note) => note.pinned);
  const rows = searching ? found : found.filter((note) => !note.pinned);

  return (
    <FlatList
      data={rows}
      keyExtractor={(note) => note.id}
      renderItem={({ item, index }) => (
        <NoteRow
          note={item}
          today={today}
          query={query}
          first={index === 0}
          onOpen={() => onOpen(item)}
        />
      )}
      ListHeaderComponent={hung.length > 0 ? <HungNotes notes={hung} onOpen={onOpen} /> : undefined}
      ListHeaderComponentStyle={styles.hung}
      ListEmptyComponent={
        searching ? (
          <Text color="soft">No note has these words.</Text>
        ) : hung.length === 0 ? (
          <Rest title="No notes yet" more="An idea, an address, a list. Write it below." />
        ) : undefined
      }
      keyboardShouldPersistTaps="handled"
      style={styles.list}
      contentContainerStyle={styles.content}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  // The rail goes from one side of the column to the other.
  hung: { marginHorizontal: -20 },
});

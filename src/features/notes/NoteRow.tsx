import { Pressable, StyleSheet, View } from 'react-native';

import { useLook } from '@/design/look';
import { Text } from '@/design/Text';
import { dayOf, longLabel, shortLabel, type Day } from '@/features/tasks/day';

import { previewOf, titleOf, type Note } from './note';

type Props = {
  note: Note;
  today: Day;
  /** What is being searched. The row shows where it was found. */
  query: string;
  /** The first row has no line above it. */
  first: boolean;
  onOpen: () => void;
};

export function NoteRow({ note, today, query, first, onOpen }: Props) {
  const { palette } = useLook();
  const title = titleOf(note.text);
  const preview = previewOf(note.text, query);
  const day = dayOf(new Date(note.updatedAt));

  return (
    <Pressable
      role="button"
      aria-label={`${title}, ${longLabel(day)}`}
      onPress={onOpen}
      style={[styles.row, !first && { borderTopWidth: 1, borderColor: palette.line }]}
    >
      <View style={styles.line}>
        <Text variant="strong" numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <Text variant="small" color="soft">
          {shortLabel(day, today)}
        </Text>
      </View>
      {preview !== '' && (
        <Text variant="small" color="soft" numberOfLines={1}>
          {preview}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 60, justifyContent: 'center', gap: 2, paddingVertical: 12 },
  line: { flexDirection: 'row', alignItems: 'baseline', gap: 12 },
  title: { flex: 1, fontSize: 17 },
});

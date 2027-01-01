import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Keyboard, StyleSheet, View } from 'react-native';

import { IconButton } from '@/design/IconButton';
import { useKeyboardOpen } from '@/design/screen';
import { TextField, type FieldRef } from '@/design/TextField';
import { NoticeBar } from '@/features/activity/NoticeBar';
import { NotOpen } from '@/features/activity/NotOpen';
import { TopicPage } from '@/features/home/TopicPage';
import { TOPICS } from '@/features/home/topics';
import { NewNote } from '@/features/notes/NewNote';
import { NoteList } from '@/features/notes/NoteList';
import { useNotes } from '@/features/notes/NotesProvider';
import { useToday } from '@/features/tasks/useToday';

const { name, blurb, pose } = TOPICS.notes;
const SEARCH_MAX = 100;

export default function NotesScreen() {
  const router = useRouter();
  const today = useToday();
  const typing = useKeyboardOpen();
  const { notes, notice, retry, undo, redo } = useNotes();
  const [query, setQuery] = useState('');
  const search = useRef<FieldRef>(null);

  // `navigate` opens a note once, even when it is tapped twice.
  const open = (id: string) => router.navigate(`/notes/${id}`);

  if (typeof notes === 'string') {
    return (
      <TopicPage title={name} subtitle={blurb} pose={pose}>
        <NotOpen what="notes" state={notes} onRetry={retry} />
      </TopicPage>
    );
  }

  const count = notes.length;
  return (
    <TopicPage
      title={name}
      subtitle={count === 0 ? blurb : count === 1 ? '1 note' : `${count} notes`}
      pose={pose}
    >
      {count > 0 && (
        <View style={styles.search}>
          <TextField
            ref={search}
            label="Search"
            placeholder="Search your notes"
            value={query}
            onChange={setQuery}
            max={SEARCH_MAX}
            onDone={Keyboard.dismiss}
          >
            {query !== '' && (
              <IconButton icon="close" label="Clear the search" onPress={() => setQuery('')} />
            )}
          </TextField>
        </View>
      )}
      <NoteList
        notes={notes}
        query={count > 0 ? query : ''}
        today={today}
        onOpen={(note) => open(note.id)}
      />
      <NoticeBar notice={notice} onUndo={undo} onRedo={redo} />
      {!typing && <NewNote onPress={() => open('new')} />}
    </TopicPage>
  );
}

const styles = StyleSheet.create({
  search: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 4 },
});

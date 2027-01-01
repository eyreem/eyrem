import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, TextInput } from 'react-native';

import { IconButton } from '@/design/IconButton';
import { useLook } from '@/design/look';
import { useBackButton, useLetGoWithKeyboard } from '@/design/screen';
import type { FONTS } from '@/design/Text';
import type { FieldRef } from '@/design/TextField';
import { NoticeBar } from '@/features/activity/NoticeBar';
import { NotOpen } from '@/features/activity/NotOpen';
import { GoBack } from '@/features/home/GoBack';
import { Page } from '@/features/home/Page';
import { TopicPage } from '@/features/home/TopicPage';
import { TEXT_MAX, type Note } from '@/features/notes/note';
import { useNotes } from '@/features/notes/NotesProvider';
import { createWriter, type WriterState } from '@/features/notes/writer';
import { WriterFoot } from '@/features/notes/WriterFoot';

/** The address of a note that does not exist yet. */
const NEW = 'new';

export default function NoteScreen() {
  const { note: id } = useLocalSearchParams();
  const { notes, retry } = useNotes();

  if (typeof notes === 'string') {
    return (
      <TopicPage title="Note" pose="notebook" backTo="/notes">
        <NotOpen what="notes" state={notes} onRetry={retry} />
      </TopicPage>
    );
  }

  const note = notes.find((one) => one.id === id) ?? null;
  // Also when it was just removed: its Undo waits on the list.
  if (!note && id !== NEW) return <GoBack to="/notes" />;
  return <NotePage opened={note} notes={notes} />;
}

function NotePage({ opened, notes }: { opened: Note | null; notes: Note[] }) {
  const { palette } = useLook();
  const router = useRouter();
  const { write, removeEmptied, pin, remove, notice, undo, redo, forgetNotice } = useNotes();
  const [id, setId] = useState(opened?.id ?? null);
  const [state, setState] = useState<WriterState | 'new'>('new');
  const [writer] = useState(() =>
    createWriter(opened, { write, removeEmptied }, { onState: setState, onAdded: setId }),
  );
  const input = useRef<FieldRef>(null);
  const note = notes.find((one) => one.id === id);

  useLetGoWithKeyboard(input);
  useFocusEffect(forgetNotice);

  // Android can close an app that is not in front without a word.
  useEffect(() => {
    const app = AppState.addEventListener('change', (now) => {
      if (now !== 'active') void writer.save();
    });
    return () => app.remove();
  }, [writer]);

  // A reminder can open another screen while the person writes.
  useFocusEffect(useCallback(() => () => void writer.save(), [writer]));

  const leave = useCallback(async () => {
    if (await writer.finish()) router.dismissTo('/notes');
  }, [router, writer]);
  useBackButton(leave);

  function drop() {
    writer.drop();
    forgetNotice();
    router.dismissTo('/notes');
  }

  // Undo brings back the whole note as it was, so the words are saved apart, before.
  async function change(work: () => Promise<boolean>) {
    if (await writer.settle()) await work();
  }

  if (id && !note) return <GoBack to="/notes" />;

  return (
    <Page
      onBack={leave}
      action={
        note &&
        state !== 'empty' && (
          <>
            <IconButton
              icon="pin"
              label="Hang at the top"
              selected={note.pinned}
              onPress={() => change(() => pin(note.id, !note.pinned))}
            />
            <IconButton
              icon="bin"
              label="Remove this note"
              onPress={() => change(() => remove(note.id))}
            />
          </>
        )
      }
    >
      <TextInput
        ref={input}
        accessibilityLabel="Note"
        placeholder="The first line is the title"
        placeholderTextColor={palette.soft}
        defaultValue={opened?.text}
        onChangeText={writer.write}
        maxLength={TEXT_MAX}
        multiline
        autoFocus={!opened}
        selectionColor={palette.accent}
        style={[styles.words, { color: palette.text }]}
      />
      {/* Undo waits on the list: here it could take away what is being written. */}
      <NoticeBar notice={typeof notice === 'string' ? notice : null} onUndo={undo} onRedo={redo} />
      <WriterFoot state={state} onRetry={writer.save} onDrop={drop} />
    </Page>
  );
}

const styles = StyleSheet.create({
  words: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 8,
    fontFamily: 'HankenGrotesk_400Regular' satisfies keyof typeof FONTS,
    fontSize: 18,
    lineHeight: 27,
    textAlignVertical: 'top',
  },
});

import { useFocusEffect } from 'expo-router';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Change } from '@/features/activity/activity';
import { HistoryList } from '@/features/activity/HistoryList';
import { NoticeBar } from '@/features/activity/NoticeBar';
import { NotOpen } from '@/features/activity/NotOpen';
import { useHistory } from '@/features/activity/useHistory';
import { TopicPage } from '@/features/home/TopicPage';
import { useNotes } from '@/features/notes/NotesProvider';
import { useTasks } from '@/features/tasks/TasksProvider';
import { useToday } from '@/features/tasks/useToday';

export default function ActivityScreen() {
  const insets = useSafeAreaInsets();
  const today = useToday();
  const tasks = useTasks();
  const notes = useNotes();
  const { history, retry } = useHistory();

  useFocusEffect(tasks.forgetNotice);
  useFocusEffect(notes.forgetNotice);

  // Each feature takes back its own changes, so its screens and its reminders follow.
  function undo(change: Change) {
    tasks.forgetNotice();
    notes.forgetNotice();
    void (change.action.startsWith('note.') ? notes : tasks).undo(change);
  }

  return (
    <TopicPage title="Activity" subtitle="What changed" pose="thread">
      {typeof history === 'string' ? (
        <NotOpen what="changes" state={history} onRetry={retry} />
      ) : (
        <>
          <HistoryList history={history} today={today} onUndo={undo} />
          <View style={{ paddingTop: 8, paddingBottom: insets.bottom }}>
            <NoticeBar notice={tasks.notice} onUndo={tasks.undo} onRedo={tasks.redo} />
            <NoticeBar notice={notes.notice} onUndo={notes.undo} onRedo={notes.redo} />
          </View>
        </>
      )}
    </TopicPage>
  );
}

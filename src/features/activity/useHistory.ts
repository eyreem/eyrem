import { useEffect, useState } from 'react';

import { inTransaction } from '@/db/database';

import { useNotes } from '../notes/NotesProvider';
import { useTasks } from '../tasks/TasksProvider';
import { readHistory, type PastChange } from './history';

async function read(): Promise<PastChange[] | 'failed'> {
  try {
    return await inTransaction(readHistory);
  } catch (error) {
    console.warn('The history could not be read', error);
    return 'failed';
  }
}

/** Every change that is still kept. It is never changed from here, only read. */
export function useHistory() {
  const { saved } = useTasks();
  const { notes } = useNotes();
  const [history, setHistory] = useState<PastChange[] | 'loading' | 'failed'>('loading');

  // Whatever changes gives new tasks or new notes, so that is when there is something new to read.
  useEffect(() => {
    void read().then(setHistory);
  }, [saved, notes]);

  return {
    history,
    retry: () => {
      setHistory('loading');
      void read().then(setHistory);
    },
  };
}

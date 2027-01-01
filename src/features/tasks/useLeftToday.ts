import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { inTransaction } from '@/db/database';

import { dayOf } from './day';
import { leftToday } from './task';
import { listTasks } from './taskStore';

/** How much is left to do today, read again each time the screen comes back. Null until known. */
export function useLeftToday() {
  const [left, setLeft] = useState<ReturnType<typeof leftToday> | null>(null);

  useFocusEffect(
    useCallback(() => {
      let here = true;
      inTransaction(listTasks)
        .then((tasks) => {
          if (here) setLeft(leftToday(tasks, dayOf(new Date())));
        })
        // The home works without it. The Tasks screen is the one that tells and offers to retry.
        .catch((error: unknown) => console.warn('What is left today could not be read', error));

      return () => {
        here = false;
      };
    }, []),
  );

  return left;
}

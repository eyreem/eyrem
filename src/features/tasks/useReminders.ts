import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import {
  askToRing,
  getRinging,
  refreshReminders,
  repairRinging,
  useReminderTap,
  type Ringing,
} from './notifications';

/** Calls back now, and each time the person returns to the app. */
function useEachReturn(onReturn: () => unknown) {
  useEffect(() => {
    onReturn();
    const app = AppState.addEventListener('change', (state) => {
      if (state === 'active') onReturn();
    });
    return () => app.remove();
  }, [onReturn]);
}

/** For the whole app: the reminders are repaired at each return, and a tap on one opens the tasks. */
export function useReminders() {
  const router = useRouter();

  useEachReturn(refreshReminders);
  useReminderTap(useCallback(() => router.navigate('/tasks'), [router]));
}

/** How well the phone can ring, checked again at each return, for example from the settings. */
export function useRinging() {
  const [ringing, setRinging] = useState<Ringing | null>(null);

  /** Does something that can change the permissions, then looks at the result. */
  const lookAfter = useCallback(async (work?: () => Promise<void>) => {
    try {
      await work?.();
      setRinging(await getRinging());
    } catch (error) {
      console.warn('The permission to ring could not be read or asked', error);
    }
  }, []);
  useEachReturn(lookAfter);

  return {
    ringing,
    ask: () => lookAfter(askToRing),
    repair: () => ringing && lookAfter(() => repairRinging(ringing)),
  };
}

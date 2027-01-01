import { useEffect } from 'react';

import { inTransaction } from '@/db/database';

import { eraseOldDays } from './chatStore';

/** Erases the old conversations each time the app starts, even when nobody opens the chat. */
export function useForgetOldDays() {
  useEffect(() => {
    inTransaction((db) => eraseOldDays(db, new Date())).catch((error: unknown) =>
      console.warn('The old conversations were not erased', error),
    );
  }, []);
}

import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';

/**
 * Sends a link the app does not know, for example an old or a forged one, to the home screen.
 * It goes back to the home that is already open below, instead of opening a second one.
 */
export function GoHome() {
  const router = useRouter();
  useFocusEffect(useCallback(() => router.dismissTo('/'), [router]));
  return null;
}

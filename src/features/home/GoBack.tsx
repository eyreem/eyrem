import { useFocusEffect, useRouter, type Href } from 'expo-router';
import { useCallback } from 'react';

/**
 * Leaves a screen that has nothing to show: a link the app does not know, for example an old or a
 * forged one, or a plan that was just removed. It goes back to the screen that is already open
 * below, instead of opening a second one.
 */
export function GoBack({ to }: { to: Href }) {
  const router = useRouter();
  useFocusEffect(useCallback(() => router.dismissTo(to), [router, to]));
  return null;
}

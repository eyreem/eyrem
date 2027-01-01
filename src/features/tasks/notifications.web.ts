import type { Ringing } from './notifications';

// The browser preview has no reminders. These do nothing, so the rest of the app stays the same.

export async function refreshReminders(): Promise<boolean> {
  return true;
}

export async function getRinging(): Promise<Ringing> {
  return 'preview';
}

export async function askToRing(): Promise<void> {}

export async function repairRinging(): Promise<void> {}

export function useReminderTap() {}

import * as Notifications from 'expo-notifications';
import { AndroidImportance, AndroidNotificationVisibility } from 'expo-notifications';
import { useEffect } from 'react';
import { Linking } from 'react-native';

import { inTransaction } from '@/db/database';

import { planReminders, type Reminder } from './reminders';
import { listTasks } from './taskStore';

/**
 * How well the phone can ring.
 * `late` is Android's choice when the app may not use exact alarms: a few minutes can be lost.
 * `always late` is the same, where the person cannot change it.
 * `preview` is the browser, which never rings.
 */
export type Ringing = 'on time' | 'late' | 'always late' | 'off' | 'preview';

const CHANNEL = 'reminders';

// Without this, a phone says nothing while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Android asks for a channel before anything else, even before the question to the person. */
async function openChannel() {
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Reminders',
    importance: AndroidImportance.HIGH,
    // A locked phone hides the words, if the person asked it to hide private ones.
    lockscreenVisibility: AndroidNotificationVisibility.PRIVATE,
  });
}

/**
 * Makes the phone's waiting notifications equal to the tasks. The tasks always win, so whatever
 * happened before (a task moved, the app killed halfway, another time zone) is repaired here.
 * False when the phone refused: the person must know that a task may not ring.
 */
export async function refreshReminders(): Promise<boolean> {
  try {
    await openChannel();
    const { granted: exact } = await Notifications.getExactAlarmPermissionsAsync();
    // Inside the transaction, so that two refreshes never mix and the last tasks always win.
    await inTransaction(async (db) => {
      const missing = new Map(
        planReminders(await listTasks(db), new Date()).map((one) => [one.taskId, one]),
      );

      for (const {
        identifier,
        content,
      } of await Notifications.getAllScheduledNotificationsAsync()) {
        const wanted = missing.get(identifier);
        if (wanted && content.data?.key === keyOf(wanted, exact)) missing.delete(identifier);
        else await Notifications.cancelScheduledNotificationAsync(identifier);
      }
      for (const reminder of missing.values()) await schedule(reminder, exact);
    });
    return true;
  } catch (error) {
    console.warn('The reminders could not be refreshed', error);
    return false;
  }
}

/** Changes when the notification must be made again. */
const keyOf = ({ at, title }: Reminder, exact: boolean) => JSON.stringify([at, title, exact]);

async function schedule(reminder: Reminder, exact: boolean) {
  await Notifications.scheduleNotificationAsync({
    identifier: reminder.taskId,
    content: {
      title: reminder.title,
      body: `It’s ${reminder.time}, as you asked.`,
      sound: true,
      data: { key: keyOf(reminder, exact) },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminder.at,
      channelId: CHANNEL,
    },
  });
}

export async function getRinging(): Promise<Ringing> {
  const { granted } = await Notifications.getPermissionsAsync();
  if (!granted) return 'off';
  const exact = await Notifications.getExactAlarmPermissionsAsync();
  if (exact.granted) return 'on time';
  return exact.canAskAgain ? 'late' : 'always late';
}

/** Asks the person in the phone's own window, unless they already answered for good. */
export async function askToRing(): Promise<void> {
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  if (granted || !canAskAgain) return;
  await openChannel();
  await Notifications.requestPermissionsAsync();
}

/** Brings the person to the place where the phone lets them allow what is missing. */
export async function repairRinging(ringing: Ringing): Promise<void> {
  if (ringing === 'late') {
    await Notifications.requestExactAlarmPermissionsAsync();
    return;
  }
  // After two refusals Android never shows its question again. Only the settings are left.
  const { canAskAgain } = await Notifications.getPermissionsAsync();
  if (canAskAgain) await askToRing();
  else await Linking.openSettings();
}

/** Runs when the person taps a reminder, even if the tap is what opened the app. */
export function useReminderTap(onTap: () => void) {
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!response) return;
    // Forgotten at once, or the same tap would count again at the next start.
    Notifications.clearLastNotificationResponse();
    onTap();
  }, [response, onTap]);
}

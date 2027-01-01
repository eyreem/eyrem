import type * as Notifications from 'expo-notifications';
import { useSyncExternalStore } from 'react';

type Request = Notifications.NotificationRequestInput;

const listeners = new Set<() => void>();
let response: object | null = null;

function setResponse(next: object | null) {
  response = next;
  listeners.forEach((listener) => listener());
}

const fresh = () => ({
  allowed: false,
  canAsk: true,
  /** What the person answers when the phone asks them. */
  answer: true,
  timesAsked: 0,
  exact: true,
  canAskExact: true,
  broken: false,
  hasChannel: false,
  waiting: new Map<string, Request>(),
});

/** An Android phone in memory: what it allows, and the notifications waiting to ring. */
export const phone = {
  ...fresh(),
  reset: () => {
    Object.assign(phone, fresh());
    setResponse(null);
  },
  /** The title and the moment of each waiting notification. */
  rings: () =>
    [...phone.waiting.values()].map(({ content, trigger }) => [
      content.title,
      new Date((trigger as Notifications.DateTriggerInput).date),
    ]),
  /** The person taps a notification. */
  tap: () => setResponse({ notification: {} }),
};

const permission = (granted: boolean, canAskAgain: boolean) => ({ granted, canAskAgain });

/** The functions of `expo-notifications` that the app uses, on the phone above. */
export const service = {
  AndroidImportance: { HIGH: 6 },
  AndroidNotificationVisibility: { PRIVATE: 2 },
  SchedulableTriggerInputTypes: { DATE: 'date' },

  setNotificationHandler: () => {},
  setNotificationChannelAsync: async () => {
    phone.hasChannel = true;
  },

  getPermissionsAsync: async () => permission(phone.allowed, phone.canAsk),
  requestPermissionsAsync: async () => {
    // Android 13 shows no question to an app without a channel.
    if (!phone.hasChannel) return;
    phone.timesAsked += 1;
    phone.allowed = phone.answer;
  },
  getExactAlarmPermissionsAsync: async () => permission(phone.exact, phone.canAskExact),
  requestExactAlarmPermissionsAsync: async () => {
    if (!phone.canAskExact) throw new Error('SCHEDULE_EXACT_ALARM is not declared');
    phone.exact = phone.answer;
  },

  getAllScheduledNotificationsAsync: async () => [...phone.waiting.values()],
  cancelScheduledNotificationAsync: async (id: string) => void phone.waiting.delete(id),
  scheduleNotificationAsync: async (request: Request) => {
    if (phone.broken) throw new Error('the phone refused');
    phone.waiting.set(request.identifier ?? '', request);
  },

  useLastNotificationResponse: () =>
    useSyncExternalStore(
      (listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      () => response,
    ),
  clearLastNotificationResponse: () => setResponse(null),
};

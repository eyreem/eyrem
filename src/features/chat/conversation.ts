import { MAX_CHARACTERS, MAX_MESSAGES, type Message } from '@/contract/chat';

import type { Day } from '../tasks/day';

/** How an answer ended: whole, at the longest length allowed, or when the person had enough. */
export type End = 'done' | 'cut' | 'stopped';

/** One message of the chat, as the phone keeps it. Only an answer has an end. */
export type Said = Message & { id: number; day: Day; ended: End | null };

/** The longest message a person can write. The rest of the room is for what was said before. */
export const WORDS_MAX = 4_000;

/** What the AI reads: the last messages, as many as the server accepts. */
export function toSend(conversation: Message[]): Message[] {
  const sent: Message[] = [];
  let room = MAX_CHARACTERS;

  for (const { role, text } of conversation.slice(-MAX_MESSAGES).reverse()) {
    room -= text.length;
    if (room < 0) break;
    sent.unshift({ role, text });
  }
  return sent;
}

/** When the AI is free again: the next midnight in UTC, whatever the hour here. */
export function nextFreeMoment(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
}

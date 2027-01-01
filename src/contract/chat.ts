import * as z from 'zod';

// What the app and the server say to each other. Both read this file, so they always agree.

/** How much of a conversation is sent. The AI has no memory: it reads all of it each time. */
export const MAX_MESSAGES = 40;
export const MAX_CHARACTERS = 12_000;

const message = z.strictObject({
  role: z.enum(['user', 'assistant']),
  text: z.string().regex(/\S/),
});
export type Message = z.infer<typeof message>;

export const chatRequest = z.strictObject({
  /** The same request sent twice is answered once. */
  id: z.uuid(),
  /** Today, where the phone is. */
  day: z.iso.date(),
  messages: z
    .array(message)
    .max(MAX_MESSAGES)
    .refine((messages) => messages.at(-1)?.role === 'user')
    .refine(
      (messages) => messages.reduce((sum, { text }) => sum + text.length, 0) <= MAX_CHARACTERS,
    ),
});
export type ChatRequest = z.infer<typeof chatRequest>;

/** Why there is no answer at all. */
export const chatRefusal = z.strictObject({
  error: z.enum(['unauthorized', 'invalid', 'repeated', 'used_up', 'unavailable']),
});
export type Refusal = z.infer<typeof chatRefusal>['error'];

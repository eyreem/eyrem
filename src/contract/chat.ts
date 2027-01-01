import * as z from 'zod';

// What the app and the server say to each other. Both read this file, so they always agree.

/** How much of a conversation is sent. The AI has no memory: it reads all of it each time. */
export const MAX_MESSAGES = 40;
export const MAX_CHARACTERS = 12_000;

/** One thing that the AI asked the phone to do, and what the phone answered. */
const action = z.strictObject({
  id: z.string().min(1).max(100),
  tool: z.string().regex(/^\w{1,50}$/),
  /** As the AI wrote it. */
  input: z.string(),
  result: z.string(),
});
export type Action = z.infer<typeof action>;

const message = z
  .strictObject({
    role: z.enum(['user', 'assistant']),
    text: z.string(),
    /** What Eyrem did at this moment, most often without a word. */
    actions: z.array(action).min(1).optional(),
  })
  .refine(({ role, text, actions }) => (actions ? role === 'assistant' : /\S/.test(text)));
export type Message = z.infer<typeof message>;

const lengthOf = ({ text, actions = [] }: Message) =>
  actions.reduce((sum, { input, result }) => sum + input.length + result.length, text.length);

export const chatRequest = z.strictObject({
  /** The same request sent twice is answered once. */
  id: z.uuid(),
  /** Today, where the phone is. */
  day: z.iso.date(),
  /** The hour there. Only from a phone that can act: the AI then gets its tools. */
  time: z.iso.time({ precision: -1 }).optional(),
  messages: z
    .array(message)
    .max(MAX_MESSAGES)
    // The AI answers the person, or what the phone did.
    .refine((messages) => {
      const last = messages.at(-1);
      return last?.role === 'user' || last?.actions !== undefined;
    })
    .refine((messages) => messages.reduce((sum, m) => sum + lengthOf(m), 0) <= MAX_CHARACTERS),
});
export type ChatRequest = z.infer<typeof chatRequest>;

/** Why there is no answer at all. */
export const chatRefusal = z.strictObject({
  error: z.enum(['unauthorized', 'invalid', 'repeated', 'used_up', 'unavailable']),
});
export type Refusal = z.infer<typeof chatRefusal>['error'];

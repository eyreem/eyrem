import type { ChatRequest } from '../../src/contract/chat';
import { instructions } from './instructions';

// The only file that knows which AI answers.

const MODEL = '@cf/google/gemma-4-26b-a4b-it';
const MAX_ANSWER_TOKENS = 600;

/** The code Cloudflare puts at the start of an error when the day's free units are used up. */
const USED_UP = '3036';

/** Starts an answer. It throws when the AI refuses, and `signal` stops it at any moment. */
export function askModel(
  ai: Ai,
  { day, messages }: ChatRequest,
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  return ai.run(
    MODEL,
    {
      messages: [
        { role: 'system', content: instructions(day) },
        ...messages.map(({ role, text }) => ({ role, content: text })),
      ],
      max_completion_tokens: MAX_ANSWER_TOKENS,
      // Thinking first takes 11 to 25 seconds, and can use the whole length before the first word.
      chat_template_kwargs: { enable_thinking: false },
      stream: true,
    },
    { signal },
  );
}

/** Cloudflare's number for an error, or its name. Its message could repeat the conversation. */
export function errorKind(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown';
  return /^(\d+):/.exec(error.message)?.[1] ?? error.name;
}

export const isUsedUp = (error: unknown) => errorKind(error) === USED_UP;

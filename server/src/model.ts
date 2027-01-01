import type { ChatRequest, Message } from '../../src/contract/chat';
import { instructions } from './instructions';
import { TOOLS } from './tools';

// The only file that knows which AI answers.

const MODEL = '@cf/google/gemma-4-26b-a4b-it';
const MAX_ANSWER_TOKENS = 600;

/** The code Cloudflare puts at the start of an error when the day's free units are used up. */
const USED_UP = '3036';

/** What Cloudflare counts for each token, a token being a small piece of a word. */
const UNITS_READ = 0.009091;
const UNITS_WRITTEN = 0.027273;
/** Measured on the longest conversation in Darija. English has more letters in a token. */
const LETTERS_IN_TOKEN = 2.5;

/** A message as the AI reads it. What the phone did comes after it, one answer for each request. */
const forModel = ({ role, text, actions }: Message): ChatCompletionMessageParam[] =>
  actions
    ? [
        {
          role: 'assistant',
          content: text,
          tool_calls: actions.map(({ id, tool, input }) => ({
            id,
            type: 'function',
            function: { name: tool, arguments: input },
          })),
        },
        ...actions.map(({ id, result }) => ({
          role: 'tool' as const,
          tool_call_id: id,
          content: result,
        })),
      ]
    : [{ role, content: text }];

/** Everything the AI reads before it answers. It gets tools only when the phone can act. */
export const toRead = ({ day, time, messages }: ChatRequest) => ({
  messages: [
    { role: 'system' as const, content: instructions(day, time) },
    ...messages.flatMap(forModel),
  ],
  ...(time && { tools: TOOLS }),
});
type ToRead = ReturnType<typeof toRead>;

/**
 * The most that an answer can cost. The real cost comes at the end of the answer, and reading it
 * there takes more work than the free plan gives.
 */
export function mostUnits(read: ToRead): number {
  const tokens = JSON.stringify(read).length / LETTERS_IN_TOKEN;
  return Math.ceil(tokens * UNITS_READ + MAX_ANSWER_TOKENS * UNITS_WRITTEN);
}

/** Starts an answer. It throws when the AI refuses, and `signal` stops it at any moment. */
export function askModel(
  ai: Ai,
  read: ToRead,
  signal: AbortSignal,
): Promise<ReadableStream<Uint8Array>> {
  return ai.run(
    MODEL,
    {
      ...read,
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

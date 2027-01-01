import type { ChatRequest } from '../../src/contract/chat';
import { instructions } from './instructions';

// The only file that knows which AI answers and how it speaks.

const MODEL = '@cf/google/gemma-4-26b-a4b-it';
const MAX_ANSWER_TOKENS = 600;

/** The code Cloudflare puts at the start of an error when the day's free units are used up. */
const USED_UP = '3036';

/** What the AI sends, limited to what is read here. */
type Chunk = {
  choices?: { delta?: { content?: string | null }; finish_reason?: string | null }[];
  usage?: { prompt_tokens: number; completion_tokens: number };
};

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

/** Reads what the AI sends, and keeps what is known of the whole answer. */
export function createAnswerReader() {
  const decoder = new TextDecoder();
  let unfinished = '';
  const answer = {
    /** Empty until the AI itself ends the answer. */
    end: null as 'done' | 'cut' | null,
    inputTokens: 0,
    outputTokens: 0,
  };

  return {
    answer,

    /** The new words in these bytes, if any. */
    read(bytes: Uint8Array): string {
      const lines = (unfinished + decoder.decode(bytes, { stream: true })).split('\n');
      unfinished = lines.pop() ?? '';
      let words = '';
      for (const line of lines) {
        if (!line.startsWith('data: {')) continue;
        const { choices, usage } = JSON.parse(line.slice('data: '.length)) as Chunk;
        // The very last one has no choices and only repeats the totals.
        if (!choices) continue;
        answer.inputTokens += usage?.prompt_tokens ?? 0;
        answer.outputTokens += usage?.completion_tokens ?? 0;
        const reason = choices[0]?.finish_reason;
        if (reason) answer.end = reason === 'length' ? 'cut' : 'done';
        words += choices[0]?.delta?.content ?? '';
      }
      return words;
    },
  };
}

/** Cloudflare's number for an error, or its name. Its message could repeat the conversation. */
export function errorKind(error: unknown): string {
  if (!(error instanceof Error)) return 'unknown';
  return /^(\d+):/.exec(error.message)?.[1] ?? error.name;
}

export const isUsedUp = (error: unknown) => errorKind(error) === USED_UP;

import type { ChatLine, Refusal } from '../../src/contract/chat';

type Ending = Extract<ChatLine, { end: unknown }>['end'];

/** All that is ever written about a request. No word of the chat and no token can fit in it. */
type Line = {
  outcome: Ending | Refusal | 'stopped';
  ms?: number;
  inputTokens?: number;
  outputTokens?: number;
  /** The kind of error, never its message, which could repeat the chat. */
  error?: string;
};

export const log = (line: Line) => console.log(line);

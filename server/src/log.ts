import type { Refusal } from '../../src/contract/chat';

/** All that is ever written about a request. No word of the chat and no token can fit in it. */
type Line = {
  outcome: 'started' | Refusal;
  /** How long the AI took to start. */
  ms?: number;
  /** The kind of error, never its message, which could repeat the chat. */
  error?: string;
};

export const log = (line: Line) => console.log(line);

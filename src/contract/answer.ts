import * as z from 'zod';

import type { Action } from './chat';

/** One piece of the answer, as the AI writes it. Only what is read here is checked. */
const piece = z.object({
  choices: z
    .array(
      z.object({
        delta: z
          .object({
            content: z.string().nullish(),
            tool_calls: z
              .array(
                z.object({
                  index: z.number(),
                  id: z.string().nullish(),
                  function: z.object({
                    name: z.string().nullish(),
                    arguments: z.string().nullish(),
                  }),
                }),
              )
              .nullish(),
          })
          .optional(),
        finish_reason: z.string().nullish(),
      }),
    )
    .optional(),
});

/**
 * How this AI writes a quote inside a request. Among its words, it means that it wrote a request as
 * words: nothing was asked, and what it says next, such as "done", is false.
 */
const LOST_REQUEST = '<|"|>';

const named = z.object({ id: z.string().min(1), tool: z.string().min(1) });

/** What the AI asks the phone to do, before the phone answers. */
export type Ask = Omit<Action, 'result'>;

/**
 * Reads an answer while it arrives. The phone does it, not the server: the server's free plan
 * gives 10 ms of work for a whole request, and reading a long answer takes much more.
 */
export function createAnswerReader() {
  const decoder = new TextDecoder();
  let unfinished = '';
  let end: 'done' | 'cut' | null = null;
  let said = '';
  const asks = new Map<number, Ask>();

  return {
    /** The new words in these bytes, if any. They can stop anywhere, even inside a letter. */
    read(bytes: Uint8Array): string {
      const lines = (unfinished + decoder.decode(bytes, { stream: true })).split('\n');
      unfinished = lines.pop() ?? '';
      let words = '';
      for (const line of lines) {
        if (!line.startsWith('data: {')) continue;
        const choice = piece.parse(JSON.parse(line.slice('data: '.length))).choices?.[0];
        if (choice?.finish_reason) end = choice.finish_reason === 'length' ? 'cut' : 'done';
        words += choice?.delta?.content ?? '';
        for (const { index, id, function: part } of choice?.delta?.tool_calls ?? []) {
          // Only the first piece has the id and the name. The input comes in many.
          const ask = asks.get(index) ?? { ...named.parse({ id, tool: part.name }), input: '' };
          asks.set(index, { ...ask, input: ask.input + (part.arguments ?? '') });
        }
      }
      said += words;
      if (said.includes(LOST_REQUEST)) throw new Error('A request came as words');
      return words;
    },

    /**
     * How the answer ended. 'cut' means it reached the longest length allowed. When nothing more
     * arrives and this is still empty, the answer was lost on the way.
     */
    end: () => end,

    /** What to do on the phone. Empty until the answer is whole: half a request is never done. */
    asks: (): Ask[] => (end === 'done' ? [...asks.values()] : []),
  };
}

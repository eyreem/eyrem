import * as z from 'zod';

/** One piece of the answer, as the AI writes it. Only what is read here is checked. */
const piece = z.object({
  choices: z
    .array(
      z.object({
        delta: z.object({ content: z.string().nullish() }).optional(),
        finish_reason: z.string().nullish(),
      }),
    )
    .optional(),
});

/**
 * Reads an answer while it arrives. The phone does it, not the server: the server's free plan
 * gives 10 ms of work for a whole request, and reading a long answer takes much more.
 */
export function createAnswerReader() {
  const decoder = new TextDecoder();
  let unfinished = '';
  let end: 'done' | 'cut' | null = null;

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
      }
      return words;
    },

    /**
     * How the answer ended. 'cut' means it reached the longest length allowed. When nothing more
     * arrives and this is still empty, the answer was lost on the way.
     */
    end: () => end,
  };
}

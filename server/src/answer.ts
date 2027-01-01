import type { ChatLine } from '../../src/contract/chat';
import { log } from './log';
import { createAnswerReader, errorKind } from './model';

/**
 * Sends the words to the phone as they come, then how the answer ended. This runs for every few
 * letters, and the free plan gives 10 ms of work for a whole request: keep it short.
 */
export function streamAnswer(
  fromModel: ReadableStream<Uint8Array>,
  startedAt: number,
): ReadableStream<Uint8Array> {
  const source = fromModel.getReader();
  const { answer, read } = createAnswerReader();
  const encoder = new TextEncoder();
  const encode = (line: ChatLine) => encoder.encode(`${JSON.stringify(line)}\n`);
  let over = false;

  function finish(outcome: 'done' | 'cut' | 'failed' | 'stopped', problem?: unknown) {
    over = true;
    log({
      outcome,
      ms: Date.now() - startedAt,
      inputTokens: answer.inputTokens,
      outputTokens: answer.outputTokens,
      error: problem === undefined ? undefined : errorKind(problem),
    });
  }

  function end(
    controller: ReadableStreamDefaultController<Uint8Array>,
    how: 'done' | 'cut' | 'failed',
    problem?: unknown,
  ) {
    finish(how, problem);
    controller.enqueue(encode({ end: how }));
    controller.close();
  }

  return new ReadableStream({
    async pull(controller) {
      try {
        let words = '';
        while (!words) {
          const { done, value } = await source.read();
          if (over) return;
          // Without an end from the AI, the answer was lost on the way.
          if (done) return end(controller, answer.end ?? 'failed');
          words = read(value);
        }
        controller.enqueue(encode({ text: words }));
      } catch (problem) {
        if (!over) end(controller, 'failed', problem);
      }
    },

    /** The person pressed Stop, or the phone lost the network. */
    async cancel() {
      finish('stopped');
      await source.cancel();
    },
  });
}

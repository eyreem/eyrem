/** Plays Cloudflare's AI, with the exact lines the real one sends. */

type Ending = 'stop' | 'tool_calls' | 'length' | null;

const line = (data: object) => `data: ${JSON.stringify(data)}\n\n`;

const piece = (content: string, tokens: [input: number, output: number], end: Ending = null) =>
  line({
    object: 'chat.completion.chunk',
    choices: [{ index: 0, delta: { content }, finish_reason: end }],
    usage: { prompt_tokens: tokens[0], completion_tokens: tokens[1] },
  });

/** A whole answer as text. `end` is null when the AI breaks before its end. */
export function answerText(words: string[], end: Ending = 'stop'): string {
  const text = piece('', [21, 0]) + words.map((word) => piece(word, [0, 2])).join('');
  if (!end) return text;
  const totals = { prompt_tokens: 21, completion_tokens: words.length * 2 };
  return `${text}${piece('', [0, 0], end)}${line({ response: '', usage: totals })}data: [DONE]\n\n`;
}

type Call = { id: string; name: string; input: string };

/** The AI asks for tools: the id and the name first, then the input in pieces. */
export function callsText(calls: Call[], end: Ending = 'tool_calls'): string {
  const delta = (call: object) =>
    line({ choices: [{ index: 0, delta: { tool_calls: [call] }, finish_reason: null }] });
  const pieces = calls.flatMap(({ id, name, input }, index) => [
    delta({ id, type: 'function', index, function: { name, arguments: input.slice(0, 11) } }),
    ...(input.slice(11).match(/[^]{1,5}/g) ?? []).map((part) =>
      delta({ index, function: { arguments: part } }),
    ),
  ]);
  return piece('', [892, 0]) + pieces.join('') + (end ? piece('', [0, 0], end) : '');
}

/** Sends the text in parts of `size` bytes, so a part can end anywhere, even inside a letter. */
export function inParts(text: string, size = 400): ReadableStream<Uint8Array> {
  const bytes = new TextEncoder().encode(text);
  let sent = 0;
  return new ReadableStream({
    pull(controller) {
      if (sent >= bytes.length) return controller.close();
      controller.enqueue(bytes.slice(sent, sent + size));
      sent += size;
    },
  });
}

/** An answer that starts, then says nothing more until it is stopped. */
export function silentAfter(words: string[], signal?: AbortSignal) {
  const state = { stopped: false };
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(answerText(words, null)));
      signal?.addEventListener('abort', () => controller.error(signal.reason));
    },
    cancel() {
      state.stopped = true;
    },
  });
  return { stream, state };
}

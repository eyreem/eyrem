import { ReadableStream } from 'node:stream/web';

import type { ChatRequest, Refusal } from '@/contract/chat';

/** The code that the server of the tests knows. */
export const CODE = 'abcd1234ef567890';

type Sent = {
  method?: string;
  headers: { Authorization: string };
  body?: string;
  signal: AbortSignal;
};
type Reply = (signal: AbortSignal) => object | Promise<object>;

const replies: Reply[] = [];
/** What the server received, in order. */
export const received: ChatRequest[] = [];

export function resetServer() {
  replies.length = 0;
  received.length = 0;
}

/** Takes the place of the network. A question that the test did not expect fails loudly. */
export async function serverFetch(url: string, { headers, body, signal }: Sent): Promise<object> {
  if (!url.startsWith('https://')) throw new Error(`Not a safe address: ${url}`);
  if (signal.aborted) throw new Error('aborted');
  if (url.endsWith('/health')) {
    const next = replies.shift();
    if (next) return next(signal);
    return headers.Authorization === `Bearer ${CODE}`
      ? { ok: true, status: 200 }
      : { ok: false, status: 401 };
  }
  received.push(JSON.parse(body ?? '') as ChatRequest);
  const reply = replies.shift();
  if (!reply) throw new Error('The test did not say what to answer');
  return reply(signal);
}

/** The next question gets an answer, written by the test piece by piece. */
export function nextAnswer() {
  const encoder = new TextEncoder();
  let open = true;
  let writer!: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({
    start: (controller) => {
      writer = controller as typeof writer;
    },
  });
  const writeLine = (line: string) => writer.enqueue(encoder.encode(`data: {${line}\n\n`));
  const write = (choice: object) => writeLine(JSON.stringify({ choices: [choice] }).slice(1));
  const close = (how: () => void) => {
    if (open) how();
    open = false;
  };

  const answer = {
    stopped: false,
    say: (words: string) => write({ delta: { content: words }, finish_reason: null }),
    finish: (reason: 'stop' | 'length' = 'stop') => {
      write({ delta: {}, finish_reason: reason });
      close(() => writer.close());
    },
    /** Something that is not what the AI writes. */
    garble: writeLine,
    /** The server goes away in the middle, without a word. */
    vanish: () => close(() => writer.close()),
    breakDown: () => close(() => writer.error(new Error('the network failed'))),
  };
  replies.push((signal) => {
    signal.addEventListener('abort', () => {
      answer.stopped = true;
      close(() => writer.error(new Error('aborted')));
    });
    return { ok: true, status: 200, body };
  });
  return answer;
}

/** The next question gets a whole answer at once. */
export function nextWords(words: string) {
  const answer = nextAnswer();
  answer.say(words);
  answer.finish();
}

const STATUS = { invalid: 400, unauthorized: 401, repeated: 409, used_up: 429, unavailable: 503 };

export const nextRefusal = (error: Refusal) =>
  replies.push(() => ({ ok: false, status: STATUS[error], json: async () => ({ error }) }));

/** Something between the phone and the server answers with a page of its own. */
export const nextStrangePage = (status: number) =>
  replies.push(() => ({
    ok: false,
    status,
    json: async () => JSON.parse('<html>private words</html>') as object,
  }));

export const noNetwork = () =>
  replies.push(() => {
    throw new TypeError('no network');
  });

/** The server takes the question and never says anything. */
export const nextSilence = () =>
  replies.push(
    (signal) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener('abort', () => reject(new Error('aborted')));
      }),
  );

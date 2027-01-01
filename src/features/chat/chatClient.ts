import { uuid } from 'expo';
import { fetch } from 'expo/fetch';

import { createAnswerReader } from '@/contract/answer';
import { chatRefusal, type ChatRequest, type Refusal } from '@/contract/chat';

import type { End } from './conversation';

/** Public, and closed without the code. Another one is set to run the server on a computer. */
const SERVER = process.env.EXPO_PUBLIC_SERVER_URL || 'https://api.eyrem.workers.dev';

/** The first word takes about a second. After this long without any, the server is not there. */
const SILENCE_MS = 20_000;

/** Why there is no whole answer: refused, no way to the server, or lost in the middle. */
export type Failure = Refusal | 'offline' | 'lost';

/** A request that is given up when the server stays silent, or when `stop` says so. */
function startRequest(path: string, code: string, stop?: AbortSignal) {
  const controller = new AbortController();
  const giveUp = () => controller.abort();
  let silence = setTimeout(giveUp, SILENCE_MS);
  stop?.addEventListener('abort', giveUp);
  if (stop?.aborted) giveUp();

  return {
    send: (init: { method?: string; body?: string } = {}) =>
      fetch(`${SERVER}${path}`, {
        ...init,
        headers: { Authorization: `Bearer ${code}`, 'Content-Type': 'application/json' },
        // The code is the only way in. No cookie is ever needed.
        credentials: 'omit',
        signal: controller.signal,
      }),
    heard: () => {
      clearTimeout(silence);
      silence = setTimeout(giveUp, SILENCE_MS);
    },
    end: () => {
      clearTimeout(silence);
      stop?.removeEventListener('abort', giveUp);
    },
  };
}

/** Only the kind of error: its message could repeat words of the chat. */
const warn = (what: string, error: unknown) =>
  console.warn(what, error instanceof Error ? error.name : typeof error);

/** Asks the server whether it knows this code. It costs nothing. */
export async function checkCode(code: string): Promise<'right' | 'wrong' | 'offline'> {
  const request = startRequest('/health', code);
  try {
    const { ok, status } = await request.send();
    if (ok) return 'right';
    return status === 401 ? 'wrong' : 'offline';
  } catch (error) {
    warn('The code could not be checked', error);
    return 'offline';
  } finally {
    request.end();
  }
}

/** Sends a conversation, and gives the words of the answer as they come. */
export async function askEyrem(
  conversation: Omit<ChatRequest, 'id'>,
  code: string,
  stop: AbortSignal,
  onWords: (words: string) => void,
): Promise<End | Failure> {
  const request = startRequest('/chat', code, stop);
  let started = false;
  try {
    const body = JSON.stringify({ id: uuid.v4(), ...conversation } satisfies ChatRequest);
    const response = await request.send({ method: 'POST', body });
    if (!response.ok || !response.body) {
      // Cloudflare's own error pages are not JSON. They become null, and mean "not now".
      const refusal = chatRefusal.safeParse(await response.json().catch(() => null));
      return refusal.success ? refusal.data.error : 'unavailable';
    }
    started = true;

    const answer = createAnswerReader();
    const reader = response.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return answer.end() ?? 'lost';
      request.heard();
      const words = answer.read(value);
      if (words) onWords(words);
    }
  } catch (error) {
    if (stop.aborted) return 'stopped';
    warn('The answer did not arrive', error);
    return started ? 'lost' : 'offline';
  } finally {
    request.end();
  }
}

import { Hono, type Context } from 'hono';
import { bearerAuth } from 'hono/bearer-auth';
import { bodyLimit } from 'hono/body-limit';
import { cors } from 'hono/cors';
import { HTTPException } from 'hono/http-exception';

import { chatRequest, type Refusal } from '../../src/contract/chat';
import { isAccessToken } from './access';
import { takeRequest } from './dailyLimit';
import { log } from './log';
import { askModel, errorKind, isUsedUp, mostUnits, toRead } from './model';

/** Room for the longest conversation, whatever its letters. */
const MAX_BYTES = 64 * 1024;
/** At the slowest speed seen, 26 tokens a second, the longest answer takes 23 seconds. */
const MAX_ANSWER_MS = 30_000;

const STATUS = {
  invalid: 400,
  unauthorized: 401,
  repeated: 409,
  used_up: 429,
  unavailable: 503,
} as const satisfies Record<Refusal, number>;

function refuse(c: Context, error: Refusal, problem?: unknown) {
  log({ outcome: error, error: problem === undefined ? undefined : errorKind(problem) });
  return c.json({ error }, STATUS[error]);
}

type App = { Bindings: Env };
const app = new Hono<App>();

/** The browser preview of the app, on the computer of whoever works on it. */
const PREVIEW = 'http://localhost:8081';

// A browser asks first whether a page may talk to the server, without the token. A phone never asks.
app.use(cors({ origin: PREVIEW, allowMethods: ['GET', 'POST'], maxAge: 600 }));

// Before everything else: without the token, no address of the server answers.
app.use(
  bearerAuth<App>({
    verifyToken: (token, c) => isAccessToken(token, c.env.ACCESS_TOKEN_HASH),
  }),
);

app.onError((error, c) =>
  // Only the token check throws this one.
  error instanceof HTTPException ? refuse(c, 'unauthorized') : refuse(c, 'unavailable', error),
);

/** Lets the phone check its token without using the AI. */
app.get('/health', (c) => c.json({ ok: true }));

app.post(
  '/chat',
  bodyLimit({ maxSize: MAX_BYTES, onError: (c) => refuse(c, 'invalid') }),
  async (c) => {
    const startedAt = Date.now();
    // What is not JSON becomes null, which is refused like any other wrong shape.
    const { success, data } = chatRequest.safeParse(await c.req.json().catch(() => null));
    if (!success) return refuse(c, 'invalid');

    const read = toRead(data);
    const place = await takeRequest(c.env.DB, data.id, mostUnits(read), new Date());
    if (place !== 'taken') return refuse(c, place);

    // The AI stops when the phone leaves, or when it is too slow.
    const stop = AbortSignal.any([c.req.raw.signal, AbortSignal.timeout(MAX_ANSWER_MS)]);
    try {
      const answer = await askModel(c.env.AI, read, stop);
      log({ outcome: 'started', ms: Date.now() - startedAt });
      // Sent untouched. Reading it here took up to 88 ms of work, and the free plan gives 10.
      return new Response(answer, {
        headers: { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' },
      });
    } catch (error) {
      return refuse(c, isUsedUp(error) ? 'used_up' : 'unavailable', error);
    }
  },
);

export default app;

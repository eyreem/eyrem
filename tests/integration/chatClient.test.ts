import { askEyrem, checkCode } from '@/features/chat/chatClient';

import {
  CODE,
  nextAnswer,
  nextRefusal,
  nextSilence,
  nextStrangePage,
  noNetwork,
  received,
  resetServer,
} from '../testServer';

const QUESTION = { day: '2027-01-01', messages: [{ role: 'user' as const, text: 'salam' }] };
const SILENCE_MS = 20_000;

let warn: jest.SpyInstance;
beforeEach(() => {
  resetServer();
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

function ask(stop = new AbortController()) {
  const heard: string[] = [];
  const end = askEyrem(QUESTION, CODE, stop.signal, (words) => heard.push(words));
  return { end, heard, stop };
}
/** Lets what is already on its way arrive. */
const settle = () => jest.advanceTimersByTimeAsync(0);

it('gives the words as they come, then how it ended', async () => {
  const answer = nextAnswer();
  const { end, heard } = ask();
  answer.say('Sbah');
  answer.say(' nnour');
  answer.finish('length');
  expect(await end).toBe('cut');
  expect(heard.join('')).toBe('Sbah nnour');
  expect(received[0]).toEqual({ id: expect.any(String), ...QUESTION });
});

it('says an answer is lost when it ends without saying so, or breaks', async () => {
  for (const how of ['vanish', 'breakDown'] as const) {
    const answer = nextAnswer();
    const { end } = ask();
    answer.say('Sbah');
    answer[how]();
    expect(await end).toBe('lost');
  }
});

it.each(['unauthorized', 'used_up', 'unavailable'] as const)('hears "%s"', async (refusal) => {
  nextRefusal(refusal);
  expect(await ask().end).toBe(refusal);
});

it('never repeats in the log what a strange page says', async () => {
  nextStrangePage(401);
  expect(await ask().end).toBe('unavailable');

  const answer = nextAnswer();
  const { end } = ask();
  answer.garble('"a": private words');
  expect(await end).toBe('lost');
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls.flat().map(String).join()).not.toMatch(/private|salam/);
});

it('says there is no network', async () => {
  noNetwork();
  expect(await ask().end).toBe('offline');
  noNetwork();
  expect(await checkCode(CODE)).toBe('offline');
});

it('gives up a server that stays silent', async () => {
  jest.useFakeTimers();
  nextSilence();
  const { end } = ask();
  await jest.advanceTimersByTimeAsync(SILENCE_MS);
  expect(await end).toBe('offline');
});

it('waits for a slow answer as long as words come, and gives up when they stop', async () => {
  jest.useFakeTimers();
  const answer = nextAnswer();
  const { end, heard } = ask();
  for (const word of ['a', 'b', 'c']) {
    await jest.advanceTimersByTimeAsync(SILENCE_MS - 1);
    answer.say(word);
    await settle();
  }
  expect(heard).toEqual(['a', 'b', 'c']);
  expect(answer.stopped).toBe(false);
  await jest.advanceTimersByTimeAsync(SILENCE_MS);
  expect(await end).toBe('lost');
  expect(answer.stopped).toBe(true);
});

it('stops when asked, before and after the first word', async () => {
  nextSilence();
  const before = ask();
  before.stop.abort();
  expect(await before.end).toBe('stopped');

  const answer = nextAnswer();
  const after = ask();
  answer.say('Sbah');
  await new Promise(setImmediate);
  after.stop.abort();
  expect(await after.end).toBe('stopped');
  expect(answer.stopped).toBe(true);
  expect(warn).not.toHaveBeenCalled();
});

it('leaves no timer behind', async () => {
  jest.useFakeTimers();
  nextRefusal('unavailable');
  await ask().end;
  await checkCode(CODE);
  expect(jest.getTimerCount()).toBe(0);
});

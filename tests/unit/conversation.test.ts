import { MAX_CHARACTERS, MAX_MESSAGES, chatRequest, type Message } from '@/contract/chat';
import { nextFreeMoment, toSend, WORDS_MAX } from '@/features/chat/conversation';

const talk = (count: number, text = 'salam'): Message[] =>
  Array.from({ length: count }, (_, index) => ({
    role: index % 2 === 0 ? 'user' : 'assistant',
    text: `${text}${index}`,
  }));

describe('what is sent to the AI', () => {
  it('is the whole conversation, without what only the phone knows', () => {
    const kept = talk(3).map((message, id) => ({ ...message, id, day: '2027-01-01', ended: null }));
    expect(toSend(kept)).toEqual(talk(3));
  });

  it('is at most the last messages the server accepts', () => {
    const sent = toSend(talk(MAX_MESSAGES + 7));
    expect(sent).toHaveLength(MAX_MESSAGES);
    expect(sent.at(-1)?.text).toBe(`salam${MAX_MESSAGES + 6}`);
  });

  it('leaves out the oldest words when there are too many', () => {
    const long = [
      { role: 'assistant', text: 'a'.repeat(MAX_CHARACTERS - 9) },
      { role: 'user', text: '123456789' },
    ] satisfies Message[];
    expect(toSend(long)).toHaveLength(2);
    expect(toSend([...long, { role: 'user', text: '1' }])).toEqual([
      long[1],
      { role: 'user', text: '1' },
    ]);
  });

  it('is always accepted by the server, even with the longest messages', () => {
    const messages = toSend(talk(61, 'x'.repeat(WORDS_MAX - 2)));
    const request = { id: '0b0f6f0e-2f0c-4d3e-9a51-0c5a7f4a9d10', day: '2027-01-01', messages };
    expect(chatRequest.safeParse(request).success).toBe(true);
  });
});

it('knows when the AI is free again, in UTC', () => {
  expect(nextFreeMoment(new Date('2026-12-31T23:59:00Z'))).toEqual(
    new Date('2027-01-01T00:00:00Z'),
  );
  expect(nextFreeMoment(new Date('2027-01-01T00:00:00Z'))).toEqual(
    new Date('2027-01-02T00:00:00Z'),
  );
});

import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { deleteItemAsync, getItemAsync, setItemAsync } from 'expo-secure-store';
import { Keyboard } from 'react-native';

import { MAX_CHARACTERS } from '@/contract/chat';
import { inTransaction } from '@/db/database';
import { addMessage, listDay } from '@/features/chat/chatStore';
import { addDays, dayOf } from '@/features/tasks/day';

import { button, emptyPhone, fixDate, heading } from '../taskScreen';
import {
  CODE,
  nextAnswer,
  nextRefusal,
  nextSilence,
  nextWords,
  noNetwork,
  received,
  resetServer,
} from '../testServer';

const KEY = 'server_code';
const TODAY = '2026-12-31';
const YESTERDAY = '2026-12-30';

let warn: jest.SpyInstance;
/** All that the app wrote in the log. */
const logged = () => warn.mock.calls.flat().map(String).join();
beforeEach(async () => {
  fixDate();
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  resetServer();
  await emptyPhone();
  await setItemAsync(KEY, CODE);
});
afterEach(async () => {
  await inTransaction((db) => db.execAsync('DROP TRIGGER IF EXISTS full_phone'));
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const field = () => screen.getByLabelText('Message');
const mine = (words: string) => screen.getByLabelText(`You: ${words}`);
const its = (words: string) => screen.getByLabelText(`Eyrem: ${words}`);
const see = (words: string | RegExp) =>
  waitFor(() => expect(screen.getByText(words)).toBeOnTheScreen());
/** What the phone really holds. */
const onPhone = async (day = TODAY) =>
  (await inTransaction((db) => listDay(db, day))).map(({ role, text, ended }) =>
    [role, text, ended].join(' | '),
  );
const keep = (day: string, role: 'user' | 'assistant', text: string) =>
  inTransaction((db) =>
    addMessage(db, { day, role, text, ended: role === 'user' ? null : 'done' }, new Date()),
  );

async function openChat() {
  const app = await renderRouter('./src/app', { initialUrl: '/chat' });
  await waitFor(() => expect(field()).toBeOnTheScreen());
  return app;
}

async function say(words: string) {
  await fireEvent.changeText(field(), words);
  await fireEvent.press(button('Send'));
  await waitFor(() => expect(mine(words)).toBeOnTheScreen());
}

describe('before the first message', () => {
  beforeEach(() => deleteItemAsync(KEY));

  const typeCode = async (code: string) => {
    await fireEvent.changeText(screen.getByLabelText('Your code'), code);
    await fireEvent.press(button('Agree and connect'));
  };
  const openConnect = async () => {
    await renderRouter('./src/app', { initialUrl: '/chat' });
    await waitFor(() => expect(heading('Before we talk')).toBeOnTheScreen());
  };

  it('says what leaves the phone, from the way in on the home', async () => {
    await renderRouter('./src/app');
    await fireEvent.press(button('Ask Eyrem anything'));
    await see(/then to an AI at Cloudflare/);
    expect(screen.queryByLabelText('Message')).toBeNull();
    expect(screen).toHavePathname('/chat');
  });

  it('takes the code with its spaces, and keeps it in the safe of the phone only', async () => {
    const close = jest.spyOn(Keyboard, 'dismiss');
    await openConnect();
    await typeCode(' ABCD 1234-ef56 7890 ');
    await see('What’s on your mind?');
    expect(await getItemAsync(KEY)).toBe(CODE);
    expect(close).toHaveBeenCalled();
    expect(received).toEqual([]);
  });

  it('refuses a wrong code and keeps nothing', async () => {
    await openConnect();
    await typeCode('1111');
    await see(/not the right code/);
    await typeCode('!!');
    await see(/not the right code/);
    expect(await getItemAsync(KEY)).toBeNull();
  });

  it('says when the server cannot be reached, then works', async () => {
    await openConnect();
    noNetwork();
    await typeCode(CODE);
    await see(/can’t reach the server/);
    await typeCode(CODE);
    await see('What’s on your mind?');
  });

  it('says when the phone cannot keep the code', async () => {
    jest.mocked(setItemAsync).mockRejectedValueOnce(new Error('full'));
    await openConnect();
    await typeCode(CODE);
    await see(/could not keep the code/);
  });

  it('asks for the code when the phone cannot read it', async () => {
    jest.mocked(getItemAsync).mockRejectedValueOnce(new Error('broken key'));
    await openConnect();
    expect(logged()).not.toContain(CODE);
  });
});

describe('a conversation', () => {
  it('writes the answer as it comes, and keeps both sides', async () => {
    const close = jest.spyOn(Keyboard, 'dismiss');
    await openChat();
    const answer = nextAnswer();
    await say('  sbah lkhir ');
    expect(field()).toHaveDisplayValue('');
    expect(close).toHaveBeenCalled();
    await see('Let me think…');

    await act(async () => answer.say('Sbah'));
    await see('Sbah');
    expect(screen.queryByText('Let me think…')).toBeNull();
    await act(async () => answer.say(' nnour!'));
    await see('Sbah nnour!');
    await act(async () => answer.finish());
    await see('I’m listening.');

    expect(screen.getAllByText('Sbah nnour!')).toHaveLength(1);
    expect(await onPhone()).toEqual(['user | sbah lkhir | ', 'assistant | Sbah nnour! | done']);
  });

  it('sends the whole talk of the day each time, with a new id', async () => {
    await openChat();
    nextWords('Sbah nnour!');
    await say('sbah lkhir');
    await see('I’m listening.');
    nextWords('Ana Eyrem.');
    await say('chkoun nta?');
    await see('Ana Eyrem.');

    expect(received[1]).toMatchObject({
      day: TODAY,
      messages: [
        { role: 'user', text: 'sbah lkhir' },
        { role: 'assistant', text: 'Sbah nnour!' },
        { role: 'user', text: 'chkoun nta?' },
      ],
    });
    expect(received[1]?.id).not.toBe(received[0]?.id);
  });

  it('sends once when Send is tapped twice, and nothing when there is nothing to send', async () => {
    await openChat();
    await fireEvent.press(button('Send'));
    await fireEvent.changeText(field(), ' \n ');
    await fireEvent(field(), 'submitEditing');
    expect(await onPhone()).toEqual([]);

    nextSilence();
    await fireEvent.changeText(field(), 'salam');
    const send = button('Send');
    await act(async () => {
      send.props.onClick?.({ stopPropagation: () => {} });
      field().props.onSubmitEditing?.({});
    });
    await see('Let me think…');
    await fireEvent(field(), 'submitEditing');
    expect(await onPhone()).toEqual(['user | salam | ']);
    expect(received).toHaveLength(1);
  });

  it('keeps what was being written while Eyrem answers', async () => {
    await openChat();
    const answer = nextAnswer();
    await say('salam');
    await fireEvent.changeText(field(), 'w kif dayr');
    await fireEvent(field(), 'submitEditing');
    await act(async () => {
      answer.say('Salam!');
      answer.finish();
    });
    await see('I’m listening.');
    expect(field()).toHaveDisplayValue('w kif dayr');
  });

  it('says when an answer reached the longest length', async () => {
    await openChat();
    const answer = nextAnswer();
    await say('9issa');
    await act(async () => {
      answer.say('Kan ya makan');
      answer.finish('length');
    });
    await see(/Ask me to go on/);
    expect(await onPhone()).toContain('assistant | Kan ya makan | cut');
  });
});

describe('Stop', () => {
  it('keeps the words that came', async () => {
    await openChat();
    const answer = nextAnswer();
    await say('9issa');
    await act(async () => answer.say('Kan ya'));
    await see('Kan ya');
    await fireEvent.press(button('Stop'));
    await see('Okay, I stopped.');
    expect(answer.stopped).toBe(true);
    expect(await onPhone()).toContain('assistant | Kan ya | stopped');
  });

  it('before the first word, leaves a question that can be asked again', async () => {
    await openChat();
    nextSilence();
    await say('salam');
    await see('Let me think…');
    await fireEvent.press(button('Stop'));
    await see('I did not answer this.');

    nextWords('Salam!');
    await fireEvent.press(button('Try again'));
    await see('Salam!');
    expect(await onPhone()).toEqual(['user | salam | ', 'assistant | Salam! | done']);
  });

  it('happens by itself when the person leaves', async () => {
    await openChat();
    const answer = nextAnswer();
    await say('9issa');
    await act(async () => answer.say('Kan ya'));
    await see('Kan ya');
    await fireEvent.press(button('Back'));
    // The home comes back on the screen.
    await act(async () => jest.advanceTimersByTimeAsync(10));
    expect(screen).toHavePathname('/');
    expect(answer.stopped).toBe(true);
    expect(await onPhone()).toContain('assistant | Kan ya | stopped');
  });
});

describe('when there is no whole answer', () => {
  it('keeps the words of a lost one on the page only, and asks again with a new id', async () => {
    await openChat();
    const answer = nextAnswer();
    await say('salam');
    await act(async () => answer.say('Sal'));
    await see('Sal');
    await act(async () => answer.breakDown());
    await see('I lost my words on the way.');
    expect(screen.getByText('Sal')).toBeOnTheScreen();
    expect(await onPhone()).toEqual(['user | salam | ']);

    nextWords('Salam!');
    await fireEvent.press(button('Try again'));
    await see('Salam!');
    expect(screen.queryByText('Sal')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
    expect(received[1]?.messages).toEqual(received[0]?.messages);
    expect(received[1]?.id).not.toBe(received[0]?.id);
  });

  it('can move on to another question', async () => {
    await openChat();
    noNetwork();
    await say('salam');
    await see(/can’t reach the server/);
    nextWords('Ah, daba iyeh.');
    await say('kayn chi internet?');
    await see('Ah, daba iyeh.');
    expect(received[1]?.messages.map(({ text }) => text)).toEqual(['salam', 'kayn chi internet?']);
  });

  it('does not keep an empty answer', async () => {
    await openChat();
    nextWords(' \n');
    await say('salam');
    await see('I lost my words on the way.');
    expect(await onPhone()).toEqual(['user | salam | ']);
  });

  it('says when it can answer again, on the clock of the phone', async () => {
    await openChat();
    nextRefusal('used_up');
    await say('salam');
    // Midnight in UTC is 19:00 in New York, in winter.
    await see('We talked a lot today. I can answer again at 19:00.');
  });

  it('asks for a new code when the server does not accept the old one, and keeps the talk', async () => {
    await openChat();
    nextRefusal('unauthorized');
    await fireEvent.changeText(field(), 'salam');
    await fireEvent.press(button('Send'));
    await see(/does not accept this code any more/);
    expect(await getItemAsync(KEY)).toBeNull();

    await fireEvent.changeText(screen.getByLabelText('Your code'), CODE);
    await fireEvent.press(button('Agree and connect'));
    await waitFor(() => expect(mine('salam')).toBeOnTheScreen());
    expect(button('Try again')).toBeOnTheScreen();
  });

  it('offers to try again when the app was closed before the answer', async () => {
    await keep(TODAY, 'user', 'salam');
    await openChat();
    expect(screen.getByText('I did not answer this.')).toBeOnTheScreen();
    expect(received).toEqual([]);
    nextWords('Salam!');
    await fireEvent.press(button('Try again'));
    await waitFor(() => expect(its('Salam!')).toBeOnTheScreen());
  });

  it('keeps the words in the field when the phone is full, and sends nothing', async () => {
    await openChat();
    await inTransaction((db) =>
      db.execAsync(
        `CREATE TRIGGER full_phone BEFORE INSERT ON messages
         BEGIN SELECT RAISE(ABORT, 'full'); END`,
      ),
    );
    await fireEvent.changeText(field(), 'salam');
    await fireEvent.press(button('Send'));
    await see(/could not save that/);
    expect(field()).toHaveDisplayValue('salam');
    expect(received).toEqual([]);
  });

  it('never writes the words or the code in the log', async () => {
    await openChat();
    noNetwork();
    await say('sirr dyali');
    await see(/can’t reach the server/);
    nextRefusal('unavailable');
    await fireEvent.press(button('Try again'));
    await see(/can’t think right now/);
    expect(logged()).not.toMatch(new RegExp(`sirr|${CODE}`));
  });
});

describe('the days', () => {
  it('starts again from zero each day, with the other days one tap away', async () => {
    await keep('2026-12-28', 'user', 'nhar tnin');
    await keep('2026-12-28', 'assistant', 'Mezyan.');
    await keep(YESTERDAY, 'user', 'lbare7');
    await keep(YESTERDAY, 'assistant', 'Iyeh.');
    await openChat();
    expect(screen.getByText('What’s on your mind?')).toBeOnTheScreen();
    expect(screen.queryByText('lbare7')).toBeNull();

    nextWords('Salam!');
    await say('salam');
    await see('Salam!');
    expect(received[0]?.messages).toEqual([{ role: 'user', text: 'salam' }]);

    await fireEvent.press(button('Show Yesterday, Wednesday 30 December'));
    await see('lbare7');
    expect(heading('Yesterday, Wednesday 30 December')).toBeOnTheScreen();
    await fireEvent.press(button('Show Monday, 28 December'));
    await see('nhar tnin');
    expect(screen.queryByRole('button', { name: /^Show/ })).toBeNull();
    expect(mine('salam')).toBeOnTheScreen();
  });

  it('sends only the last words of a very long day', async () => {
    await keep(TODAY, 'user', 'x'.repeat(MAX_CHARACTERS));
    await keep(TODAY, 'assistant', 'Twila hadi.');
    await openChat();
    nextWords('Salam!');
    await say('salam');
    await see('Salam!');
    expect(received[0]?.messages.map(({ text }) => text)).toEqual(['Twila hadi.', 'salam']);
  });

  it('erases what is older than 30 days when the app starts, without opening the chat', async () => {
    await keep(addDays(TODAY, -31), 'user', 'qdim');
    await keep(addDays(TODAY, -30), 'user', 'mazal');
    await renderRouter('./src/app');
    expect(await onPhone(addDays(TODAY, -31))).toEqual([]);
    expect(await onPhone(addDays(TODAY, -30))).toEqual(['user | mazal | ']);
  });

  it('keeps an answer with the day of its question', async () => {
    await openChat();
    const answer = nextAnswer();
    await say('qbel nos lil');
    jest.setSystemTime(new Date(2027, 0, 1, 0, 1));
    expect(dayOf(new Date())).toBe('2027-01-01');
    await act(async () => {
      answer.say('Mn b3d.');
      answer.finish();
    });
    await see('Mn b3d.');
    expect(await onPhone()).toContain('assistant | Mn b3d. | done');
  });
});

it('says when the chat cannot be read, and reads it again', async () => {
  await keep(TODAY, 'user', 'salam');
  await inTransaction((db) => db.execAsync('ALTER TABLE messages RENAME TO hidden'));
  await renderRouter('./src/app', { initialUrl: '/chat' });
  await see(/Your messages could not be opened/);
  await inTransaction((db) => db.execAsync('ALTER TABLE hidden RENAME TO messages'));
  await fireEvent.press(button('Try again'));
  await waitFor(() => expect(mine('salam')).toBeOnTheScreen());
});

it('leaves for another page and comes back to the same talk', async () => {
  await openChat();
  nextWords('Salam!');
  await say('salam');
  await see('Salam!');
  await act(async () => router.navigate('/notes'));
  await act(async () => router.back());
  expect(mine('salam')).toBeOnTheScreen();
});

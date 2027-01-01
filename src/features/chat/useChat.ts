import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

import { inTransaction } from '@/db/database';

import { dayOf, type Day } from '../tasks/day';
import { askEyrem, type Failure } from './chatClient';
import { addMessage, dayBefore, listDay } from './chatStore';
import { toSend, type Said } from './conversation';

/** What the page shows: whole days, and the day that could be added above them. */
type Shown = { messages: Said[]; earlier: Day | null };

/** What Eyrem is doing, or what went wrong. */
export type ChatState = 'quiet' | 'thinking' | 'talking' | 'not saved' | Failure;

async function readToday(): Promise<Shown | 'failed'> {
  const today = dayOf(new Date());
  try {
    return await inTransaction(async (db) => ({
      messages: await listDay(db, today),
      earlier: await dayBefore(db, today),
    }));
  } catch (error) {
    console.warn('The chat could not be read', error);
    return 'failed';
  }
}

/**
 * The chat on this phone. Everything that was said is saved before it is sent or after it is
 * heard, so a phone that stops in the middle loses only an answer, which can be asked again.
 */
export function useChat(code: string, onRefused: () => void) {
  const [shown, setShown] = useState<Shown | 'loading' | 'failed'>('loading');
  const [state, setState] = useState<ChatState>('quiet');
  /** The words of the answer on its way. They stay on the page when it is lost. */
  const [answer, setAnswer] = useState('');
  /** Set while Eyrem is busy, so that a second tap sends nothing. */
  const working = useRef<AbortController>(null);

  useEffect(() => {
    void readToday().then(setShown);
    return () => working.current?.abort();
  }, []);

  async function add(message: Omit<Said, 'id'>): Promise<boolean> {
    try {
      const added = await inTransaction((db) => addMessage(db, message, new Date()));
      setShown((now) =>
        typeof now === 'string' ? now : { ...now, messages: [...now.messages, added] },
      );
      // It is in the list now. What was lost before a new message goes too.
      setAnswer('');
      return true;
    } catch (error) {
      console.warn('A message was not saved', error);
      return false;
    }
  }

  /** Sends the conversation of a day, which ends with the person. */
  async function answerTo(day: Day, work: AbortController): Promise<ChatState> {
    setAnswer('');
    setState('thinking');
    const conversation = await inTransaction((db) => listDay(db, day));

    let words = '';
    const end = await askEyrem(
      { day: dayOf(new Date()), messages: toSend(conversation) },
      code,
      work.signal,
      (more) => {
        words = (words + more).trimStart();
        setAnswer(words);
        setState('talking');
      },
    );
    if (end !== 'done' && end !== 'cut' && end !== 'stopped') return end;

    const text = words.trim();
    if (!text) return end === 'stopped' ? 'quiet' : 'lost';
    if (!(await add({ day, role: 'assistant', text, ended: end }))) return 'not saved';
    if (end !== 'stopped') AccessibilityInfo.announceForAccessibility(text);
    return 'quiet';
  }

  async function work(day: Day, controller: AbortController) {
    let next: ChatState;
    try {
      next = await answerTo(day, controller);
    } catch (error) {
      console.warn('The conversation could not be read', error);
      next = 'unavailable';
    }
    working.current = null;
    setState(next);
    if (next === 'unauthorized') onRefused();
  }

  return {
    shown,
    state,
    answer,

    reopen: () => {
      setShown('loading');
      void readToday().then(setShown);
    },

    showEarlier: async () => {
      if (typeof shown === 'string' || !shown.earlier) return;
      const day = shown.earlier;
      try {
        const [messages, earlier] = await inTransaction(
          async (db) => [await listDay(db, day), await dayBefore(db, day)] as const,
        );
        setShown((now) =>
          typeof now === 'string' || now.earlier !== day
            ? now
            : { messages: [...messages, ...now.messages], earlier },
        );
      } catch (error) {
        console.warn('An earlier day could not be read', error);
        setShown('failed');
      }
    },

    /** True once the words are saved on the phone, whatever happens to the answer. */
    send: async (words: string): Promise<boolean> => {
      const text = words.trim();
      if (!text || working.current) return false;
      const controller = (working.current = new AbortController());
      setState('thinking');
      const day = dayOf(new Date());
      if (await add({ day, role: 'user', text, ended: null })) {
        void work(day, controller);
        return true;
      }
      working.current = null;
      setState('not saved');
      return false;
    },

    /** Asks again for the answer that never came. */
    retry: (day: Day) => {
      if (working.current) return;
      void work(day, (working.current = new AbortController()));
    },

    stop: () => working.current?.abort(),
  };
}

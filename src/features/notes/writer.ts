import type { Change } from '../activity/activity';
import { isEmpty, type Note } from './note';

/** How long the person stops before their words are saved. */
const PAUSE_MS = 500;

export type WriterState = 'saving' | 'saved' | 'empty' | 'failed';

/** What the writer needs from the phone. Both give 'failed' when nothing was saved. */
type Phone = {
  /** Without an id, the note is new. */
  write: (
    id: string | null,
    text: string,
    change: Change | null,
  ) => Promise<Change | null | 'failed'>;
  removeEmptied: (id: string, change: Change | null) => Promise<Change | null | 'failed'>;
};

type Listener = {
  onState: (state: WriterState) => void;
  /** A new note was saved for the first time. */
  onAdded: (id: string) => void;
};

/**
 * Saves a note while it is being written: at each pause, and at once when the person leaves. The
 * saves wait for each other, and each one takes the newest words, so an old text never wins.
 */
export function createWriter(note: Note | null, phone: Phone, { onState, onAdded }: Listener) {
  let id = note?.id ?? null;
  let text = note?.text ?? '';
  let onPhone = text;
  /** All the saves since the note was opened are this one change. */
  let change: Change | null = null;
  let pause: ReturnType<typeof setTimeout> | undefined;
  let last: Promise<boolean> = Promise.resolve(true);

  /** True when nothing is left to save. */
  async function save(): Promise<boolean> {
    if (isEmpty(text)) return true;
    const words = text;
    if (words !== onPhone) {
      const result = await phone.write(id, words, change);
      if (result === 'failed') {
        onState('failed');
        return false;
      }
      onPhone = words;
      change = result;
      if (!id && result) {
        id = result.itemId;
        onAdded(id);
      }
    }
    if (text === words) onState('saved');
    return true;
  }

  async function removeEmptied(): Promise<boolean> {
    if (!id || !isEmpty(text)) return true;
    if ((await phone.removeEmptied(id, change)) === 'failed') {
      onState('failed');
      return false;
    }
    id = null;
    change = null;
    onPhone = '';
    return true;
  }

  /** Does the work now, after the work before it. */
  function next(work: () => Promise<boolean>): Promise<boolean> {
    clearTimeout(pause);
    last = last.then(work);
    return last;
  }

  // Each of these gives false when it failed: the words are then only on the screen.
  return {
    write(words: string) {
      text = words;
      onState(isEmpty(words) ? 'empty' : 'saving');
      clearTimeout(pause);
      pause = setTimeout(() => void next(save), PAUSE_MS);
    },

    save: () => next(save),

    /** Saves, then ends the change: what is written after it is undone on its own. */
    settle: () =>
      next(async () => {
        const saved = await save();
        change = null;
        return saved;
      }),

    /** For the way out: a note whose words were all deleted is not kept. */
    finish: () => next(async () => (await save()) && removeEmptied()),

    /** Gives up what could not be saved. */
    drop() {
      clearTimeout(pause);
      text = onPhone;
    },
  };
}

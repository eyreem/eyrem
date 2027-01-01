import type { Change } from '@/features/activity/activity';
import type { Note } from '@/features/notes/note';
import { createWriter } from '@/features/notes/writer';

const NOTE: Note = {
  id: 'n1',
  text: 'Milk',
  pinned: false,
  createdAt: '2027-01-01T10:00:00.000Z',
  updatedAt: '2027-01-01T10:00:00.000Z',
  deletedAt: null,
};
const ADDED: Change = { id: 1, action: 'note.added', itemId: 'n9' };
const CHANGED: Change = { id: 2, action: 'note.changed', itemId: 'n1' };

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

function setUp(note: Note | null, change: Change = note ? CHANGED : ADDED) {
  const write = jest.fn<Promise<Change | null | 'failed'>, [string | null, string, Change | null]>(
    async () => change,
  );
  const removeEmptied = jest.fn<Promise<Change | null | 'failed'>, [string, Change | null]>(
    async () => null,
  );
  const onState = jest.fn();
  const onAdded = jest.fn();
  const writer = createWriter(note, { write, removeEmptied }, { onState, onAdded });
  return { writer, write, removeEmptied, onState, onAdded };
}

describe('writing', () => {
  it('saves once, half a second after the last letter', async () => {
    const { writer, write, onState } = setUp(NOTE);
    writer.write('Milk a');
    await jest.advanceTimersByTimeAsync(400);
    writer.write('Milk and tea');
    await jest.advanceTimersByTimeAsync(499);
    expect(write).not.toHaveBeenCalled();
    expect(onState).toHaveBeenLastCalledWith('saving');

    await jest.advanceTimersByTimeAsync(1);
    expect(write.mock.calls).toEqual([['n1', 'Milk and tea', null]]);
    expect(onState).toHaveBeenLastCalledWith('saved');
  });

  it('adds a new note once, then changes that one', async () => {
    const { writer, write, onAdded } = setUp(null);
    writer.write('Tea');
    await writer.save();
    writer.write('Tea and mint');
    await writer.save();

    expect(write.mock.calls).toEqual([
      [null, 'Tea', null],
      ['n9', 'Tea and mint', ADDED],
    ]);
    expect(onAdded.mock.calls).toEqual([['n9']]);
  });

  it('does not add a note twice when a save is slower than the next one', async () => {
    const { writer, write } = setUp(null);
    let finish = (_: Change) => {};
    write.mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)));
    writer.write('Tea');
    const first = writer.save();
    await jest.advanceTimersByTimeAsync(0);
    writer.write('Tea and mint');
    const second = writer.save();
    await jest.advanceTimersByTimeAsync(0);
    expect(write).toHaveBeenCalledTimes(1);

    finish(ADDED);
    await Promise.all([first, second]);
    expect(write.mock.calls[1]).toEqual(['n9', 'Tea and mint', ADDED]);
  });

  it('does not say "saved" for words that were written during the save', async () => {
    const { writer, write, onState } = setUp(NOTE);
    let finish = (_: Change) => {};
    write.mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)));
    writer.write('Milk and');
    const saving = writer.save();
    await jest.advanceTimersByTimeAsync(0);
    writer.write('Milk and tea');
    finish(CHANGED);
    await saving;
    expect(onState).toHaveBeenLastCalledWith('saving');
  });

  it('saves nothing when the words are the same or there are none', async () => {
    const { writer, write, onState } = setUp(NOTE);
    writer.write('Milk!');
    writer.write('Milk');
    await writer.save();
    writer.write('  \n ');
    await writer.save();
    expect(write).not.toHaveBeenCalled();
    expect(onState).toHaveBeenLastCalledWith('empty');
  });
});

describe('when the phone cannot save', () => {
  it('says so, keeps the words, and saves them at the next try', async () => {
    const { writer, write, onState } = setUp(NOTE);
    write.mockResolvedValueOnce('failed');
    writer.write('Milk and tea');
    await expect(writer.finish()).resolves.toBe(false);
    expect(onState).toHaveBeenLastCalledWith('failed');

    await expect(writer.finish()).resolves.toBe(true);
    expect(write).toHaveBeenLastCalledWith('n1', 'Milk and tea', null);
  });

  it('can give up the words that were not saved', async () => {
    const { writer, write } = setUp(NOTE);
    write.mockResolvedValueOnce('failed');
    writer.write('Milk and tea');
    await writer.save();
    writer.drop();
    await writer.save();
    await jest.advanceTimersByTimeAsync(1_000);
    expect(write).toHaveBeenCalledTimes(1);
  });
});

describe('leaving', () => {
  it('starts another change after it settles', async () => {
    const { writer, write } = setUp(NOTE);
    writer.write('Milk and tea');
    await writer.settle();
    writer.write('Milk, tea, mint');
    await writer.save();
    expect(write).toHaveBeenLastCalledWith('n1', 'Milk, tea, mint', null);
  });

  it('removes a note whose words were all deleted, once', async () => {
    const { writer, removeEmptied } = setUp(NOTE);
    writer.write('Mi');
    await writer.save();
    writer.write('');
    await Promise.all([writer.finish(), writer.finish()]);
    expect(removeEmptied.mock.calls).toEqual([['n1', CHANGED]]);
  });

  it('has nothing to remove for a new note without words', async () => {
    const { writer, write, removeEmptied } = setUp(null);
    writer.write(' ');
    await expect(writer.finish()).resolves.toBe(true);
    expect(write).not.toHaveBeenCalled();
    expect(removeEmptied).not.toHaveBeenCalled();
  });
});

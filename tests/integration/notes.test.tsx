import { act, fireEvent, waitFor } from '@testing-library/react-native';
import { router } from 'expo-router';
import { renderRouter, screen } from 'expo-router/testing-library';
import { AppState, BackHandler } from 'react-native';

import { inTransaction } from '@/db/database';
import { listNotes } from '@/features/notes/noteTable';

import { button, emptyPhone } from '../taskScreen';

beforeEach(emptyPhone);
afterEach(async () => {
  jest.restoreAllMocks();
  await freePhone();
});

const words = () => screen.getByLabelText('Note');
const search = () => screen.getByLabelText('Search');
const row = (title: string) => screen.getByRole('button', { name: new RegExp(`^${title}, `) });
const hung = (title: string) => button(`${title}, hung at the top`);
/** What the phone really holds. */
const onPhone = async () => (await inTransaction(listNotes)).map(({ text }) => text);

async function openNotes() {
  const app = await renderRouter('./src/app', { initialUrl: '/notes' });
  await waitFor(() => expect(button('New note')).toBeOnTheScreen());
  return app;
}

async function startNote(text: string) {
  await fireEvent.press(button('New note'));
  await fireEvent.changeText(words(), text);
}

async function leave() {
  await fireEvent.press(button('Back'));
  await waitFor(() => expect(button('New note')).toBeOnTheScreen());
}

async function addNote(text: string) {
  await startNote(text);
  await leave();
}

/** The storage refuses the next changes, as when the phone is full. */
function fillPhone() {
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  return inTransaction((db) =>
    db.execAsync(
      `CREATE TRIGGER full_phone BEFORE INSERT ON notes BEGIN SELECT RAISE(ABORT, 'full'); END`,
    ),
  );
}
const freePhone = () => inTransaction((db) => db.execAsync('DROP TRIGGER IF EXISTS full_phone'));

describe('writing a note', () => {
  it('saves without a button, and says so', async () => {
    await openNotes();
    expect(screen.getByText('No notes yet')).toBeOnTheScreen();
    await startNote('Gift ideas\nA plant');
    await waitFor(() => expect(screen.getByText('Saved')).toBeOnTheScreen());
    expect(await onPhone()).toEqual(['Gift ideas\nA plant']);
  });

  it('saves at once on the way out', async () => {
    await openNotes();
    await addNote('Gift ideas\nA plant');
    expect(row('Gift ideas')).toBeOnTheScreen();
    expect(screen.getByText('A plant')).toBeOnTheScreen();
    expect(screen.getByText('1 note')).toBeOnTheScreen();
  });

  it('saves at once when the app goes behind', async () => {
    const listen = jest.spyOn(AppState, 'addEventListener');
    await openNotes();
    await startNote('Gift ideas');
    await act(async () => listen.mock.calls.forEach(([, tell]) => tell('background')));
    expect(await onPhone()).toEqual(['Gift ideas']);
  });

  it('saves at once when something else opens another screen', async () => {
    await openNotes();
    await startNote('Gift ideas');
    await act(async () => router.navigate('/tasks'));
    expect(await onPhone()).toEqual(['Gift ideas']);
  });

  it('does not keep an empty note', async () => {
    await openNotes();
    await addNote('  \n ');
    expect(screen.getByText('No notes yet')).toBeOnTheScreen();
    expect(await onPhone()).toEqual([]);
  });

  it('removes a note whose words were deleted, and Undo brings all of them back', async () => {
    await openNotes();
    await addNote('Gift ideas\nA plant');
    await fireEvent.press(row('Gift ideas'));
    await fireEvent.changeText(words(), 'Gi');
    await waitFor(() => expect(screen.getByText('Saved')).toBeOnTheScreen());
    await fireEvent.changeText(words(), '');
    expect(screen.getByText('An empty note is not kept.')).toBeOnTheScreen();
    await leave();
    expect(screen.getByText('Note removed')).toBeOnTheScreen();

    await fireEvent.press(button('Undo'));
    await waitFor(() => expect(row('Gift ideas')).toBeOnTheScreen());
    expect(await onPhone()).toEqual(['Gift ideas\nA plant']);
  });

  it('does not lose the new words when Undo was a mistake', async () => {
    await openNotes();
    await addNote('Gift ideas');
    await fireEvent.press(row('Gift ideas'));
    await fireEvent.changeText(words(), 'Gift ideas for Sara');
    await leave();
    await fireEvent.press(button('Undo'));
    await waitFor(() => expect(row('Gift ideas')).toBeOnTheScreen());
    await fireEvent.press(button('Redo'));
    await waitFor(() => expect(row('Gift ideas for Sara')).toBeOnTheScreen());
  });

  it('stays on the page with the words when they could not be saved', async () => {
    await openNotes();
    await fillPhone();
    await startNote('Gift ideas');
    await fireEvent.press(button('Back'));
    await waitFor(() => expect(button('Leave without saving')).toBeOnTheScreen());
    expect(screen.getByText(/^This was not saved/)).toBeOnTheScreen();
    expect(screen).toHavePathname('/notes/new');

    await freePhone();
    await fireEvent.press(button('Try again'));
    await waitFor(() => expect(screen.getByText('Saved')).toBeOnTheScreen());
    expect(await onPhone()).toEqual(['Gift ideas']);
  });

  it('stays on the page with the back button of Android too', async () => {
    const listen = jest.spyOn(BackHandler, 'addEventListener');
    await openNotes();
    await fillPhone();
    await startNote('Gift ideas');
    const pressBack = listen.mock.calls.at(-1)?.[1] as () => boolean;
    await act(async () => expect(pressBack()).toBe(true));
    await waitFor(() => expect(button('Leave without saving')).toBeOnTheScreen());
    expect(screen).toHavePathname('/notes/new');

    await freePhone();
    await act(async () => expect(pressBack()).toBe(true));
    await waitFor(() => expect(row('Gift ideas')).toBeOnTheScreen());
  });

  it('can be left without saving', async () => {
    await openNotes();
    await fillPhone();
    await startNote('Gift ideas');
    await fireEvent.press(button('Back'));
    await waitFor(() => expect(button('Leave without saving')).toBeOnTheScreen());
    await freePhone();
    await fireEvent.press(button('Leave without saving'));
    await waitFor(() => expect(screen.getByText('No notes yet')).toBeOnTheScreen());
    expect(screen.queryByText(/^This was not saved/)).not.toBeOnTheScreen();
    expect(await onPhone()).toEqual([]);
  });
});

describe('the notes', () => {
  it('hangs a note at the top, and takes it down', async () => {
    await openNotes();
    await addNote('Questions');
    await fireEvent.press(row('Questions'));
    expect(button('Hang at the top')).not.toBeSelected();
    await fireEvent.changeText(words(), 'Questions for Sara');
    await fireEvent.press(button('Hang at the top'));
    await waitFor(() => expect(button('Hang at the top')).toBeSelected());
    await leave();
    expect(hung('Questions for Sara')).toBeOnTheScreen();

    // The words that were written before it was hung stay.
    await fireEvent.press(button('Undo'));
    await waitFor(() => expect(row('Questions for Sara')).toBeOnTheScreen());
  });

  it('removes a note, and brings it back', async () => {
    await openNotes();
    await addNote('Questions');
    await fireEvent.press(row('Questions'));
    await fireEvent.press(button('Remove this note'));
    await waitFor(() => expect(screen.getByText('No notes yet')).toBeOnTheScreen());
    expect(screen).toHavePathname('/notes');

    await fireEvent.press(button('Undo'));
    await waitFor(() => expect(row('Questions')).toBeOnTheScreen());
  });

  it('finds words anywhere, also in the hung notes', async () => {
    await openNotes();
    await addNote('Meeting\nAt the Café');
    await addNote('Gift ideas');
    await fireEvent.press(row('Meeting'));
    await fireEvent.press(button('Hang at the top'));
    await waitFor(() => expect(button('Hang at the top')).toBeSelected());
    await leave();

    await fireEvent.changeText(search(), 'cafe');
    expect(row('Meeting')).toBeOnTheScreen();
    expect(screen.getByText('At the Café')).toBeOnTheScreen();
    expect(screen.queryByText('Gift ideas')).not.toBeOnTheScreen();

    await fireEvent.changeText(search(), 'zebra');
    expect(screen.getByText('No note has these words.')).toBeOnTheScreen();

    await fireEvent.press(button('Clear the search'));
    expect(hung('Meeting')).toBeOnTheScreen();
    expect(row('Gift ideas')).toBeOnTheScreen();
  });

  it('goes back to the list for a note that does not exist', async () => {
    await renderRouter('./src/app', { initialUrl: '/notes/forged' });
    await waitFor(() => expect(screen).toHavePathname('/notes'));
  });

  it('opens from the home', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(button(/^Notes\./));
    await waitFor(() => expect(button('New note')).toBeOnTheScreen());
  });
});

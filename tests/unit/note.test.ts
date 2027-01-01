import { findNotes, isEmpty, previewOf, titleOf, type Note } from '@/features/notes/note';

const note = (text: string, minute = 0): Note => ({
  id: text,
  text,
  pinned: false,
  createdAt: '2027-01-01T08:00:00.000Z',
  updatedAt: new Date(Date.UTC(2027, 0, 1, 9, minute)).toISOString(),
  deletedAt: null,
});

describe('a note', () => {
  const text = '\n  Ideas for the balcony \n\n Two chairs\n\nA lamp, and plants\n';

  it('has its first words as a title, and the next line as a preview', () => {
    expect(titleOf(text)).toBe('Ideas for the balcony');
    expect(previewOf(text)).toBe('Two chairs');
  });

  it('does not give a whole page to a row', () => {
    const long = 'word '.repeat(1_000);
    expect(titleOf(long).length).toBeLessThan(200);
    expect(previewOf(`Title\n${long}`).length).toBeLessThan(200);
  });

  it('can be only a title', () => {
    expect(titleOf('Milk')).toBe('Milk');
    expect(previewOf('Milk')).toBe('');
  });

  it('shows where the words were found during a search', () => {
    expect(previewOf(text, 'lamp')).toBe('A lamp, and plants');
    expect(previewOf(text, 'balcony')).toBe('Two chairs');
  });

  it('is empty when it has only spaces', () => {
    expect(isEmpty(' \n\t ')).toBe(true);
    expect(isEmpty(' .')).toBe(false);
  });
});

describe('the search', () => {
  const notes = [note('Café in Rabat', 1), note('Size of the door\n82 cm', 3), note('Books', 2)];
  const found = (query?: string) => findNotes(notes, query).map(({ id }) => titleOf(id));

  it('gives all the notes without words, the last written first', () => {
    expect(found()).toEqual(['Size of the door', 'Books', 'Café in Rabat']);
    expect(found('  ')).toHaveLength(3);
  });

  it.each([
    ['cafe', ['Café in Rabat']],
    ['CAFÉ', ['Café in Rabat']],
    ['rabat caf', ['Café in Rabat']],
    ['82', ['Size of the door']],
    ['o', ['Size of the door', 'Books']],
    ['books rabat', []],
    ['.*', []],
  ])('of "%s" looks in the whole text', (query, expected) => {
    expect(found(query)).toEqual(expected);
  });
});

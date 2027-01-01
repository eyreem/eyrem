/** The longest note. The database refuses more. */
export const TEXT_MAX = 20_000;

/** How much of a line a row can need. */
const ROW_LENGTH = 120;

/** Words to keep. The first line is the title, so it is never saved apart. Moments are in UTC. */
export type Note = {
  id: string;
  text: string;
  /** Hung at the top of the notes. */
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
};

export const isEmpty = (text: string): boolean => text.trim() === '';

const linesOf = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '');

const rowOf = (line = '') => line.slice(0, ROW_LENGTH);

export const titleOf = (text: string): string => rowOf(linesOf(text)[0]);

/** The line after the title. During a search, it is the line where the words were found. */
export function previewOf(text: string, query = ''): string {
  const lines = linesOf(text).slice(1);
  const words = wordsOf(query);
  const found = lines.findIndex((line) => words.some((word) => simple(line).includes(word)));
  return rowOf(lines[Math.max(0, found)]);
}

/** The notes that hold all the words, in any order. The last one written is first. */
export function findNotes(notes: Note[], query = ''): Note[] {
  const words = wordsOf(query);
  return notes
    .filter(({ text }) => {
      const all = simple(text);
      return words.every((word) => all.includes(word));
    })
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
}

const wordsOf = (query: string) => simple(query).split(/\s+/).filter(Boolean);

/** Without capitals and accents, so that "cafe" finds "Café". */
const simple = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

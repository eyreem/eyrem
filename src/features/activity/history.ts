import type { SQLiteDatabase } from 'expo-sqlite';

import { titleOf } from '../notes/note';
import { dayOf, type Day } from '../tasks/day';
import { CAN_UNDO, type Change } from './activity';

/** A change, as the person finds it again later. */
export type PastChange = Change & {
  /** A moment, in UTC. */
  at: string;
  /** The name of its item today. */
  title: string;
  undone: boolean;
  canUndo: boolean;
};

/** SQLite has no true and false, only 1 and 0. */
type Line = Omit<PastChange, 'undone' | 'canUndo'> & { undone: number; canUndo: number };

/** Enough of a note to find its first line. */
const START_OF_NOTE = `substr(ltrim(notes.text, ' ' || char(9, 10, 13)), 1, 200)`;

/** Every change that is still kept, the last one first. */
export async function readHistory(db: SQLiteDatabase): Promise<PastChange[]> {
  const lines = await db.getAllAsync<Line>(
    `SELECT line.id, line.at, line.action, line.item_id AS itemId,
       coalesce(tasks.title, plans.title, ${START_OF_NOTE}) AS title,
       line.undone_at IS NOT NULL AS undone, ${CAN_UNDO} AS canUndo
     FROM activity AS line
     LEFT JOIN tasks ON tasks.id = line.item_id
     LEFT JOIN plans ON plans.id = line.item_id
     LEFT JOIN notes ON notes.id = line.item_id
     ORDER BY line.id DESC`,
  );
  return lines.map((line) => ({
    ...line,
    title: titleOf(line.title),
    undone: line.undone === 1,
    canUndo: line.canUndo === 1,
  }));
}

/** The changes of each day, where the phone is. */
export function byDay(changes: PastChange[]): { day: Day; data: PastChange[] }[] {
  const days: { day: Day; data: PastChange[] }[] = [];
  for (const change of changes) {
    const day = dayOf(new Date(change.at));
    const last = days.at(-1);
    if (last?.day === day) last.data.push(change);
    else days.push({ day, data: [change] });
  }
  return days;
}

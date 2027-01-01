import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { migrate } from './migrations';

let opening: Promise<SQLiteDatabase> | undefined;
let lastWork: Promise<unknown> = Promise.resolve();

async function openDatabase(): Promise<SQLiteDatabase> {
  const db = await openDatabaseAsync('eyrem.db');
  try {
    // SQLite checks that a task's plan exists only when asked, at each opening.
    await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON');
    await migrate(db);
    return db;
  } catch (error) {
    await db.closeAsync();
    throw error;
  }
}

/**
 * The only way to the database. The work is saved whole, or not at all.
 * Works wait for each other: SQLite would otherwise mix two of them in one transaction.
 */
export function inTransaction<T>(work: (db: SQLiteDatabase) => Promise<T>): Promise<T> {
  const result = lastWork.then(async () => {
    opening ??= openDatabase();
    const db = await opening.catch((error: unknown) => {
      // Forgotten, so that the next call really tries again.
      opening = undefined;
      throw error;
    });

    let value: T;
    await db.withTransactionAsync(async () => {
      value = await work(db);
    });
    return value!;
  });

  // The caller hears about a failure. The next work must start all the same.
  lastWork = result.catch(() => undefined);
  return result;
}

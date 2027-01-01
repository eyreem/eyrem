/// <reference types="node" />
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import type { SQLiteDatabase } from 'expo-sqlite';

/**
 * A real SQLite in memory, behind the same functions as the phone's one. Like there, nothing checks
 * the links between tables until the app asks for it.
 */
export function openTestDatabase(): SQLiteDatabase {
  const sqlite = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });

  const db = {
    execAsync: async (sql: string) => sqlite.exec(sql),
    getAllAsync: async (sql: string, ...values: SQLInputValue[]) =>
      sqlite.prepare(sql).all(...values),
    getFirstAsync: async (sql: string, ...values: SQLInputValue[]) =>
      sqlite.prepare(sql).get(...values) ?? null,
    runAsync: async (sql: string, ...values: SQLInputValue[]) => {
      const { changes, lastInsertRowid } = sqlite.prepare(sql).run(...values);
      return { changes: Number(changes), lastInsertRowId: Number(lastInsertRowid) };
    },
    withTransactionAsync: async (work: () => Promise<void>) => {
      sqlite.exec('BEGIN');
      try {
        await work();
        sqlite.exec('COMMIT');
      } catch (error) {
        sqlite.exec('ROLLBACK');
        throw error;
      }
    },
    closeAsync: async () => sqlite.close(),
  };
  return db as unknown as SQLiteDatabase;
}

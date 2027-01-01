import { openDatabaseAsync } from 'expo-sqlite';

import { inTransaction } from '@/db/database';

const titles = () =>
  inTransaction((db) => db.getAllAsync<{ title: string }>('SELECT title FROM tasks ORDER BY id'));

const insert = (id: string) =>
  inTransaction((db) =>
    db.runAsync(`INSERT INTO tasks (id, title, created_at) VALUES (?, ?, 'now')`, id, id),
  );

it('tries to open again after a failure', async () => {
  jest.mocked(openDatabaseAsync).mockRejectedValueOnce(new Error('disk full'));

  await expect(titles()).rejects.toThrow('disk full');
  await expect(titles()).resolves.toEqual([]);
});

it('saves the whole work or nothing', async () => {
  const work = inTransaction(async (db) => {
    await db.runAsync(`INSERT INTO tasks (id, title, created_at) VALUES ('a', 'a', 'now')`);
    throw new Error('the phone stopped');
  });

  await expect(work).rejects.toThrow('the phone stopped');
  expect(await titles()).toEqual([]);
});

it('refuses a task in a plan that does not exist', async () => {
  const work = inTransaction((db) =>
    db.execAsync(
      `INSERT INTO tasks (id, title, plan_id, created_at) VALUES ('a', 'a', 'x', 'now')`,
    ),
  );
  await expect(work).rejects.toThrow('FOREIGN KEY');
});

it.each([
  ['an empty message', `'2027-01-01', 'user', '', NULL`],
  ['a day that does not exist', `'2027-02-30', 'user', 'a', NULL`],
  ['a message from nobody', `'2027-01-01', 'system', 'a', NULL`],
  ['an answer without an end', `'2027-01-01', 'assistant', 'a', NULL`],
  ['a question with an end', `'2027-01-01', 'user', 'a', 'done'`],
])('refuses %s in the chat', async (_what, values) => {
  const work = inTransaction((db) =>
    db.execAsync(`INSERT INTO messages (at, day, role, text, ended) VALUES ('now', ${values})`),
  );
  await expect(work).rejects.toThrow('CHECK');
});

it('does one work at a time, even when they start together and one fails', async () => {
  const results = await Promise.allSettled([insert('a'), insert('a'), insert('b')]);

  expect(results.map(({ status }) => status)).toEqual(['fulfilled', 'rejected', 'fulfilled']);
  expect(await titles()).toEqual([{ title: 'a' }, { title: 'b' }]);
});

/**
 * The free plan gives 10,000 units a day. The longest conversation with the longest answer costs
 * about 67, so this many always fit, with some room.
 */
export const DAILY_REQUESTS = 120;

/** Takes one of the day's requests. The day is the one of Cloudflare, which starts at 00:00 UTC. */
export async function takeRequest(
  db: D1Database,
  id: string,
  now: Date,
): Promise<'taken' | 'repeated' | 'used_up'> {
  // Counting and adding are one statement, so two requests at the same moment cannot both be last.
  const { meta } = await db
    .prepare(
      `INSERT INTO ai_requests (request_id, day)
       SELECT ?1, ?2 WHERE (SELECT count(*) FROM ai_requests WHERE day = ?2) < ?3
       ON CONFLICT (request_id) DO NOTHING`,
    )
    .bind(id, now.toISOString().slice(0, 10), DAILY_REQUESTS)
    .run();
  if (meta.changes === 1) return 'taken';
  const known = await db
    .prepare('SELECT 1 FROM ai_requests WHERE request_id = ?1')
    .bind(id)
    .first();
  return known ? 'repeated' : 'used_up';
}

/**
 * What Cloudflare gives for free each day. Its own count once went far past this without stopping,
 * so the server adds up by itself.
 */
export const DAILY_UNITS = 10_000;

/**
 * Takes a place for an answer that costs at most this many units. The day is the one of Cloudflare,
 * which starts at 00:00 UTC.
 */
export async function takeRequest(
  db: D1Database,
  id: string,
  units: number,
  now: Date,
): Promise<'taken' | 'repeated' | 'used_up'> {
  // Adding up and writing are one statement, so two requests at the same moment cannot both be last.
  const { meta } = await db
    .prepare(
      `INSERT INTO ai_requests (request_id, day, units)
       SELECT ?1, ?2, ?3
       WHERE (SELECT coalesce(sum(units), 0) FROM ai_requests WHERE day = ?2) + ?3 <= ?4
       ON CONFLICT (request_id) DO NOTHING`,
    )
    .bind(id, now.toISOString().slice(0, 10), units, DAILY_UNITS)
    .run();
  if (meta.changes === 1) return 'taken';
  const known = await db
    .prepare('SELECT 1 FROM ai_requests WHERE request_id = ?1')
    .bind(id)
    .first();
  return known ? 'repeated' : 'used_up';
}

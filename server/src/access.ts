import { timingSafeEqual } from 'hono/utils/buffer';
import { sha256 } from 'hono/utils/crypto';

/**
 * True for the token of the phone. The server knows only its hash, so reading the server's settings
 * does not give the token. A plain hash is enough because the token is 256 random bits: nobody can
 * guess it, unlike a password.
 */
export async function isAccessToken(token: string, expectedHash: string): Promise<boolean> {
  const hash = await sha256(token);
  return hash !== null && timingSafeEqual(hash, expectedHash);
}

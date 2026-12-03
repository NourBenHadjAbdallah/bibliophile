import type { APIRoute } from 'astro';
import { json } from '../../../lib/server/env';
import { authConfigured, checkPassword, issueToken, isLockedOut, recordFailure, clearFailures } from '../../../lib/server/auth';

export const prerender = false;

// POST {username, password} → {token, user, expiresIn}. The token is a JWT (HS256, 2 hours).
// The dashboard keeps it in memory only; nothing is written to cookies or browser storage.
export const POST: APIRoute = async ({ request, clientAddress }) => {
  if (!authConfigured()) return json({ error: 'not_configured' }, 503);
  let ip = 'unknown';
  try { ip = clientAddress; } catch {}
  if (isLockedOut(ip)) return json({ error: 'too_many_attempts' }, 429);

  let body: any = {};
  try { body = await request.json(); } catch { return json({ error: 'bad_request' }, 400); }
  const username = typeof body.username === 'string' ? body.username.slice(0, 100) : '';
  const password = typeof body.password === 'string' ? body.password.slice(0, 200) : '';
  if (!username || !password) return json({ error: 'bad_request' }, 400);

  const user = await checkPassword(username, password);
  if (!user) {
    recordFailure(ip);
    return json({ error: 'invalid_credentials' }, 401);
  }
  clearFailures(ip);
  return json({ token: await issueToken(user), user: user.name ?? user.username, expiresIn: 7200 });
};

import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { env, json } from './env';

// Accounts live in the ADMIN_USERS setting: base64 of JSON [{"username":"…","hash":"$2b$12$…"}]
// (base64 because .env loaders expand "$" signs, which would break bcrypt hashes). Plain JSON works too.
// Only bcrypt hashes are stored, never passwords. Create them with: npm run add-user
interface User { username: string; hash: string; name?: string }

const TOKEN_TTL = '2h';
const ISSUER = 'bibliophiles-sousse-admin';
// Used when the username is unknown, so a wrong username takes as long as a wrong password.
const DUMMY_HASH = '$2b$12$/FzCfl6dUT2NN9vwgezTyO4JcOcdapEYxiAIbrXKetagrGDUQGGnm';

function users(): User[] {
  const raw = env('ADMIN_USERS');
  if (!raw) return [];
  try {
    const text = raw.trim().startsWith('[') ? raw : Buffer.from(raw.trim(), 'base64').toString('utf8');
    const list = JSON.parse(text);
    return Array.isArray(list) ? list.filter((u) => u && u.username && u.hash) : [];
  } catch {
    return [];
  }
}

function secret(): Uint8Array {
  const s = env('JWT_SECRET');
  if (!s || s.length < 32) throw new Error('JWT_SECRET is missing or shorter than 32 characters');
  return new TextEncoder().encode(s);
}

export const authConfigured = () => users().length > 0 && (env('JWT_SECRET')?.length ?? 0) >= 32;

export async function checkPassword(username: string, password: string): Promise<User | null> {
  const user = users().find((u) => u.username.toLowerCase() === username.trim().toLowerCase());
  const ok = await bcrypt.compare(password, user?.hash ?? DUMMY_HASH);
  return user && ok ? user : null;
}

export async function issueToken(user: User) {
  return new SignJWT({ name: user.name ?? user.username })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(user.username)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(TOKEN_TTL)
    .sign(secret());
}

/** Returns the username from a valid "Authorization: Bearer <jwt>" header, or a 401 response. */
export async function requireUser(request: Request): Promise<{ user: string } | { error: Response }> {
  const header = request.headers.get('authorization') ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return { error: json({ error: 'unauthorized' }, 401) };
  try {
    const { payload } = await jwtVerify(token, secret(), { issuer: ISSUER, algorithms: ['HS256'] });
    const name = String(payload.sub ?? '');
    // The account must still exist: removing someone from ADMIN_USERS locks them out at once.
    if (!users().some((u) => u.username === name)) return { error: json({ error: 'unauthorized' }, 401) };
    return { user: name };
  } catch {
    return { error: json({ error: 'unauthorized' }, 401) };
  }
}

// Best-effort brute-force brake: 8 failed logins per address per 15 minutes.
// (In-memory, so it resets when the server function restarts.)
const failures = new Map<string, { count: number; until: number }>();
const WINDOW = 15 * 60 * 1000;

export function isLockedOut(key: string) {
  const f = failures.get(key);
  return !!f && f.count >= 8 && f.until > Date.now();
}
export function recordFailure(key: string) {
  const f = failures.get(key);
  if (!f || f.until < Date.now()) failures.set(key, { count: 1, until: Date.now() + WINDOW });
  else f.count++;
}
export const clearFailures = (key: string) => failures.delete(key);

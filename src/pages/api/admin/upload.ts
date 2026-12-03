import type { APIRoute } from 'astro';
import { json } from '../../../lib/server/env';
import { requireUser } from '../../../lib/server/auth';
import { getStore } from '../../../lib/server/store';
import { UPLOAD_DIR } from '../../../lib/admin-schema';

export const prerender = false;

const TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
// The dashboard shrinks photos to ~300 KB before sending; this cap stops anything oversized reaching the site.
const MAX = 3 * 1024 * 1024;

// Checks the file's first bytes too, not only the type the browser claims.
function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return 'image/gif';
  if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp';
  return null;
}

// POST multipart/form-data with "file" → {url: "/uploads/2026/12/name-ab12.jpg"}
export const POST: APIRoute = async ({ request }) => {
  const auth = await requireUser(request);
  if ('error' in auth) return auth.error;
  const form = await request.formData().catch(() => null);
  const file = form?.get('file');
  if (!(file instanceof File)) return json({ error: 'bad_request' }, 400);
  if (file.size > MAX) return json({ error: 'too_large' }, 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = sniff(bytes);
  if (!type || !TYPES[type]) return json({ error: 'unsupported_type' }, 415);

  const base = file.name.replace(/\.[^.]+$/, '').normalize('NFKD').replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 40) || 'image';
  const now = new Date();
  const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  const name = `${base}-${Math.random().toString(36).slice(2, 6)}.${TYPES[type]}`;
  await getStore().write(`${UPLOAD_DIR}/${folder}/${name}`, bytes, `رفع صورة ${name} (${auth.user})`);
  return json({ url: `/uploads/${folder}/${name}` }, 201);
};

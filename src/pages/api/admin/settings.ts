import type { APIRoute } from 'astro';
import { json } from '../../../lib/server/env';
import { requireUser } from '../../../lib/server/auth';
import { getStore } from '../../../lib/server/store';
import { SETTINGS_FILE, SETTINGS_FIELDS } from '../../../lib/admin-schema';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const auth = await requireUser(request);
  if ('error' in auth) return auth.error;
  const raw = (await getStore().read(SETTINGS_FILE)) ?? '{}';
  return json({ values: JSON.parse(raw) });
};

export const PUT: APIRoute = async ({ request }) => {
  const auth = await requireUser(request);
  if ('error' in auth) return auth.error;
  const input = await request.json().catch(() => null);
  if (!input || typeof input !== 'object') return json({ error: 'bad_request' }, 400);
  const store = getStore();
  const current = JSON.parse((await store.read(SETTINGS_FILE)) ?? '{}');
  for (const f of SETTINGS_FIELDS) {
    const v = typeof input[f.name] === 'string' ? input[f.name].trim().slice(0, 1000) : '';
    if (f.required && !v) return json({ error: 'missing_fields', fields: [f.label] }, 422);
    if (f.url && v && !/^https:\/\/[^\s"'<>]+$/.test(v)) return json({ error: 'bad_link', fields: [f.label] }, 422);
    current[f.name] = v;
  }
  await store.write(SETTINGS_FILE, JSON.stringify(current, null, 2) + '\n', `تعديل معلومات التواصل (${auth.user})`);
  return json({ ok: true, storage: store.mode });
};

import type { APIRoute } from 'astro';
import { json } from '../../../../../lib/server/env';
import { requireUser } from '../../../../../lib/server/auth';
import { getStore } from '../../../../../lib/server/store';
import { getCollectionDef, ID_RE } from '../../../../../lib/admin-schema';
import { parseMarkdown, cleanData, toMarkdown } from '../../../../../lib/server/entries';

export const prerender = false;

// GET: list entries (id, title, date, draft). POST: create a new entry.
export const GET: APIRoute = async ({ request, params }) => {
  const auth = await requireUser(request);
  if ('error' in auth) return auth.error;
  const def = getCollectionDef(params.collection ?? '');
  if (!def) return json({ error: 'not_found' }, 404);
  const store = getStore();
  const files = (await store.listDir(def.dir)).filter((f) => f.endsWith('.md'));
  const items = await Promise.all(
    files.map(async (f) => {
      const data = parseMarkdown((await store.read(`${def.dir}/${f}`)) ?? '');
      const date = def.dateField ? data[def.dateField] : undefined;
      return {
        id: f.replace(/\.md$/, ''),
        title: String(data[def.titleField] ?? f),
        date: date instanceof Date ? date.toISOString() : date ?? null,
        draft: !!data.draft,
        sample: !!data.sample,
      };
    }),
  );
  items.sort((a, b) => String(b.date ?? b.id).localeCompare(String(a.date ?? a.id)));
  return json({ items, canCreate: def.canCreate });
};

export const POST: APIRoute = async ({ request, params }) => {
  const auth = await requireUser(request);
  if ('error' in auth) return auth.error;
  const def = getCollectionDef(params.collection ?? '');
  if (!def || !def.canCreate) return json({ error: 'not_found' }, 404);
  const input = await request.json().catch(() => null);
  if (!input || typeof input !== 'object') return json({ error: 'bad_request' }, 400);

  const { data, errors } = cleanData(def, input);
  if (errors.length) return json({ error: 'missing_fields', fields: errors }, 422);

  const store = getStore();
  const day = String(data[def.dateField ?? ''] ?? new Date().toISOString()).slice(0, 10);
  const base = /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : new Date().toISOString().slice(0, 10);
  const existing = new Set(await store.listDir(def.dir));
  let id = '';
  for (let i = 0; i < 50; i++) {
    const candidate = `${base}-${Math.random().toString(36).slice(2, 6)}`;
    if (ID_RE.test(candidate) && !existing.has(`${candidate}.md`)) { id = candidate; break; }
  }
  if (!id) return json({ error: 'conflict' }, 409);
  await store.write(`${def.dir}/${id}.md`, toMarkdown(data), `إضافة ${def.singular}: ${data[def.titleField]} (${auth.user})`);
  return json({ id, storage: store.mode }, 201);
};

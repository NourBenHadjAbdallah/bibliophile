import type { APIRoute } from 'astro';
import { json } from '../../../../../lib/server/env';
import { requireUser } from '../../../../../lib/server/auth';
import { getStore } from '../../../../../lib/server/store';
import { getCollectionDef, ID_RE } from '../../../../../lib/admin-schema';
import { parseMarkdown, cleanData, toMarkdown, toFormValues } from '../../../../../lib/server/entries';

export const prerender = false;

async function load(request: Request, params: Record<string, string | undefined>) {
  const auth = await requireUser(request);
  if ('error' in auth) return { error: auth.error };
  const def = getCollectionDef(params.collection ?? '');
  const id = params.id ?? '';
  if (!def || !ID_RE.test(id)) return { error: json({ error: 'not_found' }, 404) };
  const store = getStore();
  const file = `${def.dir}/${id}.md`;
  const raw = await store.read(file);
  if (raw === null) return { error: json({ error: 'not_found' }, 404) };
  return { auth, def, id, store, file, data: parseMarkdown(raw) };
}

export const GET: APIRoute = async ({ request, params }) => {
  const r = await load(request, params);
  if ('error' in r) return r.error;
  return json({ id: r.id, values: toFormValues(r.def, r.data), sample: !!r.data.sample });
};

export const PUT: APIRoute = async ({ request, params }) => {
  const r = await load(request, params);
  if ('error' in r) return r.error;
  const input = await request.json().catch(() => null);
  if (!input || typeof input !== 'object') return json({ error: 'bad_request' }, 400);
  const { data, errors } = cleanData(r.def, input, r.data);
  if (errors.length) return json({ error: 'missing_fields', fields: errors }, 422);
  await r.store.write(r.file, toMarkdown(data), `تعديل ${r.def.singular}: ${data[r.def.titleField]} (${r.auth.user})`);
  return json({ ok: true, storage: r.store.mode });
};

export const DELETE: APIRoute = async ({ request, params }) => {
  const r = await load(request, params);
  if ('error' in r) return r.error;
  if (!r.def.canCreate) return json({ error: 'forbidden' }, 403);
  await r.store.remove(r.file, `حذف ${r.def.singular}: ${r.data[r.def.titleField]} (${r.auth.user})`);
  return json({ ok: true });
};

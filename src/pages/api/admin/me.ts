import type { APIRoute } from 'astro';
import { json } from '../../../lib/server/env';
import { requireUser } from '../../../lib/server/auth';
import { getStore } from '../../../lib/server/store';

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const auth = await requireUser(request);
  if ('error' in auth) return auth.error;
  return json({ user: auth.user, storage: getStore().mode });
};

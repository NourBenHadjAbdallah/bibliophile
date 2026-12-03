import { defineMiddleware } from 'astro:middleware';
import { NO_STORE } from './lib/server/env';

// The dashboard and its API must never be cached by the browser or a proxy.
export const onRequest = defineMiddleware(async (ctx, next) => {
  const res = await next();
  const p = ctx.url.pathname;
  if (p.startsWith('/admin') || p.startsWith('/api/')) {
    for (const [k, v] of Object.entries(NO_STORE)) res.headers.set(k, v);
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
    res.headers.set('Referrer-Policy', 'no-referrer');
    res.headers.set('X-Frame-Options', 'DENY');
  }
  return res;
});

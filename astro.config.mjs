// @ts-check
import { defineConfig } from 'astro/config';
import netlify from '@astrojs/netlify';

// The public site is still fully static. Only the dashboard API (src/pages/api/*) runs on the
// server, as free Netlify Functions online and inside `npm run dev` on your computer.
// When the site gets its real address, put it in `site` so shared links are complete.

// The Netlify adapter is only needed to build for Netlify. In `npm run dev` it would try to emulate
// Netlify's edge functions (which this site does not use) and fail on some computers.
const isDev = process.argv.includes('dev');

export default defineConfig({
  site: 'https://example.org',
  trailingSlash: 'ignore',
  output: 'static',
  adapter: isDev ? undefined : netlify(),
  security: { checkOrigin: true },
  // Dev only: prepare the dashboard's Markdown library when the server starts. Otherwise the dev
  // server finds it on the first visit to /admin, rebuilds, and the already-open page loses its
  // script ("504 Outdated Optimize Dep"), so the login button stops working until a reload.
  vite: { optimizeDeps: { include: ['marked'] } },
});

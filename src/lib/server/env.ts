// Reads server-side settings. Locally they come from the .env file; online from the
// hosting provider's environment variables (Netlify → Site configuration → Environment variables).
export function env(name: string): string | undefined {
  const fromVite = (import.meta.env as Record<string, string | undefined>)[name];
  return fromVite ?? (typeof process !== 'undefined' ? process.env[name] : undefined);
}

/** Headers that stop browsers and proxies from keeping a copy of the response. */
export const NO_STORE = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, private, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
  'X-Content-Type-Options': 'nosniff',
};

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...NO_STORE },
  });

// The3DLab site on Cloudflare Workers.
// Static files (the built React app in ./dist) are served by Cloudflare directly; this script only runs for /api/*.
// /api/e records the four funnel steps as daily counts in D1: no cookies, no IP addresses, no personal data.

interface D1Result<T = unknown> { results: T[] }
interface D1Prepared { bind(...v: unknown[]): D1Prepared; run(): Promise<unknown>; all<T = unknown>(): Promise<D1Result<T>> }
interface D1Database { prepare(q: string): D1Prepared; exec(q: string): Promise<unknown> }
interface Env { ASSETS: { fetch(r: Request): Promise<Response> }; DB: D1Database; STATS_KEY?: string }

const STEPS = new Set(['visit', 'open', 'start', 'complete']);
let ready = false;
async function init(db: D1Database) {
  if (ready) return;
  await db.exec('CREATE TABLE IF NOT EXISTS events (day TEXT NOT NULL, step TEXT NOT NULL, detail TEXT NOT NULL, path TEXT NOT NULL, lang TEXT NOT NULL, device TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, step, detail, path, lang, device))');
  ready = true;
}
const clip = (v: unknown, n: number) => String(v ?? '').replace(/[^\w\-/.]/g, '').slice(0, n);
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/api/e' && req.method === 'POST') {
      try {
        const b = await req.json() as Record<string, unknown>;
        const step = String(b.s || '');
        if (!STEPS.has(step)) return new Response(null, { status: 204 });
        await init(env.DB);
        const day = new Date(Date.now() + 2 * 3600e3).toISOString().slice(0, 10); // Cairo date
        await env.DB.prepare('INSERT INTO events (day, step, detail, path, lang, device, n) VALUES (?, ?, ?, ?, ?, ?, 1) ON CONFLICT (day, step, detail, path, lang, device) DO UPDATE SET n = n + 1')
          .bind(day, step, clip(b.d, 60), clip(b.p, 60), clip(b.l, 4), clip(b.m, 10)).run();
      } catch { /* never fail the visitor's page because of analytics */ }
      return new Response(null, { status: 204 });
    }
    // Weekly funnel summary for the owner: /api/stats?key=<STATS_KEY> (set the key in Cloudflare → Worker → Settings → Variables)
    if (url.pathname === '/api/stats') {
      if (!env.STATS_KEY || url.searchParams.get('key') !== env.STATS_KEY) return json({ error: 'not found' }, 404);
      await init(env.DB);
      const days = Math.min(90, Number(url.searchParams.get('days')) || 14);
      const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
      const byStep = await env.DB.prepare('SELECT step, SUM(n) AS n FROM events WHERE day >= ? GROUP BY step').bind(since).all();
      const byDay = await env.DB.prepare('SELECT day, step, SUM(n) AS n FROM events WHERE day >= ? GROUP BY day, step ORDER BY day').bind(since).all();
      const opened = await env.DB.prepare("SELECT detail, SUM(n) AS n FROM events WHERE day >= ? AND step = 'open' GROUP BY detail ORDER BY n DESC").bind(since).all();
      return json({ since, steps: byStep.results, days: byDay.results, opened: opened.results });
    }
    if (url.pathname.startsWith('/api/')) return json({ error: 'not found' }, 404);
    return env.ASSETS.fetch(req);
  },
};

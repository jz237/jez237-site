// Global boards. Every failure is silent: the local top ten is always there.
import { initials, safe } from './store.mjs';
const HOST = 'https://game-scores.jez237.workers.dev/', NAME = 'jez237_initials';
export const gameFor = (courseId) => 'marble-diorama-' + courseId, JOURNEY = 'marble-diorama-journey-7b', CAMPAIGN = 'marble-diorama-classic-campaign-b'; // rows that were counted another way keep boards of their own: 'marble-diorama-journey' (six worlds), '-journey-7' and '-classic-campaign' (a saved second was paid for at every later course)
/** The ranking over all courses: meta/ranking.mjs. */
export const WORLD = 'marble-diorama-world';
export const utcDay = (d = new Date()) => d.toISOString().slice(0, 10).replaceAll('-', '');
/** The board of one day's dream: 'YYYY-MM-DD', or today when nothing is given. */
export const dreamGame = (day) => 'marble-diorama-dream-' + (day ? day.replaceAll('-', '') : utcDay());
export const savedInitials = () => initials(safe.get(NAME)), saveInitials = (s) => safe.set(NAME, initials(s));
const cache = new Map(), asked = new Map();
/** The status (0: nobody there) and what came with it. */
async function call(path, init = {}) { const c = new AbortController(), t = setTimeout(() => c.abort(), 7000); try { const r = await fetch(HOST + path, { ...init, signal: c.signal }); return { status: r.ok ? 200 : r.status || 0, data: r.ok ? await r.json() : null }; } catch { return { status: 0, data: null }; } finally { clearTimeout(t); } }
/** Runs that turned out to be unusable: their rows are ordinary ones for the rest of this visit. */
const spent = new Set(), track = (x) => (typeof x === 'string' && /^[A-Za-z0-9_-]{8,40}$/.test(x) && !spent.has(x) ? { run: x } : null);
export function spend(id) { spent.add(id); for (const { list } of cache.values()) for (const e of list) if (e.run === id) delete e.run; }
export const clean = (x) => { const a = Array.isArray(x) ? x : Array.isArray(x?.scores) ? x.scores : null; return a && a.map((e) => ({ initials: initials(e?.initials) || '···', score: Math.round(Number(e?.score)), level: e?.level, ts: e?.ts, ...track(e?.run) })).filter((e) => Number.isFinite(e.score)).sort((a, b) => b.score - a.score); };
/** Best known list, or null when the service cannot be reached. age: how old it may be, in seconds. Who asks while an answer is on its way shares it. */
export function load(game, fresh = false, age = 60) {
  const c = cache.get(game); if (c && !fresh && performance.now() - c.at < age * 1000) return Promise.resolve(c.list); if (!fresh && asked.has(game)) return asked.get(game);
  const p = (async () => { const list = clean((await call('scores/' + encodeURIComponent(game))).data), mine = asked.get(game) === p; if (mine) asked.delete(game); if (list && mine) cache.set(game, { list, at: performance.now() }); return list || cache.get(game)?.list || null; })(); asked.set(game, p); return p;
}
export const enabled = { post: true }; // tests and automation switch posting off entirely
/** run: the letters of the run, if there are any. A service that does not know them ignores them, or refuses the size: then the score goes alone. */
export async function submit(game, { initials: who, score, level, run }) {
  who = initials(who); if (!enabled.post || !who || !(score > 0)) return false; const send = (more) => call('scores/' + encodeURIComponent(game), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initials: who, score: Math.round(score), level, ...more }) });
  let r = await send(run ? { run } : null); if (run && (r.status === 413 || r.status === 400)) r = await send(); cache.delete(game); asked.delete(game); /* what was asked before it does not know of it */ return r.status === 200;
}
/** On the World ranking every player has one row of their own, and player is what opens it. Returns the status and the answer: { rank, total, score, level, ts }. */
export async function submitOwn(game, { initials: who, score, level, player }) {
  who = initials(who); if (!enabled.post || !who || !player || !(score > 0)) return { status: 0, data: null };
  const r = await call('scores/' + encodeURIComponent(game), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initials: who, score, level, player }) }); cache.delete(game); asked.delete(game); return r;
}
const runs = new Map();
/** The letters of the run behind a row, '' when it is no longer kept, null when the service cannot be reached. */
export async function fetchRun(game, id) { const k = game + '/' + id; if (runs.has(k)) return runs.get(k); const { status, data } = await call(`runs/${encodeURIComponent(game)}/${encodeURIComponent(id)}`), run = typeof data?.run === 'string' ? data.run : status === 404 || status === 200 ? '' : null; if (run) runs.set(k, run); return run; }
export const rankIn = (list, score) => (list ? list.filter((e) => e.score > score).length + 1 : 0);

// Global boards. Every failure is silent: the local top ten is always there.
import { initials, safe } from './store.mjs';
const BASE = 'https://game-scores.jez237.workers.dev/scores/', NAME = 'jez237_initials';
export const gameFor = (courseId) => 'marble-diorama-' + courseId, JOURNEY = 'marble-diorama-journey';
export const utcDay = (d = new Date()) => d.toISOString().slice(0, 10).replaceAll('-', '');
/** The board of one day's dream: 'YYYY-MM-DD', or today when nothing is given. */
export const dreamGame = (day) => 'marble-diorama-dream-' + (day ? day.replaceAll('-', '') : utcDay());
export const savedInitials = () => initials(safe.get(NAME)), saveInitials = (s) => safe.set(NAME, initials(s));
const cache = new Map();
async function call(game, init = {}) { const c = new AbortController(), t = setTimeout(() => c.abort(), 7000); try { const r = await fetch(BASE + encodeURIComponent(game), { ...init, signal: c.signal }); if (!r.ok) return null; return await r.json(); } catch { return null; } finally { clearTimeout(t); } }
export const clean = (x) => { const a = Array.isArray(x) ? x : Array.isArray(x?.scores) ? x.scores : null; return a && a.map((e) => ({ initials: initials(e?.initials) || '···', score: Math.round(Number(e?.score)), level: e?.level, ts: e?.ts })).filter((e) => Number.isFinite(e.score)).sort((a, b) => b.score - a.score); };
/** Best known list, or null when the service cannot be reached. */
export async function load(game, fresh = false) { const c = cache.get(game); if (c && !fresh && performance.now() - c.at < 60000) return c.list; const list = clean(await call(game)); if (list) cache.set(game, { list, at: performance.now() }); return list || c?.list || null; }
export const enabled = { post: true }; // tests and automation switch posting off entirely
export async function submit(game, { initials: who, score, level }) { who = initials(who); if (!enabled.post || !who || !(score > 0)) return false; const r = await call(game, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ initials: who, score: Math.round(score), level }) }); cache.delete(game); return r !== null; }
export const rankIn = (list, score) => (list ? list.filter((e) => e.score > score).length + 1 : 0);

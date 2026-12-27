// The player's cabinet: settings, best times, medals, crystals, unlocks. One versioned localStorage record that
// survives private mode (memory only), full disks and corrupted data, and that several open windows can share: each
// writes only what it knows better, so a forgotten window never takes a medal away.
import { MARBLES } from '../sim/sim.mjs'; import { KEEPSAKES, PER, anyWorld, betterDay, madeAll, madeIn, mergeDays, mergeOrders, tidyDays, tidyOrders } from './tasks.mjs';
export const KEY = 'mm-diorama-3', MORE = KEY + ':more', SHELVED = KEY + ':shelves', RULED = KEY + ':tours', VERSION = 3;
/** The seven worlds, and the six classics on the other shelf. Records are kept for all of them; only the worlds unlock anything. */
export const WORLDS = ['practice', 'beginner', 'intermediate', 'aerial', 'silly', 'ultimate', 'express'], CLASSICS = ['classic-practice', 'classic-beginner', 'classic-intermediate', 'classic-aerial', 'classic-silly', 'classic-ultimate'], ALL = [...WORLDS, ...CLASSICS];
export const SHELVES = { worlds: WORLDS, classics: CLASSICS }, shelfOf = (id) => (CLASSICS.includes(id) ? 'classics' : 'worlds');
/** The same courses seen in the looking glass keep records of their own, which unlock nothing. */
export const behind = (id) => id + '-mirror', RECORDS = [...ALL, ...ALL.map(behind)];
/** What the masterpiece asks: every order there was when it was made. Later worlds bring more, and nobody has to start again. */
export const MASTERWORK = 18;
export const MEDALS = ['', 'bronze', 'silver', 'gold'];
const SETTINGS = { master: 0.9, music: 0.7, sfx: 0.9, voice: 0.9, muted: false, quality: 'auto', blur: true, ghost: true /* earlier releases: see race */, race: 'auto', motion: 'auto', mouse: 'point', sense: 1, diagonal: false, tilt: false, haptics: true, gentle: false, untimed: false, glass: false };
const CHOICE = { quality: ['auto', '0', '1', '2', '3'], motion: ['auto', 'full', 'less'], mouse: ['point', 'ball'], race: ['auto', 'best', 'none'] }; // anything else falls back to the default
const RANGE = { master: [0, 1], music: [0, 1], sfx: [0, 1], voice: [0, 1], sense: [0.5, 2] };
/** A Journey or Campaign. rule 2: every saved second is paid for once. Before that a second was paid again at every course it was carried on to, so a best
 *  from then cannot be compared: it is dropped, and only the finishes go on counting. */
const RULE = 2, lap = (done = 0, best = 0) => ({ done, best, rule: RULE });
const fresh = () => ({ v: VERSION, settings: { ...SETTINGS }, worlds: {}, boards: {}, marble: 'glass', marble2: 'steel', seen: ['glass'], journey: { done: 0, best: 0 }, tours: { worlds: lap(), classics: lap() }, shelf: 'worlds', classic: CLASSICS[0], world: 'practice', dream: { word: '', difficulty: 2 }, auto: null, helped: 0, cleared: 0, orders: {}, days: {} });
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {}), num = (x, a = -Infinity, b = Infinity) => (Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : null);
const world = (w) => { w = obj(w); return { best: num(w.best, 0), medal: num(w.medal, 0, 3) | 0, crystals: num(w.crystals, 0, 7) | 0, plays: num(w.plays, 0) | 0, wins: num(w.wins, 0) | 0, score: num(w.score, 0) | 0, clean: !!w.clean }; };

/** The day ('YYYY-MM-DD') whose dream this word stands for, or null for any other word. */
export const dayOf = (word) => { const d = /^daily (\d{4}-\d\d-\d\d)$/.exec(word || '')?.[1]; return d && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d ? d : null; };

const tour = (x) => ({ done: num(obj(x).done, 0) | 0, best: num(obj(x).best, 0) | 0 }), ruled = (x) => lap(tour(x).done, obj(x).rule === RULE ? tour(x).best : 0), dreamy = (game) => game.startsWith('marble-diorama-dream-');
/** Every day brings a board of its own: only the latest sixty of those are kept, and they never push out a world's. */
const tidyBoards = (raw) => { const all = Object.entries(obj(raw)), out = {}; for (const [k, v] of [...all.filter(([k]) => !dreamy(k)).slice(-60), ...all.filter(([k]) => dreamy(k)).slice(-60)]) if (Array.isArray(v)) out[k] = v.filter((e) => e && Number.isFinite(e.score)).map((e) => ({ initials: initials(e.initials) || 'AAA', score: e.score | 0, level: num(e.level) ?? 1, ts: num(e.ts) || 0 })).slice(0, 10); return out; };

/** Turns anything that was stored into a valid record; unknown or broken parts fall back to defaults. */
export function sanitize(raw) {
  const d = fresh(), r = obj(raw); if (r.v !== VERSION) return d; const s = obj(r.settings);
  for (const k in SETTINGS) if (typeof s[k] === typeof SETTINGS[k] && (!CHOICE[k] || CHOICE[k].includes(s[k]))) d.settings[k] = RANGE[k] ? num(s[k], ...RANGE[k]) ?? SETTINGS[k] : s[k];
  for (const id of RECORDS) if (obj(r.worlds)[id]) d.worlds[id] = world(r.worlds[id]);
  d.boards = tidyBoards(r.boards); d.tours = { worlds: ruled(obj(r.tours).worlds), classics: ruled(obj(r.tours).classics) }; if (Object.hasOwn(SHELVES, String(r.shelf))) d.shelf = r.shelf; if (CLASSICS.includes(r.classic)) d.classic = r.classic;
  const ids = [...MARBLES, ...KEEPSAKES].map((m) => m.id); d.orders = tidyOrders(r.orders); d.days = tidyDays(r.days); for (const k of ['marble', 'marble2']) if (ids.includes(r[k])) d[k] = r[k]; if (Array.isArray(r.seen)) d.seen = [...new Set(['glass', ...r.seen.filter((x) => ids.includes(x))])];
  d.journey = tour(r.journey); if (WORLDS.includes(r.world)) d.world = r.world; d.helped = num(r.helped, 0) | 0; d.cleared = num(r.cleared, 0) || 0;
  const word = String(obj(r.dream).word || ''); d.dream = { word: dayOf(word) ? '' : [...word].slice(0, 40).join(''), difficulty: num(obj(r.dream).difficulty, 1, 5) || 2 }; const a = obj(r.auto); if (Number.isFinite(a.level)) d.auto = { level: num(a.level, 0, 3) | 0, scale: num(a.scale, 0.5, 1) || 1, key: String(a.key || '') }; return d;
}
export const initials = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3);

const safe = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { this.full = /quota/i.test(e?.name || ''); return false; } }, del(k) { try { localStorage.removeItem(k); } catch { /* private mode */ } } };
export { safe };
/** What the player is told when nothing can be written. */
export const UNKEPT = 'This browser is not keeping records. They last until you close the page.';

/** What the player has achieved, taken from two records of the same cabinet: always the better of each. After "Clear my
 *  records" the cleared record counts alone, or an older window would bring everything back. */
export function merge(a, b) {
  const part = (d) => ({ worlds: d.worlds, boards: d.boards, seen: d.seen, journey: d.journey, tours: d.tours, helped: d.helped, cleared: d.cleared, orders: d.orders, days: d.days }); if (a.cleared !== b.cleared) return part(a.cleared > b.cleared ? a : b);
  const worlds = {}, boards = {}; for (const id of RECORDS) if (a.worlds[id] || b.worlds[id]) { const x = world(a.worlds[id]), y = world(b.worlds[id]), top = (k) => Math.max(x[k], y[k]); worlds[id] = { best: x.best === null || y.best === null ? x.best ?? y.best : Math.min(x.best, y.best), medal: top('medal'), crystals: x.crystals | y.crystals, plays: top('plays'), wins: top('wins'), score: top('score'), clean: x.clean || y.clean }; }
  for (const k of new Set([...Object.keys(b.boards), ...Object.keys(a.boards)])) { const rows = new Map(); for (const e of [...(b.boards[k] || []), ...(a.boards[k] || [])]) rows.set(`${e.initials}|${e.score}|${e.ts}`, e); boards[k] = [...rows.values()].sort((x, y) => y.score - x.score || x.ts - y.ts).slice(0, 10); }
  const top = (x, y) => ({ done: Math.max(x.done, y.done), best: Math.max(x.best, y.best) }), both = (x, y) => lap(Math.max(x.done, y.done), Math.max(ruled(x).best, ruled(y).best));
  return { worlds, boards, seen: [...new Set([...b.seen, ...a.seen])], journey: top(a.journey, b.journey), tours: { worlds: both(a.tours.worlds, b.tours.worlds), classics: both(a.tours.classics, b.tours.classics) }, helped: Math.max(a.helped, b.helped), cleared: a.cleared, orders: mergeOrders(a.orders, b.orders), days: mergeDays(a.days, b.days) };
}
/** What earlier releases did not know. A window of one that is still open, or a copy still in a browser's cache, tidies these
 *  parts out of the record whenever it saves, so they are kept a second time. The first release (December 25, 2026) leaves
 *  MORE alone; the second one, which knew six worlds, writes its own MORE, so the two shelves need a place of their own. */
const FIRST = WORLDS.slice(0, 6), later = (d) => ({ v: VERSION, cleared: d.cleared, worlds: Object.fromEntries(Object.entries(d.worlds).filter(([id]) => !FIRST.includes(id))), seen: d.seen.filter((id) => KEEPSAKES.some((k) => k.id === id)), orders: d.orders, days: d.days });
const shelved = (d) => { const old = [...FIRST, ...FIRST.map(behind)]; return { v: VERSION, cleared: d.cleared, worlds: Object.fromEntries(Object.entries(d.worlds).filter(([id]) => !old.includes(id))), boards: Object.fromEntries(Object.entries(d.boards).filter(([k]) => !dreamy(k) && !old.includes(k.slice(15)))), tours: d.tours, orders: Object.fromEntries(Object.entries(d.orders).filter(([id]) => !FIRST.includes(id))), shelf: d.shelf, classic: d.classic }; };
/** The release of December 26, 2026 knows both shelves, but it writes the tours without their rule, and nothing of whom to race: a third place, which it leaves alone. */
const toured = (d) => ({ v: VERSION, cleared: d.cleared, tours: d.tours, settings: { race: d.settings.race } });
const TASTE = ['marble', 'marble2', 'world', 'shelf', 'classic', 'dream', 'auto'], same = (a, b) => JSON.stringify(a) === JSON.stringify(b); // choices, not achievements: the window that last changed one decides

export class Store {
  constructor() { this.data = this.read() || fresh(); this.strays(); this.mark(); this.unlocks(); }
  /** What is stored right now, tidied, or null when there is nothing or it cannot be read. */
  read() { try { const raw = JSON.parse(safe.get(KEY)), d = raw && sanitize(raw); return d && this.whole(d, raw); } catch { return null; /* corrupted: start again */ } }
  /** Puts back what an older window left out, unless the records were cleared since. */
  whole(d, raw = {}) { for (const k of [MORE, SHELVED, RULED]) try { const t = safe.get(k), m = t && sanitize(JSON.parse(t)); if (!m || m.cleared !== d.cleared) continue; Object.assign(d, merge(d, m)); if (k === SHELVED && raw.shelf === undefined) Object.assign(d, { shelf: m.shelf, classic: m.classic }); if (k === RULED && obj(raw.settings).race === undefined) d.settings.race = m.settings.race; } catch { /* nothing kept there */ } return d; }
  keep(d) { for (const [k, part] of [[MORE, later], [SHELVED, shelved], [RULED, toured]]) { const t = JSON.stringify(part(d)); if (t !== safe.get(k)) safe.set(k, t); } }
  /** "Clear my records" in a window of the six worlds does not know the ghosts of the other courses. */
  strays() { try { const m = JSON.parse(safe.get(SHELVED)); if (m && (m.cleared || 0) < this.data.cleared) { for (const id of RECORDS) if (!this.data.worlds[id]) safe.del(`${KEY}:ghost:${id}`); this.keep(this.data); } } catch { /* nothing kept there */ } }
  /** Remember how things stood at the last save, to know later what this window itself has changed. */
  mark() { this.text = JSON.stringify(this.data); this.base = JSON.parse(this.text); }
  save() { clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), 250); }
  /** Takes over what another window has achieved meanwhile. True if that changed anything here. */
  sync(disk = this.read()) { if (!disk) return false; const m = merge(this.data, disk), old = merge(this.data, this.data); if (same(m, old)) return false; Object.assign(this.data, m); this.lawful(); return true; }
  /** Nobody rolls a marble that is locked, as it is again once the records were cleared. The second player always has the steel one. */
  lawful() { const D = this.data; if (!this.unlocked(D.marble)) D.marble = 'glass'; if (D.marble2 !== 'steel' && !this.unlocked(D.marble2)) D.marble2 = 'steel'; }
  flush() {
    clearTimeout(this.timer); const disk = this.read(), D = this.data, B = this.base; let out = D;
    if (disk) { this.sync(disk); out = { ...D, settings: { ...D.settings } }; for (const k in SETTINGS) if (D.settings[k] === B.settings[k]) out.settings[k] = disk.settings[k]; for (const k of TASTE) if (same(D[k], B[k])) out[k] = disk[k]; if (same(out, disk)) return true; } else if (JSON.stringify(D) === this.text) return true; // nothing new to say
    this.keep(out); if (!this.put(JSON.stringify(out), () => this.keep(out))) { if (!this.unkept) { this.unkept = true; if (!this.told) { this.told = true; this.onfail?.(); } } return false; } this.unkept = false; this.mark(); return true;
  }
  /** Writes the record. Medals are worth more than ghosts: in a browser that has run out of room these make way for it one by one, first those from behind
   *  the looking glass. But only there: one that writes nothing at all, not even what it already has, loses none. again: what else may fit now. */
  put(text, again) {
    if (safe.set(KEY, text)) return true; if (!safe.full) return false;
    for (const id of [...RECORDS.slice(ALL.length), ...ALL]) { const k = `${KEY}:ghost:${id}`, g = safe.get(k); if (g === null) continue; if (!safe.set(k, g)) return false; safe.del(k); if (safe.set(KEY, text)) { again(); return true; } } return false;
  }
  get settings() { return this.data.settings; }
  set(k, v) { this.data.settings[k] = v; this.save(); }
  world(id) { return this.data.worlds[id] || world(); }
  /** Medal times have been eased since some records were set: a time that earns more today gets it. Never takes one away. */
  reseal(id, par) { for (const k of [id, behind(id)]) { const w = this.data.worlds[k], m = w && w.best !== null ? medalFor(par, w.best) : 0; if (m > (w?.medal || 0)) { w.medal = m; this.save(); } } }
  edit(id) { return (this.data.worlds[id] ||= world()); }
  crystal(id, k) { if (!RECORDS.includes(id)) return false; const w = this.edit(id), had = w.crystals & (1 << k); w.crystals |= 1 << k; this.save(); return !had; }
  get crystalTotal() { return WORLDS.reduce((s, id) => s + bits(this.world(id).crystals), 0); }
  get golds() { return WORLDS.filter((id) => this.world(id).medal === 3).length; }
  /** Record a finished run. Returns what changed. */
  finish(id, { time, score, medal, clean, carried = false, shown = false }) {
    if (!RECORDS.includes(id)) return { best: false, previous: null }; this.sync(); const w = this.edit(id); if (shown) { w.wins++; this.save(); return { best: false, previous: null }; } /* the toymaker had a hand in it: it got home, and that is all */ const previous = w.best, best = previous === null || time < previous - 1e-6; if (best) w.best = +time.toFixed(3);
    const medalUp = medal > w.medal; w.medal = Math.max(w.medal, medal); w.wins++; if (clean) w.clean = true; if (!carried) w.score = Math.max(w.score, score); this.save(); return { best, previous, medalUp };
  }
  /** Marble unlock rules. progress is shown to the player in plain words. */
  rule(id) {
    const c = this.crystalTotal, g = this.golds, any = g > 0;
    return { glass: { ok: true, text: 'Yours from the start' }, steel: { ok: this.world('practice').wins > 0, text: 'Finish First Light' }, wood: { ok: any, text: 'Win a gold medal in any world' }, rubber: { ok: c >= 6, text: `Find 6 crystals in the worlds (${Math.min(c, 6)} so far)` }, opal: { ok: this.data.journey.done > 0, text: 'Finish the Journey' }, galaxy: { ok: g >= 6 || c >= 18, text: `6 golds or 18 crystals in the worlds. You have ${g} and ${c}` }, snow: { ok: anyWorld(this.data.orders), text: 'Make all three orders of any world' }, gilt: { ok: madeAll(this.data.orders) >= MASTERWORK, text: `Make ${MASTERWORK} orders (${madeAll(this.data.orders)} so far)` } }[id] || { ok: true, text: '' };
  }
  unlocked(id) { return this.rule(id).ok; }
  /** The toymaker's orders of a world, one bit each. fresh: those this run has made for the first time; whole: the set is now complete. */
  make(id, mask) { this.sync(); const before = this.data.orders[id] || 0, now = before | (mask & 7); if (now !== before) { this.data.orders[id] = now; this.save(); } return { now, fresh: now & ~before, whole: madeIn(this.data.orders, id) === PER && before !== 7 }; }
  /** The Journey through a shelf: how often it was finished and its best score. The seven worlds and the six add up differently, so
   *  the best of the older Journey stays where it was, under journey, and only its finishes go on counting. */
  tour(shelf) { return this.data.tours[shelf]; }
  toured(shelf, score, home) { this.sync(); const t = this.tour(shelf), previous = t.best; t.best = Math.max(t.best, score | 0); if (home) { t.done++; if (shelf === 'worlds') this.data.journey.done++; } this.save(); return { previous, best: score > previous }; }
  /** A daily dream was finished. same: on its own day, which is what a streak is made of. */
  dreamt(day, e) { this.sync(); this.data.days[day] = betterDay(this.data.days[day], e); this.save(); }
  /** Marbles that have become available since the last call. */
  unlocks() { const fresh = [...MARBLES, ...KEEPSAKES].filter((m) => this.unlocked(m.id) && !this.data.seen.includes(m.id)).map((m) => m.id); if (fresh.length) { this.data.seen.push(...fresh); this.save(); } this.lawful(); return fresh; }
  /** Local top ten. Returns the 1-based place, or 0 if it did not make the list. */
  board(game) { return this.data.boards[game] || []; }
  enter(game, entry) { const b = (this.data.boards[game] ||= []); b.push(entry); b.sort((x, y) => y.score - x.score || x.ts - y.ts); b.length = Math.min(b.length, 10); this.save(); return b.indexOf(entry) + 1; }
  ghost(id) { try { const g = JSON.parse(safe.get(`${KEY}:ghost:${id}`)); return g && g.d && g.sig ? g : null; } catch { return null; } }
  saveGhost(id, g) { return safe.set(`${KEY}:ghost:${id}`, JSON.stringify(g)); }
  reset() { clearTimeout(this.timer); const s = this.data.settings, was = this.data.cleared; for (const id of RECORDS) safe.del(`${KEY}:ghost:${id}`); this.data = fresh(); this.data.settings = s; this.data.cleared = Math.max(Date.now(), was + 1); const ok = safe.set(KEY, JSON.stringify(this.data)); this.keep(this.data); this.mark(); return ok; }
}
export const bits = (n) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
/** Judged as the time is shown, whole hundredths cut off: a clock that says 40.00 has made a gold of 40. */
export const medalFor = (par, t) => (!par ? 0 : (t = Math.floor(t * 100 + 1e-4) / 100) <= par.gold ? 3 : t <= par.silver ? 2 : t <= par.bronze ? 1 : 0);
export function clock(t, tenths = 2) { if (t === null || t === undefined || !Number.isFinite(t)) return '–'; const m = Math.floor(t / 60), s = t - m * 60, p = 10 ** tenths, q = Math.floor(s * p + 1e-6) / p; return m ? `${m}:${q.toFixed(tenths).padStart(tenths ? 3 + tenths : 2, '0')}` : q.toFixed(tenths); }

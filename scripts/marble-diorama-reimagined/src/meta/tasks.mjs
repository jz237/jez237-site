// Reasons to come back: the toymaker's orders (three for each world), the two keepsake marbles they
// earn, and the diary of daily dreams. No drawing and no storage here: what is kept lives in store.mjs, the panels in
// ui/tasks.mjs. Every order was driven to the end by a scripted marble: see tests/tasks.test.mjs before changing one.
import { MARBLES } from '../sim/sim.mjs';

/** Marbles that are earned, not found. The simulation does not know these names, so it rolls them exactly like the
 *  cat's-eye. That is on purpose: they are for looking at. */
export const KEEPSAKES = [
  { id: 'snow', name: 'Snow globe', note: 'A cottage, two fir trees and a snowfall that never settles for long. Rolls exactly like the cat’s-eye.' },
  { id: 'gilt', name: 'The masterpiece', note: 'Night-blue enamel laid between gold wires, a star at each pole. Rolls exactly like the cat’s-eye.' },
];
/** The marble a keepsake is, as far as weight and grip go. */
export const rollsAs = (id) => (KEEPSAKES.some((k) => k.id === id) ? 'glass' : id);
export const marbleName = (id) => [...MARBLES, ...KEEPSAKES].find((m) => m.id === id)?.name || id;

// ---------- the orders ----------
const inside = (b, p) => p[0] > b[0] && p[0] < b[3] && p[1] > b[1] && p[1] < b[4] && p[2] > b[2] && p[2] < b[5];
const all = (w, n) => `${Math.min(w, n)} of ${n}`;
/** How many loose things of one kind are no longer where they stood. */
export function upset(S, look, far = 0.5) {
  let n = 0; for (const o of S.props) { if (o.p.look !== look) continue; const p = o.body.translation(), q = o.body.rotation(), a = o.p.pos, up = 1 - 2 * (q.x * q.x + q.z * q.z); if (up < 0.75 || Math.abs(p.x - a[0]) + Math.abs(p.y - a[1]) + Math.abs(p.z - a[2]) > far) n++; } return n;
}
/** Has the marble been on any vehicle of the night mail? (The wagons in the shunting yard are no train.) */
const boarded = (w) => [...w.rode].some((id) => /^(loco|flat|van)/.test(id));
/* ok(w, S): has it been done, asked when the marble gets home. lost: it can no longer be done in this run. now: how it
   stands, in a few words. fair: only counts with the clock running and without soft landings; the others do not mind.
   w is the Watcher below, S the simulation. Places are boxes [x0, y0, z0, x1, y1, z1] a marble has rolled through. */
export const ORDERS = {
  practice: [
    { text: 'Send twenty dominoes down.', ok: (w, S) => upset(S, 'domino') >= 20, now: (w, S) => all(upset(S, 'domino'), 20) + ' down' },
    { text: 'Cross the gap on the two pencils. Leave the wagon alone.', place: { pencils: [38.2, 16.3, 38.3, 41, 17.6, 40.2] }, ok: (w) => w.been.pencils && !w.rode.has('wagon'), lost: (w) => w.rode.has('wagon'), now: (w) => (w.been.pencils ? 'Crossed' : '') },
    { text: 'Down the steel ruler, and home in 36 seconds.', fair: true, home: 36, place: { ruler: [18.3, 21.6, 18.5, 20.6, 24.6, 22] }, ok: (w) => w.been.ruler, now: (w) => (w.been.ruler ? 'Ruler taken' : '') },
  ],
  beginner: [
    { text: 'Get home without once using turbo.', ok: (w) => !w.turbo, lost: (w) => w.turbo, now: () => 'No turbo so far' },
    { text: 'Fetch the crystal from the very tip of the minute hand.', ok: (w, S) => !!S.taken[2], now: (w, S) => (S.taken[2] ? 'Fetched' : '') },
    { text: 'Over the two pistons and down the chute, without a fall.', place: { chute: [26, 18, 37, 32, 21.6, 40] }, ok: (w, S, m) => w.been.chute && !m.falls, lost: (w, S, m) => m.falls > 0, now: (w) => (w.been.chute ? 'Chute taken' : 'No falls so far') },
  ],
  intermediate: [
    { text: 'Go through the china shop without moving a cup.', ok: (w, S) => !upset(S, 'cup', 0.3), lost: (w, S) => upset(S, 'cup', 0.3) > 0, now: () => 'All ten in place' },
    { text: 'Fetch the crystal from the lantern pier, without a fall.', ok: (w, S, m) => S.taken[1] && !m.falls, lost: (w, S, m) => m.falls > 0, now: (w, S) => (S.taken[1] ? 'Fetched' : 'No falls so far') },
    { text: 'By way of the plates on the tall vases, and home in 44 seconds.', fair: true, home: 44, place: { plates: [28.2, 14.6, 33.2, 31.8, 16.2, 36.8] }, ok: (w) => w.been.plates, now: (w) => (w.been.plates ? 'Plates crossed' : '') },
  ],
  aerial: [
    { text: 'Catch all three paper frogs in the garden.', ok: (w) => w.n.squash >= 3, now: (w) => all(w.n.squash, 3) + ' caught' },
    { text: 'No falls, and no crane may so much as brush you.', ok: (w, S, m) => !m.falls && !w.n.gust, lost: (w, S, m) => m.falls > 0 || w.n.gust > 0, now: () => 'So far, so good' },
    { text: 'Over all four postage stamps, and home in 42 seconds.', fair: true, home: 42, ok: (w) => ['stamp1', 'stamp2', 'stamp3', 'stamp4'].every((s) => w.rode.has(s)), now: (w) => all(['stamp1', 'stamp2', 'stamp3', 'stamp4'].filter((s) => w.rode.has(s)).length, 4) + ' stamps' },
  ],
  silly: [
    { text: 'Squash six gummy bears in one run.', ok: (w) => w.n.squash >= 6, now: (w) => all(w.n.squash, 6) + ' squashed' },
    { text: 'Deliver the ball bearing in 57 seconds.', fair: true, home: 57, ok: (w) => w.marble === 'steel', lost: (w) => w.marble !== 'steel', now: () => '' },
    { text: 'All three crystals in one run, without a fall.', ok: (w, S, m) => S.crystalCount === 3 && !m.falls, lost: (w, S, m) => m.falls > 0, now: (w, S) => all(S.crystalCount, 3) + ' crystals' },
  ],
  ultimate: [
    { text: 'Catch both sprites on Saturn’s ring.', ok: (w) => w.n.squash >= 2, now: (w) => all(w.n.squash, 2) + ' caught' },
    { text: 'Leave the crumbling glass alone: the long way round, without a fall.', ok: (w, S, m) => !m.falls && !w.n.crack, lost: (w, S, m) => m.falls > 0 || w.n.crack > 0, now: () => 'So far, so good' },
    { text: 'Home inside a minute, without a fall.', fair: true, home: 60, ok: (w, S, m) => !m.falls, lost: (w, S, m) => m.falls > 0, now: () => 'No falls so far' },
  ],
  express: [
    { text: 'Catch all four robins in one run.', ok: (w) => w.n.squash >= 4, now: (w) => all(w.n.squash, 4) + ' caught' },
    { text: 'Take the footway beside the viaduct, and never set foot on a train.', place: { footway: [20.6, 20, 80.8, 24.6, 21.4, 84] }, ok: (w) => w.been.footway && !boarded(w), lost: boarded, now: (w) => (w.been.footway ? 'Footway taken' : 'No train so far') },
    { text: 'Over the signal gantry, and home in 46 seconds.', fair: true, home: 46, place: { gantry: [46, 31, 14, 49.8, 32.6, 19] }, ok: (w) => w.been.gantry, now: (w) => (w.been.gantry ? 'Gantry crossed' : '') },
  ],
};
export const PER = 3, TOTAL = Object.keys(ORDERS).length * PER;
const bits = (n) => (n & 1) + ((n >> 1) & 1) + ((n >> 2) & 1);
/** How many are made: of one world, or of all of them. orders = {worldId: bit mask}. */
export const madeIn = (orders, id) => bits(orders?.[id] || 0), madeAll = (orders) => Object.keys(ORDERS).reduce((s, id) => s + madeIn(orders, id), 0);
export const anyWorld = (orders) => Object.keys(ORDERS).some((id) => madeIn(orders, id) === PER);

/** Follows one run of one marble and says, once it is home, which orders were made. Costs nothing between events but a
 *  look at the floor ten times a second and more. */
export class Watcher {
  constructor(id, sim, { marble = 'glass', fair = true } = {}) { this.id = id; this.sim = sim; this.list = ORDERS[id] || []; this.marble = marble; this.fair = fair; this.turbo = false; this.rode = new Set(); this.been = {}; this.n = { squash: 0, gust: 0, crack: 0 }; this.on = -1; this.tick = 0; this.mask = 0; this.places = this.list.flatMap((o) => Object.entries(o.place || {})); }
  /** After every step of the race. */
  step() {
    const m = this.sim.marbles[0]; if (m.input.turbo && (m.input.x || m.input.z)) this.turbo = true; if (!m.grounded) return;
    const on = m.ground?.mover ?? -1; if (on !== this.on) { this.on = on; const id = on >= 0 && this.sim.movers[on]?.m.id; if (id) this.rode.add(id); }
    if (++this.tick % 6 === 0) for (const p of this.places) if (!this.been[p[0]] && inside(p[1], m.p)) this.been[p[0]] = true;
  }
  /** Something happened in the simulation. The goal settles it. */
  note(e) { if (e.type in this.n) this.n[e.type]++; else if (e.type === 'goal' && !e.i) this.mask = this.judge(); }
  counts(o) { return !o.fair || this.fair; }
  late(o) { return !!o.home && this.sim.t > o.home; }
  judge() { const m = this.sim.marbles[0]; return this.list.reduce((s, o, k) => (this.counts(o) && !(o.home && !(m.finishT <= o.home)) && o.ok(this, this.sim, m) ? s | (1 << k) : s), 0); }
  /** How order k stands in this run, in words, for the pause. */
  status(k) { const o = this.list[k], S = this.sim, m = S.marbles[0]; if (!this.counts(o)) return 'Needs the clock and ordinary landings'; if (o.lost?.(this, S, m) || this.late(o)) return 'Not in this run'; const t = o.now(this, S, m), s = o.home ? `${Math.max(0, o.home - Math.max(0, S.t)).toFixed(0)} s left for it` : ''; return [t, s].filter(Boolean).join(', '); }
}

// ---------- the diary of daily dreams ----------
/* Days are UTC days, 'YYYY-MM-DD', like the dream itself: the same day for everyone. */
const MS = 864e5, stamp = (d) => Date.parse(d), text = (t) => new Date(t).toISOString().slice(0, 10);
export const FIRST_DAY = '2026-12-01'; // as far back as the calendar goes
export const isDay = (d) => /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(stamp(d)) && text(stamp(d)) === d;
export const dayPlus = (d, n) => text(stamp(d) + n * MS);
/** Runs of days on which the dream was finished on its own day. now: the run that is still alive (today may still be to
 *  come); best: the longest ever. days = {day: {time, score, same}}. */
export function streak(days, today) {
  const kept = Object.keys(days).filter((d) => days[d].same && d <= today).sort(); let best = 0, run = 0, last = ''; for (const d of kept) { run = last && dayPlus(last, 1) === d ? run + 1 : 1; best = Math.max(best, run); last = d; }
  return { now: last && (last === today || dayPlus(last, 1) === today) ? run : 0, best, today: !!days[today]?.same };
}
/** The month a day lies in, moved by some months, never beyond the first one or the current one. Months are 'YYYY-MM'. */
export function monthBy(month, by, today) { const [y, m] = month.split('-').map(Number), n = text(Date.UTC(y, m - 1 + by, 1)).slice(0, 7), lo = FIRST_DAY.slice(0, 7), hi = today.slice(0, 7); return n < lo ? lo : n > hi ? hi : n; }
/** The days of a month, Monday first: blanks before the first, then [day, number]. */
export function monthDays(month) { const [y, m] = month.split('-').map(Number), first = Date.UTC(y, m - 1, 1), count = new Date(Date.UTC(y, m, 0)).getUTCDate(); return { lead: (new Date(first).getUTCDay() + 6) % 7, days: Array.from({ length: count }, (_, k) => text(first + k * MS)) }; }
/** May this day's dream be played? */
export const openDay = (d, today) => isDay(d) && d >= FIRST_DAY && d <= today;

// ---------- keeping them: used by store.mjs ----------
const num = (x, a, b) => (Number.isFinite(x) ? Math.min(b, Math.max(a, x)) : null), obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
export const tidyOrders = (raw) => { const r = obj(raw), out = {}; for (const id in ORDERS) { const v = num(r[id], 0, 7) | 0; if (v) out[id] = v; } return out; };
export const tidyDays = (raw) => { const r = obj(raw), out = {}; for (const d of Object.keys(r).filter(isDay).sort().slice(-800)) { const e = obj(r[d]), time = num(e.time, 0, 1e5); if (time !== null) out[d] = { time, score: num(e.score, 0, 1e9) | 0, same: e.same === true }; } return out; };
export const mergeOrders = (a = {}, b = {}) => { const out = {}; for (const id in ORDERS) { const v = (a[id] | 0) | (b[id] | 0); if (v) out[id] = v; } return out; };
export const betterDay = (x, y) => (!x || !y ? { ...(x || y) } : { time: Math.min(x.time, y.time), score: Math.max(x.score, y.score), same: x.same || y.same });
export const mergeDays = (a = {}, b = {}) => { const out = {}; for (const d of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) out[d] = betterDay(a[d], b[d]); return out; };

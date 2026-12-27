import {TANK} from './Case';

/**
 * Where the furniture may stand, and what goes along with it. Nothing here knows
 * how the case is set up just now: it answers for any arrangement, for the page
 * that is built from one as well as for the hand that is trying out another.
 */
export type Piece = 'ledge' | 'hide' | 'log' | 'water' | 'greens';
export type Spot = {x: number; z: number};
export type Arrangement = Record<Piece, Spot>;
export const PIECES: readonly Piece[] = ['ledge', 'log', 'hide', 'greens', 'water'];

/** How the case was first set up. */
export const AT_FIRST: Arrangement = {ledge: {x: -.76, z: -.30}, hide: {x: .595, z: -.15}, log: {x: -.36, z: -.47}, water: {x: .97, z: .26}, greens: {x: -.97, z: .25}};
export const copyOf = (a: Arrangement) => Object.fromEntries(PIECES.map(p => [p, {...a[p]}])) as Arrangement;
export const same = (a: Arrangement, b: Arrangement) => PIECES.every(p => a[p].x === b[p].x && a[p].z === b[p].z);

const SIDE = TANK.w / 2, BACK = -TANK.d / 2, FRONT = TANK.d / 2;

// ---------------------------------------------------------------------------
// What stands about the pieces: plants, small stones and the rock in the wall.

/** Something that stands at a place of its own: `r` is what it takes up on the sand, `h` its height. */
interface Extra extends Spot {r: number; h: number; stone?: boolean}
/** How far a point lies from the line between two others. */
function fromLine(x: number, z: number, ax: number, az: number, bx: number, bz: number) {
  const t = Math.min(1, Math.max(0, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2)));
  return Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t);
}
const fromBox = (x: number, z: number, at: Spot, x0: number, x1: number, z0: number, z1: number) => Math.hypot(Math.max(at.x + x0 - x, 0, x - at.x - x1), Math.max(at.z + z0 - z, 0, z - at.z - z1));

/** How far from the nearest piece something `h` high stands (m); 0 beneath or inside one. */
export function clearance(a: Arrangement, x: number, z: number, h: number) {
  const {ledge, hide, log, water, greens} = a;
  return Math.min(
    fromBox(x, z, ledge, -.245, .245, -.180, .200), fromBox(x, z, ledge, -.27, -.11, .05, .24),
    fromLine(x, z, ledge.x + .06, ledge.z + .055, ledge.x + .535, ledge.z + .23) - .125,
    fromBox(x, z, hide, -.205, .205, -.175, .085), fromBox(x, z, hide, .11, .25, -.02, .13),
    // Only the lower end of the driftwood is near the sand; higher up something low has room under it.
    fromLine(x, z, log.x + .42, log.z + .17, log.x + (h > .10 ? .14 : .22), log.z + (h > .10 ? .05 : .11)) - .055,
    Math.hypot(x - water.x, (z - water.z) / .8) - .09, Math.hypot(x - greens.x, (z - greens.z) / .9) - .07);
}

/** The point the rock in the back wall hangs from: it stays where it is unless the driftwood leans there, then it is on its right if there is room for it, or else on its left. */
export const outcropAt = ({log: {x}}: Arrangement) => x <= AT_FIRST.log.x || x > AT_FIRST.log.x + 1.05 ? AT_FIRST.log.x : x <= .12 ? x : x - 1.05;

/** Plants and small stones, in the order in which they are made; null: there is no room for that one, and it is left out. */
export function extras(a: Arrangement): {plants: (Spot | null)[]; stones: (Spot | null)[]} {
  const {ledge, hide, log} = a, rock = outcropAt(a), was = AT_FIRST;
  const plants: Extra[] = [
    // By the warm ledge and the dish, against the left pane.
    {x: -SIDE+.075, z: BACK+.080, r: .045, h: .11}, {x: -SIDE+.055, z: was.ledge.z+.365, r: .03, h: .12}, {x: -SIDE+.070, z: was.greens.z+.165, r: .03, h: .06},
    // Beneath the raised end of the log, behind the climbing stone.
    {x: log.x-.085, z: log.z+.075, r: .03, h: .16}, {x: ledge.x+.215, z: BACK+.085, r: .03, h: .13}, {x: log.x+.030, z: log.z-.080, r: .04, h: .09},
    // Along the back wall, among the foot of the outcrop.
    {x: rock+.480, z: BACK+.098, r: .03, h: .12}, {x: rock+.815, z: BACK+.088, r: .045, h: .10}, {x: hide.x+.035, z: BACK+.050, r: .03, h: .16},
    {x: rock+.605, z: BACK+.125, r: .025, h: .15},
    // The cool corner and the water, against the right pane.
    {x: SIDE-.140, z: BACK+.158, r: .035, h: .30}, {x: SIDE-.060, z: BACK+.200, r: .03, h: .24}, {x: SIDE-.215, z: BACK+.065, r: .027, h: .20},
    {x: SIDE-.050, z: was.hide.z+.085, r: .03, h: .12}, {x: SIDE-.080, z: was.water.z-.155, r: .04, h: .10}, {x: SIDE-.055, z: was.water.z+.120, r: .03, h: .05},
    {x: SIDE-.060, z: FRONT-.115, r: .03, h: .06}];
  // In the corners and along the panes, clear of the full walking stance.
  const stones: Extra[] = [
    {x: -SIDE+.091, z: FRONT-.049, r: .05, h: .03}, {x: SIDE-.080, z: FRONT-.036, r: .04, h: .03}, {x: SIDE-.085, z: BACK+.075, r: .06, h: .04},
    {x: SIDE-.054, z: was.hide.z-.02, r: .05, h: .03}, {x: rock+.60, z: BACK+.048, r: .06, h: .03}];
  if (same(a, was)) return {plants, stones};
  const put: Extra[] = [];
  /** Where it would stand, or the nearest free place along the same pane or wall. */
  const settle = (e: Extra): Spot | null => {
    const upright = Math.abs(e.x) > SIDE - .10;
    for (let k = 0; k < 19; k++) {
      const by = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .03, x = e.x + (upright ? 0 : by), z = e.z + (upright ? by : 0);
      if (Math.abs(x) > SIDE - .05 || Math.abs(z) > -BACK - .035 || clearance(a, x, z, e.h) < e.r) continue;
      if (k && put.some(p => Math.hypot(p.x - x, p.z - z) < p.r + e.r + .015)) continue;
      put.push({...e, x, z}); return {x, z};
    }
    return null;
  };
  // (Stones first: they lie where they lay, and a plant grows beside them.)
  const laid = stones.map(settle);
  return {plants: plants.map(settle), stones: laid};
}

// ---------------------------------------------------------------------------
// The rule.

/** Pieces move in steps of this (m): five cells of the map that carries the feet
 * and two of the one its ways are found on, so that a stone is the same to climb
 * wherever it stands. */
export const STEP = .02;
/** How far each piece may go by itself: between the panes, off the glass, and never into the open front third. */
export const RANGE: Record<Piece, {x0: number; x1: number; z0: number; z1: number}> = {
  ledge: {x0: -.86, x1: .34, z0: -.36, z1: -.30}, hide: {x0: -.625, x1: .615, z0: -.33, z1: -.15}, log: {x0: -.86, x1: .54, z0: -.47, z1: -.47},
  // (Each at one end, open to the middle: see `refused`.)
  greens: {x0: -.97, x1: .97, z0: .19, z1: .39}, water: {x0: -.97, x1: .97, z0: .18, z1: .38}};
const EPS = 1e-6;
/** The dishes stand along the end panes: farther in, there is a strip behind them that the dragon gets into and cannot turn round in. */
const DISH = .93;
/** The place on the grid of steps nearest to this one, within the range of the piece. */
export function onGrid(piece: Piece, x: number, z: number): Spot {
  const was = AT_FIRST[piece], r = RANGE[piece];
  const snap = (v: number, o: number, a: number, b: number) => {
    const k = Math.min(Math.floor((b - o) / STEP + EPS), Math.max(Math.ceil((a - o) / STEP - EPS), Math.round((v - o) / STEP)));
    // (To the last digit the first place, if it is that.)
    return k ? Math.round((o + k * STEP) * 1000) / 1000 : o;
  };
  return {x: snap(x, was.x, r.x0, r.x1), z: snap(z, was.z, r.z0, r.z1)};
}

/** Why two pieces cannot stand so, or null. Not every pair knows of each other. */
function clash(p: Piece, q: Piece, a: Arrangement): string | null {
  const {ledge, hide, log, water, greens} = a, pair = (m: Piece, n: Piece) => p === m && q === n || p === n && q === m;
  // At the foot of the incline it turns to climb, and past the hide it still has to get by.
  if (pair('ledge', 'hide')) {const by = hide.x - ledge.x; return by > -.56 + EPS && by < 1.08 - EPS ? 'hide and ledge' : null;}
  // The driftwood may lean behind the incline or the hide, not on them.
  if (pair('ledge', 'log')) {const by = log.x - ledge.x; return by > -.72 + EPS && by < .28 + 2 * (AT_FIRST.ledge.z - ledge.z) - EPS ? 'driftwood and ledge' : null;}
  if (pair('hide', 'log')) {const by = log.x - hide.x; return by > -.68 + EPS && by < .08 + .6 * (AT_FIRST.hide.z - hide.z) - EPS ? 'driftwood and hide' : null;}
  if (pair('greens', 'water')) return water.x * greens.x > 0 ? 'a dish at each end' : null;
  const d = p === 'greens' || p === 'water' ? a[p] : q === 'greens' || q === 'water' ? a[q] : null; if (!d) return null;
  // It backs out of the hide, tail first, and lines up on open sand to go in or up.
  if (p === 'hide' || q === 'hide') return Math.abs(d.x - hide.x) < .355 - EPS ? 'a dish before the hide' : null;
  if (p === 'ledge' || q === 'ledge') return Math.hypot(d.x - ledge.x - .62, d.z - ledge.z - .34) < .20 ? 'a dish at the foot of the incline' : null;
  return null;
}
/** Why a piece cannot stand there at all, or null. */
function strays(p: Piece, {x, z}: Spot): string | null {
  const r = RANGE[p], g = onGrid(p, x, z);
  if (!(x > r.x0 - EPS && x < r.x1 + EPS && z > r.z0 - EPS && z < r.z1 + EPS) || Math.hypot(g.x - x, g.z - z) > EPS) return `${p} out of range`;
  return (p === 'water' || p === 'greens') && Math.abs(x) < DISH - EPS ? 'a dish at each end' : null;
}

/**
 * Why the furniture cannot stand so, or null if it can: how near two pieces may
 * come so that the whole animal walks between them, or nothing does. The numbers
 * were found by letting the dragon live in hundreds of arrangements (see README).
 */
export function refused(a: Arrangement): string | null {
  for (const p of PIECES) {const why = strays(p, a[p]); if (why) return why;}
  for (let i = 0; i < PIECES.length; i++) for (let j = 0; j < i; j++) {const why = clash(PIECES[i], PIECES[j], a); if (why) return why;}
  return null;
}
/** What was kept, or came with the address, is an arrangement the dragon can live in. */
export const fits = (a: any): a is Arrangement => !!a && PIECES.every(p => Number.isFinite(a[p]?.x) && Number.isFinite(a[p]?.z)) && !refused(a);

/** All places of a piece, for good. */
const places = {} as Record<Piece, Spot[]>;
function spotsOf(p: Piece) {
  if (places[p]) return places[p];
  const r = RANGE[p], all = new Map<string, Spot>();
  for (let x = r.x0; x < r.x1 + STEP; x += STEP) for (let z = r.z0; z < r.z1 + STEP; z += STEP) {const s = onGrid(p, x, z); if (!strays(p, s)) all.set(`${s.x} ${s.z}`, s);}
  return places[p] = [...all.values()];
}

/**
 * The arrangement in which `piece` stands as near as it can to where the visitor
 * wants it, and the others have only moved over as far as they must from where
 * they stood in `from`. `way`: only places that lie in this direction from there.
 */
export function roomFor(from: Arrangement, piece: Piece, x: number, z: number, way?: Spot): Arrangement | null {
  const was = from[piece], far = (s: Spot) => way ? Math.hypot(s.x - was.x, (s.z - was.z)) + 4 * Math.abs((s.x - was.x) * way.z - (s.z - was.z) * way.x) : Math.hypot(s.x - x, s.z - z);
  const wanted = spotsOf(piece).filter(s => !way || (s.x - was.x) * way.x + (s.z - was.z) * way.z > EPS).map(s => ({s, d: far(s)})).sort((p, q) => p.d - q.d);
  const a = copyOf(from), set: Piece[] = [piece];
  // (They only move along the case, not to and fro.)
  const choices = Object.fromEntries(PIECES.map(p => [p, spotsOf(p).filter(s => Math.abs(s.z - from[p].z) < EPS).sort((s, t) => Math.abs(s.x - from[p].x) - Math.abs(t.x - from[p].x))])) as Record<Piece, Spot[]>;
  /** Finds places for these pieces beside those that are set, and then for whatever comes `after`. */
  const settle = (left: Piece[], after: () => boolean = () => true): boolean => {
    const [p, ...rest] = left; if (!p) return after();
    if (p === piece) return settle(rest, after);
    for (const s of choices[p]) {
      a[p] = s; if (set.some(q => clash(p, q, a))) continue;
      set.push(p); const done = settle(rest, after); set.splice(set.lastIndexOf(p), 1); if (done) return true;
    }
    return false;
  };
  // The dishes and the driftwood do not know of each other: either finds its place by itself.
  const all = () => settle(['ledge', 'hide'], () => settle(['log']) && settle(['greens', 'water']));
  for (const {s} of wanted) {a[piece] = s; set.length = 1; if (all()) return copyOf(a);}
  return null;
}

/** An arrangement in words, as it stands in an address: `ledge:0.3:-0.3,hide:-0.605`; what is not named stands as at first. */
export const written = (a: Arrangement) => PIECES.filter(p => a[p].x !== AT_FIRST[p].x || a[p].z !== AT_FIRST[p].z).map(p => `${p}:${a[p].x}:${a[p].z}`).join(',');
export function parsed(text: string): Arrangement {
  const a = copyOf(AT_FIRST);
  for (const [p, x, z] of text.split(',').map(t => t.split(':')) as [keyof Arrangement, string, string][]) if (a[p]) a[p] = {x: Number(x), z: z === undefined ? a[p].z : Number(z)};
  return a;
}

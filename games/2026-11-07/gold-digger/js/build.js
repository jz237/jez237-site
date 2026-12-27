// The Cave Builder, the part without a screen: what a drawn cave is, how it becomes a level, how it is checked and how
// it travels as a line of text. No DOM here, so Node can test it (scripts/gold-digger/build_check.mjs).
//   plan: { name, b: biome 0-4, f: 1 = furnish it, w, h, s: [x, y] start lift, e: [x, y] exit lift, par: seconds (0 = not
//           beaten by its builder yet), c: Uint8Array(w * h) of symbols }        x runs right, y runs UP, like the game
// A lift stands on the two cells x - 1 and x; the way in comes down its shaft from above, the way out goes on down.
import { T, SOLID, BIOMES } from './config.js?v=27';
import { makeMap, generate, hash } from './levelgen.js?v=27';
import { buildNav, search, nodeAt, validateLevel } from './nav.js?v=27';
import { fallHurt } from './physics.js?v=27';
import { rampAt } from './config.js?v=27';

// The order of this list is the share code's alphabet: only ever ADD to its end.
//   k: name  t: tile it lays  th: thing it puts in an air cell (or in water)  g: palette group  on: floor | roof | any | water
export const SYMS = [
  { k: 'rock', name: 'ROCK', t: T.ROCK, g: 0 }, { k: 'air', name: 'DIG OUT', t: T.AIR, g: 0 }, { k: 'soft', name: 'RUBBLE', t: T.SOFT, g: 0 }, { k: 'hard', name: 'BOULDER', t: T.HARD, g: 0 },
  { k: 'vein', name: 'GOLD VEIN', t: T.VEIN, g: 0 }, { k: 'gemv', name: 'GEM VEIN', t: T.GEMV, g: 0 }, { k: 'ladder', name: 'LADDER', t: T.LADDER, g: 1 }, { k: 'rope', name: 'ROPE', t: T.ROPE, g: 1 },
  { k: 'plank', name: 'PLANK', t: T.PLANK, g: 1 }, { k: 'water', name: 'WATER', t: T.WATER, g: 0 }, { k: 'lava', name: 'LAVA', t: T.LAVA, g: 0 }, { k: 'spikes', name: 'SPIKES', t: T.SPIKES, g: 3 },
  { k: 'crumble', name: 'CRUMBLING LEDGE', t: T.CRUMBLE, g: 1 }, { k: 'door', name: 'GATE', t: T.DOOR, g: 1 },
  { k: 'gold', name: 'GOLD', th: 1, on: 'any', g: 2 }, { k: 'gem', name: 'GEM', th: 1, on: 'any', g: 2 }, { k: 'chest', name: 'CHEST', th: 1, on: 'floor', g: 2 }, { k: 'key', name: 'KEY', th: 1, on: 'floor', g: 1 },
  { k: 'bat', name: 'BAT', th: 1, on: 'roof', g: 3 }, { k: 'crawler', name: 'BEETLE', th: 1, on: 'floor', g: 3 }, { k: 'stalac', name: 'FALLING ROCK', th: 1, on: 'roof', g: 3 }, { k: 'geyser', name: 'GEYSER', th: 1, on: 'floor', g: 3 },
  { k: 'eel', name: 'EEL', t: T.WATER, th: 1, on: 'water', g: 3 }, { k: 'keg', name: 'POWDER KEG', th: 1, on: 'floor', g: 1 }, { k: 'camp', name: 'CAMPFIRE', th: 1, on: 'floor', g: 1 }, { k: 'lamp', name: 'LANTERN', th: 1, on: 'floor', g: 1 },
  { k: 'bounce', name: 'BOUNCY MUSHROOM', th: 1, on: 'floor', g: 1 }, { k: 'tnt', name: 'RED BARREL', th: 1, on: 'floor', g: 3 }, { k: 'crate', name: 'CRATE', th: 1, on: 'floor', g: 2 }, { k: 'geode', name: 'GEODE', th: 1, on: 'floor', g: 2 },
  { k: 'spider', name: 'SPIDER', th: 1, on: 'roof', g: 3 }, { k: 'heart', name: 'HEART', th: 1, on: 'floor', g: 2 }, { k: 'oil', name: 'OIL CAN', th: 1, on: 'floor', g: 2 }, { k: 'dyn', name: 'DYNAMITE', th: 1, on: 'floor', g: 2 },
  { k: 'flare', name: 'FLARES', th: 1, on: 'floor', g: 2 }, { k: 'feather', name: 'FEATHER BOOTS', th: 1, on: 'floor', g: 2 }, { k: 'magnet', name: 'LODESTONE', th: 1, on: 'floor', g: 2 }, { k: 'rat', name: 'PACK RAT', th: 1, on: 'floor', g: 3 },
];
export const S = Object.fromEntries(SYMS.map((s, i) => [s.k, i]));
export const GROUPS = ['ROCK', 'WAYS', 'TREASURE', 'TROUBLE'];
export const SIZES = [['SMALL', 36, 16], ['MEDIUM', 52, 28], ['LARGE', 68, 40]];
export const MIN = [24, 14], MAX = [84, 52];
const LOOT_K = { gold: 1, gem: 1, chest: 1, heart: 1, oil: 1, dyn: 1, flare: 1 }, BUFF_K = { feather: 1, magnet: 1 };
// the most of a kind that one cave may hold (the game draws and thinks for every one of them)
export const LIMIT = { gold: 160, gem: 40, chest: 12, key: 4, bat: 24, crawler: 24, stalac: 30, geyser: 16, eel: 10, keg: 14, camp: 6, lamp: 20, bounce: 14, tnt: 14, crate: 40, geode: 14, spider: 10, heart: 8, oil: 8, dyn: 10, flare: 8, feather: 4, magnet: 4, rat: 4 };

const tOf = (c) => { const s = SYMS[c]; return s.t ?? T.AIR; };
export const at = (P, x, y) => (x >= 0 && y >= 0 && x < P.w && y < P.h ? P.c[y * P.w + x] : S.rock);
export const clone = (P) => ({ ...P, s: P.s.slice(), e: P.e.slice(), c: P.c.slice() });

export function blank(size = 0, b = 0) {
  const [, w, h] = SIZES[size], P = { name: 'MY CAVE', b, f: 0, w, h, s: [6, h - 7], e: [w - 6, 3], par: 0, c: new Uint8Array(w * h) };
  const cut = (x0, y0, x1, y1, c = S.air) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) P.c[y * w + x] = c; };
  // enough of a cave to stand in: a hall, a ladder down, and a hall with the way out
  cut(3, h - 7, w - 12, h - 4); cut(12, 3, w - 4, 6); cut(w - 14, 3, w - 14, h - 8, S.ladder);
  return P;
}

// ------------------------------------------------------------------ drawing -> level
// Everything a drawing may get wrong is put right here, so no line of text can ever make a level the game cannot hold:
// a solid frame, room and a shaft for both lifts, pools that hold water, and nothing hanging in the air that should not.
export function compile(P) {
  const M = makeMap(P.w, P.h), { w, h } = P, set = (x, y, t) => { if (x >= 0 && y >= 0 && x < w && y < h) M.tiles[y * w + x] = t; }, get = (x, y) => (x >= 0 && y >= 0 && x < w && y < h ? M.tiles[y * w + x] : T.ROCK);
  const things = [], leaks = [], lost = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = P.c[y * w + x], rim = x < 2 || y < 2 || x >= w - 2 || y >= h - 2; if (rim) continue; set(x, y, tOf(c)); if (SYMS[c].th) things.push([SYMS[c].k, x, y]); }
  // (what is drawn into a pool lies in the water, not in a bubble of air)
  const wet = (x, y) => { const q = get(x, y + 1); return q === T.WATER && [x - 1, x + 1].every((a) => { const t = get(a, y); return t === T.WATER || t === T.LADDER || SOLID[t] || (t === T.AIR && SYMS[at(P, a, y)].th); }); }; for (const [, x, y] of things.slice().reverse()) if (get(x, y) === T.AIR && wet(x, y)) set(x, y, T.WATER);
  const [sx, sy] = P.s, [ex, ey] = P.e;
  // the way in: a shaft through the roof, a room to land in and a floor under it
  for (let y = sy; y < h; y++) { for (const x of [sx - 1, sx]) set(x, y, T.AIR); if (y > sy + 2) for (const x of [sx - 2, sx + 1]) set(x, y, T.ROCK); }
  for (let x = sx - 2; x <= sx + 1; x++) { for (let y = sy; y < sy + 3; y++) if (x > 1 && x < w - 2) set(x, y, T.AIR); set(x, sy - 1, T.ROCK); }
  // the way out: the same, but its shaft goes on down
  for (let x = ex - 2; x <= ex + 1; x++) for (let y = 0; y < ey + 3; y++) if (y < ey) set(x, y, x === ex - 1 || x === ex ? T.AIR : T.ROCK); else if (x > 1 && x < w - 2) set(x, y, T.AIR);
  // pools with a hole in the side or the bottom run dry
  for (let again = true; again;) { again = false; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const t = get(x, y); if (t !== T.WATER && t !== T.LAVA) continue; if ([[x, y - 1], [x - 1, y], [x + 1, y]].some(([a, b]) => { const q = get(a, b); return q !== t && !SOLID[q] && q !== T.LADDER; })) { set(x, y, T.AIR); leaks.push([x, y]); again = true; } } }
  Object.assign(M, { depth: P.b, level: 1, biome: P.b, rW: Math.max(1, Math.round((w - 4) / 16)), rH: Math.max(1, Math.round((h - 4) / 12)), plan: true, furnish: !!P.f, things: [], start: { x: sx, y: sy, shaftX: sx }, exit: { x: ex, y: ey, x0: ex - 1, x1: ex + 1 } });
  // gates: every upright run of gate cells is one gate, and any key opens them all
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) if (get(x, y) === T.DOOR && get(x, y - 1) !== T.DOOR) { let y1 = y; while (get(x, y1 + 1) === T.DOOR) y1++; M.keyDoors.push({ x, y0: y, y1, id: 1 }); }
  // things stand on the floor below them, hang from the roof above them, or are left out
  const count = {}, sp = M.spawns, used = new Set();
  for (const [k, x, y0] of things) {
    const D = SYMS[S[k]]; let y = y0;
    if (k === 'eel') { if (get(x, y) !== T.WATER) { lost.push([x, y0]); continue; } }
    else {
      const sink = D.on === 'any' || k === 'key' || (LOOT_K[k] && D.on === 'floor'), airy = (t) => t === T.AIR || (sink && t === T.WATER);
      if (!airy(get(x, y))) { lost.push([x, y0]); continue; }
      if (D.on === 'floor') { while (y > 1 && airy(get(x, y - 1))) y--; const u = get(x, y - 1); if (!(SOLID[u] || u === T.PLANK || u === T.LADDER) || (Math.abs(x + 0.5 - ex) < 1.5 && y <= ey)) { lost.push([x, y0]); continue; } }
      if (D.on === 'roof') { while (y < h - 2 && get(x, y + 1) === T.AIR) y++; if (!SOLID[get(x, y + 1)] || get(x, y - 1) !== T.AIR) { lost.push([x, y0]); continue; } }
    }
    const key = D.on === 'any' ? k + x + ',' + y : D.on + x + ',' + y; if (used.has(key) || (count[k] = (count[k] || 0) + 1) > LIMIT[k]) { lost.push([x, y0]); continue; } used.add(key);
    const X = x + 0.5;
    if (LOOT_K[k]) sp.loot.push({ k, x: X, y }); else if (k === 'key') sp.keys.push({ x: X, y, id: 1 }); else if (k === 'bat') sp.bats.push({ x: X, y: y + 0.6 }); else if (k === 'crawler') sp.crawlers.push({ x: X, y });
    else if (k === 'stalac') sp.stalac.push({ x: X, y: y + 1 }); else if (k === 'geyser') sp.geysers.push({ x: X, y, phase: (hash(x, y, 5) % 97) / 97 }); else if (k === 'eel') sp.eels.push({ x: X, y: y + 0.4 }); else if (k === 'keg') sp.kegs.push({ x: X, y }); else if (k === 'camp') M.camps.push({ x: X, y });
    else M.things.push({ k, x: X, y });
  }
  for (let ry = 0, y0 = 2; y0 < h - 6; ry++, y0 += 12) for (let rx = 0, x0 = 2; x0 < w - 8; rx++, x0 += 16) { const rw = Math.min(16, w - 2 - x0), rh = Math.min(12, h - 2 - y0), has = (q) => q[0] >= x0 && q[0] < x0 + 16 && q[1] >= y0 && q[1] < y0 + 12; M.rooms.push({ rx, ry, x0, y0, w: rw, h: rh, kind: has(P.s) ? 'start' : has(P.e) ? 'exit' : 'open' }); }
  M.seen = new Uint8Array(w * h); M.totalGold = sp.loot.filter((l) => l.k === 'gold').length;
  M.leaks = leaks; M.lost = lost;
  return M;
}
// the drawn things, put in by placeThings(): add(kind, x, y, fields)
export function plantThings(M, add) {
  for (const t of M.things) {
    if (t.k === 'lamp') add('lamp', t.x, t.y, { lit: false }); else if (t.k === 'bounce') add('bounce', t.x, t.y, { sq: 0 }); else if (t.k === 'tnt') add('tnt', t.x, t.y, {}); else if (t.k === 'crate') add('crate', t.x, t.y, { hp: 1, v: hash(t.x * 2, t.y) % 6 });
    else if (t.k === 'geode') add('geode', t.x, t.y, { hp: 2, sp: M.biome * 3 + hash(t.x * 2, t.y, 3) % 3, v: hash(t.x * 2, t.y) % 4 }); else if (BUFF_K[t.k]) add('buff', t.x, t.y + 0.5, { b: t.k }); else if (t.k === 'rat') add('rat', t.x, t.y, { hp: 4, dir: 1, run: 0, cd: 0, vy: 0 });
    else if (t.k === 'spider') { let b = t.y; const x = Math.floor(t.x); while (b > 1 && M.tiles[(b - 1) * M.w + x] === T.AIR) b--; if (t.y - b >= 2) add('spider', t.x, t.y + 0.5, { st: 'up', b: M.biome, top: t.y + 1, bot: b, hp: 2, cd: 0, ty: b }); }
  }
}

// ------------------------------------------------------------------ is it any good?
// what the drawing board says about a cave; only playing it to the end proves it
export function check(P) {
  const M = compile(P), nav = buildNav(M), from = nodeAt(nav, M, M.start.x, M.start.y), out = [], say = (ok, t) => out.push({ ok, t });
  const cost = (key) => (e) => ((e.fall && fallHurt(e.fall) > 0) || (!key && e.act === 'dig' && e.need === 'key') ? Infinity : e.cost);
  const free = from < 0 ? null : search(nav, from, { cost: cost(false) }), reach = (r, x, y) => { if (!r) return false; const n = nodeAt(nav, M, x, y); return n >= 0 && r.dist[n] < Infinity; };
  const key = M.spawns.keys.some((k) => reach(free, k.x, k.y)), r = key ? search(nav, from, { cost: cost(true) }) : free, exit = reach(r, M.exit.x - 0.5, M.exit.y) || reach(r, M.exit.x + 0.5, M.exit.y);
  say(exit ? 1 : 0, exit ? 'There is a way to the lift' : 'No safe way to the lift: it takes digging, a hook or a hard fall');
  if (M.keyDoors.length && !key) say(0, M.spawns.keys.length ? 'The key cannot be reached without a key' : 'There is a gate but no key');
  const gold = M.spawns.loot.filter((l) => ['gold', 'gem', 'chest'].includes(l.k)), far = gold.filter((l) => !reach(r, l.x, l.y) && !reach(r, l.x, l.y - 1) && !reach(r, l.x, l.y - 2)).length;
  if (gold.length) say(far ? 2 : 1, far ? `${far} of ${gold.length} treasures are out of easy reach` : gold.length === 1 ? 'The treasure can be reached' : `All ${gold.length} treasures can be reached`); else say(2, 'No treasure in it yet');
  if (M.leaks.length) say(2, 'A pool leaks: water and lava need rock on both sides and below'); if (M.lost.length) say(2, `${M.lost.length} thing${M.lost.length === 1 ? ' has' : 's have'} nowhere to stand or hang`);
  return { M, exit, list: out };
}

// where a lift may stand
export function liftFits(P, which, x, y) {
  const o = which === 's' ? P.e : P.s; x = Math.max(4, Math.min(P.w - 4, x)); y = Math.max(3, Math.min(P.h - 6, y));
  if (Math.abs(x - o[0]) < 4) x = x >= o[0] ? o[0] + 4 : o[0] - 4;
  if (x < 4) x = o[0] + 4; if (x > P.w - 4) x = o[0] - 4;
  return [x, y];
}

// ------------------------------------------------------------------ a cave as a line of text
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', NAMES = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'-!?.,&";
const D64 = Object.fromEntries([...A64].map((c, i) => [c, i]));
export const NAME_MAX = 24;
export const cleanName = (t) => [...String(t || '').toUpperCase()].filter((c) => NAMES.includes(c)).join('').replace(/ +/g, ' ').trim().slice(0, NAME_MAX);
const two = (n) => A64[(n >> 6) & 63] + A64[n & 63], sum = (s) => { let a = 7; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) & 0xffff; return a & 4095; };
export function encode(P) {
  const name = cleanName(P.name) || 'A CAVE', par = Math.max(0, Math.min(262143, Math.round((P.par || 0) * 10)));
  let s = A64[P.w - 20] + A64[P.h] + A64[P.b + (P.f ? 8 : 0)] + two(P.s[0]) + A64[P.s[1]] + two(P.e[0]) + A64[P.e[1]] + A64[(par >> 12) & 63] + two(par & 4095) + A64[name.length] + [...name].map((c) => A64[NAMES.indexOf(c)]).join('');
  for (let i = 0; i < P.c.length;) { let n = 1; while (n < 64 && i + n < P.c.length && P.c[i + n] === P.c[i]) n++; s += A64[P.c[i]] + A64[n - 1]; i += n; }
  return 'G1' + s + two(sum(s));
}
// null for anything that is not a whole, sound cave
export function decode(text) {
  const m = /G1([A-Za-z0-9_-]{16,20000})/.exec(String(text || '').replace(/\s+/g, '')); if (!m) return null;
  const all = m[1], s = all.slice(0, -2); if (two(sum(s)) !== all.slice(-2)) return null;
  let i = 0; const n = () => D64[s[i++]] ?? NaN, n2 = () => n() * 64 + n();
  const w = n() + 20, h = n(), fl = n(), P = { name: '', b: fl & 7, f: fl & 8 ? 1 : 0, w, h, s: [n2(), n()], e: [n2(), n()], par: 0 };
  if (!(w >= MIN[0] && w <= MAX[0] && h >= MIN[1] && h <= MAX[1]) || P.b >= BIOMES.length || P.b > 4) return null;
  P.par = (n() * 4096 + n2()) / 10; const len = n(); if (!(len > 0 && len <= NAME_MAX)) return null; let nm = ''; for (let k = 0; k < len; k++) nm += NAMES[n()] ?? ' '; P.name = cleanName(nm) || 'A CAVE';
  const c = P.c = new Uint8Array(w * h); let at0 = 0;
  while (i < s.length) { const v = n(), run = n() + 1; if (!(v < SYMS.length) || !(run > 0) || at0 + run > c.length) return null; c.fill(v, at0, at0 + run); at0 += run; }
  if (at0 !== c.length) return null;
  for (const q of ['s', 'e']) { const [x, y] = P[q]; if (!(x >= 4 && x <= w - 4 && y >= 3 && y <= h - 6)) return null; } if (Math.abs(P.s[0] - P.e[0]) < 4) return null;
  return P;
}
// the same cave whatever it is called and however fast it was beaten
export const planId = (P) => encode({ ...P, name: 'X', par: 0 }).slice(-2) + (hash(...P.c, P.b, P.f, P.s[0], P.s[1], P.e[0], P.e[1]) >>> 0).toString(36);

// ------------------------------------------------------------------ a cave the mountain made, to change as you like
export function natural(size, b, seed) { let P; for (let i = 0; i < 12; i++) { P = nature(size, b, seed + i * 31); if (check(P).exit) break; } return P; }   // (one that can be walked out of, if at all possible)
function nature(size, b, seed) {
  const [, w, h] = SIZES[Math.max(1, size)], rW = (w - 4) / 16, rH = (h - 4) / 12, ramp = { ...rampAt(b, 1), roomsW: rW, roomsH: rH };
  const M = generate({ seed, depth: b, level: 1, ramp, biome: b, endless: false, n: 0, validate: validateLevel }), P = { ...blank(Math.max(1, size), b), c: new Uint8Array(w * h) };
  const back = { [T.ROCK]: S.rock, [T.AIR]: S.air, [T.SOFT]: S.soft, [T.HARD]: S.hard, [T.VEIN]: S.vein, [T.GEMV]: S.gemv, [T.LADDER]: S.ladder, [T.ROPE]: S.rope, [T.PLANK]: S.plank, [T.WATER]: S.water, [T.LAVA]: S.lava, [T.SPIKES]: S.spikes, [T.DOOR]: S.door, [T.CRUMBLE]: S.crumble, [T.FOSSIL]: S.vein };
  for (let i = 0; i < w * h; i++) P.c[i] = back[M.tiles[i]] ?? S.rock;
  const put = (k, x, y) => { const i = Math.floor(y) * w + Math.floor(x); if (P.c[i] === S.air || (k === 'eel' && P.c[i] === S.water)) P.c[i] = S[k]; }, sp = M.spawns;
  for (const l of sp.loot) if (S[l.k] !== undefined && !l.hidden) put(l.k, l.x, l.y);
  for (const f of M.finds) if (!['cache', 'map', 'fossil'].includes(f.kind)) put(f.kind === 'relic' ? 'chest' : 'gem', f.x, f.y);
  for (const [k, a] of [['bat', sp.bats], ['crawler', sp.crawlers], ['geyser', sp.geysers], ['keg', sp.kegs], ['key', sp.keys], ['camp', M.camps], ['eel', sp.eels]]) for (const q of a) put(k, q.x, q.y);
  for (const q of sp.stalac) put('stalac', q.x, q.y - 1);
  P.s = [Math.floor(M.start.x), M.start.y]; P.e = [Math.floor(M.exit.x), M.exit.y]; if (Math.abs(P.s[0] - P.e[0]) < 4) return nature(size, b, seed + 1);
  P.name = 'NATURAL CAVE'; return P;
}
// the made caves are drawn with a few strokes each: "symbol x0 y0 x1 y1" on a block of rock
export function strokes(o) {
  const P = { name: o.name, b: o.b, f: o.f || 0, w: o.w, h: o.h, s: o.s, e: o.e, par: o.par || 0, c: new Uint8Array(o.w * o.h) };
  for (const q of o.draw.trim().split(/\s*[;\n]\s*/)) { const [k, ...n] = q.split(/\s+/); if (!k) continue; const [x0, y0, x1 = x0, y1 = y0] = n.map(Number), v = S[k]; if (v === undefined) throw new Error('no such thing: ' + k); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) P.c[y * o.w + x] = v; }
  return P;
}

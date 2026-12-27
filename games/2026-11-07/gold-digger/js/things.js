// The things to do in every room: crates to smash, lanterns to light, critters to catch, a pack rat to rob, singing
// crystals, an ore chute, a shrine, the mole trader, a mine cart, geodes, power-ups, a will-o'-the-wisp, a fishing
// rod, contracts and level events. Plain data in W.things, stepped with the simulation, so replays stay exact.
// Everything random here draws from its own stream (W.trs): adding a crate never moves a bat.
import { T, PHYS, LOOT, DIFFICULTY } from './config.js?v=28';
import { CRITTERS, CRITTERS_PER, MINERALS, FISH, BUFFS, BUFF_KEYS, WARES, SIGNS, MOLE_LINES, JOBS, EVENTS, COMBO_T, comboMul, FOLK } from './content.js?v=28';
import { tileAt, solidT, standable, fallHurt } from './physics.js?v=28';
import { slotX, cupPrize, dealCups, guessCup, stepCups } from './cups.js?v=28';
import { plantThings } from './build.js?v=28';
import { placeZip, startZip } from './zip.js?v=28';
import { placeWinter, stepWinter, snowmanHit, lightTree, FROZEN } from './winter.js?v=28';
import { buildNav, search, pathTo, nodeAt, K_STAND } from './nav.js?v=28';

const trnd = (W) => { W.trs = (W.trs + 0x6D2B79F5) >>> 0; let t = W.trs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const tr = (W, a, b) => a + (b - a) * trnd(W);
const ti = (W, n) => Math.floor(trnd(W) * n);
const pickOf = (W, a) => a[ti(W, a.length)];
const weighted = (W, w) => { let s = 0; for (const v of w) s += v; let r = trnd(W) * s; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r < 0) return i; } return w.length - 1; };
const D2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
const hasPerk = (P, k) => (P.perks || []).includes(k);
export const BREAKS = { crate: 1, barrel: 1, urn: 1 };
const round50 = (v) => Math.round(v / 50) * 50;

// ------------------------------------------------------------------ the Daily Dig's twists, applied before the level is built
export function modRamp(ramp, mods) {
  if (!mods || !mods.length) return ramp;
  const r = { ...ramp };
  if (mods.includes('thirsty')) r.oilDrain *= 2;
  if (mods.includes('batty')) r.bats *= 2;
  if (mods.includes('haunted')) { r.shadeEvery = 22; r.shadeSpeed = r.shadeSpeed || 0.9; }
  if (mods.includes('cracked')) r.stalac *= 2;
  return r;
}

// ------------------------------------------------------------------ placement
export function placeThings(W, seed) {
  const M = W.M;
  W.trs = seed >>> 0; W.things = []; W.jobs = []; W.combo = 0; W.comboT = 0; W.comboBest = 0; W.prompt = null; W.purse = W.purse || 0;
  W.tally = { smash: 0, lamps: 0, critter: 0, geode: 0, chime: 0, rat: 0, cart: 0, shrine: 0, fish: 0, chute: 0, bounce: 0, wares: 0, veins: 0, wisp: 0, stew: 0, buff: 0, jobGold: 0, rescue: 0, bell: 0, gilt: 0, mimic: 0, spider: 0, bore: 0, dog: 0, idol: 0, outrun: 0, gift: 0, snowman: 0, tree: 0, snowed: 0, hook: 0, zip: 0, cups: 0 };
  W.mate = null;
  W.levelEvent = null;
  const uid = () => W.uid++;
  const add = (k, x, y, o = {}) => { const t = { id: uid(), k, x, y, st: 'idle', t: 0, ...o }; W.things.push(t); return t; };
  const d = Math.min(4, W.biome), lv = W.endless ? W.endlessN % 3 : W.level;

  // what may not be built on
  const no = new Uint8Array(M.w * M.h);
  const block = (x, y, r = 0, up = 0) => { x = Math.floor(x); y = Math.floor(y + 0.01); for (let yy = y - 1; yy <= y + up; yy++) for (let xx = x - r; xx <= x + r; xx++) if (xx >= 0 && yy >= 0 && xx < M.w && yy < M.h) no[yy * M.w + xx] = 1; };
  for (const l of W.loot) block(l.x, l.y, l.k === 'chest' ? 1 : 0);
  for (const f of W.finds) block(f.x, f.y, 1);
  for (const c of W.camps) block(c.x, c.y, 3);
  for (const k of W.kegs) block(k.x, k.y, 1);
  for (const k of W.keys) block(k.x, k.y, 1);
  for (const g of W.geysers) block(g.x, g.y, 1);
  for (const k of M.keyDoors || []) block(k.x, k.y0, 1, 3);
  if (M.start) block(M.start.x, M.start.y, 3, 3);
  if (M.exit) block(M.exit.x, M.exit.y, 3, 3);
  const at = (x, y) => tileAt(M, x, y);
  const climb = (x, y) => { const t = at(x, y); return t === T.LADDER || t === T.ROPE; };
  const cell = (x, y, head) => {
    if (x < 1 || y < 1 || x >= M.w - 1 || y >= M.h - 2 || no[y * M.w + x]) return false;
    if (at(x, y - 1) !== T.ROCK || !standable(M, x, y)) return false;
    for (let k = 0; k < head; k++) if (at(x, y + k) !== T.AIR) return false;
    return !climb(x, y) && !climb(x, y - 1);
  };
  // a free stretch of floor `w` cells wide in one of these rooms; keeps `gap` clear cells either side of ladders
  const take = (rooms, w, o = {}) => {
    const head = o.head || 2, opts = [];
    for (const c of rooms) {
      for (let y = c.y0; y < c.y0 + (c.h || 12) - 1; y++) {
        if (o.main && y !== c.y0 + 3) continue;
        for (let x = c.x0; x <= c.x0 + (c.w || 16) - w; x++) {
          let ok = true;
          for (let k = 0; k < w && ok; k++) ok = cell(x + k, y, head);
          if (ok && o.near && !o.near(x, y, w)) ok = false;
          if (ok && w > 1) ok = !climb(x - 1, y) && !climb(x + w, y);
          if (ok) opts.push([x, y, c]);
        }
      }
    }
    if (!opts.length) return null;
    const [x, y, c] = opts[ti(W, opts.length)];
    for (let k = 0; k < w; k++) no[y * M.w + x + k] = 1;
    if (o.fix) for (let k = -1; k <= w; k++) if (M.bed) M.bed[(y - 1) * M.w + x + k] = 1;   // it stands here for good: nobody digs its floor away
    return { x: x + w / 2, y, c };
  };

  if (W.hoard) { W.jobs = []; return; }
  // a drawn cave has what was drawn in it, and the rest only if its builder asked for it
  if (M.plan) { plantThings(M, add); for (const t of W.things) block(t.x, t.y, 0); if (!M.furnish) { if (W.dog !== null) add('dog', M.start.x - 0.45, M.start.y, { st: 'cage', coat: W.dog, face: 1, vx: 0, vy: 0, md: 0, tr: [], seen: [] }); return; } }
  if (W.isBoss) {
    // two crates of supplies at the edges of the lair, and the guardian's contracts
    const A = M.arena;
    for (const x of [A.x0 + 9, A.x1 - 9]) { const X = Math.floor(x); if (standable(M, X, A.floorY) && at(X, A.floorY) === T.AIR) add('crate', X + 0.5, A.floorY, { hp: 1, v: ti(W, 3), rich: 1 }); }
    makeJobs(W);
    return;
  }

  // --- a level event now and then (never in the very first level)
  const first = !W.endless && W.depth === 0 && W.level === 0;
  if (!first && trnd(W) < 0.45) W.levelEvent = pickOf(W, Object.keys(EVENTS));
  const E = W.levelEvent, mods = W.mods || [];

  const open = M.rooms.filter((c) => c.kind !== 'solid' && c.kind !== 'vault');
  const mid = open.filter((c) => c.kind !== 'start' && c.kind !== 'exit');
  const any = () => [pickOf(W, open)];
  const shuffled = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ti(W, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  if (W.frost) placeWinter(W, { add, take, mid, open, any, rnd: () => trnd(W) });

  // --- the big set pieces first, on main floors, at most one to a room where possible
  const free = shuffled(mid);
  const big = (w, head, main = true) => { for (let i = 0; i < free.length; i++) { const p = take([free[i]], w, { head, main, fix: true }); if (p) { free.splice(i, 1); return p; } } return take(mid, w, { head, main: false, fix: true }); };
  let p;
  if (first || trnd(W) < 0.7) if ((p = big(3, 3))) add('chute', p.x, p.y, { n: 0 });
  if ((trnd(W) < 0.65) && (p = big(5, 3))) {
    const n = 3 + (d > 1 ? 1 : 0), seq = []; for (let k = 0; k < n; k++) { let v = ti(W, 3); if (k && v === seq[k - 1] && trnd(W) < 0.7) v = (v + 1) % 3; seq.push(v); }
    add('chimes', p.x, p.y, { xs: [p.x - 1.6, p.x, p.x + 1.6], seq, prog: 0, lit: -1, cd: 0 });
  }
  if ((E === 'market' || lv === 1 || trnd(W) < 0.35) && (p = big(5, 3) || (E === 'market' && (take(open, 5, { head: 3, fix: true }) || take(open, 4, { head: 3, fix: true }))))) {
    const keys = shuffled(Object.keys(WARES)).slice(0, 3), half = E === 'market' ? 0.5 : 1, hag = hasPerk(W.players[0], 'haggler') ? 0.75 : 1;
    add('trader', p.x, p.y, { line: ti(W, MOLE_LINES.length), wares: keys.map((k, i) => ({ k, x: p.x - 1.4 + i * 1.4, cost: round50(WARES[k].cost * (1 + d * 0.15) * half * hag), sold: false })) });
  }
  if (trnd(W) < 0.55 && (p = big(3, 3))) add('shrine', p.x, p.y, { n: 0 });
  if (trnd(W) < 0.7 && (p = big(6, 2))) add('cart', p.x - 1.5, p.y, { dir: 1, v: 0, load: 8 });
  // the steam drill, on a flat piece of floor, its nose toward the longer way
  const ways = new Map(), way = (x, y, w) => { const k = y * M.w + x; if (!ways.has(k)) ways.set(k, Math.max(runway(W, x + w / 2, y, 1), runway(W, x + w / 2, y, -1))); return ways.get(k) >= 20; };
  if (!first && trnd(W) < 0.6 && (p = take(mid, 4, { main: true, head: 3, fix: true, near: way }) || take(mid, 3, { fix: true, near: way }))) add('drill', p.x, p.y, { dir: runway(W, p.x, p.y, 1) >= runway(W, p.x, p.y, -1) ? 1 : -1, fuel: 13, v: 0, vy: 0 });
  // a golden idol on a pedestal, in a long straight gallery: take it, and run
  const lane = (x, y, s) => { let n = 0; while (n < 18 && clearRun(M, x, x + s * (n + 1), y)) n++; return n; }, gallery = (x, y, w) => { const l = lane(x + w / 2, y, -1), r = lane(x + w / 2, y, 1); return Math.min(l, r) >= 3 && Math.max(l, r) >= 6; };
  if (!first && trnd(W) < 0.6 && (p = take(mid, 3, { main: true, head: 4, fix: true, near: gallery }) || take(mid, 3, { head: 3, fix: true, near: gallery }))) add('idol', p.x, p.y, { dir: lane(p.x, p.y, 1) >= lane(p.x, p.y, -1) ? 1 : -1 });
  // the pack rat's cup game
  if (!first && trnd(W) < 0.55 && (p = take(mid, 3, { main: true, head: 4, fix: true }) || take(open, 3, { head: 4, fix: true }))) add('cups', p.x, p.y, { n: 0, at: [0, 1, 2], ball: 1, sw: [], si: 0, guess: -1 });
  // a zip line from a high floor to a low one, wherever the cave is open enough
  if (first || trnd(W) < 0.8) { placeZip(W, { add, take, mid, open, rnd: () => trnd(W) }); if (d > 1 && trnd(W) < 0.4) placeZip(W, { add, take, mid, open, rnd: () => trnd(W) }); }
  // the old rod stands at the edge of deep enough water
  const nearWater = (x, y) => { for (const s of [-1, 1]) for (let k = 1; k <= 2; k++) if (at(x + s * k, y - 1) === T.WATER && at(x + s * k, y) !== T.ROCK) return true; return false; };
  for (let k = 0; k < 2; k++) if ((p = take(open, 1, { near: nearWater, fix: true }))) { let s = 1; for (const q of [-1, 1]) if (at(Math.floor(p.x) + q, p.y - 1) === T.WATER || at(Math.floor(p.x) + q * 2, p.y - 1) === T.WATER) s = q; add('rod', p.x, p.y, { side: s, left: 3, wx: p.x + s * 1.7 }); }

  // --- signposts: one by the lift, one deeper in, each pointing the way to the next lift down
  const startRoom = open.filter((c) => c.kind === 'start');
  for (const rooms of [startRoom, shuffled(mid).slice(0, 2)]) if (rooms.length && (p = take(rooms, 1, { head: 2, main: true, fix: true }) || take(rooms, 1, { fix: true }))) {
    const dx = M.exit.x - p.x, dy = M.exit.y - p.y;
    add('sign', p.x, p.y, { text: ti(W, SIGNS.length), dir: Math.abs(dy) > Math.abs(dx) * 0.6 && dy < -4 ? 'd' : dx > 0 ? 'r' : 'l' });
  }
  // --- old lanterns: most rooms have one, a festival has two
  const lampN = E === 'lanterns' ? 2 : 1;
  for (const c of open) for (let k = 0; k < lampN; k++) if (trnd(W) < 0.8 && (p = take([c], 1, { head: 2, fix: true }))) add('lamp', p.x, p.y, { lit: false });
  // --- geodes, bounce caps, power-ups, red powder barrels
  for (const c of open) {
    if (trnd(W) < 0.42 && (p = take([c], 1))) add('geode', p.x, p.y, { hp: 2, sp: d * 3 + weighted(W, [0.5, 0.35, 0.15]), v: ti(W, 4) });
    if (trnd(W) < (d === 1 ? 0.4 : 0.16) && (p = take([c], 1, { head: 6, fix: true }))) add('bounce', p.x, p.y, { sq: 0 });
    if (d >= 1 && trnd(W) < 0.13 && (p = take([c], 1))) add('tnt', p.x, p.y, {});
  }
  for (let k = 0; k < 1 + ti(W, 2); k++) if ((p = take(any(), 1))) add('buff', p.x, p.y + 0.5, { b: pickOf(W, BUFF_KEYS) });
  // --- crates, barrels and urns in little groups
  for (const c of open) {
    const groups = 1 + (trnd(W) < 0.45 ? 1 : 0);
    for (let g = 0; g < groups; g++) {
      const n = 1 + weighted(W, [0.4, 0.4, 0.2]);
      if (!(p = take([c], n))) continue;
      const kind = d === 3 || (d === 2 && trnd(W) < 0.5) ? 'urn' : trnd(W) < 0.5 ? 'crate' : 'barrel';
      for (let i = 0; i < n; i++) add(trnd(W) < 0.75 ? kind : 'crate', p.x - n / 2 + i + 0.5 + tr(W, -0.12, 0.12), p.y, { hp: 1, v: ti(W, 6) });
    }
  }
  // --- critters
  const cn = (E === 'bloom' ? 2.4 : 1) * (mods.includes('swarm') ? 3 : 1);
  for (const c of open) for (let k = 0; k < Math.floor(0.62 * cn + trnd(W)); k++) if ((p = take([c], 1))) {
    const sp = d * CRITTERS_PER + weighted(W, [0.45, 0.33, 0.22]), mv = CRITTERS[sp][2];
    add('critter', p.x, p.y + (mv === 'flutter' ? tr(W, 0.9, 1.6) : 0), { sp, mv, hx: p.x, hy: p.y, dir: trnd(W) < 0.5 ? -1 : 1, vy: 0, wait: tr(W, 0.3, 2), ph: tr(W, 0, 6) });
  }
  // --- pack rats and the wisp
  const rats = E === 'rats' ? 2 : trnd(W) < 0.55 ? 1 : 0;
  for (let k = 0; k < rats; k++) if ((p = take(mid, 3, { main: true }) || take(mid, 3) || (E === 'rats' && (take(mid, 1) || take(open, 1))))) add('rat', p.x, p.y, { hp: 4, dir: 1, run: 0, cd: 0, vy: 0 });
  if (!first && trnd(W) < 0.5 && (p = take(open, 1))) add('wisp', p.x, p.y + 1.2, { hy: p.y + 1.2, vx: 0, vy: 0 });
  // --- 2.2: a lost miner somewhere off the straight way down, the foreman's bell, and now and then a gilded creature
  // (all placed last, so nothing above ever moves)
  if (first || trnd(W) < 0.85) {
    const far = mid.slice().sort((a, b) => (Math.abs(b.x0 - M.start.x) + Math.abs(b.y0 - M.start.y)) - (Math.abs(a.x0 - M.start.x) + Math.abs(a.y0 - M.start.y)));
    const near = far.slice(Math.floor(far.length / 2)), rooms = near.length ? near : far;
    if ((p = take(rooms, 2, { fix: true }) || take(mid, 1, { fix: true }))) add('miner', p.x, p.y, { who: W.endless ? ti(W, FOLK.length) : d * 3 + W.level % 3, st: 'wait', face: M.start.x > p.x ? 1 : -1, vx: 0, vy: 0, md: 0, tr: [], cd: 8 });
  }
  if ((first || trnd(W) < 0.85) && (p = take(shuffled(mid).slice(0, 4), 2, { head: 3, main: true, fix: true }) || take(mid, 2, { head: 3, fix: true }))) {
    const run = goldRun(M, p.x, p.y); if (run) add('bell', p.x, p.y, { run: run.pts, lim: run.lim, n: 0, sw: 0 });
  }
  if (!first && trnd(W) < (E === 'goldrush' ? 0.8 : 0.35)) { const pool = [...W.crawlers, ...W.bats]; if (pool.length) pickOf(W, pool).gilt = 1; }
  // chests that bite, and spiders on a thread over the walkways (never in the first level)
  if (!first && trnd(W) < 0.6 && (p = take(shuffled(mid), 3, { main: true }) || take(mid, 3) || take(mid, 2, { main: true }) || take(mid, 2))) add('mimic', p.x, p.y, { hp: 3, vx: 0, vy: 0, cd: 0, hop: 0, dir: 1 });
  if (!first) for (const c of shuffled(mid).slice(0, 1 + ti(W, 2) + (d === 1 ? 1 : 0))) if ((p = take([c], 1, { head: 4 }))) {
    const x = Math.floor(p.x); let h = p.y + 4; while (h < p.y + 10 && at(x, h) === T.AIR) h++;
    if (h < p.y + 10 && at(x, h) === T.ROCK) add('spider', p.x, h - 0.5, { st: 'up', b: d, top: h, bot: p.y, hp: 2, cd: 0, ty: p.y });
  }
  if (E === 'tremor') W.tremorT = 14;
  // the mine dog, and what lies buried where only a dog would look
  if (W.dog !== null) {
    for (let k = 0; k < 3; k++) if ((p = take(shuffled(mid).slice(0, 3), 1) || take(mid, 1))) add('sniff', p.x, p.y, {});
    add('dog', M.start.x - 0.45, M.start.y, { st: 'cage', coat: W.dog, face: 1, vx: 0, vy: 0, md: 0, tr: [], seen: [] });
  }
  // a level never promises what found no room to stand
  if ((E === 'market' && !W.things.some((t) => t.k === 'trader')) || (E === 'rats' && !W.things.some((t) => t.k === 'rat'))) W.levelEvent = null;
  makeJobs(W);
}

// the gold run: a real route the digger can run from the bell (no digging, no falls that hurt), as coins along the way
function goldRun(M, x, y) {
  const nav = buildNav(M), from = nodeAt(nav, M, x, y); if (from < 0) return null;
  const res = search(nav, from, { cost: (e) => (e.act === 'dig' || e.act === 'swim' || e.spikes || (e.fall && fallHurt(e.fall) > 0) ? Infinity : e.cost) });
  let best = -1; for (let i = 0; i < res.dist.length; i++) if (nav.kind[i] === K_STAND && res.dist[i] < 10.5 && (best < 0 || res.dist[i] > res.dist[best])) best = i;
  if (best < 0 || res.dist[best] < 4.5) return null;
  const pts = []; let lx = x, ly = y;
  for (const e of pathTo(res, best)) { const px = e.to % M.w + 0.5, py = Math.floor(e.to / M.w); if (Math.hypot(px - lx, py - ly) >= 1.6 || e.to === best) { pts.push([px, py + 0.25]); lx = px; ly = py; } }
  return pts.length >= 5 ? { pts, lim: Math.round(res.dist[best] * 1.55 + 4) } : null;
}

// ------------------------------------------------------------------ contracts
export function jobText(j) { const t = j.k === 'quick' && j.boss ? 'Beat the guardian within #' : JOBS[j.k].t; return (j.n === 1 ? t.replace('discoveries', 'discovery').replace(/(lanterns|critters|geodes|creatures|veins)$/, (w) => w.slice(0, -1)) : t).replace('#', j.k === 'quick' ? `${Math.floor(j.n / 60)}:${String(j.n % 60).padStart(2, '0')}` : j.n.toLocaleString('en-US')); }
function makeJobs(W) {
  const count = (k) => W.things.filter((t) => t.k === k).length, M = W.M;
  const d = W.endless ? Math.min(4, Math.floor(W.endlessN / 3)) : W.depth, pool = [];
  const J = (k, n, w = 1) => pool.push({ k, n, w });
  if (W.isBoss) { J('quick', 150 + d * 15); J('unhurt', 1); W.jobs = pool.map((j) => job(W, j, d)); return; }
  const smash = count('crate') + count('barrel') + count('urn'), lamps = count('lamp'), cr = count('critter'), ge = count('geode');
  if (smash >= 6) J('smash', Math.max(4, Math.round(smash * tr(W, 0.4, 0.65))), 1.2);
  if (lamps >= 3) J('lamps', W.levelEvent === 'lanterns' ? lamps : Math.max(3, Math.round(lamps * tr(W, 0.55, 0.85))), W.levelEvent === 'lanterns' ? 50 : 1.2);
  if (cr >= 2) J('critter', Math.max(2, Math.round(cr * tr(W, 0.35, 0.6))), 1.2);
  if (ge >= 2) J('geode', Math.max(2, Math.round(ge * 0.6)));
  if (count('miner')) J('rescue', 1, 1.6); if (count('bell')) J('bell', 1, 1.1);
  for (const k of ['chime', 'rat', 'cart', 'shrine', 'chute', 'zip', 'cups']) if (count(k === 'chime' ? 'chimes' : k)) J(k, 1, k === 'chime' ? 1.3 : 0.9);
  if (count('rod')) J('fish', 1);
  const gold = W.loot.reduce((a, l) => a + (l.k === 'gold' || l.k === 'gem' ? l.v : l.k === 'chest' ? l.v : 0), 0);
  // (what a chest itself pays is not "gathered", only what spills from it; and the counter runs at the difficulty's rate)
  const spill = W.loot.reduce((a, l) => a + (l.k === 'gold' || l.k === 'gem' ? l.v : l.k === 'chest' ? 500 : 0), 0);
  if (gold > 1500) J('gold', round50(spill * 0.8 * (DIFFICULTY[W.diff] || DIFFICULTY.normal).score));
  J('streak', 8 + 2 * d); J('explore', 55 + 5 * ti(W, 4));
  const f = W.finds.length; if (f >= 2) J('finds', Math.min(3, f - 1));
  const beasts = W.bats.length + W.crawlers.length; if (beasts >= 5) J('kills', Math.max(3, Math.round(beasts * 0.45)));
  if ((M.rooms || []).some((c) => c.kind === 'vault')) J('secret', 1);
  let veins = 0; for (let i = 0; i < M.tiles.length; i++) if (M.tiles[i] === T.VEIN) veins++; if (veins >= 5) J('veins', Math.min(8, Math.round(veins * 0.4)));
  J('unhurt', 1, 0.6); J('quick', Math.round((130 + 14 * M.rW * M.rH) / 15) * 15, 0.6);
  // three different jobs, at most one of the hard "finish" kind
  const out = [];
  while (out.length < 3 && pool.length) {
    const j = pool.splice(weighted(W, pool.map((x) => x.w)), 1)[0];
    if (JOBS[j.k].end && out.some((o) => JOBS[o.k].end)) continue;
    out.push(j);
  }
  W.jobs = out.map((j) => job(W, j, d));
}
const job = (W, j, d) => ({ k: j.k, n: j.n, have: 0, done: false, boss: W.isBoss ? 1 : 0, g: round50(JOBS[j.k].g * (1 + d * 0.3)) });
function jobHave(W, j) {
  const t = W.tally, s = W.stats;
  switch (j.k) {
    case 'gold': return s.gold; case 'streak': return W.comboBest; case 'explore': return W.openCells ? Math.floor(s.seen / W.openCells * 100) : 0;
    case 'finds': return s.finds; case 'kills': return s.kills; case 'secret': return s.secrets; case 'unhurt': return s.hits || s.deaths ? 0 : 1; case 'quick': return (W.doneT ?? W.t) <= j.n ? 1 : 0;   // (the clock stops at the deed, not after the lift ride)
    default: return t[j.k] || 0;
  }
}
function stepJobs(W, api, end) {
  for (const j of W.jobs) {
    if (j.done) continue;
    j.have = jobHave(W, j);
    const E = JOBS[j.k].end;
    if (E && !j.lost && !j.have) { j.lost = true; }
    if (E ? end && j.have && !j.lost : j.have >= j.n) {
      j.done = true;
      const pts = api.addScore(W, j.g); W.purse += j.g; W.tally.jobGold += j.g;
      api.ev(W, 'job', { text: jobText(j), v: pts, g: j.g, n: W.jobs.filter((x) => x.done).length, of: W.jobs.length });
      if (W.jobs.every((x) => x.done)) { const v = 800; api.addScore(W, v); W.purse += v; W.tally.jobGold += v; W.sweep = true; api.ev(W, 'sweep', { v }); }
    }
  }
}
export function finishJobs(W, api) { if (W.jobs) stepJobs(W, api, true); }

// ------------------------------------------------------------------ gold: streaks, fever, the loupe
export function goldGain(W, l, P) {
  W.combo++; W.comboT = COMBO_T * (hasPerk(P, 'longstreak') ? 2 : 1);
  if (W.combo > W.comboBest) W.comboBest = W.combo;
  let m = comboMul(W.combo);
  if (P.buffs.midas) m *= 2;
  if (l.k === 'gold' && W.levelEvent === 'goldrush') m *= 1.5;
  if (l.k === 'gold' && (W.mods || []).includes('richveins')) m *= 2;
  if (l.k === 'gem') m *= 1 + 0.25 * (P.up.loupe || 0);
  if (W.mate === 'assay') m *= 1.25;
  return Math.round(l.v * m);
}
// a lodestone (or its power-up) draws loose gold in
export function magnetStep(W, P, dt) {
  const lv = P.up.magnet || 0, r = P.buffs.magnet ? 6 : lv ? 1.6 + lv * 0.9 : 0;
  const px = P.x, py = P.y + 0.7, drop0 = (l) => { if (l.pull) { l.pull = 0; l.fly = true; l.vx = l.vy = 0; l.t = 0.45; l.rest = false; } };   // (let go of, it falls)
  for (const l of W.loot) {
    if (!r) { if (!l.got) drop0(l); continue; }
    if (l.got || (l.k !== 'gold' && l.k !== 'gem') || (l.fly && l.t < 0.45)) continue;
    const dx = px - l.x, dy = py - (l.y + 0.3), d = Math.hypot(dx, dy);
    if (d > r || d < 0.2 || solidT(W.M, Math.floor((l.x + px) / 2), Math.floor((l.y + 0.3 + py) / 2))) { drop0(l); continue; }
    const s = Math.min(d, (5 + (r - d) * 2.4) * dt), nx = l.x + dx / d * s, ny = l.y + dy / d * s;
    if (solidT(W.M, Math.floor(nx), Math.floor(ny)) && !solidT(W.M, Math.floor(l.x), Math.floor(l.y))) { drop0(l); continue; }
    l.x = nx; l.y = ny; l.fly = false; l.pull = 1;
  }
}
function giveBuff(W, P, k, api, x, y) {
  P.buffs[k] = BUFFS[k].dur * ((W.mods || []).includes('tonic') ? 2 : 1) * (1 + 0.2 * (W.camp?.cook || 0));
  W.tally.buff++;
  api.ev(W, 'buff', { x, y, b: k });
}

// ------------------------------------------------------------------ spills
const spill = (W, x, y, n, v, up = 5) => { for (let k = 0; k < n; k++) W.loot.push({ id: W.uid++, k: 'gold', x, y: y + 0.3, vx: tr(W, -2.6, 2.6), vy: tr(W, up * 0.5, up), v: Math.round(v * tr(W, 0.8, 1.2) / 5) * 5, fly: true, got: false, t: 0, ex: 1 }); };
const drop = (W, k, x, y, o = {}) => W.loot.push({ id: W.uid++, k, x, y: y + 0.3, vx: tr(W, -1.2, 1.2), vy: tr(W, 3, 5), fly: true, got: false, t: 0, ex: 1, ...o });
const gemDrop = (W, x, y) => { const g = ti(W, 6), v = [300, 400, 600, 750, 500, 900][g]; drop(W, 'gem', x, y, { gem: g, v }); };
function smash(W, t, how, api) {
  if (t.st === 'gone') return;
  t.st = 'gone'; t.t = 0; W.tally.smash++;
  api.addScore(W, 25, t.x, t.y);
  api.ev(W, 'smash', { x: t.x, y: t.y + 0.4, what: t.k, how });
  const P = W.players[0], d = Math.min(4, W.biome);
  if (t.rich) { drop(W, 'heart', t.x, t.y); drop(W, 'dyn', t.x, t.y); drop(W, 'flare', t.x, t.y); return; }
  const powder = (W.mods || []).includes('powder');
  // what the digger is short of turns up a little more often
  const w = [52, 12, P.oil < P.oilMax * 0.35 ? 16 : 6, powder ? 26 : P.dyn < 2 ? 10 : 5, P.flares < 2 ? 8 : 4, P.hp < P.maxHp ? 3 : 0.5, 4, 3, 10];
  switch (weighted(W, w)) {
    case 0: spill(W, t.x, t.y, 2 + ti(W, 2), 45 + d * 10); break;
    case 1: spill(W, t.x, t.y, 5, 50 + d * 10, 6.5); break;
    case 2: drop(W, 'oil', t.x, t.y); break;
    case 3: drop(W, 'dyn', t.x, t.y); break;
    case 4: drop(W, 'flare', t.x, t.y); break;
    case 5: drop(W, 'heart', t.x, t.y); break;
    case 6: gemDrop(W, t.x, t.y); break;
    case 7: W.things.push({ id: W.uid++, k: 'buff', x: t.x, y: t.y + 0.5, st: 'idle', t: 0, b: pickOf(W, BUFF_KEYS) }); break;
    default: spill(W, t.x, t.y, 1, 40);
  }
}
const paid = (W) => 1 + 0.15 * (W.camp?.assay || 0);   // (the assay office)
function crack(W, t, api) {
  t.st = 'gone'; t.t = 0; W.tally.geode++;
  const m = MINERALS[t.sp], v = Math.round(m[3] * (1 + 0.25 * (W.players[0].up.loupe || 0)) * paid(W)), pts = api.addScore(W, v); W.purse += v; W.stats.gold += v;
  W.found.push({ kind: 'mineral', id: t.sp });
  api.ev(W, 'mineral', { x: t.x, y: t.y + 0.4, id: t.sp, v: pts });
}
function lightTnt(W, t, api, fuse) { if (t.st !== 'idle') return; t.st = 'lit'; t.t = fuse; api.ev(W, 'tntlit', { x: t.x, y: t.y + 0.6 }); }

// ------------------------------------------------------------------ the pick meets a thing (after creatures, before rock)
export function strikeThings(W, P, sx, sy, api) {
  const reach = PHYS.pickReach + 0.15;
  let hit = false;
  for (const t of W.things) {
    if (t.st === 'gone') continue;
    if (BREAKS[t.k]) { if (D2(t.x, t.y + 0.4, sx, sy) < reach * reach) { smash(W, t, 'pick', api); hit = true; } }
    else if (t.k === 'geode') {
      if (!hit && D2(t.x, t.y + 0.35, sx, sy) < reach * reach) { t.hp -= 1 + (P.up.pick ? 1 : 0) + (P.buffs.drill ? 2 : 0); hit = true; api.ev(W, 'geodehit', { x: t.x, y: t.y + 0.4 }); if (t.hp <= 0) crack(W, t, api); }
    } else if (t.k === 'tnt') { if (D2(t.x, t.y + 0.45, sx, sy) < reach * reach) { lightTnt(W, t, api, 1.7); hit = true; } }
    else if (t.k === 'rat') { if (D2(t.x, t.y + 0.3, sx, sy) < (reach + 0.35) ** 2 && t.cd <= 0) { ratHit(W, t, P, api, 3); hit = true; } }
    else if (t.k === 'snowman') { if (D2(t.x, t.y + 0.7, sx, sy) < (reach + 0.4) ** 2) { snowmanHit(W, t, api, 1 + (P.up.pick ? 1 : 0)); hit = true; } }
    else if (t.k === 'mimic') { if (D2(t.x, t.y + 0.35, sx, sy) < (reach + 0.3) ** 2 && !(t.stun > 0.12)) { mimicHit(W, t, P, api, 1 + (P.up.pick ? 1 : 0) + (P.buffs.drill ? 2 : 0)); hit = true; } }
    else if (t.k === 'spider') { if (t.st !== 'up' && D2(t.x, t.y, sx, sy) < (reach + 0.4) ** 2) { spiderHit(W, t, api, 1 + (P.up.pick ? 1 : 0)); hit = true; } }
    else if (t.k === 'chimes' && t.st !== 'done') {
      for (let i = 0; i < 3; i++) if (!hit && Math.abs(t.xs[i] - sx) < 0.75 && sy > t.y - 0.3 && sy < t.y + 2) { hit = true; ringChime(W, t, i, api); }
    }
  }
  return hit;
}
function ringChime(W, t, i, api) {
  if (t.st === 'show') { t.st = 'play'; t.prog = 0; }
  t.lit = i; t.litT = 0.5; t.idle = 0;
  const good = t.seq[t.prog] === i;
  api.ev(W, 'chime', { x: t.xs[i], y: t.y + 0.9, i, hit: true });
  if (t.st !== 'play') { t.st = 'play'; t.prog = 0; }
  if (!good) { t.prog = 0; t.st = 'wrong'; t.t = 0; api.ev(W, 'chimebad', { x: t.x, y: t.y + 1 }); return; }
  if (++t.prog >= t.seq.length) {
    t.st = 'done'; t.t = 0; W.tally.chime++;
    const v = 800 + 200 * Math.min(4, W.biome), pts = api.addScore(W, v); W.purse += v;
    for (const x of t.xs) spill(W, x, t.y + 1, 2, 120, 6);
    gemDrop(W, t.x, t.y + 1);
    api.ev(W, 'chimedone', { x: t.x, y: t.y + 1.2, v: pts });
  }
}
function ratHit(W, t, P, api, n) {
  t.hp--; t.cd = 0.45; t.st = 'run'; t.stun = 0.35;
  spill(W, t.x, t.y, n, 70 + 15 * Math.min(4, W.biome), 6);
  api.ev(W, 'rathit', { x: t.x, y: t.y + 0.4 });
  if (t.hp <= 0) {
    t.st = 'gone'; t.t = 0; W.tally.rat++; api.addScore(W, 400);
    gemDrop(W, t.x, t.y); spill(W, t.x, t.y, 4, 110, 7);
    api.ev(W, 'ratrobbed', { x: t.x, y: t.y + 0.4 });
  }
}
// a chest that is not a chest
function mimicHit(W, t, P, api, n) {
  if (t.st === 'idle') { t.st = 'wake'; t.t = 0.2; api.ev(W, 'mimicwake', { x: t.x, y: t.y + 0.5 }); }
  t.hp -= n; t.stun = 0.35; t.vx = (t.x > P.x ? 1 : -1) * 2.6; t.vy = 2.4; t.air = true; api.ev(W, 'mimichit', { x: t.x, y: t.y + 0.4 });
  if (t.hp <= 0) { t.st = 'gone'; t.t = 0; W.tally.mimic++; const pts = api.addScore(W, 800, t.x, t.y); spill(W, t.x, t.y + 0.2, 9, 110 + 20 * Math.min(4, W.biome), 7); gemDrop(W, t.x, t.y + 0.2); api.ev(W, 'mimicdead', { x: t.x, y: t.y + 0.4, v: pts }); }
}
function spiderHit(W, t, api, n) {
  t.hp -= n; api.ev(W, 'spiderhit', { x: t.x, y: t.y }); if (t.hp > 0) { t.st = 'climb'; t.t = 0; return; }
  t.st = 'gone'; t.t = 0; W.tally.spider++; W.stats.kills++; api.addScore(W, 300, t.x, t.y); spill(W, t.x, t.y, 4, 60 + 12 * Math.min(4, W.biome), 4); api.ev(W, 'spiderdead', { x: t.x, y: t.y });
}
// dynamite nearby
export function blastThings(W, x, y, r, api) {
  if (!W.things) return;
  for (const t of W.things) {
    if (t.st === 'gone' || D2(t.x, t.y + 0.4, x, y) > r * r * 1.15) continue;
    if (BREAKS[t.k]) smash(W, t, 'blast', api);
    else if (t.k === 'geode') crack(W, t, api);
    else if (t.k === 'tnt') { if (t.st === 'idle') lightTnt(W, t, api, 0.18); else t.t = Math.min(t.t, 0.1); }
    else if (t.k === 'rat') ratHit(W, t, W.players[0], api, 5);
    else if (t.k === 'snowman') snowmanHit(W, t, api, 9);
    else if (t.k === 'mimic') mimicHit(W, t, W.players[0], api, 4);
    else if (t.k === 'boulder' && t.st !== 'warn') { t.turns = 9; t.st = 'gone'; t.t = 0; api.ev(W, 'boulderend', { x: t.x, y: t.y + 0.85, how: 'cut', clean: false, v: 0 }); }
    else if (t.k === 'spider') spiderHit(W, t, api, 3);
    else if (t.k === 'cart' && t.st === 'idle') { t.st = 'roll'; t.dir = t.x > x ? 1 : -1; t.v = 3; W.tally.cart++; }
  }
}
// the floor under it was dug away
export function loosen(W, x, y) {
  if (!W.things) return;
  for (const t of W.things) if ((BREAKS[t.k] || t.k === 'geode' || t.k === 'tnt' || t.k === 'gift' || t.k === 'sniff' || (t.k === 'cart' && t.st !== 'roll') || t.k === 'rat' || (t.k === 'critter' && t.mv !== 'flutter') || (t.k === 'mimic' && t.st === 'idle')) && t.st !== 'gone' && !t.fall && Math.floor(t.x) === x && Math.floor(t.y + 0.01) - 1 === y) { t.fall = true; t.vy = 0; }
}
// lit lanterns keep pale shades off
export const lampNear = (W, x, y, r) => { if (W.things) for (const t of W.things) if ((t.k === 'lamp' && t.lit && D2(t.x, t.y + 1.4, x, y) < r * r) || (t.k === 'miner' && t.st === 'follow' && W.mate === 'fiddle' && D2(t.x, t.y + 1, x, y) < 20)) return true; return false; };

// ------------------------------------------------------------------ what USE would do right now
export function findPrompt(W, P) {
  if (P.dead || P.inCage || P.ride || W.clear || P.state === 'climb') return null;
  let best = null, bd = 9;
  const offer = (x, y, r, o) => { const dx = Math.abs(P.x - x), dy = Math.abs(P.y - y); if (dx < r && dy < 1.2 && dx + dy < bd) { bd = dx + dy; best = { x, y, ...o }; } };
  for (const t of W.things) {
    if (t.st === 'gone') continue;
    if (t.k === 'chute' && t.st === 'idle') offer(t.x - 0.9, t.y, 1.5, { id: t.id, k: 'chute', text: 'PULL THE LEVER' });
    else if (t.k === 'cart' && t.st === 'idle') offer(t.x, t.y, 1.3, { id: t.id, k: 'cart', text: 'PUSH THE CART' });
    else if (t.k === 'xtree' && t.st === 'idle') offer(t.x, t.y, 1.7, { id: t.id, k: 'xtree', text: W.gifts >= FROZEN.tree ? 'LIGHT THE GREAT TREE' : `THE GREAT TREE · ${W.gifts}/${FROZEN.tree} GIFTS` });
    else if (t.k === 'cups' && t.st === 'idle') offer(t.x, t.y, 1.5, { id: t.id, k: 'cups', text: `${t.n ? 'ONE MORE, FASTER' : 'PLAY THE CUP GAME'} · WIN ${cupPrize(t, Math.min(4, W.biome))}` });
    else if (t.k === 'cups' && t.st === 'pick') { for (let i = 0; i < 3; i++) offer(slotX(t, i), t.y, 0.6, { id: t.id, k: 'cup', i, text: 'THIS CUP' }); }
    else if (t.k === 'zip' && !P.zip) offer(t.x, t.y, 1.0, { id: t.id, k: 'zip', text: 'RIDE THE LINE' });
    else if (t.k === 'idol' && t.st === 'idle') offer(t.x, t.y, 1.2, { id: t.id, k: 'idol', text: 'TAKE THE IDOL' });
    else if (t.k === 'drill' && t.st === 'idle' && t.fuel > 0) offer(t.x, t.y, 1.7, { id: t.id, k: 'drill', text: 'DRIVE THE STEAM DRILL' });
    else if (t.k === 'shrine' && t.n < 3) offer(t.x, t.y, 1.2, { id: t.id, k: 'shrine', text: 'LEAVE AN OFFERING', cost: 300 * (t.n + 1) });
    else if (t.k === 'trader') { for (let i = 0; i < 3; i++) { const w = t.wares[i]; if (!w.sold) offer(w.x, t.y, 0.72, { id: t.id, k: 'ware', i, text: 'BUY ' + WARES[w.k].name, cost: w.cost }); } }
    else if (t.k === 'rod' && t.left > 0) offer(t.x, t.y, 1.2, { id: t.id, k: 'rod', text: t.st === 'idle' ? 'CAST A LINE' : t.st === 'bite' ? 'PULL!' : 'WAIT FOR A BITE…', hot: t.st === 'bite' });
    else if (t.k === 'miner' && t.st === 'wait') offer(t.x, t.y, 1.7, { id: t.id, k: 'miner', text: 'FOLLOW ME!' });
    else if (t.k === 'bell' && t.st === 'idle') offer(t.x, t.y, 1.2, { id: t.id, k: 'bell', text: 'RING FOR A GOLD RUN' });
    else if (t.k === 'chimes' && t.st === 'play') offer(t.x, t.y, 2.6, { id: t.id, k: 'chimes', text: 'HEAR THE TUNE AGAIN' });
  }
  if (!best && !W.things.some((t) => t.k === 'cups' && t.st !== 'idle' && t.st !== 'done')) for (const t of W.things) if (t.k === 'dog' && !t.pet && t.calm > 1.1 && t.st === 'follow') offer(t.x, t.y, 1.5, { id: t.id, k: 'dog', text: 'GOOD DOG!' });
  if (W.camps) for (const c of W.camps) if (c.lit && !c.stew) offer(c.x, c.y, 1.5, { id: c.id, k: 'camp', text: 'COOK A STEW' });
  return best;
}
export function useThing(W, P, api) {
  const q = findPrompt(W, P);
  if (!q) return false;
  const pay = (n) => { if (W.purse < n) { api.ev(W, 'poor', { x: q.x, y: q.y + 1.4, need: n - W.purse }); return false; } W.purse -= n; W.stats.spent = (W.stats.spent || 0) + n; return true; };
  if (q.k === 'camp') { const c = W.camps.find((x) => x.id === q.id); c.stew = true; W.tally.stew++; giveBuff(W, P, pickOf(W, BUFF_KEYS), api, c.x, c.y + 1); P.hp = Math.min(P.maxHp, P.hp + 1); api.ev(W, 'stew', { x: c.x, y: c.y + 0.6 }); return true; }
  const t = W.things.find((x) => x.id === q.id);
  if (q.k === 'chute') { t.st = 'pour'; t.t = 0; t.n = 0; W.tally.chute++; api.ev(W, 'lever', { x: t.x - 0.9, y: t.y + 0.8 }); }
  if (q.k === 'miner') {
    t.st = 'follow'; t.tr = []; t.t = 0; W.mate = FOLK[t.who][1]; api.addScore(W, 500, t.x, t.y); if (W.mate === 'scout') W.mapAll = true;
    api.ev(W, 'minerjoin', { x: t.x, y: t.y + 1.2, who: t.who });
  }
  if (q.k === 'bell') {
    t.st = 'run'; t.t = t.lim; t.n = 0; t.sw = 1; for (const [x, y] of t.run) W.loot.push({ id: W.uid++, k: 'gold', x, y, v: 60 + 10 * Math.min(4, W.biome), got: false, fly: false, ex: 1, bell: t.id });
    api.ev(W, 'bellring', { x: t.x, y: t.y + 1.7, n: t.run.length, lim: t.lim });
  }
  if (q.k === 'dog') { t.pet = 1; t.calm = 0; const h = P.hp < P.maxHp; if (h) P.hp++; else P.oil = Math.min(P.oilMax, P.oil + 15); api.ev(W, 'dogpet', { x: t.x, y: t.y + 0.7, heal: h, coat: t.coat }); }
  if (q.k === 'xtree') lightTree(W, t, P, api);
  if (q.k === 'cups') dealCups(W, t, (n) => ti(W, n), api);
  if (q.k === 'cup') guessCup(W, t, q.i, Math.min(4, W.biome), api);
  if (q.k === 'zip') startZip(W, P, t, api);
  if (q.k === 'idol') {
    t.st = 'empty'; t.t = 0; W.tally.idol++; const v = 1200 + 300 * Math.min(4, W.biome), pts = api.addScore(W, v, t.x, t.y + 1.4); W.purse += v; W.stats.gold += v;
    // it comes down behind you, on the short side of the gallery
    let bx = t.x; for (let k = 1; k <= 7 && clearRun(W.M, t.x, t.x - t.dir * k, t.y); k++) bx = t.x - t.dir * (k - 0.5); let top = t.y + 2; while (top < t.y + 9 && !solidT(W.M, Math.floor(bx), Math.floor(top))) top++;
    W.things.push({ id: W.uid++, k: 'boulder', x: bx, y: top - 1.8, y0: top, st: 'warn', t: 0, dir: t.dir, vx: 0, vy: 0, ang: 0, turns: 0, cd: 0, hitP: 0 });
    api.ev(W, 'idol', { x: t.x, y: t.y + 1.4, v: pts, bx, by: top });
  }
  if (q.k === 'drill') { t.st = 'ride'; t.f = null; t.fall = false; t.v = 0; t.vy = 0; t.jh = true; t.bl = 0; P.ride = t.id; api.ev(W, 'drillgo', { x: t.x, y: t.y + 0.8 }); }
  if (q.k === 'cart') { t.st = 'roll'; t.dir = Math.abs(P.x - t.x) > 0.25 ? (t.x > P.x ? 1 : -1) : P.face; t.v = 1.2; W.tally.cart++; api.ev(W, 'cartgo', { x: t.x, y: t.y + 0.4 }); }
  if (q.k === 'chimes') { t.st = 'show'; t.t = -0.2; t.step = -1; t.prog = 0; }
  if (q.k === 'rod') {
    if (t.st === 'idle') { t.st = 'cast'; t.t = tr(W, 1.3, 3.4); api.ev(W, 'cast', { x: t.wx, y: t.y - 0.1 }); }
    else if (t.st === 'cast') { t.st = 'idle'; api.ev(W, 'nobite', { x: t.wx, y: t.y }); }
    else if (t.st === 'bite') {
      const id = weighted(W, [30, 22, 16, 11, 14, 5]), f = FISH[id]; t.st = 'idle'; t.left--;
      W.tally.fish++; const fv = Math.round(f[3] * paid(W)); W.found.push({ kind: 'fish', id }); const pts = api.addScore(W, fv); W.purse += fv;
      api.ev(W, 'fish', { x: t.wx, y: t.y + 0.3, tx: t.x, id, v: pts });
    }
  }
  if (q.k === 'shrine') {
    if (!pay(q.cost)) return true;
    t.n++; t.t = 0; W.tally.shrine++;
    const w = [P.hp < P.maxHp ? 4 : 0, P.oil < P.oilMax * 0.6 ? 3 : 0, 3, 3, 2, 1.2]; let text;
    switch (weighted(W, w)) {
      case 0: P.hp = P.maxHp; text = 'YOUR WOUNDS CLOSE'; break;
      case 1: P.oil = P.oilMax; text = 'YOUR LAMP FILLS ITSELF'; break;
      case 2: P.dyn = Math.min(P.dynMax, P.dyn + 2); P.flares = Math.min(P.flareMax, P.flares + 2); text = 'DYNAMITE AND FLARES AT YOUR FEET'; break;
      case 3: giveBuff(W, P, pickOf(W, BUFF_KEYS), api, t.x, t.y + 1.5); text = 'STRENGTH FLOWS INTO YOU'; break;
      case 4: spill(W, t.x, t.y + 1.4, 9, 130, 8); text = 'THE MOUNTAIN PAYS YOU BACK'; break;
      default: P.helmet++; text = 'A HARD HAT, FROM NOWHERE';
    }
    api.ev(W, 'shrine', { x: t.x, y: t.y + 1.2, text });
  }
  if (q.k === 'ware') {
    const w = t.wares[q.i];
    if ((w.k === 'heart' && P.hp >= P.maxHp) || (w.k === 'dyn' && P.dyn >= P.dynMax) || (w.k === 'flare' && P.flares >= P.flareMax) || (w.k === 'oil' && P.oil >= P.oilMax - 1) || (w.k === 'map' && (W.mapFound || !W.finds.some((f) => f.kind === 'cache' && !f.got)))) { api.ev(W, 'noneed', { x: q.x, y: q.y + 1.4 }); return true; }
    if (!pay(w.cost)) return true;
    w.sold = true; W.tally.wares++;
    if (w.k === 'oil') P.oil = Math.min(P.oilMax, P.oil + 50);
    if (w.k === 'dyn') P.dyn = Math.min(P.dynMax, P.dyn + 2);
    if (w.k === 'flare') P.flares = Math.min(P.flareMax, P.flares + 2);
    if (w.k === 'heart') P.hp = Math.min(P.maxHp, P.hp + 2);
    if (w.k === 'hat') P.helmet++;
    if (w.k === 'map') W.mapFound = true;
    if (w.k === 'buff') giveBuff(W, P, pickOf(W, BUFF_KEYS), api, w.x, t.y + 1);
    if (w.k === 'geode') crack(W, { x: w.x, y: t.y + 0.6, sp: Math.min(4, W.biome) * 3 + weighted(W, [0.3, 0.35, 0.35]) }, api);
    api.ev(W, 'bought', { x: w.x, y: t.y + 1, what: w.k });
  }
  W.prompt = findPrompt(W, P);
  return true;
}

// ------------------------------------------------------------------ a miner on your heels
// They retrace your own steps a little way behind, so anywhere you can go they can go: up ladders, over gaps, through the
// hole you just blew. Nothing hurts them. t.md is what they are doing: 0 on foot, 1 climbing, 2 swimming, 3 in the air.
function stepMiner(W, t, P, dt, api) {
  const X = W.exitCage, home = X && X.state === 'down';
  t.t += dt; t.cd = Math.max(0, t.cd - dt);
  if (t.st === 'lift') { t.x += (W.M.exit.x - 0.62 - t.x) * Math.min(1, dt * 6); t.y = X.y; t.vx = t.vy = 0; t.md = 0; t.face = 1; return; }
  if (home) { t.st = 'lift'; t.t = 0; W.tally.rescue++; const v = 1500 + 250 * Math.min(4, W.biome), pts = api.addScore(W, v); W.purse += v; W.found.push({ kind: 'miner', id: t.who }); api.ev(W, 'rescued', { x: W.M.exit.x, y: W.M.exit.y + 1.4, who: t.who, v: pts }); return; }
  if (P.dead || P.inCage) { t.vx = t.vy = 0; return; }
  const tr = t.tr, mode = P.state === 'climb' ? 1 : P.inWater ? 2 : P.ground ? 0 : 3, L = tr.length ? tr[tr.length - 1] : null;
  if (L && D2(L[0], L[1], P.x, P.y) > 9) { tr.length = 0; t.x = P.x; t.y = P.y; api.ev(W, 'minerhop', { x: t.x, y: t.y + 0.8 }); }   // (you came back at a camp: so do they)
  if (!L || D2(L[0], L[1], P.x, P.y) > 0.06 || L[2] !== mode) tr.push([Math.round(P.x * 1000) / 1000, Math.round(P.y * 1000) / 1000, mode]);
  const lag = tr.length * 0.25, x0 = t.x, y0 = t.y;
  let go = lag > 1.7 || (t.md === 3 && tr.length) ? Math.min(11, 3.2 + Math.max(0, lag - 1.7) * 1.8) * dt : 0;
  while (go > 0 && tr.length) { const q = tr[0], dx = q[0] - t.x, dy = q[1] - t.y, d = Math.hypot(dx, dy); if (d <= go) { t.x = q[0]; t.y = q[1]; t.md = q[2]; tr.shift(); go -= d + 1e-4; } else { t.x += dx / d * go; t.y += dy / d * go; go = 0; } }
  t.vx = (t.x - x0) / dt; t.vy = (t.y - y0) / dt;
  if (Math.abs(t.vx) > 0.4) t.face = t.vx > 0 ? 1 : -1; else if (!t.vy && Math.abs(P.x - t.x) > 0.4) t.face = P.x > t.x ? 1 : -1;
  // what their trade does for you
  const say = (text) => api.ev(W, 'minerhelp', { x: t.x, y: t.y + 1.2, who: t.who, text });
  if (t.cd > 0) return;
  if (W.mate === 'medic' && P.hp < P.maxHp) { P.hp++; t.cd = 40; say('Hold still. There.'); }
  else if (W.mate === 'powder' && P.dyn < P.dynMax) { P.dyn++; t.cd = 38; say('Here. Mind the short end.'); }
  else if (W.mate === 'brawn' && W.n % 6 === 0) {
    for (const b of W.bats) if (b.st !== 'dead' && b.st !== 'hang' && D2(b.x, b.y, t.x, t.y + 1.1) < 3.2) { api.killBat(W, b, P); t.cd = 3; t.hit = 0.34; return; }
    for (const c of W.crawlers) if (!c.dead && D2(c.x, c.y, t.x, t.y) < 2.4) { c.dead = true; W.stats.kills++; api.addScore(W, LOOT.kill.crawler, c.x, c.y); api.ev(W, 'kill', { what: 'crawler', x: c.x, y: c.y + 0.3 }); t.cd = 3; t.hit = 0.34; return; }
  }
}
// ------------------------------------------------------------------ the boulder: rolls after you, over crates and beetles, turns at walls, and in the end cracks
function stepBoulder(W, t, P, dt, api) {
  const M = W.M, R = 0.85; t.t += dt; t.cd = Math.max(0, t.cd - dt);
  if (t.st === 'warn') { if (t.t > 0.95) { t.st = 'fall'; t.t = 0; api.ev(W, 'boulderdrop', { x: t.x, y: t.y + 1 }); } return; }
  const end = (how) => { t.st = 'gone'; t.t = 0; const clean = !t.hitP && !P.dead && how !== 'cut'; if (clean) { W.tally.outrun++; const v = 1000 + 250 * Math.min(4, W.biome), pts = api.addScore(W, v, P.x, P.y + 1); W.purse += v; t.v = pts; spill(W, t.x, t.y + 0.6, 6, 90, 7); } api.ev(W, 'boulderend', { x: t.x, y: t.y + R, how, clean, v: t.v || 0 }); };
  const cx = Math.floor(t.x), here = tileAt(M, cx, Math.floor(t.y + 0.1)); if (here === T.WATER || here === T.LAVA) return end('splash'); if (t.t > 14) return end('worn');
  t.vy -= PHYS.grav * dt; let ny = t.y + t.vy * dt; const fy = Math.floor(ny), under = solidT(M, cx, fy) || tileAt(M, cx, fy) === T.PLANK;
  if (under && t.vy <= 0 && Math.floor(t.y + 0.02) > fy) { ny = fy + 1; if (t.vy < -5) api.ev(W, 'boulderland', { x: t.x, y: ny, v: -t.vy }); t.vy = t.vy < -9 ? -t.vy * 0.22 : 0; if (t.st === 'fall') { t.st = 'roll'; t.t = 0; } t.gnd = true; } else t.gnd = false; t.y = ny;
  if (t.st !== 'roll') return;
  t.vx += Math.max(-7 * dt, Math.min(7 * dt, t.dir * 4.75 - t.vx)); const nx = t.x + t.vx * dt, s = Math.sign(t.vx) || t.dir, ax = Math.floor(nx + s * R * 0.9), ay = Math.floor(t.y + 0.3);
  if (solidT(M, ax, ay) || solidT(M, ax, ay + 1)) {
    if (t.gnd && solidT(M, ax, ay) && !solidT(M, ax, ay + 1) && !solidT(M, ax, ay + 2) && !solidT(M, cx, ay + 2)) { t.vy = 8.2; t.gnd = false; }              // one step up: it bounces over
    else if (t.gnd || !solidT(M, ax, ay) || t.vy < 0) { if (++t.turns > 2) return end('wall'); api.ev(W, 'boulderhit', { x: nx + s * R, y: t.y + R }); t.dir = -s; t.vx = -s * 1.6; }
  } else { t.ang -= (nx - t.x) / R; t.x = nx; }
  if (alive2(P) && t.cd <= 0 && D2(P.x, P.y + 0.75, t.x, t.y + R) < 1.4) { t.cd = 1.5; if (api.hurt(W, P, 1, 'a rolling boulder', t.x, t.y)) t.hitP = 1; }
  for (const o of W.things) { if (o === t || o.st === 'gone' || D2(o.x, o.y + 0.4, t.x, t.y + R) > 1.7) continue; if (BREAKS[o.k]) smash(W, o, 'cart', api); else if (o.k === 'tnt') lightTnt(W, o, api, 0.3); else if (o.k === 'mimic') mimicHit(W, o, P, api, 4); else if (o.k === 'snowman') snowmanHit(W, o, api, 9); else if (o.k === 'geode') crack(W, o, api); }
  for (const c of W.crawlers) if (!c.dead && D2(c.x, c.y + 0.3, t.x, t.y + R) < 1.5) { c.dead = true; W.stats.kills++; api.addScore(W, LOOT.kill.crawler, c.x, c.y); api.ev(W, 'kill', { what: 'crawler', x: c.x, y: c.y + 0.3 }); }
  t.gr = (t.gr || 0) - dt; if (t.gr <= 0 && t.gnd) { t.gr = 0.2; api.ev(W, 'boulderroll', { x: t.x, y: t.y }); }
}
const alive2 = (P) => !P.dead && !P.inCage;
// ------------------------------------------------------------------ the mine dog: runs in your footsteps, rides on your back up ladders and through
// water, fetches gold that lies near, digs where something is buried, and growls at what is not what it seems
function clearRun(M, x0, x1, y) {
  const a = Math.floor(Math.min(x0, x1)), b = Math.floor(Math.max(x0, x1)), fy = Math.floor(y + 0.05);
  for (let x = a; x <= b; x++) { const t = tileAt(M, x, fy), u = tileAt(M, x, fy - 1); if (solidT(M, x, fy) || t === T.SPIKES || t === T.WATER || t === T.LAVA || !(solidT(M, x, fy - 1) || u === T.PLANK || u === T.LADDER) || u === T.CRUMBLE) return false; }
  return true;
}
function stepDog(W, t, P, dt, api) {
  const M = W.M, X = W.exitCage; t.t += dt; t.calm = Math.abs(P.vx) < 0.3 && P.ground && !P.pickT && Math.abs(P.x - t.x) < 1.6 ? (t.calm || 0) + dt : 0;
  if (X && X.state === 'down') { t.st = 'lift'; t.x += (M.exit.x + 0.62 - t.x) * Math.min(1, dt * 6); t.y = X.y; t.vx = 0; t.face = -1; return; }
  if (P.inCage) { t.st = 'cage'; t.x = P.x - 0.62; t.y = P.y; t.face = 1; return; }
  if (P.dead) { t.vx = t.vy = 0; return; }
  if (t.st === 'cage') { t.st = 'follow'; t.tr.length = 0; }
  const hop = () => { t.st = 'follow'; t.tr.length = 0; t.x = P.x - P.face * 0.4; if (solidT(M, Math.floor(t.x), Math.floor(P.y + 0.1))) t.x = P.x; t.y = P.y; t.md = 0; };
  // on your back: ladders, ropes, water, long jumps
  const up = P.state === 'climb' || P.inWater, d2 = D2(t.x, t.y, P.x, P.y);
  if (t.st === 'pack') {
    const k = Math.min(1, dt * 14); t.x += (P.x - P.face * (P.state === 'climb' ? 0 : 0.24) - t.x) * k; t.y += (P.y + 0.92 - t.y) * k; t.face = P.face; t.vx = P.vx;
    t.off = !up && P.ground ? (t.off || 0) + dt : 0; if (t.off > 0.12) { hop(); api.ev(W, 'doghop', { x: t.x, y: t.y }); } return;
  }
  const carry = t.has ? W.loot.find((l) => l.id === t.has && !l.got) : null; if (!carry) t.has = 0;
  const x0 = t.x, y0 = t.y, runTo = (x, sp) => { const dx = x - t.x, s = Math.min(Math.abs(dx), sp * dt); t.x += Math.sign(dx) * s; return Math.abs(dx) - s < 0.05; };
  if (t.st === 'go' || t.st === 'dig') {
    const q = t.st === 'go' && t.gk === 'loot' ? W.loot.find((l) => l.id === t.goal && !l.got) : W.things.find((o) => o.id === t.goal && o.st !== 'gone');
    if (!q || D2(q.x, q.y, P.x, P.y) > 110 || (t.st === 'go' && t.t > 3)) t.st = 'back';
    else if (t.st === 'go') { if (runTo(q.x, 7.2)) { if (t.gk === 'loot') { t.has = q.id; t.st = 'back'; } else { t.st = 'dig'; t.t = 0; api.ev(W, 'dogfind', { x: t.x, y: t.y + 0.8, coat: t.coat }); } } }
    else {
      if (Math.floor(t.t / 0.24) !== Math.floor((t.t - dt) / 0.24)) api.ev(W, 'dogdig', { x: t.x + t.face * 0.35, y: t.y });
      if (t.t > 1.5) { q.st = 'gone'; q.t = 0; t.st = 'back'; t.t = 0; W.tally.dog++; const pts = api.addScore(W, 300, t.x, t.y); spill(W, t.x + t.face * 0.3, t.y + 0.2, 6, 80 + 18 * Math.min(4, W.biome), 6); if (trnd(W) < 0.45) gemDrop(W, t.x, t.y + 0.2); if (trnd(W) < 0.3) W.loot.push({ id: W.uid++, k: 'heart', x: t.x, y: t.y + 0.4, vx: tr(W, -1, 1), vy: 5, fly: true, got: false, t: 0 }); api.ev(W, 'dogfound', { x: t.x, y: t.y + 0.6, v: pts, coat: t.coat }); }
    }
    t.tr.length = 0;
  } else if (t.st === 'back') {
    t.tr.length = 0; if (Math.abs(P.y - t.y) < 0.6 && clearRun(M, t.x, P.x, t.y)) { if (runTo(P.x - Math.sign(P.x - t.x) * 0.5, 7.6)) { t.st = 'follow'; t.md = 0; } } else if (P.ground || up) { hop(); api.ev(W, 'doghop', { x: t.x, y: t.y }); }
  } else {
    const q0 = t.tr, L = q0.length ? q0[q0.length - 1] : null, mode = P.ground ? 0 : 3;
    if (up && d2 < 5) { t.st = 'pack'; t.off = 0; q0.length = 0; api.ev(W, 'doghop', { x: t.x, y: t.y }); return; }
    if ((L && D2(L[0], L[1], P.x, P.y) > 9) || d2 > 140) { hop(); return; }
    if (!L || D2(L[0], L[1], P.x, P.y) > 0.06) q0.push([Math.round(P.x * 1000) / 1000, Math.round(P.y * 1000) / 1000, up ? 1 : mode]);
    const lag = q0.length * 0.25; let go = lag > 1.0 || (t.md === 3 && q0.length) ? Math.min(13, 3 + Math.max(0, lag - 1) * 2.6) * dt : 0;
    while (go > 0 && q0.length) { const q = q0[0], dx = q[0] - t.x, dy = q[1] - t.y, d = Math.hypot(dx, dy); if (d <= go) { t.x = q[0]; t.y = q[1]; t.md = q[2]; q0.shift(); go -= d + 1e-4; } else { t.x += dx / d * go; t.y += dy / d * go; go = 0; } }
    if (t.md === 1 && up) { t.st = 'pack'; t.off = 0; q0.length = 0; return; }
    // anything worth running for?
    if (W.n % 24 === 0 && t.md === 0 && P.ground && !P.ride && lag < 5) {
      let b = null, bd = 7;
      for (const o of W.things) { if (o.k === 'sniff' && o.st !== 'gone' && Math.abs(o.y - t.y) < 0.6 && Math.abs(o.x - t.x) < bd && clearRun(M, t.x, o.x, t.y)) { b = o; t.gk = 'sniff'; bd = Math.abs(o.x - t.x); } else if (((o.k === 'mimic' && o.st === 'idle') || (o.k === 'spider' && o.st === 'up' && o.bot < t.y + 1)) && !t.seen.includes(o.id) && Math.abs(o.x - t.x) < 5 && Math.abs((o.k === 'mimic' ? o.y : o.bot) - t.y) < 2) { t.seen.push(o.id); t.grr = 1.3; t.face = o.x > t.x ? 1 : -1; api.ev(W, 'doggrowl', { x: t.x, y: t.y + 0.8, tx: o.x, what: o.k, coat: t.coat }); } }
      if (!b) for (const l of W.loot) if (!l.got && !l.fly && !l.bell && (l.k === 'gold' || l.k === 'gem') && Math.abs(l.y - t.y) < 0.75 && Math.abs(l.x - P.x) > 1.6 && Math.abs(l.x - t.x) < Math.min(bd, 5) && clearRun(M, t.x, l.x, t.y)) { b = l; t.gk = 'loot'; bd = Math.abs(l.x - t.x); }
      if (b) { t.goal = b.id; t.st = 'go'; t.t = 0; }
    }
  }
  t.grr = Math.max(0, (t.grr || 0) - dt); t.vx = (t.x - x0) / dt; t.vy = (t.y - y0) / dt;
  if (Math.abs(t.vx) > 0.4) t.face = t.vx > 0 ? 1 : -1; else if (t.st === 'follow' && !t.grr && Math.abs(P.x - t.x) > 0.4) t.face = P.x > t.x ? 1 : -1;
  if (carry && t.has) { carry.x = t.x + t.face * 0.42; carry.y = t.y + 0.12; carry.fly = false; }
}
// ------------------------------------------------------------------ step
// walk along a floor, turning at walls, gaps, spikes and water; returns true when it had to turn
function amble(W, t, sp, dt) {
  const M = W.M, nx = t.x + t.dir * sp * dt, ahead = Math.floor(nx + t.dir * 0.3), fy = Math.floor(t.y + 0.01), a = tileAt(M, ahead, fy), b = tileAt(M, ahead, fy - 1);
  if (solidT(M, ahead, fy) || a === T.SPIKES || a === T.WATER || a === T.LAVA || !(solidT(M, ahead, fy - 1) || b === T.PLANK || b === T.LADDER)) { t.dir = -t.dir; return true; }
  t.x = nx; return false;
}
function dropDown(W, t, dt) {
  const M = W.M; t.vy = (t.vy || 0) - PHYS.grav * dt;
  const ny = t.y + t.vy * dt, cx = Math.floor(t.x);
  const wet = t.k === 'gift' || t.k === 'sniff' ? tileAt(M, cx, Math.floor(ny)) : T.AIR;   // (nothing to collect may sink out of reach)
  if (solidT(M, cx, Math.floor(ny)) || wet === T.WATER || wet === T.LAVA || wet === T.SPIKES || ny < 1) { t.y = Math.floor(ny) + 1; t.fall = false; const v = t.vy; t.vy = 0; return v; }
  t.y = ny; return 0;
}
// ------------------------------------------------------------------ the steam drill: bores a tunnel two cells high, one column at a time
const openT = (t) => t === T.AIR || t === T.LADDER || t === T.ROPE || t === T.PLANK || t === T.CRUMBLE;
const boreable = (M, x, y) => { if (x < 1 || y < 1 || x >= M.w - 1 || y >= M.h - 1) return false; const t = tileAt(M, x, y); return openT(t) || ((t === T.SOFT || t === T.HARD || t === T.VEIN || t === T.GEMV || t === T.FOSSIL || t === T.ROCK) && !M.bed[y * M.w + x]); };
const holds = (M, x, y) => solidT(M, x, y) || tileAt(M, x, y) === T.PLANK || tileAt(M, x, y) === T.LADDER;
function boreColumn(W, t, my, api) {
  const M = W.M, c = t.head, n = c + t.dir, f = t.f[c], flat = t.f[c - t.dir] === undefined || t.f[c - t.dir] === f, up = my > 0.5 && flat ? 1 : my < -0.5 && flat ? -1 : 0;
  for (const s of up ? [up, 0, -up, 2] : flat ? [0, 1, -1, 2] : [0, 1, 2]) {   // as steered; blocked, it noses up or down by itself
    const fy = f + s, cells = [[n, fy], [n, fy + 1]]; if (s > 0) cells.push([c, f + 2]); if (s > 1) cells.push([c, f + 3]); if (s < 0) cells.push([n, fy + 2]);
    if (!cells.every(([x, y]) => boreable(M, x, y))) continue;
    let low = fy; while (low > fy - 14 && !holds(M, n, low - 1)) { low--; if (!openT(tileAt(M, n, low)) || low < 2) return false; }   // over a drop: down it goes, never into water, lava or spikes
    if (low <= fy - 14) return false;
    if (boreable(M, n, fy + 2) && !openT(tileAt(M, n, fy + 2)) && fy + 3 < M.h - 1 && tileAt(M, n, fy + 3) !== T.WATER) cells.push([n, fy + 2]);   // a little headroom where the rock allows
    if (api) for (const [x, y] of cells) if (solidT(M, x, y)) { api.breakTile(W, x, y, 'drill'); W.tally.bore++; t.hard = 0.32; }
    t.head = n; t.f[n] = low; return true;
  }
  return false;
}
// how many columns it could go this way from here (nothing is dug)
function runway(W, x, y, dir, max = 26) { const t = { dir, head: Math.floor(x), f: { [Math.floor(x)]: y } }; let n = 0; while (n < max && boreColumn(W, t, 0, null)) n++; return n; }
function stepDrill(W, t, P, dt, api) {
  const M = W.M, I = P.input;
  const off = (why) => { t.st = t.fuel > 0 ? 'idle' : 'spent'; t.v = 0; const y0 = t.y; t.y = t.f ? (t.f[Math.floor(t.x)] ?? Math.round(t.y)) : t.y; if (y0 > t.y + 0.3) { t.y = y0; t.fall = true; t.vy = 0; } P.ride = 0; P.x = t.x; P.y = t.y + 0.15; P.vx = -t.dir * 1.5; P.vy = why === 'jump' ? 8 : 4; P.ground = false; P.peakY = P.y; P.inv = Math.max(P.inv, 1); api.ev(W, 'drilloff', { x: t.x, y: t.y + 0.8, why }); };
  if (P.dead) { P.ride = 0; t.st = 'idle'; return; }
  t.fuel -= dt; if (t.fuel <= 0) return off('empty');
  if (I.jump && !t.jh) return off('jump'); t.jh = !!I.jump;
  const want = I.mx > 0.4 ? 1 : I.mx < -0.4 ? -1 : 0;
  if (!t.f || (want && want !== t.dir)) { if (want) t.dir = want; t.head = Math.floor(t.x); t.f = { [t.head]: Math.round(t.y) }; t.v *= 0.2; t.bl = 0; }
  let ok = true; for (let k = 0; k < 3 && ok && (Math.floor(t.x + t.dir * 1.8) - t.head) * t.dir > 0; k++) ok = boreColumn(W, t, I.my, api);
  t.hard = Math.max(0, (t.hard || 0) - dt);
  if (!ok) { t.v = 0; t.bl += dt; if (t.bl - dt <= 0) api.ev(W, 'drillstop', { x: t.x + t.dir * 1.7, y: t.y + 0.9 }); if (t.bl > 1.1) { t.dir = -t.dir; t.f = null; t.bl = 0; } }
  else { t.bl = 0; const top = t.hard > 0 ? 3.1 : 5; t.v += Math.max(-9 * dt, Math.min(6 * dt, top - t.v)); t.x += t.dir * t.v * dt; }
  if (t.f) {                                             // it follows the floor it cut: up the steps, down the drops
    const u = t.x - 0.5, i = Math.floor(u), h = t.f[Math.floor(t.x)] ?? t.y, a = t.f[i] ?? h, b = t.f[i + 1] ?? h, ty = Math.abs(a - b) <= 1 ? a + (b - a) * (u - i) : h;
    if (t.y > ty + 0.3 || (t.vy < 0 && t.y > ty)) { t.vy -= PHYS.grav * dt; t.y += t.vy * dt; if (t.y <= ty) { t.y = ty; if (t.vy < -7) api.ev(W, 'drillland', { x: t.x, y: t.y }); t.vy = 0; } } else { t.vy = 0; t.y += Math.max(-7 * dt, Math.min(7 * dt, ty - t.y)); }
  }
  P.x = t.x; P.y = t.y + 0.15; P.face = t.dir; P.peakY = P.y;
  t.gr = (t.gr || 0) - dt; if (t.gr <= 0) { t.gr = 0.17; api.ev(W, 'drillgrind', { x: t.x + t.dir * 1.6, y: t.y + 0.9, hard: t.hard > 0 }); }
  // whatever is in the way
  const fx = t.x + t.dir * 1.2, fy = t.y + 0.8, hit = (o, r = 1.15) => D2(o.x, o.y + 0.3, fx, fy) < r * r;
  for (const o of W.things) {
    if (o === t || o.st === 'gone' || !hit(o, 1.25)) continue;
    if (BREAKS[o.k]) smash(W, o, 'cart', api); else if (o.k === 'geode') crack(W, o, api); else if (o.k === 'tnt') lightTnt(W, o, api, 0.5); else if (o.k === 'rat' && o.cd <= 0) ratHit(W, o, P, api, 3);
    else if (o.k === 'mimic' && !(o.stun > 0)) mimicHit(W, o, P, api, 3); else if (o.k === 'spider' && o.st !== 'up') spiderHit(W, o, api, 3);
  }
  for (const c of W.crawlers) if (!c.dead && hit(c)) { c.dead = true; W.stats.kills++; api.addScore(W, LOOT.kill.crawler, c.x, c.y); api.ev(W, 'kill', { what: 'crawler', x: c.x, y: c.y + 0.3 }); }
  for (const b of W.bats) if (b.st !== 'dead' && hit(b)) api.killBat(W, b, P);
}
export function updateThings(W, dt, P, api) {
  if (!W.things) return;
  const M = W.M, alive = !P.dead && !P.inCage, px = P.x, py = P.y;
  for (const k in P.buffs) { P.buffs[k] -= dt; if (P.buffs[k] <= 0) { delete P.buffs[k]; api.ev(W, 'buffend', { b: k }); } }
  if (W.combo) { W.comboT -= dt; if (W.comboT <= 0) { if (W.combo >= 5) api.ev(W, 'streakend', { n: W.combo }); W.combo = 0; } }
  if (W.n % 6 === 0) W.prompt = findPrompt(W, P);
  if (W.n % 12 === 0) stepJobs(W, api, false);
  if (alive) magnetStep(W, P, dt);
  if (W.tremorT !== undefined && alive) {
    W.tremorT -= dt;
    if (W.tremorT <= 0) {
      W.tremorT = tr(W, 20, 32); api.ev(W, 'tremor', { x: px, y: py });
      for (let k = 0; k < 5; k++) { const x = Math.floor(px + tr(W, -6, 6)); let y = Math.floor(py) + 1; if (solidT(M, x, y)) continue; while (y < py + 9 && !solidT(M, x, y + 1)) y++; W.loot.push({ id: W.uid++, k: 'gold', x: x + 0.5, y: y + 0.4, vx: 0, vy: 0, v: 90, fly: true, got: false, t: -k * 0.12, ex: 1 }); }
    }
  }
  // the canary: which way is the nearest thing worth finding, and how close
  if (P.up.canary && W.n % 90 === 0 && alive && !W.isBoss) {
    let b = null, bd = 15 * 15;
    for (const f of W.finds) if (!f.got && f.kind !== 'wonder' && (f.kind !== 'cache' || W.mapFound)) { const d = D2(f.x, f.y, px, py); if (d < bd) { bd = d; b = f; } }
    W.canary = b ? { x: b.x, y: b.y, d: Math.sqrt(bd) } : null;
    if (b) api.ev(W, 'chirp', { x: px, y: py + 1.6, d: W.canary.d });
  }
  // a gilded creature pays out, however it went
  if (W.n % 6 === 0) for (const list of [W.crawlers, W.bats]) for (const c of list) if (c.gilt === 1 && (c.dead || c.st === 'dead')) {
    const gy = solidT(M, Math.floor(c.x), Math.floor(c.y + 0.5)) ? c.y - 0.5 : c.y + 0.2;   // (a bat hangs right under the rock)
    c.gilt = 2; W.tally.gilt++; spill(W, c.x, gy, 9, 130 + 25 * Math.min(4, W.biome), 7); gemDrop(W, c.x, gy); const pts = api.addScore(W, 1000, c.x, c.y); api.ev(W, 'gilt', { x: c.x, y: c.y + 0.5, v: pts });
  }
  for (const t of W.things) {
    if (t.st === 'gone') { t.t += dt; continue; }
    const dx = px - t.x, dy = py - t.y, near = alive && Math.abs(dx) < 12 && Math.abs(dy) < 9;
    if (t.fall) {
      const v = dropDown(W, t, dt);
      if (v < -7 && BREAKS[t.k]) smash(W, t, 'fall', api); else if (v < -7 && t.k === 'tnt') lightTnt(W, t, api, 0.3);
      continue;
    }
    switch (t.k) {
      case 'lamp':
        if (!t.lit && alive && Math.abs(dx) < 0.85 && dy > -0.8 && dy < 1.4) {
          t.lit = true; t.t = 0; W.tally.lamps++; api.addScore(W, 100); P.oil = Math.min(P.oilMax, P.oil + (hasPerk(P, 'lamplighter') ? 10 : 5));
          const all = W.things.every((o) => o.k !== 'lamp' || o.lit), n = W.things.reduce((a, o) => a + (o.k === 'lamp' && o.lit ? 1 : 0), 0), of = W.things.reduce((a, o) => a + (o.k === 'lamp' ? 1 : 0), 0);
          api.ev(W, 'lamplit', { x: t.x, y: t.y + 1.5, n, of });
          if (all && of > 2) { const v = W.levelEvent === 'lanterns' ? 3000 : 1200; const pts = api.addScore(W, v); W.purse += v; W.mapAll = true; api.ev(W, 'alllamps', { x: t.x, y: t.y + 1.5, v: pts }); }
        }
        break;
      case 'critter': {
        if (!near && Math.abs(dx) + Math.abs(dy) > 22) break;
        t.t += dt;
        const scared = alive && Math.abs(dx) < 3.2 && Math.abs(dy) < 2.2 && !hasPerk(P, 'gentle') && W.mate !== 'fiddle' && !(P.buffs.feather && t.mv === 'flutter');
        if (t.mv === 'flutter') {
          const sp = scared ? 2.7 : 0.9; if (scared) t.dir = dx > 0 ? -1 : 1;
          const nx = t.x + t.dir * sp * dt;
          if (Math.abs(nx - t.hx) > (scared ? 6 : 2.5) || solidT(M, Math.floor(nx + t.dir * 0.3), Math.floor(t.y))) t.dir = -t.dir; else t.x = nx;
          const ty = t.hy + 1.25 + Math.sin(t.t * 1.7 + t.ph) * 0.55;
          t.y += (ty - t.y) * Math.min(1, dt * 3);
        } else {
          const sp = t.mv === 'crawl' ? (scared ? 1.1 : 0.35) : t.mv === 'hop' ? (scared ? 3.1 : 1.6) : (scared ? 3.5 : 1.1);
          if (scared) { if (!t.scare) { t.scare = 1; t.dir = dx > 0 ? -1 : 1; api.ev(W, 'squeak', { x: t.x, y: t.y, sp: t.sp }); } t.wait = 0; } else t.scare = 0;
          if (t.wait > 0) t.wait -= dt;
          else {
            const turned = amble(W, t, sp, dt);
            if (turned && scared) { t.wait = 0.5; t.scare = 1; }
            else if (!scared && trnd(W) < dt * 0.5) { t.wait = tr(W, 0.6, 2.4); if (trnd(W) < 0.4) t.dir = -t.dir; }
          }
        }
        if (alive && Math.abs(px - t.x) < 0.75 && t.y > py - 0.6 && t.y < py + 1.9) {
          t.st = 'gone'; t.t = 0; W.tally.critter++; const v = Math.round(CRITTERS[t.sp][4] * paid(W)), pts = api.addScore(W, v); W.purse += v;
          W.found.push({ kind: 'critter', id: t.sp }); api.ev(W, 'critter', { x: t.x, y: t.y + 0.3, id: t.sp, v: pts });
        }
        break;
      }
      case 'rat': {
        t.cd = Math.max(0, t.cd - dt); t.t += dt;
        if (t.st === 'idle') { if (near && Math.abs(dx) < 6.5 && Math.abs(dy) < 2.5) { t.st = 'run'; t.dir = dx > 0 ? -1 : 1; api.ev(W, 'ratrun', { x: t.x, y: t.y }); } break; }
        t.run += dt; if (t.stun > 0) { t.stun -= dt; break; }
        if (amble(W, t, 3.7, dt)) t.stun = 0.45;
        if (Math.floor(t.run / 1.1) !== Math.floor((t.run - dt) / 1.1)) spill(W, t.x - t.dir * 0.4, t.y, 1, 45, 2.5);
        if (alive && Math.abs(dx) < 0.6 && Math.abs(dy) < 0.9 && t.cd <= 0) ratHit(W, t, P, api, 2);
        if (t.st !== 'gone' && t.run > 20) { t.st = 'gone'; t.t = 0; api.ev(W, 'ratgone', { x: t.x, y: t.y + 0.2 }); }
        break;
      }
      case 'gift': case 'snowman': stepWinter(W, t, P, dt, api); break;
      case 'boulder': stepBoulder(W, t, P, dt, api); break;
      case 'dog': stepDog(W, t, P, dt, api); break;
      case 'drill': if (t.st === 'ride') stepDrill(W, t, P, dt, api); break;
      case 'mimic': {
        t.t += dt; t.cd = Math.max(0, t.cd - dt); t.stun = Math.max(0, (t.stun || 0) - dt);
        if (t.st === 'idle') { if (alive && Math.abs(dx) < 1.45 && Math.abs(dy) < 1) { t.st = 'wake'; t.t = 0; t.dir = dx > 0 ? 1 : -1; api.ev(W, 'mimicwake', { x: t.x, y: t.y + 0.5 }); } break; }
        if (t.st === 'wake') { if (t.t > 0.55) { t.st = 'hunt'; t.t = 0; t.hop = 0; } if (!t.air) break; }
        if (t.air) {                                     // in the air: knocked back, or hopping after you
          const nx = t.x + t.vx * dt, fy = Math.floor(t.y + 0.05); if (solidT(M, Math.floor(nx + Math.sign(t.vx) * 0.4), fy)) t.vx = 0; else t.x = nx;
          if (dropDown(W, t, dt)) { t.air = false; t.vx = 0; api.ev(W, 'mimichop', { x: t.x, y: t.y }); }
        } else if ((t.hop -= dt) <= 0 && t.stun <= 0) {
          t.hop = 0.42; if (!near) { if (t.t > 12) { t.st = 'idle'; t.t = 0; } break; } t.t = Math.min(t.t, 6);
          t.dir = dx > 0 ? 1 : -1; const v = Math.min(3.5, 1.2 + Math.abs(dx) * 1.3), tx = Math.floor(t.x + t.dir * (v * 0.36 + 0.5)), fy = Math.floor(t.y + 0.01), ok = !solidT(M, tx, fy) && tileAt(M, tx, fy) === T.AIR && (solidT(M, tx, fy - 1) || solidT(M, tx, fy - 2)) && tileAt(M, tx, fy - 1) !== T.SPIKES;
          t.vx = ok ? t.dir * v : 0; t.vy = 4.4; t.air = true;
        }
        if (alive && t.cd <= 0 && t.stun <= 0 && Math.abs(dx) < 0.72 && dy > -1.2 && dy < 0.75) { t.cd = 1.6; if (api.hurt(W, P, 1, 'a hungry chest', t.x, t.y)) api.ev(W, 'mimicbite', { x: t.x, y: t.y + 0.5 }); }
        break;
      }
      case 'spider': {
        t.t += dt; t.cd = Math.max(0, t.cd - dt);
        if (t.st === 'up') { t.y = t.top - 0.5; if (alive && t.cd <= 0 && Math.abs(dx) < 1.05 && py < t.y - 1.5 && py > t.bot - 1.3) { t.st = 'warn'; t.t = 0; api.ev(W, 'spiderwarn', { x: t.x, y: t.y }); } break; }
        if (t.st === 'warn') { if (t.t > 0.55) { t.st = 'drop'; t.t = 0; t.ty = Math.max(t.bot + 0.75, Math.min(t.y, py + 0.8)); api.ev(W, 'spiderdrop', { x: t.x, y: t.y }); } break; }
        if (t.st === 'drop') { t.y -= 10.5 * dt; if (t.y <= t.ty) { t.y = t.ty; t.st = 'hang'; t.t = 0; } }
        else if (t.st === 'hang') { if (t.t > 1.4) { t.st = 'climb'; t.t = 0; } }
        else { t.y += 2.1 * dt; if (t.y >= t.top - 0.5) { t.st = 'up'; t.cd = 2.4; } }
        if (alive && t.cd <= 0 && Math.abs(dx) < 0.62 && Math.abs(py + 0.85 - t.y) < 0.95) { t.cd = 1.3; api.hurt(W, P, 1, 'a cave spider', t.x, t.y); }
        break;
      }
      case 'cups': stepCups(W, t, dt, Math.abs(dx) > 6 || Math.abs(dy) > 4, api); break;
      case 'chimes':
        if (t.litT > 0) { t.litT -= dt; if (t.litT <= 0) t.lit = -1; }
        if (t.st === 'idle') { if (alive && Math.abs(dx) < 4.2 && Math.abs(dy) < 2.5) { t.st = 'show'; t.t = -0.5; t.step = -1; } }
        else if (t.st === 'show') { t.t += dt; const s = Math.floor(t.t / 0.62); if (s > t.step && s < t.seq.length) { t.step = s; t.lit = t.seq[s]; t.litT = 0.45; api.ev(W, 'chime', { x: t.xs[t.lit], y: t.y + 0.9, i: t.lit }); } if (s >= t.seq.length) { t.st = 'play'; t.prog = 0; t.idle = 0; } }
        else if (t.st === 'wrong') { t.t += dt; if (t.t > 1.1) { t.st = 'show'; t.t = -0.2; t.step = -1; } }
        break;
      case 'chute':
        if (t.st === 'pour') { t.t += dt; while (t.n < 16 && t.t > 0.35 + t.n * 0.13) { t.n++; W.loot.push({ id: W.uid++, k: 'gold', x: t.x + 0.5 + tr(W, -0.15, 0.15), y: t.y + 2.1, vx: tr(W, -1.4, 2.2), vy: tr(W, 0, 1.5), v: 60 + 10 * Math.min(4, W.biome), fly: true, got: false, t: 0, ex: 1 }); api.ev(W, 'pour', { x: t.x + 0.5, y: t.y + 2 }); } if (t.n >= 16) t.st = 'empty'; }
        break;
      case 'cart':
        if (t.st === 'roll') {
          t.v = Math.min(7.5, t.v + 5 * dt); const x0 = t.x; t.roll = (t.roll || 0) + t.v * dt; const dir = t.dir;
          for (const o of W.things) if (BREAKS[o.k] && o.st !== 'gone' && Math.abs(o.x - t.x) < 0.95 && Math.abs(o.y - t.y) < 0.8) smash(W, o, 'cart', api); else if (o.k === 'tnt' && Math.abs(o.x - t.x) < 0.95 && Math.abs(o.y - t.y) < 0.8) lightTnt(W, o, api, 0.6);
          for (const c of W.crawlers) if (!c.dead && Math.abs(c.x - t.x) < 0.95 && Math.abs(c.y - t.y) < 0.9) { c.dead = true; W.stats.kills++; api.addScore(W, LOOT.kill.crawler); api.ev(W, 'kill', { what: 'crawler', x: c.x, y: c.y + 0.3 }); }
          const lead = Math.floor(t.x + dir * 0.75), fy = Math.floor(t.y + 0.01), under = tileAt(M, lead, fy - 1);
          const wall = solidT(M, lead, fy) || !(solidT(M, lead, fy - 1) || under === T.PLANK || under === T.LADDER) || tileAt(M, lead, fy) === T.SPIKES;
          if (wall) { t.st = 'spent'; t.t = 0; spill(W, t.x + dir * 0.2, t.y + 0.7, t.load, 70 + 12 * Math.min(4, W.biome), 6.5); api.ev(W, 'cartcrash', { x: t.x + dir * 0.7, y: t.y + 0.5 }); } else t.x = x0 + dir * t.v * dt;
        }
        break;
      case 'tnt': if (t.st === 'lit') { t.t -= dt; if (t.t <= 0) { t.st = 'gone'; t.t = 0; W.tally.smash++; api.explode(W, { x: t.x, y: t.y + 0.4 }, 2.6); } } break;
      case 'buff': t.t += dt; if (alive && Math.abs(dx) < 0.8 && t.y > py - 0.6 && t.y < py + 2) { t.st = 'gone'; t.t = 0; giveBuff(W, P, t.b, api, t.x, t.y); } break;
      case 'bounce':
        t.sq = Math.max(0, t.sq - dt * 2.5);
        if (alive && P.vy < -1.5 && Math.abs(dx) < 0.72 && py > t.y && py < t.y + 0.7) {
          P.vy = 15.4; P.soft = 1; P.ground = false; P.peakY = P.y; P.y = Math.max(P.y, t.y + 0.55); t.sq = 1; W.tally.bounce++; P.jumpHeld = true; P.boing = W.n;
          api.ev(W, 'bounce', { x: t.x, y: t.y + 0.5 });
          if (!t.paid) { t.paid = 1; for (let k = 0; k < 4; k++) W.loot.push({ id: W.uid++, k: 'gold', x: t.x, y: t.y + 1.4 + k * 0.7, v: 60, got: false, fly: false, ex: 1 }); }
        }
        break;
      case 'wisp': {
        t.t += dt;
        const d = Math.hypot(dx, py + 1 - t.y);
        if (t.st === 'idle') { t.y = t.hy + Math.sin(t.t * 1.6) * 0.18; if (alive && d < 2.8) { let b = null, bd = 1e9; for (const f of W.finds) if (!f.got && f.kind !== 'note' && f.kind !== 'cache') { const q = D2(f.x, f.y, t.x, t.y); if (q < bd) { bd = q; b = f; } } b = b || M.exit; t.gx = b.x; t.gy = (b.y || 0) + 1.2; t.st = 'lead'; api.ev(W, 'wisp', { x: t.x, y: t.y }); } break; }
        const gx = t.gx - t.x, gy = t.gy - t.y, l = Math.hypot(gx, gy), go = t.st === 'lead' && l > 0.6 && d < 8 ? 3.6 : 0;
        t.vx += ((l > 0.01 ? gx / l * go : 0) - t.vx) * Math.min(1, dt * 2.5); t.vy += ((l > 0.01 ? gy / l * go : 0) - t.vy) * Math.min(1, dt * 2.5);
        t.x += (t.vx + Math.cos(t.t * 1.9) * 0.4) * dt; t.y += (t.vy + Math.sin(t.t * 2.3) * 0.4) * dt;
        if (t.st === 'lead' && l <= 0.7) { t.st = 'there'; }
        if (t.st === 'there' && alive && d < 3) { t.st = 'gone'; t.t = 0; W.tally.wisp++; const pts = api.addScore(W, 500); W.purse += 500; api.ev(W, 'wispdone', { x: t.x, y: t.y, v: pts }); }
        break;
      }
      case 'miner':
        if (t.hit > 0) t.hit = Math.max(0, t.hit - dt);
        if (t.st === 'wait') { t.t += dt; if (near && Math.abs(dx) < 8 && Math.abs(dy) < 4) { t.face = dx > 0 ? 1 : -1; if (!t.call) { t.call = 1; api.ev(W, 'minercall', { x: t.x, y: t.y + 1.7, who: t.who }); } } }
        else stepMiner(W, t, P, dt, api);
        break;
      case 'bell':
        t.sw = Math.max(0, t.sw - dt * 0.6);
        if (t.st === 'run') {
          const s = Math.ceil(t.t); t.t -= dt; if (Math.ceil(t.t) !== s && t.t < 5 && t.t > 0) api.ev(W, 'belltick', { x: px, y: py, s: Math.ceil(t.t) });
          let left = 0; for (const l of W.loot) if (l.bell === t.id && !l.got) left++;
          t.n = t.run.length - left;
          if (!left) { t.st = 'won'; t.t = 0; W.tally.bell++; const v = 1000 + 250 * Math.min(4, W.biome), pts = api.addScore(W, v); W.purse += v; gemDrop(W, px, py + 1.2); gemDrop(W, px, py + 1.2); api.ev(W, 'bellwon', { x: px, y: py + 1, v: pts }); }
          else if (t.t <= 0) { t.st = 'idle'; t.t = 0; const tries = (t.tries = (t.tries || 0) + 1); W.loot = W.loot.filter((l) => l.bell !== t.id || l.got); if (tries >= 3) t.st = 'spent'; api.ev(W, 'belllost', { x: px, y: py + 1, n: t.n, of: t.run.length, left: 3 - tries }); }
        }
        break;
      case 'rod':
        if (t.st === 'cast' || t.st === 'bite') {
          t.t -= dt;
          if (Math.abs(dx) > 2.4 || Math.abs(dy) > 1.5 || !alive) { t.st = 'idle'; break; }
          if (t.t <= 0) { if (t.st === 'cast') { t.st = 'bite'; t.t = 0.95; api.ev(W, 'bite', { x: t.wx, y: t.y }); } else { t.st = 'idle'; api.ev(W, 'nobite', { x: t.wx, y: t.y }); } W.prompt = findPrompt(W, P); }
        }
        break;
      case 'sign': if (!t.read && alive && Math.abs(dx) < 1.1 && Math.abs(dy) < 1) { t.read = 1; api.ev(W, 'sign', { x: t.x, y: t.y + 1.4, text: t.text }); } break;
      case 'trader': if (!t.met && alive && Math.abs(dx) < 3.4 && Math.abs(dy) < 1.5) { t.met = 1; api.ev(W, 'mole', { x: t.x, y: t.y + 1.6, line: t.line }); } break;
      case 'shrine': t.t += dt; break;
    }
  }
}

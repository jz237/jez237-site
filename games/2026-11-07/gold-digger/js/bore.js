// The Big Drill: the rules. One steam machine, a mountain five hundred metres deep and eight minutes until the whistle.
// Bore down, fill the hold, fly home on the steam jets, sell, buy a better machine, go deeper. No drawing in here, so a
// whole shift can be worked headless (scripts/gold-digger/bore_check.mjs), with the driver at the bottom of this file.
// Cells are counted across (x) and DOWN (d, 0 = the first row under the grass); the machine itself lives in metres with y up:
// cell (x, d) fills x..x+1 and -d-1..-d. One cell reads as two metres on the depth gauge.
export const BW = 26, BD = 250, CELL_M = 2, SHIFT = 480, BAND = 50, HALF = 0.42;
export const C = { AIR: 0, ROCK: 1, HARD: 2, BED: 3, LAVA: 4, GAS: 5, STONE: 6, ORE: 10 };
export const YARD = [10, 16];                       // the workshop stands here: nobody digs under it
// w: how common in each of the five bands
export const ORES = [
  { k: 'coal', name: 'COAL', v: 0, col: 0x23242a, w: [10, 9, 8, 7, 6] },
  { k: 'copper', name: 'COPPER', v: 30, col: 0xd9773a, w: [20, 7, 1, 0, 0] },
  { k: 'silver', name: 'SILVER', v: 65, col: 0xd6dde6, w: [9, 16, 7, 1, 0] },
  { k: 'gold', name: 'GOLD', v: 130, col: 0xffc030, w: [3, 11, 14, 7, 2] },
  { k: 'amethyst', name: 'AMETHYST', v: 240, col: 0xa94dff, w: [0, 4, 11, 9, 3] },
  { k: 'emerald', name: 'EMERALD', v: 420, col: 0x2fe07a, w: [0, 1, 6, 11, 7] },
  { k: 'sapphire', name: 'SAPPHIRE', v: 700, col: 0x2f7dff, w: [0, 0, 2, 8, 10] },
  { k: 'ruby', name: 'RUBY', v: 1150, col: 0xff2f52, w: [0, 0, 0, 4, 9] },
  { k: 'diamond', name: 'DIAMOND', v: 2000, col: 0xd8f6ff, w: [0, 0, 0, 1.4, 5] },
  { k: 'ember', name: 'EMBERSTONE', v: 3600, col: 0xff6a14, w: [0, 0, 0, 0, 2.6] },
];
// the machine: six parts, five better ones of each
export const GEAR = [
  { k: 'bit', name: 'THE BIT', of: [1, 1.4, 1.95, 2.7, 3.7, 5], price: [300, 1000, 3200, 9000, 24000], say: ['Bores faster', 'Bores faster, and through ironstone', 'Bores faster', 'Bores faster', 'Rock is butter'] },
  { k: 'tank', name: 'COAL BUNKER', of: [32, 46, 66, 94, 130, 180], price: [250, 800, 2400, 6500, 16000], say: ['46 seconds of steam', '66 seconds of steam', '94 seconds of steam', '130 seconds of steam', 'Three minutes of steam'] },
  { k: 'hold', name: 'ORE HOLD', of: [8, 13, 20, 30, 44, 64], price: [250, 900, 2800, 7500, 19000], say: ['Room for 13', 'Room for 20', 'Room for 30', 'Room for 44', 'Room for 64'] },
  { k: 'jet', name: 'STEAM JETS', of: [5.2, 6.6, 8.2, 10, 12.2, 15], price: [300, 950, 2800, 7000, 17000], say: ['Home faster', 'Home faster', 'Home faster', 'Home faster', 'Like a cork from a bottle'] },
  { k: 'hull', name: 'ARMOUR', of: [100, 150, 215, 300, 410, 560], price: [250, 800, 2400, 6500, 15000], say: ['Half as tough again', 'Twice as tough', 'Three times as tough', 'Four times as tough', 'Laughs at boulders'] },
  { k: 'lamp', name: 'HEADLAMP', of: [4.6, 5.8, 7.2, 8.8, 10.6, 13], price: [200, 650, 1900, 5000, 12000], say: ['See further into the rock', 'See further into the rock', 'See further into the rock', 'See further into the rock', 'Turns night into day'] },
];
export const KIT = [
  { k: 'dyn', name: 'DYNAMITE', price: 120, max: 9, text: 'Clears rock, ironstone, gas and lava. Ore stays.' },
  { k: 'patch', name: 'REPAIR KIT', price: 220, max: 5, text: 'Mends sixty per cent of the armour on the spot.' },
  { k: 'winch', name: 'WINCH CALL', price: 350, max: 5, text: 'Hauls you up at once, load and all.' },
];
export const bandOf = (d) => Math.max(0, Math.min(4, Math.floor(d / BAND)));
export const metres = (y) => Math.max(0, Math.round((-y - 0.5 + HALF + 0.08) * CELL_M));
const mk = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const stat = (o, k) => GEAR.find((g) => g.k === k).of[o.lv[k]];
export const cell = (o, x, d) => (x < 0 || x >= BW || d >= BD ? C.BED : d < 0 ? C.AIR : o.g[d * BW + x]);
const solid = (c) => c !== C.AIR && c !== C.LAVA;
export const loadN = (o) => o.hold.reduce((a, b) => a + b, 0);
export const loadV = (o) => o.hold.reduce((a, n, i) => a + n * ORES[i].v, 0);

// ------------------------------------------------------------------ the mountain
export function makeBore({ seed = 1, shift = SHIFT } = {}) {
  const r = mk(seed), g = new Uint8Array(BW * BD).fill(C.ROCK), ents = [], put = (x, d, c) => { if (x >= 0 && x < BW && d >= 0 && d < BD) g[d * BW + x] = c; }, get = (x, d) => (x < 0 || x >= BW || d < 0 || d >= BD ? C.BED : g[d * BW + x]);
  const blob = (x, d, n, c, on = C.ROCK) => { for (let i = 0; i < n; i++) { if (get(x, d) === on) put(x, d, c); if (r() < 0.5) x += r() < 0.5 ? -1 : 1; else d += r() < 0.5 ? -1 : 1; } };
  for (let b = 0; b < 5; b++) {
    const top = b * BAND, d = () => top + Math.floor(r() * BAND), x = () => Math.floor(r() * BW), W = ORES.map((q) => q.w[b]), sum = W.reduce((a, q) => a + q, 0);
    for (let i = 0; i < 8 + b * 5; i++) blob(x(), Math.max(6, d()), 3 + Math.floor(r() * 5), C.HARD);
    for (let i = 0; i < 88; i++) { let t = r() * sum, k = 0; while ((t -= W[k]) > 0) k++; blob(x(), Math.max(1, d()), k > 6 ? 1 + Math.floor(r() * 2) : 2 + Math.floor(r() * 3), C.ORE + k); }
    for (let i = 0; i < (b ? 9 + b * 3 : 3); i++) { const q = x(), e = d(); if (e > 14 && get(q, e) === C.ROCK) put(q, e, C.GAS); }
    for (let i = 0; i < 12 + b * 2; i++) { const q = x(), e = d(); if (e > 4 && get(q, e) === C.ROCK) put(q, e, C.STONE); }
    if (b > 1) for (let i = 0; i < b * 5; i++) blob(x(), d(), 1 + Math.floor(r() * 3), C.LAVA);
    // hollows: somebody or something was here before
    for (let i = 0; i < 7; i++) {
      const cx = 3 + r() * (BW - 6), cd = top + 5 + (i + r()) * (BAND - 9) / 7, rx = 1.7 + r() * 2.4, ry = 1 + r() * 0.9; if (cd < 6 || cd > 236) continue;
      const x0 = Math.floor(cx), hot = b > 0 && r() < 0.22 + b * 0.06; let floor = 0;
      for (let e = Math.floor(cd - ry); e <= cd + ry; e++) for (let q = Math.floor(cx - rx); q <= cx + rx; q++) if (((q + 0.5 - cx) / rx) ** 2 + ((e + 0.5 - cd) / ry) ** 2 < 1.05) { put(q, e, C.AIR); if (q === x0) floor = Math.max(floor, e); }
      if (!floor) continue; for (let q = Math.floor(cx - rx); q <= cx + rx; q++) if (get(q, floor + 1) !== C.AIR && q >= 0 && q < BW) put(q, floor + 1, C.ROCK);
      if (hot) { for (let q = Math.floor(cx - rx); q <= cx + rx; q++) if (q !== x0 && get(q, floor) === C.AIR && get(q, floor - 1) === C.AIR) put(q, floor, C.LAVA); }
      const k = i === 0 ? 'relic' : i === 1 ? 'miner' : i === 2 ? 'fossil' : r() < 0.62 ? 'chest' : 'drum'; put(x0, floor, C.AIR); ents.push({ k, x: x0 + 0.5, d: floor, b, n: Math.floor(r() * 1e6) });
    }
  }
  // the bottom: a chamber walled in ironstone, and what everybody came for
  for (let e = 239; e < BD; e++) for (let q = 3; q < 23; q++) { const f = ((q + 0.5 - 13) / 8.6) ** 2 + ((e + 0.5 - 245.6) / 4.4) ** 2; if (f < 1 && e < 249) put(q, e, C.AIR); else if (f < 1.5) put(q, e, C.HARD); }
  for (let q = 0; q < BW; q++) put(q, 249, C.BED);
  for (let i = ents.length - 1; i >= 0; i--) if (ents[i].d > 236) ents.splice(i, 1);
  for (const [q, v] of [[6, 1500], [7, 1500], [8, 1500], [9, 1500], [10, 1500], [13, 12000], [16, 1500], [17, 1500], [18, 1500], [19, 1500]]) ents.push({ k: q === 13 ? 'lode' : 'nugget', x: q + 0.5, d: 248, b: 4, v });
  for (const e of ents) put(Math.floor(e.x), e.d, C.AIR);   // (a later hollow may have filled a find with rock or lava)
  for (let q = YARD[0]; q < YARD[1]; q++) put(q, 0, C.BED); for (let q = YARD[0] + 1; q < YARD[1] - 1; q++) put(q, 1, C.BED);
  // the first few rows by the yard: something to find at once, and nothing nasty
  for (let e = 0; e < 5; e++) for (let q = 0; q < BW; q++) { const c = get(q, e); if (c === C.GAS || c === C.STONE || c === C.HARD) put(q, e, C.ROCK); } for (const [q, e] of [[17, 2], [18, 2], [8, 3], [7, 3], [18, 5], [8, 6]]) if (get(q, e) !== C.AIR) put(q, e, C.ORE + 1);
  const stones = []; for (let i = 0; i < g.length; i++) if (g[i] === C.STONE) stones.push({ x: i % BW, d: Math.floor(i / BW), t: -1 });
  const lv = {}; for (const q of GEAR) lv[q.k] = 0;
  const o = { seed, r, g, ents, stones, falling: [], sticks: [], lv, kit: { dyn: 2, patch: 1, winch: 1 }, hold: ORES.map(() => 0), sold: ORES.map(() => 0), left: shift, t: 0, gold: 0, purse: 0, deep: 0, mile: 0, trips: 0, finds: 0, miners: 0, worms: 0, losses: 0, lode: false, over: '', overT: 0, hoist: null, worm: null, wormT: 26, best: 0, ev: [], dirty: [], held: {}, inv: 0 };
  o.rig = { x: 13, y: HALF, vx: 0, vy: 0, face: 'r', dig: null, ground: true, hp: 100, fuel: 32, home: true, jet: 0 };
  return o;
}
const setCell = (o, x, d, c) => { if (x < 0 || x >= BW || d < 0 || d >= BD) return; o.g[d * BW + x] = c; o.dirty.push([x, d]); };
export const digTime = (o, c, d) => { const b = Math.max(0, d) / BAND, t = 0.55 * (1 + 0.8 * b) / stat(o, 'bit'); return c === C.HARD ? t * 2.6 : c >= C.ORE ? t * 1.2 : t; };
export const canBore = (o, c) => solid(c) && c !== C.BED && (c !== C.HARD || o.lv.bit >= 2);
const say = (o, k, q = {}) => o.ev.push({ k, x: o.rig.x, y: o.rig.y, ...q });
function hurt(o, n, what) { const r = o.rig; if (o.hoist || o.over || r.hp <= 0) return; r.hp = Math.max(0, r.hp - n); say(o, 'hurt', { n, what }); if (r.hp <= 0) { say(o, 'wreck'); lift(o, 'wreck'); } }
function lift(o, why) { o.hoist = { why, t: 0 }; o.rig.dig = null; o.rig.vx = o.rig.vy = 0; o.worm = null; if (why !== 'winch') { o.losses++; } say(o, 'hoist', { why }); }
const pay = (o, v) => { o.gold += v; o.purse += v; };
// what is in the hold turns into gold. part: how much of its worth you are paid
function sell(o, part = 1) { const n = loadN(o), v = Math.round(loadV(o) * part); if (!n) return 0; const was = o.hold.slice(); if (part > 0) o.hold.forEach((q, i) => { o.sold[i] += q; }); o.hold.fill(0); if (v) { pay(o, v); o.trips++; o.best = Math.max(o.best, v); say(o, 'sold', { v, n, was, part }); } return v; }
function take(o, k, d) {
  if (k === 0) { const f = stat(o, 'tank'); o.rig.fuel = Math.min(f, o.rig.fuel + 5 + f * 0.05); say(o, 'coal'); return; }
  if (loadN(o) >= stat(o, 'hold')) { const low = o.hold.findIndex((n) => n > 0); if (low < 0 || ORES[low].v >= ORES[k].v) { say(o, 'full'); return; } o.hold[low]--; say(o, 'swap', { ore: k, low }); }
  o.hold[k]++; say(o, 'ore', { ore: k, n: loadN(o), d });
}
function blast(o, x, y, rad, dmg) {
  const cx = Math.floor(x), cd = Math.floor(-y); say(o, 'boom', { x, y, rad });
  for (let d = cd - 3; d <= cd + 3; d++) for (let q = cx - 3; q <= cx + 3; q++) { if (Math.hypot(q + 0.5 - x, -d - 0.5 - y) > rad) continue; const c = cell(o, q, d); if (c === C.ROCK || c === C.HARD || c === C.GAS || c === C.STONE || c === C.LAVA) setCell(o, q, d, C.AIR); }
  if (dmg && Math.hypot(o.rig.x - x, o.rig.y - y) < rad * 0.8) hurt(o, dmg, 'blast');
  if (o.worm && Math.hypot(o.worm.x - x, o.worm.y - y) < rad + 0.8) bite(o, 2);
}
function bite(o, n) { const w = o.worm; w.hp -= n; w.stun = 0.9; say(o, 'wormhit', { x: w.x, y: w.y }); if (w.hp <= 0) { const v = 700 * (1 + bandOf(-w.y)); pay(o, v); o.worms++; say(o, 'wormdie', { x: w.x, y: w.y, v, trail: w.trail.slice(0, 60) }); o.worm = null; o.wormT = 30 + o.r() * 25; } }
function finish(o) { const r = o.rig, x = Math.floor(r.x), d = Math.floor(-r.y), D = r.dig, c = cell(o, D.x, D.d); r.dig = null; void x; void d; setCell(o, D.x, D.d, C.AIR); say(o, 'dug', { c, x: D.x + 0.5, y: -D.d - 0.5 }); if (c >= C.ORE) take(o, c - C.ORE, D.d); else if (c === C.GAS) blast(o, D.x + 0.5, -D.d - 0.5, 1.7, 26 + bandOf(D.d) * 14); }

// ------------------------------------------------------------------ buying
export const priceOf = (o, k) => { const g = GEAR.find((q) => q.k === k); return g ? g.price[o.lv[k]] : (KIT.find((q) => q.k === k) || {}).price; };
export function buy(o, k) {
  const g = GEAR.find((q) => q.k === k), kit = KIT.find((q) => q.k === k), p = priceOf(o, k); if (!p || o.purse < p || (!g && !kit) || (kit && o.kit[k] >= kit.max)) return false;
  o.purse -= p; if (g) { o.lv[k]++; if (k === 'tank') o.rig.fuel = stat(o, 'tank'); if (k === 'hull') o.rig.hp = stat(o, 'hull'); } else o.kit[k]++; say(o, 'bought', { what: k }); return true;
}
export const atHome = (o) => o.rig.y >= HALF - 0.01 && o.rig.ground && !o.hoist && !o.over;

// ------------------------------------------------------------------ one tick. inp: { mx, my, dyn, patch, winch } (the last three act once per press)
export function stepBore(o, dt, inp = {}) {
  if (o.over) { o.overT += dt; return; }
  const r = o.rig, press = (k) => { const p = inp[k] && !o.held[k]; o.held[k] = !!inp[k]; return p; }; o.t += dt; o.left -= dt; o.inv = Math.max(0, o.inv - dt); r.jet = 0;
  const pDyn = press('dyn'), pPatch = press('patch'), pWinch = press('winch');
  for (const s of [60, 30, 10]) if (o.left <= s && o.left + dt > s) say(o, 'time', { s });
  if (o.left <= 0) { o.left = 0; const H = o.hoist, home = r.y >= HALF - 0.6 || (!!H && H.why === 'winch'); const v = sell(o, home ? 1 : H && H.why === 'wreck' ? 0 : 0.5); o.over = home ? 'home' : 'below'; o.hoist = null; o.worm = null; say(o, 'whistle', { home, v }); return; }
  if (o.hoist) {
    const H = o.hoist; H.t += dt; if (H.t < 2.3) return; const why = H.why; o.hoist = null; Object.assign(r, { x: 13, y: HALF, vx: 0, vy: 0, ground: true, dig: null }); if (why !== 'winch') o.left = Math.max(0.5, o.left - 15);
    sell(o, why === 'wreck' ? 0 : why === 'dry' ? 0.5 : 1); r.hp = Math.max(r.hp, why === 'wreck' ? stat(o, 'hull') : 0); r.fuel = Math.max(r.fuel, 1); say(o, 'up', { why }); return;
  }
  if (pPatch && o.kit.patch > 0 && r.hp < stat(o, 'hull')) { o.kit.patch--; r.hp = Math.min(stat(o, 'hull'), r.hp + stat(o, 'hull') * 0.6); say(o, 'patch'); }
  if (pWinch && o.kit.winch > 0 && r.y < -0.5) { o.kit.winch--; lift(o, 'winch'); return; }
  if (pDyn && o.kit.dyn > 0 && r.y < 0) { o.kit.dyn--; o.sticks.push({ x: r.x, y: r.y - 0.2, t: 1.4 }); say(o, 'stick'); }
  const mx = Math.abs(inp.mx || 0) > 0.3 ? inp.mx : 0, my = Math.abs(inp.my || 0) > 0.4 ? inp.my : 0;
  if (my < 0) r.face = 'd'; else if (mx) r.face = mx < 0 ? 'l' : 'r';
  let burn = 0.3;
  if (r.dig) {
    const D = r.dig; burn = 1; D.t += dt; const f = Math.min(1, D.t / D.dur); r.x = D.x0 + (D.x1 - D.x0) * f; r.y = D.y0 + (D.y1 - D.y0) * f; D.f = f; r.vx = r.vy = 0; if (f >= 1) { finish(o); r.ground = true; }
  } else {
    const run = 4.2 + o.lv.jet * 0.45, top = stat(o, 'jet'); r.vx += Math.max(-34 * dt, Math.min(34 * dt, mx * run - r.vx));
    if (my > 0 && r.fuel > 0) { r.vy = Math.min(top, r.vy + (22 + top * 1.6) * dt); r.jet = 1; burn = 1.2; } else r.vy = Math.max(-13.5, r.vy - 13 * dt);
    const hot = cell(o, Math.floor(r.x), Math.floor(-r.y)) === C.LAVA || cell(o, Math.floor(r.x), Math.floor(-(r.y - HALF))) === C.LAVA;
    if (hot) { o.hotT = (o.hotT || 0) - dt; r.vy = Math.max(r.vy, -2.4); if (o.hotT <= 0) { o.hotT = 0.4; hurt(o, 9 + bandOf(-r.y) * 4, 'lava'); if (o.hoist) return; } }
    // move, one axis at a time
    r.x += r.vx * dt; let wall = 0; { const s = Math.sign(r.vx); if (s) { const q = Math.floor(r.x + s * HALF); for (const yy of [r.y - HALF + 0.03, r.y + HALF - 0.03]) if (solid(cell(o, q, Math.floor(-yy)))) wall = s; if (wall) { r.x = s > 0 ? q - HALF - 0.0001 : q + 1 + HALF + 0.0001; r.vx = 0; } } }
    r.y += r.vy * dt; r.ground = false; { const s = Math.sign(r.vy) || -1, d = Math.floor(-(r.y + s * HALF)); let hit = false; for (const xx of [r.x - HALF + 0.03, r.x + HALF - 0.03]) if (solid(cell(o, Math.floor(xx), d))) hit = true; if (hit) { if (s < 0) { const v = -r.vy; r.y = -d + HALF; r.ground = true; if (v > 3) say(o, 'land', { v }); if (v > 10.6) hurt(o, (v - 10.6) * 9, 'fall'); if (o.hoist) return; } else r.y = -d - 1 - HALF; r.vy = 0; } }
    if (r.y > 7) { r.y = 7; r.vy = Math.min(0, r.vy); }
    // and bore: down when standing, or into the wall you are pushing against
    const cx = Math.floor(r.x), d = Math.floor(-r.y); let tx = null;
    if (my < 0 && r.ground) { if (solid(cell(o, cx, d + 1))) tx = [cx, d + 1]; else r.x += Math.max(-3 * dt, Math.min(3 * dt, cx + 0.5 - r.x)); }
    else if (mx && wall && r.y < HALF - 0.2) tx = [cx + Math.sign(mx), d];
    if (tx) {
      const c = cell(o, tx[0], tx[1]);
      if (r.fuel <= 0) { /* no steam, no boring */ } else if (canBore(o, c)) { r.dig = { x: tx[0], d: tx[1], t: 0, f: 0, dur: digTime(o, c, tx[1]), c, x0: r.x, y0: r.y, x1: tx[0] + 0.5, y1: -(tx[1] + 1) + HALF }; r.vx = r.vy = 0; say(o, 'bite', { c }); }
      else { o.clankT = (o.clankT || 0) - dt; if (o.clankT <= 0) { o.clankT = 0.5; say(o, 'clank', { c }); } }
    } else o.clankT = 0;
  }
  // steam
  const full = stat(o, 'tank'), home = r.y >= HALF - 0.12;   // (out of the hole is home: no need to land first)
  if (home) { r.fuel = Math.min(full, r.fuel + full * 0.7 * dt); r.hp = Math.min(stat(o, 'hull'), r.hp + stat(o, 'hull') * 0.7 * dt); if (!r.home) say(o, 'home'); sell(o); }
  else { r.fuel = Math.max(0, r.fuel - burn * dt); if (r.fuel <= 0 && (o.dryT = (o.dryT || 0) + dt) > 1.2) { o.dryT = 0; say(o, 'dry'); lift(o, 'dry'); return; } if (r.fuel > 0) o.dryT = 0; const lo = r.fuel / full; if (lo < 0.25 && !o.lowSaid) { o.lowSaid = true; say(o, 'low'); } }
  if (home || r.fuel / full > 0.4) o.lowSaid = false; r.home = home;
  // how deep, and what the company pays for it
  const deep = Math.floor(-r.y + 0.001); if (deep > o.deep) { o.deep = deep; while ((o.mile + 1) * 25 <= deep) { o.mile++; const v = 150 * o.mile; pay(o, v); say(o, 'mile', { m: o.mile * 25 * CELL_M, v }); } }
  // finds
  for (const e of o.ents) if (!e.got && Math.abs(e.x - r.x) < 0.95 && Math.abs(-e.d - 0.5 - r.y) < 0.95) {
    e.got = true; o.finds++; const b = e.b + 1; let v = 0, extra = '';
    if (e.k === 'chest') { const z = e.n % 5; if (z === 3) { o.kit.dyn = Math.min(9, o.kit.dyn + 2); extra = 'TWO STICKS OF DYNAMITE'; } else if (z === 4) { o.kit.patch = Math.min(5, o.kit.patch + 1); extra = 'A REPAIR KIT'; } v = Math.round((90 + (e.n % 80)) * b ** 1.6); }
    else if (e.k === 'relic') v = Math.round(260 * b ** 1.6); else if (e.k === 'fossil') v = Math.round(160 * b ** 1.6); else if (e.k === 'miner') { v = 150 * b; o.left += 20; o.miners++; } else if (e.k === 'drum') { r.fuel = Math.min(full, r.fuel + full * 0.5); } else { v = e.v; if (e.k === 'lode') o.lode = true; }
    if (v) pay(o, v); say(o, 'find', { what: e.k, v, extra, x: e.x, y: -e.d - 0.5, id: e.n });
  }
  // loose boulders: dig one out from below and it comes down half a second later
  o.stoneT = (o.stoneT || 0) - dt; if (o.stoneT <= 0) { o.stoneT += 0.1; for (let i = o.stones.length - 1; i >= 0; i--) { const s = o.stones[i]; if (Math.abs(s.d + r.y) > 16) continue; if (cell(o, s.x, s.d) !== C.STONE) { o.stones.splice(i, 1); continue; } if (cell(o, s.x, s.d + 1) !== C.AIR) { s.t = -1; continue; } if (s.t < 0) { s.t = 0.55; say(o, 'creak', { x: s.x + 0.5, y: -s.d - 0.5 }); } else if ((s.t -= 0.1) <= 0) { o.stones.splice(i, 1); setCell(o, s.x, s.d, C.AIR); o.falling.push({ x: s.x + 0.5, y: -s.d - 0.5, vy: 0 }); } } }
  for (let i = o.falling.length - 1; i >= 0; i--) {
    const s = o.falling[i]; s.vy -= 15 * dt; s.y += s.vy * dt; const d = Math.floor(-(s.y - 0.5));
    if (Math.abs(s.x - r.x) < 0.78 && Math.abs(s.y - r.y) < 0.85 && s.y > r.y - 0.1) { o.falling.splice(i, 1); say(o, 'crush', { x: s.x, y: s.y }); hurt(o, 22 + bandOf(-s.y) * 9, 'boulder'); if (o.hoist) return; continue; }
    if (cell(o, Math.floor(s.x), d) !== C.AIR) { o.falling.splice(i, 1); const x = Math.floor(s.x); if (cell(o, x, d) === C.LAVA || cell(o, x, d - 1) !== C.AIR || o.ents.some((e) => !e.got && Math.floor(e.x) === x && e.d === d - 1) || (Math.abs(r.x - s.x) < 0.95 && Math.abs(r.y + d - 0.5) < 0.95)) say(o, 'crush', { x: s.x, y: s.y }); else { setCell(o, x, d - 1, C.STONE); o.stones.push({ x, d: d - 1, t: -1 }); say(o, 'thud', { x: s.x, y: s.y }); } }
  }
  for (let i = o.sticks.length - 1; i >= 0; i--) { const s = o.sticks[i]; s.t -= dt; const d = Math.floor(-(s.y - 0.16 - 5 * dt)); if (!solid(cell(o, Math.floor(s.x), d))) s.y -= 5 * dt; if (s.t <= 0) { o.sticks.splice(i, 1); blast(o, s.x, s.y, 2.6, 30); if (o.hoist) return; } }
  worm(o, dt);
}
// something lives below two hundred metres. It comes for the noise; meet it with the bit
function worm(o, dt) {
  const r = o.rig, deep = -r.y; if (!o.worm) { if (deep > 100 && !o.lode) { o.wormT -= dt; if (o.wormT <= 0) { const a = Math.PI * (1 + o.r()), x = r.x + Math.cos(a) * 13, y = r.y + Math.sin(a) * 11; o.worm = { x, y, a: Math.atan2(r.y - y, r.x - x), hp: 3, t: 0, stun: 0, trail: [], v: 3 + bandOf(deep) * 0.22, d: 0 }; say(o, 'worm', { x, y }); } } return; }
  const w = o.worm; w.t += dt; w.stun = Math.max(0, w.stun - dt); const dx = r.x - w.x, dy = r.y - w.y, far = Math.hypot(dx, dy); let want = Math.atan2(dy, dx); if (w.t > 13 || w.stun > 0 || w.sated) want += Math.PI; let da = want - w.a; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
  w.a += Math.max(-2 * dt, Math.min(2 * dt, da)) + Math.sin(w.t * 5) * 0.7 * dt; const v = w.v * (w.stun > 0 ? 1.7 : 1); w.x += Math.cos(w.a) * v * dt; w.y = Math.min(-3, w.y + Math.sin(w.a) * v * dt); w.d += v * dt; if (w.d > 0.12) { w.d = 0; w.trail.unshift([w.x, w.y, w.a]); if (w.trail.length > 64) w.trail.pop(); }
  const cx = Math.floor(w.x), cd = Math.floor(-w.y), c = cell(o, cx, cd); if (c === C.ROCK || c === C.GAS || c === C.HARD) setCell(o, cx, cd, C.AIR);
  if (far < 1.15 && w.stun <= 0 && o.inv <= 0) { const f = r.face === 'd' ? [0, -1] : [r.face === 'l' ? -1 : 1, 0], front = (-dx * f[0] - dy * f[1]) / (far || 1); o.inv = 1.1; if (front > 0.45) bite(o, 1); else { w.sated = w.t > 6; w.stun = 0.9; hurt(o, 16 + bandOf(deep) * 9, 'worm'); } }
  if (o.worm && (far > 19 || w.t > 22)) { o.worm = null; o.wormT = 24 + o.r() * 26; say(o, 'wormoff'); }
}

// ------------------------------------------------------------------ a driver: for the AI, and to work whole shifts in the checks
const DIR = [[-1, 0], [1, 0], [0, 1], [0, -1]];
export class Driver {
  constructor(o) { this.o = o; this.path = []; this.goal = null; this.key = ''; this.stuck = 0; }
  // the cheapest way from the machine to every cell between two depths
  field(d0, d1) {
    const o = this.o, H = d1 - d0 + 1, N = BW * H, cost = new Float64Array(N).fill(1e9), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), up = stat(o, 'jet'), run = 4.2 + o.lv.jet * 0.45, sx = Math.max(0, Math.min(BW - 1, Math.floor(o.rig.x))), sd = Math.max(d0, Math.min(d1, Math.floor(-o.rig.y))), heap = [];
    const push = (c, i) => { heap.push([c, i]); let k = heap.length - 1; while (k) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const a = heap[0], z = heap.pop(); if (heap.length) { heap[0] = z; let k = 0; for (;;) { let m = 2 * k + 1; if (m >= heap.length) break; if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++; if (heap[k][0] <= heap[m][0]) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return a; };
    const s = (sd - d0) * BW + sx; cost[s] = 0; push(0, s);
    while (heap.length) {
      const [c, i] = pop(); if (done[i]) continue; done[i] = 1; const x = i % BW, d = d0 + Math.floor(i / BW);
      for (const [ax, ad] of DIR) {
        const nx = x + ax, nd = d + ad; if (nx < 0 || nx >= BW || nd < d0 || nd > d1) continue; const q = cell(o, nx, nd); let w;
        if (q === C.LAVA) continue; if (q === C.AIR) w = ad < 0 ? 1 / up : ad > 0 ? 0.12 : 1 / run; else { if (ad < 0 || nd < 0 || !canBore(o, q)) continue; w = digTime(o, q, nd) + 0.03; if (q === C.GAS) w += 6; if (q === C.STONE) w += 0.6; }
        if (cell(o, nx, nd - 1) === C.STONE) w += 1.4; if (q !== C.AIR && cell(o, nx, nd + 1) === C.LAVA && ad > 0) w += 3;
        const j = (nd - d0) * BW + nx; if (c + w < cost[j]) { cost[j] = c + w; from[j] = i; push(c + w, j); }
      }
    }
    return { cost, from, d0, s };
  }
  route(F, i) { const p = []; while (i >= 0 && i !== F.s) { p.unshift([i % BW, F.d0 + Math.floor(i / BW)]); i = F.from[i]; } return p; }
  plan() {
    const o = this.o, r = o.rig, d = Math.floor(-r.y), up = stat(o, 'jet'), full = stat(o, 'tank'), homeT = Math.max(0, d + 1) / up * 1.25 + 4, n = loadN(o), cap = stat(o, 'hold');
    this.home = r.fuel < homeT * 1.35 + 4 || o.left < homeT + 5 || n >= cap || (n && r.hp < stat(o, 'hull') * 0.3) || (this.home && !atHome(o));
    if (this.home) { this.goal = null; const F = this.field(-1, d + 3); let b = -1; for (let x = 0; x < BW; x++) if (cell(o, x, 0) !== C.AIR && (b < 0 || F.cost[x] < F.cost[b])) b = x; if (F.cost[b] < 1e8) { this.path = this.route(F, b); return; } this.home = false; if (o.kit.winch) { this.act = 'winch'; return; } }
    const F = this.field(Math.max(-1, d - 6), Math.min(BD - 1, d + 13)); let best = -1, rate = 0; if (this.goal != null) { const gx = this.goal % BW, gd = Math.floor(this.goal / BW), i = (gd - F.d0) * BW + gx; if (i >= 0 && i < F.cost.length && i !== F.s && F.cost[i] < 40 && (this.air || cell(o, gx, gd) !== C.AIR)) { this.path = this.route(F, i); return; } this.goal = null; } const want = Math.min(BD - 3, 14 + (o.lv.bit + o.lv.tank + o.lv.jet) * 14);
    for (let i = 0; i < F.cost.length; i++) { const c = F.cost[i]; if (c > 40 || i === F.s) continue; const x = i % BW, e = F.d0 + Math.floor(i / BW), q = cell(o, x, e); let v = 0; if (q >= C.ORE) v = q === C.ORE ? (r.fuel < full * 0.6 ? 60 + e : 0) : ORES[q - C.ORE].v; const E = this.at && this.at.get(e * BW + x); if (E && !E.got) v = 400 + 300 * E.b * E.b; if (!v) { if (e > d && e < BD - 1 && q !== C.BED) v = (e - d) * (d < want ? 30 + d * 1.6 : 6 + d * 0.3); else continue; } v /= c + 0.9; if (v > rate) { rate = v; best = i; } }
    this.path = best >= 0 ? this.route(F, best) : []; if (best >= 0) { this.goal = best + F.d0 * BW; this.air = cell(o, best % BW, F.d0 + Math.floor(best / BW)) === C.AIR; } if (!this.path.length && d >= 0) { if (o.kit.dyn) this.act = 'dyn'; else if (o.kit.winch) this.act = 'winch'; }
  }
  control() {
    const o = this.o, r = o.rig, out = { mx: 0, my: 0 }; if (o.over || o.hoist) return out; if (!this.at) { this.at = new Map(); for (const e of o.ents) this.at.set(e.d * BW + Math.floor(e.x), e); }
    if (r.y >= HALF - 0.01 && r.ground && (r.fuel < stat(o, 'tank') * 0.98 || r.hp < stat(o, 'hull') * 0.98)) return out;
    if (r.hp < stat(o, 'hull') * 0.35 && o.kit.patch) out.patch = !o.held.patch;
    if (r.dig) { const D = r.dig; if (D.d > Math.floor(-D.y0)) out.my = -1; else out.mx = Math.sign(D.x1 - D.x0); return out; }
    if (o.worm && o.worm.stun <= 0 && !this.home) { const wx = o.worm.x - r.x, wy = o.worm.y - r.y; if (Math.hypot(wx, wy) < 4.5) { if (Math.abs(wx) > Math.abs(wy)) { out.mx = Math.sign(wx); return out; } if (wy < 0 && r.ground) { out.my = -1; return out; } } }   // turn the bit on it
    const x = Math.floor(r.x), d = Math.floor(-r.y), key = x + ',' + d + ',' + o.dirty.length; this.age = (this.age || 0) + 1;
    if (key !== this.key || this.age > 60) { if (key === this.key) this.stuck++; else this.stuck = 0; this.key = key; this.age = 0; this.act = null; this.plan(); if (this.stuck > 6) { this.stuck = 0; if (o.kit.dyn) this.act = 'dyn'; else if (o.kit.winch) this.act = 'winch'; else { this.wig = 40; } } }
    if (this.act) { out[this.act] = !o.held[this.act]; if (this.act === 'dyn') this.wig = 0; }
    if (this.wig > 0) { this.wig--; out.my = 1; out.mx = this.wig % 20 < 10 ? 1 : -1; return out; }
    const p = this.path[0]; if (!p) return out; const ax = p[0] - x, ad = p[1] - d, off = x + 0.5 - r.x, nudge = () => { if (Math.abs(off) > 0.05) out.mx = Math.sign(off) * Math.max(0.32, Math.min(1, Math.abs(off) * 4)); };
    if (ad < 0) { out.my = 1; nudge(); if (cell(o, x, d - 1) !== C.AIR) out.my = 0; }
    else if (ad > 0) { if (cell(o, p[0], p[1]) === C.AIR) { nudge(); if (r.vy < -8.5) out.my = 1; } else if (r.ground) out.my = -1; else if (r.vy < -8.5) out.my = 1; }
    else if (ax) { out.mx = ax; const low = -(d + 1) + HALF; if (!r.ground && r.y < low + 0.06 && r.vy < 0.5) out.my = 1; }
    return out;
  }
  // at the workshop: what a sensible foreman buys next
  shop() {
    const o = this.o, order = [['bit', 1], ['hold', 1], ['tank', 1], ['bit', 2], ['jet', 1], ['hold', 2], ['tank', 2], ['hull', 1], ['bit', 3], ['jet', 2], ['hold', 3], ['tank', 3], ['lamp', 1], ['hull', 2], ['bit', 4], ['jet', 3], ['hold', 4], ['tank', 4], ['hull', 3], ['bit', 5], ['jet', 4], ['hold', 5], ['lamp', 3], ['tank', 5], ['jet', 5], ['hull', 5], ['lamp', 5]]; const got = [];
    for (const [k, n] of order) { if (o.lv[k] >= n) continue; if (buy(o, k)) { got.push(k); continue; } break; }
    if (o.purse > 900 && o.kit.patch < 1 && buy(o, 'patch')) got.push('patch'); if (o.purse > 1500 && o.kit.dyn < 2 && buy(o, 'dyn')) got.push('dyn'); if (o.purse > 2500 && o.kit.winch < 1 && buy(o, 'winch')) got.push('winch'); return got;
  }
}

// Talonfall 2026: the shape of the ground, as plain arithmetic.
// One description of the machine-world deck (blocks, canal, shafts, landforms) and of the stages (tunnel, cave,
// hall, sky), shared by the renderer, which builds it, and the sim, which needs to know what a unit would be
// standing on: solid deck, open fluid, or nothing but air. No drawing code in here.
import { REGIONS, RAMP, PLAYFIELD } from './config.js?v=16';
import { valueNoise2D } from './rng.js?v=16';

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
// What the last call worked out, besides its return value:
//   deckH   -> walk (the surface things stand on), pit (lattice cover 0..1), shaft (0..1)
//   stageOf -> zT, zK, zU, zLen
// lenK scales the stage spans when a run uses a shorter region than normal (the balance checks do).
export const G = { walk: 0, pit: 0, shaft: 0, zT: 0, zK: 0, zU: 0, zLen: 0, lenK: 1 };
// scenery must stay under flying height: squash anything above 3.6 so the flanks top out near 5
export const cap = (h) => (h > 3.6 ? 3.6 + Math.tanh((h - 3.6) / 5) * 1.7 : h);

// ---- machine-world surface --------------------------------------------------------------------
// The visible ground is a deck of raised blocks, pads and service slots, with a hard-walled canal that
// follows the same meander the sim uses for water, and taller superstructure rising beside the corridor.
export const ih = (x, z, sd) => { let n = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(sd | 0, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
export const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const BX = 9.5, BZ = 12.5, PAD = 3.1;
// ---- the lower level (v2.4) ----
// Some columns of deck blocks are cut away into deep shafts: long trenches broken by solid blocks that read as
// bridges, and the odd single pit. Inside the corridor the shafts are decked over with open lattice, which is
// what ground units and the crawler stand on; out on the flanks they are left open.
export const WALL = 1.3, SEG = 14, LANE = 18.5;
export const cellKind = (seed, cx, cz, p) => {
  const seg = Math.floor((cz + Math.floor(ih(cx, 5, seed) * SEG)) / SEG);
  if (ih(cx, seg, seed + 501) < p) return ih(cx, cz, seed + 733) >= 0.24 ? 1 : 0;   // 1 = stretch of trench
  return ih(cx, cz, seed + 877) < p * 0.16 ? 2 : 0;                                  // 2 = single pit
};
export const cellDepth = (seed, cx, cz, kind) => (kind === 1
  ? 6.5 + 3.5 * ih(cx, Math.floor((cz + Math.floor(ih(cx, 5, seed) * SEG)) / SEG), seed + 611)
  : 5 + 4 * ih(cx, cz, seed + 612));
export const cellGrated = (cx) => Math.abs((cx + 0.5) * BX - 1000) < LANE + BX * 0.5 - WALL;
export const SHAFT_P = 0.3;
// v3.4: the corridor is not one kind of place. Each region has a landform, so the silhouette, the amount of open
// fluid and the height of what stands beside the corridor change, not only the colours.
//   deck    plated blocks and one canal (the original)
//   canyon  the corridor runs between high continuous walls
//   sea     open fluid with irregular platform islands
//   atoll   open fluid with round reactor islands
//   city    every block is a building: low roofs in the corridor, towers beside it ('flood' = streets under water)
//   void    only gantry beams; everything else drops away to the cloud sea
// ---- v3.5 stages ------------------------------------------------------------------------------
// Owner feedback (Dec 11 2026): "looks too similar all the way through. needs different levels. like an entrance to
// fly underground or up in the sky away from the ground ... or in to a cave or building". Every region now passes
// through three stages, each a different kind of place:
//   tunnel  a lined tube with a railway on its floor, light rings and overhead ribs
//   cave    bare rock with pools of the region's fluid, glowing veins and rock arches
//   hall    the inside of a building: galleries, piers, glazed bays, roof trusses
//   sky     the ground falls 46 units away and the craft flies above the cloud tops
// A stage is a span of the region measured from where the region began (SPAN, as fractions of its nominal length),
// so the same ground is rebuilt identically when the scroll is held or reversed. Presentation only.
export const STAGE = {
  1: ['hall', 'tunnel', 'sky'], 2: ['cave', 'sky', 'tunnel'], 3: ['tunnel', 'hall', 'sky'],
  4: ['tunnel', 'cave', 'hall'], 5: ['hall', 'cave', 'sky'], 6: ['cave', 'sky', 'tunnel'],
  7: ['sky', 'hall', 'cave'], 8: ['cave', 'tunnel', 'sky'], 9: ['hall', 'tunnel', 'cave'],
  10: ['sky', 'tunnel', 'hall'], 11: ['cave', 'hall', 'sky'], 12: ['tunnel', 'sky', 'hall'],
  13: ['tunnel', 'cave', 'hall'], 14: ['cave', 'sky', 'hall'], 15: ['hall', 'tunnel', 'sky'],
};
export const SPAN = [[0.07, 0.23], [0.31, 0.47], [0.60, 0.80]];
export const ZT = { tunnel: 1, cave: 2, hall: 3, sky: 4 };
export const ZNAME = [null, 'tunnel', 'cave', 'hall', 'sky'];
export const ZRAMP = [0, 3, 3, 3, 110];          // how long a stage takes to open: a wall face for the enclosed ones, a long climb for the sky
export const SKY_DROP = 46, WALL_TOP = 96;
const regLen = {};
for (const r of REGIONS) {
  const rows = RAMP.filter((x) => x.region === r.id);
  regLen[r.id] = PLAYFIELD.REGION_DURATION * (rows.length ? rows.reduce((a, x) => a + x.scrollSpeed, 0) / rows.length : 11);
}
// Which stage a point is in. off = its world z minus the world z where the region began; s = how far the next
// region has blended in (0..1). Sets G.zT (kind, 0 = open ground), G.zK (strength 0..1), G.zU (distance in) and
// G.zLen (length); returns G.zK.
export function regLenOf(id) { return regLen[id] * G.lenK; }
export function stageOf(regionId, off, s = 0) {
  G.zT = 0; G.zK = 0; G.zU = 0; G.zLen = 0;
  const L = regLen[regionId] * G.lenK, f = off / L, list = STAGE[regionId];
  for (let i = 0; i < 3; i++) {
    const f0 = SPAN[i][0], f1 = SPAN[i][1];
    if (f < f0 - 0.03 || f > f1 + 0.03) continue;
    const t = ZT[list[i]], u = (f - f0) * L, len = (f1 - f0) * L, R = Math.min(ZRAMP[t], len * 0.3);
    G.zT = t; G.zU = u; G.zLen = len;
    G.zK = ss(0, R, u) * ss(0, R, len - u) * (1 - ss(0, 0.12, s));   // a stage closes before the next region blends in
    return G.zK;
  }
  return 0;
}

// The height of the ground inside an enclosed stage. h is the open-air height it replaces.
function stageH(reg, wx, wz, h, deck) {
  const ax = Math.abs(wx), seed = reg.seed, k = G.zK;
  let y, walk;
  if (G.zT === 1) {
    let f = deck + 0.12 - 0.5 * (1 - ss(0.7, 1.0, Math.abs(ax - 7.5)));                       // two cable trenches
    const rib = 1 - ss(0.8, 1.3, Math.abs(((wz % 24) + 24) % 24 - 12));                       // a buttress every 24 units
    const d = ax - (19.5 - rib * 0.9);
    if (d > 0) f += d < 4.5 ? 4.5 - Math.sqrt(20.25 - d * d) : 4.5 + (d - 4.5) * 70;          // the tube curves up into its wall
    y = walk = Math.min(f, deck + WALL_TOP);
  } else if (G.zT === 2) {
    const n1 = valueNoise2D(wx * 0.06, wz * 0.06, seed + 31), n2 = valueNoise2D(wx * 0.022, wz * 0.022, seed + 37);
    const n3 = valueNoise2D(wx * 0.19, wz * 0.19, seed + 41);
    let f = deck - 0.2 + (n1 - 0.5) * 1.0 + (n3 - 0.5) * 0.3 - 2.3 * ss(0.63, 0.72, n2);       // rough floor with pools of the region's fluid
    const sd = wx < 0 ? 53 : 59;
    const edge = 19.4 + (valueNoise2D(wz * 0.031, 3.3, seed + sd) - 0.5) * 4.6 + (valueNoise2D(wz * 0.12, 7.1, seed + sd) - 0.5) * 1.5;
    const d = ax - edge;
    f += 1.3 * ss(-4, 0, d) * n1 * 2 + 2.4 * ss(0, 0.6, d) + 5.5 * ss(2.0 + n1, 2.8 + n1, d) + 90 * ss(4.2 + n3, 5.6 + n3, d);
    y = walk = Math.min(f, deck + WALL_TOP);
  } else {
    // hall: the floor (with its canal and its lower level) carries on, flattened; a gallery, piers and the back wall stand beside it
    const bay = ((wz % 16) + 16) % 16, pier = 1 - ss(1.1, 1.3, Math.abs(bay - 8));
    const up = 2.9 * ss(20.6, 20.9, ax) + (WALL_TOP - 3.6) * Math.max(ss(25.2, 25.5, ax), pier * ss(20.6, 20.9, ax) * (1 - ss(22.7, 23.0, ax)));
    const cut = ss(19.6, 20.6, ax);
    y = Math.min(h, deck + 0.7); walk = Math.min(G.walk, deck + 0.7);
    if (FORM[reg.id] === 'void') { y = Math.max(y, deck + 0.2); walk = Math.max(walk, deck + 0.2); }   // a hall has a floor
    y += (deck + 0.7 - y) * cut + up; walk += (deck + 0.7 - walk) * cut + up;
    G.walk += (walk - G.walk) * k; G.pit *= 1 - k * cut; G.shaft *= 1 - k * cut;
    return h + (y - h) * k;
  }
  G.walk += (walk - G.walk) * k; G.pit *= 1 - k; G.shaft *= 1 - k;
  return h + (y - h) * k;
}
export const FORM = { 2: 'canyon', 3: 'sea', 5: 'city', 6: 'sea', 7: 'atoll', 8: 'canyon', 9: 'flood', 12: 'void', 13: 'canyon', 14: 'sea', 15: 'city' };
export function deckH(reg, wx, wz) {
  const seed = reg.seed, wl = reg.waterLevel, deck = wl + 0.85;
  const form = FORM[reg.id] || 'deck', city = form === 'city' || form === 'flood';
  const meander = Math.sin(wz * 0.017 + seed * 0.13) * 7.5 + Math.cos(wz * 0.0073 + seed * 0.29) * 5.2;
  const dist = Math.abs(wx - meander), half = reg.riverWidth * 0.5 + 0.4;
  const gx = (wx + 1000) / BX, cx = Math.floor(gx);
  const gz = wz / BZ + ih(cx, 7, seed), cz = Math.floor(gz);
  const fx = gx - cx, fz = gz - cz;
  const P = SHAFT_P;
  const kind = cellKind(seed, cx, cz, P);
  let h = deck;
  if (!kind) {
    const r = ih(cx, cz, seed), r2 = ih(cx, cz, seed + 91);
    const flank = ss(16.5, 27, Math.abs(wx));
    const lvl = r < 0.42 ? 0 : r < 0.74 ? 1 : r < 0.93 ? 2 : 3;
    const bh = city ? 0.5 + r * 1.6 + flank * (1.6 + r2 * 4.6) : lvl * 0.5 * (0.6 + reg.relief * 0.18) + flank * (1.0 + r2 * 3.4);
    const edge = Math.min(Math.min(fx, 1 - fx) * BX, Math.min(fz, 1 - fz) * BZ);
    if (city) { const street = form === 'flood' ? wl - 0.9 : deck - 0.25; h = street + (deck + bh - street) * ss(0.55, 0.78, edge); }
    else h = deck + bh * ss(0.25, 0.85, edge);
    const qx = (wx + 1000) / PAD, qz = wz / PAD, px = Math.floor(qx), pz = Math.floor(qz);
    const pr = ih(px, pz, seed + 13);
    if (pr > 0.84 || pr < 0.06) {
      const e = Math.min(Math.min(qx - px, 1 - qx + px), Math.min(qz - pz, 1 - qz + pz));
      h += (pr > 0.84 ? 0.16 : -0.22) * ss(0.08, 0.22, e);
    }
  }
  if (form === 'sea' || form === 'atoll') {
    let m;
    if (form === 'sea') m = ss(0.47, 0.53, valueNoise2D(wx * 0.034, wz * 0.034, seed + 5));
    else {
      const ax = (wx + 1000) / 15, cxa = Math.floor(ax), az = wz / 15 + ih(cxa, 3, seed) * 0.9, cza = Math.floor(az);
      const rr = 0.27 + ih(cxa, cza, seed + 3) * 0.18;
      m = 1 - ss(rr - 0.035, rr, Math.hypot(ax - cxa - 0.5, az - cza - 0.5));
    }
    h = (wl - 1.7) + (h - (wl - 1.7)) * m;
  } else if (form === 'void') {
    const bx = Math.abs((wx + 1000) % 14 - 7), bz = Math.abs(((wz % 22) + 22) % 22 - 11);
    const m = Math.max(1 - ss(1.7, 2.0, bx), 1 - ss(1.4, 1.7, bz));
    h = (wl - 7) + (h - (wl - 7)) * m;
  } else if (form === 'canyon') {
    // two sheer steps up from a flat, sunken floor: a shelf, then the rim
    const ax = Math.abs(wx - meander * 0.25), n = valueNoise2D(wx * 0.05, wz * 0.03, seed + 9);
    const shelf = ss(10.6 + n * 1.6, 11.1 + n * 1.6, ax) * 1.9;
    const rim = ss(14.7, 15.3, Math.abs(wx) + n * 1.2) * (2.2 + valueNoise2D(wx * 0.09, wz * 0.06, seed + 19) * 1.8);
    h = Math.min(h, deck + 0.45) + shelf + rim;
  }
  if (dist < half + 2.0 && form !== 'void') {
    const floor = wl - 1.1, bank = Math.max(Math.min(h, deck + 0.9), deck + 0.28);
    if (dist < half + 0.55) h = floor + (bank - floor) * ss(half, half + 0.55, dist);
    else h = bank + (h - bank) * ss(half + 1.2, half + 2.0, dist);
  }
  h = cap(h);
  G.walk = h; G.pit = 0; G.shaft = 0;
  if (kind) {
    let e = Math.min(fx, 1 - fx) * BX - WALL;
    if (kind === 2 || cellKind(seed, cx, cz - 1, P) !== 1) e = Math.min(e, fz * BZ - WALL);
    if (kind === 2 || cellKind(seed, cx, cz + 1, P) !== 1) e = Math.min(e, (1 - fz) * BZ - WALL);
    const k = ss(0, 0.5, e) * ss(half + 2.6, half + 4.0, dist);
    if (k > 0) {
      h -= cellDepth(seed, cx, cz, kind) * k; G.shaft = k;
      if (cellGrated(cx)) G.pit = k; else G.walk = h;
    }
  }
  if (G.zK > 0) {
    if (G.zT === 4) { h -= SKY_DROP * G.zK; G.walk -= SKY_DROP * G.zK; }
    else h = stageH(reg, wx, wz, h, deck);
  }
  return h;
}

// What a ground unit at (wx, wz) would be standing on, for the sim. reg = the region object, start = the world z
// where the region began. Returns a shared object:
//   stage    'tunnel' | 'cave' | 'hall' | 'sky' | null
//   surface  'land' (solid deck or rock, decked shafts included), 'water' (open fluid), 'air' (nothing: a sky
//            stage, or the open drops of the cloud-sea region)
const _S = { stage: null, surface: 'land', k: 0 };
export function surfaceAt(reg, start, wx, wz, lenK = 1) {
  G.lenK = lenK;
  stageOf(reg.id, wz - start, 0);
  const t = G.zT, k = G.zK;
  _S.k = k; _S.stage = k > 0.5 ? ZNAME[t] : null;
  if (t === 4 && k > 0.06) { _S.surface = 'air'; return _S; }
  deckH(reg, wx, wz);
  const wl = reg.waterLevel - (t === 4 ? SKY_DROP * k : 0);
  if (G.walk >= wl - 0.3) _S.surface = 'land';
  else _S.surface = FORM[reg.id] === 'void' && !(t >= 1 && t <= 3 && k > 0.5) ? 'air' : 'water';
  return _S;
}
// The stage at one world z only (cheaper than surfaceAt): 'tunnel' | 'cave' | 'hall' | 'sky' | null.
export function stageKindAt(reg, start, wz, lenK = 1) {
  G.lenK = lenK;
  return stageOf(reg.id, wz - start, 0) > 0.5 ? ZNAME[G.zT] : null;
}

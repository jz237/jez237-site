// The plan of the town: streets that follow the ground, and lots along them. Pure data, no Three.js.
import { height as H0, bay, riverDist, PLACES } from '../terrain.js';
import { rng, clamp, lerp, S } from './kit.js';
export const P = PLACES;
const [hx, hz] = P.hospital, [sx, sz] = P.school, [tx, tz] = P.tower, [cx, cz] = P.church, [mx, mz] = P.mill, hd = -hz, sd = -sz, td = -tz;
export const DECK = 4.4; // quay top above the sea
const EDGE = [[-1400, 2262], [-900, 2243], [-450, 2224], [-60, 2210], [250, 2215], [520, 2238], [760, 2270], [900, 2296], [1010, 2312]];
export const quayEdge = (x) => { for (let i = 0; i < EDGE.length - 1; i++) if (x <= EDGE[i + 1][0]) { const [a, b] = EDGE[i], [c, d] = EDGE[i + 1]; return -lerp(b, d, clamp((x - a) / (c - a))); } return -EDGE.at(-1)[1]; };
export const QUAY = { x0: -905, x1: 850, edge: EDGE };
// the father's house stands on the last lane under the hill (nothing nearer than about 900 m can be seen from the brow)
export const HOME = { x: 119, z: -932, yaw: -0.43 };
// [name, width, kind, lamps every m, points as x, distance]. kinds: q quay, h high street, s street, l lane, r country road
export const STREETS = [
  ['quay', 9, 'q', 30, [[-1180, 2178], [-930, 2172], [-600, 2166], [-200, 2160], [200, 2160], [600, 2168], [775, 2176], [845, 2140], [858, 2066]]],
  ['high', 8, 'h', 28, [[-70, 2160], [-52, 2065], [6, 1950], [-4, 1822], [cx + 62, 1700], [cx + 62, 1585], [cx + 50, 1470], [10, 1395], [-60, 1300], [-150, 1215], [-250, hd - 48], [hx + 95, hd - 56], [hx - 60, hd - 56], [hx - 170, hd - 64], [-760, 1085], [-930, 1055]]],
  ['fore', 7, 's', 32, [[-860, 2062], [-640, 2078], [-420, 2064], [-230, 2080], [-52, 2065], [160, 2075], [330, 2052], [540, 2068], [700, 2046], [858, 2066], [921, 2091], [1012, 2129], [1110, 2150], [1300, 2128], [1700, 2092], [2200, 2090]]],
  ['middle', 7, 's', 32, [[-1010, 1935], [-800, 1958], [-600, 1926], [-390, 1960], [-180, 1932], [6, 1950], [190, 1916], [400, 1937], [610, 1908], [820, 1922], [920, 1900]]],
  ['row', 6.5, 's', 34, [[-930, 1802], [-700, 1824], [-480, 1792], [-260, 1818], [-4, 1822], [220, 1782], [400, 1762], [560, 1768], [780, 1738], [960, 1752], [1130, 1735]]],
  ['school', 6.5, 's', 34, [[-1290, 1575], [-900, 1602], [sx - 60, sd - 48], [sx + 50, sd - 48], [-560, 1612], [-480, 1634], [-330, 1652], [-130, 1668], [cx + 62, 1700], [260, 1642]]],
  ['tower', 7.5, 's', 32, [[cx + 62, 1585], [260, 1566], [tx - 50, td - 52], [tx + 60, td - 52], [640, 1566], [820, 1604], [1000, 1562], [1250, 1592], [1600, 1562], [1900, 1528]]],
  ['upper', 6, 's', 38, [[-900, 1420], [-820, 1432], [-620, 1452], [-400, 1422], [-200, 1442], [10, 1395], [220, 1422], [420, 1392], [640, 1412], [860, 1372]]],
  ['hill', 6, 's', 40, [[-60, 1300], [140, 1272], [330, 1242], [520, 1252], [720, 1202], [900, 1222]]],
  ['top', 5, 'l', 44, [[-250, hd - 48], [-190, 1066], [-40, 1036], [130, 1046], [290, 1004], [450, 1012], [600, 966]]],
  ['home', 4, 'l', 46, [[-40, 1036], [20, 975], [75, 935], [150, 900], [215, 905]]],
  ['well', 4, 'l', 50, [[130, 1046], [215, 985], [285, 925], [380, 905]]],
  ['ropewalk', 5.5, 's', 36, [[-600, 2166], [-640, 2078], [-590, 1928], [-480, 1792], [-520, 1622], [-620, 1452], [-590, 1330], [-600, 1225], [hx - 170, hd - 64]]],
  ['market', 6, 's', 34, [[330, 2162], [330, 2052], [400, 1937], [400, 1762], [420, 1588], [420, 1392], [330, 1242], [290, 1004]]],
  ['east', 5.5, 's', 38, [[640, 2168], [650, 2050], [610, 1908], [600, 1766], [700, 1590], [860, 1372], [720, 1202], [600, 966]]],
  ['chapel', 5, 'l', 38, [[-400, 2162], [-420, 2064], [-390, 1960], [-260, 1818], [-330, 1652], [-400, 1422], [-330, 1290], [-250, hd - 48]]],
  ['west', 5.5, 's', 40, [[-930, 2172], [-860, 2062], [-800, 1958], [-930, 1802], [-870, 1660], [-900, 1420], [-900, 1250], [-930, 1055]]],
  ['net', 4.5, 'l', 36, [[180, 2160], [160, 2075], [190, 1916], [220, 1782], [260, 1642], [260, 1566], [220, 1422], [140, 1272], [130, 1046]]],
  ['sail', 4, 'l', 40, [[500, 2166], [490, 2066], [500, 1925], [490, 1766], [545, 1566], [560, 1405], [520, 1252], [450, 1012]]],
  ['cooper', 4, 'l', 40, [[-190, 2161], [-230, 2080], [-180, 1932], [-130, 1668], [-200, 1442], [-60, 1300]]],
  ['millway', 5, 's', 40, [[820, 1922], [872, 1840], [850, 1741]]],
  ['farm', 5, 'r', 0, [[-930, 1055], [-1300, 1082], [-1800, 1150], [-2400, 1182], [-2690, 1200]]],
];
export const JUNCTIONS = [[-52, 2065], [6, 1950], [-4, 1822], [cx + 62, 1585], [400, 1937], [330, 2052], [420, 1392]];
export const BRIDGE = { x: 966.5, z: -2110, yaw: Math.atan2(91, -38), len: 84 }; // along the road, over the river (local +z is along the road)
const bs = Math.sin(BRIDGE.yaw), bc = Math.cos(BRIDGE.yaw), BL = 76; let bA, bB; // half length of the bridge with its approaches
export const bridgeAt = (z) => { bA ??= H0(BRIDGE.x - BL * bs, BRIDGE.z - BL * bc) + 0.16; bB ??= H0(BRIDGE.x + BL * bs, BRIDGE.z + BL * bc) + 0.16; return lerp(bA, bB, (z + BL) / (2 * BL)) + 1.9 * (1 - Math.min(1, (z / BL) ** 2)) ** 1.5; };
export const bridgeY = (x, z) => { const dx = x - BRIDGE.x, dz = z - BRIDGE.z, l = dx * bs + dz * bc, w = dx * bc - dz * bs; return Math.abs(l) < BL && Math.abs(w) < 4.6 ? bridgeAt(l) : null; }; // deck height, or null when not on the bridge
export const FIELD = { x: -205, z: -962, w: 180, d: 92, yaw: 0.05 }; // the field the tractor works by itself
export const FARM2 = { x: 470, z: -935, w: 76, d: 44, yaw: 0 };
export const BOAT = { x: 250, z: -3100 };
const cr = (p, i, t) => { const g = (k) => p[clamp(k, 0, p.length - 1)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t)); };
export function sampleStreet(pts, step = 6) { const raw = []; for (let i = 0; i < pts.length - 1; i++) { const n = 24; for (let k = 0; k < n; k++) raw.push(cr(pts, i, k / n)); } raw.push(pts.at(-1)); const out = [[raw[0][0], -raw[0][1], 0]]; let acc = 0, s = 0; for (let i = 1; i < raw.length; i++) { const l = Math.hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]); acc += l; s += l; if (acc >= step || i === raw.length - 1) { out.push([raw[i][0], -raw[i][1], s]); acc = 0; } } return out; }
export function floorY(x, z, height = H0) { return height(x, z); }
class Grid { constructor(c) { this.c = c; this.m = new Map(); } k(x, z) { return Math.floor(x / this.c) * 73856 + Math.floor(z / this.c); } add(x, z, o) { const k = this.k(x, z); let l = this.m.get(k); if (!l) this.m.set(k, (l = [])); l.push(o); } near(x, z, r, f) { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const l = this.m.get((Math.floor(x / this.c) + a) * 73856 + Math.floor(z / this.c) + b); if (l) for (const o of l) if (f(o)) return true; } return false; } }
const corners = (r, g = 0) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw), a = r.w / 2 + g, b = r.d / 2 + g; return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([x, z]) => [r.x + x * c + z * s, r.z - x * s + z * c]); };
function hit(a, b, gap) { if (Math.hypot(a.x - b.x, a.z - b.z) > (Math.hypot(a.w, a.d) + Math.hypot(b.w, b.d)) / 2 + gap) return false; const A = corners(a, gap / 2), B = corners(b, gap / 2); for (const y of [a.yaw, a.yaw + 1.5708, b.yaw, b.yaw + 1.5708]) { const ux = Math.cos(y), uz = -Math.sin(y); let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of A) { const q = p[0] * ux + p[1] * uz; a0 = Math.min(a0, q); a1 = Math.max(a1, q); } for (const p of B) { const q = p[0] * ux + p[1] * uz; b0 = Math.min(b0, q); b1 = Math.max(b1, q); } if (a1 < b0 || b1 < a0) return false; } return true; }

export function makePlan({ off = false, height = H0, max = 1500 } = {}) {
  const R = rng(off ? 99 : 20261222), streets = STREETS.map(([name, w, kind, lamp, pts], id) => ({ name, w, kind, lamp, id, pts: sampleStreet(pts) }));
  const road = new Grid(24), taken = new Grid(60), lots = [], keep = [
    { x: hx, z: hz - 6, w: 112, d: 86, yaw: 0 }, { x: tx, z: tz, w: 62, d: 74, yaw: 0 }, { x: sx, z: sz - 4, w: 96, d: 70, yaw: 0 }, { x: cx, z: cz, w: 44, d: 60, yaw: 0 }, { x: mx, z: mz, w: 168, d: 80, yaw: 0 }, FARM2, { x: HOME.x, z: HOME.z, w: 15, d: 13, yaw: HOME.yaw }, { x: FIELD.x, z: FIELD.z, w: FIELD.w, d: FIELD.d, yaw: FIELD.yaw }, { x: P.farm[0], z: P.farm[1], w: 130, d: 90, yaw: 0 }];
  for (const s of streets) for (const [x, z] of s.pts) road.add(x, z, [x, z, s.w / 2, s.id]);
  const onRoad = (x, z, m) => road.near(x, z, 1, (r) => Math.hypot(r[0] - x, r[1] - z) < r[2] + m);
  for (const k of keep) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) taken.add(k.x + a * 30, k.z + b * 30, k);
  const free = (r, gap) => !taken.near(r.x, r.z, 1, (o) => hit(r, o, gap));
  const urban = (x, d) => clamp(Math.exp(-((x / 620) ** 2)) * (0.25 + 0.75 * S(1420, 1950, d)) + 0.12);
  const seen = (x, d) => Math.abs(x) < 0.5 * d + 40; // what the hill camera can see gets built first
  const put = (st, i, side, setb, w, d, gap, p) => {
    const a = st.pts[i], b = st.pts[Math.min(st.pts.length - 1, i + 1)], c = st.pts[Math.max(0, i - 1)]; let ux = b[0] - c[0], uz = b[1] - c[1]; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; const nx = -uz * side, nz = ux * side, dist = st.w / 2 + (st.kind === 'r' || st.kind === 'l' ? 0.6 : 2.2) + setb + d / 2, yaw = Math.atan2(-nx, -nz) + (off ? 0 : R.r(-0.035, 0.035));
    const r = { x: a[0] + nx * dist, z: a[1] + nz * dist, w, d, yaw, ...p }; if (bay(r.x, r.z) > -20 || riverDist(r.x, r.z) < 62 || r.z > -892) return null;
    const cs = corners(r); if (cs.some(([x, z]) => onRoad(x, z, 1.1) || bay(x, z) > -16) || onRoad(r.x, r.z, Math.min(w, d) * 0.45)) return null; if (!free(r, gap)) return null;
    const hs = cs.map(([x, z]) => height(x, z)); r.lo = Math.min(...hs); r.hi = Math.max(...hs); if (r.hi - r.lo > 5) return null; r.y = lerp(r.lo, r.hi, 0.72) + 0.35; r.street = st.id; r.s = a[2]; return r;
  };
  const cand = []; for (const st of streets) for (const side of [-1, 1]) cand.push([st, side]);
  // two sweeps: first the part of the town the hill looks at, then the rest
  for (const sweep of [0, 1]) for (const [st, side] of cand) {
    let i = 1; while (i < st.pts.length - 1 && lots.length < max) {
      const [x, z] = st.pts[i], d = -z, u = urban(x, d); if (seen(x, d) !== (sweep === 0)) { i++; continue; }
      if (st.kind === 'q') { if (side > 0 === (st.pts[i + 1][0] > x)) { /* water side is left open */ } }
      const water = st.kind === 'q' && Math.sign(-(st.pts[i + 1][0] - x) * side) !== 0 && ((st.pts[i + 1][0] - x) * side < 0);
      if (water) { i++; continue; }
      const dens = clamp((sweep ? 0.2 : 0.3) + 0.55 * u - (st.kind === 'r' ? 0.33 : 0) - (d < 1150 ? 0.08 : 0)) * (st.kind === 'q' && Math.abs(x) < 880 ? 0.42 : 1);
      if (!off && !R.is(dens)) { i += R.i(2, 6); continue; }
      let t; const row = u > 0.42 && st.kind !== 'l' && R.is(st.kind === 'q' ? 0.35 : 0.5);
      if (off) t = u > 0.5 ? { type: 'town', w: 9, d: 9.5, floors: 3, setb: 0.6 } : { type: 'house', w: 9.6, d: 8, floors: 2, setb: 5 };
      else if (st.kind === 'q') t = R.is(0.55) ? { type: 'ware', w: R.r(8, 12), d: R.r(9, 14), floors: R.is(0.7) ? 1 : 2, setb: R.r(0, 2) } : { type: 'town', w: R.r(6.5, 9.5), d: R.r(9, 12), floors: R.is(0.65) ? 1.5 : 2, setb: R.r(0, 0.8), shop: R.is(0.75) };
      else if (row) t = { type: 'row', n: R.i(3, 7), uw: R.r(4.7, 5.9), d: R.r(7.5, 9), floors: R.i(2, 3), setb: R.r(0, 1.6) };
      else if (u > 0.45) t = { type: 'town', w: R.r(6.5, 11), d: R.r(8, 12), floors: R.i(2, 3) + (R.is(0.15) ? 1 : 0), setb: R.r(0, 1.2), shop: st.kind === 'h' ? R.is(0.7) : R.is(0.2) };
      else if (R.is(0.06)) t = { type: 'block', w: R.r(18, 28), d: 11, floors: R.i(2, 3), setb: 5 };
      else t = { type: 'house', w: R.r(7, 12), d: R.r(6.2, 8.8), floors: R.is(0.55) ? 1.5 : 2, setb: R.r(1.5, st.kind === 'l' || d < 1300 ? 9 : 6) };
      const w = t.type === 'row' ? t.n * t.uw : t.w, adv = off ? 4 : 1, step = 6, j = Math.min(st.pts.length - 2, i + Math.round(w / 2 / step));
      const lot = put(st, j, side, t.setb, w, t.d, t.type === 'row' || t.type === 'town' ? 0.7 : off ? 7 : 2.4, { ...t, w, seed: R(), u });
      if (lot) { lots.push(lot); taken.add(lot.x, lot.z, lot); if (lot.w > 34) { const c = Math.cos(lot.yaw), s = Math.sin(lot.yaw); taken.add(lot.x + c * 15, lot.z - s * 15, lot); taken.add(lot.x - c * 15, lot.z + s * 15, lot); } i = j + Math.max(adv, Math.ceil((w / 2 + (off ? 42 : R.r(0.5, 5 + 34 * (1 - u)))) / step)); } else i += 1;
    }
  }
  // lamps along the streets, on alternate sides
  const lamps = []; for (const st of streets) { if (!st.lamp) continue; const gap = off ? Math.min(st.lamp, 30) : st.lamp; let next = gap * 0.4, n = 0; for (let i = 1; i < st.pts.length - 1; i++) { const [x, z, s] = st.pts[i]; if (s < next) continue; const b = st.pts[i + 1]; let ux = b[0] - x, uz = b[1] - z; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; const sd = n++ % 2 ? 1 : -1, o = st.w / 2 + 0.7, lx = x - uz * sd * o, lz = z + ux * sd * o; next = s + gap * (off ? 1 : R.r(0.85, 1.2)); if (riverDist(lx, lz) < 26 || (st.name === 'fore' && Math.abs(lx - BRIDGE.x) < 72) || onRoad(lx, lz, 0.3) || lamps.some((q) => Math.hypot(q.x - lx, q.z - lz) < 14)) continue; lamps.push({ x: lx, z: lz, y: Math.max(height(lx, lz), st.kind === 'q' ? DECK - 0.2 : -9), nx: uz * sd, nz: -ux * sd, seed: st.kind === 'q' ? 2.44 + 0.02 * R() : R(), kind: st.kind }); } }
  const other = (x, z, id, m) => road.near(x, z, 1, (r) => r[3] !== id && Math.hypot(r[0] - x, r[1] - z) < r[2] + m);
  return { streets, lots, lamps, onRoad, other, free: (x, z, w, d, yaw, g = 0.5) => free({ x, z, w, d, yaw }, g) && !onRoad(x, z, Math.max(w, d) / 2), claim: (r) => taken.add(r.x, r.z, r), R };
}

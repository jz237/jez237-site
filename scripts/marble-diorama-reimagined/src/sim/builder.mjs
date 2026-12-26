// CourseBuilder: the vocabulary used to write courses. See CONTRACT.md for the guide.
import { TAU, clamp, lerp, smooth, add, sub, mul, dot, cross, norm, dist, len, mix3, AXIS, qAxis, qMul, qEuler, qRot } from './math.mjs';
import { vehiclePose } from './track.mjs';

export const R = 0.5; // marble radius; one grid square is 1 unit

// How each surface slot behaves. The look of a slot is chosen by the theme.
export const SURFACES = {
  floor: { friction: 1.0, bounce: 0.18 }, floor2: { friction: 1.0, bounce: 0.18 },
  ramp: { friction: 1.0, bounce: 0.12 }, channel: { friction: 1.0, bounce: 0.1 },
  wall: { friction: 0.35, bounce: 0.35 }, rail: { friction: 0.15, bounce: 0.45 }, side: { friction: 0.3, bounce: 0.3 },
  accent: { friction: 1.0, bounce: 0.2 }, metal: { friction: 0.9, bounce: 0.35 }, glass: { friction: 0.9, bounce: 0.3 },
  ice: { friction: 0.06, bounce: 0.1, grip: 0.3 }, sticky: { friction: 1.4, bounce: 0.02, drag: 2.2 },
  bouncy: { friction: 0.9, bounce: 0.95 },
  // the classics: an enamelled pipe, the black depth under a board, a second colour of floor, the inside of a tunnel
  pipe: { friction: 0.2, bounce: 0.05 }, funnel: { friction: 0.2, bounce: 0.05 }, deep: { friction: 1.0, bounce: 0.1 }, floor3: { friction: 1.0, bounce: 0.18 },
};

class Buf {
  constructor() { this.p = []; this.n = []; this.uv = []; this.local = []; this.build = []; this.face = []; this.i = []; }
  vert(p, n, uv, local, build, face) {
    this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.uv.push(uv[0], uv[1]);
    this.local.push(...local); this.build.push(...build); this.face.push(face); return this.p.length / 3 - 1;
  }
}

export class CourseBuilder {
  constructor(meta) {
    this.meta = { gravity: 28, slope: 1, baseY: null, thick: 1.4, time: 60, ...meta };
    this.bufs = new Map(); // `${mat}|${kind}` -> Buf, kind: top | skirt | ghost(no collision)
    this.pieces = 0; this.movers = []; this.props = []; this.zones = []; this.crystals = []; this.actors = []; this.path = []; this.decor = []; this.checkpoints = []; this.havens = [];
    this.ids = new Map();
  }
  buf(mat, kind) { const k = mat + '|' + kind; if (!this.bufs.has(k)) this.bufs.set(k, new Buf()); return this.bufs.get(k); }

  /** The one primitive every surface is made of: f(u,v) -> [x,y,z] for u,v in 0..1. The walkable side is
   *  whichever side faces up in the middle of the patch, so orientation never needs thinking about.
   *  Options: mat, nu, nv, side (slot of the skirt, null for none), base (absolute y the skirt reaches) or
   *  thick, skirts [u0,u1,v0,v1], size [w,d] in units, uv, collide, order. Returns the piece number. */
  patch({ mat = 'floor', side = 'side', nu = 1, nv = 1, f, uv = null, base = undefined, thick = this.meta.thick, skirts = [1, 1, 1, 1], size = null, collide = true, order = null }) {
    const id = ++this.pieces, B = this.buf(mat, collide ? 'top' : 'ghost'), P = [], c = f(0.5, 0.5), ord = order ?? id, e = 1e-3;
    const W = size ? size[0] : dist(f(0, 0.5), f(1, 0.5)), D = size ? size[1] : dist(f(0.5, 0), f(0.5, 1)), build = [c[0], c[1], c[2], ord];
    const raw = (u, v) => { const u0 = Math.max(0, u - e), u1 = Math.min(1, u + e), v0 = Math.max(0, v - e), v1 = Math.min(1, v + e); const n = cross(sub(f(u, v1), f(u, v0)), sub(f(u1, v), f(u0, v))); return len(n) < 1e-14 ? [0, 1, 0] : norm(n); };
    const flip = raw(0.5, 0.5)[1] < 0, idx = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const u = i / nu, v = j / nv, p = f(u, v), n = raw(u, v); P.push(p);
      idx.push(B.vert(p, flip ? mul(n, -1) : n, uv ? uv(u, v, p) : [p[0], p[2]], [u * W, v * D, W, D], build, 0));
    }
    const at = (A, i, j) => A[j * (nu + 1) + i];
    const quads = (T, A, down) => { for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at(A, i, j), b = at(A, i + 1, j), d = at(A, i + 1, j + 1), g = at(A, i, j + 1); if (flip !== down) T.i.push(a, b, d, a, d, g); else T.i.push(a, d, b, a, g, d); } };
    quads(B, idx, false);
    // Skirts are separate colliders that start slightly below the edge (see Sim), so a marble rolling
    // over the joint between two pieces can never catch on the hidden wall between them.
    if (side) {
      const absolute = base !== undefined ? base : this.meta.baseY, low = (p) => absolute === null ? p[1] - thick : Math.min(p[1] - 0.05, absolute);
      const S = this.buf(side, collide ? 'skirt' : 'ghost'), E = [];
      if (skirts[0]) E.push([nv, (k) => at(P, 0, k), (k) => at(P, 1, k)]);
      if (skirts[1]) E.push([nv, (k) => at(P, nu, k), (k) => at(P, nu - 1, k)]);
      if (skirts[2]) E.push([nu, (k) => at(P, k, 0), (k) => at(P, k, 1)]);
      if (skirts[3]) E.push([nu, (k) => at(P, k, nv), (k) => at(P, k, nv - 1)]);
      for (const [n, edge, inner] of E) {
        let run = 0;
        for (let k = 0; k < n; k++) {
          const a = edge(k), b = edge(k + 1), L = Math.hypot(b[0] - a[0], b[2] - a[2]); if (L < 1e-6) continue;
          let o = norm([b[2] - a[2], 0, a[0] - b[0]]); const inn = inner(k); if (dot(o, sub(a, inn)) < 0) o = mul(o, -1);
          const la = low(a), lb = low(b), v = [S.vert(a, o, [run, a[1]], [run, 0, L, a[1] - la], build, 1), S.vert(b, o, [run + L, b[1]], [run + L, 0, L, b[1] - lb], build, 1), S.vert([b[0], lb, b[2]], o, [run + L, lb], [run + L, b[1] - lb, L, b[1] - lb], build, 1), S.vert([a[0], la, a[2]], o, [run, la], [run, a[1] - la, L, a[1] - la], build, 1)];
          if (dot(cross(sub(b, a), [0, -1, 0]), o) > 0) S.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); else S.i.push(v[0], v[2], v[1], v[0], v[3], v[2]);
          run += L;
        }
      }
      if (absolute === null) { const G = this.buf(side, 'ghost'), ids = P.map((p) => G.vert([p[0], p[1] - thick, p[2]], [0, -1, 0], [p[0], p[2]], [0, 0, W, D], build, 2)); quads(G, ids, true); }
    }
    return id;
  }

  // ---------- floors ----------
  /** Flat platform with its min corner at x,z. */
  flat({ x, z, w, d, y, ...o }) { return this.patch({ size: [w, d], ...o, f: (u, v) => [x + u * w, y, z + v * d] }); }
  /** Slope. dir 'x' runs from y0 at min x to y1 at max x; 'z' likewise. ease: rounded ends (default true). */
  ramp({ x, z, w, d, y0, y1, dir = 'x', ease = true, ...o }) {
    const L = dir === 'x' ? w : d, n = ease ? Math.max(6, Math.ceil(L * 2.5)) : 1, h = (t) => lerp(y0, y1, ease ? smooth(t) : t);
    return this.patch({ mat: 'ramp', size: [w, d], nu: dir === 'x' ? n : 1, nv: dir === 'z' ? n : 1, ...o, f: (u, v) => [x + u * w, h(dir === 'x' ? u : v), z + v * d] });
  }
  /** Free height field: h(lx, lz) receives local coordinates 0..w, 0..d and returns y. */
  terrain({ x, z, w, d, h, res = 0.5, ...o }) { return this.patch({ size: [w, d], nu: Math.ceil(w / res), nv: Math.ceil(d / res), ...o, f: (u, v) => [x + u * w, h(u * w, v * d), z + v * d] }); }
  /** Annular corner around (cx,cz) from angle a0 to a1 (degrees; 0=+x, 90=+z). bank>0 lifts the outer edge. */
  curve({ cx, cz, r0, r1, a0, a1, y0, y1 = y0, bank = 0, dish = 0, ...o }) {
    const A = (a1 - a0) * Math.PI / 180, s = a0 * Math.PI / 180, nv = Math.max(6, Math.ceil(Math.abs(A) * r1 * 1.6)), nu = bank || dish ? Math.max(4, Math.ceil((r1 - r0) * 2)) : 2;
    // bank eases in and out at both ends so a banked corner always joins flat neighbours without a step
    const f = (u, v) => { const a = s + A * v, r = lerp(r0, r1, u), e = Math.sin(Math.PI * v) ** 0.8 || 0; return [cx + Math.cos(a) * r, lerp(y0, y1, smooth(v)) + (bank * u * u + dish * (2 * u - 1) ** 2) * e, cz + Math.sin(a) * r]; };
    return this.patch({ mat: 'ramp', nu, nv, size: [r1 - r0, Math.abs(A) * (r0 + r1) / 2], ...o, f });
  }
  stairs({ x, z, w, d, y0, y1, dir = 'x', steps = 5, ...o }) {
    for (let k = 0; k < steps; k++) { const y = lerp(y0, y1, k / (steps - 1 || 1)), a = (dir === 'x' ? w : d) / steps; this.flat({ x: dir === 'x' ? x + k * a : x, z: dir === 'z' ? z + k * a : z, w: dir === 'x' ? a : w, d: dir === 'z' ? a : d, y, ...o }); }
  }
  /** Round platform. hole: inner radius to leave open. dish: centre depth (bowl) or height (negative). */
  disc({ cx, cz, r, y, hole = 0, dish = 0, ...o }) {
    const nv = Math.max(24, Math.ceil(r * 8)), nu = dish ? Math.max(4, Math.ceil(r * 2)) : 1;
    return this.patch({ nu, nv, uv: (u, v, p) => [p[0], p[2]], size: [r - hole, TAU * r], skirts: [hole ? 1 : 0, 1, 0, 0], ...o, f: (u, v) => { const q = lerp(hole, r, u), a = v * TAU; return [cx + Math.cos(a) * q, y - dish * (1 - (q / r) ** 2), cz + Math.sin(a) * q]; } });
  }
  /** Funnel that swallows the marble and drops it through a hole of radius r (>= 0.8) at yBottom. */
  funnel({ cx, cz, R: big, r = 0.9, yTop, yBottom, ...o }) {
    return this.patch({ mat: 'channel', side: null, nu: Math.ceil(big * 3), nv: Math.max(32, Math.ceil(big * 9)), size: [big - r, TAU * big], ...o, f: (u, v) => { const q = lerp(r, big, u), a = v * TAU; return [cx + Math.cos(a) * q, lerp(yBottom, yTop, u ** 0.55), cz + Math.sin(a) * q]; } });
  }
  /** Swept trough or tube along a smooth curve through pts ([x,y,z] = centre of the marble's rolling line, i.e.
   *  the lowest point of the profile). profile: 'half' (U), 'gutter' (shallow), 'tube' (closed). */
  channel({ pts, r = 1.1, profile = 'half', mat = profile === 'tube' ? 'glass' : 'channel', res = 0.45, open = 0, ...o }) {
    const S = spline(pts), n = Math.max(4, Math.ceil(S.length / res)), span = profile === 'tube' ? TAU : profile === 'gutter' ? 1.9 : Math.PI + open, seg = profile === 'tube' ? 24 : profile === 'gutter' ? 10 : 16;
    const f = (u, v) => { const { p, t } = S.at(v), rt = norm(cross(t, [0, 1, 0])), up = norm(cross(rt, t)), a = (u - 0.5) * span; return add(add(p, mul(rt, Math.sin(a) * r)), mul(up, r - Math.cos(a) * r)); };
    const id = this.patch({ mat, side: null, nu: seg, nv: n, size: [span * r, S.length], uv: (u, v) => [u * span * r, v * S.length], ...o, f });
    if (profile !== 'tube') for (const u of [0, 1]) this.rail({ pts: Array.from({ length: n + 1 }, (_, k) => f(u, k / n)), r: 0.1, raw: true });
    return id;
  }
  // ---------- boards made of square cells (the classics) ----------
  /** An exact board of square tiles: cells = [[column, row, h00, h10, h01, h11], ...], a height for every corner of every
   *  tile (00 = min x / min z, 10 = +x, 01 = +z, 11 = both; null = that corner is missing, which leaves half a tile). Each tile
   *  is split from 00 to 11. Neighbours keep their own heights: where they differ there is a true cliff.
   *  x, z shift the whole board. base = where the blocks stand. mats = slots {flat, slope, side}; mat(cell) may return another slot
   *  for a tile ('ice', 'floor2', ...). tunnels = [{x, z, w, d, floor, ceiling}] opens a passage through solid tiles.
   *  Tiles are gathered into chunks of up to `chunk` x `chunk` that fly in one after another, starting `from` [x, z].
   *  For the theme: uv() is world x,z on tops and (distance along the wall, y) on sides; edgeDistance() is the distance to the nearest
   *  drop, along the row, the column or the cut of a half tile; aBuild and aFace as everywhere. Returns the number of chunks. */
  cells({ cells, x: ox = 0, z: oz = 0, base = this.meta.baseY ?? 0, mats = {}, mat = null, tunnels = [], chunk = 7, from = [cells[0][0], cells[0][1]] }) {
    const M = { flat: 'floor', slope: 'ramp', side: 'side', ...mats }, key = (c, r) => c * 4096 + r, C = new Map(), EPS = 1e-6;
    for (const [c, r, ...h] of cells) C.set(key(c, r), { c, r, h, t: tunnels.find((t) => c >= t.x && c < t.x + t.w && r >= t.z && r < t.z + t.d) || null, id: 0 });
    const at = (c, r) => C.get(key(c, r)), list = [...C.values()];
    // the four straight edges: neighbour, my two corners, its two corners (in the same order), outward normal
    const EDGES = [[-1, 0, 0, 2, 1, 3, [-1, 0, 0]], [1, 0, 1, 3, 0, 2, [1, 0, 0]], [0, -1, 0, 1, 2, 3, [0, 0, -1]], [0, 1, 2, 3, 0, 1, [0, 0, 1]]], CORNER = [[0, 0], [1, 0], [0, 1], [1, 1]];
    // --- chunks: tiles that hang together without a cliff, inside a window, nearest to the start first
    const far = new Map(), Q = []; { let s = at(from[0], from[1]) || list[0]; const left = new Set(list); while (left.size) { if (!s) { let b = 1e9; for (const q of left) { const d = Math.hypot(q.c - from[0], q.r - from[1]); if (d < b) { b = d; s = q; } } } const line = [s]; far.set(s, Q.length); left.delete(s); for (const q of line) { Q.push(q); for (const [dc, dr] of EDGES) { const n = at(q.c + dc, q.r + dr); if (n && left.has(n)) { left.delete(n); far.set(n, Q.length + line.length); line.push(n); } } } s = null; } }
    const joined = (q, n, [, , a, b, a2, b2]) => { const f = (v, w) => v === null || w === null || Math.abs(v - w) < 0.3; return (q.h[a] !== null || q.h[b] !== null) && f(q.h[a], n.h[a2]) && f(q.h[b], n.h[b2]); }, groups = [];
    for (const s of Q) { if (s.g) continue; const G = { q: [s] }; s.g = G; let a = s.c, b = s.c, c = s.r, d = s.r; for (const q of G.q) for (const e of EDGES) { const n = at(q.c + e[0], q.r + e[1]); if (!n || n.g || !joined(q, n, e)) continue; const a2 = Math.min(a, n.c), b2 = Math.max(b, n.c), c2 = Math.min(c, n.r), d2 = Math.max(d, n.r); if (b2 - a2 >= chunk || d2 - c2 >= chunk) continue; a = a2; b = b2; c = c2; d = d2; n.g = G; G.q.push(n); } groups.push(G); }
    for (const G of groups) if (G.q.length < 5) { let to = null; for (const q of G.q) for (const e of EDGES) { const n = at(q.c + e[0], q.r + e[1]); if (n && n.g !== G && joined(q, n, e) && (!to || n.g.q.length < to.q.length)) to = n.g; } if (to) { for (const q of G.q) { q.g = to; to.q.push(q); } G.q = []; } } // crumbs join their neighbours
    const kept = groups.filter((g) => g.q.length); for (const G of kept) { const id = ++this.pieces, s = [0, 0, 0]; for (const q of G.q) { s[0] += q.c + 0.5; s[1] += q.h[0]; s[2] += q.r + 0.5; } const n = G.q.length; G.build = [ox + s[0] / n, s[1] / n, oz + s[2] / n, id]; }
    // --- how far a drop is, along the row and along the column
    const drop = (q, e) => { const n = at(q.c + e[0], q.r + e[1]); if (!n) return true; const l = Math.min(...[[e[2], e[4]], [e[3], e[5]]].map(([i, j]) => (q.h[i] === null || n.h[j] === null ? 0 : n.h[j] - q.h[i]))); return l < -0.02 || (e[2] !== undefined && [e[4], e[5]].some((j) => n.h[j] === null)); };
    const run = (q, dc, dr, e) => { let n = 0, p = q; while (n < 24 && !drop(p, e)) { p = at(p.c + dc, p.r + dr); n++; if (!p) break; } return n; };
    // --- tops
    const v3 = (q, k, y) => [ox + q.c + CORNER[k][0], y, oz + q.r + CORNER[k][1]], nrm = (a, b, c) => { const n = norm(cross(sub(b, a), sub(c, a))); return n[1] < 0 ? mul(n, -1) : n; };
    const tris = (B, q, y, local, face, up = true) => { // y: four heights
      const p = [0, 1, 2, 3].map((k) => (y[k] === null ? null : v3(q, k, y[k]))), T = []; if (p[2]) T.push([0, 2, 3]); if (p[1]) T.push([0, 3, 1]); const same = T.length < 2 || Math.abs(y[0] + y[3] - y[1] - y[2]) < EPS, ids = [];
      for (const t of T) { const n = mul(nrm(...t.map((k) => p[k])), up ? 1 : -1), w = t.map((k) => (same && ids[k] !== undefined ? ids[k] : (ids[k] = B.vert(p[k], n, [p[k][0], p[k][2]], local(CORNER[k]), q.g.build, face)))); B.i.push(w[0], ...(up ? [w[1], w[2]] : [w[2], w[1]])); }
    };
    for (const q of list) {
      const real = q.h.filter((v) => v !== null), flat = real.every((v) => Math.abs(v - real[0]) < EPS), slot = mat?.([q.c, q.r, ...q.h]) || (flat ? M.flat : M.slope), half = real.length < 4;
      const w = run(q, -1, 0, EDGES[0]), e = run(q, 1, 0, EDGES[1]), n = run(q, 0, -1, EDGES[2]), s = run(q, 0, 1, EDGES[3]);
      // half a tile: the first pair measures the distance to its cut, so that a trim follows the diagonal
      const local = half ? ([u, v]) => [Math.abs(u - v) * Math.SQRT1_2, 50, 100, 100] : ([u, v]) => [w + u, n + v, w + 1 + e, n + 1 + s]; tris(this.buf(slot, 'top'), q, q.h, local, 0);
      if (q.t) { const y = [0, 1, 2, 3].map(() => q.t.floor), wide = ([u, v]) => [q.c - q.t.x + u + 9, q.r - q.t.z + v + 9, 99, 99]; tris(this.buf(M.tunnel || M.flat, 'top'), q, y, wide, 0); tris(this.buf(M.side, 'wall'), q, y.map(() => q.t.ceiling), wide, 2, false); }
    }
    // --- sides: along every edge, whatever is solid here and open next door. Profiles that cross are cut where they cross.
    const layers = (q, a, b) => (q ? (q.t ? [[base, base], [q.t.floor, q.t.floor], [q.t.ceiling, q.t.ceiling], [q.h[a], q.h[b]]] : [[base, base], [q.h[a], q.h[b]]]) : []), val = (l, t) => l[0] + (l[1] - l[0]) * t, inside = (L, y, t) => { for (let k = 0; k < L.length; k += 2) if (y > val(L[k], t) && y < val(L[k + 1], t)) return true; return false; };
    const strips = new Map(), wall = (q, A, B, n, line, start, len, mine, theirs, kind) => { // A, B: [x, z] of the two ends
      const L = [...mine, ...theirs], cut = new Set([0, 1]); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const d0 = L[i][0] - L[j][0], d1 = L[i][1] - L[j][1]; if (d0 * d1 < -1e-12) cut.add(d0 / (d0 - d1)); } const T = [...cut].sort((p, r) => p - r);
      for (let k = 1; k < T.length; k++) { const t0 = T[k - 1], t1 = T[k], m = (t0 + t1) / 2, S = [...L].sort((p, r) => val(p, m) - val(r, m)); let lo = null; for (let j = 1; j < S.length; j++) { const y = (val(S[j - 1], m) + val(S[j], m)) / 2, open = val(S[j], m) - val(S[j - 1], m) > EPS && inside(mine, y, m) && !inside(theirs, y, m); if (open && !lo) lo = S[j - 1]; if (lo && (!open || j === S.length - 1)) { const hi = open ? S[j] : S[j - 1], K = line + '|' + kind; if (!strips.has(K)) strips.set(K, []); strips.get(K).push({ q, n, kind, s0: start + t0 * len, s1: start + t1 * len, a: [lerp(A[0], B[0], t0), lerp(A[1], B[1], t0)], b: [lerp(A[0], B[0], t1), lerp(A[1], B[1], t1)], hi: [val(hi, t0), val(hi, t1)], lo: [val(lo, t0), val(lo, t1)] }); lo = null; } } }
    };
    for (const q of list) {
      EDGES.forEach((e, k) => {
        const [dc, dr, a, b, a2, b2, n] = e; if (q.h[a] === null || q.h[b] === null) return; let o = at(q.c + dc, q.r + dr); if (o && (o.h[a2] === null || o.h[b2] === null)) o = null; // the missing half of a tile is open
        const A = [q.c + CORNER[a][0], q.r + CORNER[a][1]], B = [q.c + CORNER[b][0], q.r + CORNER[b][1]], line = k + ':' + (k < 2 ? A[0] : A[1]), mine = layers(q, a, b); wall(q, A, B, n, line, k < 2 ? A[1] : A[0], 1, mine, layers(o, a2, b2), 'wall');
        if (o && o.g !== q.g) wall(q, A, B, n, line, k < 2 ? A[1] : A[0], 1, [[base, base], [Math.min(q.h[a], o.h[a2]) - 0.03, Math.min(q.h[b], o.h[b2]) - 0.03]], [], 'ghost'); // never seen once the board stands, but a chunk in flight is a solid block
      });
      if (q.h[1] === null || q.h[2] === null) { const s = q.h[1] === null ? 1 : -1; wall(q, [q.c, q.r], [q.c + 1, q.r + 1], [s * Math.SQRT1_2, 0, -s * Math.SQRT1_2], 'd' + s + ':' + (q.c - q.r), q.c * Math.SQRT2, Math.SQRT2, layers(q, 0, 3), [], 'wall'); }
    }
    for (const L of strips.values()) { // neighbours on one line form one wall, so that a theme can turn its corners
      L.sort((p, r) => p.s0 - r.s0); let i = 0; while (i < L.length) { let j = i + 1, end = L[i].s1; while (j < L.length && L[j].s0 < end + 1e-4) end = Math.max(end, L[j++].s1); const s0 = L[i].s0, W = end - s0;
        for (; i < j; i++) { const { q, n, kind, a, b, hi, lo, s0: p0, s1: p1 } = L[i], S = this.buf(M.side, kind), P = (e, y, s, d, h) => S.vert([ox + e[0], y, oz + e[1]], n, [s, y], [s - s0, d, W, h], q.g.build, 1), h0 = hi[0] - lo[0], h1 = hi[1] - lo[1], v = [P(a, hi[0], p0, 0, h0), P(b, hi[1], p1, 0, h1), P(b, lo[1], p1, h1, h1), P(a, lo[0], p0, h0, h0)], out = dot(cross([b[0] - a[0], 0, b[1] - a[1]], [0, -1, 0]), n) > 0; S.i.push(v[0], ...(out ? [v[1], v[2]] : [v[2], v[1]]), v[0], ...(out ? [v[2], v[3]] : [v[3], v[2]])); } }
    }
    return kept.length;
  }
  /** Round pipe along a polyline with rounded bends; it may go straight up or down. pts: centre line. r radius, bend = radius of the
   *  bends, bore = [r at the start, r at the end] flares the mouths over 1.2 units. cut = other centre lines [{pts, r, bend}] whose inside
   *  opens a hole in this wall (a junction needs it both ways). Collars of slot `collar` sit on both ends and every `every` units. */
  pipe({ pts, r = 0.98, bend = 1.5, mat = 'pipe', collar = 'metal', every = 4, bore = null, cut = [], collars = [1, 1] }) {
    const L = rounded(pts, bend), n = L.length - 1, seg = 24, id = ++this.pieces, B = this.buf(mat, 'top'), S = [0]; for (let k = 1; k <= n; k++) S.push(S[k - 1] + dist(L[k], L[k - 1])); const len0 = S[n], mid = L[n >> 1], build = [...mid, id];
    let t = norm(sub(L[1], L[0])), side = norm(cross(t, Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])); const F = L.map((p, k) => { const d = norm(sub(L[Math.min(n, k + 1)], L[Math.max(0, k - 1)])); side = norm(sub(side, mul(d, dot(side, d)))); return { p, d, a: side, b: cross(d, side) }; }); // the frame is carried along, so nothing twists at a vertical stretch
    const wide = (s) => { let q = r; if (bore) { if (s < 1.2) q = lerp(bore[0], r, smooth(s / 1.2)); if (len0 - s < 1.2) q = lerp(bore[1], q, smooth((len0 - s) / 1.2)); } return q; };
    // how far p is outside the bore of the pipes that join this one; the wall is trimmed exactly where that is nought
    const holes = cut.map((c) => ({ L: rounded(c.pts, c.bend ?? bend), r: (c.r ?? r) - 0.012 })), out = (p) => Math.min(9, ...holes.map((h) => { let d = 9; for (let k = 1; k < h.L.length; k++) { const a = h.L[k - 1], u = sub(h.L[k], a), f = clamp(dot(sub(p, a), u) / dot(u, u)); d = Math.min(d, dist(p, add(a, mul(u, f)))); } return d - h.r; }));
    const rows = F.map((f, k) => { const q = wide(S[k]); return Array.from({ length: seg + 1 }, (_, j) => { const a = (j / seg) * TAU, o = add(mul(f.a, Math.cos(a)), mul(f.b, Math.sin(a))), p = add(f.p, mul(o, q)); return { p, o, u: (j / seg) * TAU * r, s: S[k], d: holes.length ? out(p) : 1 }; }); }), put = (c) => (c.v ??= B.vert(c.p, c.o, [c.u, c.s], [c.u, c.s, TAU * r, len0], build, 1));
    const trim = (T) => { if (T.every((c) => c.d >= 0)) { B.i.push(...T.map(put)); return; } if (T.every((c) => c.d <= 0)) return; const P = []; T.forEach((c, i) => { const e = T[(i + 1) % 3]; if (c.d >= 0) P.push(c); if (c.d >= 0 !== e.d >= 0) { const t = c.d / (c.d - e.d); P.push({ p: mix3(c.p, e.p, t), o: norm(mix3(c.o, e.o, t)), u: lerp(c.u, e.u, t), s: lerp(c.s, e.s, t), d: 0 }); } }); for (let i = 2; i < P.length; i++) B.i.push(put(P[0]), put(P[i - 1]), put(P[i])); };
    for (let k = 0; k < n; k++) for (let j = 0; j < seg; j++) { const [a, b, c, d] = [rows[k][j], rows[k][j + 1], rows[k + 1][j + 1], rows[k + 1][j]]; trim([a, b, c]); trim([a, c, d]); }
    const ring = (k) => { const f = F[k], q = wide(S[k]), G = this.buf(collar, 'wall'), M = 10, id2 = ++this.pieces, bd = [...f.p, id2], R0 = []; for (let i = 0; i <= seg; i++) { const a = (i / seg) * TAU, o = add(mul(f.a, Math.cos(a)), mul(f.b, Math.sin(a))); R0.push(Array.from({ length: M + 1 }, (_, j) => { const c = (j / M) * TAU, m = add(mul(o, Math.cos(c)), mul(f.d, Math.sin(c))); return G.vert(add(add(f.p, mul(o, q + 0.1)), mul(m, 0.1)), m, [(i / seg) * TAU * q, (j / M) * 0.63], [1, 1, 2, 2], bd, 1); })); } for (let i = 0; i < seg; i++) for (let j = 0; j < M; j++) G.i.push(R0[i][j], R0[i + 1][j + 1], R0[i][j + 1], R0[i][j], R0[i + 1][j], R0[i + 1][j + 1]); };
    if (collar) { if (collars[0]) ring(0); if (collars[1]) ring(n); const m = Math.max(1, Math.round(len0 / every)); for (let j = 1; j < m; j++) { const s = (j / m) * len0; let k = 0; while (S[k] < s) k++; if (!holes.length || (out(add(F[k].p, mul(F[k].a, r))) > 0.3 && out(sub(F[k].p, mul(F[k].a, r))) > 0.3)) ring(k); } }
    return id;
  }
  // ---------- walls ----------
  /** Funnel that closes a rectangular hole in a board down to the round mouth of a pipe: hole {x, z, w, d} at height y, mouth [cx, cz] of radius r, `deep` lower. */
  hopper({ x, z, w, d, y, to, r, deep = 1.2, mat = 'funnel' }) {
    const B = this.buf(mat, 'top'), id = ++this.pieces, n = 64, m = 8, bd = [x + w / 2, y - deep / 2, z + d / 2, id], P = [], per = 2 * (w + d);
    const A = Array.from({ length: n }, (_, j) => (j / n) * TAU), rim = (a) => { const c = Math.cos(a), s = Math.sin(a), f = Math.min(c > 0 ? (x + w - to[0]) / c : c < 0 ? (x - to[0]) / c : 1e9, s > 0 ? (z + d - to[1]) / s : s < 0 ? (z - to[1]) / s : 1e9); return [to[0] + c * f, to[1] + s * f]; };
    for (const [cx, cz] of [[x, z], [x + w, z], [x, z + d], [x + w, z + d]]) { const a = (Math.atan2(cz - to[1], cx - to[0]) + TAU) % TAU; let b = 0; A.forEach((q, i) => { if (Math.abs(q - a) < Math.abs(A[b] - a)) b = i; }); A[b] = a; } // the corners of the hole are hit exactly
    for (let i = 0; i <= m; i++) { const t = i / m; P.push(Array.from({ length: n + 1 }, (_, j) => { const a = A[j % n], e = rim(a), c = [to[0] + Math.cos(a) * r, to[1] + Math.sin(a) * r]; return [lerp(e[0], c[0], t), y - deep * (t * 0.55 + t * t * 0.45), lerp(e[1], c[1], t)]; })); }
    const V = P.map((row, i) => row.map((p, j) => { const a = P[Math.min(m, i + 1)][j], b = P[Math.max(0, i - 1)][j], c = row[(j + 1) % n], e = row[(j + n - 1) % n]; let v = norm(cross(sub(c, e), sub(b, a))); if (v[1] < 0) v = mul(v, -1); return B.vert(p, v, [(j / n) * per, (i / m) * 2], [(j / n) * per, (i / m) * 2, per, 2], bd, 0); }));
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) B.i.push(V[i][j], V[i + 1][j + 1], V[i][j + 1], V[i][j], V[i + 1][j], V[i + 1][j + 1]);
    return id;
  }
  /** Upright wall along a polyline of [x,y,z] (y = floor). h height, t thickness. */
  wall({ pts, h = 1, t = 0.4, mat = 'wall', closed = false }) {
    const P = closed ? [...pts, pts[0]] : pts;
    for (let k = 0; k < P.length - 1; k++) {
      const a = P[k], b = P[k + 1], d = norm([b[0] - a[0], 0, b[2] - a[2]]), s = mul([-d[2], 0, d[0]], t / 2), e = mul(d, t / 2);
      const a2 = sub(a, e), b2 = add(b, e), low = -0.3;
      const c = [sub(a2, s), sub(b2, s), add(b2, s), add(a2, s)], top = c.map((q) => add(q, [0, h, 0])), bot = c.map((q) => add(q, [0, low, 0]));
      this.solid(mat, top, bot);
    }
  }
  // closed box from 4 top and 4 bottom corners (counter-clockwise from below), one build unit
  solid(mat, top, bot) {
    const id = ++this.pieces, S = this.buf(mat, 'wall'), c = mix(top, bot), build = [...c, id];
    const quad = (q, face) => { let n = norm(cross(sub(q[1], q[0]), sub(q[2], q[0]))); const m = mul(add(add(q[0], q[1]), add(q[2], q[3])), 0.25); if (dot(n, sub(m, c)) < 0) { q = [q[3], q[2], q[1], q[0]]; n = mul(n, -1); } const W = dist(q[0], q[1]), D = dist(q[1], q[2]), uv = (p) => face === 0 ? [p[0], p[2]] : Math.abs(n[0]) > Math.abs(n[2]) ? [p[2], p[1]] : [p[0], p[1]]; const v = [S.vert(q[0], n, uv(q[0]), [0, 0, W, D], build, face), S.vert(q[1], n, uv(q[1]), [W, 0, W, D], build, face), S.vert(q[2], n, uv(q[2]), [W, D, W, D], build, face), S.vert(q[3], n, uv(q[3]), [0, D, W, D], build, face)]; S.i.push(v[0], v[1], v[2], v[0], v[2], v[3]); };
    quad(top, 0); quad(bot, 2); for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; quad([bot[k], bot[j], top[j], top[k]], 1); }
  }
  /** Rounded guard rail along a polyline; y is the floor height, the rail floats at `h`. */
  rail({ pts, r = 0.16, h = 0.34, mat = 'rail', closed = false, raw = false }) {
    const P = closed ? [...pts, pts[0]] : pts, n = P.length - 1, seg = 8, y = raw ? 0 : h, L = [0]; for (let k = 0; k < n; k++) L.push(L[k] + dist(P[k], P[k + 1]));
    const id = ++this.pieces, S = this.buf(mat, 'wall'), mid = P[Math.floor(n / 2)], build = [mid[0], mid[1], mid[2], id], rows = [];
    for (let k = 0; k <= n; k++) {
      const t = norm(sub(P[Math.min(n, k + 1)], P[Math.max(0, k - 1)])), rt = norm(cross(t, [0, 1, 0])), up = norm(cross(rt, t));
      let m = 1; if (k > 0 && k < n) { const a = norm(sub(P[k], P[k - 1])); m = 1 / Math.max(0.5, Math.abs(dot(a, t))); }
      rows.push(Array.from({ length: seg + 1 }, (_, q) => { const a = (q / seg) * TAU, nn = add(mul(rt, Math.cos(a)), mul(up, Math.sin(a))); return S.vert(add(add(P[k], [0, y, 0]), add(mul(rt, Math.cos(a) * r * m), mul(up, Math.sin(a) * r))), nn, [L[k], (q / seg) * TAU * r], [L[k], 0, L[n], 1], build, 1); }));
    }
    for (let k = 0; k < n; k++) for (let q = 0; q < seg; q++) S.i.push(rows[k][q], rows[k + 1][q], rows[k + 1][q + 1], rows[k][q], rows[k + 1][q + 1], rows[k][q + 1]);
    for (const k of [0, n]) { // end caps
      const o = norm(sub(P[k], P[k ? n - 1 : 1])), c = S.vert(add(P[k], [0, y, 0]), o, [0, 0], [1, 1, 2, 2], build, 1), at = rows[k].slice(0, seg).map((v) => S.vert(S.p.slice(v * 3, v * 3 + 3), o, [0, 0], [1, 1, 2, 2], build, 1));
      for (let q = 0; q < seg; q++) { const e = at[q], g = at[(q + 1) % seg], pt = (v) => S.p.slice(v * 3, v * 3 + 3), up = dot(cross(sub(pt(e), pt(c)), sub(pt(g), pt(c))), o) > 0; up ? S.i.push(c, e, g) : S.i.push(c, g, e); }
    }
  }
  /** Rails around a rectangle; sides is any of 'n' (min z) 's' (max z) 'w' (min x) 'e' (max x). inset keeps them on the floor. */
  edge({ x, z, w, d, y, sides = 'nesw', inset = 0.16, ...o }) {
    const a = x + inset, b = x + w - inset, c = z + inset, e = z + d - inset, L = { n: [[a, y, c], [b, y, c]], s: [[a, y, e], [b, y, e]], w: [[a, y, c], [a, y, e]], e: [[b, y, c], [b, y, e]] };
    for (const k of sides) this.rail({ pts: L[k], ...o });
  }

  // ---------- things that move ----------
  /** Kinematic piece. motion is one motion or a list, all pure functions of time. See CONTRACT.md. */
  // fence: [{size:[x,y,z], at:[x,y,z]}] adds invisible guard rails that ride along, for a model that draws its own (not with blink or crumble).
  mover({ id = 'm' + this.movers.length, shape, pos, yaw = 0, pitch = 0, roll = 0, mat = 'metal', motion = [], blink = null, crumble = null, look = null, ghost = false, fence = [], wake = null }) {
    const m = { id, shape, pos, quat: qEuler(yaw * Math.PI / 180, pitch * Math.PI / 180, roll * Math.PI / 180), mat, motion: [].concat(motion), blink, crumble, look, ghost, fence, order: ++this.pieces }; if (wake) m.wake = wake; // sleeps until a marble comes near: see Sim.asleep
    this.movers.push(m); return m;
  }
  /** Loose rigid body the marble can knock about: shape as in shapes.mjs, density relative to the marble. */
  prop({ shape, pos, yaw = 0, pitch = 0, roll = 0, mat = 'accent', density = 0.35, look = null, friction }) { this.props.push({ shape, pos, quat: qEuler(yaw * Math.PI / 180, pitch * Math.PI / 180, roll * Math.PI / 180), mat, density, look, friction, order: ++this.pieces }); }
  /** Row of dominoes from a to b ([x,y,z] on the floor). */
  dominoes({ from, to, n, size = [0.28, 1.7, 0.95], ...o }) { const yaw = -Math.atan2(to[2] - from[2], to[0] - from[0]) * 180 / Math.PI; for (let k = 0; k < n; k++) { const p = [0, 1, 2].map((i) => lerp(from[i], to[i], n > 1 ? k / (n - 1) : 0)); this.prop({ shape: { type: 'box', size }, pos: [p[0], p[1] + size[1] / 2 + 0.01, p[2]], yaw, density: 0.12, look: 'domino', ...o }); } }

  // ---------- zones (boxes are {x,y,z,w,h,d}: min corner and size, tested against the marble centre) ----------
  zone(z) { this.zones.push(z); return z; }
  wind({ box, force, period = 0, on = 1, phase = 0 }) { return this.zone({ kind: 'wind', box, force, period, on, phase }); }
  /** free: seconds for which steering does nothing after the push (the mouth of a pipe: no key held can pull a marble back in). */
  boost({ box, dir, speed = 16, free = 0 }) { return this.zone({ kind: 'boost', box, dir: norm(dir), speed, ...(free ? { free } : {}) }); }
  bouncePad({ box, up = 13 }) { return this.zone({ kind: 'bounce', box, up }); }
  /** Catapult: throws a marble that enters the box so that it lands on `to` after `t` seconds. hold = seconds it is caught in the middle first. */
  launch({ box, to, t = 1.2, hold = 0 }) { return this.zone({ kind: 'launch', box, to, t, ...(hold ? { hold } : {}) }); }
  well({ pos, r, pull = 30, core = 0 }) { return this.zone({ kind: 'well', pos, r, pull, core }); }
  /** Points once per race and group: for landing in the box after a jump, or just for coming through it (pass). points = a number, or a list for strips `step` wide along axis from `from` on. */
  award({ box, points, group = 'award' + this.zones.length, pass = false, axis = 'z', from = axis === 'x' ? box.x : box.z, step = 1 }) { return this.zone({ kind: 'award', box, points, group, pass, axis, from, step }); }
  reverse({ box }) { return this.zone({ kind: 'reverse', box }); }
  /** Deadly region (ink pool, lava, void slit). cause: 'ink' | 'void' | 'laser' */
  hazard({ box, cause = 'ink' }) { return this.zone({ kind: 'hazard', box, cause }); }
  checkpoint({ box, spawn }) { this.checkpoints.push({ box, spawn }); }
  /** A checkpoint nobody hears of: whoever comes through is put back here after a fall, but it pays nothing, says nothing and is not one of the numbered marks that splits and ghosts are compared by. */
  haven({ box, spawn }) { this.havens.push({ box, spawn }); }
  goal({ box, look = 'gate', yaw = 0 }) { this.goalZone = { box, look, yaw }; }
  crystal(...ps) { for (const p of ps) this.crystals.push(p); }

  // ---------- creatures ----------
  actor(a) { this.actors.push({ id: a.kind + this.actors.length, ...a }); }

  // ---------- autopilot route ----------
  /** wp([x,y,z], {v: speed, r: radius, gate: (sim)=>bool, turbo})
   *  Where the road parts and nobody can choose (a pipe with two mouths): list one road after the other. name: 'b' names a waypoint, or: 'b' on the first one of
   *  a road means "or b, whichever is nearer" (so both first ones name each other), then: 'c' on the last one of a road carries on at c. */
  wp(p, o = {}) { this.path.push({ p, v: 8, r: 1.2, ...o }); return this; }
  /** Scenery, no collision: {kind, pos, yaw, scale, seed, ...} drawn by the theme. */
  deco(d) { this.decor.push({ yaw: 0, scale: 1, ...d }); }

  build() {
    const statics = [], min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    let lo = 1e9, hi = -1e9; for (const [, b] of this.bufs) for (let k = 3; k < b.build.length; k += 4) { lo = Math.min(lo, b.build[k]); hi = Math.max(hi, b.build[k]); }
    for (const [key, b] of this.bufs) {
      const [mat, kind] = key.split('|');
      for (let k = 0; k < b.p.length; k++) { min[k % 3] = Math.min(min[k % 3], b.p[k]); max[k % 3] = Math.max(max[k % 3], b.p[k]); }
      const bd = new Float32Array(b.build); for (let k = 3; k < bd.length; k += 4) bd[k] = (bd[k] - lo) / (hi - lo || 1);
      statics.push({ mat, kind, positions: new Float32Array(b.p), normals: new Float32Array(b.n), uvs: new Float32Array(b.uv), locals: new Float32Array(b.local), builds: bd, faces: new Float32Array(b.face), indices: new Uint32Array(b.i) });
    }
    for (const w of this.path) for (const k of ['or', 'then']) if (typeof w[k] === 'string') { const i = this.path.findIndex((q) => q.name === w[k]); if (i < 0) throw new Error(`${this.meta.id}: no waypoint called ${w[k]}`); w[k] = i; }
    const m = this.meta; if (!m.spawn) throw new Error(m.id + ': spawn missing'); if (!this.goalZone) throw new Error(m.id + ': goal missing');
    const lowTop = Math.min(...statics.filter((s) => s.kind === 'top').flatMap((s) => { let q = 1e9; for (let k = 1; k < s.positions.length; k += 3) q = Math.min(q, s.positions[k]); return q; }));
    return { ...m, statics, movers: this.movers, props: this.props, zones: this.zones, crystals: this.crystals, actors: this.actors, path: this.path, decor: this.decor, checkpoints: this.checkpoints, havens: this.havens, goal: this.goalZone, bounds: { min, max }, killY: m.killY ?? lowTop - 7, pieces: hi - lo + 1, orderRange: [lo, hi] };
  }
}
function mix(a, b) { const s = [0, 0, 0]; for (const p of [...a, ...b]) for (let i = 0; i < 3; i++) s[i] += p[i] / 8; return s; }

/** Centripetal-ish Catmull-Rom through points, sampled by arc length. at(0..1) -> {p, t} */
export function spline(pts) {
  const P = [add(pts[0], sub(pts[0], pts[1])), ...pts, add(pts[pts.length - 1], sub(pts[pts.length - 1], pts[pts.length - 2]))], n = pts.length - 1, N = n * 40, L = [0], Q = [];
  const ev = (s) => { const k = Math.min(n - 1, Math.floor(s)), t = s - k, [a, b, c, d] = [P[k], P[k + 1], P[k + 2], P[k + 3]]; return [0, 1, 2].map((i) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t ** 3)); };
  for (let k = 0; k <= N; k++) { Q.push(ev((k / N) * n)); if (k) L.push(L[k - 1] + dist(Q[k], Q[k - 1])); }
  const length = L[N], pos = (v) => { const s = clamp(v) * length; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] <= s) a = m; else b = m; } const t = (s - L[a]) / (L[b] - L[a] || 1); return [0, 1, 2].map((i) => lerp(Q[a][i], Q[b][i], t)); };
  return { length, at: (v) => { const h = 0.004; return { p: pos(v), t: norm(sub(pos(Math.min(1, v + h)), pos(Math.max(0, v - h)))) }; } };
}

/** A polyline with its corners rounded to radius `bend`, sampled finely enough for a pipe (points about 0.45 apart at most). */
export function rounded(pts, bend = 1.5) {
  const out = [], to = (p) => { const q = out[out.length - 1]; if (!q) { out.push(p); return; } const l = dist(p, q); if (l < 1e-4) return; const n = Math.ceil(l / 0.45); for (let k = 1; k <= n; k++) out.push(mix3(q, p, k / n)); }; to(pts[0]);
  for (let k = 1; k < pts.length - 1; k++) { const p = pts[k], a = sub(pts[k - 1], p), b = sub(pts[k + 1], p), la = len(a), lb = len(b), c = clamp(dot(a, b) / (la * lb), -1, 1); if (c < -0.9995) { to(p); continue; } const half = Math.acos(c) / 2, share = (l, end) => l * (end ? 0.97 : 0.499), cutAt = Math.min(bend / Math.tan(half), share(la, k === 1), share(lb, k === pts.length - 2)), A = add(p, mul(a, cutAt / la)), rr = cutAt * Math.tan(half), M = add(p, mul(norm(add(mul(a, 1 / la), mul(b, 1 / lb))), rr / Math.sin(half))), u = mul(sub(A, M), 1 / rr), v = mul(a, -1 / la), turn = Math.PI - 2 * half; to(A); const m = Math.max(3, Math.ceil(turn / 0.2)); for (let j = 1; j <= m; j++) { const t = (j / m) * turn; out.push(add(M, add(mul(u, rr * Math.cos(t)), mul(v, rr * Math.sin(t))))); } } // a true arc
  to(pts[pts.length - 1]); return out;
}

// ---------- motion ----------
// Hand-made motion: keys = [[second, value...], ...] in rising order, repeated every `period` seconds. A key may end in 'ease' (the way TO it
// starts and stops gently), 'fall' (starts gently) or 'land' (stops gently); otherwise the way is straight. -> array of numbers.
function keyed(k, t, n) {
  const K = k.keys, T = k.period, x = ((((t + (k.phase || 0) * T) % T) + T) % T); let j = 0; while (j < K.length && K[j][0] <= x) j++; const b = K[j % K.length], a = K[(j + K.length - 1) % K.length], ta = a[0] - (j === 0 ? T : 0), tb = b[0] + (j === K.length ? T : 0);
  let f = tb > ta ? (x - ta) / (tb - ta) : 1; const how = b[n + 1]; if (how === 'ease') f = smooth(f); else if (how === 'fall') f *= f; else if (how === 'land') f = 1 - (1 - f) * (1 - f); return Array.from({ length: n }, (_, i) => lerp(a[i + 1], b[i + 1], f));
}
const wave = (m, t) => { // -> 0..1..0 with optional rests at both ends
  const T = m.period || 4, x = ((((t / T + (m.phase || 0)) % 1) + 1) % 1), rest = clamp(m.pause ?? 0.15, 0, 0.45), go = 0.5 - rest;
  if (x < rest / 2 || x >= 1 - rest / 2) return 0; if (x < rest / 2 + go) return smooth((x - rest / 2) / go);
  if (x < rest * 1.5 + go) return 1; return 1 - smooth((x - rest * 1.5 - go) / go);
};
/** Value of a 'cue' motion at time t: cues [[seconds, value], ...] in order within one period, eased from each to the next, round and round. */
export function cueAt(k, t) { const C = k.cues, T = k.period, x = (((t + (k.shift || 0)) % T) + T) % T; let i = C.length - 1; while (i >= 0 && C[i][0] > x) i--; const a = i < 0 ? [C[C.length - 1][0] - T, C[C.length - 1][1]] : C[i], b = i + 1 < C.length ? C[i + 1] : [C[0][0] + T, C[0][1]]; return lerp(a[1], b[1], smooth((x - a[0]) / (b[0] - a[0] || 1))); }
/** Pose of a mover at time t: writes out.p and out.q. */
export function moverPose(m, t, out = { p: [0, 0, 0], q: [0, 0, 0, 1] }) {
  let p = m.pos.slice(), q = m.quat;
  for (const k of m.motion) {
    if (k.type === 'slide') p = add(p, mul(k.by, wave(k, t)));
    else if (k.type === 'sine') p = add(p, mul(k.by, Math.sin((t / (k.period || 4) + (k.phase || 0)) * TAU)));
    else if (k.type === 'spin') q = qMul(qAxis(AXIS[k.axis || 'y'], (k.speed ?? 1) * t + (k.phase || 0) * TAU), q);
    else if (k.type === 'step') { const n = k.steps || 4, T = k.period || 2, x = t / T + (k.phase || 0), a = Math.floor(x) + smooth((x - Math.floor(x)) / (k.move ?? 0.35)); q = qMul(qAxis(AXIS[k.axis || 'y'], (a / n) * TAU), q); }
    else if (k.type === 'swing') q = qMul(qAxis(AXIS[k.axis || 'z'], (k.amp ?? 1) * Math.sin((t / (k.period || 3) + (k.phase || 0)) * TAU)), q);
    else if (k.type === 'orbit') { let x = t / (k.period || 6) + (k.phase || 0); if (k.linger) x -= (k.linger * Math.sin((k.stops || 4) * TAU * x)) / ((k.stops || 4) * TAU); /* slows down at each of its stops, the first one at phase 0 */ const a = x * TAU; p = add(p, [Math.cos(a) * k.r, k.dy ? Math.sin(a) * k.dy : 0, Math.sin(a) * k.r]); }
    else if (k.type === 'cue') { const v = cueAt(k, t); if (k.by) p = add(p, mul(k.by, v)); if (k.turn) { const r = qAxis(AXIS[k.axis || 'y'], k.turn * v), arm = k.arm || [0, 0, 0]; p = add(p, sub(qRot(r, arm), arm)); q = qMul(r, q); } } // arm: from the hinge to the middle of the piece
    else if (k.type === 'track') { const o = vehiclePose(k.line, k.table.dist(t + (k.lead || 0)) - (k.back || 0), k.bogie ?? 1.4, k.lift ?? 0.5); p = o.p; q = o.q; } // a vehicle on rails, see track.mjs
    else if (k.type === 'keys') p = add(p, keyed(k, t, 3)); // {keys: [[t, dx, dy, dz, how?], ...], period, phase}
    else if (k.type === 'turn') q = qMul(qAxis(AXIS[k.axis || 'z'], keyed(k, t, 1)[0]), q); // {keys: [[t, angle, how?], ...], axis, period, phase}
    else if (k.type === 'slam') { const T = k.period || 3, x = ((((t / T + (k.phase || 0)) % 1) + 1) % 1), d = x < 0.08 ? (x / 0.08) ** 2 : x < 0.3 ? 1 : 1 - smooth((x - 0.3) / 0.6); p = add(p, [0, -k.drop * d, 0]); }
  }
  out.p = p; out.q = q; return out;
}
/** Seconds after which a mover has been everywhere it ever goes (the slowest of its motions). */
export function moverPeriod(m) { return Math.max(0.5, ...m.motion.map((k) => k.type === 'spin' ? TAU / Math.max(0.01, Math.abs(k.speed ?? 1)) : k.type === 'step' ? Math.abs(k.steps || 4) * (k.period || 2) : k.type === 'track' ? k.table.period : k.period || { swing: 3, orbit: 6, slam: 3 }[k.type] || 4)); }
/** 1 solid .. 0 gone for a blinking piece. */
export function blinkState(b, t) { const T = b.period, x = ((((t / T + (b.phase || 0)) % 1) + 1) % 1), on = b.on ?? 0.6, w = (b.warn ?? 0.5) / T; return x < on - w ? 1 : x < on ? 1 - 0.5 * ((x - on + w) / w) : x > 1 - 0.12 / T ? 0.2 : 0; }

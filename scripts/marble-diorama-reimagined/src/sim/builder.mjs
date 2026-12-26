// CourseBuilder: the vocabulary used to write courses. See CONTRACT.md for the guide.
import { TAU, clamp, lerp, smooth, add, sub, mul, dot, cross, norm, dist, len, AXIS, qAxis, qMul, qEuler, qRot } from './math.mjs';

export const R = 0.5; // marble radius; one grid square is 1 unit

// How each surface slot behaves. The look of a slot is chosen by the theme.
export const SURFACES = {
  floor: { friction: 1.0, bounce: 0.18 }, floor2: { friction: 1.0, bounce: 0.18 },
  ramp: { friction: 1.0, bounce: 0.12 }, channel: { friction: 1.0, bounce: 0.1 },
  wall: { friction: 0.35, bounce: 0.35 }, rail: { friction: 0.15, bounce: 0.45 }, side: { friction: 0.3, bounce: 0.3 },
  accent: { friction: 1.0, bounce: 0.2 }, metal: { friction: 0.9, bounce: 0.35 }, glass: { friction: 0.9, bounce: 0.3 },
  ice: { friction: 0.06, bounce: 0.1, grip: 0.3 }, sticky: { friction: 1.4, bounce: 0.02, drag: 2.2 },
  bouncy: { friction: 0.9, bounce: 0.95 },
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
    this.pieces = 0; this.movers = []; this.props = []; this.zones = []; this.crystals = []; this.actors = []; this.path = []; this.decor = []; this.checkpoints = [];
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
  // ---------- walls ----------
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
  mover({ id = 'm' + this.movers.length, shape, pos, yaw = 0, pitch = 0, roll = 0, mat = 'metal', motion = [], blink = null, crumble = null, look = null, ghost = false, fence = [] }) {
    const m = { id, shape, pos, quat: qEuler(yaw * Math.PI / 180, pitch * Math.PI / 180, roll * Math.PI / 180), mat, motion: [].concat(motion), blink, crumble, look, ghost, fence, order: ++this.pieces };
    this.movers.push(m); return m;
  }
  /** Loose rigid body the marble can knock about: shape as in shapes.mjs, density relative to the marble. */
  prop({ shape, pos, yaw = 0, pitch = 0, roll = 0, mat = 'accent', density = 0.35, look = null, friction }) { this.props.push({ shape, pos, quat: qEuler(yaw * Math.PI / 180, pitch * Math.PI / 180, roll * Math.PI / 180), mat, density, look, friction, order: ++this.pieces }); }
  /** Row of dominoes from a to b ([x,y,z] on the floor). */
  dominoes({ from, to, n, size = [0.28, 1.7, 0.95], ...o }) { const yaw = -Math.atan2(to[2] - from[2], to[0] - from[0]) * 180 / Math.PI; for (let k = 0; k < n; k++) { const p = [0, 1, 2].map((i) => lerp(from[i], to[i], n > 1 ? k / (n - 1) : 0)); this.prop({ shape: { type: 'box', size }, pos: [p[0], p[1] + size[1] / 2 + 0.01, p[2]], yaw, density: 0.12, look: 'domino', ...o }); } }

  // ---------- zones (boxes are {x,y,z,w,h,d}: min corner and size, tested against the marble centre) ----------
  zone(z) { this.zones.push(z); return z; }
  wind({ box, force, period = 0, on = 1, phase = 0 }) { return this.zone({ kind: 'wind', box, force, period, on, phase }); }
  boost({ box, dir, speed = 16 }) { return this.zone({ kind: 'boost', box, dir: norm(dir), speed }); }
  bouncePad({ box, up = 13 }) { return this.zone({ kind: 'bounce', box, up }); }
  /** Catapult: throws a marble that enters the box so that it lands on `to` after `t` seconds. */
  launch({ box, to, t = 1.2 }) { return this.zone({ kind: 'launch', box, to, t }); }
  well({ pos, r, pull = 30, core = 0 }) { return this.zone({ kind: 'well', pos, r, pull, core }); }
  reverse({ box }) { return this.zone({ kind: 'reverse', box }); }
  /** Deadly region (ink pool, lava, void slit). cause: 'ink' | 'void' | 'laser' */
  hazard({ box, cause = 'ink' }) { return this.zone({ kind: 'hazard', box, cause }); }
  checkpoint({ box, spawn }) { this.checkpoints.push({ box, spawn }); }
  goal({ box, look = 'gate', yaw = 0 }) { this.goalZone = { box, look, yaw }; }
  crystal(...ps) { for (const p of ps) this.crystals.push(p); }

  // ---------- creatures ----------
  actor(a) { this.actors.push({ id: a.kind + this.actors.length, ...a }); }

  // ---------- autopilot route ----------
  /** wp([x,y,z], {v: speed, r: radius, gate: (sim)=>bool, turbo}) */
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
    const m = this.meta; if (!m.spawn) throw new Error(m.id + ': spawn missing'); if (!this.goalZone) throw new Error(m.id + ': goal missing');
    const lowTop = Math.min(...statics.filter((s) => s.kind === 'top').flatMap((s) => { let q = 1e9; for (let k = 1; k < s.positions.length; k += 3) q = Math.min(q, s.positions[k]); return q; }));
    return { ...m, statics, movers: this.movers, props: this.props, zones: this.zones, crystals: this.crystals, actors: this.actors, path: this.path, decor: this.decor, checkpoints: this.checkpoints, goal: this.goalZone, bounds: { min, max }, killY: m.killY ?? lowTop - 7, pieces: hi - lo + 1, orderRange: [lo, hi] };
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

// ---------- motion ----------
const wave = (m, t) => { // -> 0..1..0 with optional rests at both ends
  const T = m.period || 4, x = ((((t / T + (m.phase || 0)) % 1) + 1) % 1), rest = clamp(m.pause ?? 0.15, 0, 0.45), go = 0.5 - rest;
  if (x < rest / 2 || x >= 1 - rest / 2) return 0; if (x < rest / 2 + go) return smooth((x - rest / 2) / go);
  if (x < rest * 1.5 + go) return 1; return 1 - smooth((x - rest * 1.5 - go) / go);
};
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
    else if (k.type === 'slam') { const T = k.period || 3, x = ((((t / T + (k.phase || 0)) % 1) + 1) % 1), d = x < 0.08 ? (x / 0.08) ** 2 : x < 0.3 ? 1 : 1 - smooth((x - 0.3) / 0.6); p = add(p, [0, -k.drop * d, 0]); }
  }
  out.p = p; out.q = q; return out;
}
/** Seconds after which a mover has been everywhere it ever goes (the slowest of its motions). */
export function moverPeriod(m) { return Math.max(0.5, ...m.motion.map((k) => k.type === 'spin' ? TAU / Math.max(0.01, Math.abs(k.speed ?? 1)) : k.type === 'step' ? Math.abs(k.steps || 4) * (k.period || 2) : k.period || { swing: 3, orbit: 6, slam: 3 }[k.type] || 4)); }
/** 1 solid .. 0 gone for a blinking piece. */
export function blinkState(b, t) { const T = b.period, x = ((((t / T + (b.phase || 0)) % 1) + 1) % 1), on = b.on ?? 0.6, w = (b.warn ?? 0.5) / T; return x < on - w ? 1 : x < on ? 1 - 0.5 * ((x - on + w) / w) : x > 1 - 0.12 / T ? 0.2 : 0; }

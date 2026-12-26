// A Plan is one piece of a dream, written in its own little coordinate system: f runs forward along the path,
// s runs sideways (+s is always the side nearer the camera, whichever way the path is heading) and y is height
// relative to the entry. The same Plan code runs twice: first dry (b = null) to learn its footprint while the
// layout is being searched, then for real into a CourseBuilder.
import { TAU, lerp, smooth, qRot } from '../sim/math.mjs';
import { moverPose, blinkState, R } from '../sim/builder.mjs';

export const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // headings 0:+x 1:+z 2:-x 3:-z
export const HEADROOM = 5;
const DEEP = -1000, snap = (v) => Math.round(v * 64) / 64, sq = Math.sqrt;
/** Heading after a turn: 1 toward the camera side (+s), -1 away from it, 2 about-face. */
export const turned = (h, t) => (t === 2 ? (h + 2) % 4 : t === 0 ? h : t === 1 ? (h % 2 ? 0 : 1) : h % 2 ? 2 : 3);
const find = (sim, id) => sim.movers.find((o) => o.m.id === id);

export class Plan {
  /** pose {x,y,z,h,w}; ctx {solid (blocks reach the table), base, D difficulty, rails 0..1, r rng} */
  constructor(b, pose, ctx, name) {
    this.b = b; this.pose = pose; this.ctx = ctx; this.name = name; this.r = ctx.r; this.D = ctx.D; this.solid = ctx.solid;
    this.F = DIR[pose.h]; this.S = DIR[pose.h % 2 ? 0 : 1]; this.even = pose.h % 2 === 0;
    this.boxes = []; this.way = []; this.gems = []; this.wait = 0; this.n = 0; this.style = 'block'; this.tag = `${name}${ctx.k ?? 0}`;
  }
  // ---------- frame ----------
  W(f, s, y = 0) { const p = this.pose, F = this.F, S = this.S; return [snap(p.x + F[0] * f + S[0] * s), p.y + y, snap(p.z + F[1] * f + S[1] * s)]; }
  V(f, s, y = 0) { const F = this.F, S = this.S; return [F[0] * f + S[0] * s, y, F[1] * f + S[1] * s]; }
  /** World point to local [f, s, y]. */
  L(p) { const q = this.pose, x = p[0] - q.x, z = p[2] - q.z; return [x * this.F[0] + z * this.F[1], x * this.S[0] + z * this.S[1], p[1] - q.y]; }
  rect(f0, f1, s0, s1) { const a = this.W(f0, s0), c = this.W(f1, s1); return { x: Math.min(a[0], c[0]), z: Math.min(a[2], c[2]), w: Math.abs(a[0] - c[0]), d: Math.abs(a[2] - c[2]) }; }
  /** Claim space. lo/hi are relative heights (lo null = down to the table). clear: see-through. */
  claim(f0, f1, s0, s1, lo, hi, clear = false) { const q = this.rect(f0, f1, s0, s1), y = this.pose.y; this.boxes.push({ x0: q.x, x1: q.x + q.w, z0: q.z, z1: q.z + q.d, lo: lo === null ? (this.solid ? DEEP : y - 2) : y + lo, hi: y + hi, clear }); }
  zoneBox(f0, f1, s0, s1, y0, y1) { const q = this.rect(f0, f1, s0, s1); return { x: q.x, y: this.pose.y + y0, z: q.z, w: q.w, h: y1 - y0, d: q.d }; }
  get slab() { return !this.solid || this.style === 'pier'; }
  under(o) { return this.solid && (this.style === 'pier' || o.slab) ? { base: null, thick: o.thick ?? 1.2 } : o.thick ? { thick: o.thick } : {}; }
  low(y, o) { return this.solid && this.style !== 'pier' && !o.slab ? null : y - (o.thick ?? 1.4); }

  // ---------- floors ----------
  floor(f0, f1, s0, s1, y = 0, o = {}) { const { slab, legs, ...rest } = o; this.claim(f0, f1, s0, s1, this.low(y, o), y); this.b?.flat({ ...this.rect(f0, f1, s0, s1), y: this.pose.y + y, ...this.under(o), ...rest }); if (legs !== false && this.solid && (this.style === 'pier' || slab)) this.legs(f0, f1, s0, s1, () => y); return this; }
  /** Floor with a differently coloured runner or panel let into it: inlay {f0,f1,s0,s1,mat}. */
  inlaid(f0, f1, s0, s1, y, i, o = {}) {
    this.claim(f0, f1, s0, s1, this.low(y, o), y); const { slab, legs, ...rest } = o, b = this.b;
    if (b) { const go = (a, c, d, e, x = {}) => { if (c - a > 0.01 && e - d > 0.01) b.flat({ ...this.rect(a, c, d, e), y: this.pose.y + y, ...this.under(o), ...rest, ...x }); }; go(f0, i.f0, s0, s1); go(i.f1, f1, s0, s1); go(i.f0, i.f1, s0, i.s0); go(i.f0, i.f1, i.s1, s1); go(i.f0, i.f1, i.s0, i.s1, { mat: i.mat || 'floor2' }); }
    if (this.solid && this.style === 'pier') this.legs(f0, f1, s0, s1, () => y); return this;
  }
  slope(f0, f1, s0, s1, y0, y1, o = {}) {
    const { slab, ease = true, ...rest } = o; const n = Math.max(1, Math.ceil((f1 - f0) / 3)); // several boxes keep the footprint honest on long ramps
    for (let k = 0; k < n; k++) { const a = k / n, c = (k + 1) / n, h = (t) => lerp(y0, y1, ease ? smooth(t) : t), hi = Math.max(h(a), h(c)), lo = Math.min(h(a), h(c)); this.claim(lerp(f0, f1, a), lerp(f0, f1, c), s0, s1, this.low(lo, o), hi); }
    const q = this.rect(f0, f1, s0, s1), up = this.pose.h < 2, y = this.pose.y; this.b?.ramp({ ...q, y0: y + (up ? y0 : y1), y1: y + (up ? y1 : y0), dir: this.even ? 'x' : 'z', ease, ...this.under(o), ...rest });
    if (this.solid && (this.style === 'pier' || slab)) this.legs(f0, f1, s0, s1, (f) => { const t = (f - f0) / (f1 - f0); return lerp(y0, y1, ease ? smooth(t) : t); }); return this;
  }
  /** Height field h(f, s) in local units; lo/hi give its range. */
  hills(f0, f1, s0, s1, h, lo, hi, o = {}) {
    const { slab, res = 0.5, ...rest } = o; this.claim(f0, f1, s0, s1, this.low(lo, o), hi); const q = this.rect(f0, f1, s0, s1), y = this.pose.y;
    this.b?.terrain({ ...q, res, h: (lx, lz) => { const l = this.L([q.x + lx, 0, q.z + lz]); return y + h(l[0], l[1]); }, ...this.under(o), ...rest }); if (this.solid && this.style === 'pier') this.legs(f0, f1, s0, s1, () => lo); return this;
  }
  /** Annular corner about (cf,cs); angles in degrees, 0 = forward, 90 = toward +s. Same shape as builder.curve. */
  arc({ cf, cs, r0, r1, a0, a1, y0, y1 = y0, bank = 0, rail = 1, inner = false, ...o }) {
    const A = ((a1 - a0) * Math.PI) / 180, st = (a0 * Math.PI) / 180, nv = Math.max(8, Math.ceil(Math.abs(A) * r1 * 1.6)), nu = bank ? Math.max(4, Math.ceil((r1 - r0) * 2)) : 2;
    const f = (u, v) => { const a = st + A * v, r = lerp(r0, r1, u), e = v <= 0 || v >= 1 ? 0 : Math.sin(Math.PI * v) ** 0.8, c = Math.abs(Math.cos(a)) < 1e-9 ? 0 : Math.cos(a), n = Math.abs(Math.sin(a)) < 1e-9 ? 0 : Math.sin(a), p = this.pose; return [p.x + this.F[0] * (cf + c * r) + this.S[0] * (cs + n * r), p.y + lerp(y0, y1, smooth(v)) + bank * u * u * e, p.z + this.F[1] * (cf + c * r) + this.S[1] * (cs + n * r)]; };
    const parts = Math.max(1, Math.round(Math.abs(a1 - a0) / 90)); // one square box per quarter turn
    for (let k = 0; k < parts; k++) { const m = ((((a0 + ((a1 - a0) * (k + 0.5)) / parts) % 360) + 360) % 360), pf = m < 90 || m > 270 ? 1 : -1, ps = m < 180 ? 1 : -1, ya = lerp(y0, y1, k / parts), yb = lerp(y0, y1, (k + 1) / parts); this.claim(Math.min(cf, cf + pf * r1), Math.max(cf, cf + pf * r1), Math.min(cs, cs + ps * r1), Math.max(cs, cs + ps * r1), this.low(Math.min(ya, yb), o), Math.max(ya, yb) + bank * 0.7); }
    const { slab, ...rest } = o; if (this.b) { this.b.patch({ mat: 'ramp', nu, nv, size: [r1 - r0, (Math.abs(A) * (r0 + r1)) / 2], ...this.under(o), ...rest, f }); const edge = (u) => Array.from({ length: nv + 1 }, (_, k) => f(u, k / nv)); if (rail) this.b.rail({ pts: edge(1 - 0.16 / (r1 - r0)) }); if (inner) this.b.rail({ pts: edge(0.16 / (r1 - r0)) }); }
    if (this.solid && (this.style === 'pier' || slab)) for (let k = 0; k <= parts * 2; k++) { const a = st + (A * k) / (parts * 2), r = (r0 + r1) / 2; this.leg(cf + snap(Math.cos(a) * r), cs + snap(Math.sin(a) * r), lerp(y0, y1, smooth(k / (parts * 2))) - 1.1); }
    return this;
  }
  /** Trough or glass tube through local points [f, s, y]. */
  chute(pts, { r = 1.7, profile = 'half', posts = true, ...o } = {}) {
    const tube = profile === 'tube', gl = tube || o.mat === 'glass';
    for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], c = pts[k], m = 0.35; this.claim(Math.min(a[0], c[0]) - (a[0] === c[0] ? r : 0), Math.max(a[0], c[0]) + (a[0] === c[0] ? r : 0), Math.min(a[1], c[1]) - r - m, Math.max(a[1], c[1]) + r + m, Math.min(a[2], c[2]) - 0.3, Math.max(a[2], c[2]) + (tube ? 2 * r : r), gl); }
    this.b?.channel({ pts: pts.map((p) => this.W(...p)), r, profile, ...o }); if (posts && this.solid) for (let k = 1; k < pts.length - 1; k += 2) this.leg(pts[k][0], pts[k][1], pts[k][2] - 0.06, 0.3); return this;
  }
  bowlDrop(cf, cs, big, r, top, bottom, o = {}) { this.claim(cf - big, cf + big, cs - big, cs + big, bottom, top, true); const c = this.W(cf, cs); this.b?.funnel({ cx: c[0], cz: c[2], R: big, r, yTop: this.pose.y + top, yBottom: this.pose.y + bottom, ...o }); return this; }
  disc(cf, cs, r, y, o = {}) { this.claim(cf - r, cf + r, cs - r, cs + r, this.low(y, o), y + Math.max(0, -(o.dish || 0))); const c = this.W(cf, cs), { slab, ...rest } = o; this.b?.disc({ cx: c[0], cz: c[2], r, y: this.pose.y + y, ...this.under(o), ...rest }); return this; }

  // ---------- upright things ----------
  /** Block between two heights; bot null = down to the table. taper shrinks the top (roofs, obelisks). */
  block(f0, f1, s0, s1, top, bot, mat = 'wall', taper = 0) {
    this.claim(f0, f1, s0, s1, bot, top); if (!this.b) return this; const q = this.rect(f0, f1, s0, s1), y = this.pose.y, hi = y + top, lo = bot === null ? (this.solid ? this.ctx.base : y - 1.4) : y + bot, t = Math.min(q.w, q.d) * 0.5 * taper, ring = (i, h) => [[q.x + i, h, q.z + i], [q.x + q.w - i, h, q.z + i], [q.x + q.w - i, h, q.z + q.d - i], [q.x + i, h, q.z + q.d - i]];
    if (hi - lo > 0.05) this.b.solid(mat, ring(t, hi), ring(0, lo)); return this;
  }
  /** Column from under a slab (or chute) to the table with a little capital and foot. */
  leg(f, s, y, half = 0.45) { if (!this.solid) return; this.claim(f - half, f + half, s - half, s + half, null, y); if (!this.b) return; const top = this.pose.y + y, base = this.ctx.base; if (top - base < 1) return; this.block(f - half, f + half, s - half, s + half, y, null, 'side'); this.block(f - half - 0.22, f + half + 0.22, s - half - 0.22, s + half + 0.22, y, y - 0.35, 'accent'); const g = base - this.pose.y; this.block(f - half - 0.3, f + half + 0.3, s - half - 0.3, s + half + 0.3, g + 0.4, g, 'accent'); }
  /** Aqueduct: piers with stone arches sprung between them, one voussoir at a time. h(f) = height of the slab. */
  legs(f0, f1, s0, s1, h) {
    const L = f1 - f0, n = Math.max(1, Math.round(L / 6)), wide = s1 - s0 > 3.5, at = (k) => lerp(f0 + 0.8, f1 - 0.8, k / n), rows = wide ? [s0 + 0.8, s1 - 0.8] : [(s0 + s1) / 2];
    for (const s of rows) { for (let k = 0; k <= n; k++) this.leg(at(k), s, h(at(k)) - 1.15, 0.5); if (L > 3.4) for (let k = 0; k < n; k++) this.arch(at(k) + 0.5, at(k + 1) - 0.5, s, (f) => h(f) - 1.15); }
  }
  arch(a, b, s, top) {
    const rise = Math.min(2.4, (b - a) / 2), t = 0.36, N = 8; if (b - a < 1.5) return; const lo = Math.min(top(a), top(b)); this.claim(a, b, s - t, s + t, lo - rise - 0.4, Math.max(top(a), top(b))); if (!this.b || this.pose.y + lo - rise - this.ctx.base < 1.5) return;
    const under = (f) => { const x = (2 * f - a - b) / (b - a); return top(f) - 0.4 - rise * (1 - Math.sqrt(Math.max(0, 1 - x * x))); }; for (let k = 0; k < N; k++) { const u = lerp(a, b, k / N), v = lerp(a, b, (k + 1) / N), ring = (g) => [this.W(u, s - t, g(u)), this.W(v, s - t, g(v)), this.W(v, s + t, g(v)), this.W(u, s + t, g(u))]; this.b.solid('wall', ring(top), ring(under)); }
  }
  rail(pts, o = {}) { this.b?.rail({ pts: pts.map((p) => this.W(p[0], p[1], p[2] || 0)), ...o }); return this; }
  /** Straight guard rail at side s between f0 and f1 over a floor height (number or function of f). */
  guard(f0, f1, s, y = 0) { if (!this.b) return this; const h = typeof y === 'number' ? () => y : y, n = typeof y === 'number' ? 1 : Math.max(4, Math.ceil(f1 - f0)); return this.rail(Array.from({ length: n + 1 }, (_, k) => { const f = lerp(f0, f1, k / n); return [f, s, h(f)]; })); }
  /** Rails along both edges of a floor, as generous as the difficulty allows. need: 0 optional .. 1 always. */
  sides(f0, f1, s0, s1, y = 0, need = 0.5) { const g = this.ctx.rails, back = this.r() < g + need, front = this.r() < g * 0.8 + need * 0.75; if (back) this.guard(f0 + 0.16, f1 - 0.16, s0 + 0.16, y); if (front) this.guard(f0 + 0.16, f1 - 0.16, s1 - 0.16, y); return this; }
  wall(pts, h = 1, t = 0.4, mat = 'wall') { for (let k = 1; k < pts.length; k++) { const a = pts[k - 1], c = pts[k]; this.claim(Math.min(a[0], c[0]) - t / 2, Math.max(a[0], c[0]) + t / 2, Math.min(a[1], c[1]) - t / 2, Math.max(a[1], c[1]) + t / 2, (a[2] || 0) - 0.3, (a[2] || 0) + h); } this.b?.wall({ pts: pts.map((p) => this.W(p[0], p[1], p[2] || 0)), h, t, mat }); return this; }

  // ---------- architecture on the far side of the path, where it can stand tall without hiding anything ----------
  backdrop(f0, f1, s, y = 0, kind = null) {
    const r = this.r, k = kind || ['crenel', 'columns', 'towers', 'steps', 'none'][Math.floor(r() * 5)], L = f1 - f0; if (k === 'none' || L < 4) return this;
    if (k === 'crenel') { this.block(f0, f1, s - 0.8, s, y + 0.8, null, 'side'); const n = Math.max(2, Math.floor(L / 1.6)), w = L / (n * 2 - 1); for (let i = 0; i < n; i++) this.block(f0 + i * 2 * w, f0 + (i * 2 + 1) * w, s - 0.8, s, y + 1.45, y + 0.8, 'wall'); }
    else if (k === 'columns') { const n = Math.max(2, Math.round(L / 3)), h = 3.4; this.block(f0, f1, s - 1.4, s, y + 0.3, null, 'side'); for (let i = 0; i <= n; i++) { const c = lerp(f0 + 0.55, f1 - 0.55, i / n); this.block(c - 0.42, c + 0.42, s - 1.12, s - 0.28, y + 0.55, y + 0.3, 'accent'); this.block(c - 0.28, c + 0.28, s - 0.98, s - 0.42, y + h, y + 0.55, 'wall'); } this.block(f0, f1, s - 1.2, s - 0.2, y + h + 0.45, y + h, 'accent'); }
    else if (k === 'towers') { let f = f0; while (f1 - f > 1.8) { const w = Math.min(f1 - f, 1.8 + Math.floor(r() * 3) * 0.6), h = 1.2 + Math.floor(r() * 5) * 0.75; this.block(f, f + w - 0.12, s - w, s, y + h, null, 'side'); this.block(f - 0.0, f + w - 0.12, s - w, s, y + h + 0.24, y + h, 'accent'); if (r() < 0.55) this.block(f + 0.2, f + w - 0.32, s - w + 0.2, s - 0.2, y + h + 0.24 + w * 0.7, y + h + 0.24, 'wall', 0.96); f += w; } }
    else { const n = 3; for (let i = 0; i < n; i++) this.block(f0 + i * 0.7, f1 - i * 0.7, s - 1 - i, s - i, y + 0.9 + i * 0.9, null, i % 2 ? 'wall' : 'side'); }
    return this;
  }
  /** A pair of gate posts across the path. */
  portal(f, w, y = 0, h = 2.6, mat = 'accent') { for (const s of [-w / 2 - 0.35, w / 2 + 0.35]) { this.block(f - 0.35, f + 0.35, s - 0.35, s + 0.35, y + (s > 0 ? Math.min(h, 1.3) : h), null, 'side'); this.block(f - 0.45, f + 0.45, s - 0.45, s + 0.45, y + (s > 0 ? Math.min(h, 1.3) : h) + 0.25, y + (s > 0 ? Math.min(h, 1.3) : h), mat); this.block(f - 0.3, f + 0.3, s - 0.3, s + 0.3, y + (s > 0 ? Math.min(h, 1.3) : h) + 0.85, y + (s > 0 ? Math.min(h, 1.3) : h) + 0.25, 'wall', 0.95); } return this; }

  // ---------- moving things ----------
  /** Local mover: at [f,s,y] centre; box sizes are [along f, height, along s]; motion vectors are local [f,s,y]. */
  mover({ name = 'm', shape, at, yaw = 0, motion = [], ...o }) {
    const id = `${this.tag}-${name}-${this.n++}`, conv = (m) => ({ ...m, ...(m.by ? { by: this.V(m.by[0], m.by[1], m.by[2] || 0) } : {}), ...(m.type === 'swing' ? { axis: this.even ? 'x' : 'z' } : {}) });
    const sh = shape.type === 'box' && !this.even ? { ...shape, size: [shape.size[2], shape.size[1], shape.size[0]] } : shape, bar = (shape.type === 'bar' || shape.type === 'cross') && !this.even ? 90 : 0;
    this.b?.mover({ id, shape: sh, pos: this.W(...at), yaw: yaw + bar, motion: [].concat(motion).map(conv), ...o }); return id;
  }
  domino(f, s, df, ds, y = 0, size = [0.28, 1.7, 0.95]) { const a = this.W(f, s, y), d = this.V(df, ds); this.b?.prop({ shape: { type: 'box', size }, pos: [a[0], a[1] + size[1] / 2 + 0.01, a[2]], yaw: (-Math.atan2(d[2], d[0]) * 180) / Math.PI, density: 0.12, mat: 'rail', look: 'domino' }); }
  prop({ at, ...o }) { this.b?.prop({ pos: this.W(...at), ...o }); }
  actor(a) { const id = `${this.tag}-${a.kind}-${this.n++}`; this.b?.actor({ ...a, id }); return id; }
  area(f0, f1, s0, s1) { return this.rect(f0, f1, s0, s1); }

  // ---------- the route ----------
  go(f, s, y = 0, o = {}) { this.way.push({ p: this.W(f, s, y), o: { v: 7, ...o }, l: [f, s, y] }); return this; }
  ride(id, at, o = {}) { const v = this.V(at[0], at[1], at[2]); this.way.push({ p: this.W(o.f, o.s ?? 0, o.y ?? 0), o: { v: 5.5, ...o, on: id, at: v }, l: [o.f, o.s ?? 0, o.y ?? 0] }); return this; }
  crystal(kind, f, s, y = 0) { this.gems.push({ kind, p: this.W(f, s, y + 0.85) }); return this; }
  deco(kind, f, s, y = 0, o = {}) { this.b?.deco({ kind, pos: this.W(f, s, y), seed: Math.floor(this.r() * 1000), yaw: this.r() * 6.283, ...o }); }
  exit(f, s, y, turn = 0, w = 6) { const p = this.W(f, s, y); this.end = { x: p[0], y: p[1], z: p[2], h: turned(this.pose.h, turn), w }; return this.end; }
}

// ---------- gates: "wait here until it is safe", judged by looking a moment ahead ----------
const span = (a, b, step = 0.08) => { const n = Math.max(1, Math.round((b - a) / step)); return Array.from({ length: n + 1 }, (_, k) => lerp(a, b, k / n)); };
/** True when test(pose, solid) holds for the mover at every moment between t+a and t+b. */
export const willBe = (id, a, b, test) => { const T = span(a, b); let o = null; return (sim) => { o = find(sim, id); return T.every((d) => { const p = moverPose(o.m, sim.t + d); return test(p, o.m.blink ? blinkState(o.m.blink, sim.t + d) : 1); }); }; };
export const every = (...g) => (sim, m) => g.every((q) => q(sim, m));
/** Hammer head position (world) for a swinging hammer pose. */
export const headOf = (pose, arm) => { const v = qRot(pose.q, [0, -arm, 0]); return [pose.p[0] + v[0], pose.p[1] + v[1], pose.p[2] + v[2]]; };
const actorOf = (sim, id) => sim.actors.find((a) => a.def.id === id);
export const inkClear = (plan, id, a, b, near, s = 0) => { const T = span(a, b); return (sim) => { const o = actorOf(sim, id); return T.every((d) => Math.abs(plan.L(o.tr.at(o.s + (o.def.speed || 2) * d).p)[1] - s) > near); }; };
export const hopClear = (plan, id, a, b, near, s = 0) => { const T = span(a, b); return (sim) => { const o = actorOf(sim, id), H = o.def.hop || 0.9; return T.every((d) => { const x = o.x + d / H, k = (o.k + Math.floor(x)) % o.P.length, t = Math.min(1, Math.max(0, (x - Math.floor(x) - 0.3) / 0.7)), p = plan.L(o.P[k])[1], q = plan.L(o.P[(k + 1) % o.P.length])[1]; return Math.abs(lerp(p, q, t) - s) > near; }); }; };
export { find, snap, sq, R, TAU, lerp, smooth };

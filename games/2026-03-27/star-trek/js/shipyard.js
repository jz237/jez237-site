// The two other bells that can be sailed. The Carillon: a white crescent of a boat with an open tower on it, hung with
// small bells from every eave. The Tocsin: a low iron fort round one great alarm bell, with a hammer the height of a mast.
// Only shapes live here; shipmodel.js owns the tools (passed in as T), the materials and all the motion.
import * as THREE from '../vendor/three-bellwether.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, { lerp, clamp } = THREE.MathUtils, SIDES = [-1, 1];

// ---- the Carillon ----------------------------------------------------------------------------------------------------
const LONG = 7.4;
const sheer = x => .2 + 3.0 * Math.abs(x / LONG) ** 3.1;                                 // the gunwale sweeps up at both ends
const girth = x => 2.65 * Math.max(0, 1 - Math.abs(x / LONG) ** 2.5) ** .82 + .07;
const garboard = x => -2.45 + (sheer(x) + 2.2) * Math.abs(x / LONG) ** 3.6;
/** Each storey of the tower: where it stands, how wide, and the roof over it. */
const STOREYS = [
  { y0: .32, y1: 3.75, r0: 2.2, r1: 2.05, eave: 3.25, drop: .62 },
  { y0: 4.5, y1: 5.95, r0: 1.55, r1: 1.45, eave: 2.4, drop: .5 },
  { y0: 6.55, y1: 7.65, r0: 1.08, r1: 1.0, eave: 1.75, drop: .4 },
  { y0: 8.12, y1: 8.95, r0: .7, r1: .64, eave: 1.18, drop: .3 },
];
/** The rim of a roof: eight corners that turn up. */
const eaveAt = (s, w, v) => {
  const corner = Math.abs(Math.cos(w * 4)) ** 3, r = lerp(s.r1 * .62, s.eave, v) * (1 + .11 * corner * v * v);
  return V(Math.cos(w) * r, s.y1 + .62 - (s.drop + .28) * v ** .62 + .42 * corner * v ** 3, Math.sin(w) * r);
};

/** Where the small bells hang: [x, y, z, scale, when it speaks 0..1]. They answer from the foot of the tower upward and then out along the lines. */
export function carillonBells() {
  const out = [];
  STOREYS.forEach((s, i) => {
    const n = [16, 16, 8, 8][i], k = [.15, .115, .115, .085][i];
    for (let j = 0; j < n; j++) { const w = j / n * TAU, p = eaveAt(s, w, .97), l = j % 2 && n === 16 ? .8 : 1; out.push([p.x, p.y - .06, p.z, k * l, i * .17 + j / n * .15]); }
  });
  // Bigger ones inside the open storeys.
  for (let j = 0; j < 6; j++) { const w = (j + .5) / 6 * TAU; out.push([Math.cos(w) * .82, 5.92, Math.sin(w) * .82, .2, .2 + j * .03]); }
  for (let j = 0; j < 3; j++) { const w = j / 3 * TAU + .4; out.push([Math.cos(w) * .5, 7.62, Math.sin(w) * .5, .17, .4 + j * .03]); }
  out.push([0, 8.92, 0, .16, .6]);
  for (const line of LINES) for (let j = 0; j < 9; j++) { const u = (j + .7) / 9.4, p = lineAt(line, u); out.push([p.x, p.y - .04, p.z, lerp(.185, .1, u), .5 + u * .5]); }
  return out;
}
const LINES = [[V(1.55, 8.15, 0), V(7.9, 5.0, 0), 1.5], [V(-1.55, 8.15, 0), V(-7.6, 6.1, 0), 1.35]];
const lineAt = ([a, b, sag], u) => a.clone().lerp(b, u).add(V(0, -sag * 4 * u * (1 - u), 0));

export function carillonHull(T, d) {
  const { sweep, turned, sheet, ball, ringOf, at, tag, KIND: { OAK, GILT, COPPER, WINDOW, ROPE, WHITE, IRON } } = T, G = [], R = n => Math.max(5, Math.round(n * d)), zref = V(0, 0, 1), up = V(0, 1, 0);
  // Clinker planks, white above and coppered below. A little step at each lap catches the light.
  const LAPS = 9, skin = (x, v) => { const a = v * Math.PI / 2, lap = (1 - (v * LAPS) % 1) * .055 * (v < .995 ? 1 : 0), w = girth(x) * Math.cos(a) ** .72 + lap; return [lerp(sheer(x), garboard(x), Math.sin(a) ** 1.15), w]; };
  for (const s of SIDES) {
    const shell = (v0, v1, kind, laps) => G.push(sheet((u, v) => { const x = lerp(-LONG, LONG, u), q = skin(x, Math.min(lerp(v0, v1, v), .9999)); return V(x, q[0], s * q[1]); }, R(64), Math.max(6, laps * R(4)), kind, [15, laps], s < 0));
    shell(0, 5 / 9, WHITE, 5); shell(5 / 9, 1, COPPER, 4);
    const rail = (dy, out, r, kind) => G.push(sweep(Array.from({ length: 25 }, (_, i) => { const x = lerp(-LONG, LONG, i / 24); return V(x, sheer(x) + dy, s * (girth(x) + out)); }), () => [r, r], kind, { seg: R(64), radial: R(7), ref: up }));
    rail(.04, .05, .1, GILT); rail(.5, .04, .045, GILT); { const e = Array.from({ length: 25 }, (_, i) => { const x = lerp(-LONG * .985, LONG * .985, i / 24), q = skin(x, 5 / 9); return V(x, q[0], s * (q[1] + .05)); }); G.push(sweep(e, () => .06, GILT, { seg: R(60), radial: R(6) })); }
    for (let i = 0; i < 26; i++) { const x = lerp(-6.5, 6.5, i / 25); G.push(at(turned([[.03, 0], [.05, .1], [.024, .2], [.045, .32], [.03, .46]], WHITE, R(6)), x, sheer(x) + .05, s * (girth(x) + .04))); }
    // a row of small lit lights under the rail
    G.push(sheet((u, v) => { const x = lerp(-4.7, 4.7, u), q = skin(x, .05 + v * .17); return V(x, q[0], s * (q[1] + .075)); }, R(40), 3, WINDOW, [26, 1], s < 0));
    // open ribs outside the planks, thin as a bird's
    for (const x of [-5.2, -3.9, -2.6, -1.3, 0, 1.3, 2.6, 3.9, 5.2]) G.push(sweep([0, .2, .4, .6, .8, .98].map(v => { const q = skin(x, v); return V(x, q[0], s * (q[1] + .06)); }), () => [.045, .07], GILT, { ref: V(1, 0, 0), seg: R(14), radial: R(6) }));
  }
  G.push(sheet((u, v) => { const x = lerp(-6.9, 6.9, u); return V(x, sheer(x) - .12, lerp(-1, 1, v) * (girth(x) - .02)); }, R(50), 5, OAK, [14, 4], true));
  G.push(sweep(Array.from({ length: 17 }, (_, i) => { const x = lerp(-LONG, LONG, i / 16); return V(x, garboard(x) - .04, 0); }), t => [.1, .16], OAK, { ref: zref, seg: R(50), radial: R(8), box: .6 }));

  // Prow: a lark with its beak open. Stern: the tail of a lyrebird.
  G.push(sweep([V(7.0, 2.4, 0), V(7.55, 3.5, 0), V(7.45, 4.5, 0), V(7.75, 5.25, 0), V(8.35, 5.5, 0)], t => [lerp(.22, .3, t), lerp(.3, .34, t)], WHITE, { ref: zref, seg: R(26), radial: R(12) }));
  for (const t of [3.35, 3.9, 4.45]) G.push(at(ringOf(.3, .05, GILT, R(18), 6), 7.52, t, 0, Math.PI / 2));
  G.push(at(tag(new THREE.SphereGeometry(.5, R(16), R(12)).scale(1.12, .9, .82), WHITE), 8.45, 5.6, 0));
  for (const [r0, y, tilt] of [[.2, 5.68, .32], [.15, 5.46, -.3]]) { const g = tag(new THREE.ConeGeometry(r0, 1.05, R(9)), GILT); G.push(at(g, 9.32, y + tilt * .42, 0, 0, 0, -Math.PI / 2 + tilt)); }
  for (const s of SIDES) G.push(at(ball(.09, GILT, R(8)), 8.66, 5.74, s * .36));
  for (let i = 0; i < 3; i++) G.push(sweep([V(8.3 - i * .16, 5.95, 0), V(7.95 - i * .22, 6.45 + i * .02, 0), V(7.4 - i * .2, 6.65 - i * .16, 0)], t => lerp(.07, .02, t), GILT, { seg: R(8), radial: 6 }));
  for (const s of SIDES) {
    G.push(sweep([V(-6.9, 2.3, s * .1), V(-7.6, 3.6, s * .5), V(-7.75, 4.9, s * 1.35), V(-7.6, 6.0, s * 1.15), V(-7.75, 6.85, s * 1.5), V(-8.2, 7.05, s * 2.05), V(-8.45, 6.65, s * 2.15)], t => [lerp(.17, .06, t), lerp(.13, .05, t)], GILT, { seg: R(44), radial: R(9) }));
    for (let i = 0; i < 4; i++) { const o = (i + .5) / 4; G.push(sheet((u, v) => { const w = .15 * Math.sin(Math.min(1, u * 1.05 + .08) * Math.PI) ** .6; return V(-7.1 - u * 1.15 - Math.sin(u * 2) * .2, 2.7 + u * (4.0 - o * .5), s * (o * .3 + u * o * 1.25 + Math.sin(u * 3) * .12 * o) + (v * 2 - 1) * w); }, R(16), 3, COPPER, [3, 1], s > 0)); }
  }
  // The lines that carry the bells out to bird and tail.
  for (const l of LINES) G.push(sweep(Array.from({ length: 9 }, (_, i) => lineAt(l, i / 8)), () => .03, GILT, { seg: R(26), radial: 5 }));

  // The tower: slender posts, pointed lights, and a verdigris roof over each storey.
  STOREYS.forEach((s, i) => {
    const post = [.13, .09, .075, .06][i], H = s.y1 - s.y0;
    G.push(at(turned([[s.r0 * .2, -.1], [s.r0 * 1.12, -.1], [s.r0 * 1.16, 0], [s.r0 * 1.06, .06], [s.r0 * .3, .06]], WHITE, 8), 0, s.y0, 0, 0, Math.PI / 8)); G.push(at(ringOf(s.r0 * 1.12, .045, GILT, 8, 6), 0, s.y0 - .02, 0, Math.PI / 2, 0, Math.PI / 8));
    for (let j = 0; j < 8; j++) {
      const w = (j + .5) / 8 * TAU, w2 = (j + 1.5) / 8 * TAU, P = (a, r, y) => V(Math.cos(a) * r, y, Math.sin(a) * r), c = P(w, s.r0, s.y0), e = P(w, s.r1, s.y1 + .1), wm = (w + w2) / 2, rm = Math.cos(Math.PI / 8) * s.r1;
      G.push(sweep([c, e], () => post, WHITE, { seg: 2, radial: R(8), smooth: false })); for (const u of [.04, .66]) { const q = c.clone().lerp(e, u); G.push(at(ringOf(post * 1.25, post * .35, GILT, R(12), 5), q.x, q.y, q.z, Math.PI / 2)); }
      const spring = s.y0 + H * .66, tip = P(wm, rm, s.y1 - .02); for (const a of [w, w2]) G.push(sweep([P(a, s.r1, spring), P(lerp(a, wm, .28), rm * 1.03, spring + (tip.y - spring) * .62), tip], () => post * .5, GILT, { seg: R(8), radial: 5 }));
      // a low rail between the posts
      if (i) G.push(sweep([P(w, s.r0, s.y0 + H * .24), P(w2, s.r0, s.y0 + H * .24)], () => post * .42, GILT, { seg: 1, radial: 5, smooth: false }));
    }
    G.push(sheet((u, v) => eaveAt(s, u * TAU, v), R(64), R(8), COPPER, [s.eave * 6, 1.4]));
    G.push(sheet((u, v) => eaveAt(s, u * TAU, v).add(V(0, -.09, 0)), R(48), 2, OAK, [8, 1], true));
    G.push(sweep(Array.from({ length: 65 }, (_, j) => eaveAt(s, j / 64 * TAU, 1)), () => .055, GILT, { seg: R(96), radial: 6 }));
    for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, p = eaveAt(s, a, 1); G.push(sweep(Array.from({ length: 6 }, (_, k) => eaveAt(s, a, .06 + k / 5 * .94).add(V(0, .03, 0))), t => .05 * (1.2 - i * .16), GILT, { seg: R(9), radial: 5 })); G.push(at(ball(.085 - i * .01, GILT, R(8)), p.x, p.y + .07, p.z)); }
  });
  // Spire, and a small armillary for a crown.
  G.push(at(turned([[.62, 0], [.4, .22], [.24, .66], [.12, 1.2], [.045, 1.75]], COPPER, 8), 0, 9.42, 0)); G.push(at(ball(.1, GILT, R(8)), 0, 11.18, 0));
  G.push(at(ringOf(.42, .035, GILT, R(30), 6), 0, 11.6, 0)); G.push(at(ringOf(.42, .035, GILT, R(30), 6), 0, 11.6, 0, 0, Math.PI / 2, 0)); G.push(at(ringOf(.45, .03, GILT, R(30), 6), 0, 11.6, 0, Math.PI / 2 - .4)); G.push(at(ball(.13, GILT, R(10)), 0, 11.6, 0));
  // Stays, and the lamp brackets.
  const stay = (a, b) => G.push(sweep([a, a.clone().lerp(b, .5).add(V(0, -.12, 0)), b], () => .02, ROPE, { seg: 6, radial: 4 }));
  for (const s of SIDES) for (const e of SIDES) { stay(V(e * 1.0, 6.4, s * 1.0), V(e * 4.2, sheer(4.2) + .5, s * girth(4.2))); stay(V(e * 1.5, 4.4, s * 1.5), V(e * 2.6, sheer(2.6) + .5, s * girth(2.6))); }
  for (const [x, y, z, r] of CARILLON.lamps) { G.push(at(turned([[1.05, .95], [1.2, 1.05], [.5, 1.45], [.05, 1.9]].map(p => [p[0] * r, p[1] * r]), COPPER, 8), x, y, z)); G.push(at(turned([[.3, -1.35], [1, -1.05], [1, -.92], [.2, -.92]].map(p => [p[0] * r, p[1] * r]), GILT, R(10)), x, y, z)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; G.push(sweep([V(x + Math.cos(a) * r, y - r, z + Math.sin(a) * r), V(x + Math.cos(a) * r, y + r, z + Math.sin(a) * r)], () => r * .08, GILT, { seg: 1, radial: 4, smooth: false })); } }
  // The great bell's beam, inside the lowest storey.
  G.push(sweep([V(0, 3.62, -2.05), V(0, 3.62, 2.05)], () => [.16, .13], OAK, { ref: up, seg: 2, radial: R(8), box: .5, smooth: false })); G.push(at(ringOf(.3, .06, IRON, R(16), 6), 0, 3.62, 0));
  return THREE.mergeGeometries(G, false);
}
export const CARILLON = {
  // Her own great bell is a small one.
  bell: { axle: 3.55, lip: .82, wide: .56, tall: .58 }, reach: 12.2,
  lamps: [[7.95, 3.75, 0, .2], [-6.65, 4.0, 0, .3], [2.45, 2.75, 2.1, .14], [2.45, 2.75, -2.1, .14], [-2.45, 2.75, 2.1, .14], [-2.45, 2.75, -2.1, .14], [0, 6.95, 0, .16], [0, 11.6, 0, .13]],
  silks: [
    { at: V(0, 11.95, 0), len: 12.5, w: .95, n: 26, tone: 1, seed: 1 }, { at: V(-2.3, 6.35, 1.0), len: 8.2, w: .62, n: 20, tone: 1, seed: 4 }, { at: V(-2.3, 6.35, -1.0), len: 8.2, w: .62, n: 20, tone: 1, seed: 5 },
    { at: V(7.35, 6.7, 0), len: 5.6, w: .5, n: 16, tone: 1, seed: 3 }, { at: V(-8.3, 6.9, 2.1), len: 6.2, w: .5, n: 16, tone: 2, seed: 2 }, { at: V(-8.3, 6.9, -2.1), len: 6.2, w: .5, n: 16, tone: 2, seed: 6 },
  ],
};

// ---- the Tocsin -------------------------------------------------------------------------------------------------------
const PLAN = [[-7.0, 2.3], [-5.9, 3.65], [3.4, 3.85], [5.9, 2.5], [7.9, 0]];               // half of the wall's outline, stern to prow
const edgeZ = x => { for (let i = 1; i < PLAN.length; i++) if (x <= PLAN[i][0]) { const [a, b] = PLAN[i - 1], [c, e] = PLAN[i]; return lerp(b, e, clamp((x - a) / (c - a), 0, 1)); } return 0; };
const TURRETS = [[-5.55, 3.1], [4.3, 3.15]];
const PIVOT = V(-6.45, .1, 0);

export function tocsinHull(T, d) {
  const { sweep, turned, ball, ringOf, at, tag, build, KIND: { GILT, IRON, WINDOW, PLATE, ENAMEL, OAK } } = T, G = [], R = n => Math.max(5, Math.round(n * d));
  /** A flat plate; u runs from a to b, v from a to d, both in world units so that rivets keep their size. */
  const plate = (a, b, c, e, kind, uvs = null) => { const u = b.clone().sub(a), v = e.clone().sub(a), n = u.clone().cross(v).normalize(), w = u.length(), h = v.length(), P = [a, b, c, e], q = uvs || [0, 0, w, 0, w, h, 0, h]; G.push(build(P.flatMap(p => [p.x, p.y, p.z]), P.flatMap(() => [n.x, n.y, n.z]), q, [0, 1, 2, 0, 2, 3], kind)); };
  const crate = (w, h, l, kind) => { const g = new THREE.BoxGeometry(w, h, l), uv = g.attributes.uv; for (let i = 0; i < 24; i++) { const f = i >> 2; uv.setXY(i, uv.getX(i) * (f < 2 ? l : w), uv.getY(i) * (f === 2 || f === 3 ? l : h)); } return tag(g, kind); };
  /** A profile in (out, up) drawn along x by `wide`. */
  const wedge = (pts, wide, kind) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1]))), g = new THREE.ExtrudeGeometry(s, { depth: wide, bevelEnabled: false }); g.translate(0, 0, -wide / 2); g.setIndex([...Array(g.attributes.position.count).keys()]); g.clearGroups(); return tag(g, kind); };

  // Walls: an undercut hull, a belt of vermilion, a parapet.
  const TIERS = [[-2.7, .5], [-1.75, .86], [-.35, 1.0], [.1, 1.0], [.62, 1.0], [1.45, .95]], KINDS = [PLATE, PLATE, PLATE, ENAMEL, PLATE];
  for (const s of SIDES) for (let i = 1; i < PLAN.length; i++) {
    const [x0, z0] = PLAN[i - 1], [x1, z1] = PLAN[i];
    for (let k = 1; k < TIERS.length; k++) { const [ya, qa] = TIERS[k - 1], [yb, qb] = TIERS[k], P = (x, z, y, q) => V(x * lerp(1, q, .55), y, s * z * q), a = P(x0, z0, ya, qa), b = P(x1, z1, ya, qa), c = P(x1, z1, yb, qb), e = P(x0, z0, yb, qb); s > 0 ? plate(b, a, e, c, KINDS[k - 1]) : plate(a, b, c, e, KINDS[k - 1]); }
    // the wall's inner face and its walk
    const n = .9; plate(V(x0 * .97, 1.45, s * z0 * .95), V(x1 * .97, 1.45, s * z1 * .95), V(x1 * .97 * n, 1.45, s * z1 * .84), V(x0 * .97 * n, 1.45, s * z0 * .84), PLATE); plate(V(x0 * .87, .2, s * z0 * .84), V(x1 * .87, .2, s * z1 * .84), V(x1 * .87, 1.45, s * z1 * .84), V(x0 * .87, 1.45, s * z0 * .84), PLATE);
    // merlons, every other one tipped with vermilion
    const L = Math.hypot(x1 - x0, z1 - z0) * .95, m = Math.max(1, Math.round(L / 1.12)), a = Math.atan2(-s * (z1 - z0), x1 - x0); for (let j = 0; j < m; j++) { const u = (j + .5) / m, x = lerp(x0, x1, u) * .945, z = s * lerp(z0, z1, u) * .9; G.push(at(crate(.62, .58, .4, PLATE), x, 1.72, z, 0, a)); G.push(at(crate(.7, .12, .48, j % 2 ? ENAMEL : PLATE), x, 2.06, z, 0, a)); }
  }
  plate(V(-7.0, -.35, -2.3), V(-7.0, -.35, 2.3), V(-6.8, 1.45, 2.18), V(-6.8, 1.45, -2.18), PLATE); plate(V(-5.1, -2.7, -1.15), V(-5.1, -2.7, 1.15), V(-7.0, -.35, 2.3), V(-7.0, -.35, -2.3), PLATE); plate(V(-7.02, .1, -2.3), V(-7.02, .1, 2.3), V(-7.02, .62, 2.3), V(-7.02, .62, -2.3), ENAMEL);
  for (const s of SIDES) G.push(sweep(PLAN.map(([x, z]) => V(x * .94, -1.72, s * z * .885)), () => .09, ENAMEL, { seg: 24, radial: 6, smooth: false, ref: V(0, 1, 0) }));
  // Deck, with the pit for the bell: a ring of plates out to the walls.
  { const n = 72, pos = [], nor = [], uvs = [], idx = []; for (let i = 0; i <= n; i++) { const w = i / n * TAU, c = Math.cos(w), s = Math.sin(w); let lo = 3.3, hi = 9; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2, x = c * m; x > -6.05 && x < 6.8 && Math.abs(s * m) < edgeZ(x / .87) * .84 ? lo = m : hi = m; } for (const r of [Math.min(3.28, lo), lo]) { pos.push(c * r, .2, s * r); nor.push(0, 1, 0); uvs.push(c * r, s * r); } if (i < n) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } } G.push(build(pos, nor, uvs, idx, PLATE)); }
  G.push(at(turned([[3.3, -1.3], [3.42, -1.2], [3.46, .26], [3.34, .4], [3.2, .34], [3.2, -1.3]], IRON, R(64)))); G.push(at(ringOf(3.33, .07, ENAMEL, R(64), 6), 0, .42, 0, Math.PI / 2));
  // Buttresses, stepping out as they go down, with furnace light between them.
  const FOOT = [[-.3, 1.95], [.22, 1.8], [.42, .95], [.86, .55], [.98, -.75], [1.32, -1.15], [1.28, -2.15], [.35, -3.1], [-.9, -2.7]];
  for (const s of SIDES) {
    for (const x of [-3.9, -2.1, -.3, 1.5, 3.05]) { const z = edgeZ(x); const g = wedge(FOOT, .58, PLATE); g.applyMatrix4(new THREE.Matrix4().makeRotationY(-Math.PI / 2)); /* out -> +z, along -> -x */ if (s < 0) g.applyMatrix4(new THREE.Matrix4().makeRotationY(Math.PI)); G.push(at(g, x, 0, s * z * .96)); const cap = crate(.7, .16, .62, ENAMEL); G.push(at(cap, x, 1.98, s * (z * .96 + .0), s * .28)); G.push(at(crate(.68, .14, .5, ENAMEL), x, .86, s * (z * .96 + .72), s * .72)); }
    for (const x of [-3.0, -1.2, .6, 2.28]) { const z = s * (edgeZ(x) + .03), a = V(x - .52, -1.35, z * .93), b = V(x + .52, -1.35, z * .93), c = V(x + .52, -.12, z * 1.01), e = V(x - .52, -.12, z * 1.01), q = 4.1; s > 0 ? plate(a, b, c, e, WINDOW, [0 + x, 1, 2 + x, 1, 2 + x, 0, 0 + x, 0]) : plate(b, a, e, c, WINDOW, [q + x, 1, q + 2 + x, 1, q + 2 + x, 0, q + x, 0]); }
    // Corner towers under red caps.
    for (const [x, z0] of TURRETS) { const z = s * z0; G.push(at(turned([[.35, -2.9], [.78, -2.1], [.86, -1.2], [.8, 2.35], [1.02, 2.6], [1.04, 3.05], [.9, 3.08]], PLATE, R(26)), x, 0, z)); G.push(at(turned([[.79, 1.0], [.84, 1.05], [.84, 1.28], [.79, 1.33]], ENAMEL, R(26)), x, 0, z));
      const lit = tag(new THREE.CylinderGeometry(.74, .74, .62, R(20), 1, true), WINDOW), u = lit.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 8, 1 - u.getY(i)); G.push(at(lit, x, 3.36, z)); for (let j = 0; j < 6; j++) { const a = j / 6 * TAU; G.push(at(crate(.13, .66, .13, IRON), x + Math.cos(a) * .86, 3.36, z + Math.sin(a) * .86, 0, -a)); }
      G.push(at(turned([[1.24, -.1], [1.26, 0], [1.02, .1], [.98, .4], [.8, .8], [.5, 1.08], [.24, 1.2], [.16, 1.42], [.2, 1.5], [.06, 1.62]], PLATE, R(30)), x, 3.66, z)); G.push(at(ringOf(1.02, .07, ENAMEL, R(30), 7), x, 3.82, z, Math.PI / 2)); G.push(at(turned([[.05, 0], [.1, .12], [.03, .75], [.01, 1.0]], GILT, 6), x, 5.2, z));
      for (let j = 0; j < 6; j++) { const a = (j + .5) / 6 * TAU; G.push(sweep([[1.03, .1], [.99, .42], [.81, .82], [.5, 1.1], [.2, 1.24]].map(([r, y]) => V(x + Math.cos(a) * r, 3.68 + y, z + Math.sin(a) * r)), () => .075, ENAMEL, { seg: R(8), radial: 6 })); } }
    // Pylons that bear the bell, crossed with straps.
    const z = s * 2.98; for (const e of SIDES) G.push(sweep([V(e * 1.95, -.6, z * 1.12), V(e * .42, 4.35, z * .98)], () => [.3, .34], PLATE, { ref: V(0, 0, 1), seg: 3, radial: 8, box: .3, smooth: false })); G.push(at(crate(2.6, .3, .5, ENAMEL), 0, 1.72, z * 1.05)); G.push(at(crate(1.75, .24, .46, PLATE), 0, 3.0, z * 1.01)); G.push(at(crate(1.5, .95, .82, PLATE), 0, 4.3, z * .98)); G.push(at(crate(1.62, .16, .94, ENAMEL), 0, 4.83, z * .98));
    G.push(at(tag(new THREE.CylinderGeometry(.42, .42, .3, R(18)), IRON), 0, 4.2, z * 1.17, Math.PI / 2)); G.push(at(ringOf(.42, .07, GILT, R(20), 6), 0, 4.2, z * 1.22)); G.push(at(turned([[.04, 0], [.2, .1], [.13, .5], [.04, 1.35]], IRON, 8), 0, 4.9, z * .98)); G.push(at(ball(.11, GILT, R(8)), 0, 6.3, z * .98));
    // chains from the pylons down to the towers
    for (const [x, tz] of TURRETS) { const a = V(Math.sign(x) * .7, 4.6, z), b = V(x - Math.sign(x) * .9, 3.0, s * tz), n = R(20); for (let i = 0; i < n; i++) { const u = (i + .5) / n, p = a.clone().lerp(b, u); p.y -= 1.0 * 4 * u * (1 - u) * .5; const l = ringOf(.095, .032, IRON, 8, 4); l.applyMatrix4(new THREE.Matrix4().makeScale(1.5, 1, 1)); G.push(at(l, p.x, p.y, p.z, i % 2 ? Math.PI / 2 : 0, 0, 0)); } }
    // the hammer's trestle
    G.push(sweep([V(-6.95, .2, s * .8), V(PIVOT.x, PIVOT.y + .35, s * .62)], () => .17, PLATE, { seg: 1, radial: 8, box: .3, smooth: false })); G.push(sweep([V(-5.3, .2, s * .8), V(PIVOT.x, PIVOT.y + .35, s * .62)], () => .17, PLATE, { seg: 1, radial: 8, box: .3, smooth: false })); G.push(at(tag(new THREE.CylinderGeometry(.34, .34, .24, R(16)), IRON), PIVOT.x, PIVOT.y, s * .66, Math.PI / 2)); G.push(at(ringOf(.3, .05, GILT, R(18), 5), PIVOT.x, PIVOT.y, s * .8));
  }
  // The beak: a plough of iron with a red edge, and the brazier she carries before her.
  for (const s of SIDES) { const a = V(9.3, -.55, 0), b = V(7.45, 1.2, 0), c = V(5.9, .75, s * 2.38), e = V(6.1, -1.5, s * 1.9), f = V(6.2, -2.55, 0); s > 0 ? (plate(a, c, b, b, PLATE), plate(a, e, c, c, PLATE), plate(a, f, e, e, PLATE)) : (plate(a, b, c, c, PLATE), plate(a, c, e, e, PLATE), plate(a, e, f, f, PLATE)); }
  G.push(sweep([V(6.2, -2.6, 0), V(8.2, -1.6, 0), V(9.42, -.5, 0), V(8.7, .5, 0), V(7.4, 1.4, 0), V(7.35, 2.1, 0)], t => [.16, .2], ENAMEL, { ref: V(0, 0, 1), seg: R(28), radial: R(8), box: .5 }));
  G.push(at(turned([[.06, -.8], [.12, -.5], [.5, -.35], [.62, .1], [.56, .12], [.4, -.2], [.05, -.25]], IRON, R(16)), 7.35, 2.75, 0)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; G.push(at(turned([[.05, 0], [.07, .2], [.015, .5]], IRON, 5), 7.35 + Math.cos(a) * .58, 2.82, Math.sin(a) * .58, Math.sin(a) * .25, 0, -Math.cos(a) * .25)); }
  G.push(at(crate(.4, .24, 1.1, OAK), -6.8, 1.5, 0));
  return THREE.mergeGeometries(G, false);
}
/** What sits on the bell: no wheel, no rope, only a beam of iron and its straps. */
export function tocsinYoke(T, d) {
  const { turned, at, ringOf, tag, KIND: { IRON, PLATE, ENAMEL } } = T, G = [], R = n => Math.max(5, Math.round(n * d)), box = (w, h, l, k) => tag(new THREE.BoxGeometry(w, h, l), k);
  G.push(at(box(1.05, .78, 5.4, PLATE), 0, 0, 0)); for (const z of [-2.0, -.95, .95, 2.0]) G.push(at(box(1.2, .92, .2, ENAMEL), 0, 0, z));
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + Math.PI / 4; G.push(at(box(.26, 1.05, .26, IRON), Math.cos(a) * .5, -.75, Math.sin(a) * .5)); } G.push(at(turned([[.85, 0], [.8, .2], [.5, .35], [.3, .5]], IRON, R(20)), 0, -1.2, 0)); G.push(at(ringOf(.86, .07, ENAMEL, R(28), 6), 0, -1.16, 0, Math.PI / 2));
  return THREE.mergeGeometries(G, false);
}
/** The hammer: origin at its pivot, lying as it does at the moment it meets the bell. */
export function tocsinHammer(T, d) {
  const { sweep, turned, at, ringOf, ball, tag, KIND: { IRON, OAK, PLATE, ENAMEL, GILT } } = T, G = [], R = n => Math.max(6, Math.round(n * d)), A = .76, L = 4.9, dir = V(Math.cos(A), Math.sin(A), 0), on = u => dir.clone().multiplyScalar(u);
  G.push(sweep([on(-1.15), on(L)], t => [lerp(.24, .17, t), lerp(.27, .19, t)], OAK, { ref: V(0, 0, 1), seg: 6, radial: R(10), box: .6, smooth: false })); for (const u of [.5, 1.4, 2.3, 3.2]) { const p = on(u); G.push(at(tag(new THREE.BoxGeometry(.18, .58, .54), IRON), p.x, p.y, 0, 0, 0, A)); }
  // head across the arm; its face looks forward and down
  const head = turned([[.05, -1.42], [.8, -1.42], [1.0, -1.28], [1.0, -.92], [.82, -.76], [.78, -.5], [.78, .5], [.9, .66], [.9, 1.16], [.6, 1.42], [.05, 1.44]], PLATE, R(28)), p = on(L); G.push(at(head, p.x, p.y, 0, 0, 0, A)); for (const [y, r] of [[-1.1, 1.04], [.92, .94]]) { const q = V(-Math.sin(A) * y, Math.cos(A) * y, 0).add(p); G.push(at(tag(new THREE.CylinderGeometry(r, r, .2, R(28)), ENAMEL), q.x, q.y, 0, 0, 0, A)); }
  for (const y of [-.42, .42]) { const q = V(-Math.sin(A) * y, Math.cos(A) * y, 0).add(p); G.push(at(at(ringOf(.81, .06, GILT, R(28), 6), 0, 0, 0, Math.PI / 2), q.x, q.y, 0, 0, 0, A)); }
  const w = on(-1.15); G.push(at(ball(.52, IRON, R(14)), w.x, w.y, 0));                       // a counterweight
  return THREE.mergeGeometries(G, false);
}
export const TOCSIN = {
  bell: { axle: 4.2, lip: -1.02, wide: 1.13, tall: .93 }, reach: 11.5, pivot: PIVOT,
  lamps: [[7.35, 3.0, 0, .46], [-6.5, 1.95, 0, .16], [4.3, 3.36, 3.15, .24], [4.3, 3.36, -3.15, .24], [-5.55, 3.36, 3.1, .24], [-5.55, 3.36, -3.1, .24], [0, 5.35, 2.92, .15], [0, 5.35, -2.92, .15]],
  silks: [
    { at: V(4.3, 6.1, 3.15), len: 4.6, w: 1.0, n: 14, tone: 0, seed: 1 }, { at: V(4.3, 6.1, -3.15), len: 4.6, w: 1.0, n: 14, tone: 0, seed: 2 }, { at: V(-5.55, 6.1, 3.1), len: 5.2, w: 1.1, n: 14, tone: 0, seed: 3 },
    { at: V(-5.55, 6.1, -3.1), len: 5.2, w: 1.1, n: 14, tone: 0, seed: 4 }, { at: V(0, 6.2, 2.92), len: 4.2, w: .8, n: 12, tone: 3, seed: 5 }, { at: V(0, 6.2, -2.92), len: 4.2, w: .8, n: 12, tone: 3, seed: 6 },
  ],
};

// ---- what is left of each when only the outline is drawn (the ghost in the plan, and small pictures) --------------------
export function carillonOutline(T) {
  const { sweep, turned, sheet, at, KIND: { GILT, COPPER, WHITE, BRONZE } } = T, G = [];
  for (const s of SIDES) { G.push(sweep(Array.from({ length: 21 }, (_, i) => { const x = lerp(-LONG, LONG, i / 20); return V(x, sheer(x), s * girth(x)); }), () => .1, GILT, { seg: 40, radial: 5, ref: V(0, 1, 0) })); G.push(sheet((u, v) => { const x = lerp(-LONG, LONG, u), a = v * Math.PI / 2; return V(x, lerp(sheer(x), garboard(x), Math.sin(a)), s * girth(x) * Math.cos(a)); }, 28, 6, WHITE, [8, 1], s < 0)); G.push(sweep([V(-6.9, 2.3, s * .1), V(-7.6, 3.6, s * .5), V(-7.75, 4.9, s * 1.35), V(-7.6, 6, s * 1.15), V(-8.2, 7.05, s * 2.05)], () => .15, GILT, { seg: 18, radial: 5 })); }
  STOREYS.forEach(s => { G.push(sheet((u, v) => eaveAt(s, u * TAU, v), 48, 3, COPPER)); for (let j = 0; j < 8; j++) { const w = (j + .5) / 8 * TAU; G.push(sweep([V(Math.cos(w) * s.r0, s.y0, Math.sin(w) * s.r0), V(Math.cos(w) * s.r1, s.y1 + .1, Math.sin(w) * s.r1)], () => .1, WHITE, { seg: 1, radial: 4, smooth: false })); } });
  G.push(at(turned([[.62, 0], [.3, .5], [.05, 1.9]], COPPER, 8), 0, 9.4, 0)); G.push(sweep([V(7, 2.4, 0), V(7.55, 3.5, 0), V(7.45, 4.5, 0), V(8.4, 5.55, 0), V(9.6, 5.6, 0)], t => lerp(.3, .1, t ** 3), WHITE, { seg: 16, radial: 6 }));
  for (const [x, y, z, k] of carillonBells()) if (k > .1) G.push(at(turned([[2.75 * k, -4.4 * k], [1.9 * k, -2.6 * k], [1.5 * k, -.8 * k], [.05, 0]], BRONZE, 6), x, y, z));
  return THREE.mergeGeometries(G, false);
}
export function tocsinOutline(T) {
  const { sweep, turned, at, build, KIND: { ENAMEL, PLATE, BRONZE } } = T, G = [];
  for (const s of SIDES) {
    for (const [y, q] of [[1.45, .95], [.1, 1], [-2.7, .5]]) G.push(sweep(PLAN.map(([x, z]) => V(x * lerp(1, q, .55), y, s * z * q)), () => .13, PLATE, { seg: 16, radial: 4, smooth: false, ref: V(0, 1, 0) }));
    for (let i = 1; i < PLAN.length; i++) { const [a, b] = PLAN[i - 1], [c, e] = PLAN[i], n = V(e - b, 0, a - c).multiplyScalar(-s).normalize(); G.push(build([a, -.35, s * b, c, -.35, s * e, c, 1.45, s * e * .95, a, 1.45, s * b * .95], [n.x, 0, n.z * s, n.x, 0, n.z * s, n.x, 0, n.z * s, n.x, 0, n.z * s], [0, 0, 1, 0, 1, 1, 0, 1], [0, 1, 2, 0, 2, 3], PLATE)); }
    for (const [x, z] of TURRETS) { G.push(at(turned([[.6, -2.3], [.86, -1.2], [.8, 2.35], [1.02, 2.6], [1.04, 3.6]], PLATE, 12), x, 0, s * z)); G.push(at(turned([[1.25, 0], [.98, .4], [.5, 1.08], [.05, 1.6], [.02, 2.4]], ENAMEL, 10), x, 3.66, s * z)); }
    for (const e of SIDES) G.push(sweep([V(e * 1.95, -.6, s * 3.3), V(e * .4, 4.6, s * 2.9)], () => .3, PLATE, { seg: 1, radial: 4, smooth: false }));
  }
  G.push(at(turned([[3.1, -1.02], [2.8, -.45], [2.2, .55], [1.85, 1.9], [1.6, 2.6], [1.0, 3.05], [.02, 3.1]], BRONZE, 24))); G.push(sweep([V(6.2, -2.6, 0), V(9.42, -.5, 0), V(7.4, 1.4, 0)], () => .2, ENAMEL, { seg: 12, radial: 5 }));
  { const h = tocsinHammer(T, .4); h.rotateZ(.75); G.push(at(h, PIVOT.x, PIVOT.y, 0)); }
  return THREE.mergeGeometries(G, false);
}

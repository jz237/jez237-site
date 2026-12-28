// Scatter shapes of the Orrery, same form as the entries of S in ../props-geo.js: wheels, plumb bobs, springs and pilot lights that have taken root.
// The wheel cutter at the top also makes the great machine of game/twists/gears.js.
import * as THREE from '../../../vendor/three.module.min.js';
import { Shape, less } from '../props-geo.js';
import { rng } from '../../core/noise.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M4 = () => new THREE.Matrix4(), TAU = Math.PI * 2;
export const METAL = [0, .35, 0], EDGE = [0, 1, 0], STONE = [1, .2, 0], LIGHT = [0, 0, 1], DARK = [.55, .3, 0];
// A ring or wheel lying flat, turned from a cross-section. prof: [r, y, colour of the stretch that follows], anticlockwise with r to the right and y up, closed.
// r is a share between the inner (0) and outer (1) edge; outer(θ) gives the outer edge there, so teeth are cut only where the section reaches it.
export function turn(s, angles, inner, outer, prof) {
  const n = angles.length, P = angles.map((a, i) => { const c = Math.cos(a), z = Math.sin(a), ro = outer(i), ri = inner(i); return prof.map(([k, y]) => { const r = k <= 1 ? ri + (ro - ri) * k : k; return V(c * r, y, z * r); }); });
  for (let i = 0; i < n; i++) { const A = P[i], B = P[(i + 1) % n], u0 = angles[i] / TAU, u1 = (i + 1 < n ? angles[i + 1] : angles[0] + TAU) / TAU; for (let j = 0; j < prof.length; j++) { const k = (j + 1) % prof.length; s.col = prof[j][2]; const v0 = prof[j][0], v1 = prof[k][0]; s.quad(A[j], A[k], B[k], B[j], [u0, v0], [u0, v1], [u1, v1], [u1, v0]); } } return s;
}
// Angles and edge of a toothed wheel. rake leans the teeth (an escape wheel), 0 is an honest gear
export function teeth(n, root, tip, rake = 0) {
  const a = [], r = []; for (let i = 0; i < n; i++) for (const [f, k] of rake ? [[.0, 0], [.10, 0], [.80 + rake * .1, 1], [.90 + rake * .1, 1], [.94 + rake * .05, .5]] : less(4, 1) < 4 ? [[.16, 0], [.5, 1.15], [.84, 0]] : [[.18, 0], [.35, 1], [.65, 1], [.82, 0]]) { a.push((i + f) / n * TAU); r.push(root + (tip - root) * k); } return { a, r: i => r[i] };
}
// The usual cross-section of a wheel rim: bevelled, with a groove of light let into both faces
export const rim = (h, b = .06, light = .5, lw = .05) => { const e = h * .74, f = q => [[light - lw, q, LIGHT], [light + lw, q, METAL]]; if (less(4, 1) < 4) return [[0, -h, METAL], ...f(-h), [1, -h, EDGE], [1, h, METAL], [light + lw, h, LIGHT], [light - lw, h, METAL], [0, h, EDGE]]; return [[b, -h, METAL], ...f(-h), [1 - b, -h, EDGE], [1, -e, METAL], [1, e, EDGE], [1 - b, h, METAL], [light + lw, h, LIGHT], [light - lw, h, METAL], [b, h, EDGE], [0, e, METAL], [0, -e, EDGE]]; };
const put = (s, o, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, k = 1) => s.add(o, M4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof k === 'number' ? V(k, k, k) : k));
export function wheel(n = 24, { root = .86, tip = 1, inner = .68, h = .055, spokes = 5, rake = 0, hub = .17, curl = .5 } = {}) {
  const s = new Shape(), T = teeth(n, root, tip, rake); turn(s, T.a, () => inner, T.r, rim(h, .07, .42, .05));
  for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU, p = (r, t) => V(Math.cos(a + t) * r, 0, Math.sin(a + t) * r); s.seg = 6; s.tube([p(hub * .7, 0), p(inner * .5, curl * .5), p(inner * 1.04, curl * .2)], v => .045 + .030 * Math.abs(v - .5) * 2, 6, { squash: h * 11, ab: (v, u) => ({ c: [0, .35 + .65 * Math.pow(Math.abs(Math.cos(u * TAU)), 6), 0] }) }); s.seg = 0; }
  const o = new Shape(); o.lathe([[0, -h * 2.4], [hub * .5, -h * 2.4], [hub * .62, -h * 1.7], [hub, -h * 1.5], [hub * 1.06, 0], [hub, h * 1.5], [hub * .62, h * 1.7], [hub * .5, h * 2.6], [0, h * 2.8]], 14, { ab: v => ({ c: v > .74 && v < .82 ? LIGHT : v > .3 && v < .6 ? EDGE : METAL }) }); put(s, o); return s;
}
const boss = (s, r, R, h) => { const k = r() * 9; s.grid(12, 3, (u, v) => { const a = -u * TAU, q = 1 - v, w = 1 + .16 * Math.sin(a * 3 + k) + .1 * Math.sin(a * 7 + k); return { p: V(Math.cos(a) * R * q * w, h * (1 - q * q * 3) * (1 + .3 * Math.sin(a * 5 + k)), Math.sin(a) * R * q * w), fall: V(0, 1, 0), c: [1, .12, 0] }; }, { flat: true, exact: true }); };
export const shapes = {
  // half of a great escape wheel, sunk edge-on in the rock, on a cracked stone boss
  escapewheel(seed) { const s = new Shape(), r = rng(seed), lean = r.range(-.16, .16); put(s, wheel(seed & 1 ? 18 : 24, { root: .82, rake: 1, spokes: 6, h: .05, hub: .15 }), 0, .06, 0, Math.PI / 2 + lean, r() * 6, 0, .58); if (seed & 1) put(s, wheel(12, { root: .78, spokes: 4, h: .09, inner: .60, hub: .2 }), .52, .13, .06, Math.PI / 2 + lean, r() * 6, 0, .30); boss(s, r, .62, .10); return s; },
  // a standing instrument: turned foot, tall shaft, and three hoops about a small light
  astrolabe(seed) {
    const s = new Shape(), r = rng(seed), y = .70; s.lathe([[.26, -.1], [.25, .02], [.20, .04], [.19, .07], [.10, .11], [.055, .17], [.045, .26], [.075, .285], [.075, .30], [.04, .32], [.03, .40], [.05, .425], [.02, .45], [0, .46]], 14, { flat: false, ab: v => ({ c: v < .2 ? DARK : v > .52 && v < .60 ? LIGHT : v > .3 && v < .5 ? METAL : EDGE }) });
    for (let i = 0; i < 3; i++) { const R = [.27, .225, .18][i], o = new Shape(), a = Array.from({ length: 40 }, (_, k) => k / 40 * TAU); turn(o, a, () => R - .026, () => R, rim(.016 + (i ? 0 : .008), .2, .5, .16)); put(s, o, 0, y, 0, [0, 1.2, 2.2][i] + r.range(-.25, .25), r() * 3, [.4, .2, 1.1][i]); } for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; s.tube([V(Math.cos(a) * .035, .40, Math.sin(a) * .035), V(Math.cos(a) * .19, .47, Math.sin(a) * .19), V(Math.cos(a) * .265, .64, Math.sin(a) * .265)], v => .011 - .004 * v, 5, { ab: () => ({ c: EDGE }) }); }
    const o = new Shape(); o.col = LIGHT; o.lathe([[0, -.075], [.055, -.04], [.07, 0], [.055, .04], [0, .075]], 8, { flat: true, ab: () => ({ c: LIGHT }) }); put(s, o, 0, y, 0); s.tube([V(-.05, y - .34, -.02), V(0, y, 0), V(.05, y + .36, .02)], () => .008, 5, { ab: () => ({ c: METAL }) }); return s;
  },
  // raked teeth that lean out of the wall in a row, polished where something used to catch on them
  pallets(seed) {
    const s = new Shape(), r = rng(seed), n = 3 + (seed >> 1) % 3; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .27, h = (1 - Math.abs(i - (n - 1) / 2) * .13) * r.range(.82, 1), w = .10, d = .13, P = [[-.12, -.15], [.12, -.15], [.10, .15], [.17, h * .62], [.30, h], [.21, h * .985], [.02, h * .66], [-.10, .24]], F = z => P.map(([a, b]) => V(x + a, b, z * (b > h * .5 ? .8 : 1))), a = F(d), b = F(-d), m = P.length;
      const c = [DARK, METAL, METAL, EDGE, EDGE, METAL, METAL, DARK]; for (let k = 0; k < m; k++) { const j = (k + 1) % m; s.col = c[k]; s.quad(a[k], b[k], b[j], a[j]); } for (const [f, q] of [[a, 1], [b, -1]]) for (const t of [[0, 1, 2], [0, 2, 7], [7, 2, 6], [6, 2, 3], [6, 3, 5], [5, 3, 4]]) { s.col = t[2] === 4 ? EDGE : t[0] === 0 ? DARK : METAL; q > 0 ? s.tri(f[t[0]], f[t[1]], f[t[2]]) : s.tri(f[t[0]], f[t[2]], f[t[1]]); }
      s.col = LIGHT; for (const q of [1, -1]) { const z = q * (d + .004), L = [V(x - .035, .24, z), V(x + .035, .24, z), V(x + .085, h * .60, z * .86), V(x + .05, h * .60, z * .86)]; q > 0 ? s.quad(...L) : s.quad(L[0], L[3], L[2], L[1]); } }
    s.col = DARK; s.tube([V(-.16 * n, .05, 0), V(0, .10, 0), V(.16 * n, .05, 0)], () => .15, 8, { ab: () => ({ c: DARK }) }); boss(s, r, .5, .09); return s;
  },
  // plumb bobs on long rods, each at its own length: they hang dead straight, and the lens of each holds a light
  plumbs(seed) {
    const s = new Shape(), r = rng(seed), n = 4 + seed % 3; for (let i = 0; i < n; i++) { const L = i ? r.range(.32, .86) : 1, a = i * 2.4 + r(), q = i ? r.range(.07, .20) : 0, x = Math.cos(a) * q, z = Math.sin(a) * q, w = .028 + L * .030, o = new Shape(); s.tube([V(x, .08, z), V(x, -L * .5, z), V(x, -L + w, z)], () => .0065, 5, { ab: () => ({ c: METAL }) });
      o.lathe([[0, -w * 2.6], [w * .22, -w * 1.7], [w * .8, -w * .95], [w * 1.04, -w * .30], [w * 1.0, -w * .16], [w * 1.0, w * .16], [w * 1.04, w * .30], [w * .74, w * .8], [w * .30, w * 1.15], [w * .34, w * 1.5], [w * .16, w * 1.9], [0, w * 2]], 12, { ab: v => ({ c: v > .36 && v < .455 ? LIGHT : v > .26 && v < .56 ? EDGE : METAL }) }); put(s, o, x, -L, z); if (i < 2) { const g = wheel(10, { root: .76, spokes: 4, h: .10, hub: .24 }); put(s, g, x, -L * .30, z, 0, r() * 3, 0, .055 + .02 * r()); } }
    const o = new Shape(); o.lathe([[0, -.05], [.10, -.045], [.22, -.02], [.25, .03], [.25, .12]], 14, { ab: v => ({ c: v > .3 && v < .6 ? EDGE : DARK }) }); put(s, o); return s;
  },
  // a pilot light: a brass burner with a tall blue flame of glass that has never gone out
  pilot(seed) {
    const s = new Shape(), r = rng(seed); s.lathe([[.30, -.12], [.27, .0], [.17, .05], [.10, .12], [.09, .22], [.20, .30], [.24, .36], [.22, .40], [.15, .40], [.12, .34]], 12, { ab: v => ({ c: v < .22 ? DARK : v > .7 ? EDGE : METAL }) }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; s.tube([V(Math.cos(a) * .19, .36, Math.sin(a) * .19), V(Math.cos(a) * .25, .56, Math.sin(a) * .25), V(Math.cos(a + .4) * .16, .80, Math.sin(a + .4) * .16), V(Math.cos(a + .8) * .03, .96, Math.sin(a + .8) * .03)], v => .016 * (1 - v * .5), 5, { ab: () => ({ c: EDGE }) }); }
    const n = seed & 1 ? 1 : 3; for (let i = 0; i < n; i++) { const a = i * 2.1 + r(), q = n > 1 ? .05 : 0, h = i ? .26 : .40, o = new Shape(); o.lathe([[0, 0], [.055, .07], [.072, .15], [.045, h * .72], [0, h]], 7, { flat: true, ab: v => ({ c: [0, 0, .5 - .32 * v] }) }); put(s, o, Math.cos(a) * q, .38, Math.sin(a) * q, Math.sin(a) * .25 * (i ? 1 : 0), 0, -Math.cos(a) * .25 * (i ? 1 : 0)); } return s;
  },
  // sprung steel that has unwound into fronds
  mainspring(seed) {
    const s = new Shape(), r = rng(seed), n = 3 + seed % 3; for (let i = 0; i < n; i++) { const yaw = i / n * TAU + r(), H = i ? r.range(.45, .8) : .95, R = .10 + .07 * r(), out = r.range(.08, .26), turns = r.range(1.7, 2.6), pts = [V(0, -.08, 0), V(out * .3, H * .35, 0)]; for (let k = 0; k <= 16; k++) { const t = k / 16, a = Math.PI - t * turns * TAU, q = R * (1 - t * .88); pts.push(V(out + R + Math.cos(a) * q, H - R + Math.sin(a) * q, 0)); }
      const o = new Shape(); o.seg = 30; o.tube(pts, v => .022 * (1 - v * .45), 4, { squash: .45, up: V(0, 0, 1), ab: v => ({ c: v > .93 ? LIGHT : [0, .5 + .5 * v, 0] }) }); put(s, o, 0, 0, 0, r.range(-.2, .2), yaw, 0); } boss(s, r, .22, .05); return s;
  },
  // a crowd of small arbors, studs and pinions: what a clockmaker sweeps from the bench
  arbors(seed) {
    const s = new Shape(), r = rng(seed); boss(s, r, .55, .07); for (let i = 0; i < 7; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .42, h = i ? r.range(.18, .62) : .95, x = Math.cos(a) * q, z = Math.sin(a) * q, w = .022 + .022 * r(), tx = r.range(-.22, .22), tz = r.range(-.22, .22), o = new Shape(); o.lathe([[w * 1.5, -.1], [w * 1.5, .02], [w, .04], [w, h * .55], [w * 1.7, h * .57], [w * 1.7, h * .64], [w * .8, h * .66], [w * .7, h * .96], [0, h]], 7, { ab: v => ({ c: v > .55 && v < .75 ? EDGE : METAL }) }); if (i < 4) put(o, wheel(8 + (i & 1) * 2, { root: .74, spokes: 3, h: .13, hub: .26 }), 0, h * .5, 0, 0, r() * 3, 0, .07 + .10 * r()); if (i === 0) { const g = new Shape(); g.lathe([[0, -.03], [.03, .01], [0, .07]], 6, { flat: true, ab: () => ({ c: LIGHT }) }); put(o, g, 0, h, 0); } put(s, o, x, 0, z, tz, 0, -tx); } return s;
  }
};

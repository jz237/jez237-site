// Pieces that grow in The First Bell: what a night made by hand would grow. Same form as S in ../props-geo.js.
import * as THREE from '../../../vendor/three.module.min.js';
import { rng } from '../../core/noise.js';
import { Shape } from '../props-geo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TAU = Math.PI * 2, METAL = [0, .35, 0], EDGE = [0, 1, 0], LIGHT = [0, 0, 1], BONE = [.9, .6, .35];
const at = (p, d, s = 1, spin = 0) => new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(UP, spin)), typeof s === 'number' ? V(s, s, s) : s);
// one small bell with its mouth down at the origin's side of +y, a lit tongue in it
const chimelet = (R, H, sides = 9) => { const s = new Shape(); s.col = METAL; s.lathe([[R * 1.06, 0], [R, .06 * H], [R * .80, .30 * H], [R * .66, .62 * H], [R * .46, .88 * H], [R * .14, H]], sides, { ab: v => ({ c: v < .12 ? EDGE : METAL }) }); s.col = LIGHT; s.lathe([[0, -.20 * H], [R * .26, -.08 * H], [R * .30, .04 * H], [R * .10, .20 * H]], 6); return s; };
export const shapes = {
  // a dressmaker's pin, driven into the plush by its point: a thin bright shaft and a pearl with light in it
  nightpin(seed) {
    const s = new Shape(), r = rng(seed), n = 1 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const t = r() * TAU, lean = i ? .28 + r() * .34 : .06, h = i ? .42 + r() * .34 : .90, foot = V(Math.cos(t) * .05 * i, -.05, Math.sin(t) * .05 * i), top = V(Math.cos(t) * lean * h, h, Math.sin(t) * lean * h), d = top.clone().sub(foot).normalize(), R = i ? .036 + r() * .014 : .062;
      s.col = EDGE; s.tube([foot, foot.clone().lerp(top, .5), top], v => .0085 + .004 * v, 5); s.add((() => { const b = new Shape(); b.col = LIGHT; b.lathe([[0, -R], [R * .62, -R * .80], [R, -R * .1], [R * .86, R * .52], [R * .42, R * .92], [0, R]], 10); b.col = EDGE; b.lathe([[R * .50, -R * 1.12], [R * .74, -R * .98], [R * .60, -R * .74]], 9); return b; })(), at(top, d));
      if (i === 0) { s.col = EDGE; s.add((() => { const b = new Shape(); b.col = EDGE; b.lathe([[.012, -.012], [.030, 0], [.012, .012]], 8); return b; })(), at(foot.clone().lerp(top, .62), d)); } } return s;
  },
  // a curtain tassel: cord, turned head, a collar, and a skirt of threads with beads of light among them
  tassel(seed) {
    const s = new Shape(), r = rng(seed), L = .34 + r() * .2; s.col = METAL; s.tube([V(0, .04, 0), V(.010, -L * .5, .006), V(0, -L, 0)], () => .010, 5); const y = -L; s.col = EDGE; s.lathe([[.0, y - .12], [.052, y - .115], [.062, y - .085], [.044, y - .058], [.052, y - .036], [.034, y - .010], [.012, y]].slice(1), 11); s.col = LIGHT; s.lathe([[.050, y - .128], [.056, y - .118], [.050, y - .110]], 11);
    const n = 17; for (let i = 0; i < n; i++) { const t = i / n * TAU + r() * .2, q = .044, out = .058 + r() * .038, h = .30 + r() * .06, a = V(Math.cos(t) * q, y - .12, Math.sin(t) * q), b = V(Math.cos(t) * out * 1.05, y - .12 - h * .5, Math.sin(t) * out * 1.05), c = V(Math.cos(t + .12) * out, y - .12 - h, Math.sin(t + .12) * out); s.col = i % 4 ? METAL : EDGE; s.tube([a, b, c], v => .0062 - .0025 * v, 4); if (i % 3 === 0) { s.col = LIGHT; const k = .011; s.add((() => { const e = new Shape(); e.col = LIGHT; e.lathe([[0, -k * 1.5], [k, 0], [0, k]], 5); return e; })(), at(c, UP)); } } return s;
  },
  // paper stars on bent wire, folded along every point, with a light inside. (sea: aB = [own, how far along, -, which kind]; kind 3 is a cup of light)
  paperstar(seed) {
    const s = new Shape(), r = rng(seed), n = 2 + Math.floor(r() * 3), own = r(); for (let i = 0; i < n; i++) { const t = r() * TAU, h = i ? .40 + r() * .35 : .92, o = i ? .16 + r() * .2 : .05, top = V(Math.cos(t) * o, h, Math.sin(t) * o), R = i ? .09 + r() * .05 : .17, k = own + i * .31; s.aA = [0, 0, 0, .2]; s.aB = [k, 0, 0, 2]; s.tube([V(0, -.03, 0), V(top.x * .1, h * .5, top.z * .1), top], v => .008 - .003 * v, 4, { ab: v => ({ a: [0, 0, 0, v * .25], b: [k, 0, 0, 2] }) });
      const f = V(Math.cos(t + 1) * .8, .35, Math.sin(t + 1) * .8).normalize(), u = V().crossVectors(UP, f).normalize(), w = V().crossVectors(f, u), rim = q => { const a = q / 10 * TAU + .3, l = q % 2 ? R * .42 : R; return top.clone().addScaledVector(u, Math.sin(a) * l).addScaledVector(w, Math.cos(a) * l); }; for (const side of [1, -1]) { const hub = top.clone().addScaledVector(f, R * .30 * side); for (let q = 0; q < 10; q++) { const A = rim(q), B = rim(q + 1), nn = V().crossVectors(V().subVectors(A, hub), V().subVectors(B, hub)).normalize(); if (nn.dot(f) * side < 0) nn.negate(); const a = [0, 0, 0, .25]; s.v(hub, nn, .0625, 0, a, [k, .92, 0, 3]); s.v(A, nn, q % 2 ? .06 : .0, 0, a, [k, q % 2 ? .82 : .60, 0, 3]); s.v(B, nn, q % 2 ? .0 : .06, 0, a, [k, q % 2 ? .60 : .82, 0, 3]); } } } return s;
  },
  // sickle moons of clear glass growing out of the wall, thick in the back and sharp at both horns
  sickle(seed) {
    const s = new Shape(), r = rng(seed), n = 1 + Math.floor(r() * 3); for (let i = 0; i < n; i++) { const R = i ? .16 + r() * .12 : .34, t = r() * TAU, tilt = (r() - .5) * .7, c = i ? V(Math.cos(t) * .24, R * .9, Math.sin(t) * .24) : V(0, .46, 0), M = at(c, V(tilt, 1, tilt * .5), 1, r() * TAU), k = r(), m = 14, ring = [];
      const b = new Shape(); for (let j = 0; j <= m; j++) { const v = j / m, a = lerp(-2.45, 2.45, v) - Math.PI / 2, w = Math.sin(Math.PI * v), out = R, inn = R * (1 - .52 * Math.pow(w, .8)), mid = (out + inn) / 2, th = R * .20 * Math.pow(w, .7) + .002; ring.push([V(Math.cos(a) * out, Math.sin(a) * out, 0), V(Math.cos(a) * mid, Math.sin(a) * mid, th), V(Math.cos(a) * inn, Math.sin(a) * inn, 0), V(Math.cos(a) * mid, Math.sin(a) * mid, -th)]); }
      for (let j = 0; j < m; j++) { const a = lerp(-2.45, 2.45, j / m) - Math.PI / 2, a2 = lerp(-2.45, 2.45, (j + 1) / m) - Math.PI / 2, q = R * .74; const A = V(Math.cos(a) * q, Math.sin(a) * q, 0), B = V(Math.cos(a2) * q, Math.sin(a2) * q, 0), D = B.clone().sub(A); b.aA = [A.x - D.x * 6, A.y - D.y * 6, 0, R * .26]; b.aB = [B.x + D.x * 9, B.y + D.y * 9, 0, k]; for (let e = 0; e < 4; e++) { const g = (e + 1) % 4; b.quad(ring[j][e], ring[j + 1][e], ring[j + 1][g], ring[j][g], [e / 4, j / m], [e / 4, (j + 1) / m], [g / 4, (j + 1) / m], [g / 4, j / m]); } } b.axis = 1; s.axis = 1; s.add(b, M); } return s;
  },
  // small bells on bending stems, heavy enough to nod
  nodbells(seed) {
    const s = new Shape(), r = rng(seed), n = 2 + Math.floor(r() * 2); for (let i = 0; i < n; i++) { const t = r() * TAU, h = .62 + r() * .34, o = .16 + r() * .2, c = Math.cos(t), q = Math.sin(t), P = [V(0, -.03, 0), V(c * o * .15, h * .6, q * o * .15), V(c * o * .55, h, q * o * .55), V(c * o, h * .90, q * o)]; s.col = METAL; s.tube(P, v => .013 - .006 * v, 4); s.add(chimelet(.085 + r() * .03, .17), at(V(c * o, h * .90 - .165, q * o), UP)); if (r() < .7) { const k = .55, o2 = o * .8; s.col = METAL; s.tube([P[1], V(-c * o2 * .4, h * k * 1.25, -q * o2 * .4), V(-c * o2, h * k * 1.12, -q * o2)], v => .008, 4); s.add(chimelet(.055, .11, 7), at(V(-c * o2, h * k * 1.12 - .105, -q * o2), UP)); } }
    for (let i = 0; i < 3; i++) { const t = r() * TAU, l = .3 + r() * .2; s.col = METAL; s.tube([V(0, 0, 0), V(Math.cos(t) * l * .4, .18, Math.sin(t) * l * .4), V(Math.cos(t) * l, .10, Math.sin(t) * l)], v => .022 * (1 - v) + .003, 4, { squash: .3 }); } return s;
  }
};
function lerp(a, b, t) { return a + (b - a) * t; }

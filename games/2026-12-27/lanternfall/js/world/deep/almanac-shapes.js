// Scatter shapes of the Almanac, same form as the entries of S in ../props-geo.js. Names must not be used by any other *-shapes.js.
// All three wear the living material ('sea'): aA = [root, how much it sways], aB = [its own number, how far along, -, which kind: 1 strand 2 plain stem 3 cup of light].
import * as THREE from '../../../vendor/three.module.min.js';
import { rng } from '../../core/noise.js';
import { Shape } from '../props-geo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TAU = Math.PI * 2;
const stem = (s, k, pts, r, sway = .3) => s.tube(pts, v => r * (1 - .55 * v), 4, { ab: v => ({ a: [0, 0, 0, sway * v], b: [k, 0, 0, 2] }) });
export const shapes = {
  // a paper lantern fruit: five ribs drawn to a point below, hung from an arching stem, with its light inside
  physalis(seed) {
    const s = new Shape(), r = rng(seed), k = r(), n = 3 + Math.floor(r() * 3), top = V(.34, .92, 0), P = [V(0, -.03, 0), V(.02, .42, .02), V(.14, .80, 0), top]; stem(s, k, P, .016);
    for (let i = 0; i < n; i++) { const t = .42 + .58 * i / (n - 1), a = V().lerpVectors(P[1], P[2], Math.min(1, (t - .42) * 2)).lerp(top, Math.max(0, t * 1.6 - .8)), R = .070 + .035 * r(), d = r() * TAU, o = V(Math.cos(d) * .10, -.02, Math.sin(d) * .10), c = a.clone().add(o); stem(s, k, [a, a.clone().addScaledVector(o, .7).add(V(0, .03, 0)), c], .007, .5);
      s.grid(10, 6, (u, v) => { const w = u * TAU, f = 1 + .10 * Math.cos(w * 5), q = Math.pow(Math.sin(Math.PI * Math.pow(v, .72)), .8) * R * f; return { p: V(c.x + Math.cos(w) * q, c.y - R * 2.5 * v, c.z + Math.sin(w) * q), a: [0, 0, 0, .55], b: [k + i * .17, .62 + .30 * Math.sin(Math.PI * v), 0, 3], fall: UP }; }, { flat: false }); }
    for (let i = 0; i < 4; i++) { const t = r() * TAU, y = .25 + .16 * i, l = .16 + .08 * r(); s.grid(2, 3, (u, v) => ({ p: V(Math.cos(t) * l * v + (u - .5) * Math.sin(t) * l * .7 * Math.sin(Math.PI * v), y + .05 * Math.sin(v * 3) - .05 * v, Math.sin(t) * l * v - (u - .5) * Math.cos(t) * l * .7 * Math.sin(Math.PI * v)), a: [0, 0, 0, .3], b: [k, 0, 0, 2], fall: UP })); } return s;
  },
  // honesty: flat moons of silver paper on a branching stalk
  honesty(seed) {
    const s = new Shape(), r = rng(seed), k = r(), B = 4; for (let i = 0; i < B; i++) { const t = r() * TAU, l = i ? .12 + .16 * r() : .03, h = i ? .55 + .3 * r() : .95, e = V(Math.cos(t) * l, h, Math.sin(t) * l), P = [V(0, i ? .15 * i : -.03, 0), V(e.x * .5, h * .55, e.z * .5), e]; stem(s, k, P, .010);
      for (let j = 0; j < 5; j++) { const v = .45 + j * .13, c = V().lerpVectors(P[1], P[2], Math.max(0, v * 2 - 1)), a = j * 2.4 + t, R = .038 + .018 * r(), m = c.clone().add(V(Math.cos(a) * R * 1.4, R * .6, Math.sin(a) * R * 1.4)), nn = V(Math.sin(a + r()), .25, -Math.cos(a)).normalize(), u = V().crossVectors(nn, UP).normalize(), w = V().crossVectors(u, nn); s.grid(8, 1, (x, y) => ({ p: m.clone().addScaledVector(u, Math.cos(x * TAU) * R * y).addScaledVector(w, Math.sin(x * TAU) * R * 1.3 * y), a: [0, 0, 0, .6 * h], b: [k + j * .2, .66 + .16 * y, 0, 3], fall: nn })); } } return s;
  },
  // a rope of bramble let down from the bank, with berries of light along it
  bramble(seed) {
    const s = new Shape(), r = rng(seed), k = r(); for (let q = 0; q < 3; q++) { const t = r() * TAU, L = q ? .5 + r() * .3 : .96, b = .05 + r() * .08, pt = v => V(Math.cos(t + v * 2) * b * (q + v * 1.4) + .03 * Math.sin(v * 9 + q), -L * v + .03, Math.sin(t + v * 2) * b * (q + v * 1.4)), P = Array.from({ length: 6 }, (_, i) => pt(i / 5)); s.tube(P, v => .011 - .006 * v, 4, { ab: v => ({ a: [0, 0, 0, .7 * v], b: [k, 0, 0, 2] }) });
      for (let i = 1; i < 9; i++) { const v = i / 9, c = pt(v), a = i * 2.4 + q, l = .055 + .03 * r(); s.grid(2, 2, (x, y) => ({ p: V(c.x + Math.cos(a) * l * y + (x - .5) * Math.sin(a) * l * .8 * Math.sin(Math.PI * (.15 + .8 * y)), c.y + .015 - l * .5 * y * y, c.z + Math.sin(a) * l * y - (x - .5) * Math.cos(a) * l * .8 * Math.sin(Math.PI * (.15 + .8 * y))), a: [0, 0, 0, .7 * v], b: [k, 0, 0, 2], fall: UP }));
        if (i % 3 === 0) { const R = .013; s.grid(6, 4, (x, y) => { const h = (y - .5) * Math.PI; return { p: V(c.x - Math.cos(a) * .02 + Math.cos(x * TAU) * Math.cos(h) * R, c.y - .03 + Math.sin(h) * R, c.z - Math.sin(a) * .02 + Math.sin(x * TAU) * Math.cos(h) * R), a: [0, 0, 0, .7 * v], b: [k + i, .8, 0, 3], fall: UP }; }); } } } return s;
  }
};

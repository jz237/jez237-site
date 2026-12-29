// Pieces that grow in The Night Line: what a railway leaves on a wall. Same form as S in ../props-geo.js. Colours: [stone, worn edge, light].
import * as THREE from '../../../vendor/three.module.min.js';
import { rng } from '../../core/noise.js'; import { Shape, less } from '../props-geo.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TAU = Math.PI * 2, IRON = [0, .15, 0], EDGE = [0, .9, 0], LIGHT = [0, 0, 1], SOOT = [1, .1, 0], LIME = [.0, .5, .12];
const at = (x, y, z, rx = 0, ry = 0, rz = 0, k = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(k, k, k));
const turn = (s, prof, n, col) => s.lathe(prof, n, { ab: typeof col === 'function' ? v => ({ c: col(v) }) : () => ({ c: col }) }), sub = (s, M, f) => { const o = new Shape(); f(o); return s.add(o, M); };
const rod = (s, a, b, r, col = IRON, n = 5) => { s.col = col; return s.tube([a, a.clone().lerp(b, .5), b], () => r, n, { ab: () => ({ c: col }) }); };
const hoop = (s, R, r, y, n = 18, col = IRON) => s.grid(n, 4, (u, v) => { const a = -u * TAU, b = v * TAU, q = R + Math.cos(b) * r; return { p: V(Math.cos(a) * q, y + Math.sin(b) * r, Math.sin(a) * q), c: col }; }, { exact: less(4, 1) === 4 });
export const shapes = {
  // a milk-glass bowl in a cage on a round plate
  cagelamp(seed) {
    const s = new Shape(), R = .20, y = .40; turn(s, [[.0, -.05], [.24, -.05], [.24, .015], [.20, .035], [.10, .05], [.075, .10], [.105, .13], [.105, .17], [.0, .17]], 14, v => v > .35 && v < .55 ? EDGE : IRON); turn(s, [[.09, .16], [.17, .22], [R, .32], [R * 1.02, y], [R * .86, .53], [R * .5, .62], [0, .655]], 14, LIGHT);
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, c = Math.cos(a), q = Math.sin(a), k = R + .045; s.seg = 7; s.tube([V(c * .11, .13, q * .11), V(c * k, .26, q * k), V(c * k * 1.02, .44, q * k * 1.02), V(c * k * .62, .63, q * k * .62), V(0, .705, 0)], () => .014, 4, { ab: () => ({ c: seed & 1 ? EDGE : IRON }) }); s.seg = 0; } hoop(s, R + .05, .016, y, 18, EDGE); hoop(s, R * .82, .012, .56, 14, IRON); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3; sub(s, at(Math.cos(a) * .19, .03, Math.sin(a) * .19), o => turn(o, [[.022, 0], [.022, .022], [0, .03]], 6, EDGE)); } return s;
  },
  // an enamelled shade on a chain, with the lamp showing under it
  chainlamp(seed) {
    const s = new Shape(), r = rng(seed), L = .62 + r() * .12, n = 9; for (let i = 0; i < n; i++) { const y = .02 - i * (L - .02) / n; s.grid(8, 4, (u, v) => { const a = u * TAU, b = v * TAU, q = .012, w = .020 + Math.cos(b) * q, X = Math.cos(a) * w, Y = Math.sin(a) * w * 1.75, Z = Math.sin(b) * q; return { p: i & 1 ? V(X, y - .04 + Y, Z) : V(Z, y - .04 + Y, X), c: IRON }; }, { exact: true }); }
    turn(s, [[0, .02 - L], [.035, .0 - L], [.05, -.06 - L], [.075, -.10 - L], [.17, -.165 - L], [.255, -.215 - L], [.262, -.235 - L], [.245, -.232 - L], [.16, -.185 - L], [0, -.13 - L]].reverse(), 18, v => v > .60 && v < .73 ? EDGE : IRON); turn(s, [[0, -.285 - L], [.06, -.268 - L], [.078, -.225 - L], [.05, -.16 - L], [0, -.15 - L]], 10, LIGHT); hoop(s, .253, .010, -.226 - L, 20, EDGE); return s;
  },
  // a round ventilator: rim, bars and a fan that stopped where it was
  ventilator(seed) {
    const s = new Shape(), r = rng(seed); turn(s, [[.40, -.06], [.43, .05], [.50, .07], [.50, .10], [.44, .115], [.37, .09], [.35, .02], [.35, -.04]], 26, v => v > .40 && v < .7 ? EDGE : IRON); s.grid(24, 1, (u, v) => { const a = -u * TAU; return { p: V(Math.cos(a) * .36 * v, -.02, Math.sin(a) * .36 * v), c: SOOT, fall: UP }; }, { exact: true });
    const a0 = r() * TAU; for (let i = 0; i < 5; i++) { const a = a0 + i / 5 * TAU; s.grid(3, 2, (u, v) => { const q = .06 + .27 * v, w = (u - .5) * (.30 + .75 * v), b = a + w; return { p: V(Math.cos(b) * q, .035 + (u - .5) * .075, Math.sin(b) * q), c: Math.abs(u - .5) > .4 ? EDGE : IRON, fall: UP }; }, { exact: true }); } turn(s, [[.075, .0], [.075, .05], [.045, .085], [0, .09]], 10, v => v > .5 ? EDGE : IRON);
    if (seed & 1) for (let i = -2; i <= 2; i++) { const x = i * .14, z = Math.sqrt(.37 * .37 - x * x); rod(s, V(x, .105, -z), V(x, .105, z), .012, IRON, 4); } else for (const q of [.14, .26]) hoop(s, q, .011, .10, 20, IRON); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; sub(s, at(Math.cos(a) * .465, .10, Math.sin(a) * .465), o => turn(o, [[.022, 0], [.020, .02], [0, .028]], 6, EDGE)); } return s;
  },
  // a valve: two stubs of pipe that come out of the wall and go in again, and the wheel that nobody may turn
  handwheel(seed) {
    const s = new Shape(), r = rng(seed), n = 1 + seed % 3, P = .062, H = .24; for (const q of [1, -1]) { s.seg = 9; s.tube([V(q * .44, -.08, 0), V(q * .44, H * .6, 0), V(q * .36, H, 0), V(0, H, 0)], () => P, 9, { ab: v => ({ c: v > .5 ? IRON : [0, .3, 0] }) }); s.seg = 0; sub(s, at(q * .44, .0, 0), o => turn(o, [[.12, -.03], [.12, .035], [.07, .05]], 10, EDGE)); sub(s, at(q * .17, H, 0, 0, 0, Math.PI / 2), o => turn(o, [[.07, -.03], [.105, -.025], [.105, .025], [.07, .03]], 10, EDGE)); }
    turn(s, [[.10, H - .06], [.115, H], [.10, H + .07], [.055, H + .12], [.05, H + .20], [.025, H + .21], [.022, H + .32], [0, H + .33]], 10, v => v > .3 && v < .45 ? EDGE : IRON); hoop(s, .17, .020, H + .27, 20, EDGE); const k = 4 + n; for (let i = 0; i < k; i++) { const a = i / k * TAU + r(); rod(s, V(0, H + .285, 0), V(Math.cos(a) * .17, H + .27, Math.sin(a) * .17), .012, IRON, 4); }
    if (n > 1) { sub(s, at(-.30, H + .05, 0, 0, 0, .1), o => { turn(o, [[.02, 0], [.02, .06], [.085, .07], [.09, .11], [.075, .125]], 12, EDGE); turn(o, [[.075, .118], [0, .122]], 12, LIGHT); }); } return s;
  },
  // lime that has come through the brick, drop by drop
  limedrip(seed) {
    const s = new Shape(), r = rng(seed), n = 4 + seed % 4; for (let i = 0; i < n; i++) { const a = r() * TAU, q = i ? r.range(.05, .20) : 0, x = Math.cos(a) * q, z = Math.sin(a) * q, L = (i ? r.range(.25, .7) : .95) , w = r.range(.022, .042); sub(s, at(x, .03, z), o => o.lathe([[0, -L], [w * .28, -L * .97], [w * .35, -L * .7], [w * .6, -L * .32], [w * 1.2, -L * .10], [w * 2.6, 0]], 6, { wob: (b, y) => 1 + .18 * Math.sin(y * 40 + i + b * 2), ab: () => ({ c: LIME }) })); } return s;
  },
  // milk churns, waiting, and a guard's lamp among them
  churns(seed) {
    const s = new Shape(), r = rng(seed), n = 1 + seed % 3; const churn = o => { turn(o, [[.0, 0], [.17, 0], [.175, .03], [.165, .05], [.17, .40], [.175, .42], [.165, .45], [.10, .57], [.095, .63], [.125, .65], [.13, .70], [.06, .73], [0, .735]], 14, v => v > .45 && v < .55 || v > .78 ? EDGE : IRON); for (const q of [1, -1]) { o.seg = 6; o.tube([V(q * .155, .46, 0), V(q * .20, .54, 0), V(q * .17, .61, 0), V(q * .10, .60, 0)], () => .013, 4, { ab: () => ({ c: EDGE }) }); o.seg = 0; } };
    for (let i = 0; i < n; i++) { const a = i * 2.2 + r(), q = i ? .37 : 0, tip = i === 2; sub(s, tip ? at(Math.cos(a) * .45, .16, Math.sin(a) * .45, 1.52, r() * 6, 0, .9) : at(Math.cos(a) * q, -.02, Math.sin(a) * q, 0, r() * 6, 0, i ? .88 : 1), churn); }
    sub(s, at(-.30, -.01, .20, 0, r() * 6), o => { turn(o, [[0, 0], [.085, 0], [.085, .05], [.065, .07]], 10, EDGE); turn(o, [[.060, .07], [.068, .13], [.058, .19]], 10, LIGHT); turn(o, [[.066, .19], [.075, .21], [.05, .25], [.055, .27], [0, .30]], 10, EDGE); o.seg = 7; o.tube([V(.07, .21, 0), V(.075, .32, 0), V(0, .39, 0), V(-.075, .32, 0), V(-.07, .21, 0)], () => .008, 4, { ab: () => ({ c: IRON }) }); o.seg = 0; }); return s;
  }
};

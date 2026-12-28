// Scatter shapes of the Weeping Garden, same form as the entries of S in ../props-geo.js.
// The first group is grown by props-scatter.js with the shared materials (sea, gem). The second is planted by game/twists/tide.js with its own
// "garden" material, whose vertex data is: aA = (where the vertex goes when the flower opens | the foot of its part, how far along), aB = (normal when open, zone),
// colour = (how freely it sways, shade, a random number per part). Zones: 0 root, 1 leaf, 2 petal, 3 fungus cap, 4 lit flesh, 5 bead of light, 6 wet stone; +10 means "this one opens".
import * as THREE from '../../../vendor/three.module.min.js';
import { rng } from '../../core/noise.js';
import { Shape } from '../props-geo.js'; // only used inside functions: the two files import each other
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, UP = V(0, 1, 0), clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
// a turned form. prof: [[radius, y], ...]; down = the profile runs from the top to the bottom
const turn = (s, prof, sides, { down = false, bend, wob, zone = 0, a0 = 0, a1 = 1, sway = 0, k = 0, shade = 1 } = {}) => {
  const n = prof.length - 1; return s.grid(sides, n, (u, v) => {
    const t = clamp(v * n, 0, n - 1e-6), i = Math.floor(t), f = t - i, a = -u * TAU, y = prof[i][1] + (prof[i + 1][1] - prof[i][1]) * f; let R = prof[i][0] + (prof[i + 1][0] - prof[i][0]) * f; if (wob) R *= wob(a, y); const p = V(Math.cos(a) * R, y, Math.sin(a) * R); if (bend) { const b = bend(y); p.x += b[0]; p.z += b[1]; }
    const al = a0 + (a1 - a0) * v; return { p, a: [0, 0, 0, al], b: [0, 1, 0, zone], c: [typeof sway === 'function' ? sway(al, y) : sway, shade, k], fall: V(0, down ? 1 : -1, 0) };
  }, { flip: down });
};
// a sheet that moves between two forms: shut and wide. F(u, v, open) -> Vector3
const unfold = (s, nu, nv, F, { zone = 2, k = 0, sway = () => 0, flip = false } = {}) => {
  const N = (u, v, o) => { const e = 2e-3, a = F(u + e, v, o).sub(F(u - e, v, o)), b = F(u, v + e, o).sub(F(u, v - e, o)), n = a.cross(b); if (n.lengthSq() < 1e-18) n.set(0, 1, 0); return flip ? n.normalize().negate() : n.normalize(); }, G = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, q = F(u, v, 1), m = N(u, clamp(v, .004, .996), 1); G.push([F(u, v, 0), N(u, clamp(v, .004, .996), 0), u, v, [q.x, q.y, q.z, v], [m.x, m.y, m.z, zone + 10], [sway(v), 1, k]]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = i + j * (nu + 1), b = a + 1, c = a + nu + 2, d = a + nu + 1; for (const q of flip ? [a, c, b, a, d, c] : [a, b, c, a, c, d]) s.v(...G[q]); }
};
// a lily pad: a dished leaf with one cut and a rolled rim, lying in its own plane round c
const pad = (s, c, R, { cut = 0, k = 0, tilt = V(0, 1, 0), nu = 22, nv = 5, rim = .10, sway = .2, wave = .03 } = {}) => {
  const Q = new THREE.Quaternion().setFromUnitVectors(UP, tilt.clone().normalize()); s.grid(nu, nv, (u, v) => { const gap = .16 + .16 * v, a = -(cut + gap + u * (TAU - gap * 2)), r = v * R * (1 + .05 * Math.sin(a * 5 + k * 9) * v), y = R * (rim * Math.pow(v, 7) - .07 * v * (1 - v) + wave * Math.sin(a * 4 + k * 20) * v * v); return { p: V(Math.cos(a) * r, y, Math.sin(a) * r).applyQuaternion(Q).add(c), a: [c.x, c.y, c.z, v], b: [0, 1, 0, 1], c: [sway * (.4 + .6 * v), 1, k], fall: tilt }; });
};
const stalk = (s, pts, r, k, zone = 0, sway = 0) => { s.seg = zone ? 4 : 7; s.tube(pts, r, 5, { ab: v => ({ a: [pts[0].x, pts[0].y, pts[0].z, v], b: [0, 1, 0, zone], c: [sway * v, .8, k] }) }); s.seg = 0; };
const bead = (s, c, r, k, { open, sway = 0 } = {}) => { const o = new Shape(); turn(o, [[.001, -r], [r * .75, -r * .62], [r, 0], [r * .7, r * .7], [.001, r * 1.15]], 6, { zone: 5, k, sway }); for (let i = 0, j = 0; i < o.p.length; i += 3, j += 4) { const x = o.p[i], y = o.p[i + 1], z = o.p[i + 2], n = V(o.n[i], o.n[i + 1], o.n[i + 2]), O = open || c; s.v(V(x + c.x, y + c.y, z + c.z), n, 0, o.a[j + 3], open ? [x + O.x, y + O.y, z + O.z, o.a[j + 3]] : [c.x, c.y, c.z, o.a[j + 3]], open ? [n.x, n.y, n.z, 15] : [0, 1, 0, 5], [sway, 1, k]); } };
// one rose fungus: swollen stem, a skirt, lit gills and a freckled cap
const rose = (r, h, R, k, fat = 1, d = 1) => { // d: how finely it is turned
  const N = n => Math.round(n * d), s = new Shape(), w = .16 * R * fat + .012, b = V(r.range(-.10, .10) * h, 0, r.range(-.10, .10) * h), bend = y => { const t = clamp(y / h); return [b.x * t * t, b.z * t * t]; }, lob = r() * 9, wob = a => 1 + .05 * Math.sin(a * 3 + lob) + .035 * Math.sin(a * 7 + lob * 2);
  turn(s, [[w * 2.1, -.10 * h], [w * 1.55, .03 * h], [w * 1.12, .16 * h], [w * .9, .42 * h], [w * .82, .66 * h], [w * .95, .80 * h], [w * 1.25, .87 * h]], N(11), { bend, zone: 4, a0: 0, a1: .30, k }); // stem
  turn(s, [[w * 1.0, .60 * h], [w * 1.9, .535 * h], [w * 2.25, .49 * h], [w * 2.1, .515 * h], [w * .9, .64 * h]], N(13), { bend, wob: a => 1 + .12 * Math.sin(a * 5 + lob), zone: 4, a0: .30, a1: .36, k }); // skirt
  turn(s, [[w * 1.2, .87 * h], [R * .45, .885 * h], [R * .75, .855 * h], [R * .955, .80 * h]], N(26), { bend, wob, zone: 4, a0: .42, a1: 1, k, shade: .5 }); // gills
  turn(s, [[R * .955, .80 * h], [R * 1.0, .785 * h], [R * 1.01, .80 * h], [R * .95, .87 * h], [R * .80, .945 * h], [R * .56, 1.0 * h], [R * .30, 1.055 * h], [R * .12, 1.15 * h], [.001, 1.20 * h]], N(26), { bend, wob, zone: 3, a0: 1, a1: 0, k });
  // it weeps from the rim
  const e = bend(h), m = d < .9 ? 5 : 15; for (let i = 0; i < m; i++) { const a = (i + r() * .6) / m * TAU, q = R * wob(a) * .985, L = h * r.range(.10, .42), x = e[0] + Math.cos(a) * q, z = e[1] + Math.sin(a) * q, w = R * .010 + .0012; stalk(s, [V(x, h * .80, z), V(x, h * .80 - L * .5, z), V(x, h * .80 - L, z)], () => w, k, 4, .5); bead(s, V(x, h * .80 - L, z), R * .030 + .003, r(), { sway: .5 }); } return s;
};
const at = (x, y, z, lx = 0, lz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(lx, 0, lz)), V(s, s, s));
export const shapes = {
  // ---- grown by the shared scatter ----
  // trumpets that hold up their mouths to the rain
  raincup(seed) {
    const s = new Shape(), r = rng(seed), n = 7; for (let i = 0; i < n; i++) { const t = i * 2.4 + r() * .5, q = i ? .10 + .15 * Math.sqrt(i / n) : 0, h = (i ? r.range(.42, .86) : 1) * .92, w = .055 + h * .075, k = r(), x = Math.cos(t) * q, z = Math.sin(t) * q, N = s.p.length; s.lathe([[w * .30, -.05], [w * .17, h * .30], [w * .22, h * .62], [w * .62, h * .84], [w * 1.45, h * .985], [w * 1.62, h], [w * 1.30, h * .975], [w * .5, h * .83], [.001, h * .70]], 9, { wob: (a, y) => 1 + .09 * Math.sin(a * 5) * smooth(h * .7, h, y), ab: v => ({ a: [x, 0, z, v * .62 * h], b: [k, clamp(v * 1.02), 1, 3] }) }); for (let j = N; j < s.p.length; j += 3) { const y = Math.max(0, s.p[j + 1]); s.p[j] += x + x * y * 1.5; s.p[j + 2] += z + z * y * 1.5; } }
    return s;
  },
  // long fronds that arch over and curl up at the tip like the head of a fiddle
  frond(seed) {
    const s = new Shape(), r = rng(seed), n = 9; for (let i = 0; i < n; i++) { const yaw = i / n * TAU + r.range(-.25, .25), L = r.range(.62, 1), k = r(), w = L * .20, lean = r.range(.35, .95), c = Math.cos(yaw), q = Math.sin(yaw); s.grid(4, 12, (u, v) => { let x = 0, y = 0; const K = 12; for (let j = 0; j < K; j++) { const t = v * (j + .5) / K, a = 1.45 - lean * t * 1.5 - 4.6 * Math.pow(Math.max(0, t - .70) / .30, 1.6); x += Math.cos(a) * v / K; y += Math.sin(a) * v / K; } const wd = (u - .5) * w * (.35 + 1.1 * Math.sin(Math.PI * Math.min(1, v * .92 + .08))), d = x * L; return { p: V(c * d - q * wd, y * L - .03 - Math.abs(u - .5) * w * .5, q * d + c * wd), a: [0, 0, 0, v * v * .8], b: [k, L, w, 0] }; }); }
    for (let i = 0; i < 4; i++) { const t = r() * TAU; s.tube([V(0, -.06, 0), V(Math.cos(t) * .06, .03, Math.sin(t) * .06), V(Math.cos(t) * .16, 0, Math.sin(t) * .16)], v => .030 * (1 - v * .7), 5, { ab: () => ({ a: [0, 0, 0, 0], b: [0, 0, 0, 2] }) }); } return s;
  },
  // a bead curtain: threads hung in a row from one bough, longest in the middle
  dewveil(seed) {
    const s = new Shape(), r = rng(seed), n = 15; for (let i = 0; i < n; i++) { const q = i / (n - 1) * 2 - 1, x = q * .34 + r.range(-.012, .012), z = Math.sin(q * 2.2 + seed) * .07 + r.range(-.02, .02), L = (1 - .55 * q * q) * r.range(.70, 1), k = r(), w = r.range(.0034, .0058); s.seg = 12; s.tube([V(x, .04, z), V(x + .01, -L * .33, z), V(x - .008, -L * .66, z + .01), V(x, -L, z)], v => w * (1.2 - v * .5) + (v > .94 ? .012 * Math.sin((v - .94) * 52) : 0) + .006 * Math.pow(Math.max(0, Math.sin(v * 26 + k * 6)), 9), 3, { ab: v => ({ a: [x, 0, z, v * L], b: [k, v, L, 1] }) }); s.seg = 0; }
    s.seg = 10; s.tube([V(-.42, .06, Math.sin(seed - .9) * .06), V(-.2, .015, .03), V(0, -.012, 0), V(.2, .012, -.02), V(.42, .06, .02)], v => .026 + .014 * Math.sin(v * 9 + seed), 6, { ab: () => ({ a: [0, 0, 0, 0], b: [0, 0, 0, 2] }) }); s.seg = 0; return s;
  },
  // sap that has been falling for so long that it set: faceted drops on necks of glass
  tears(seed) {
    const s = new Shape(), r = rng(seed); s.axis = true; for (let i = 0; i < 11; i++) { const t = i * 2.4 + r() * .4, q = i ? .07 + .20 * Math.sqrt(i / 11) : 0, L = i ? r.range(.26, .72) * (1.2 - q * 1.4) : 1, w = .030 + L * .055, x = Math.cos(t) * q, z = Math.sin(t) * q, d = V(x * .08, -1, z * .08), k = r(); s.prism(V(x, .07, z), d, L * .62 + .07, w * .30, w * .16, { sides: 6, rnd: rng(seed + i), tip: .06, k, cap: 1 }); const B = V(x, 0, z).addScaledVector(d, L * .56); s.prism(B, d, L * .20, w * .16, w, { sides: 8, rnd: rng(seed + i), tip: .02, k, cap: 1 }); s.prism(B.clone().addScaledVector(d, L * .195), d, L * .25, w * 1.0, w * .72, { sides: 8, rnd: rng(seed + i), tip: .80, k }); } return s;
  },
  // reeds with a light at the tip of each, standing at the water's edge
  reeds(seed) {
    const s = new Shape(), r = rng(seed); for (let i = 0; i < 16; i++) { const t = r() * TAU, q = Math.sqrt(r()) * .30, x = Math.cos(t) * q, z = Math.sin(t) * q, L = r.range(.45, 1), k = r(), b = .16 + .22 * r(), w = r.range(.006, .011); s.seg = 9; s.tube([V(x, -.05, z), V(x * 1.1, L * .4, z * 1.1), V(x * (1 + b), L * .75, z * (1 + b)), V(x * (1 + b * 3.2), L, z * (1 + b * 3.2))], v => w * (1.5 - v) + (v > .93 ? .016 * Math.sin((v - .93) * 44) : 0), 3, { ab: v => ({ a: [x, 0, z, v * v * L], b: [k, v, L, 1] }) }); s.seg = 0; } return s;
  },
  // ---- planted by the tide ----
  // hollow roots hanging in ranks like the pipes of an organ, each with a lit throat
  rootrank(seed) {
    const s = new Shape(), r = rng(seed), n = 9; for (let i = 0; i < n; i++) {
      const q = i - (n - 1) / 2, L = (1 - .085 * Math.abs(q) - .02 * q) * r.range(.93, 1.04), w = .030 - .0018 * Math.abs(q) + r.range(-.003, .004), x = q * .069 + r.range(-.008, .008), z = -.010 * q * q + r.range(-.02, .02), k = r(), p1 = k * 9, bend = y => [x + .013 * Math.sin(y * 9 + p1) + x * .22 * Math.max(0, -y) * -1, z + .013 * Math.cos(y * 7.3 + p1)], wob = (a, y) => 1 + .10 * Math.sin(a * 3 + y * 11 + p1) + .07 * Math.sin(a * 5 - y * 17);
      turn(s, [[w * 3.1, .10], [w * 1.9, .02], [w * 1.2, -.06], [w * .98, -L * .20], [w * 1.04, -L * .42], [w * .80, -L * .62], [w * .74, -L * .78], [w * .95, -L * .89], [w * 1.32, -L * .965], [w * 1.62, -L]], 9, { down: true, bend, wob, zone: 0, a0: 0, a1: .96, k }); turn(s, [[w * 1.62, -L], [w * 1.42, -L * 1.004], [w * 1.12, -L * .965], [w * .74, -L * .88], [.001, -L * .80]], 9, { down: true, bend, wob, zone: 4, a0: .55, a1: 1.0, k, shade: 2 });
      for (const y of [-L * r.range(.22, .5), -L * r.range(.6, .86)]) turn(s, [[w * .8, y + .012], [w * 1.28, y + .006], [w * 1.30, y - .004], [w * .8, y - .012]], 8, { down: true, bend, wob, zone: 0, a0: .4, a1: .42, k: k * .5, shade: 1.5 });
    }
    for (let i = 0; i < 12; i++) { const x = r.range(-.34, .34), z = r.range(-.10, .08), L = r.range(.25, .75), k = r(); stalk(s, [V(x, .06, z), V(x + r.range(-.05, .05), -L * .35, z + .03), V(x + r.range(-.05, .05), -L * .7, z - .02), V(x + r.range(-.07, .07), -L, z)], v => .0085 * (1 - v * .86), k, 0, .3); } return s;
  },
  // a stair of lily pads growing out of the wall (+x is away from it)
  padshelf(seed) {
    const s = new Shape(), r = rng(seed), P = [[.46, .10, .06, .36], [.30, .33, -.30, .25], [.36, .47, .26, .27], [.24, .66, -.06, .23], [.16, .84, .16, .14], [.62, .24, .34, .17]]; for (const [x0, y, z0, R0] of P) { const x = x0 + r.range(-.05, .05), z = z0 + r.range(-.05, .05), R = R0 * r.range(.88, 1.12), k = r(), c = V(x, y, z); pad(s, c, R, { cut: Math.PI + Math.atan2(z, x) * -1, k, tilt: V(r.range(-.02, .16), 1, r.range(-.12, .12)), sway: .35 }); stalk(s, [V(-.10, y - .16, z * .35), V(x * .35, y - .15, z * .55), V(x * .8, y - .07, z * .92), V(x, y - .005, z)], v => .021 * (1 - v * .45), k, 0); if (R > .22) for (let i = 0; i < 2; i++) { const a = r() * TAU; bead(s, V(x + Math.cos(a) * R * .55, y + .012 * R, z + Math.sin(a) * R * .55), .010, r()); } } return s;
  },
  rosecap(seed) { const r = rng(seed), s = rose(r, .94, .46, r()); for (let i = 0; i < 4; i++) { const t = r() * TAU, q = r.range(.20, .34), h = r.range(.20, .42); s.add(rose(r, h, h * r.range(.36, .52), r(), 1, .65), at(Math.cos(t) * q, 0, Math.sin(t) * q, Math.sin(t) * .22, -Math.cos(t) * .22)); } return s; },
  rosecluster(seed) { const r = rng(seed), s = new Shape(); for (let i = 0; i < 7; i++) { const t = i * 2.4 + r() * .6, q = .52 * Math.sqrt((i + .2) / 7), h = r.range(.34, .95) * (1.1 - q); s.add(rose(r, h, h * r.range(.26, .46), r(), .8, .6), at(Math.cos(t) * q, -.02, Math.sin(t) * q, Math.sin(t) * q * .9, -Math.cos(t) * q * .9)); } return s; },
  // a bell flower the size of a room, hanging mouth down. Shut it is a long bud; open it flares and shows its lights
  bellflower(seed) {
    const s = new Shape(), r = rng(seed); turn(s, [[.070, .06], [.036, .0], [.022, -.06], [.020, -.12], [.034, -.155], [.052, -.175]], 9, { down: true, zone: 0, a1: .3, k: .2 });
    unfold(s, 48, 16, (u, v, o) => { const a = -u * TAU, l = Math.cos(a * 6), p = Math.cos(a * 12); if (!o) { const R = .008 + .037 * (1 - v) + .145 * Math.pow(Math.sin(Math.PI * Math.pow(clamp(v), .74) * .99), 1.05), t = a + v * v * 2.6; return V(Math.cos(t) * R * (1 + .30 * l * Math.sin(Math.PI * v * .5)), -.165 - .74 * v, Math.sin(t) * R * (1 + .30 * l * Math.sin(Math.PI * v * .5))); } const R = .045 + .175 * smooth(0, .42, v) + .235 * Math.pow(clamp(v), 3.4) + .070 * l * Math.pow(clamp(v), 5) + .006 * p * v; return V(Math.cos(a) * R, -.165 - .66 * v + .13 * Math.pow(clamp(v), 9) - .035 * l * Math.pow(clamp(v), 6), Math.sin(a) * R); }, { zone: 2, k: .37, sway: v => v * v * .5, flip: true });
    for (let i = 0; i < 6; i++) { const a0 = i / 6 * TAU + .5, k = r(); unfold(s, 4, 6, (u, v, o) => { const w = .055 * Math.sin(Math.PI * Math.pow(clamp(v) * .96 + .02, .7)) * (u - .5) * 2, R = o ? .046 + .16 * v : .050 + .135 * Math.sin(v * 1.9), y = o ? -.150 + .02 * v - .02 * v * v : -.155 - .26 * v, c = Math.cos(a0), q = Math.sin(a0); return V(c * R - q * w, y, q * R + c * w); }, { zone: 1, k, flip: true }); }
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, q = i ? .035 : 0, L = i ? .80 : .93, x = Math.cos(a) * q, z = Math.sin(a) * q, tip = V(x * 2.6, -L, z * 2.6), shut = V(x * .9, -L * .82, z * .9); unfold(s, 4, 6, (u, v, o) => { const b = -u * TAU, R = .0062 * (1 - .3 * v), t = clamp(v), e = o ? tip : shut; return V(x * .5 + (e.x - x * .5) * t * t + Math.cos(b) * R, -.17 + (e.y + .17) * t, z * .5 + (e.z - z * .5) * t * t + Math.sin(b) * R); }, { zone: 4, k: .5, flip: true }); bead(s, shut, i ? .015 : .021, r(), { open: tip }); } return s;
  },
  // a drowned lotus: shut under water, wide when the tide has left it dry
  lotus(seed) {
    const s = new Shape(), r = rng(seed); for (const [n, w, L, up, off, y0] of [[8, .40, 1.0, .12, 0, 0], [7, .34, .86, .42, .3, .03], [5, .26, .66, .85, .1, .05]]) for (let i = 0; i < n; i++) { const a0 = (i + off) / n * TAU + r.range(-.05, .05), k = r(), c = Math.cos(a0), q = Math.sin(a0), l = L * r.range(.94, 1.05); unfold(s, 6, 8, (u, v, o) => { const e = clamp(v), wd = w * Math.pow(Math.sin(Math.PI * (Math.pow(e, .72) * .97 + .02)), .8) * (u - .5) * 2, cup = (u - .5) * (u - .5) * 4; if (!o) { const R = (.10 + .20 * Math.sin(Math.PI * (.10 + .84 * e))) * (.72 + .28 * w / .4), t = wd / Math.max(.10, R) * .62; return V(c * Math.cos(t) * R - q * Math.sin(t) * R, y0 + .84 * l * e, q * Math.cos(t) * R + c * Math.sin(t) * R); } const g = up * 1.2, x = .06 + l * e * Math.cos(g) * (1 - .10 * e * e), y = y0 + .02 + l * e * Math.sin(g) + .16 * e * e + cup * .10 * Math.sin(Math.PI * e); return V(c * x - q * wd, y, q * x + c * wd); }, { zone: 2, k, sway: v => v * .15 }); }
    turn(s, [[.02, .0], [.075, .05], [.115, .16], [.12, .20], [.10, .215], [.001, .205]], 12, { zone: 4, a0: .5, a1: 1, k: .4 }); for (let i = 0; i < 8; i++) { const a = i * 2.4, q = .032 * Math.sqrt(i + .3); bead(s, V(Math.cos(a) * q, .222, Math.sin(a) * q), .014, r()); } for (let i = 0; i < 5; i++) { const a = r() * TAU, d = r.range(.5, .8); stalk(s, [V(0, .0, 0), V(Math.cos(a) * d * .5, .05, Math.sin(a) * d * .5), V(Math.cos(a) * d, -.08, Math.sin(a) * d)], v => .05 * (1 - v * .7), r()); } return s;
  },
  // rides on the water: one great pad, a small one, and a shut bud between them
  waterpad(seed) { const s = new Shape(), r = rng(seed); pad(s, V(0, .01, 0), .92, { cut: 1, k: r(), nu: 30, nv: 6, rim: .13, sway: 0, wave: .012 }); pad(s, V(1.02, .0, .55), .36, { cut: 4, k: r(), nu: 18, rim: .10, sway: 0 }); const o = new Shape(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, c = Math.cos(a), q = Math.sin(a); o.grid(3, 5, (u, v) => { const w = .11 * Math.sin(Math.PI * (Math.pow(clamp(v), .8) * .96 + .02)) * (u - .5) * 2, R = .05 + .19 * v, y = .30 * v * (1 - .2 * v); return { p: V(c * R - q * w, y, q * R + c * w), a: [0, 0, 0, v], b: [0, 1, 0, 2], c: [0, 1, .3 + i * .07] }; }); } bead(o, V(0, .10, 0), .05, .5); s.add(o, at(.60, .02, .86, 0, 0, 1.1)); return s; },
  // a geyser's mouth: rims of travertine round a lit throat
  geyser(seed) { const s = new Shape(), r = rng(seed), k = r() * 9, wob = (a, y) => 1 + .10 * Math.sin(a * 3 + k) + .06 * Math.sin(a * 7 + y * 9 - k) + .03 * Math.sin(a * 13); turn(s, [[1.35, -.22], [1.18, .02], [1.14, .07], [1.00, .065], [.93, .15], [.90, .20], [.78, .19], [.70, .31], [.665, .37], [.56, .385], [.50, .35]], 26, { wob, zone: 6, k: .3 }); turn(s, [[.50, .35], [.42, .22], [.34, .0], [.001, -.16]], 26, { wob, zone: 4, a0: .55, a1: 1, k: .3, shade: 2 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + r(), h = r.range(.18, .34); s.add(rose(r, h, h * .42, r(), 1, .5), at(Math.cos(a) * 1.08, .02, Math.sin(a) * 1.08, Math.sin(a) * .35, -Math.cos(a) * .35)); } return s; },
  // a school of small lamp fish. Each circles in the shader: aA = (how wide, where on the ring, how high, size), aB.x = how fast; zone 7
  shoal(seed) {
    const s = new Shape(), r = rng(seed); for (let i = 0; i < 26; i++) { const o = new Shape(), k = r(), a = [r.range(.35, 1), r() * TAU, r.range(-.28, .28), r.range(.7, 1.35)], sp = r.range(.32, .55), L = .075, P = [[0, 0, 1], [.24, .02, .55], [.30, .02, .15], [.16, .0, -.45], [.03, 0, -.75]];
      for (let j = 0; j < 4; j++) for (let q = 0; q < 4; q++) { const c = (j2, q2) => { const [w, , z] = P[j2], t = q2 / 4 * TAU; return V(Math.cos(t) * w * .55 * L, Math.sin(t) * w * L, z * L); }, A = c(j, q), B = c(j, q + 1), C = c(j + 1, q + 1), D = c(j + 1, q), n = p => V(p.x / .3, p.y, 0).normalize(); for (const v of [A, B, C, A, C, D]) o.v(v, n(v), 0, (v.z / L + .75) / 1.75, a, [sp, 1, 0, 7], [0, 1, k]); }
      for (const v of [V(0, 0, -.6 * L), V(0, .42 * L, -1.35 * L), V(0, -.42 * L, -1.35 * L)]) o.v(v, V(1, 0, 0), 0, 0, a, [sp, 1, 0, 7], [0, 1, k]); s.add(o, new THREE.Matrix4()); } return s;
  }
};

// The Lay Figure: a painter's jointed figure of pale wood, 34 metres tall, and the poses it can be told to stand in. One shape, two of them are drawn: the great one and the small one on the table.
// It is made at rest: standing on y 0, looking along +z, its left on +x, every piece about its own joint. A Doll knows where the joints are now. Between two poses it stands dead still, as a doll does.
import { THREE, V3, clamp, lerp, smooth } from './warden-kit.js';
import { Turner, wood, WOOD, BRASS, KNOB } from './warden-layfigure-wood.js';
export const B = { hips: 0, chest: 1, head: 2, arm: [3, 9], fore: [4, 10], hand: [5, 11], fin: [6, 12], tip: [7, 13], thumb: [8, 14], thigh: [15, 18], shin: [16, 19], foot: [17, 20] };
// Joints of the figure at rest
export const TALL = 34, HIP = 17.4, WAIST = 3.0, NECK = 7.6, SH = [4.15, 5.7], HX = 1.95, HY = -.55, THIGH = 7.75, SHIN = 7.75, SOLE = 1.35, ARM = 6.0, FORE = 5.4, PALM = 2.25;
// Parts that can shine: 1 2 elbows (left, right), 3 4 knees, 5 the peg in the chest, 6 7 wrists
export const PIN = { elL: 1, elR: 2, knL: 3, knR: 4, peg: 5, wrL: 6, wrR: 7 };
const rot = (x, y, z) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(x, y, z)), at = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(s, s, s));
// a finger's segment, hanging down from its knuckle
const seg = (t, len, r0, r1, s, o = {}) => t.loft([[-.02 * s, r0 * .55 * s], [-.12 * s, r0 * .95 * s, r0 * .95 * s, 0, 0, 2, .25], [-.20 * s, r0 * s], [-len * .55 * s, lerp(r0, r1, .5) * 1.03 * s], [-(len - .10) * s, r1 * s], ...(o.tip ? [[-(len + .02) * s, r1 * .80 * s], [-(len + .12) * s, 0]] : [[-(len - .10) * s, r1 * s], [-(len - .03) * s, r1 * .5 * s]])], { seg: o.seg || 9, sub: o.sub || 1 });
const LEN = [[.72, .55], [.86, .62], [.78, .58], [.56, .45]], FX = [.80, .27, -.26, -.78];
// A hand hanging from its wrist, thumb on +x (s -1: on -x), palm to +z. f(finger, joint) gives the bone; where one bone serves four fingers their middle joints lie on one line
function hand(t, s, side, palm, f, q = 1, pin = 0) {
  const S = q > 1 ? 14 : 9; t.on(palm).loft([[-.10, .30], [-.28, .42, .36, 0, 0, 2, .2], [-.45, .62, .40, 0, 0, 2.4], [-1.1, .93, .43, .02 * side, 0, 3], [-1.9, 1.05, .40, 0, 0, 3.2], [-2.22, 1.0, .30, 0, 0, 3.2], [-2.36, .82, .16, 0, 0, 3], [-2.40, 0, 0]].map(r => r.map((v, i) => i < 5 ? v * s : v)), { seg: q > 1 ? 28 : 16, sub: q > 1 ? 4 : 2 });
  for (let i = 0; i < 4; i++) { const x = FX[i] * s * side, shift = f.own ? V3(x, -PALM * s, 0) : V3(0, 0, 0), put = (b, y, fn) => { t.on(b); const n0 = t.p.length; fn(); if (!f.own) for (let j = n0; j < t.p.length; j += 3) t.p[j] += x; }; void shift;
    put(f(i, 0), 0, () => { t.kind = KNOB; t.ball(.255 * s, 0, 0, 0, { seg: S, rows: q > 1 ? 9 : 6 }); t.kind = WOOD; seg(t, 1, .245, .215, s, { seg: S, sub: q > 1 ? 3 : 1 }); });
    put(f(i, 1), 0, () => { t.kind = KNOB; t.ball(.215 * s, 0, 0, 0, { seg: S, rows: q > 1 ? 8 : 5 }); t.kind = WOOD; seg(t, LEN[i][0], .215, .190, s, { seg: S, sub: q > 1 ? 3 : 1, tip: q === 1 && false }); if (!f.last) { const m0 = t.p.length; t.kind = KNOB; t.ball(.19 * s, 0, 0, 0, { seg: S, rows: 5 }); t.kind = WOOD; seg(t, LEN[i][1], .19, .165, s, { seg: S, tip: true }); for (let j = m0; j < t.p.length; j += 3) t.p[j + 1] -= LEN[i][0] * s; } });
    if (f.last) put(f(i, 2), 0, () => { t.kind = KNOB; t.ball(.19 * s, 0, 0, 0, { seg: S, rows: 8 }); t.kind = WOOD; seg(t, LEN[i][1], .19, .165, s, { seg: S, sub: 3, tip: true }); }); }
  t.on(f(4, 0)); t.kind = KNOB; t.ball(.30 * s, 0, 0, 0, { seg: S, rows: q > 1 ? 9 : 6 }); t.kind = WOOD; seg(t, .95, .30, .25, s, { seg: S, sub: q > 1 ? 3 : 1 }); if (f.last) t.on(f(4, 1)); const m1 = t.p.length; t.kind = KNOB; t.ball(.24 * s, 0, 0, 0, { seg: S, rows: 6 }); t.kind = WOOD; seg(t, .80, .24, .20, s, { seg: S, tip: true, sub: q > 1 ? 3 : 1 }); if (!f.last) for (let j = m1; j < t.p.length; j += 3) t.p[j + 1] -= .95 * s;
}
export const HAND = .84; // the figure's own hands, against the pattern above
const pinned = (t, bone, r, w, id) => { t.on(bone, BRASS, id); t.loft([[-w, 0], [-w, r * .62], [-w + .10, r], [-w + .22, r], [-w + .22, r], [-w + .30, r * .7], [w - .30, r * .7], [w - .22, r], [w - .22, r], [w - .10, r], [w, r * .62], [w, 0]], { seg: 16, sub: 1, m: rot(0, 0, Math.PI / 2) }); t.on(bone); };
export function figure() {
  const t = new Turner(41), G = .9;
  // ---- hips and trunk ----
  t.on(B.hips).loft([[-1.75, 0], [-1.62, .9, .9], [-1.2, 1.9, 1.62, 0, 0, 2.3], [-.4, 2.72, 1.98, 0, 0, 2.5], [.45, 2.62, 1.95, 0, 0, 2.5], [1.15, 2.15, 1.65, 0, 0, 2.3], [1.30, 2.04, 1.56, 0, 0, 2.2, G], [1.42, 2.02, 1.54, 0, 0, 2.2], [1.80, 1.55, 1.3], [1.92, 1.1, 1.0], [1.92, 1.1, 1.0], [1.96, 0]], { seg: 28, sub: 3 });
  t.on(B.chest, KNOB).ball(1.52, 0, 0, 0, { seg: 22, rows: 14 });
  t.on(B.chest).loft([[.95, 0], [.95, 1.25, 1.1], [1.15, 1.72, 1.4], [1.62, 2.15, 1.66, 0, 0, 2.2], [1.74, 2.12, 1.64, 0, 0, 2.2, G], [1.88, 2.26, 1.72, 0, 0, 2.2], [3.1, 2.90, 2.14, 0, .10, 2.3], [4.5, 3.18, 2.34, 0, .16, 2.4], [5.6, 2.98, 2.12, 0, .10, 2.4], [6.3, 2.42, 1.70, 0, 0, 2.3], [6.44, 2.26, 1.60, 0, 0, 2.2, G], [6.56, 2.20, 1.55, 0, 0, 2.2], [6.95, 1.35, 1.12], [7.05, 1.0, .9], [7.05, 1.0, .9], [7.08, 0]], { seg: 34, sub: 4 });
  // the peg in its chest, that nobody was meant to pull
  t.on(B.chest, BRASS, PIN.peg).loft([[-.30, .62], [.12, .62], [.12, .62], [.12, .80], [.30, .84], [.42, .72], [.42, .72], [.42, .30], [.36, .22], [.36, 0]], { seg: 22, sub: 1, m: at(0, 4.35, 2.42, Math.PI / 2) });
  for (const s of [-1, 1]) { t.on(B.chest, BRASS).rod([s * 2.7, SH[1], 0], [s * 3.4, SH[1], 0], .42, .42, 12, 0); t.on(B.chest, KNOB).ball(1.12, s * SH[0], SH[1], 0, { seg: 18, rows: 12 }); }
  // ---- neck and head: an egg, and a pencilled cross where a face would go ----
  t.on(B.head, KNOB).ball(.95, 0, 0, 0, { seg: 18, rows: 11 }); t.on(B.head).loft([[.55, .62], [1.1, .60], [1.1, .60], [1.1, .82, .86, 0, .1], [1.30, 1.05, 1.2, 0, .18], [1.9, 1.36, 1.62, 0, .28], [2.9, 1.66, 1.98, 0, .22], [3.9, 1.80, 2.14, 0, .04], [4.9, 1.60, 1.90, 0, -.10], [5.6, 1.08, 1.30, 0, -.14], [5.92, .55, .66, 0, -.14], [6.0, 0, 0, 0, -.14]], { seg: 28, sub: 4 });
  // ---- limbs ----
  for (let e = 0; e < 2; e++) {
    const s = e ? -1 : 1; t.on(B.arm[e]).loft([[-.72, .42], [-.80, .66], [-1.02, .90], [-1.20, .91], [-1.30, .80, .80, 0, 0, 2, G], [-1.42, .92], [-2.7, 1.12], [-4.2, .92], [-4.72, .76], [-4.82, .68, .68, 0, 0, 2, G], [-4.92, .78], [-5.18, .80], [-5.42, .58], [-5.5, .36]], { seg: 16, sub: 2 });
    t.on(B.fore[e], KNOB).ball(.80, 0, 0, 0, { seg: 16, rows: 10 }); pinned(t, B.fore[e], .40, 1.06, PIN.elL + e); t.on(B.fore[e]).loft([[-.56, .36], [-.66, .56], [-.86, .76], [-1.02, .77], [-1.12, .67, .67, 0, 0, 2, G], [-1.24, .78], [-2.1, .90], [-3.5, .72], [-4.35, .56], [-4.44, .49, .49, 0, 0, 2, G], [-4.54, .57], [-4.78, .58], [-4.98, .36]], { seg: 16, sub: 2 });
    t.on(B.hand[e], KNOB).ball(.50, 0, 0, 0, { seg: 14, rows: 9 }); pinned(t, B.hand[e], .27, .66, PIN.wrL + e); hand(t, HAND, s, B.hand[e], (i, j) => i === 4 ? B.thumb[e] : j ? B.tip[e] : B.fin[e]);
    t.on(B.hips, KNOB).ball(1.24, s * HX, HY, 0, { seg: 18, rows: 10 }); t.on(B.thigh[e]).loft([[-.72, .55], [-.84, .92], [-1.12, 1.24], [-1.34, 1.26], [-1.46, 1.12, 1.12, 0, 0, 2, G], [-1.60, 1.30], [-2.9, 1.64, 1.7, 0, .06], [-4.6, 1.38, 1.46, 0, .06], [-5.9, 1.06], [-6.05, .96, .96, 0, 0, 2, G], [-6.18, 1.08], [-6.55, 1.10], [-6.86, .82], [-6.98, .5]], { seg: 18, sub: 2 });
    t.on(B.shin[e], KNOB).ball(1.03, 0, 0, 0, { seg: 18, rows: 11 }); pinned(t, B.shin[e], .50, 1.32, PIN.knL + e); t.on(B.shin[e]).loft([[-.72, .5], [-.84, .76], [-1.10, 1.00], [-1.32, 1.01], [-1.44, .88, .88, 0, 0, 2, G], [-1.58, 1.02], [-2.7, 1.26, 1.32, 0, -.14], [-4.4, 1.02, 1.06, 0, -.08], [-6.1, .70], [-6.24, .62, .62, 0, 0, 2, G], [-6.38, .74], [-6.78, .76], [-7.06, .5]], { seg: 18, sub: 2 });
    t.on(B.foot[e], KNOB).ball(.72, 0, 0, 0, { seg: 14, rows: 9 }); const F = (z, w, h, n = 2.6) => [z, w, h, 0, SOLE - h, n]; t.on(B.foot[e]).loft([[-1.42, 0, 0, 0, SOLE - .42], F(-1.38, .42, .30), F(-1.05, .80, .54), F(-.2, .92, .66), F(.9, 1.02, .60), F(2.1, 1.12, .44, 3), F(3.0, 1.02, .32, 3), F(3.45, .72, .24), [3.62, 0, 0, 0, SOLE - .2]], { seg: 18, sub: 3, m: rot(Math.PI / 2, 0, 0) });
  } return t.build(26);
}
// The hand of somebody larger: every joint has a bone of its own. 0 palm, 1..12 fingers (index first), 13 14 thumb, 15 the arm it hangs from
export function greatHand() { const t = new Turner(77), f = (i, j) => i === 4 ? 13 + j : 1 + i * 3 + j; f.own = f.last = true; t.on(0, KNOB).ball(.60, 0, 0, 0, { seg: 24, rows: 14 }); t.on(0, BRASS).loft([[-.78, 0], [-.78, .2], [-.70, .32], [.70, .32], [.78, .2], [.78, 0]], { seg: 16, sub: 1, m: rot(0, 0, Math.PI / 2) }); hand(t, 1, 1, 0, f, 2); t.on(15).loft([[.36, .40], [.52, .62], [.80, .72], [.96, .73], [1.06, .62, .62, 0, 0, 2, .9], [1.18, .74], [2.6, .95], [5.0, 1.15], [9.5, 1.25]], { seg: 26, sub: 4 }); return t.build(9, [0, 0, 0]); }
export { wood };
// ---- poses ---- numbers for every joint; what a pose leaves out is as in `stand`. a/b: arm left/right [lift from the side of the body, out from ahead, roll, elbow, wrist, fingers]; f/h: foot left/right [x, y, z, tip]; hips [down, side, ahead, bow, turn, tilt]; chest, head [bow, turn, tilt]
const R = Math.PI / 180, P0 = { hips: [0, 0, 0, 0, 0, 0], chest: [0, 0, 0], head: [0, 0, 0], a: [9, 70, -70, 12, 4, 14], b: [9, 70, -70, 12, 4, 14], f: [2.15, 0, .2, 0], h: [-2.15, 0, -.2, 0] };
const mirror = p => ({ ...p, a: p.b, b: p.a, f: p.h && [-p.h[0], ...p.h.slice(1)], h: p.f && [-p.f[0], ...p.f.slice(1)], hips: p.hips && [p.hips[0], -p.hips[1], p.hips[2], p.hips[3], -p.hips[4], -p.hips[5]], chest: p.chest && [p.chest[0], -p.chest[1], -p.chest[2]], head: p.head && [p.head[0], -p.head[1], -p.head[2]] });
const L0 = {
  stand: {}, sleep: { hips: [.35, 0, 0, 4, 0, 0], chest: [22, 0, 3], head: [38, 0, 6], a: [4, 50, -50, 6, 2, 18], b: [6, 50, -50, 8, 2, 18] },
  wait: { hips: [.15, .5, 0, 0, 6, -3], chest: [2, -8, 4], head: [4, 14, 9], a: [14, 62, -62, 20, 4, 20], b: [12, 78, -78, 10, 4, 10], h: [-2.5, 0, .8, 0] },
  look: { hips: [.1, -.4, 0, 0, -5, 2], chest: [4, 10, -3], head: [10, -12, -10], a: [10, 78, -78, 10, 0, 12], b: [30, 20, -20, 96, 10, 34], f: [2.4, 0, .9, 0] },
  // a: the arm that does it is always the right one (b); mirrored for the left
  draw: { hips: [.7, 0, -.4, 2, -24, 0], chest: [4, -46, -4], head: [2, 38, 0], a: [48, 20, -20, 62, 8, 30], b: [92, 96, -96, 14, -8, 4], f: [2.5, 0, 1.8, 0], h: [-2.6, 0, -1.6, 0] },
  swept: { hips: [.9, 0, .5, 6, 22, 0], chest: [12, 58, 5], head: [4, -34, 0], a: [34, 86, -86, 24, 0, 20], b: [92, 6, 0, 6, 6, 4], f: [2.5, 0, 1.8, 0], h: [-2.6, 0, -1.6, 0] },
  take: { hips: [.8, -.2, 0, 8, -14, 0], chest: [16, -28, -7], head: [16, 12, -4], a: [22, 70, -70, 26, 6, 22], b: [36, 88, -88, 26, 12, 62], f: [2.4, 0, .8, 0] },
  aim: { hips: [.4, 0, -.3, -4, -20, 0], chest: [-8, -26, -4], head: [-2, 24, 4], a: [86, 8, 0, 8, 0, 6], b: [150, 30, 0, 62, 10, 72], f: [2.4, 0, 1.8, 0], h: [-2.6, 0, -1.6, 0] },
  threw: { hips: [.9, 0, .8, 10, 16, 0], chest: [20, 24, 4], head: [-8, -10, 0], a: [30, 100, -90, 20, 0, 18], b: [76, -8, 0, 8, 26, 6], f: [2.4, 0, 1.8, 0], h: [-2.6, 0, -1.6, 14] },
  lift: { hips: [-.1, .9, 0, -4, 0, -7], chest: [-4, 0, 10], head: [16, 0, -4], a: [66, 96, -80, 12, 0, 8], b: [58, 104, -80, 14, 0, 8], h: [-2.4, 6.2, 2.4, 0] },
  stamp: { hips: [1.5, -.5, .4, 6, 0, 3], chest: [14, 0, -4], head: [12, 0, 0], a: [34, 100, -90, 30, 0, 24], b: [30, 104, -90, 34, 0, 24], h: [-2.6, 0, 2.2, 0] },
  bend: { hips: [2.2, 0, -.6, 34, 0, 0], chest: [46, 0, 0], head: [30, 0, 0], a: [78, 26, 40, 76, 8, 30], b: [78, 26, 40, 76, 8, 30], f: [2.5, 0, .8, 0], h: [-2.5, 0, .8, 0] },
  cover: { hips: [.6, 0, -1.0, 38, 6, 0], chest: [34, 16, 0], head: [-26, -8, 0], a: [40, 84, -84, 30, 0, 14], b: [104, 2, 0, 26, 40, 26], f: [2.6, 0, 1.6, 0], h: [-2.6, 0, -1.4, 0] },
  // ---- put together wrong: it stands on its hands, and its feet are where hands should be ----
  odd: { hips: [0, 0, 0, 6, 0, 0], chest: [10, 0, 6], head: [2, 10, 16], a: [54, 84, -60, 34, 26, 0], b: [46, 92, -70, 48, 20, 0], f: [2.8, 0, 1.2, 0], h: [-2.8, 0, -.2, 0] },
  seek: { hips: [.3, 1.4, -.8, -10, 0, -9], chest: [14, -10, 12], head: [22, -8, 10], a: [72, 92, -70, 14, 24, 0], b: [60, 104, -70, 30, 20, 0], f: [2.4, 0, .4, 0], h: [-2.0, 8.2, 8.4, 0] },
  grab: { hips: [.9, 1.2, -.2, -4, 0, -6], chest: [22, -8, 8], head: [28, -6, 6], a: [88, 92, -70, 12, 24, 0], b: [80, 104, -70, 20, 20, 0], f: [2.4, 0, .4, 0], h: [-1.6, 7.2, 9.4, 0] },
  // ---- the third ----
  told: { hips: [0, 0, 0, 0, 0, 0], chest: [-6, 0, 0], head: [-30, 0, 0], a: [5, 70, -70, 6, 0, 6], b: [5, 70, -70, 6, 0, 6], f: [1.95, 0, 0, 0], h: [-1.95, 0, 0, 0] },
  crossB: { hips: [.3, 0, 0, 2, -8, 0], chest: [6, -12, 0], head: [-14, 10, 6], a: [12, 74, -74, 14, 0, 14], b: [52, 6, 62, 74, 4, 16] },
  open: { hips: [.5, 0, -.3, -6, 0, 0], chest: [-16, 0, 0], head: [-24, 0, 8], a: [92, 82, -60, 8, -14, 0], b: [92, 82, -60, 8, -14, 0], f: [2.7, 0, .4, 0], h: [-2.7, 0, -.4, 0] },
  point: { hips: [.3, 0, 0, 2, -4, 0], chest: [4, -6, 0], head: [12, 0, 0], a: [8, 70, -70, 10, 0, 10], b: [58, 14, 0, 10, -22, 50] },
  snap: { hips: [.2, 0, 0, 0, 0, 0], chest: [0, 0, 0], head: [-18, 0, -10], a: [9, 70, -70, 12, 4, 14], b: [92, 24, 0, 74, 10, 64] },
  slid: { hips: [0, 0, 0, -16, 0, 5], chest: [-14, 8, 6], head: [22, 0, 10], a: [118, 60, -40, 20, 0, 0], b: [104, 80, -50, 28, 0, 0], f: [2.7, 0, 1.4, -10], h: [-2.7, 0, .8, -10] },
  flat: { hips: [0, 0, 0, 0, 0, 0], chest: [-4, 0, 3], head: [-6, 0, 12], a: [82, 86, -86, 14, 0, 4], b: [66, 88, -88, 24, 0, 8], f: [2.9, 0, .6, 34], h: [-2.6, 0, -.2, 34] },
  sit: { hips: [14.6, 0, -2.2, -4, 0, 0], chest: [10, 0, 0], head: [16, 0, 0], a: [28, 40, -10, 24, 4, 14], b: [28, 40, -10, 24, 4, 14], f: [2.4, 0, 6.6, 0], h: [-2.4, 0, 6.6, 0] },
  rest: { hips: [14.6, 0, -2.2, 6, 0, 0], chest: [40, 0, 0], head: [44, 14, 8], a: [78, -14, 62, 82, 6, 20], b: [74, -14, 62, 86, 6, 20], f: [2.4, 0, 6.4, 0], h: [-2.4, 0, 6.4, 0] }
};
export const NP = 38, POSE = {}; { const pack = p => { const o = new Float32Array(NP), q = { ...P0, ...p }; let i = 0; for (const [j, v] of q.hips.entries()) o[i++] = j < 3 ? v : v * R; for (const v of q.chest) o[i++] = v * R; for (const v of q.head) o[i++] = v * R; for (const s of [q.a, q.b]) for (const [j, v] of s.entries()) o[i++] = j === 5 ? v / 100 : v * R; for (const s of [q.f, q.h]) for (const [j, v] of s.entries()) o[i++] = j < 3 ? v : v * R; return o; }; for (const k in L0) { POSE[k] = pack(L0[k]); POSE[k + '-'] = pack(mirror({ ...P0, ...L0[k] })); } }
const M = new THREE.Matrix4(), M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), MI = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q1 = new THREE.Quaternion(), E = new THREE.Euler(), A = V3(), C = V3(), D = V3(), F = V3(), G = V3(), H = V3(), ONE = V3(1, 1, 1), DOWN = V3(0, -1, 0), YP = V3(0, 1, 0);
// Off quickly, and then the wood meets its stop and knocks back a very little
const stop = t => t >= 1 ? 1 : t < .74 ? (u => u * u * (2.1 - 1.1 * u))(t / .74) : 1 - .035 * Math.sin((t - .74) / .26 * Math.PI);
const eul = (x, y, z, o = 'YXZ') => (E.set(x, y, z, o), Q.setFromEuler(E));
export class Doll {
  constructor(gfx, geo, o) { this.mat = wood(gfx, o); this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.frustumCulled = false; this.mesh.userData.keep = true; this.bone = this.mat.uniforms.uBone.value; this.pin = this.mat.uniforms.uPin.value; this.s = o.size; this.mesh.scale.setScalar(o.size); this.pos = this.mesh.position; this.yaw = 0; this.cur = POSE.sleep.slice(); this.a = POSE.sleep.slice(); this.b = POSE.sleep; this.t = 1; this.d = 1; this.lean = new THREE.Quaternion(); this.leanTo = 0; this.feet = [V3(), V3()]; this.plant = null; this.lost = [0, 0, 0, 0]; this.free = [0, 1, 2, 3].map(() => ({ on: false, t: 0, e0: V3(), e1: V3(), q0: new THREE.Quaternion(), q1: new THREE.Quaternion(), back: 0, m: new THREE.Matrix4(), T: 1 })); this.wrong = false; this.down = 0; this.w = new THREE.Matrix4(); this.name = 'sleep'; this.at = [V3(), V3(), V3(), V3(), V3(), V3(), V3(), V3()]; this.onStop = null; this.sole = [0, 0]; }
  reset(pose = 'sleep') { this.cur.set(POSE[pose]); this.a.set(POSE[pose]); this.b = POSE[pose]; this.t = this.d = 1; this.name = pose; this.lost.fill(0); this.wrong = false; this.down = 0; this.tip = 0; this.tipTo = 0; for (const f of this.free) { f.on = false; f.back = 0; } for (const p of this.pin) p.set(0, 0, 0, 0); this.plant = null; }
  // stand like this, in d seconds
  to(name, d = .35) { if (this.name === name && this.t >= this.d) return; this.name = name; this.a.set(this.cur); this.b = POSE[name]; this.t = 0; this.d = Math.max(.05, d); }
  get still() { return this.t >= this.d; }
  // which arm it still has for a blow: 0 left, 1 right, -1 none
  arm(pref = 1) { return !this.lost[pref] ? pref : !this.lost[1 - pref] ? 1 - pref : -1; }
  off(k) { const f = this.free[k]; return f.on && !f.back; }
  world(x, y, z, o) { return o.set(x, y, z).applyMatrix4(this.mesh.matrix); }
  bend(dt) { if (this.t < this.d) { this.t += dt; const k = stop(this.t / this.d), a = this.a, b = this.b, c = this.cur; for (let i = 0; i < NP; i++) c[i] = a[i] + (b[i] - a[i]) * k; if (this.t >= this.d) { c.set(b); this.onStop?.(this); } } const w = clamp(this.down, 0, 1); void w; this.pose(dt); }
  set(i, parent, x, y, z, q) { const m = this.bone[i].compose(A.set(x, y, z), q, ONE); if (parent !== null) m.premultiply(this.bone[parent]); return m; }
  pose(dt) {
    const c = this.cur, B0 = this.bone, m = this.mesh, lk = this.lost; m.quaternion.setFromAxisAngle(YP, this.yaw); if (this.tip) m.quaternion.multiply(Q1.setFromAxisAngle(A.set(1, 0, 0), -this.tip)); m.updateMatrix(); m.matrixWorld.copy(m.matrix); MI.copy(m.matrix).invert();
    // how high the hips stand: whoever has lost a shin kneels, and on hands one stands lower
    const knees = !this.wrong && (lk[2] || lk[3]), low = this.wrong ? 3.75 : knees ? 7.3 : 0; this.down += (low - this.down) * (dt >= 1 ? 1 : 1 - Math.exp(-7 * dt)); const hy = HIP - this.down - c[0] * (this.wrong ? .6 : knees ? .35 : 1);
    this.set(B.hips, null, c[1], hy, c[2], eul(c[3], c[4], c[5])); this.set(B.chest, B.hips, 0, WAIST, 0, eul(c[6], c[7], c[8])); this.set(B.head, B.chest, 0, NECK, 0, eul(c[9], c[10], c[11]));
    const li = this.wrong ? SHIN : FORE, l2 = this.wrong ? FORE : SHIN;
    for (let e = 0; e < 2; e++) {
      const s = e ? -1 : 1, i = 12 + e * 6, fe = B.fore[e], sh = B.shin[e]; E.set(-c[i], c[i + 1] * s, 0, 'YXZ'); Q.setFromEuler(E).multiply(Q1.setFromAxisAngle(YP, c[i + 2] * s)); this.set(B.arm[e], B.chest, SH[0] * s, SH[1], 0, Q);
      const lowA = this.wrong ? sh : fe; if (!this.off(this.wrong ? 2 + e : e)) this.set(lowA, B.arm[e], 0, -ARM, 0, eul(-c[i + 3], 0, 0)); if (this.wrong) { if (!this.off(2 + e)) this.set(B.foot[e], sh, 0, -SHIN, 0, eul(c[i + 4], 0, 0)); } else if (!this.off(e)) this.fist(e, c[i + 4], c[i + 5], s);
      // legs: the foot is where it was put down
      const j = 24 + e * 4; let ax = c[j] , ay = c[j + 1], az = c[j + 2]; if (this.plant) { F.copy(this.plant[e]).applyMatrix4(MI); ax = F.x + (c[j] - 2.15 * s); az = F.z + c[j + 2]; ay = Math.max(0, F.y) + c[j + 1]; } const an = this.wrong ? .34 : SOLE; this.sole[e] = ay; H.set(HX * s, HY, 0).applyMatrix4(B0[B.hips]);
      const gone = lk[2 + e] && !this.wrong; if (gone) { F.set(H.x + .15 * s, 1.0, H.z + .9); const d = D.subVectors(F, H).normalize(); Q.setFromUnitVectors(DOWN, d); this.set(B.thigh[e], null, H.x, H.y, H.z, Q); }
      else { F.set(ax, ay + an, az); D.subVectors(F, H); const L = clamp(D.length(), 2.2, THIGH + l2 - .03); D.normalize(); const x = clamp((THIGH * THIGH + L * L - l2 * l2) / (2 * THIGH * L), -1, 1), h = THIGH * Math.sqrt(1 - x * x); G.set(.22 * s, .05, 1).addScaledVector(D, -G.dot(D)).normalize(); C.copy(H).addScaledVector(D, THIGH * x).addScaledVector(G, h); // the knee
        Q.setFromUnitVectors(DOWN, A.subVectors(C, H).normalize()); this.set(B.thigh[e], null, H.x, H.y, H.z, Q); F.copy(H).addScaledVector(D, L); D.subVectors(F, C).normalize(); G.set(1, 0, 0).addScaledVector(D, -G.dot(D)).normalize(); H.crossVectors(G, A.copy(D).negate()).normalize(); M.makeBasis(G, A, H); Q.setFromRotationMatrix(M); const low = this.wrong ? fe : sh; if (!this.off(this.wrong ? e : 2 + e)) { this.set(low, null, C.x, C.y, C.z, Q); if (this.wrong) { const up = clamp(ay / 4); this.palm(e, F, s, up, c[(e ? 22 : 16)]); } else this.set(B.foot[e], null, F.x, F.y, F.z, eul(c[j + 3], .14 * s, 0)); } }
    }
    // what has come off lies where it fell
    for (let k = 0; k < 4; k++) { const f = this.free[k]; if (!f.on) continue; this.lying(k, f, dt); }
    const p = this.at; for (let e = 0; e < 2; e++) { p[PIN.elL + e].setFromMatrixPosition(B0[B.fore[e]]); p[PIN.knL + e].setFromMatrixPosition(B0[B.shin[e]]); p[PIN.wrL + e].setFromMatrixPosition(B0[B.hand[e]]); } p[PIN.peg].set(0, 4.35, 2.9).applyMatrix4(B0[B.chest]); p[0].set(0, 3, 0).applyMatrix4(B0[B.head]); for (const v of p) v.applyMatrix4(m.matrix);
  }
  // fingers of hand e, whose own matrix is set from the wrist
  fist(e, wrist, curl, s) { this.set(B.hand[e], B.fore[e], 0, -FORE, 0, eul(-wrist, 0, 0)); this.curl(e, curl, s); }
  curl(e, k, s) { const h = B.hand[e]; this.set(B.fin[e], h, 0, -PALM * HAND, 0, eul(-k * 1.75, 0, 0)); this.set(B.tip[e], B.fin[e], 0, -HAND, 0, eul(-k * 1.9, 0, 0)); this.set(B.thumb[e], h, .86 * s * HAND, -.72 * HAND, .16 * HAND, eul(-.30 - k * .55, 0, s * (.72 - .55 * k), 'XYZ')); }
  // standing on a hand, or (up 1) reaching with it
  palm(e, w, s, up, wrist) { const fe = B.fore[e]; M.copy(this.bone[fe]).setPosition(0, 0, 0); Q1.setFromRotationMatrix(M); eul(-Math.PI / 2, .25 * s, 0); Q.slerp(Q1.multiply(eul2(-.35, 0, 0)), up); this.set(B.hand[e], null, w.x, w.y, w.z, Q); this.curl(e, this.grip ?? .06, s); void wrist; }
  // ---- limbs that come off ---- k: 0 1 forearm with its hand, 2 3 shin with its foot
  drop(k, end, dir, T, floor) { const f = this.free[k], j = this.root(k), L = this.size(k); this.lost[k] = 1; M.multiplyMatrices(this.mesh.matrix, this.bone[j]); M.decompose(A, f.q0, C); f.e0.set(0, -L, 0).applyMatrix4(M); f.e1.copy(end).setY(floor); f.dir = f.dir || V3(); f.dir.copy(dir).setY(0).normalize(); D.copy(f.dir).negate(); f.q1.setFromUnitVectors(DOWN, D.negate()).premultiply(Q1.setFromAxisAngle(f.dir, k * 1.3)); f.on = true; f.t = 0; f.T = T; f.back = 0; f.floor = floor; f.hit = false; f.r = (k < 2 ? .9 : 1.25) * this.s; }
  root(k) { return k < 2 ? B.fore[k] : B.shin[k - 2]; } size(k) { return k < 2 ? FORE + 2.6 : SHIN + 1.35; }
  // It stands on its end for a moment, then goes over like a tree
  lying(k, f, dt) {
    const L = this.size(k) * this.s, j = this.root(k); if (f.back) { f.back = Math.min(1, f.back + dt / f.T); if (f.back >= 1) { f.on = false; f.back = 0; this.onPeg?.(this, k); return; } const v = smooth(0, 1, f.back), b = this.bone[j]; b.decompose(A, Q, C); M1.multiplyMatrices(MI, f.m).decompose(H, Q1, C); H.lerp(A, v); H.y += Math.sin(v * Math.PI) * 9 + .7 * this.s * smooth(0, .06, v) * (1 - v); Q1.slerp(Q, v); b.compose(H, Q1, ONE); if (k < 2) this.fist(k, this.wrong ? lerp(.1, clamp(Math.atan2(b.elements[5], b.elements[9]), 0, 1.75), smooth(0, .25, v)) /* held level all the way, as it will stand on it */ : .1, .2, k ? -1 : 1); else this.set(B.foot[k - 2], j, 0, -SHIN, 0, eul(.35 * (1 - v), 0, 0)); return; } f.t = Math.min(f.T, f.t + dt); const u = f.t / f.T, a = smooth(0, .30, u), v = clamp((u - .24) / .62), g = v * v * v, b = u > .86 ? .06 * Math.sin((u - .86) / .14 * Math.PI) : 0; H.lerpVectors(f.e0, f.e1, a); H.y = lerp(f.e0.y, f.floor + (k < 2 ? .4 : .2) * this.s, a * a) + g * f.r * .55; Q.copy(f.q0).slerp(f.q1, Math.max(0, g - b)); A.set(0, L, 0).applyQuaternion(Q).add(H); M.compose(A, Q, C.setScalar(this.s)); f.m.copy(M);
    M1.multiplyMatrices(MI, M); this.bone[j].copy(M1); if (k < 2) { const s = k ? -1 : 1; this.fist(k, .1, .25, s); } else this.set(B.foot[k - 2], j, 0, -SHIN, 0, eul(.35, 0, 0)); if (!f.hit && u > .84) { f.hit = true; this.onLand?.(this, k, H, A); }
  }
  // ---- and are pegged on again ---- wrong: arms at the knees, legs at the elbows. T seconds; the pieces fly to their places
  rejoin(wrong, T = 1.1) { this.wrong = wrong; for (let k = 0; k < 4; k++) { const f = this.free[k]; if (this.lost[k] && f.on) { f.back = .001; f.T = T * (1 + k * .22); } else if (!this.lost[k]) f.on = false; this.lost[k] = 0; } }
}
const E2 = new THREE.Euler(), Q2 = new THREE.Quaternion(), eul2 = (x, y, z) => Q2.setFromEuler(E2.set(x, y, z));

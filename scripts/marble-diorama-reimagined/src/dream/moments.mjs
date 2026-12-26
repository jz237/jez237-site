// The Dream Machine's vocabulary: every MOMENT is one hand-designed idea with one readable rule.
// Each is a function (p: Plan, r: rng, D: difficulty 1..5) that builds from local [0,0,0] and returns its exit pose.
import { willBe, every, headOf, inkClear, hopClear, lerp, smooth, snap, TAU, find } from './plan.mjs';

const pick = (r, a) => a[Math.floor(r() * a.length)], int = (r, a, b) => a + Math.floor(r() * (b - a + 1)), sgn = (r) => (r() < 0.5 ? -1 : 1);
const W = (D) => [8, 6, 6, 6, 4][D - 1], WIDE = (D) => [8, 8, 8, 6, 6][D - 1];
const bump01 = (x) => { const s = Math.sin(Math.PI * x); return s * s; };

// ------------------------------------------------------------------ calm
function domino(p, r, D) { // a serpentine queue of dominoes; the marble starts it and everything falls
  const L = 16 + 2 * int(r, 0, 2), w = 8; p.floor(0, L, -4, 4, 0, { mat: pick(r, ['floor', 'floor2']) }).sides(0, L, -4, 4, 0, 1); p.backdrop(1, L - 1, -4, 0);
  const waves = int(r, 1, 2), amp = 2.7, side = sgn(r), at = (t) => [1.8 + t * (L - 3.6), side * amp * Math.sin(t * TAU * waves * 0.75 + 0.7)]; let len = 0, last = at(0), acc = 0;
  for (let k = 0; k <= 400; k++) { const q = at(k / 400), d = Math.sqrt((q[0] - last[0]) ** 2 + (q[1] - last[1]) ** 2); acc += d; len += d; if (k === 0 || acc >= 0.86) { acc = 0; const n = at(Math.min(1, k / 400 + 0.004)), m = at(Math.max(0, k / 400 - 0.004)); p.domino(q[0], q[1], n[0] - m[0], n[1] - m[1]); } last = q; }
  p.go(1.5, 0).go(L / 2, 0, 0, { v: 8.5, turbo: true }).go(L - 1, 0, 0, { v: 7 }); p.crystal('easy', L / 2, 0); p.crystal('off', L - 1.6, -2.9); return p.exit(L, 0, 0, 0, w);
}
function washboard(p, r, D) { // rows of soft ridges to surf over
  const w = W(D), n = int(r, 3, 5), pitch = pick(r, [3, 4]), L = n * pitch, drop = pick(r, [0, 1, 1.5]), a = pick(r, [0.4, 0.5, 0.6]) * (D > 3 ? 1.15 : 1), skew = pick(r, [0, 0, 0.25]);
  p.hills(0, L, -w / 2, w / 2, (f, s) => -drop * smooth(f / L) + a * bump01(Math.min(1, Math.max(0, (f / L) * n - Math.floor(Math.min(n - 1e-9, (f / L) * n))))) * (1 - skew * (0.5 + s / w)), -drop, a, { mat: 'ramp', res: 0.34 });
  p.sides(0, L, -w / 2, w / 2, (f) => -drop * smooth(f / L) + 0.25 * a, 0.7).backdrop(0, L, -w / 2, -drop); p.go(L / 2, 0, -drop / 2, { v: 8 }).go(L - 0.8, 0, -drop, { v: 7 }); p.crystal('easy', (Math.floor(n / 2) + 0.5) * pitch, 0, a - drop / 2); return p.exit(L, 0, -drop, 0, w);
}
function garden(p, r, D) { // a breathing space with small creatures and topiary
  const L = 10 + 2 * int(r, 0, 1), side = sgn(r); p.floor(0, L, -5, 5, 0, { mat: 'floor2' }).sides(0, L, -5, 5, 0, 1).backdrop(0, L, -5, 0, pick(r, ['columns', 'towers', 'steps']));
  if (p.ctx.heart) { // for the sentimental: a heart of dominoes that falls as one
    const at = (t) => { const a = t * TAU, x = Math.sin(a) ** 3, y = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16; return [L / 2 - (x + y + 0.15) * 2.5, (y - x + 0.15) * 2.5]; }; let last = at(0.02), acc = 1;
    for (let k = 8; k <= 392; k++) { const q = at(k / 400); acc += Math.sqrt((q[0] - last[0]) ** 2 + (q[1] - last[1]) ** 2); last = q; if (acc < 0.72) continue; acc = 0; const n = at(k / 400 + 0.004), m = at(k / 400 - 0.004); p.domino(q[0], q[1], n[0] - m[0], n[1] - m[1], 0, [0.24, 1.15, 0.7]); }
    p.go(1.4, 0).go(L / 2, 0, 0, { v: 7.5 }).go(L - 1, 0, 0, { v: 6.5 }); p.crystal('easy', L / 2, 0); return p.exit(L, 0, 0, 0, 6);
  }
  for (const [f, s] of [[L / 2, 0], [L - 2, -3.2 * side], [2, 3.2 * side]]) { p.block(f - 0.6, f + 0.6, s - 0.6, s + 0.6, 0.5, -0.2, 'side'); p.block(f - 0.42, f + 0.42, s - 0.42, s + 0.42, f === L / 2 ? 1.9 : 1.35, 0.5, 'accent', 0.96); }
  for (let k = 0; k < 2 + (D < 4 ? 2 : 0); k++) p.actor({ kind: 'mini', pos: p.W(3 + k * 2, (k % 2 ? -1 : 1) * 3), area: p.area(1.2, L - 1.2, k % 2 ? -4.2 : 1.2, k % 2 ? -1.2 : 4.2), bonus: 1 });
  p.go(1.4, 0).go(L / 2, 2.4 * side, 0, { v: 6.5 }).go(L - 1, 0, 0, { v: 6.5 }); p.crystal('easy', L / 2, 2.4 * side); p.crystal('off', L - 1.3, -4 * side); return p.exit(L, 0, 0, 0, 6);
}
function stairs(p, r, D) { // tumble down the toy staircase
  const w = W(D), n = int(r, 6, 8), run = pick(r, [1.5, 2]), h = pick(r, [0.4, 0.5, 0.6]), L = n * run; for (let k = 0; k < n; k++) p.floor(k * run, (k + 1) * run, -w / 2, w / 2, -(k + 1) * h, { mat: k % 2 ? 'floor2' : 'floor', legs: false });
  if (r() < 0.7) for (let k = 0; k < n; k += 2) p.block(k * run, (k + 1) * run, -w / 2 - 1.2, -w / 2, -(k + 1) * h + 1.6, null, 'side').block(k * run, (k + 1) * run, -w / 2 - 1.2, -w / 2, -(k + 1) * h + 1.85, -(k + 1) * h + 1.6, 'accent');
  p.sides(0, L, -w / 2, w / 2, (f) => -h * (f / run) - 0.1, 0.8); if (D < 4) for (let k = 1; k < n; k += 3) p.prop({ shape: { type: 'ball', r: 0.34 }, at: [(k + 0.5) * run, (k % 2 ? 1 : -1) * (w / 2 - 1.1), -(k + 1) * h + 0.36], mat: 'accent', density: 0.12 });
  p.go(L / 2, 0, (-n * h) / 2, { v: 6 }).go(L - 0.6, 0, -n * h, { v: 6 }); p.crystal('easy', L / 2, 0, (-n * h) / 2 + 0.4); return p.exit(L, 0, -n * h, 0, w);
}
function bowl(p, r, D) { // a dished court: ride the rim or cut straight through
  const n = pick(r, [10, 12]), half = n / 2, dish = pick(r, [1.4, 1.8, 2.2]), side = sgn(r), rad = half - 0.6;
  p.hills(0, n, -half, half, (f, s) => { const q = ((f - half) ** 2 + s * s) / (rad * rad); return q >= 1 ? 0 : -dish * (1 - q) * (1 - q); }, -dish, 0, { mat: 'floor2', res: 0.4 }).sides(0, n, -half, half, 0, 1).backdrop(0, n, -half, 0, pick(r, ['columns', 'crenel', 'towers']));
  if (r() < 0.6) { p.go(1, 0).go(half, side * half * 0.62, -0.6, { v: 7.5, r: 1.6 }).go(n - 1, 0, 0, { v: 7 }); } else p.go(1, 0).go(half, 0, -dish, { v: 8 }).go(n - 0.8, 0, 0, { v: 7 });
  for (let k = 0; k < (D > 2 ? 3 : 0); k++) p.prop({ shape: { type: 'ball', r: 0.4 }, at: [half + (k - 1) * 0.95, 0.2 * k, -dish + 0.6], mat: 'accent', density: 0.15 });
  p.crystal('off', half, 0, -dish + 0.05); return p.exit(n, 0, 0, 0, 6);
}
function boost(p, r, D) { // the long straight
  const w = W(D), L = 20 + 2 * int(r, 0, 2), drop = pick(r, [0, 1.5, 2.5]), a = 6, b = L - 7, spd = pick(r, [13, 14]);
  p.inlaid(0, a, -w / 2, w / 2, 0, { f0: 3, f1: 5, s0: -1, s1: 1, mat: 'accent' }).slope(a, b, -w / 2, w / 2, 0, -drop).inlaid(b, L, -w / 2, w / 2, -drop, { f0: b + 2, f1: L - 1, s0: -w / 2 + 1, s1: w / 2 - 1, mat: 'sticky' });
  p.b?.boost({ box: p.zoneBox(3, 5, -1.4, 1.4, -0.2, 1.6), dir: p.V(1, 0), speed: spd }); const y = (f) => (f < a ? 0 : f > b ? -drop : lerp(0, -drop, smooth((f - a) / (b - a)))); p.sides(0, L, -w / 2, w / 2, y, 0.9);
  for (let f = a + 1; f < b - 1; f += 4) { p.block(f, f + 0.5, -w / 2 - 0.7, -w / 2 - 0.1, y(f) + 3, null, 'side').block(f - 0.12, f + 0.62, -w / 2 - 0.82, -w / 2 + 0.02, y(f) + 3.3, y(f) + 3, 'accent'); }
  p.go(2, 0).go(b, 0, -drop, { v: 12, turbo: true, r: 1.8 }).go(L - 1, 0, -drop, { v: 6, r: 1.6 }); p.crystal('easy', (a + b) / 2, 0, -drop / 2); return p.exit(L, 0, -drop, 0, w);
}
// ------------------------------------------------------------------ flow
function hairpin(p, r, D) { // one banked about-face
  const w = W(D), L = 6 + 2 * int(r, 0, 2), m = 1 + w / 2, d1 = pick(r, [0.5, 1]), d2 = pick(r, [1.5, 2]);
  p.slope(0, L, -w / 2, w / 2, 0, -d1).arc({ cf: L, cs: m, r0: 1, r1: 1 + w, a0: -90, a1: 90, y0: -d1, y1: -d1 - d2, bank: 1.5, inner: D < 3 }).slope(2, L, 2 * m - w / 2, 2 * m + w / 2, -d1 - d2 - d1, -d1 - d2); const y = -2 * d1 - d2;
  p.sides(0, L, -w / 2, w / 2, (f) => -d1 * smooth(f / L), 0.6).sides(2, L, 2 * m - w / 2, 2 * m + w / 2, (f) => y + d1 * smooth((f - 2) / (L - 2)), 0.7).backdrop(0, L, -w / 2, -d1);
  p.go(L, 0, -d1, { v: 7 }); for (const a of [-45, 0, 45]) p.go(L + snap(Math.cos((a * Math.PI) / 180) * m * 1.05), m + snap(Math.sin((a * Math.PI) / 180) * m * 1.05), -d1 - d2 * smooth((a + 90) / 180) + 0.4, { v: 7, r: 1.5 }); p.go(L, 2 * m, -d1 - d2, { v: 7 }).go(3, 2 * m, y, { v: 7 });
  p.crystal('off', L + m + w / 2 - 1.1, m, -d1 - d2 / 2 + 0.7); return p.exit(2, 2 * m, y, 2, w);
}
function switchback(p, r, D) { // two hairpins stacked down the slope toward you
  const w = W(D) > 6 ? 6 : W(D), L = 8 + 2 * int(r, 0, 1), m = 1 + w / 2, d = pick(r, [1, 1.5]), y1 = -0.6, y2 = y1 - d, y3 = y2 - 0.6, y4 = y3 - d, y5 = y4 - 0.6;
  p.slope(0, L, -w / 2, w / 2, 0, y1).arc({ cf: L, cs: m, r0: 1, r1: 1 + w, a0: -90, a1: 90, y0: y1, y1: y2, bank: 1.4 }).slope(3, L, 2 * m - w / 2, 2 * m + w / 2, y3, y2).arc({ cf: 3, cs: 3 * m, r0: 1, r1: 1 + w, a0: 270, a1: 90, y0: y3, y1: y4, bank: 1.4 }).slope(3, L + 4, 4 * m - w / 2, 4 * m + w / 2, y4, y5);
  p.sides(0, L, -w / 2, w / 2, (f) => y1 * smooth(f / L), 0.7).sides(3, L + 4, 4 * m - w / 2, 4 * m + w / 2, (f) => lerp(y4, y5, smooth((f - 3) / (L + 1))), 0.7).sides(3, L, 2 * m - w / 2, 2 * m + w / 2, (f) => lerp(y3, y2, smooth((f - 3) / (L - 3))), 0.7).backdrop(0, L, -w / 2, 0);
  const c = (a) => snap(Math.cos((a * Math.PI) / 180) * m * 1.05), s = (a) => snap(Math.sin((a * Math.PI) / 180) * m * 1.05); p.go(L, 0, y1); for (const a of [-45, 0, 45]) p.go(L + c(a), m + s(a), lerp(y1, y2, (a + 90) / 180) + 0.3, { r: 1.5 }); p.go(L, 2 * m, y2).go(3, 2 * m, y3); for (const a of [225, 180, 135]) p.go(3 + c(a), 3 * m + s(a), lerp(y3, y4, (270 - a) / 180) + 0.3, { r: 1.5 }); p.go(3, 4 * m, y4).go(L + 3, 4 * m, y5);
  p.crystal('off', 3 - m - w / 2 + 1.1, 3 * m, (y3 + y4) / 2 + 0.7); p.crystal('easy', L / 2 + 1, 2 * m, (y2 + y3) / 2); return p.exit(L + 4, 4 * m, y5, 0, w);
}
function serpent(p, r, D) { // banked S-bends flowing downhill
  const w = Math.min(6, W(D)), r0 = 2, R1 = r0 + w, m = r0 + w / 2, d = pick(r, [0.8, 1.1, 1.4]), pairs = int(r, 1, 2); let f = 0, s = 0, y = 0;
  for (let k = 0; k < pairs; k++) { // quarter toward +s, quarter back to forward
    p.arc({ cf: f, cs: s + m, r0, r1: R1, a0: -90, a1: 0, y0: y, y1: y - d, bank: 1.2, inner: D < 4 }).arc({ cf: f + 2 * m, cs: s + m, r0, r1: R1, a0: 180, a1: 90, y0: y - d, y1: y - 2 * d, bank: 1.2, inner: D < 4 });
    const q = snap(m * 0.7071); p.go(f + q, s + m - q, y - d / 2, { r: 1.5 }).go(f + m, s + m, y - d, { r: 1.5 }).go(f + 2 * m - q, s + m + q, y - 1.5 * d, { r: 1.5 }).go(f + 2 * m, s + 2 * m, y - 2 * d, { r: 1.5 }); if (!k) p.crystal('easy', f + m, s + m, y - d + 0.1); f += 2 * m; s += 2 * m; y -= 2 * d;
  }
  return p.exit(f, s, y, 0, w);
}
function halfpipe(p, r, D) { // plunge down a swooping trough
  const a = sgn(r) * int(r, 2, 3), d = int(r, 4, 6), L = 18 + 2 * int(r, 0, 1), rr = D > 3 ? 1.5 : 1.7, pts = [[2, 0, 0], [4, 0, -0.35], [8, a, -d * 0.36], [13, -a, -d * 0.8], [L - 1.5, 0, -d], [L, 0, -d]];
  p.floor(0, 2, -2, 2, 0, { mat: 'accent' }).rail([[0, -1.84], [2, -1.3]]).rail([[0, 1.84], [2, 1.3]]).chute(pts, { r: rr }); p.go(2, 0, 0, { v: 6, r: 0.9 }); for (const q of pts.slice(2, -1)) p.go(q[0], q[1], q[2], { v: 9, r: 1.8 }); p.go(L, 0, -d, { v: 7.5, r: 1.4 });
  p.crystal('easy', 13, -a, -d * 0.8); p.crystal('daring', 8, a + Math.sign(a) * 0.75, -d * 0.36 + 0.75); return p.exit(L, 0, -d, 0, 6);
}
function tube(p, r, D) { // a glass tube winding through the air
  const a = sgn(r) * pick(r, [3, 4]), d = int(r, 3, 6), L = 20 + 2 * int(r, 0, 2), rr = 1.2, pts = [[2, 0, 0], [4, 0, -0.2], [8, a, -d * 0.3], [12, a * 0.4, -d * 0.5], [16, -a * 0.8, -d * 0.78], [L - 2, 0, -d], [L, 0, -d]];
  p.floor(0, 2, -2, 2, 0, { mat: 'accent' }).rail([[0, -1.84], [1.9, -0.95]]).rail([[0, 1.84], [1.9, 0.95]]).chute(pts, { r: rr, profile: 'tube' }); p.go(1.9, 0, 0, { v: 5, r: 0.7 }); for (const q of pts.slice(2, -1)) p.go(q[0], q[1], q[2], { v: 8.5, r: 1.8 }); p.go(L, 0, -d, { v: 7, r: 1.4 });
  p.crystal('easy', 12, a * 0.4, -d * 0.5 - 0.1); return p.exit(L, 0, -d, 0, 6);
}
function funnel(p, r, D) { // round and round and down
  const big = pick(r, [4, 4.5]), cf = big + 0.5, side = sgn(r), fall = pick(r, [2.6, 3.2]), yb = -2.4, y = yb - fall, c = 4, o = 2 * big + 1; p.floor(0, 1.6, -2, 2, 0, { mat: 'accent' }).rail([[0, -1.84], [1.2, -1.84]]).rail([[0, 1.84], [1.2, 1.84]]);
  p.bowlDrop(cf, 0, big, 0.95, -0.05, yb, { mat: 'glass' }); p.b?.rail({ pts: Array.from({ length: 30 }, (_, k) => { const a = Math.PI + 0.62 + ((TAU - 1.24) * k) / 29; return p.W(cf + Math.cos(a) * big, Math.sin(a) * big, -0.05); }), h: 0.18 });
  for (const [x, z] of [[1, -1], [-1, -1], [-1, 1]]) { const q = big * 0.7071; p.block(cf + x * q - 0.2, cf + x * q + 0.2, z * q - 0.2, z * q + 0.2, -0.25, p.solid ? null : y - 1, 'accent'); }
  p.floor(cf - c, cf + c + 2, -c, c, y, { mat: 'floor2' }); p.guard(cf - c + 0.16, cf + c + 1.8, -c + 0.16, y).guard(cf - c + 0.16, cf + c + 1.8, c - 0.16, y).rail([[cf - c + 0.16, -c + 0.16, y], [cf - c + 0.16, c - 0.16, y]]); p.block(cf + c - 0.5, cf + c + 1.5, -c - 1.2, -c, y + 2.4, null, 'side');
  p.go(1.2, 0, 0, { v: 5, r: 0.9 }); const q = 2.5; p.go(cf - q * 0.6, side * q * 0.8, -0.7, { v: 6.5, r: 1.4 }).go(cf + q, 0, -0.8, { v: 6.5, r: 1.4 }).go(cf, -side * q, -0.9, { v: 6, r: 1.4 }).go(cf, 0, yb, { v: 4, r: 0.9 }).go(cf + 0.4, 0, y, { v: 5, r: 2.4 }).go(cf + c + 1, 0, y, { v: 6.5 });
  p.wait += 1; p.crystal('daring', cf - 2.9, side * 2.9, y); p.crystal('easy', cf + c, 0, y); return p.exit(cf + c + 2, 0, y, 0, 6);
}
function jump(p, r, D) { // hit the pad, fly the gap
  const w = Math.max(6, W(D)), gap = [3, 3.5, 4, 4.5, 5][D - 1], d = pick(r, [2, 2.5]), s = D < 3 ? 12 : 13, k = 7, l = k + gap, e = Math.ceil(l + 11), up = 0.55;
  p.inlaid(0, 4, -w / 2, w / 2, 0, { f0: 2, f1: 4, s0: -1, s1: 1, mat: 'accent' }).hills(4, k, -w / 2, w / 2, (f) => up * ((f - 4) / 3) ** 2, 0, up, { mat: 'ramp', res: 0.25 }).sides(0, 4, -w / 2, w / 2, 0, 0.9); p.b?.boost({ box: p.zoneBox(1.8, k - 0.4, -2.4, 2.4, -0.2, 1.6), dir: p.V(1, 0), speed: s });
  p.inlaid(l, e, -w / 2 - 1, w / 2 + 1, -d, { f0: e - 5, f1: e - 1.5, s0: -2, s1: 2, mat: 'sticky' }).guard(l + 0.3, e - 0.16, -w / 2 - 0.84, -d).guard(l + 0.3, e - 0.16, w / 2 + 0.84, -d).backdrop(l + 1, e, -w / 2 - 1, -d); p.portal(k - 0.4, w, up, 2.2);
  p.go(1.5, 0).go(k + 0.5, 0, up, { v: 14, turbo: true, r: 1 }).go(l + 5, 0, -d, { v: 13, turbo: true, r: 2.6 }).go(e - 1, 0, -d, { v: 6, r: 1.6 }); p.crystal('daring', k + gap / 2, 0, 0.6); p.crystal('off', e - 2.5, w / 2, -d); return p.exit(e, 0, -d, 0, 6);
}
function catapult(p, r, D) { // thrown across the sky to an exact landing
  const reach = int(r, 13, 17), rise = pick(r, [-3, -2, 0]), side = pick(r, [0, 0, 6, -6]), c = 5, t = 1.5; p.inlaid(0, 6, -3, 3, 0, { f0: 3, f1: 5, s0: -1, s1: 1, mat: 'bouncy' }).guard(0.2, 5.84, -2.84).guard(0.2, 5.84, 2.84); p.rail([[5.84, -2.84], [5.84, 2.84]]);
  p.portal(5.4, 6, 0, 2.4); const f = 4 + reach; p.b?.launch({ box: p.zoneBox(3, 5, -1.1, 1.1, -0.2, 1.3), to: p.W(f, side, rise + 0.5), t });
  p.inlaid(f - 4, f + 8, side - c, side + c, rise, { f0: f - 1.5, f1: f + 1.5, s0: side - 1.5, s1: side + 1.5, mat: 'accent' }).guard(f - 3.8, f + 7.8, side - c + 0.16, rise).guard(f - 3.8, f + 7.8, side + c - 0.16, rise).backdrop(f - 4, f + 8, side - c, rise, pick(r, ['crenel', 'columns', 'towers']));
  p.go(1.2, 0, 0, { v: 5 }).go(4, 0, 0, { v: 5, r: 0.9 }).go(f, side, rise, { v: 6, r: 3 }).go(f + 7, side, rise, { v: 6 }); p.wait += 0.4; p.crystal('daring', 4 + reach / 2, side / 2, rise / 2 + 7.2); p.crystal('off', f - 2.8, side - 3.6, rise); return p.exit(f + 8, side, rise, 0, 6);
}
function corkscrew(p, r, D) { // the great helter-skelter
  const turns = pick(r, [1.25, 1.5, 1.75, 2]), R0 = 5, side = 1, pitch = 5.4, d = turns * pitch, rr = 1.7, n = Math.round(turns * 12), pts = [[2, 0, 0], [4, 0, 0], [6, 0, -0.1]]; const cf = 8, cs = side * R0;
  const at = (k) => { const a = (k / n) * turns * TAU; return [snap(cf + Math.sin(a) * R0), snap(cs - side * Math.cos(a) * R0), -0.2 - (d - 0.2) * (0.15 * smooth(k / n) + 0.85 * (k / n))]; }; for (let k = 0; k <= n; k++) pts.push(at(k));
  const a = turns * TAU, tf = Math.round(Math.cos(a)), ts = Math.round(Math.sin(a)) * side, e = pts[pts.length - 1]; e[2] = -d; pts.push([e[0] + tf * 4, e[1] + ts * 4, -d - 0.25], [e[0] + tf * 7.5, e[1] + ts * 7.5, -d - 0.3]); const E = pts[pts.length - 1];
  p.floor(0, 2, -2, 2, 0, { mat: 'accent' }).rail([[0, -1.84], [2, -1.3]]).rail([[0, 1.84], [2, 1.3]]).chute(pts, { r: rr, posts: false });
  p.block(cf - 0.4, cf + 0.4, cs - 0.4, cs + 0.4, 2.4, p.solid ? null : -d - 2, 'side').block(cf - 0.8, cf + 0.8, cs - 0.8, cs + 0.8, 2.7, 2.4, 'accent').block(cf - 0.6, cf + 0.6, cs - 0.6, cs + 0.6, 4.6, 2.7, 'wall', 0.97);
  for (let k = 3; k < n; k += 3) { const q = at(k), h = q[2] - 0.12; p.block(Math.min(q[0], cf) - 0.12, Math.max(q[0], cf) + 0.12, Math.min(q[1], cs) - 0.12, Math.max(q[1], cs) + 0.12, h, h - 0.3, 'accent'); }
  p.go(2, 0, 0, { v: 6, r: 0.9 }); for (let k = 2; k < pts.length - 1; k++) p.go(...pts[k], { v: 8.5, r: 1.7 }); p.go(...E, { v: 7, r: 1.3 }); p.crystal('easy', ...at(Math.round(n * 0.4))); p.crystal('daring', ...((q) => [q[0] + (q[0] - cf) * 0.16, q[1] + (q[1] - cs) * 0.16, q[2] + 0.75])(at(Math.round(n * 0.75))));
  return p.exit(E[0], E[1], E[2], tf === 1 ? 0 : tf === -1 ? 2 : ts > 0 ? 1 : -1, 6);
}
function trampoline(p, r, D) { // two springy pads up to a high ledge
  const w = W(D) < 6 ? 6 : W(D), h = 1.8, n = D < 3 ? 1 : 2; let f = 0, y = 0; for (let k = 0; k < n; k++) { const L = k ? 8 : 5; p.inlaid(f, f + L, -w / 2, w / 2, y, { f0: f + L - 2.5, f1: f + L - 0.5, s0: -1.5, s1: 1.5, mat: 'bouncy' }).guard(f + 0.2, f + L, -w / 2 + 0.16, y).guard(f + 0.2, f + L, w / 2 - 0.16, y); p.b?.bouncePad({ box: p.zoneBox(f + L - 2.4, f + L - 0.6, -1.6, 1.6, y - 0.2, y + 1.1), up: 13 }); p.go(f + 1, 0, y, { v: 5.5 }).go(f + L - 1.5, 0, y, { v: 6, r: 0.9 }); f += L; y += h; if (!k) p.crystal('easy', f + 0.5, 0, y + 1.1); }
  p.floor(f, f + 9, -w / 2, w / 2, y, { mat: 'floor2' }).guard(f + 0.2, f + 8.84, -w / 2 + 0.16, y).guard(f + 0.2, f + 8.84, w / 2 - 0.16, y).backdrop(f + 1, f + 9, -w / 2, y); p.go(f + 4, 0, y, { v: 6, r: 2.4 }).go(f + 8, 0, y, { v: 6 }); return p.exit(f + 9, 0, y, 0, w);
}
// ------------------------------------------------------------------ tense
function pendulums(p, r, D) { // swinging bobs, one beat at a time
  const n = [1, 2, 2, 3, 3][D - 1], gapF = 6, L = 4 + n * gapF, w = W(D), arm = 4.6, top = arm + 1.05, T = [3.6, 3.2, 3, 2.8, 2.6][D - 1]; p.floor(0, L, -w / 2, w / 2, 0).sides(0, L, -w / 2, w / 2, 0, 0.35);
  for (const f of [0.6, L - 0.6]) { for (const s of [-w / 2 - 0.3, w / 2 + 0.3]) p.block(f - 0.26, f + 0.26, s - 0.28, s + 0.28, top, -0.9, 'side').block(f - 0.42, f + 0.42, s - 0.3, s + 0.42, 0.3, -1.3, 'accent'); p.block(f - 0.36, f + 0.36, -w / 2 - 0.8, w / 2 + 0.8, top + 0.4, top, 'accent'); } p.block(0.6, L - 0.6, -0.2, 0.2, top + 0.3, top - 0.05, 'wall');
  for (let k = 0; k < n; k++) { const f = 5 + k * gapF, id = p.mover({ name: 'bob', shape: { type: 'hammer', r: 0.75, h: 1.1, arm }, at: [f, 0, top - 0.3], motion: { type: 'swing', amp: 1, period: T, phase: k * 0.31 }, look: 'pendulum' }); p.go(f - 2.4, 0, 0, { v: 6.5, r: 0.8, gate: willBe(id, 0.12, 0.72, (q) => Math.abs(p.L(headOf(q, arm))[1]) > 1.55) }).go(f + 1.4, 0, 0, { v: 7.5, r: 0.9 }); p.wait += T * 0.18; if (k === n - 1) p.crystal('daring', f, -w / 2 + 0.9); }
  p.go(L - 0.8, 0, 0, { v: 6.5 }); return p.exit(L, 0, 0, 0, w);
}
function pistons(p, r, D) { // mallets punching out of the wall
  const n = [2, 2, 3, 3, 4][D - 1], gapF = 5, L = 3 + n * gapF, w = W(D) > 6 ? 6 : W(D), T = [3.6, 3.4, 3.2, 3, 2.8][D - 1]; p.floor(0, L, -w / 2, w / 2, 0).guard(0.2, L - 0.2, w / 2 - 0.16); if (D > 3) { p.crystal('daring', L / 2 + 0.6, w / 2 - 0.9); } else p.crystal('off', L - 1, -w / 2 + 0.8);
  for (let k = 0; k < n; k++) { const f = 4.4 + k * gapF, reach = w / 2 + 0.9, back = -w / 2 - 1.7; p.block(f - 1.4, f - 0.85, -w / 2 - 3, -w / 2 - 0.05, 2, null, 'side').block(f + 0.85, f + 1.4, -w / 2 - 3, -w / 2 - 0.05, 2, null, 'side').block(f - 1.4, f + 1.4, -w / 2 - 3, -w / 2 - 0.05, 2.4, 1.6, 'accent').block(f - 1.4, f + 1.4, -w / 2 - 3.6, -w / 2 - 3, 2.8, null, 'side'); p.block(f - 0.85, f + 0.85, -w / 2 - 3, -w / 2 - 0.05, 0, null, 'side');
    const id = p.mover({ name: 'ram', shape: { type: 'box', size: [1.6, 1.4, 2.9] }, at: [f, back, 0.78], mat: 'accent', motion: { type: 'slide', by: [0, reach], period: T, phase: k * 0.37, pause: 0.28 }, look: 'piston' }), home = p.W(f, back);
    p.go(f - 2.1, w / 2 - 1.7, 0, { v: 6.5, r: 0.8, gate: willBe(id, 0.05, 0.75, (q) => Math.abs(p.L(q.p)[1] - back) < reach * 0.3) }).go(f + 1.7, w / 2 - 1.7, 0, { v: 7.5, r: 0.9 }); p.wait += T * 0.3; }
  p.go(L - 0.6, 0, 0, { v: 6.5 }); return p.exit(L, 0, 0, 0, w);
}
function steelies(p, r, D) { // the bully's courtyard
  const n = 12, h = 6; p.floor(0, n, -h, h, 0, { mat: 'floor2' }); p.guard(0.16, n - 0.16, -h + 0.16).guard(0.16, n - 0.16, h - 0.16); for (const f of [0.16, n - 0.16]) for (const s of [-1, 1]) p.rail([[f, s * (h - 0.16)], [f, s * 3.2]]); p.backdrop(0, n, -h, 0, pick(r, ['crenel', 'columns', 'towers']));
  const k = D > 3 ? 2 : 1, side = sgn(r); for (let i = 0; i < k; i++) p.actor({ kind: 'steelie', pos: p.W(7 + i * 1.5, side * (i ? -3.6 : 2.6), 0.53), area: p.area(0.9, n - 0.9, -h + 0.9, h - 0.9), speed: 4 + D * 0.55, shove: 2.6 + D * 0.4 });
  p.go(0.8, 0).go(4, -side * 2.6, 0, { v: 8 }).go(9, -side * 2.4, 0, { v: 8 }).go(n - 0.7, 0, 0, { v: 7.5 }); p.crystal('daring', 7, side * 4.2); return p.exit(n, 0, 0, 0, 6);
}
function ink(p, r, D) { // creeping puddles
  const n = [1, 2, 2, 3, 3][D - 1], g = 5, L = 4 + n * g, w = 8; p.floor(0, L, -4, 4, 0).sides(0, L, -4, 4, 0, 0.6).backdrop(1, L - 1, -4, 0);
  for (let k = 0; k < n; k++) { const f = 4.5 + k * g, id = p.actor({ kind: 'ink', path: [p.W(f, -3), p.W(f + (k % 2 ? 0.8 : -0.8), 0), p.W(f, 3)], speed: 2 + D * 0.3, r: 0.85 + D * 0.05, phase: k * 0.3 }); p.go(f - 2.4, 0, 0, { v: 6.5, r: 0.8, gate: inkClear(p, id, 0.1, 0.8, 1.55) }).go(f + 1.7, 0, 0, { v: 7.5, r: 0.9 }); p.wait += 0.7; }
  p.go(L - 0.7, 0, 0, { v: 7 }); p.crystal('off', 4.5 + (n - 1) * g, 3.2); return p.exit(L, 0, 0, 0, 6);
}
function wind(p, r, D) { // fans shove you toward the edge
  const w = W(D), L = 16, away = D < 4 ? -1 : pick(r, [-1, 1]), pow = 5 + D * 1.4; p.floor(0, L, -w / 2, w / 2, 0); if (away < 0) { p.guard(0.2, L - 0.2, -w / 2 + 0.16); if (D < 3) p.guard(0.2, L - 0.2, w / 2 - 0.16); } else p.guard(0.2, 3, w / 2 - 0.16).guard(L - 3, L - 0.2, w / 2 - 0.16).guard(0.2, L - 0.2, -w / 2 + 0.16);
  p.b?.wind({ box: p.zoneBox(3, L - 3, -w / 2 - 1, w / 2 + 1, -0.5, 4), force: p.V(0, away * pow), period: 2.8, on: 0.55, phase: 0.2 }); p.block(1.5, L - 1.5, -w / 2 - 1.3, -w / 2 - 0.1, 0.7, null, 'side');
  for (const f of [4.5, 8, 11.5]) { p.block(f - 0.25, f + 0.25, -w / 2 - 1.1, -w / 2 - 0.6, 1.7, 0.7, 'accent'); p.mover({ name: 'fan', shape: { type: 'cross', r: 1.25, w: 0.42, h: 0.1 }, at: [f, -w / 2 - 0.4, 1.95], pitch: p.even ? 90 : 0, roll: p.even ? 0 : 90, mat: 'metal', ghost: true, motion: { type: 'spin', axis: p.even ? 'z' : 'x', speed: 5 }, look: 'fan' }); p.claim(f - 1.3, f + 1.3, -w / 2 - 0.5, -w / 2 - 0.3, 0.6, 3.3); }
  const lean = -away * 0.7; p.go(2.5, lean).go(L / 2, lean, 0, { v: 7.5 }).go(L - 1, 0, 0, { v: 7 }); p.crystal('daring', L / 2, away * (w / 2 - 0.9)); return p.exit(L, 0, 0, 0, w);
}
function blink(p, r, D) { // stepping stones that come and go in a wave
  const n = [5, 6, 7, 8, 9][D - 1], len = 2, g = 0.14, w = [6, 6, 4, 4, 4][D - 1], v = 5, T = [4.2, 3.8, 3.6, 3.4, 3.2][D - 1], L = n * (len + g) + g, ids = []; p.floor(0, 4, -3, 3, 0, { mat: 'floor2' }).sides(0, 4, -3, 3, 0, 0.6);
  for (let k = 0; k < n; k++) { const f = 4 + g + k * (len + g) + len / 2; ids.push(p.mover({ name: 'tile', shape: { type: 'box', size: [len, 0.5, w] }, at: [f, 0, -0.25], mat: k % 2 ? 'floor2' : 'floor', blink: { period: T, on: 0.62, phase: -((f - 2) / v) / T + 0.5, warn: 0.45 }, look: 'blink' })); } p.claim(4, 4 + L, -w / 2, w / 2, -0.6, 0);
  p.go(2, 0, 0, { v: 5, r: 0.7, gate: every(...ids.map((id, k) => { const c = (3 + k * (len + g)) / v; return willBe(id, Math.max(0, c - 0.42), c + 0.5, (_, s) => s > 0.55); })) }); for (let k = 0; k < n; k += 2) p.go(4 + g + k * (len + g) + len / 2, 0, 0, { v: v + 0.4, r: 1 });
  const e = 4 + L; p.floor(e, e + 4, -3, 3, 0, { mat: 'floor2' }).sides(e, e + 4, -3, 3, 0, 0.6); p.go(e + 1.5, 0, 0, { v: 6 }).go(e + 3.3, 0, 0, { v: 6.5 }); p.wait += T * 0.45; p.crystal('daring', 4 + L * 0.6, w / 2 - 0.8); return p.exit(e + 4, 0, 0, 0, 6);
}
function piano(p, r, D) { // a wave travelling through the keys
  const n = int(r, 12, 16), w = W(D), T = [4, 3.6, 3.2, 3, 2.8][D - 1], a = [0.24, 0.28, 0.32, 0.36, 0.4][D - 1], sharp = [1, 3, 6, 8, 10]; p.floor(0, 2, -w / 2, w / 2, 0, { mat: 'accent' });
  for (let k = 0; k < n; k++) { const black = sharp.includes(k % 12), amp = a * Math.min(1, (k + 0.6) / 3, (n - k - 0.4) / 3); p.mover({ name: 'key', shape: { type: 'box', size: [0.94, 0.8, w - (black ? 1.6 : 0)] }, at: [2.5 + k, black ? -0.8 : 0, -0.43], mat: black ? 'accent' : 'floor', motion: { type: 'sine', by: [0, 0, amp], period: T, phase: -k / 11 }, look: 'key' }); }
  p.claim(2, 2 + n, -w / 2, w / 2, -1.4, 0.2); p.floor(2 + n, 5 + n, -w / 2, w / 2, 0, { mat: 'floor2' }); if (p.ctx.rails > 0.4 || D < 5) { p.guard(0.2, n + 4.8, -w / 2 - 0.2, 0.15); if (D < 4) p.guard(0.2, n + 4.8, w / 2 + 0.2, 0.1); } p.block(2, 2 + n, -w / 2 - 1.5, -w / 2 - 0.42, 1.4, null, 'side').block(2, 2 + n, -w / 2 - 1.6, -w / 2 - 0.36, 1.65, 1.4, 'accent');
  p.go(1, 0, 0, { v: 6 }).go(2 + n / 2, 0.4, 0, { v: 6.5 }).go(4 + n, 0, 0, { v: 6.5 }); p.crystal('easy', 2 + Math.floor(n * 0.6), 0, 0.35); return p.exit(5 + n, 0, 0, 0, w);
}
function gears(p, r, D) { // carousel of cogs
  const n = D < 3 ? 1 : 2, rad = pick(r, [4, 4.5]), dir = sgn(r), om = [0.45, 0.55, 0.65, 0.75, 0.85][D - 1], lead = 3; p.floor(0, lead, -3, 3, 0).sides(0, lead, -3, 3, 0, 0.7); let f = lead + 0.07 + rad;
  p.go(lead - 0.6, 0, 0, { v: 6, r: 0.9 }); for (let k = 0; k < n; k++) { p.mover({ name: 'gear', shape: { type: 'gear', r: rad, h: 0.7, teeth: 20 }, at: [f, 0, -0.38], mat: 'metal', motion: { type: 'spin', speed: (k % 2 ? -1 : 1) * dir * om, phase: k ? 0.025 : 0 }, look: 'gear' }); p.claim(f - rad, f + rad, -rad, rad, -1, 0); p.block(f - 1, f + 1, -1, 1, -0.75, null, 'side').block(f - 1.4, f + 1.4, -1.4, 1.4, -0.75, -1.15, 'accent');
    p.go(f, 0, 0, { v: 6, r: 1.3 }).go(f + rad - 0.4, 0, 0, { v: 6, r: 1.1 }); if (k === n - 1) p.crystal('daring', f, (k % 2 ? 1 : -1) * (rad - 1)); else p.crystal('off', f, rad - 1.1); f += 2 * rad - (k < n - 1 ? 0.22 : 0); }
  const e = f - rad + 0.07 + (n > 1 ? 0 : 0), g = snap(e); p.floor(g, g + 4, -3, 3, -0.04).sides(g, g + 4, -3, 3, -0.04, 0.7); p.go(g + 2.5, 0, 0, { v: 6.5 }); return p.exit(g + 4, 0, -0.04, 0, 6);
}
function shuttle(p, r, D) { // wait for the ferry
  const w = [6, 6, 4, 4, 4][D - 1], gap = 8, bl = 4, by = gap - bl - 0.24, T = [5, 4.8, 4.6, 4.4, 4.2][D - 1]; p.floor(0, 4, -3, 3, 0, { mat: 'floor2' }).sides(0, 4, -3, 3, 0, 0.8); const id = p.mover({ name: 'ferry', shape: { type: 'box', size: [bl, 0.7, w] }, at: [4.12 + bl / 2, 0, -0.35], mat: 'accent', motion: { type: 'slide', by: [by, 0], period: T, pause: 0.26, phase: r() }, look: 'bridge' }), x0 = 4.12 + bl / 2;
  p.claim(4, 4 + gap, -w / 2, w / 2, -0.8, 0); for (const s of [-1, 1]) p.block(4, 4 + gap, s * (w / 2 - 0.6) - 0.15, s * (w / 2 - 0.6) + 0.15, -0.85, -1.15, 'metal'); const e = 4 + gap, off = (q) => p.L(q.p)[0] - x0;
  p.go(2.4, 0, 0, { v: 5.5, r: 0.8, gate: willBe(id, 0, 0.75, (q) => off(q) < 0.12) }).ride(id, [0, 0, 0.35], { f: x0, r: 0.9, v: 5.5, gate: willBe(id, 0, 0.7, (q) => off(q) > by - 0.12) }).go(e + 1.6, 0, 0, { v: 6.5 }); p.wait += T * 0.75;
  p.floor(e, e + 4, -3, 3, 0, { mat: 'floor2' }).sides(e, e + 4, -3, 3, 0, 0.8); p.go(e + 3.3, 0, 0, { v: 6.5 }); p.crystal('off', e + 1, 2.2); return p.exit(e + 4, 0, 0, 0, 6);
}
function elevator(p, r, D) { // up we go
  const H = pick(r, [2.5, 3, 3.5]), T = 5; p.floor(0, 4, -3, 3, 0, { mat: 'floor2' }).sides(0, 4, -3, 3, 0, 1); const id = p.mover({ name: 'lift', shape: { type: 'box', size: [3.9, 0.7, 4] }, at: [6.05, 0, -0.35], mat: 'accent', motion: { type: 'slide', by: [0, 0, H], period: T, pause: 0.3, phase: r() }, look: 'lift' }), y0 = -0.35;
  p.claim(4, 8.1, -2, 2, -3.4, H); for (const s of [-1, 1]) p.block(5.6, 6.5, s * 2.5 - 0.35, s * 2.5 + 0.35, s < 0 ? H + 2 : H + 0.1, null, 'side').block(5.5, 6.6, s * 2.5 - 0.45, s * 2.5 + 0.45, (s < 0 ? H + 2 : H + 0.1) + 0.25, s < 0 ? H + 2 : H + 0.1, 'accent'); p.block(4, 8.1, -2, 2, -3.2, null, 'side'); p.b?.hazard({ box: p.zoneBox(4, 8.1, -2, 2, -3.4, -2), cause: 'fall' });
  const up = (q) => p.L(q.p)[2] - y0; p.go(2.2, 0, 0, { v: 5, r: 0.8, gate: willBe(id, 0, 1, (q) => up(q) < 0.06) }).ride(id, [0, 0, 0.35], { f: 6.05, r: 0.9, v: 5, gate: willBe(id, 0, 0.75, (q) => up(q) > H - 0.06) }); p.wait += T * 0.75;
  p.floor(8.1, 14, -3, 3, H, { mat: 'floor2' }).sides(8.1, 14, -3, 3, H, 0.8).backdrop(8.5, 14, -3, H); p.go(9.6, 0, H, { v: 6 }).go(13.2, 0, H, { v: 6.5 }); p.crystal('off', 12.6, -2.1, H); return p.exit(14, 0, H, 0, 6);
}
function crumble(p, r, D) { // the short way is falling to pieces
  const risky = r() < 0.6, side = 1, a = 4, m = 10, b = a + m, w = 2.4; p.floor(0, a, -3, 9, 0).floor(b, b + 4, -3, 9, 0).floor(a, b, 5, 9, 0, { mat: 'floor2' }); p.guard(0.2, a, -2.84).guard(b, b + 3.84, -2.84).guard(0.2, b + 3.84, 8.84); if (p.ctx.rails > 0.3) p.guard(a + 0.3, b - 0.3, 5.16);
  const n = 4, len = m / n; for (let k = 0; k < n; k++) p.mover({ name: 'crust', shape: { type: 'box', size: [len - 0.1, 0.5, w] }, at: [a + (k + 0.5) * len, 0, -0.25], mat: 'accent', crumble: { delay: [1.4, 1.2, 1, 0.85, 0.75][D - 1], respawn: 4.5 }, look: 'crumble' }); p.claim(a, b, -w / 2, w / 2, -0.6, 0);
  p.rail([[b + 3.84, 8.84], [b + 3.84, 3.2]]).rail([[0.16, 8.84], [0.16, 3.2]]); p.crystal('daring', a + m / 2, 0); p.crystal('off', a + m / 2, 7); if (risky) p.go(1.5, 0).go(a - 0.4, 0, 0, { v: 7, r: 0.8 }).go(b + 1, 0, 0, { v: 7.5, r: 1 }); else p.go(1.5, 1).go(a - 1.6, 6.8, 0, { v: 6.5 }).go(b + 1.6, 7, 0, { v: 7.5 }).go(b + 2.6, 0.6, 0, { v: 6 }); p.go(b + 3.3, 0, 0, { v: 6.5 }); return p.exit(b + 4, 0, 0, 0, 6);
}
function split(p, r, D) { // high road or low road
  const h = 1.8, high = D > 2 && r() < 0.4, a = 4, m = 14, b = a + m, y = (f) => (f < a + 5 ? h * smooth((f - a) / 5) : f > b - 5 ? h * smooth((b - f) / 5) : h); p.floor(0, a, -6, 6, 0).guard(0.2, a, 5.84).guard(0.2, a, -5.84).rail([[0.16, 5.84], [0.16, 3.2]]).rail([[0.16, -5.84], [0.16, -3.2]]);
  p.slope(a, a + 5, -5.5, -3.5, 0, h, { slab: true }).floor(a + 5, b - 5, -5.5, -3.5, h, { mat: 'accent', slab: true }).slope(b - 5, b, -5.5, -3.5, h, 0, { slab: true }); if (D < 4) p.guard(a, b, -5.34, y); p.slope(a, a + 5, 0, 6, 0, -1.2).floor(a + 5, b - 5, 0, 6, -1.2, { mat: 'floor2' }).slope(b - 5, b, 0, 6, -1.2, 0); p.guard(a, b, 5.84, (f) => (f < a + 5 ? -1.2 * smooth((f - a) / 5) : f > b - 5 ? -1.2 * smooth((b - f) / 5) : -1.2));
  for (const s of [1.6, 3, 4.4]) p.prop({ shape: { type: 'cone', r: 0.42, h: 1 }, at: [a + 7, s, -0.68], mat: 'accent', density: 0.12, look: 'skittle' }); p.floor(b, b + 4, -6, 6, 0).guard(b, b + 3.84, 5.84).guard(b, b + 3.84, -5.84).rail([[b + 3.84, 5.84], [b + 3.84, 3.2]]).rail([[b + 3.84, -5.84], [b + 3.84, -3.2]]);
  p.crystal('daring', a + m / 2, -4.5, h); p.crystal('easy', a + m / 2 + 1.5, 3, -1.2); if (high) p.go(1.2, -2).go(2.8, -4.5, 0, { v: 5, r: 0.8 }).go(a + 5, -4.5, h, { v: 6, r: 0.9 }).go(b, -4.5, 0, { v: 6, r: 0.9 }).go(b + 1.4, -3.5, 0, { v: 5 }); else p.go(1.5, 1).go(a, 3, 0, { v: 7 }).go(a + 5, 3, -1.2, { v: 8 }).go(b, 3, 0, { v: 7.5 }); p.go(b + 3.2, 0, 0, { v: 6 }); return p.exit(b + 4, 0, 0, 0, 6);
}
function bumpers(p, r, D) { // pinball
  const L = 14, h = 5, side = sgn(r), drop = 1; p.hills(0, L, -h, h, (f) => -drop * smooth(f / L), -drop, 0, { mat: 'floor2', res: 1 }); const y = (f) => -drop * smooth(f / L); p.guard(0.16, L - 0.16, -h + 0.16, y).guard(0.16, L - 0.16, h - 0.16, y); for (const f of [0.16, L - 0.16]) for (const s of [-1, 1]) p.rail([[f, s * (h - 0.16), y(f)], [f, s * 3.2, y(f)]]); p.backdrop(0, L, -h, 0, pick(r, ['crenel', 'steps', 'towers']));
  for (const [f, s, rr] of [[3.6, 0, 0.8], [7, -2.6 * side, 0.85], [7, 1.9 * side, 0.7], [10.4, -0.2 * side, 0.8], [10.4, 3.4 * side, 0.6]]) { p.mover({ name: 'bumper', shape: { type: 'cyl', r: rr, h: 1.1 }, at: [f, s, y(f) + 0.5], mat: 'bouncy', look: 'bumper' }); p.claim(f - rr, f + rr, s - rr, s + rr, -drop, 1); }
  p.go(1, -side * 0.8).go(3.6, -side * 2.1, y(3.6), { v: 6, r: 0.9 }).go(7, -side * 0.35, y(7), { v: 5.5, r: 0.8 }).go(10.4, -side * 2.4, y(10.4), { v: 5.5, r: 0.9 }).go(L - 0.8, 0, -drop, { v: 6.5 }); p.crystal('off', 7, side * 3.9, y(7)); return p.exit(L, 0, -drop, 0, 6);
}
function clockhand(p, r, D) { // a great hand sweeps the dial
  const h = 6, n = 12, om = [0.6, 0.7, 0.8, 0.9, 1][D - 1], side = sgn(r); p.floor(0, n, -h, h, 0, { mat: 'floor2' }).guard(0.16, n - 0.16, -h + 0.16).guard(0.16, n - 0.16, h - 0.16); for (const f of [0.16, n - 0.16]) for (const s of [-1, 1]) p.rail([[f, s * (h - 0.16)], [f, s * 3.2]]); p.backdrop(0, n, -h, 0, pick(r, ['columns', 'steps']));
  p.mover({ name: 'hub', shape: { type: 'cyl', r: 0.75, h: 1.5 }, at: [h, 0, 0.7], mat: 'metal', look: 'hub' }); p.claim(h - 0.8, h + 0.8, -0.8, 0.8, 0, 1.5); const sp = side * om * (p.even ? 1 : -1), id = p.mover({ name: 'hand', shape: { type: 'bar', len: 9.6, w: 0.5, h: 0.6 }, at: [h, 0, 0.55], mat: 'metal', motion: { type: 'spin', speed: sp }, look: 'hand' });
  // enter just behind the hand and follow it round; angle measured from "backwards", growing with travel
  const ang = (q) => { const a = p.L([q.p[0] + (1 - 2 * (q.q[1] ** 2 + q.q[2] ** 2)), 0, q.p[2] - 2 * (q.q[1] * q.q[3] - q.q[0] * q.q[2])]), f = a[0] - h, s = -side * a[1]; let t = Math.atan2(s, -f); if (t < 0) t += Math.PI; return t % Math.PI; };
  p.go(1.1, -side * 0.6, 0, { v: 6, r: 0.8, gate: willBe(id, 0, 0.08, (q) => { const t = ang(q); return t > 1.05 && t < 1.75; }) }).go(3.2, -side * 3, 0, { v: 7, r: 1 }).go(h, -side * 3.6, 0, { v: 7, r: 1.1 }).go(9.4, -side * 2.4, 0, { v: 7, r: 1 }).go(n - 0.7, 0, 0, { v: 7 }); p.wait += 1.6; p.crystal('daring', h, side * 3.8); return p.exit(n, 0, 0, 0, 6);
}
function well(p, r, D) { // a small planet tugs at everything
  const w = W(D), L = 16, pull = 14 + D * 5; p.floor(0, L, -w / 2, w / 2, 0).sides(0, L, -w / 2, w / 2, 0, D < 3 ? 1 : 0.4); const s = -w / 2 - 3.2; p.b?.well({ pos: p.W(L / 2, s, 1), r: 9, pull }); p.claim(L / 2 - 2.6, L / 2 + 2.6, s - 2.6, s + 2.6, -1.5, 3.6); if (p.solid) p.block(L / 2 - 0.5, L / 2 + 0.5, s - 0.5, s + 0.5, -0.9, null, 'side').block(L / 2 - 0.8, L / 2 + 0.8, s - 0.8, s + 0.8, -0.6, -0.9, 'accent');
  p.mover({ name: 'planet', shape: { type: 'ball', r: 1.5 }, at: [L / 2, s, 1], mat: 'accent', ghost: true, motion: { type: 'spin', speed: 0.5 }, look: 'globe' }); p.mover({ name: 'ring', shape: { type: 'ring', r: 2.5, inner: 1.9, h: 0.12 }, at: [L / 2, s, 1], pitch: 24, mat: 'metal', ghost: true, motion: { type: 'spin', speed: 0.7 }, look: 'planetring' });
  p.go(2, 0.2).go(L / 2, 0.5, 0, { v: 7.5 }).go(L - 0.8, 0, 0, { v: 7 }); p.crystal('daring', L / 2, -w / 2 + 0.8); return p.exit(L, 0, 0, 0, w);
}
function hoppers(p, r, D) { // jack-in-the-boxes in a hurry
  const n = [1, 1, 2, 2, 3][D - 1], g = 6, L = 4 + n * g, hop = [1, 0.95, 0.9, 0.85, 0.8][D - 1]; p.floor(0, L, -4, 4, 0, { mat: 'floor2' }).sides(0, L, -4, 4, 0, 0.6).backdrop(1, L - 1, -4, 0);
  for (let k = 0; k < n; k++) { const f = 5 + k * g, id = p.actor({ kind: 'hopper', path: [p.W(f, -3), p.W(f, -1), p.W(f, 1), p.W(f, 3)], hop, height: 1.7, phase: k * 0.4 }); p.go(f - 2.5, 0, 0, { v: 6.5, r: 0.8, gate: hopClear(p, id, 0.1, 0.8, 1.5) }).go(f + 1.8, 0, 0, { v: 7.5, r: 0.9 }); p.wait += 1.6; }
  p.go(L - 0.7, 0, 0, { v: 7 }); p.crystal('off', 5, 3.1); return p.exit(L, 0, 0, 0, 6);
}
function ice(p, r, D) { // the skating pond
  const L = 14 + 2 * int(r, 0, 1), w = 8; p.inlaid(0, L, -4, 4, 0, { f0: 1.5, f1: L - 2.5, s0: -3, s1: 3, mat: 'ice' }).guard(0.2, L - 0.2, -3.84).guard(0.2, L - 0.2, 3.84); if (D > 2) p.rail([[L - 0.16, 3.84], [L - 0.16, 3]]).rail([[L - 0.16, -3.84], [L - 0.16, -3]]); p.backdrop(1, L - 1, -4, 0, pick(r, ['towers', 'steps', 'columns']));
  const side = sgn(r); for (const [f, s] of [[5, 1.6 * side], [9, -1.6 * side]]) { p.prop({ shape: { type: 'cone', r: 0.45, h: 1.1 }, at: [f, s, 0.57], mat: 'accent', density: 0.12, look: 'skittle' }); } p.go(1, 0, 0, { v: 6 }).go(L / 2, 0, 0, { v: 6.5, r: 1.6 }).go(L - 1.5, 0, 0, { v: 5.5, r: 1.4 }).go(L - 0.6, 0, 0, { v: 5.5 }); p.crystal('easy', 7, 0); p.crystal('off', L - 4, 2.4 * side); return p.exit(L, 0, 0, 0, 6);
}
function zigzag(p, r, D) { // a narrow path that cannot make up its mind
  const w = [4, 4, 3, 3, 2][D - 1], a = [5, 5, 5, 6, 6][D - 1] + (w % 2 ? 0 : 0), n = int(r, 1, 2); let f = 0, s = 0; const side = 1, h = w / 2; p.style = 'pier'; const seg = (f0, f1, s0, s1, m) => p.floor(f0, f1, s0, s1, 0, { mat: m });
  for (let k = 0; k < n; k++) { seg(f, f + a, s - h, s + h, 'floor'); seg(f + a, f + a + w, s - h, s + a + h, 'floor2'); if (D < 5) p.guard(f + 0.2, f + a + w - 0.16, s - h + 0.16).rail([[f + a + w - 0.16, s - h + 0.16], [f + a + w - 0.16, s + a - h]]); if (D < 3) p.guard(f + 0.2, f + a, s + h - 0.16).rail([[f + a + 0.16, s + h], [f + a + 0.16, s + a + h - 0.16]]); p.go(f + a + h, s, 0, { v: w > 3 ? 5.5 : 4.4, r: 0.7 }).go(f + a + h, s + a, 0, { v: w > 3 ? 5.5 : 4.4, r: 0.7 }); if (!k) p.crystal('off', f + a + h, s + a / 2); f += a + w; s += a; }
  seg(f, f + a, s - h, s + h, 'floor'); if (D < 3) p.guard(f + 0.2, f + a - 0.2, s + h - 0.16); p.go(f + a - 0.4, s, 0, { v: 5.5, r: 0.9 }); return p.exit(f + a, s, 0, 0, Math.max(4, w));
}
function turnstile(p, r, D) { // a bridge that swings a quarter turn at a time
  const gap = 8, w = [4, 4, 3, 3, 2.6][D - 1], T = 3, len = gap - 0.24, c = 4 + gap / 2; p.floor(0, 4, -3, 3, 0, { mat: 'floor2' }).sides(0, 4, -3, 3, 0, 0.8); const id = p.mover({ name: 'turn', shape: { type: 'bar', len, w, h: 0.6 }, at: [c, 0, -0.32], mat: 'accent', motion: { type: 'step', steps: 4, period: T, move: 0.34, phase: Math.floor(r() * 4) * 0.25 }, look: 'turnbridge' });
  p.claim(4, 4 + gap, -gap / 2, gap / 2, -0.8, 0); p.block(c - 0.7, c + 0.7, -0.7, 0.7, -0.7, null, 'side').block(c - 1.1, c + 1.1, -1.1, 1.1, -0.7, -1.1, 'metal'); const e = 4 + gap, line = (q) => { const x = 1 - 2 * (q.q[1] ** 2 + q.q[2] ** 2), z = -2 * (q.q[1] * q.q[3] - q.q[0] * q.q[2]); return Math.abs(p.even ? z : x) < 0.03; };
  p.go(2.6, 0, 0, { v: 5.5, r: 0.8, gate: willBe(id, 0, 1.75, line) }).go(c, 0, 0, { v: 7.5, r: 0.8 }).go(e + 0.8, 0, 0, { v: 7.5, r: 0.9 }); p.wait += 2.6; p.floor(e, e + 4, -3, 3, 0, { mat: 'floor2' }).sides(e, e + 4, -3, 3, 0, 0.8); p.go(e + 3.2, 0, 0, { v: 6.5 }); p.crystal('off', e + 1, -2.2); return p.exit(e + 4, 0, 0, 0, 6);
}
function stampers(p, r, D) { // pile-drivers with a rhythm
  const n = [2, 2, 3, 3, 4][D - 1], g = 5, L = 3 + n * g, w = W(D), T = [3.6, 3.4, 3.2, 3, 2.8][D - 1], up = 3.2; p.floor(0, L, -w / 2, w / 2, 0).sides(0, L, -w / 2, w / 2, 0, 0.5);
  for (let k = 0; k < n; k++) { const f = 4.4 + k * g; p.block(f - 0.5, f + 0.5, -w / 2 - 1.2, -w / 2 - 0.15, 5.2, null, 'side').block(f - 0.35, f + 0.35, -w / 2 - 1.2, 0.35, 5.7, 5.2, 'accent'); const id = p.mover({ name: 'stamp', shape: { type: 'ball', r: 1.25 }, at: [f, 0, up + 1.27], mat: 'metal', motion: { type: 'slam', drop: up, period: T, phase: k * 0.3 }, look: 'stamper' });
    p.go(f - 2.6, 0, 0, { v: 6.5, r: 0.8, gate: willBe(id, 0.05, 0.85, (q) => p.L(q.p)[2] > 2.75) }).go(f + 1.9, 0, 0, { v: 7.5, r: 0.9 }); p.wait += T * 0.35; } p.crystal('daring', 4.4 + (n - 1) * g, w / 2 - 0.75);
  p.go(L - 0.5, 0, 0, { v: 7 }); return p.exit(L, 0, 0, 0, w);
}

/** kind: calm | flow | tense; big: may be the climax; letters: which letters of a word call for it. */
export const MOMENTS = {
  domino: { fn: domino, kind: 'calm', letters: 'dn' }, washboard: { fn: washboard, kind: 'calm', letters: 'wm' }, garden: { fn: garden, kind: 'calm', letters: 'gy' }, stairs: { fn: stairs, kind: 'calm', letters: 'se' }, bowl: { fn: bowl, kind: 'calm', letters: 'bou' }, boost: { fn: boost, kind: 'flow', letters: 'vz' }, ice: { fn: ice, kind: 'calm', letters: 'ic' },
  hairpin: { fn: hairpin, kind: 'flow', letters: 'hu' }, switchback: { fn: switchback, kind: 'flow', letters: 'zs' }, serpent: { fn: serpent, kind: 'flow', letters: 's' }, halfpipe: { fn: halfpipe, kind: 'flow', letters: 'huv', big: 1 }, tube: { fn: tube, kind: 'flow', letters: 'to', big: 1 }, funnel: { fn: funnel, kind: 'flow', letters: 'fvo', big: 1 }, jump: { fn: jump, kind: 'flow', letters: 'jy', big: 1 }, catapult: { fn: catapult, kind: 'flow', letters: 'ca', big: 1 }, corkscrew: { fn: corkscrew, kind: 'flow', letters: 'kqx', big: 1 }, trampoline: { fn: trampoline, kind: 'flow', letters: 't' },
  pendulums: { fn: pendulums, kind: 'tense', letters: 'p' }, pistons: { fn: pistons, kind: 'tense', letters: 'ml' }, steelies: { fn: steelies, kind: 'tense', letters: 'rb' }, ink: { fn: ink, kind: 'tense', letters: 'iq' }, wind: { fn: wind, kind: 'tense', letters: 'wa' }, blink: { fn: blink, kind: 'tense', letters: 'ex' }, piano: { fn: piano, kind: 'tense', letters: 'pn' }, gears: { fn: gears, kind: 'tense', letters: 'cog', big: 1 }, shuttle: { fn: shuttle, kind: 'tense', letters: 'f' }, elevator: { fn: elevator, kind: 'tense', letters: 'le' }, crumble: { fn: crumble, kind: 'tense', letters: 'rk' }, split: { fn: split, kind: 'calm', letters: 'yx' }, bumpers: { fn: bumpers, kind: 'tense', letters: 'b8' }, clockhand: { fn: clockhand, kind: 'tense', letters: 'at' }, well: { fn: well, kind: 'tense', letters: 'o0' }, hoppers: { fn: hoppers, kind: 'tense', letters: 'hj' }, zigzag: { fn: zigzag, kind: 'calm', letters: 'zn' }, turnstile: { fn: turnstile, kind: 'tense', letters: 'dt' }, stampers: { fn: stampers, kind: 'tense', letters: 'mg' },
};

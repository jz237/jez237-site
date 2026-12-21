// The ogee. A unit-speed developed strip, except for the short inclined
// race between the real steps. Zero is the *existing* first doorway. No
// second copy of the court, no independent track on the far side.
import { V, Q, X, Y, H, sin, cos, clamp, smooth, mix, doorA, doorB } from './math.js';
import { build, WHITE, INK, LIME, ONYX, BRONZE, BRASS, GOLD, TURNED, CALCITE } from './craft.js';

const start = 0.977,
  going = 0.33,
  riser = 0.135,
  count = 9;
const crest = start + going * count,
  high = doorB.y + count * riser;
const mouth = 9.31,
  R = 2.48,
  length = H * R;
const vertical = mouth + length,
  bend = vertical + 2.135,
  crown = bend + length;
const z0 = doorB.z - mouth,
  y0 = high + R,
  y1 = y0 + bend - vertical;
export const finish = crown + 2.52,
  put = -2.207;
export const stations = { start, crest, mouth, vertical, bend, crown, finish };
export const bankAt = (s) => clamp((s - mouth) / R, 0, H) + clamp((s - bend) / R, 0, H);
export const plumbAt = (s) => V(0, cos(bankAt(s)), sin(bankAt(s)));
export const forwardAt = (s) => V(0, sin(bankAt(s)), -cos(bankAt(s)));
export const inclined = (s) => s >= start && s < crest;
const slope = riser / going;
export const tread = (s) => doorB.y + riser * clamp(Math.floor((s - start) / going) + 1, 0, count);
// A shallow runout deflects the sphere sideways. At the return height it
// clears both the edge and the handrail; ordinary gravity does the rest.
export const offset = (s) => 0.947 * clamp((s - crown) / (finish - crown)) ** 2;
export function onStrip(s, x = 0, h = 0) {
  if (s < 0) return V(x, h, doorA.z - s);
  if (s < mouth) return V(x, doorB.y + clamp(s - start, 0, crest - start) * slope + h, doorB.z - s);
  if (s >= crown) return V(x, y1 + R - h, z0 + s - crown);
  if (s >= vertical && s < bend) return V(x, y0 + s - vertical, z0 - R + h);
  const a = bankAt(s);
  return V(x, (s < vertical ? y0 : y1) - (R - h) * cos(a), z0 - (R - h) * sin(a));
}
// Distance from the local floor measured along gravity, not world Y.
export const elevation = (p, s) => p.clone().sub(onStrip(s)).dot(plumbAt(s));
export function shoe(s, x) {
  const p = onStrip(s, x);
  if (inclined(s) && Math.abs(x) > 0.205) p.y = tread(s);
  return p;
}
// Parallel transport the eye and its inertia around both quarter-circles.
// Never pitch a free visitor just because the ramp has a slope.
export function advanceStrip(k, delta, velocity) {
  const s = k.ribbon,
    up = plumbAt(s);
  const height = clamp(elevation(k.p, s) + delta.dot(up), 0.172, 2.055);
  const x = clamp(k.p.x + delta.x, -1.068, 1.068);
  const ds = delta.dot(forwardAt(s));
  const next = clamp(s + ds, 0, finish - 0.09);
  const turn = Q(X, bankAt(next) - bankAt(s));
  k.q.premultiply(turn).normalize();
  velocity.applyQuaternion(turn);
  k.p.copy(onStrip(next, x, height));
  k.ribbon = next;
}
// Round the two changes of gradient over one ball diameter so there is
// neither a contact jump nor a discontinuous velocity at the end of a ramp.
const fillet = (s, w = 0.072) => (s < -w ? 0 : s > w ? s : (s + w) ** 2 / (4 * w));
export function track(s) {
  const k = clamp((s - start + 0.072) / 0.144) - clamp((s - crest + 0.072) / 0.144);
  const angle = bankAt(s) + Math.atan(k * slope);
  const p = onStrip(s, offset(s));
  if (s > 0 && s < mouth) p.y = doorB.y + (fillet(s - start) - fillet(s - crest)) * slope;
  const normal = V(0, cos(angle), sin(angle));
  const tangent = V((2 * 0.947 * clamp((s - crown) / 2.52)) / 2.52, sin(angle), -cos(angle));
  const scale = Math.hypot(1, k * slope) * tangent.length();
  // Thin wear strip sits flush with the first landing and its threshold.
  const lip =
    0.003 +
    0.009 * smooth(0.63, start, s) +
    0.0077 * (1 - smooth(0.19, 0.225, Math.abs(s))) +
    0.004 * (1 - smooth(0.022, 0.044, Math.abs(s + 2.11)));
  return { p: p.addScaledVector(normal, lip), normal, tangent: tangent.normalize(), scale };
}

const sides = [-1, 1];
const at = (s, x, h) => onStrip(s, x, h).toArray();
function link(c, a, b, x, h, radius, metal, n = 8) {
  const points = [];
  for (let i = 0; i <= n; i++) points.push(at(mix(a, b, i / n), x, h));
  c.line(points, radius, metal, 9);
}
// A curved stone bed dressed a block at a time. Narrow brass ledges
// overhang the black course; separate joints stay visible from below.
function stone(c, a, b, l, r, top, bottom, k, divisions, sweep = false) {
  c.id = c.rng();
  const p = (s, x, d) => at(s, x + (sweep ? offset(s) : 0), d);
  for (let i = 0; i < divisions; i++) {
    const m = mix(a, b, i / divisions),
      n = mix(a, b, (i + 1) / divisions);
    const A = p(m, l, top),
      B = p(m, r, top),
      C = p(n, r, top),
      D = p(n, l, top);
    const E = p(m, l, bottom),
      F = p(m, r, bottom),
      G = p(n, r, bottom),
      I = p(n, l, bottom);
    c.quad(A, B, C, D, k, null, [0.935, 0.936, 0.941, 0.94]);
    c.quad(I, G, F, E, k);
    c.quad(A, D, I, E, k);
    c.quad(B, F, G, C, k);
    if (!i) c.quad(A, E, F, B, k);
    if (i === divisions - 1) c.quad(C, G, I, D, k);
  }
}
function escarpment(c) {
  for (let i = 0; i < count; i++) {
    const s = start + (i + 0.5) * going,
      y = doorB.y + (i + 1) * riser;
    const z = doorB.z - s;
    for (const j of sides) {
      const x = j * 0.735;
      c.box(x, y - 0.127, z, 1.052, 0.254, going - 0.003, i === 3 ? LIME : WHITE, 0.009);
      c.box(x, y - 0.02, z + 0.156, 1.053, 0.027, 0.026, CALCITE, 0.006);
      c.box(x, y + 0.0005, z + 0.119, 1.038, 0.002, 0.006, BRASS);
      c.box(x, y - 0.083, z + 0.165, 1.034, 0.019, 0.012, ONYX, 0.002);
      c.box(j * 0.209, y - 0.091, z, 0.009, 0.185, going - 0.002, BRONZE, 0.002);
    }
  }
  stone(c, start, crest, -1.225, 1.225, -0.106, -0.268, INK, 1);
  const joints = [
    [crest, mouth, 9, 1],
    [mouth, vertical, 8, 7],
    [vertical, bend, 4, 1],
    [bend, crown, 8, 7],
    [crown, finish, 5, 2],
  ];
  let index = 0;
  for (const [a, b, N, n] of joints) {
    for (let j = 0; j < N; j++, index++) {
      const h = (b - a) / N,
        s = a + j * h,
        e = s + h;
      stone(c, s + 0.0016, e - 0.0016, -1.255, 1.255, 0, -0.295, index % 6 === 4 ? LIME : WHITE, n);
      for (const sign of sides) {
        const u = sign * 1.237;
        stone(c, s, e, u - 0.036, u + 0.036, -0.086, -0.221, ONYX, n);
        stone(c, s, e, u - 0.041, u + 0.041, -0.102, -0.11, BRASS, n);
      }
      if (index % 2 === 0)
        c.orient(onStrip(s + 0.064, 0, -0.292), Q(X, bankAt(s + 0.064)), () => {
          c.box(0, -0.035, 0, 2.456, 0.081, 0.117, BRONZE, 0.008);
          c.box(0, -0.077, 0, 2.355, 0.008, 0.012, BRASS);
        });
    }
  }
  for (const [a, b, ...rest] of [[start, crest, 8, 1], ...joints]) {
    const n = Math.max(8, rest[0] * rest[1] * 2);
    stone(c, a, b, -0.204, 0.204, 0.011, a < crest ? -0.174 : 0.001, INK, n, true);
    for (const j of sides) {
      const x = j * 0.194;
      stone(c, a, b, x - 0.006, x + 0.006, 0.013, 0.008, GOLD, n, true);
      const points = [];
      for (let i = 0; i <= n; i++) {
        const s = mix(a, b, i / n);
        points.push(at(s, offset(s) + j * 0.148, 0.016));
      }
      c.line(points, 0.0062, BRONZE, 7);
    }
  }
  // Brass disappears into the original lintel, and reappears in the
  // other chart. Do not bridge the identification in Euclidean space.
  for (const j of sides) {
    for (const [a, b] of [
      [put, -0.002],
      [0.002, start],
    ]) {
      const p = onStrip((a + b) / 2, j * 0.182);
      c.box(p.x, p.y + 0.004, p.z, 0.009, 0.004, b - a, BRASS, 0.001);
    }
  }
  for (let m = 0; m <= 80; m++) {
    const s = 1.139 + m * 0.25,
      f = m % 4 === 0;
    if (s > finish - 0.045) break;
    c.orient(onStrip(s, offset(s), 0.011), Q(X, bankAt(s) + (inclined(s) ? Math.atan(slope) : 0)), () => {
      for (const j of sides) {
        c.box(j * 0.159, 0.001, 0, f ? 0.051 : 0.022, 0.003, f ? 0.009 : 0.005, f ? GOLD : BRASS);
        if (f) c.drum(j * 0.112, 0.0002, 0, 0.0073, 0.002, TURNED, 0.0004, 10);
      }
    });
  }
}
function railings(c) {
  for (const j of sides) {
    const x = j * 1.19;
    // An open-ended spout. The right rail dies back before the ball's
    // path bends out over the pool.
    const end = j > 0 ? crown + 0.186 : finish - 0.154;
    const stops = [
      start + 0.161,
      start + 1.151,
      start + 2.141,
      crest,
      5.339,
      6.719,
      8.099,
      mouth,
      mouth + length / 3,
      mouth + (length * 2) / 3,
      vertical,
      bend,
      bend + length / 3,
      bend + (2 * length) / 3,
      crown,
      end,
    ];
    for (const [i, s] of stops.entries()) {
      const anch = Math.max(0, inclined(s) ? tread(s) - onStrip(s).y : 0);
      c.orient(onStrip(s, x), Q(X, bankAt(s)), () => {
        c.drum(0, anch - 0.002, 0, 0.058, 0.046, BRONZE, 0.005, 14);
        c.drum(0, 0.037 + anch, 0, 0.041, 0.039, BRASS, 0.003, 14);
        c.drum(0, 0.053 + anch, 0, 0.021, 0.809 - anch, BRONZE, 0.0015, 10);
        for (const h of [0.287, 0.803]) c.drum(0, h, 0, 0.03, 0.029, BRASS, 0.002, 10);
        c.ball(0, 0.862, 0, 0.044, 0.038, 0.044, TURNED, 12, 8);
        if (!i || i === stops.length - 1) {
          c.ball(0, 0.91, 0, 0.052, 0.049, 0.052, BRASS, 16, 10);
          c.drum(0, 0.946, 0, 0.021, 0.01, ONYX, 0.001, 12);
        }
      });
      if (!i) continue;
      const a = stops[i - 1];
      for (const h of [0.858, 0.301])
        link(
          c,
          a,
          s,
          x,
          h,
          h > 0.5 ? 0.029 : 0.009,
          h > 0.5 ? BRASS : BRONZE,
          bankAt(a) === bankAt(s) ? 1 : 12
        );
    }
  }
  // A thin soffit rib reads from the pool, without obscuring the return.
  for (const s of [mouth, vertical, bend, crown]) {
    c.orient(onStrip(s), Q(X, bankAt(s)), () => {
      for (const side of sides) {
        const x = 1.204 * side;
        c.box(x, -0.159, 0, 0.189, 0.372, 0.092, BRONZE, 0.011);
        c.rod([x + side * 0.106, -0.153, 0], [x, -0.153, 0], 0.056, BRASS, 16);
        c.rod([x + side * 0.109, -0.153, 0], [x, -0.153, 0], 0.028, ONYX, 12);
      }
    });
  }
}
export function fabricate(r) {
  const channel = build(r, 'The ogee • nines and the pitch of a falling body', (c) => {
    escarpment(c);
    railings(c);
  });
  r.shell = null;
  return channel;
}

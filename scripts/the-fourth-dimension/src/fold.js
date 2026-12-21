// The missing coordinate. Each architectural section is set into a
// different w-leaf. SO(4) followed by a central projection restricts to a
// homography on that leaf. We send that exact homography to the ordinary
// geometry and to its shadow pass: no screen-space bending, no dissolves.
import * as T from 'three';
import { V, X, Y, Z, Q, PI, H, TAU, sin, cos, clamp, mix, fade, ramp, smooth, path3, drip } from './math.js';
import { rotate4 } from './polytope.js';
import {
  LIME,
  WHITE,
  ONYX,
  INK,
  BRASS,
  BRONZE,
  GOLD,
  TRACE,
  LIQUID,
  SLATE,
  GLASS,
  LIGHT,
  build,
} from './craft.js';
import { inGate, portalFrame, tiles, column, arcade, astral, rail, both, ticks } from './ornament.js';
import { seam, restored, instrument } from './relics.js';
import { stairs } from './nave.js';
export const foldCenter = V(0, 5, 0),
  distance4 = 67;
export function leafMatrix(w, angle) {
  const d = distance4,
    s = 1 - w / d;
  const cols = [
    [s, 0, 0, 0],
    [0, s, 0, 0],
    [0, 0, s, 0],
    [0, 0, 0, w],
  ].map((p, i) => {
    const v = rotate4(p, angle);
    v[3] = (i === 3 ? 1 : 0) - v[3] / d;
    return v;
  });
  const p = foldCenter;
  return new T.Matrix4()
    .makeTranslation(p.x, p.y, p.z)
    .multiply(new T.Matrix4().fromArray(cols.flat()))
    .multiply(new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
}
export function actRotation(t) {
  const a = 1 - smooth(444, 464, t),
    b = fade(t, 501.07, 515, 519.4, 533);
  return [-0.75 * a + 0.532 * b, 0.484 * a + 0.188 * b, 0.288 * a - 0.243 * b];
}
const A = 4.27,
  B = 8.48,
  Z0 = 0.661;
// Back of a continuous chased metal inlay. Endpoints are shared by
// construction, including the vertical returns between adjacent treads.
export function tracePath() {
  const crack = seam(undefined, 185, 0.02, 31, 0.827);
  const ps = [
    V(-A - 0.409, 0.089, 1.265),
    V(-A - 0.418, 0.089, 1.046),
    V(-A - 0.418, 0.105, 0.936),
    V(-A - 0.413, 0.204, 0.891),
    V(-A - 0.403, 0.286, 0.819),
  ];
  for (const p of crack)
    if ((p.y * B) / 10 > 0.286 && (p.y * B) / 10 < B - 0.31)
      ps.push(V(-A + p.x, (p.y * B) / 10, p.z + 0.009));
  ps.push(
    V(-A + 0.199, B - 0.274, 0.839),
    V(-A + 0.15, B - 0.261, 1.024),
    V(-A + 0.134, B - 0.113, 1.031),
    V(-A + 0.063, B - 0.088, 1.034),
    V(-A + 0.018, B + 0.037, 1.035),
    V(-A, B + 0.037, 0.688)
  );
  for (let i = 0; i <= 112; i++) {
    const a = PI * (1 - i / 112);
    ps.push(V((A + 0.024) * cos(a), B + (A + 0.024) * sin(a), Z0 + 0.483 * smooth(0.4, 0.13, a)));
  }
  for (let i = 0; i < 18; i++) {
    const z = Z0 + ((6.01 - Z0) * (i + 1)) / 18 + 0.031;
    if (i === 0) {
      ps.push(V(A, B + 0.04, 1.177), V(A, B - B / 36 + 0.05, 1.177));
      continue;
    }
    ps.push(V(A, B - (i * B) / 36 + 0.036, z), V(A, B - ((i + 1) * B) / 36 + 0.036, z));
  }
  ps.push(V(A, B / 2 + 0.036, 6.42));
  for (let i = 0; i < 24; i++) {
    const x = A - (2 * A * (i + 1)) / 24 - 0.034;
    ps.push(V(x, B / 2 - (i * B) / 48 + 0.036, 6.42), V(x, B / 2 - ((i + 1) * B) / 48 + 0.036, 6.42));
  }
  ps.push(
    V(-A - 0.156, 0.034, 6.42),
    V(-A - 0.354, 0.039, 6.25),
    V(-A - 0.378, 0.037, 5.45),
    V(-A - 0.39, 0.037, 2.071),
    V(-A - 0.409, 0.046, 1.456),
    ps[0].clone()
  );
  return ps;
}
export const seamTrack = path3(tracePath());
export const trip = (t) => smooth(461, 501, t);
export function goldPoint(t) {
  return seamTrack.getPointAt(trip(t)).applyMatrix4(leafMatrix(0, actRotation(t)));
}
function knot(c) {
  restored(c, -A, 0, 0, B);
  column(c, A, 0, 0, 0.788, B, LIME, 54);
  arcade(c, 0, B, 0, A - 0.293, 1.037, 0.793, WHITE, 23);
  for (const s of both) {
    c.box(s * A, B - 0.078, 0, 1.91, 0.169, 1.98, INK, 0.009);
    c.box(s * A, B - 0.184, 0, 1.79, 0.053, 1.84, BRASS, 0.007);
    c.box(s * A, -0.277, 3.35, 2.293, 0.55, 8.899, ONYX, 0.028);
    c.box(s * A, -0.39, -2, 2.203, 0.739, 2.61, WHITE, 0.014);
  }
  for (let i = 0; i < 18; i++) {
    const d = (6.01 - Z0) / 18,
      z = Z0 + d * (i + 0.5),
      y = B - (i * B) / 36;
    c.box(A, y - 0.193, z, 2.071, 0.386, d + 0.012, i % 3 ? LIME : WHITE, 0.013);
    c.box(A, y - 0.22, z, 2.072, 0.024, d + 0.016, BRONZE);
  }
  for (let i = 0; i < 24; i++) {
    const w = (2 * A) / 24,
      x = A - w * (i + 0.5),
      y = B / 2 - (i * B) / 48;
    c.box(x, y - 0.157, 6.42, w + 0.016, 0.314, 1.91, WHITE, 0.014);
    c.box(x, y - 0.157, 6.42, w + 0.017, 0.025, 1.915, BRONZE);
  }
  c.box(A + 0.533, 4.08, 6.663, 1.048, 0.308, 1.334, LIME, 0.017);
  c.box(-A - 0.493, -0.066, 6.42, 0.964, 0.127, 1.91, INK, 0.01);
  c.box(0, -0.42, 6.42, 10.61, 0.719, 2.113, INK, 0.022);
  for (const x of [A, 1.31, -1.634]) {
    const y = ((x + A) * B) / (4 * A);
    column(c, x, 0, 6.49, 0.289, Math.max(0.92, y - 0.166), INK, 24);
  }
  c.line(tracePath(), 0.041, TRACE, 11);
  // The keystone is a second small representation of the 24-cell's axis.
  c.orient([0, B + A + 0.273, 0.604], Q(X, H), () => {
    c.drum(0, 0, 0, 0.241, 0.06, BRONZE, 0.008, 32);
    c.ring(0, 0.061, 0, 0.194, 0.008, GOLD);
    c.ball(0, 0.075, 0, 0.143, 0.098, 0.143, GLASS, 24);
  });
}
function wing(c) {
  for (let j = -2; j <= 2; j++) {
    const x = 6 * j;
    column(c, x, 0, 0, 0.765, 9.02, j % 2 ? WHITE : ONYX, 26);
    c.box(x, 9.36, 0, 1.988, 0.658, 1.871, LIME, 0.03);
    if (j < 2) arcade(c, x + 3, 9.517, 0, 2.542, 1.37, 0.501, LIME, 11);
  }
  c.box(0, -0.373, 0, 26.1, 0.741, 3.671, LIME, 0.033);
  c.box(0, -0.816, 0, 26.4, 0.146, 3.799, ONYX, 0.009);
  c.box(0, 12.865, 0, 26, 0.771, 1.76, LIME, 0.019);
  c.box(0, 13.316, 0, 26.3, 0.134, 1.827, BRASS, 0.009);
  for (const s of both) {
    c.box(0, 12.591, 0.896 * s, 26.095, 0.052, 0.157, INK, 0.006);
    c.box(0, 13.197, 0.896 * s, 26.095, 0.072, 0.157, BRONZE, 0.009);
    for (let j = -12; j <= 12; j++) {
      c.box(j * 1.018, 12.901, 0.891 * s, 1.005, 0.443, 0.103, j % 6 ? LIME : INK, 0.008);
      if (j % 6 === 0)
        c.orient([j * 1.018, 12.901, 0.947 * s], Q(X, s * H), () => {
          c.drum(0, 0, 0, 0.172, 0.022, BRONZE, 0.004, 16);
          c.drum(0, 0.022, 0, 0.128, 0.027, GOLD, 0.006, 16);
        });
    }
  }
}
function bath(c) {
  c.box(-12.295, -0.48, 0, 13.204, 0.805, 13.77, INK, 0.038);
  for (const s of both) {
    c.box(-12.32 + s * 3.66, -0.016, 0, 0.57, 0.19, 10.997, WHITE, 0.014);
    c.box(-12.32, -0.016, 5.25 * s, 6.876, 0.19, 0.488, WHITE, 0.014);
    c.box(-12.32 + s * 3.56, 0.083, 0, 0.027, 0.011, 10.46, BRASS);
  }
  c.box(-12.32, -0.079, 0, 6.816, 0.015, 10.064, LIQUID);
  c.local(-14.958, 0.075, 5.938, -0.326, () => boxRoom(c));
  c.box(-14.95, 0.008, 5.938, 3.1, 0.126, 1.439, WHITE, 0.011);
  c.local(-13.82, 0.79, -4.13, 0, () => instrument(c));
  c.rod([-13.82, 1.17, -4.13], [-13.82, 8.92, -4.13], 0.008, BRASS);
  c.box(-13.82, 9.064, -4.13, 8.24, 0.29, 0.641, WHITE, 0.016);
  c.local(-17.7, 0, 0, H, () => wing(c));
}
// The two returns of the cabinet: closed here, down to the same paired
// arcs, side gauge and shoulders that were measured in the court.
function boxRoom(c) {
  c.box(0, 1.341, 0, 2.308, 2.682, 0.641, WHITE, 0.014);
  c.box(0, 1.336, -0.326, 2.048, 2.611, 0.052, ONYX, 0.008);
  c.box(0, 2.771, 0, 2.378, 0.182, 0.707, WHITE, 0.016);
  c.box(0, 2.879, 0, 2.418, 0.041, 0.724, BRASS, 0.006);
  for (const s of both) {
    c.box(s * 0.472, 1.341, 0.34, 0.936, 2.618, 0.094, ONYX, 0.011);
    c.box(s * 0.987, 1.34, 0.351, 0.067, 2.681, 0.095, BRONZE, 0.004);
    for (let j = 0; j < 3; j++) {
      c.arch(
        0,
        1.34,
        0.391,
        0.44 + j * 0.064,
        0.455 + j * 0.064,
        0.012,
        s > 0 ? -H : H,
        s > 0 ? H : H + PI,
        BRASS,
        27
      );
      c.drum(s * 0.971, 0.262 + 0.985 * j, 0.413, 0.052, 0.189, BRASS, 0.007, 18);
      c.box(s * 1.155, 0.306 + 0.985 * j, 0, 0.025, 0.027, 0.611, BRONZE, 0.003);
    }
    for (const d of both) {
      c.box(s * 0.472 + d * 0.392, 1.341, 0.391, 0.016, 2.48, 0.012, BRASS);
      c.box(s * 0.472, 1.341 + d * 1.237, 0.391, 0.799, 0.016, 0.012, BRASS);
    }
    c.box(s * 1.158, 1.34, 0, 0.02, 2.372, 0.138, INK, 0.002);
    c.box(s * 1.171, 1.34, 0, 0.012, 2.357, 0.012, GOLD);
    c.rod([s * 0.128, 1.111, 0.534], [s * 0.128, 1.587, 0.534], 0.033, BRASS, 12);
    for (const y of [1.136, 1.566]) c.rod([s * 0.128, y, 0.377], [s * 0.128, y, 0.538], 0.032, BRONZE, 12);
  }
}
function transeptRoof(c) {
  // The same clerestory section as the nave. Leave every other caisson
  // open to the high sky. There is no solid box over the colonnade.
  c.local(0, 13.32, -9.167, H, () => {
    for (const sign of both) {
      c.box(sign * 2.649, 0.158, 0, 0.981, 0.368, 26.06, INK, 0.03);
      c.box(sign * 2.649, 0.387, 0, 1.119, 0.109, 26.152, WHITE, 0.013);
      c.box(sign * 2.649, 0.449, 0, 1.148, 0.042, 26.206, BRASS, 0.004);
      c.box(sign * 0.644, 3.03, 0, 0.111, 0.169, 26.197, BRONZE, 0.016);
      c.box(sign * 0.644, 3.136, 0, 0.079, 0.053, 26.259, GOLD, 0.011);
    }
    for (let i = -4; i <= 4; i++) {
      const z = i * 3.183;
      c.arch(0, 0.382, z, 2.256, 2.816, 0.352, 0, PI, WHITE, 28);
      for (const side of both) c.arch(0, 0.382, z + side * 0.188, 2.638, 2.687, 0.052, 0, PI, BRASS, 30);
      if (Math.abs(i) === 4) {
        c.arch(0, 0.382, z, 2.736, 2.954, 0.45, 0, PI, LIME, 29);
        c.arch(0, 1.37, z, 0.749, 0.886, 0.231, 0, TAU, BRONZE, 40);
        c.arch(0, 1.37, z, 0.769, 0.809, 0.25, 0, TAU, GOLD, 40);
        for (let j = 0; j < 20; j++) {
          const a = (j * TAU) / 20;
          c.rod(
            [0.87 * sin(a), 1.37 + 0.87 * cos(a), z],
            [1.05 * sin(a), 1.37 + 1.05 * cos(a), z],
            0.029,
            BRASS,
            6
          );
        }
      }
      if (i === 4) break;
      for (let j = 0; j < 6; j++) {
        const a = 0.005 + j * 0.222;
        c.arch(0, 0.382, z + 1.592, 2.438, 2.692, 2.957, a, a + 0.218, LIME, 4);
        c.arch(0, 0.382, z + 1.592, 2.438, 2.692, 2.957, PI - a - 0.218, PI - a, LIME, 4);
      }
    }
  });
}
function wallPlan(c) {
  for (const sign of both)
    c.orient([16.276 + sign * 0.32, 7.71, 0], Q(Z, -sign * H), () => {
      const r = 4.676;
      for (const [a, k] of [
        [1, BRASS],
        [0.985, BRONZE],
        [0.864, BRASS],
        [0.833, BRASS],
      ])
        c.ring(0, 0, 0, r * a, 0.031, k, 98, 6);
      ticks(c, 0, 0, 0, r * 0.962, 96, 0.079, BRASS);
      for (let j = 0; j < 4; j++)
        c.local(0, 0.009, 0, H * j, () => {
          for (const s of [1.37, 2.74]) c.box(0, 0, s, 2 * s, 0.061, 0.051, BRASS);
          c.rod([1.37, 0, 1.37], [2.74, 0, 2.74], 0.039, GOLD, 8);
          for (let k = -5; k <= 5; k++) c.box(k * 0.228, 0, 2.051, 0.016, 0.022, 1.315, BRONZE);
        });
      astral(c, 0, 0.03, 0, 0.982);
    });
}
function meridian(c) {
  // The same divided circle as the dial in the court, enlarged to an
  // architectural scale. It is not billboarded. You can fly around it.
  const q = Q(Y, -0.476).multiply(Q(X, -0.327));
  c.orient([8.915, -8.044, -17.113], q, () => {
    c.arch(0, 0, 0, 26.442, 26.787, 0.29, 0, TAU, BRONZE, 256);
    c.arch(0, 0, 0.121, 26.469, 26.736, 0.07, 0, TAU, BRASS, 256);
    c.arch(0, 0, -0.019, 27.446, 27.51, 0.122, 0, TAU, GOLD, 256);
    c.arch(0, 0, -0.122, 25.675, 25.742, 0.109, 0, TAU, BRASS, 256);
    for (let j = 0; j < 144; j++)
      c.orient([0, 0, 0], Q(Z, (j * TAU) / 144), () => {
        const len = j % 6 === 0 ? 1.724 : j % 3 === 0 ? 0.809 : 0.227;
        c.box(0, 26.478 - len * 0.486, 0.004, j % 6 ? 0.047 : 0.106, len, 0.083, BRASS);
        if (j % 6 === 0) {
          c.box(0, 27.093, 0, 0.113, 0.838, 0.26, BRONZE);
          c.orient([0, 26.595, 0.039], Q(X, H), () => {
            c.drum(0, -0.213, 0, 0.369, 0.388, INK, 0.008, 20);
            c.ring(0, 0.184, 0, 0.323, 0.026, BRASS, 24);
            c.ball(0, 0.219, 0, 0.149, 0.071, 0.149, j % 36 ? BRASS : GLASS, 16);
          });
        }
      });
  });
}
function backOfAtlas(c, g) {
  inGate(c, g, () => {
    // The reverse face is as carefully registered as the figure on the floor.
    const w = g.width * 0.5,
      h = g.height * 0.5;
    c.box(0, h, -0.441, 2 * w, 2 * h, 0.069, ONYX, 0.017);
    for (const s of both) {
      c.box(s * (w - 0.114), h, -0.479, 0.034, 2 * h - 0.226, 0.02, BRASS, 0.005);
      c.box(0, h + s * (h - 0.114), -0.479, 2 * w - 0.226, 0.032, 0.02, BRASS, 0.005);
    }
    c.orient([0, h, -0.48], Q(X, -H), () => {
      c.drum(0, 0, 0, w * 0.797, 0.074, INK, 0.01, 64);
      for (const d of [0.813, 0.777, 0.618, 0.386, 0.36]) c.ring(0, 0.078, 0, w * d, 0.024, BRASS, 96);
      ticks(c, 0, 0.082, 0, w * 0.753, 96, 0.093, BRASS);
      for (let i = 0; i < 8; i++)
        c.local(0, 0.101, 0, (i * PI) / 4, () => {
          const a = w * 0.256,
            b = w * 0.418;
          c.rod([a, 0, a], [b, 0, b], 0.022, BRASS, 7);
          for (const r of [a, b]) c.rod([-r, 0, r], [r, 0, r], 0.017, BRASS, 7);
        });
      c.ball(0, 0.118, 0, w * 0.125, 0.17, w * 0.125, GLASS, 22);
    });
  });
}
export function fold(r, g) {
  r.leaves4 = [];
  const leaf = (w, title, fn) => {
    const m = build(r, title, fn);
    m.matrixAutoUpdate = false;
    m.frustumCulled = false;
    r.leaves4.push({ w, m });
    return m;
  };
  leaf(0, 'The knot', knot);
  leaf(-8.9, 'The pool remembered', bath);
  leaf(11.31, 'Up became west', (c) => {
    c.orient([15.96, 7.71, 0], Q(Z, H), () => c.local(0, 0, 18, 0, () => stairs(c, false)));
    c.box(16.266, 7.71, 0, 0.572, 11.92, 10.31, INK, 0.065);
    c.box(16.532, 7.71, 0, 0.102, 12.36, 10.77, WHITE, 0.016);
    wallPlan(c);
    for (const s of both) column(c, 16.18, 0, s * 4.68, 0.47, 13.66, LIME, 26);
  });
  leaf(-14.8, 'Long transept', (c) => {
    c.local(0, 0.033, -6.52, 0, () => wing(c));
    c.local(0, 0.033, -11.815, 0, () => wing(c));
    transeptRoof(c);
  });
  leaf(17.8, 'The other elevation', (c) => {
    c.orient([0.3, 15.94, -15.211], Q(Z, PI), () => c.local(0, 0, 0, H, () => wing(c)));
    c.local(-0.2, 15.835, -14.202, H, () => {
      c.box(0, 0.031, 0, 19.77, 0.31, 3.51, WHITE, 0.023);
      rail(c, [-8, 0.193, -1.52], [8, 0.193, -1.52], 9);
    });
    c.local(3.2, 15.74, -16.42, -0.23, () => boxRoom(c));
  });
  leaf(-3.4, 'Chapel of the cabinet', (c) => {
    c.local(8.94, 0, 4.84, -0.47, () => boxRoom(c));
    c.box(9.45, -0.36, 2.48, 8.94, 0.719, 9.84, LIME, 0.04);
    c.box(9.45, -0.837, 2.48, 9.19, 0.229, 10.021, INK, 0.022);
    for (const x of [6.23, 12.91]) column(c, x, -7.19, 4.864, 0.52, 6.3, LIME, 24);
  });
  leaf(5.17, 'Suspended cloister', (c) => {
    c.orient([0, -0.986, -3.11], Q(Z, PI), () => wing(c));
    for (const s of both) c.local(8.93 * s, -14.62, 0.39, H, () => wing(c));
    c.box(0, -15.35, 0, 25.031, 0.92, 16.4, INK, 0.076);
    for (const s of both) {
      c.box(s * 12.544, -15.22, 0, 0.069, 0.103, 16.404, BRASS, 0.016);
      c.box(0, -15.22, s * 8.233, 25.063, 0.103, 0.069, BRASS, 0.016);
    }
    c.box(0, -16, 0, 25.368, 0.36, 16.647, WHITE, 0.04);
    c.orient([0, -15.919, 0], Q(X, PI), () => astral(c, 0, 0.276, 0, 6.33));
  });
  build(r, 'The graduated circle', meridian, { cast: false });
  build(r, 'The fixed axes', (c) => {
    for (const s of both) {
      c.box(5.927 * s, -0.384, 6.893, 4.447, 0.725, 2.118, INK, 0.031);
      c.box(5.927 * s, -0.793, 6.893, 4.522, 0.093, 2.224, BRASS, 0.014);
      c.box(4.31 * s, -0.369, -4.661, 2.063, 0.704, 4.042, WHITE, 0.032);
      c.box(4.31 * s, -0.799, -4.661, 2.161, 0.153, 4.184, INK, 0.011);
    }
    c.box(0, -0.478, 7.996, 10.012, 0.881, 0.924, INK, 0.034);
    for (const gate of r.gates) {
      portalFrame(c, gate, INK, false);
      backOfAtlas(c, gate);
    }
    c.box(0, -0.481, 10.78, 6.82, 0.927, 6.832, LIME, 0.038);
    c.box(0, -1.032, 10.78, 7.21, 0.197, 6.981, ONYX, 0.036);
    c.box(-8.94, -0.442, -6.79, 4.97, 0.859, 11.971, LIME, 0.023);
    c.box(-8.94, -0.963, -6.79, 5.12, 0.169, 12.172, INK, 0.013);
    for (const s of both) {
      rail(c, [s * 3.287, 0, 7.51], [s * 3.287, 0, 12.097], 4);
      c.box(-8.94 + s * 2.38, 0.005, -6.62, 0.026, 0.019, 10.496, BRONZE);
    }
  });
}
export function unfold(r, t, angle = actRotation(t)) {
  const key = angle.join(',');
  if (r.fourthKey !== key) {
    for (const { w, m } of r.leaves4) {
      m.matrix.copy(leafMatrix(w, angle));
      m.matrixWorldNeedsUpdate = true;
    }
    r.fourthKey = key;
    r.fourthAngles = angle;
  }
  r.u.uTrace.value = trip(t);
  if (r.u.uSource) r.u.uSource.value.copy(seamTrack.getPointAt(trip(t))).applyMatrix4(r.leaves4[0].m.matrix);
}

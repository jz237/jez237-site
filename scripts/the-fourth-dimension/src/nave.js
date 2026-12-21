import * as T from 'three';
import { V, X, Y, Q, PI, H, cos, sin, smooth, clamp, mod } from './math.js';
import { build, LIME, WHITE, ONYX, INK, BRASS, BRONZE, LIQUID } from './craft.js';
import { column, arcade, portalFrame, tiles, rail, spindle, astral, inGate, both, ticks } from './ornament.js';
import { arris } from './lapidary.js';
import { chipped, instrument } from './relics.js';
import { stairM, stepHeight, stairsZ, stairTop } from './gates.js';
export const rise = stepHeight / 12;
export function stairHeight(p, est = 0) {
  let y = 0;
  for (let f = 0; f < 4; f++) {
    const a = p.clone().applyMatrix4(stairM(f).invert());
    if (a.x < -4.82 || a.x > -2.38 || Math.abs(a.z) > 4.82) continue;
    const h = f * stepHeight + clamp(Math.ceil((2.4 - a.z) / 0.4), 0, 12) * rise;
    if (h > est + 0.51) continue;
    if (h > y) y = h;
  }
  return y;
}
function worn(c, z, y, i) {
  const fn = (x) =>
    -0.0127 * Math.exp(-((x / 0.46) ** 2)) - 0.003 * Math.cos(17 * x + i * 4) * Math.exp(-x * x * 2.45);
  const u = 18,
    front = z + 0.204,
    back = z - 0.201;
  for (let j = 0; j < u; j++) {
    const x = -4.8 + (2.4 * j) / u,
      t = x + 2.4 / u,
      a = fn(x + 3.6) + y,
      b = fn(t + 3.6) + y;
    c.quad([x, a, front - 0.017], [t, b, front - 0.017], [t, y, back], [x, y, back], WHITE);
    c.quad([x, a - 0.019, front], [t, b - 0.019, front], [t, b, front - 0.017], [x, a, front - 0.017], WHITE);
    c.quad([x, y - 0.112, front], [t, y - 0.112, front], [t, b - 0.019, front], [x, a - 0.019, front], LIME);
  }
  c.box(-3.6, y - 0.145, z, 2.398, 0.098, 0.403, INK, 0.006);
  for (const s of both) {
    c.box(-3.6 + 1.192 * s, y - 0.064, z, 0.016, 0.114, 0.405, LIME);
    c.box(-3.6 + 0.99 * s, y + 0.001, z, 0.018, 0.004, 0.396, BRASS);
  }
  c.box(-3.6, y - 0.127, z + 0.202, 2.286, 0.011, 0.005, BRASS);
}
export function stairs(c, fine = true) {
  for (let f = 0; f < 4; f++)
    c.turn(stairM(f), () => {
      // Four landings are real slabs, not reprojections of one mesh.
      if (f !== 0) {
        c.box(-3.6, -0.119, 3.6, 2.401, 0.234, 2.403, WHITE, 0.015);
        c.box(-3.6, -0.276, 3.6, 2.416, 0.092, 2.416, INK, 0.009);
        c.box(-3.6, -0.348, 3.6, 2.342, 0.058, 2.342, BRASS, 0.004);
      }
      for (let j = 0; j < 12; j++) {
        const z = 2.2 - 0.4 * j,
          y = (j + 1) * rise;
        if (j === 0 && f === 0) chipped(c, -3.6, y, z, 2.39, 0.406, 0.221, fine);
        else if (fine && ((j === 5 && f === 0) || (j === 8 && f === 2))) {
          arris(c, -3.6, y, z + 0.201, 2.393, 0.401, 0.118, 313 + j + f * 74, WHITE, 1.051);
          c.box(-3.6, y - 0.15, z, 2.398, 0.091, 0.403, INK, 0.006);
          for (const sign of both) c.box(-3.6 + sign * 0.99, y + 0.001, z, 0.018, 0.004, 0.396, BRASS);
        } else if (fine) worn(c, z, y, j + f * 33);
        else c.box(-3.6, y - 0.105, z, 2.393, 0.21, 0.401, WHITE, 0.014);
      }
      for (const s of both) {
        const x = -3.6 + s * 1.111;
        // Two interrupted runs leave the landing free for turning and walking back.
        rail(c, [x, 0.151, 2.327], [x, 2.039, -2.225], 5, 0.839);
        c.rod([x, -0.116, 2.369], [x, 1.777, -2.229], 0.109, INK, 9);
        c.rod([x, -0.187, 2.376], [x, 1.708, -2.219], 0.072, BRASS, 8);
      }
      c.rod([-4.72, 2.877, -2.221], [-4.72, 2.877, -4.719], 0.043, BRASS);
      c.rod([-4.72, 2.877, -4.719], [-2.272, 2.877, -4.719], 0.043, BRASS);
      spindle(c, -4.72, 2.038, -4.719, 0.839);
      for (let j = 0; j < 4; j++) c.box(-4.71, 2.012, -2.62 - 0.596 * j, 0.225, 0.106, 0.064, BRONZE, 0.009);
    });
  // The outer run is a narrow brass double rail. Its open side lets an
  // observer below see the same marked sphere emerge above the stair.
  for (let i = 1; i < 12; i++) {
    const x = -2.4 + i * 0.4,
      y = stairTop - i * rise,
      z = -13.066;
    for (const d of [-0.05, 0.05]) {
      c.rod([x, y - 0.018, z + d], [x + 0.4, y - 0.018, z + d], 0.0094, BRASS, 8);
      c.rod([x + 0.398, y - 0.018, z + d], [x + 0.398, y - rise - 0.018, z + d], 0.0094, BRASS, 8);
    }
    c.rod([x + 0.18, y - 0.031, z + 0.07], [x + 0.18, y - 0.031, z - 0.264], 0.014, BRONZE, 8);
    c.rod([x + 0.18, y - 0.031, z + 0.023], [x + 0.18, y - 0.147, z - 0.24], 0.009, BRONZE, 7);
  }
  for (const s of both)
    c.line(
      [
        [2.382, 6.1, -13.066 + 0.05 * s],
        [2.571, 6.1, -13.1 + 0.05 * s],
        [3.042, 6.1, -13.408 + 0.05 * s],
      ],
      0.012,
      BRASS,
      8
    );
  // Two cheeks and the socket of the escapement on the landing.
  for (const s of both) {
    c.rod(
      [-3.227 + s * 0.163, stepHeight, -21.112],
      [-3.227 + s * 0.163, stepHeight + 0.395, -21.112],
      0.03,
      BRONZE,
      14
    );
    c.ball(-3.227 + s * 0.163, stepHeight + 0.449, -21.112, 0.058, 0.058, 0.058, BRASS, 16);
    c.drum(-3.227 + s * 0.163, stepHeight, -21.112, 0.072, 0.027, BRASS, 0.004, 20);
  }
  c.box(-3.227, stepHeight + 0.013, -20.858, 0.493, 0.026, 0.646, BRONZE, 0.007);
  c.box(-3.227, stepHeight + 0.021, -20.871, 0.36, 0.019, 0.57, INK, 0.006);
  c.box(-3.6, stairTop - 0.133, stairsZ + 3.6, 2.4, 0.266, 2.4, WHITE, 0.015);
  c.box(-3.6, stairTop - 0.325, stairsZ + 3.6, 2.449, 0.12, 2.477, INK, 0.017);
}
export const bank = (x) => H * smooth(4.75, 10.6, x);
// Coordinates in the rolled cloister. h is height above local walking plane;
// l measures the width across it, and stays horizontal to the occupant.
export function turnPoint(x, h = 1.57, l = 0) {
  const a = bank(x);
  return V(x, 2.2 + (h - 2.2) * cos(a) - l * sin(a), stairsZ + (h - 2.2) * sin(a) + l * cos(a));
}
export function gravityAt(id, p) {
  if (id === 'N' && p.x > 4.7 && p.x < 11.65 && Math.abs(p.z - stairsZ) < 2.87 && p.y < 5.05)
    return V(0, cos(bank(p.x)), sin(bank(p.x)));
  return Y.clone();
}
function cloister(r, g) {
  build(r, 'The return bearing', (c) => {
    for (let i = 0; i < 38; i++) {
      const x = 4.712 + (i * (11 - 4.712)) / 38,
        b = 4.712 + ((i + 1) * (11 - 4.712)) / 38;
      for (const [u, v, k] of [
        [-2.2, -1.85, ONYX],
        [-1.85, -1.793, BRASS],
        [-1.793, 0, LIME],
        [0, 1.793, WHITE],
        [1.793, 1.85, BRASS],
        [1.85, 2.2, ONYX],
      ]) {
        const a = turnPoint(x, 0.016, u).toArray(),
          d = turnPoint(x, 0.016, v).toArray(),
          e = turnPoint(b, 0.016, v).toArray(),
          f = turnPoint(b, 0.016, u).toArray();
        c.tri(a, d, f, k);
        c.tri(d, e, f, k);
      }
      if (i % 3 === 0) c.rod(turnPoint(x, 0.016, -1.85), turnPoint(x, 0.016, 1.85), 0.007, BRONZE, 6);
    }
    for (const s of both) {
      for (let i = 0; i < 9; i++) {
        const x = 4.8 + i * 0.72;
        c.rod(turnPoint(x, 0, s * 2.11), turnPoint(x, 0.789, s * 2.11), 0.018, BRONZE, 9);
      }
      for (const h of [0.1, 0.795])
        c.line(
          Array.from({ length: 52 }, (_, i) => turnPoint(4.71 + (i * 6.31) / 51, h, s * 2.11)),
          h > 0.12 ? 0.034 : 0.046,
          BRASS,
          11
        );
    }
    for (const x of [5.08, 7.73, 10.49]) {
      c.orient(turnPoint(x, 0), Q(X, bank(x)), () => {
        c.local(0, 0, 0, -H, () => {
          for (const s of both) column(c, s * 2.2, 0, 0, 0.142, 3.965, INK, 24);
          c.box(0, 4, 0, 4.67, 0.178, 0.31, ONYX, 0.018);
          c.box(0, 3.897, 0, 4.425, 0.024, 0.332, BRASS, 0.005);
          c.rod([1.6, 3.949, 0], [1.6, 1.57, 0], 0.006, BRONZE);
          c.local(1.6, 1.239, 0, 0, () => instrument(c));
          c.drum(-1.58, 0.012, 0, 0.323, 0.122, ONYX, 0.02, 40);
          c.ring(-1.58, 0.135, 0, 0.287, 0.019, BRASS, 48);
          c.drum(-1.58, 0.126, 0, 0.266, 0.012, LIQUID, 0.001, 32);
          c.drum(-1.58, 3.796, 0, 0.062, 0.161, BRASS, 0.006, 18);
        });
      });
    }
    portalFrame(c, g.hinge, ONYX);
    inGate(c, g.hinge, () => c.box(0, 2.2, -0.42, 4.48, 4.482, 0.04, INK));
  });
  r.plummets = [5.08, 7.73, 10.49].map((x, j) => {
    const m = build(r, 'Local falling water ' + j, (c) => c.ball(0, 0, 0, 0.04, 0.058, 0.04, LIQUID, 18), {
      cast: false,
    });
    m.quaternion.copy(Q(X, bank(x)));
    return { x, m };
  });
}
export function fall(r, t) {
  r.plummets.forEach(({ x, m }, i) => {
    const f = mod(t * 0.6 + i / 3, 1);
    m.position.copy(turnPoint(x, 3.77 - f * f * 3.596, -1.58));
    m.scale.setScalar(0.46 + 0.52 * smooth(0, 0.21, f));
  });
}
export function nave(r, g) {
  build(r, 'Processional floor', (c) => {
    for (const s of both) {
      const span = (a, b) => (s === 1 ? [a, b] : [-b, -a]);
      tiles(c, ...span(0, 5.16), -45, 40, 0, 1.72, 2.13, LIME, 0.01);
      tiles(c, ...span(5.16, 6.81), -45, 40, 0, 1.65, 1.882, INK, 0.009);
      tiles(c, ...span(6.81, 16.3), -45, 40, 0, 2.39, 2.45, LIME, 0.009);
      for (const x of [5.12, 5.35, 6.62, 6.83]) c.box(s * x, 0.002, -2.5, 0.024, 0.005, 85, BRASS);
      c.box(s * 0.146, 0.002, -2.5, 0.023, 0.005, 85, BRONZE);
    }
    for (let z = -40; z < 37; z += 8) c.box(0, 0.004, z, 0.484, 0.009, 0.035, BRONZE);
    astral(c, 0, 0.013, 15.6, 3.57);
    c.drum(0, 0.005, stairsZ, 2.289, 0.097, ONYX, 0.021, 88);
    astral(c, 0, 0.113, stairsZ, 2.198);
  });
  for (const s of both)
    build(r, 'Rhythm ' + s, (c) => {
      for (let i = 0; i < 11; i++) {
        const z = -38 + i * 8,
          x = s * 8.84;
        column(c, x, 0, z, 1.03, 12.04, i % 3 === 1 ? INK : LIME, 32);
        r.solids.push({ x, z, r: 1.035, h: 13 });
        c.box(x, 15.11, z, 1.758, 6.16, 1.81, WHITE, 0.039);
        c.box(x, 18.43, z, 2.171, 0.452, 2.34, LIME, 0.019);
        if (i < 10) c.local(x, 12.04, z + 4, H, () => arcade(c, 0, 0, 0, 3.12, 1.713, 0.781, LIME, 11));
        // Heavy transverse ribs, split barrel and caisson reveals.
        if (i < 10) {
          c.arch(0, 18.61, z, 8.19, 8.853, 0.847, s === 1 ? 0 : H, s === 1 ? H : PI, WHITE, 18);
          c.arch(0, 18.61, z, 8.913, 9.44, 7.26, s === 1 ? 0 : H * 1.14, s === 1 ? H * 0.86 : PI, LIME, 18);
        }
        for (let j = 0; j < 3; j++) c.box(s * 16.1, 3.54 + j * 6.997, z, 1.27, 6.999, 2.416, LIME, 0.034);
        c.box(s * 16.013, 2.294, z, 1.36, 4.59, 8.005, INK, 0.012);
        c.box(s * 16, 4.78, z, 1.42, 0.395, 8.03, BRASS, 0.016);
        if (i < 10)
          for (let j = 0; j < 3; j++) c.box(s * 16.14, 11.62, z + 2.52 + j * 1.491, 0.38, 13.49, 0.126, BRONZE);
        c.box(s * 12.18, 17.93, z, 8.5, 0.72, 1.157, LIME, 0.046);
        if (i < 10) c.box(s * 12.283, 18.47, z, 7.9, 0.45, 5.98, LIME, 0.024);
        if (i % 2 === 0) {
          for (let j = 0; j < 4; j++)
            c.box(s * 13.09, (j + 0.5) * 0.23, z, 3.895 - j * 0.406, 0.23, 5.4 - j * 0.406, WHITE, 0.013);
          c.drum(s * 13.12, 0.915, z, 1.09, 0.355, INK, 0.03, 32);
          column(c, s * 13.12, 1.27, z, 0.484, 7.56, ONYX, 32);
        }
      }
      c.box(s * 8.84, 17.109, -2.54, 2.05, 2.98, 85, WHITE, 0.035);
      c.box(s * 8.84, 15.796, -2.54, 2.192, 0.204, 85, BRONZE);
      c.box(s * 8.84, 17.96, -2.54, 2.361, 0.438, 85, LIME, 0.027);
      c.box(s * 2.033, 27.311, -0.18, 0.425, 1.221, 81.245, LIME, 0.019);
      for (const z of [-40.53, 40.03]) {
        c.arch(0, 18.61, z, 8.16, 9.526, 0.76, s === 1 ? 0 : H, s === 1 ? H : PI, WHITE, 20);
        c.arch(
          0,
          18.61,
          z + (z < 0 ? 0.393 : -0.393),
          8.441,
          8.512,
          0.055,
          s === 1 ? 0 : H,
          s === 1 ? H : PI,
          BRONZE,
          20
        );
        c.box(s * 8.84, 12.597, z, 1.71, 12.03, 1.32, LIME, 0.019);
        c.box(s * 8.84, 3.327, z, 1.964, 6.654, 1.49, INK, 0.013);
      }
      c.box(s * 16.07, 20.31, -2.5, 1.73, 5.6, 85, LIME, 0.019);
    });
  build(r, 'Nave apse', (c) => {
    // The tiny return aperture has a clear destination, not a fake panel.
    portalFrame(c, g.keyhole, ONYX);
    // Oblique receiving niche: sight down the long axis of the nave from
    // *beside* the thin stone case, with no lens shift or flattened view.
    inGate(c, g.keyhole, (c, w, h) => {
      c.box(0, 1.508, -0.534, 3.078, 3.016, 0.259, INK, 0.017);
      for (const s of both) {
        c.box(s * 1.586, 1.62, -0.076, 0.249, 3.24, 1.17, WHITE, 0.016);
        c.box(s * 1.59, 1.62, 0.517, 0.018, 3.221, 0.021, BRASS, 0.003);
        c.box(s * 1.573, 0.17, -0.062, 0.405, 0.34, 1.321, INK, 0.013);
      }
      c.box(0, 3.341, -0.078, 3.64, 0.225, 1.329, WHITE, 0.012);
      c.box(0, 3.471, -0.078, 3.496, 0.036, 1.24, BRASS, 0.002);
    });
    c.box(0, 1.627, 39.712, 2.729, 3.254, 1.3, INK);
    for (const s of both) {
      c.box(s * 8.75, 12.3, 39.729, 15.28, 24.6, 1.31, LIME);
      c.box(s * 10.31, 10.649, -44.14, 12.37, 21.3, 1.66, INK);
      column(c, s * 4.334, 0, -42, 0.93, 15, LIME, 28);
      c.box(s * 3.553, 10.987, 39.026, 1.31, 21.98, 1.39, ONYX, 0.02);
    }
    c.box(0, 13.961, 39.712, 3.22, 21.37, 1.3, LIME);
    c.box(0, 3.93, -44.23, 8.45, 7.86, 1.293, LIME);
    arcade(c, 0, 15, -42, 3.69, 1.8, 0.98, WHITE, 17);
    c.orient([0, 11.54, -42.3], Q(X, H), () => {
      c.ring(0, 0, 0, 2.704, 0.044, BRASS, 100);
      c.ring(0, 0, 0, 2.544, 0.024, BRASS, 100);
      ticks(c, 0, 0.002, 0, 2.667, 84, 0.14, BRASS);
    });
  });
  build(r, 'The stair', (c) => {
    stairs(c);
    portalFrame(c, g.foot, INK, false);
    portalFrame(c, g.crown, INK, false);
    for (const [x, z, h] of [
      [-4.34, -4.34, 2.04],
      [4.34, -4.34, 4.08],
      [4.34, 4.34, 6.12],
      [-4.34, 4.34, 8.16],
    ]) {
      column(c, x, 0, z + stairsZ, 0.34, h - 0.27, ONYX, 28);
    }
  });
  cloister(r, g);
}

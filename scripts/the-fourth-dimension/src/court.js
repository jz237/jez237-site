import * as T from 'three';
import { V, X, Y, Q, PI, H, sin, cos, clamp, atan2, smooth, drip, pin, spire, capY } from './math.js';
import { LIME, INK, BRASS, GOLD, JOINT, WHITE, BRONZE, ONYX, SLATE, ENAMEL, build } from './craft.js';
import { inGate, portalFrame, column, arcade, rail, tiles, both, astral, ticks } from './ornament.js';
import { arris, bearing } from './lapidary.js';
import { chipped, restored, makeBob, atelier } from './relics.js';

function surround(c) {
  // Straight galleries, individually bedded stones, brass direction strips.
  for (const sign of both) {
    const xx = (a, b) => (sign === 1 ? [a, b] : [-b, -a]);
    tiles(c, ...xx(4, 13.4), -15.7, 15.7, 0, 1.564, 1.56, LIME, 0.009);
    tiles(c, -4, 4, ...xx(5.7, 15.7), 0, 1.6, 1.43, INK, 0.009);
    tiles(c, ...xx(3.4, 4), -5.7, 5.7, 0, 0.61, 1.425, WHITE, 0.011);
    if (sign > 0) {
      // The coping opposite the chipped step has its own, unrelated
      // losses. A matching moulding, not a repeated chip.
      for (let i = -2; i <= 2; i++) {
        if (i === -1 || i === 1)
          c.local(i * 1.36, 0, 5.1, PI, () =>
            arris(c, 0, 0, 0, 1.353, 0.592, 0.244, 101 + 7 * i, WHITE, i === 1 ? 0.82 : 1.22)
          );
        else c.box(i * 1.36, -0.122, 5.4, 1.351, 0.244, 0.593, WHITE, 0.006);
      }
    } else {
      tiles(c, -3.4, -0.97, -5.7, -5.1, 0, 1.22, 0.6, WHITE);
      tiles(c, 0.97, 3.4, -5.7, -5.1, 0, 1.22, 0.6, WHITE);
      chipped(c, 0, 0, -5.4, 1.934, 0.596, 0.32);
    }
    c.box(sign * 4.068, 0.001, 0, 0.116, 0.004, 11.44, INK);
    c.box(sign * 4.069, 0.004, 0, 0.015, 0.003, 11.49, BRASS);
    c.box(sign * 3.565, 0.002, 0, 0.018, 0.003, 11.04, BRASS);
    c.box(0, 0.002, sign * 5.49, 7.14, 0.004, 0.018, BRASS);
    for (let j = -7; j <= 7; j++) c.box(sign * 7.132, 0.003, j * 1.58, 0.023, 0.004, 1.576, BRONZE);
    c.box(sign * 3.399, -0.28, 0, 0.075, 0.55, 10.2, INK);
    if (sign > 0) c.box(0, -0.28, 5.111, 6.8, 0.55, 0.075, INK);
    else {
      for (const s of both) c.box(s * 2.184, -0.28, -5.111, 2.432, 0.55, 0.075, INK);
      c.box(0, -0.433, -5.152, 1.935, 0.244, 0.075, INK);
    }
    c.box(sign * 3.354, -0.127, 0, 0.018, 0.026, 10.176, BRASS);
    c.box(0, -0.127, sign * 5.069, 6.715, 0.026, 0.018, BRASS);
    for (const s of both) {
      c.local(sign * 3.73, 0.006, s * 5.43, PI * 0.25, () => {
        c.box(0, 0, 0, 0.262, 0.007, 0.262, ONYX, 0.002);
        c.box(0, 0.004, 0, 0.218, 0.004, 0.218, BRASS, 0.001);
        c.box(0, 0.006, 0, 0.189, 0.004, 0.189, INK);
        c.box(0, 0.009, 0, 0.078, 0.004, 0.078, BRASS);
      });
    }
  }
  c.box(0, -0.596, 0, 6.98, 0.102, 10.44, INK);
  for (let i = 0; i < 4; i++)
    c.box(0, -0.198 - i * 0.086, -4.974 + i * 0.175, 2.74, 0.108, 0.364, i === 0 ? LIME : SLATE, 0.012);
}
function buttress(c, x, y, z) {
  c.box(x, y + 3.6, z, 1.39, 7.21, 1.46, LIME, 0.025);
  c.box(x, y + 0.29, z, 1.79, 0.58, 1.83, INK, 0.021);
  c.box(x, y + 0.622, z, 1.647, 0.076, 1.75, BRONZE, 0.01);
  c.box(x, y + 7.167, z, 1.68, 0.26, 1.76, WHITE, 0.014);
}
function walls(r) {
  for (const s of both) {
    build(r, 'East / west gallery ' + s, (c) => {
      // Exterior bands; clerestory is left open. Recessed blind chapels below it.
      c.local(s * 13.58, 0, 0, -s * H, () => {
        c.box(0, 4.22, -0.53, 32.5, 8.44, 1.46, SLATE);
        for (let i = -5; i <= 5; i++) {
          const z = i * 2.88;
          c.box(z, 1.03, 0.286, 2.87, 2.06, 0.186, INK, 0.011);
          c.box(z, 2.13, 0.312, 2.872, 0.125, 0.21, BRONZE, 0.01);
          for (let j = 0; j < 4; j++) c.box(z, 2.97 + 1.557 * j, 0.268, 2.871, 1.55, 0.147, LIME, 0.009);
        }
        for (let j = -2; j <= 2; j++) {
          const x = 6 * j;
          if (j !== 0 || s < 0) {
            c.box(x, 3.66, 0.362, 3.79, 5.93, 0.09, INK, 0.02);
            c.box(x, 3.67, 0.409, 3.58, 5.73, 0.04, ONYX);
            for (let k = -3; k <= 3; k++) c.box(x + 0.409 * k, 3.58, 0.441, 0.016, 5.29, 0.026, BRONZE);
            c.arch(x, 5.51, 0.401, 1.79, 1.92, 0.19, 0, PI, WHITE, 30);
          }
        }
        for (let j = -3; j <= 2; j++) {
          c.box(3 + j * 6, 8.65, -0.17, 0.65, 17.3, 1.45, LIME, 0.018);
          for (let k = 1; k < 6; k++) c.box(3 + j * 6 + k, 11.76, -0.48, 0.086, 6.7, 0.342, BRONZE);
        }
        c.box(0, 8.41, 0.11, 32.5, 0.21, 0.89, WHITE, 0.014);
        c.box(0, 15.92, -0.15, 32.5, 1.82, 1.5, LIME);
      });
      for (let i = -2; i <= 2; i++) {
        const z = 6 * i;
        column(c, s * 8.68, 0, z, 0.691, 7.39, LIME, 28);
        c.box(s * 8.68, 12.88, z, 1.04, 10.98, 1.25, LIME, 0.018);
        c.box(s * 8.68, 11.41, z, 1.51, 0.267, 1.69, WHITE, 0.014);
        if (i < 2) c.local(s * 8.68, 7.39, z + 3, H, () => arcade(c, 0, 0, 0, 2.425, 1.116, 0.488, LIME, 13));
        r.solids.push({ x: s * 8.68, z, r: 0.716, h: 18 });
      }
      c.box(s * 8.68, 10.786, 0, 1.317, 0.81, 31.4, LIME, 0.012);
      c.box(s * 8.68, 11.222, 0, 1.498, 0.06, 31.4, BRONZE);
      c.box(s * 8.68, 11.348, 0, 1.689, 0.19, 31.4, LIME, 0.013);
      // Gallery roof slots. Articulated lintels leave lanes of light.
      for (let i = -5; i <= 5; i++) c.box(s * 11, 13.78, i * 2.98, 4.86, 0.7, 1.89, LIME, 0.018);
    });
    build(r, 'End wall ' + s, (c) =>
      c.local(0, 0, s * 15.85, s > 0 ? PI : 0, () => {
        c.box(0, 6.25, -0.3, 28.33, 12.5, 0.882, LIME);
        for (let j = -4; j <= 4; j++) {
          c.box(2.995 * j, 1.14, 0.202, 2.987, 2.28, 0.178, INK, 0.01);
          for (let i = 0; i < 5; i++)
            c.box(
              2.995 * j,
              3.291 + 1.972 * i,
              0.17,
              2.988,
              1.965,
              0.076,
              i === 0 && j % 2 === 0 ? WHITE : LIME,
              0.009
            );
        }
        for (const side of both) {
          buttress(c, side * 6.41, 0, 0.755);
          buttress(c, side * 11.3, 0, 0.755);
          c.box(side * 7, 12.12, 0.275, 14, 0.37, 0.69, INK, 0.02);
          c.box(side * 8.1, 15.1, -0.29, 9, 6.3, 0.97, LIME);
          for (let i = 0; i < 5; i++) c.box(side * (0.44 + i * 0.74), 15.78, -0.47, 0.082, 6.98, 0.291, BRONZE);
        }
        c.box(0, 18.55, -0.38, 27, 1.6, 1.18, WHITE);
        for (const x of [-5.16, 5.16]) {
          c.box(x, 5.25, 0.245, 1.58, 10.5, 0.2, ONYX, 0.017);
          c.box(x, 5.68, 0.359, 0.036, 9.68, 0.041, BRASS);
          c.orient([x, 9.13, 0.43], Q(X, H), () => astral(c, 0, 0, 0, 0.65));
        }
      })
    );
  }
}
function vault(r) {
  build(r, 'The lifted vault', (c) => {
    // Elliptical crown deformed down from individual barrel segments.
    for (let j = -5; j <= 4; j++) {
      const z = j * 3 + 1.5;
      for (let i = 0; i < 20; i++) {
        const a = (PI * i) / 20,
          b = (PI * (i + 1)) / 20;
        const open = j === -2 || j === -1 || j === -3;
        if (open && i >= 7 && i <= 12) continue;
        const p = (angle, d, h) => [8.67 * cos(angle), 11.46 + 6.77 * sin(angle) + h, z + d];
        c.quad(p(a, -1.5, 0.23), p(a, 1.5, 0.23), p(b, 1.5, 0.23), p(b, -1.5, 0.23), LIME);
        if (i % 2 === 0) c.line([p(a, -1.5, 0.12), p(a, 1.5, 0.12)], 0.146, WHITE, 8);
        if (open && (i === 6 || i === 13)) {
          const angle = i === 6 ? b : a;
          c.quad(p(angle, -1.5, -0.1), p(angle, 1.5, -0.1), p(angle, 1.5, 0.49), p(angle, -1.5, 0.49), WHITE);
        }
      }
    }
    for (let j = -2; j <= 2; j++) {
      const z = j * 6;
      for (const s of both) {
        const p = (a, d, h) => [s * (8.66 - h) * cos(a), 11.43 + (6.77 - h) * sin(a), z + d];
        const n = j === -1 || j === 0 ? 10 : 16;
        for (let i = 0; i < n; i++) {
          const a = (i * H) / 16,
            b = ((i + 1) * H) / 16;
          for (const d of both)
            c.quad(
              p(a, d * 0.32, 0.5),
              p(b, d * 0.32, 0.5),
              p(b, d * 0.32, -0.24),
              p(a, d * 0.32, -0.24),
              WHITE,
              [0, 0, d]
            );
          c.quad(p(a, -0.32, 0.5), p(b, -0.32, 0.5), p(b, 0.32, 0.5), p(a, 0.32, 0.5), LIME, [
            -s * cos(a),
            -sin(a),
            0,
          ]);
        }
      }
    }
  });
}
function roofLens(r, g) {
  build(r, 'The umbilicus', (c) => {
    inGate(c, g, (c, w, h) => {
      for (const s of both) {
        c.box(s * (w * 0.5 + 0.211), h * 0.5, 0, 0.422, h + 0.82, 0.57, ONYX, 0.019);
        c.box(0, h * 0.5 + s * (h * 0.5 + 0.203), 0, w, 0.406, 0.57, ONYX, 0.019);
        c.box(s * (w * 0.5 + 0.023), h * 0.5, 0.279, 0.046, h, 0.085, BRASS, 0.005);
        c.box(0, h * 0.5 + s * (h * 0.5 + 0.023), 0.279, w, 0.046, 0.085, BRASS, 0.005);
      }
    });
    for (const i of both)
      for (const j of both) {
        c.rod([drip.x + i * 2.62, capY, drip.z + 2.62 * j], [i * 8.65, 11.57, j > 0 ? 0 : -6], 0.093, BRONZE);
        c.rod(
          [drip.x + i * 2.64, capY + 0.24, drip.z + 2.62 * j],
          [i * 5.04, 17, j > 0 ? 0 : -6],
          0.051,
          BRASS
        );
      }
    c.drum(pin.x, capY - 0.08, pin.z, 0.109, 0.251, BRASS, 0.006, 28);
    c.rod([pin.x, capY, pin.z], [drip.x - 2.59, capY, pin.z], 0.047, BRASS);
  });
}
function mezzanine(r) {
  build(r, 'South loggia', (c) => {
    tiles(c, -7.98, 6.9, 7.27, 12.65, 5.65, 1.25, 1.34, LIME);
    c.box(-0.53, 5.34, 9.96, 14.9, 0.342, 5.38, LIME, 0.016);
    c.box(-0.53, 5.08, 9.96, 15.14, 0.174, 5.61, INK, 0.009);
    for (let j = 0; j < 2; j++) {
      const z = 7.71 + j * 4.38;
      for (const x of [-6.74, -2.7, 2.7, 6.16]) {
        column(c, x, 0, z, 0.44, 2.78, INK, 28);
        r.solids.push({ x, z, r: 0.47, h: 5.65 });
      }
      arcade(c, 0, 2.78, z, 2.045, 0.77, 0.438, WHITE, 13);
      // Smaller outer bays have a second radius, cut voussoirs, a brass
      // intrados and a proper abutment. Don't hang a block between capitals.
      for (const [x, half] of [
        [-4.72, 2.02],
        [4.43, 1.73],
      ]) {
        const radius = half - 0.465;
        arcade(c, x, 2.78, z, radius, 0.694, 0.384, WHITE, 15);
        for (const sign of both) {
          c.arch(x, 2.78, z + sign * 0.342, radius - 0.012, radius + 0.017, 0.067, 0, PI, BRONZE, 42);
          c.arch(x, 2.78, z + sign * 0.341, radius + 0.374, radius + 0.413, 0.091, 0, PI, BRASS, 42);
        }
        const top = 2.78 + radius + 0.481;
        if (top < 5.06) c.box(x, (top + 5.06) * 0.5, z, half * 2, 5.06 - top, 0.69, LIME, 0.012);
        for (const sign of both) {
          const spring = x + sign * half;
          c.box(spring, 2.841, z, 1.13, 0.124, 1.05, WHITE, 0.009);
          c.box(spring, 2.922, z, 1.06, 0.047, 0.917, BRONZE, 0.004);
        }
      }
    }
    for (const s of both) {
      rail(c, [s * 1.89, 5.65, 7.47], [s * 6.08, 5.65, 7.47], 4);
      rail(c, [s * 6.24, 5.65, 10.14], [s * 6.24, 5.65, 12.31], 3);
    }
    c.box(0, 5.656, 7.38, 3.78, 0.009, 0.054, BRONZE);
    // A continuous, walkable alternative to the threshold.
    for (let i = 0; i < 34; i++) {
      const z = 7.27 - (i + 0.5) * 0.349,
        y = 5.65 * (1 - i / 34);
      c.box(-6.576, y - 0.154, z, 2.205, 0.308, 0.351, WHITE, 0.012);
      c.box(-6.576, y - 0.029, z - 0.182, 2.15, 0.012, 0.015, BRASS, 0.003);
    }
    for (const s of both) {
      const x = -6.576 + s * 1.045;
      rail(c, [x, 5.65, 7.16], [x, 0.167, -4.481], 11);
      c.rod([x, 5.228, 7.27], [x, -0.26, -4.62], 0.137, INK, 8);
    }
  });
}
function makeCabinet(r, g) {
  build(r, 'Cabinet carcass', (c) =>
    inGate(c, g, (c, w, h) => {
      for (const s of both) {
        c.box(s * (w / 2 + 0.092), h / 2, -0.239, 0.184, h, 0.641, WHITE, 0.014);
        c.box(s * (w / 2 + 0.02), h / 2, 0.032, 0.04, h, 0.154, BRASS, 0.004);
        // Pivot mortise spans the full opening. A cut section of each wing
        // exists on the other side of the opening, in nave coordinates.
        c.box(s * (w / 2 - 0.029), h / 2, -0.014, 0.062, h, 0.091, BRONZE, 0.006);
        for (const y of [0.228, 1.278, 2.338]) {
          bearing(c, s * 0.91, y, 0, s, y);
          c.rod([s * 0.911, y + 0.061, 0], [s * 1.046, y + 0.061, 0.107], 0.028, BRONZE, 14);
        }
        // Both side returns receive the same inset bronze measure. The
        // spacings increase by one short cut at each brass restraint.
        c.orient([s * (w / 2 + 0.1843), 1.34, -0.231], Q(Y, s * H), () => {
          c.box(0, 0, 0, 0.123, 2.381, 0.009, BRONZE, 0.003);
          c.box(0, 0, 0.004, 0.096, 2.337, 0.004, ONYX);
          c.box(0, 0, 0.006, 0.008, 2.323, 0.002, BRASS);
          for (let i = -14; i <= 14; i++) {
            const l = i % 7 === 0 ? 0.089 : i % 2 ? 0.027 : 0.049;
            c.box(0, i * 0.079, 0.007, l, i % 7 === 0 ? 0.006 : 0.0026, 0.002, BRASS, 0.0005);
          }
          for (const d of both)
            c.orient([0, d * 1.142, 0.006], Q(X, H), () => {
              c.drum(0, 0, 0, 0.032, 0.006, BRASS, 0.0016, 24);
              c.drum(0, 0.006, 0, 0.022, 0.002, INK, 0.001, 24);
              c.ball(0, 0.008, 0, 0.014, 0.005, 0.014, GOLD, 12);
            });
        });
        for (let j = 0; j < 3; j++) {
          c.box(s * (w / 2 + 0.178), 0.306 + 0.985 * j, -0.245, 0.021, 0.026, 0.64, BRONZE, 0.003);
          c.drum(s * (w / 2 + 0.076), 0.262 + 0.985 * j, 0.108, 0.041, 0.16, BRASS, 0.005, 24);
          for (let k = 0; k < 5; k++)
            c.drum(
              s * (w / 2 + 0.076),
              0.276 + 0.985 * j + 0.029 * k,
              0.108,
              0.043,
              0.004,
              k % 2 ? INK : BRONZE,
              0.0006,
              24
            );
        }
      }
      c.box(0, h + 0.086, -0.243, w + 0.43, 0.172, 0.715, WHITE, 0.016);
      c.box(0, h + 0.189, -0.243, w + 0.47, 0.032, 0.729, BRONZE, 0.004);
      c.box(0, h / 2, -0.547, w + 0.002, h, 0.055, ONYX, 0.009);
      c.box(0, 0.013, -0.222, w, 0.026, 0.632, BRASS, 0.004);
      for (let i = -4; i <= 4; i++) {
        const x = i * 0.201;
        c.box(x, 1.35, -0.575, 0.011, 2.47, 0.006, BRONZE);
        for (const y of [0.213, 1.046, 1.874, 2.479]) {
          c.orient([x, y, -0.579], Q(X, -H), () => {
            c.drum(0, 0, 0, 0.017, 0.005, BRASS, 0.0011, 16);
            c.local(0, 0.005, 0, i * 0.717 + y, () => c.box(0, 0, 0, 0.022, 0.0007, 0.002, JOINT));
          });
        }
      }
      // Four small brass linkages lock the thin bookmatched rear. The
      // silent central bearing repeats the maker's double lozenge.
      c.orient([-0.298, 1.613, -0.58], Q(X, -H), () => {
        c.drum(0, 0, 0, 0.136, 0.013, INK, 0.0021, 64);
        c.drum(0, 0.013, 0, 0.126, 0.006, BRONZE, 0.002, 56);
        for (const z of [0.093, 0.118]) c.ring(0, 0.019, 0, z, 0.0024, BRASS, 60);
        ticks(c, 0, 0.019, 0, 0.114, 48, 0.114, JOINT);
        for (let j = 0; j < 4; j++)
          c.local(0, 0.018, 0, j * H + 0.437, () => {
            c.box(0.033, 0.001, 0.033, 0.007, 0.006, 0.125, ONYX, 0.0014);
            c.box(0.032, 0.005, 0.032, 0.00161, 0.004, 0.119, GOLD, 0.0004);
            c.drum(0.033, 0.005, 0.089, 0.009, 0.006, BRASS, 0.001, 14);
            c.drum(0.033, 0.011, 0.089, 0.004, 0.002, INK, 0.0005, 12);
          });
        c.drum(0, 0.02, 0, 0.031, 0.02, BRASS, 0.004, 24);
        c.ball(0, 0.04, 0, 0.019, 0.008, 0.019, ENAMEL, 22);
      });
    })
  );
  r.leaves = both.map((s) => {
    const base = new T.Group();
    base.position.copy(g.base);
    base.quaternion.copy(g.q);
    r.scene.add(base);
    const hinge = new T.Group();
    base.add(hinge);
    hinge.position.set(s * 0.91, 0, 0);
    const leaf = build(
      r,
      'Bookmatched door ' + s,
      (c) => {
        const w = 0.91,
          x = -s * w * 0.5;
        c.box(x, 1.343, 0, w - 0.003, 2.624, 0.092, ONYX, 0.009);
        for (const d of both) {
          c.box(x + d * (w * 0.5 - 0.063), 1.34, 0.049, 0.011, 2.521, 0.008, BRASS);
          c.box(x, 1.34 + d * 1.26, 0.049, w - 0.117, 0.011, 0.008, BRASS);
          c.box(x + d * (w * 0.5 - 0.094), 1.34, -0.049, 0.013, 2.44, 0.009, BRASS);
        }
        for (let i = 0; i < 3; i++)
          c.arch(
            -s * (w - 0.003),
            1.32,
            0.049,
            0.44 + i * 0.064,
            0.452 + i * 0.064,
            0.009,
            s > 0 ? -H : H,
            s > 0 ? H : H + PI,
            BRASS,
            48
          );
        c.rod([-s * 0.771, 1.067, 0.121], [-s * 0.771, 1.573, 0.121], 0.019, BRASS, 14);
        for (const y of [1.106, 1.537])
          c.rod([-s * 0.771, y, 0.061], [-s * 0.771, y, 0.121], 0.022, BRONZE, 12);
      },
      { group: hinge, cast: false }
    );
    // A bookmatched leaf rotates on the aperture plane. Split it there
    // for *both* drawing and collision; don't let it pass through the back.
    const split = (m, gate) => {
      const mat = gate.room.mat;
      m.half = gate;
      if (!mat.isShaderMaterial) return;
      const n = gate.n,
        clip = new T.Vector4(n.x, n.y, n.z, gate.plane.constant);
      m.material = new T.ShaderMaterial({
        uniforms: { ...gate.room.u, uWing: { value: clip } },
        vertexShader: mat.vertexShader,
        defines: { WING: 1 },
        fragmentShader: mat.fragmentShader,
        side: T.DoubleSide,
      });
      m.material.uniforms.uToCase = { value: gate === g ? g.inv : g.inv.clone().multiply(out.map) };
    };
    const out = g.out,
      frame = new T.Group(),
      inner = new T.Group();
    frame.position.copy(out.base);
    frame.quaternion.copy(out.q).multiply(Q(Y, PI));
    out.room.scene.add(frame);
    inner.position.copy(hinge.position);
    frame.add(inner);
    const far = leaf.clone();
    inner.add(far);
    split(leaf, g);
    split(far, out);
    hinge.other = inner;
    return hinge;
  });
  r.solids.push({ x: 12.49, z: 2.1, w: 0.61, d: 2.28, h: 2.83, gate: g });
}
const wingAngle = (t) => smooth(0, 1, t) * 1.597;
// Estimate distance to both full slabs and their pulls in a continuous
// hinge chart. Stop the drive before a viewer or a ball could be pinched.
export function wingStop(gates, body, radius, before, next) {
  const g = body?.room === 'C' ? gates.cabinet : body?.room === 'N' ? gates.keyhole : null;
  if (!g || g.center.distanceToSquared(body.p) > 5.8) return false;
  const p = body.p.clone().applyMatrix4(g.inv);
  if (g === gates.keyhole) {
    p.x = -p.x;
    p.z = -p.z;
  }
  if (p.y > 2.68 + radius || p.y < -radius || p.z > 0.19 + radius) return false;
  const clearance = (t) => {
    const a = wingAngle(t),
      c = cos(a),
      s = sin(a);
    let d = 10;
    for (const sign of both) {
      const x = 0.91 - sign * p.x,
        u = x * c - p.z * s,
        v = x * s + p.z * c;
      d = Math.min(d, Math.hypot(u - clamp(u, 0, 0.91), Math.max(0, Math.abs(v) - 0.047)));
      if (p.y > 1 - radius && p.y < 1.64 + radius) d = Math.min(d, Math.hypot(u - 0.771, v - 0.117) - 0.022);
    }
    return d;
  };
  const d = clearance(next);
  return d < radius && d < clearance(before) - 1e-7;
}
export function leaves(r, t, flex = 0) {
  const u = wingAngle(t);
  r.u.uHinge.value = u;
  r.u.uDoor.value = t;
  r.leaves.forEach((o, i) => {
    const deflection = (0.00189 * sin(u) + flex) * (i ? 0.941 : 1.034);
    o.rotation.set(0, -both[i] * u, both[i] * deflection, 'YXZ');
    o.other.quaternion.copy(o.quaternion);
  });
}
function processional(r) {
  r.rows = [];
  // Every sector enters/withdraws in the umbra of the repaired pier.
  // The same azimuth test is used on the rail and on foot.
  for (let j = 0; j < 11; j++) {
    const theta = -2.53 + 0.304 * j;
    const part = build(
      r,
      'Occluded order ' + j,
      (c) => {
        for (let layer = 0; layer < 2; layer++) {
          const radius = 4.01 + layer * 1.987,
            a = theta + (layer ? 0.025 : 0);
          const x = spire.x - radius * sin(a),
            z = spire.z - radius * cos(a);
          if (x > 12.7 || z < -14.5 || (x < 2.38 && z > -8.21)) continue;
          column(c, x, 0, z, layer ? 0.339 : 0.255, layer ? 5.1 : 3.62, layer ? INK : WHITE, 20);
          c.local(x, layer ? 5.29 : 3.8, z, a, () =>
            c.box(0, 0, 0, radius * 0.306, 0.368, layer ? 0.93 : 0.72, LIME, 0.022)
          );
        }
      },
      { cast: false }
    );
    if (part) {
      part.visible = false;
      r.rows.push({ theta, part });
    }
  }
}
export function orderAt(p) {
  const x = p.x - spire.x,
    z = p.z - spire.z;
  return atan2(x, z);
}
export function court(r, g) {
  build(r, 'Water garden', surround);
  walls(r);
  vault(r);
  roofLens(r, g.oculus);
  mezzanine(r);
  build(r, 'Lintels', (c) => {
    for (const id of ['threshold', 'balcony', 'register', 'return', 'home']) {
      const gate = g[id];
      portalFrame(c, gate, id === 'home' ? LIME : ONYX);
      inGate(c, gate, (c, w, h) => {
        c.box(0, h / 2, -0.405, w + 0.05, h, 0.035, ONYX, 0.005);
        for (const s of both) {
          const p = V(s * (w / 2 + 0.31), 0, 0).applyMatrix4(gate.m);
          r.solids.push({ x: p.x, z: p.z, w: 0.636, d: 0.796, lo: p.y, h: p.y + h });
        }
      });
    }
    arcade(c, 0, 6.75, -7.6, 2.77, 0.974, 0.58, LIME, 19);
    for (const s of both) {
      column(c, s * 3.318, 0, -7.6, 0.435, 6.75, LIME);
      r.solids.push({ x: s * 3.318, z: -7.6, r: 0.49, h: 7.5 });
    }
  });
  build(r, 'The gold repair', (c) => {
    restored(c, spire.x, 0, spire.z);
    c.drum(spire.x, 9.94, spire.z, 0.91, 0.14, BRASS, 0.006, 64);
    c.drum(spire.x, 10.08, spire.z, 1.13, 0.33, ONYX, 0.03, 68);
    c.box(spire.x, 10.555, spire.z, 2.39, 0.29, 2.39, LIME, 0.018);
    c.box(spire.x, 10.841, spire.z, 8.84, 0.305, 1.41, LIME, 0.013);
    column(c, -spire.x, 0, spire.z, 0.793, 10.42, LIME, 54);
    c.box(-spire.x, 10.66, spire.z, 8.84, 0.5, 1.41, LIME, 0.013);
  });
  r.solids.push({ x: spire.x, z: spire.z, r: 0.831, h: 11 }, { x: -spire.x, z: spire.z, r: 0.816, h: 11 });
  processional(r);
  makeCabinet(r, g.cabinet);
  makeBob(r);
  atelier(r);
}
export function register(r, n) {
  const w = 3.05;
  build(r, 'Measurement ' + n, (c) => {
    tiles(c, -w, w, -3.2, 3.2, 0, 1, 1.08, INK, 0.007);
    for (const g of r.gates) {
      portalFrame(c, g, WHITE, false);
      inGate(c, g, () => {
        for (const s of both) c.box(s * 2.26, 2.5, 0, 1.53, 5, 0.42, INK);
        c.box(0, 4.51, 0, 3.14, 1.3, 0.507, LIME);
      });
    }
    for (const s of both) {
      c.box(s * 3.05, 2.75, 0, 0.29, 5.5, 6.5, LIME);
      for (let i = 0; i < 5; i++) column(c, s * 2.47, 0, -2.38 + i * 1.19, 0.159, 4.63, ONYX, 18);
      c.box(s * 1.92, 4.72, 0, 2.43, 0.29, 6.41, WHITE);
      c.box(0, 4.64, s * 2.51, 6, 0.29, 0.96, LIME);
    }
    const x = n === 2 ? 0.698 : -0.689;
    c.drum(x, 0, 0, 0.561, 0.08, WHITE, 0.011, 48);
    c.drum(x, 0.08, 0, 0.47, 0.024, BRONZE, 0.003, 48);
    astral(c, x, 0.113, 0, 0.395);
  });
  makeBob(r, V(n === 2 ? 0.698 : -0.689, 0, 0), n * H);
}

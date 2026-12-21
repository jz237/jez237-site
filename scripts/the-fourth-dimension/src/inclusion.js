// A cut of veined limestone with a polished, planar inclusion. The
// apertures between the fossil ribs are full size stone, in millimetres.
import { cleavage } from './geode.js';
import { next } from './slices.js';
import { V, Z, Q, H, PI, cos, sin, clamp, seed, smooth } from './math.js';
import {
  build,
  LIME,
  WHITE,
  INK,
  BRASS,
  BRONZE,
  ONYX,
  GOLD,
  ENAMEL,
  TURNED,
  CABOCHON,
  SPAR,
  GILD,
  NACRE,
  DEW,
} from './craft.js';
export const chip = V(-7.254, 1.238, -8.62);
function specimen(c) {
  const rng = seed(47111);
  // An oblique cut in the ammonite reveals a second calcite bed.
  c.box(0, -0.084, 0, 0.274, 0.151, 0.343, INK, 0.012);
  for (let i = 0; i < 9; i++) {
    const r = 0.279 + 0.006 * cos(i * 1.54);
    c.box(
      0,
      -0.045 - i * 0.011,
      0,
      r,
      0.009,
      0.356 + 0.009 * sin(i * 1.07),
      i === 1 || i === 6 ? GILD : i % 3 === 0 ? LIME : ONYX,
      0.0013
    );
  }
  c.box(0, -0.024, 0, 0.286, 0.047, 0.364, ONYX, 0.01);
  c.box(0, -0.033, 0, 0.309, 0.009, 0.383, TURNED, 0.003);
  c.box(0, -0.003, 0, 0.242, 0.004, 0.318, INK, 0.001);
  for (const s of [-1, 1]) {
    // The arched veins are hand laid on two opposing scarps. Some
    // calcite still occludes the little voussoirs toward the back.
    c.box(s * 0.13, -0.007, 0, 0.026, 0.017, 0.339, LIME, 0.0017);
    for (const x of [0.1178, 0.1214, 0.138]) c.box(s * x, 0.001, 0, 0.0009, 0.0016, 0.338, BRASS, 0.0002);
    c.box(0, -0.007, s * 0.168, 0.282, 0.017, 0.023, LIME, 0.0016);
    for (const z of [0.1568, 0.16, 0.174]) c.box(0, 0.001, s * z, 0.283, 0.0017, 0.001, GOLD, 0.00023);
    c.local(s * 0.134, 0, 0, s * H, () => {
      for (let i = -5; i <= 5; i++) {
        const x = i * 0.0294,
          h = 0.0292 + 0.003 * rng();
        c.box(x, 0.0027, 0, 0.0118, 0.004, 0.0124, BRONZE, 0.00055);
        c.drum(x, 0.004, 0, 0.0041, h - 0.003, i % 4 ? WHITE : ONYX, 0.0008, 12);
        c.box(x, h + 0.0005, 0, 0.0106, 0.0028, 0.011, LIME, 0.0003);
        if (i < 5) {
          c.arch(x + 0.0147, 0.0313, 0, 0.0108, 0.01437, 0.007, 0, PI, WHITE, 9);
          c.arch(x + 0.0147, 0.0313, s * 0.0035, 0.011, 0.0116, 0.00072, 0, PI, BRASS, 12);
        }
      }
      c.box(0, 0.0467, 0, 0.319, 0.002, 0.0103, ONYX, 0.00047);
      for (let i = -5; i <= 5; i++) {
        c.box(i * 0.0294, 0.0481, 0, 0.0291, 0.0014, 0.0117, i % 4 ? WHITE : ONYX, 0.00024);
        c.box(i * 0.0294, 0.0489, 0.0044, 0.0292, 0.00062, 0.00132, GOLD, 0.00023);
        c.ball(i * 0.0294, 0.0491, 0, 0.00164, 0.00069, 0.0018, BRASS, 8, 4);
      }
    });
    // Broken lamellae and crystal points along both edges.
    for (let j = 0; j < 63; j++) {
      const z = -0.172 + j * 0.00551,
        x = s * (0.144 + rng() * 0.008),
        h = 0.002 + rng() ** 2 * 0.026;
      c.orient([x, -0.017, z], Q(Z, s * (rng() - 0.47) * 0.33), () => {
        c.lathe(
          0,
          0,
          0,
          [
            [0.0041, 0],
            [0.00371, h],
            [0.000061, h + 0.004],
          ],
          j % 8 === 0 ? GILD : j % 6 === 0 ? NACRE : SPAR,
          5
        );
      });
    }
    for (let j = 0; j < 9; j++) {
      const x = (j - 4) * 0.0267;
      c.box(x, 0.002, s * 0.167, 0.012, 0.002, 0.011, ONYX, 0.00042);
      c.drum(x, 0.0027, s * 0.167, 0.003, 0.004, TURNED, 0.0003, 12);
    }
    for (let x of [-0.135, 0.135]) {
      c.drum(x, 0.002, s * 0.171, 0.009, 0.004, BRASS, 0.0003, 16);
      c.drum(x, 0.005, s * 0.171, 0.0067, 0.0038, ENAMEL, 0.0003, 16);
      c.ball(x, 0.008, s * 0.171, 0.004, 0.0026, 0.004, CABOCHON, 14, 7);
    }
    for (let i = 0; i < 12; i++) {
      const x = (rng() - 0.5) * 0.237;
      c.line(
        [
          [x, 0.003, s * 0.161],
          [x - 0.003, 0.004, s * 0.174],
          [x - 0.016, -0.009, s * 0.183],
          [x - 0.02, -0.04, s * 0.188],
          [x + 0.016, -0.045, s * 0.211],
        ],
        0.00061,
        GOLD,
        5
      );
    }
  }
  // A branching gold seam grows from the rock bed into the south aisle.
  const edge = [
    [-0.192, -0.039, 0.229],
    [-0.166, -0.038, 0.213],
    [-0.103, -0.037, 0.209],
    [-0.052, -0.035, 0.193],
    [-0.047, -0.003, 0.18],
    [-0.036, 0.004, 0.169],
  ];
  c.line(edge, 0.00149, GOLD, 6);
  c.line([edge[2], [-0.139, -0.029, 0.176], [-0.134, 0.002, 0.17]], 0.00109, GOLD, 6);
  c.ball(-0.059, -0.034, 0.197, 0.0033, 0.0054, 0.0048, DEW, 15, 8);
}
export class Quarry {
  constructor(host) {
    this.host = host;
    const r = host.app.rooms.C;
    this.lens = host.ports.inclusion;
    this.mount = build(r, 'The cut within the stone', (c) =>
      c.local(...chip.toArray(), 0, () => specimen(c))
    );
    this.valves = cleavage(r, chip);
    r.shell = null;
    this.power(false);
  }
  power(on) {
    const fresh = on && !this.on;
    this.on = on;
    if (fresh || !on) {
      this.birth = this.host.app.clock;
      this.hold = 0;
      this.paint(this.host.app.gentle ? 0.777 : 0);
    }
    this.mount.visible = this.lens.enabled = on;
    this.host.app.rooms.C.redrawSun = true;
  }
  paint(t) {
    this.open = t;
    this.valves(this.on, t);
  }
  tick(dt) {
    if (!this.on) return;
    const a = this.host.app;
    const close = a.pose.room === 'C' && a.pose.p.distanceToSquared(chip) < 3.18;
    const k = close ? (74 - a.pose.fov) / 55 : 0.353;
    const focus = 0.76 * smooth(0.01, 0.335, k) + 0.24 * smooth(0.33, 0.94, k);
    const eased = a.gentle ? 1 : smooth(0.266, 2.257, a.clock - this.birth);
    const target = a.clock < this.hold ? 1 : focus * eased;
    if (target !== this.open) this.paint(next(this.open, target, a.clock < this.hold ? 3.61 : 1.616, dt));
  }
  drop(p = chip) {
    const a = this.host.app,
      gate = this.lens;
    this.hold = a.clock + 3.1;
    const point = V(
      chip.x + clamp(p.x - chip.x, -0.048, 0.048),
      chip.y + 0.089,
      chip.z + clamp(p.z - chip.z, -0.071, 0.06)
    );
    a.ball.fallAt(point, V(0, -0.036, 0), 'C', a.pose.sheet || 0);
    const b = a.ball.body;
    b.gem = gate;
    b.scale = 1 / gate.ratio;
    a.ball.present(b);
    a.resetExperiment = false;
    a.lastRipple = a.clock;
    this.host.fx('pivot', point, 0.107, { rate: 1.38 }, 'C');
  }
  pick(ray) {
    if (!this.on || ray.direction.y >= 0) return;
    const d = (chip.y - ray.origin.y) / ray.direction.y;
    if (d < 0 || d > 4.3) return;
    const p = ray.at(d, V());
    if (Math.abs(p.x - chip.x) < 0.149 && Math.abs(p.z - chip.z) < 0.181)
      return { d, action: () => this.drop(p) };
  }
}

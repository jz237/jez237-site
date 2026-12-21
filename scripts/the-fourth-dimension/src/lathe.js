// The two taps are cut from the same lead and flank profile as the male.
// There is only one male mesh. Its local w=0 plane turns about the YZ plane.
import * as T from 'three';
import { V, X, PI, H, TAU, Q, cos, sin, smooth, clamp, mix, mod, at } from './math.js';
import { BRASS, BRONZE, ONYX, INK, GOLD, JOINT, TURNED, CABOCHON, SCREW, ENAMEL, GILD } from './craft.js';
import { ticks } from './ornament.js';
import { DriveTrain, Spring } from './inertia.js';
import { placeMoving, projectLeaf, shift } from './slices.js';
export const bench = V(-3.52, 1.31, 1.36);
const lead = 0.166,
  core = 0.217,
  crest = 0.327,
  tolerance = 0.009,
  travel = 5 * lead,
  offset = 1.02,
  raised = 0.383;
export function thread(y, a, hand) {
  let t = Math.abs(mod(y / lead - (hand * a) / TAU + 0.5, 1) - 0.5);
  // Rounded truncations on both sides of a steep, straight flank.
  t = clamp((0.397 - t) / 0.279);
  const b = 0.093,
    s = 1 / (1 - b);
  t = t < b ? (s * t * t) / (2 * b) : t > 1 - b ? 1 - (s * (1 - t) * (1 - t)) / (2 * b) : s * (t - b * 0.5);
  return mix(core, crest, t);
}
function radius(y, a, hand, female) {
  const r = thread(y, a, hand);
  return female
    ? r + tolerance + 0.019 * smooth(-0.023, 0, y)
    : mix(0.184, r, smooth(0, 0.093, y) * (1 - smooth(1.008, 1.069, y)));
}
function helix(c, female = false, hand = 1) {
  const ymin = female ? -lead * 6 : 0,
    ymax = female ? 0 : 1.076;
  const start = female ? 0.61 : 0,
    end = TAU - start,
    n = female ? 66 : 88,
    rows = female ? 6 * 31 : 7 * 31;
  const side = female ? -1 : 1,
    point = (y, a, r = radius(y, a, hand, female)) => [sin(a) * r, y, cos(a) * r];
  const trace = (y, a) => radius(y, a, hand, female);
  const grid = new Int32Array((rows + 1) * (n + 1));
  for (let j = 0; j <= rows; j++) {
    const y = mix(ymin, ymax, j / rows);
    for (let i = 0; i <= n; i++) {
      const a = mix(start, end, i / n),
        r = trace(y, a);
      const da = (trace(y, a + 0.001) - trace(y, a - 0.001)) / (0.002 * r),
        dy = (trace(y + 0.00018, a) - trace(y - 0.00018, a)) / 0.00036;
      const norm = V(sin(a) - da * cos(a), -dy, cos(a) + da * sin(a))
        .normalize()
        .multiplyScalar(side);
      const v = c.vert(
        point(y, a, r),
        norm.toArray(),
        female ? BRONZE : TURNED,
        0.7 + 0.3 * clamp((r - core) / (crest - core))
      );
      const at = j * (n + 1) + i;
      grid[at] = v;
      if (i && j) {
        const a = grid[at - n - 2],
          b = grid[at - n - 1],
          d = grid[at - 1];
        if (female) c.idx.push(a, d, v, v, b, a);
        else c.idx.push(a, b, v, v, d, a);
      }
      if (female && j && (i === 0 || i === n)) {
        const y0 = mix(ymin, ymax, (j - 1) / rows);
        c.quad(point(y0, a), point(y, a), point(y, a, 0.477), point(y0, a, 0.477), GILD, [
          i ? cos(a) : -cos(a),
          0,
          i ? -sin(a) : sin(a),
        ]);
      }
      if (female && i && (j === 0 || j === rows)) {
        const a0 = mix(start, end, (i - 1) / n);
        c.quad(point(y, a0), point(y, a), point(y, a, 0.477), point(y, a0, 0.477), TURNED, [0, j ? 1 : -1, 0]);
      }
    }
  }
}
// Evaluate a full crest and both flanks in the *projected* section.
// Negative clearance means a collision. A collapsed axis is not a bearing.
export function gauge(angle, hand) {
  const m = projectLeaf([angle, 0, 0], 3.45);
  let spare = 100,
    runout = 0;
  for (let k = 0; k < 48; k++) {
    const a = (k * TAU) / 48;
    for (let j = 0; j < 14; j++) {
      const y = (2 + j / 14) * lead,
        r = thread(y, a, 1),
        v = V(sin(a) * r, y - 0.599, cos(a) * r).applyMatrix4(m);
      const rho = Math.hypot(v.x, v.z),
        recess = thread(v.y + 0.599, Math.atan2(v.x, v.z), hand) + tolerance;
      spare = Math.min(spare, recess - rho);
      runout = Math.max(runout, Math.abs(r - rho));
    }
  }
  return { spare, runout, fits: spare > 0 && runout < 0.003 && Math.abs(sin(angle)) < 1e-5 };
}
function bolt(c) {
  helix(c);
  c.drum(0, 0, 0, 0.185, 1.094, BRASS, 0.019, 48);
  c.lathe(
    0,
    1.057,
    0,
    [
      [0.17, 0],
      [0.243, 0.031],
      [0.25, 0.044],
      [0.25, 0.064],
      [0.39, 0.064],
      [0.412, 0.088],
      [0.412, 0.127],
      [0.406, 0.129],
      [0.406, 0.147],
      [0.412, 0.15],
      [0.412, 0.188],
      [0.391, 0.207],
      [0.327, 0.207],
      [0.321, 0.214],
      [0.314, 0.217],
      [0.302, 0.217],
      [0.293, 0.213],
      [0.276, 0.213],
      [0.259, 0.222],
      [0.001, 0.222],
    ],
    TURNED,
    96
  );
  for (let i = 0; i < 96; i++) {
    c.local(0, 1.196, 0, (i * TAU) / 96, () => {
      c.box(0, 0, 0.411, 0.009, 0.083, 0.009, i % 12 ? BRASS : GOLD, 0.001);
    });
  }
  for (let i = 0; i < 8; i++)
    c.local(0, 1.195, 0, (i * TAU) / 8, () => {
      c.box(0, 0, 0.417, 0.064, 0.078, 0.016, BRONZE, 0.005);
      c.ball(0, 0, 0.429, 0.022, 0.022, 0.012, i ? SCREW : CABOCHON, 12, 7);
    });
  c.ring(0, 1.281, 0, 0.221, 0.004, GOLD);
  c.ring(0, 1.282, 0, 0.113, 0.008, BRONZE);
  c.drum(0, 1.271, 0, 0.107, 0.015, ENAMEL, 0.003, 48);
  c.box(-0.039, 1.287, 0, 0.015, 0.008, 0.114, GOLD, 0.002);
  c.box(-0.007, 1.287, -0.05, 0.061, 0.008, 0.014, GOLD, 0.002);
  c.ball(0.049, 1.286, 0.04, 0.019, 0.009, 0.019, CABOCHON, 16, 8);
}
function socket(c, hand) {
  helix(c, true, hand);
  const a = 0.61;
  c.lathe(
    0,
    0,
    0,
    [
      [0.477, -0.996],
      [0.477, -0.882],
      [0.444, -0.85],
      [0.444, -0.255],
      [0.478, -0.206],
      [0.478, -0.196],
      [0.47, -0.192],
      [0.47, -0.184],
      [0.478, -0.181],
      [0.478, -0.024],
      [0.47, 0],
    ],
    BRASS,
    80,
    a,
    TAU - a
  );
  for (const y of [-0.978, -0.966, -0.842, -0.271, -0.146, -0.064, -0.012])
    c.ring(0, y, 0, y > -0.24 || y < -0.86 ? 0.476 : 0.444, 0.005, GOLD, 60, 6, a, TAU - a);
  // The fine helical inlay on the housing records the handedness.
  for (let j = 0; j < 3; j++) {
    const p = [];
    for (let i = 0; i <= 80; i++) {
      const t = mix(a, TAU - a, i / 80);
      p.push([sin(t) * 0.444, -0.719 + j * lead + (hand * (t - PI) * lead) / TAU, cos(t) * 0.444]);
    }
    c.line(p, 0.006, GOLD, 5);
  }
  for (const s of [-1, 1]) {
    c.box(0.503 * s, -0.636, 0, 0.14, 0.744, 0.262, ONYX, 0.018);
    c.drum(0.51 * s, -0.297, 0, 0.065, 0.068, TURNED, 0.01, 24);
  }
  c.drum(0, -1.185, 0, 0.659, 0.187, ONYX, 0.024, 64);
  c.ring(0, -1.038, 0, 0.661, 0.009, GOLD);
  c.drum(0, -1.29, 0, 0.711, 0.113, BRONZE, 0.017, 48);
  c.drum(0, -1.312, 0, 0.754, 0.055, INK, 0.008, 48);
  // Chamfered enamel plates are engraved L / R in strokes, not decals.
  c.orient([0, -1.101, 0.661], Q(X, -0.24), () => {
    c.box(0, 0, 0, 0.352, 0.176, 0.042, BRASS, 0.01);
    c.box(0, 0, 0.022, 0.334, 0.154, 0.014, ENAMEL, 0.006);
    for (const s of [-1, 1]) c.ball(s * 0.139, 0, 0.033, 0.009, 0.009, 0.006, SCREW, 9, 5);
    const strokes =
      hand < 0
        ? [
            [
              [-0.038, 0.052],
              [-0.038, -0.052],
              [0.043, -0.052],
            ],
          ]
        : [
            [
              [-0.036, -0.052],
              [-0.036, 0.052],
              [0.021, 0.052],
              [0.04, 0.036],
              [0.04, 0.017],
              [0.02, 0.002],
              [-0.036, 0.002],
            ],
            [
              [0.006, 0.002],
              [0.045, -0.052],
            ],
          ];
    for (const line of strokes)
      c.line(
        line.map(([x, y]) => [x, y, 0.031]),
        0.008,
        GOLD,
        6
      );
  });
}
function table(c) {
  for (const hand of [-1, 1]) {
    c.local(hand * offset, 0, 0, 0, () => socket(c, hand));
    c.drum(hand * 1.87, -1.31, -0.49, 0.213, 3.61, ONYX, 0.02);
    for (const y of [-1.25, -1.08, -0.05, 1.94, 2.18]) c.drum(hand * 1.87, y, -0.49, 0.23, 0.065, BRASS, 0.009);
    c.box(hand * 1.87, 1.038, -0.269, 0.043, 1.763, 0.021, TURNED, 0.003);
    for (let i = 0; i < 49; i++)
      c.box(hand * 1.87, 0.179 + i * 0.034, -0.255, i % 6 ? 0.026 : 0.041, 0.003, 0.005, JOINT);
  }
  c.box(0, 2.364, -0.492, 4.26, 0.214, 0.358, ONYX, 0.028);
  for (const z of [-0.379, -0.61]) c.rod([-2.07, 2.182, z], [2.07, 2.182, z], 0.078, TURNED, 24);
  c.orient([0, 1.152, -0.933], Q(X, H), () => {
    c.drum(0, -0.026, 0, 0.877, 0.039, ENAMEL, 0.009, 96);
    for (let r of [0.625, 0.743, 0.786]) c.ring(0, 0.014, 0, r, 0.0027, BRONZE, 80, 5);
  });
  // A pendant protractor makes the axial turn readable when seen end on.
  c.orient([0, 1.152, -0.898], Q(X, H), () => {
    for (const r of [0.878, 1.052]) c.ring(0, 0, 0, r, 0.018, TURNED, 120, 8);
    ticks(c, 0, 0, 0, 1.023, 96, 0.106, BRASS);
    for (let i = 0; i < 8; i++)
      c.local(0, 0, 0, (i * TAU) / 8, () => c.box(0, 0, 0.962, 0.041, 0.024, 0.186, GOLD, 0.006));
    c.ring(0, 0, 0, 0.32, 0.017, BRONZE);
    for (let i = 0; i < 4; i++)
      c.local(0, 0, 0, PI / 4 + i * H, () => c.box(0, 0, 0.602, 0.025, 0.026, 0.55, BRASS, 0.006));
  });
}
export class Tap {
  constructor(host, c) {
    this.host = host;
    this.feed = new DriveTrain();
    this.travel = new DriveTrain();
    this.rotor = new DriveTrain();
    this.torsion = new Spring();
    this.c = c;
    c.make('Sine bar · matched taps', (o) => o.local(...bench.toArray(), 0, () => table(o)));
    this.male = c.make('One turned screw', bolt, { motion: true });
    this.shaft = c.make('Telescopic drive', (o) => o.drum(0, 0, 0, 0.053, 1, TURNED, 0.006, 32), {
      motion: true,
    });
    this.collet = c.make(
      'Three-jaw collet',
      (o) => {
        o.drum(0, 0, 0, 0.079, 0.066, BRONZE, 0.009, 32);
        o.ring(0, 0.017, 0, 0.079, 0.006, GOLD, 36);
        for (let i = 0; i < 3; i++)
          o.local(0, 0, 0, (i * TAU) / 3, () => o.box(0, 0.012, 0.073, 0.039, 0.066, 0.028, TURNED, 0.007));
      },
      { motion: true }
    );
    this.rail = c.make(
      'Travelling saddle',
      (o) => {
        o.box(0, 2.173, -0.414, 0.456, 0.27, 0.616, BRASS, 0.044);
        o.box(0, 2.173, -0.032, 0.264, 0.188, 0.304, ONYX, 0.023);
        o.drum(0, 1.81, 0, 0.069, 0.285, TURNED, 0.01);
        o.drum(0, 1.899, 0, 0.146, 0.14, BRONZE, 0.022);
        for (let i = 0; i < 5; i++) o.ring(0, 1.93 + i * 0.018, 0, 0.149, 0.003, GOLD);
        o.drum(0, 1.762, 0, 0.1, 0.059, TURNED, 0.007);
      },
      { motion: true }
    );
    this.reset();
  }
  reset() {
    this.x = 0;
    this.drag = 0;
    this.feed.reset();
    this.travel.reset();
    this.rotor.reset();
    this.torsion.reset();
    this.angle = this.want = 0;
    this.sink = -raised;
    this.job = 0;
    this.won = 0;
    this.phase = 'ready';
    this.notify();
    this.paint();
  }
  notify() {
    this.last = '';
  }
  angleTo(a) {
    this.want = clamp(a, 0, PI);
    this.job = 0;
    this.phase = 'return';
    this.last = '';
  }
  try(hand) {
    if (!this.c.contains(bench.x + hand * offset, 0.48))
      return this.host.say('Turn the lift further towards the machine room.');
    this.job = hand;
    this.last = '';
    this.phase = 'return';
    this.host.fx('pivot', bench, 0.099);
  }
  flip() {
    this.angleTo(this.want > H ? 0 : PI);
    this.host.fx('pivot', bench, 0.12);
  }
  tick(dt) {
    if (this.phase === 'ready' || this.phase === 'seated') {
      if (this.torsion.x !== 0 || this.torsion.v !== 0) {
        this.torsion.sample(dt, 0, 26, 0.384);
        this.paint();
      }
      return;
    }
    const s = this.sink;
    if (this.phase === 'return') {
      this.sink = this.feed.advance(s, -raised, s > 0 ? 0.719 : 1.31, dt, 8.4, 0.164);
      if (this.sink === -raised) this.phase = 'align';
    } else if (this.phase === 'align') {
      this.angle = clamp(this.rotor.advance(this.angle, this.want, 2.59, dt, 7.34), 0, PI);
      this.x = clamp(this.travel.advance(this.x, this.job * offset, 1.986, dt, 8.64), -offset, offset);
      if (this.angle === this.want && this.x === this.job * offset) {
        if (this.job) {
          const m = gauge(this.angle, this.job);
          this.clearance = m.spare;
          this.phase = m.fits ? 'turn' : 'jam';
        } else this.phase = 'ready';
      }
    } else if (this.phase === 'turn' || this.phase === 'jam') {
      const stop = this.phase === 'turn' ? travel : Math.abs(sin(this.angle)) > 1e-5 ? -0.057 : 0.041;
      // Lead and angle are still coupled in paint(). The rotating
      // contact is loaded harder towards the seat; small asperities
      // repeat at the thread lead, not on an unrelated animation timer.
      const turn = (TAU * s) / lead;
      this.drag =
        smooth(-0.04, 0.066, s) *
        (0.211 + 0.31 * smooth(0.471, 0.836, s) + 0.064 * cos(3 * turn) + 0.046 * sin(turn));
      const rate = s < -0.071 ? 1.061 : 0.639 / (1 + this.drag * 1.301);
      this.sink = this.feed.advance(s, stop, rate, dt, 10.18, 0.159);
      if (this.sink > 0) this.torsion.sample(dt, -this.job * this.drag * 0.144, 19, 0.572);
      if (s <= 0 && this.sink > 0) this.host.fx('roll', bench, 0.073, { rate: 1.23, duration: 1.74 });
      if (this.sink === stop) {
        this.host.fx('strike', bench, 0.139, { rate: this.phase === 'jam' ? 0.71 : 1.18 });
        if (this.phase === 'jam') {
          this.last =
            stop < 0
              ? 'The axis is still oblique. Try 0° or 180°.'
              : 'The crests collide. Try the other socket.';
          this.phase = 'bounce';
          this.torsion.v += this.job * 2.103;
          this.delay = 0.33;
        } else {
          this.won |= this.job > 0 ? 1 : 2;
          this.last =
            this.won === 3
              ? 'Both sockets. One screw.'
              : (this.job > 0 ? 'Right' : 'Left') + ' thread seated · five full turns';
          this.phase = 'seated';
        }
      }
    } else if (this.phase === 'bounce') {
      this.delay -= dt;
      this.torsion.sample(dt, 0, 24, 0.312);
      if (this.delay <= 0) {
        this.job = 0;
        this.phase = 'return';
      }
    }
    if (this.phase === 'return' || this.phase === 'align') {
      this.torsion.sample(dt, 0, 24, 0.361);
      this.drag *= Math.exp(-dt * 11);
    }
    this.paint();
  }
  paint() {
    const m = shift(bench.x + this.x, bench.y, bench.z);
    placeMoving(this.rail, m);
    const y = 1.304 - this.sink;
    const engaged = (-(cos(this.angle) < 0 ? -1 : 1) * TAU * Math.max(0, this.sink)) / lead;
    placeMoving(this.collet, m.clone().multiply(at(0, y, 0, engaged + this.torsion.x)));
    placeMoving(
      this.shaft,
      m
        .clone()
        .multiply(shift(0, y, 0))
        .multiply(new T.Matrix4().makeScale(1, 1.849 - y, 1))
    );
    this.male.userData.part = Math.abs(cos(this.angle)) > 1e-6;
    // y is measured in the stationary female. Rotation matches axial
    // translation by precisely one revolution per lead in either direction.
    const turn = engaged;
    placeMoving(
      this.male,
      m
        .multiply(at(0, 0.599 - this.sink, 0, turn))
        .multiply(projectLeaf([this.angle, 0, 0], 3.45))
        .multiply(shift(0, -0.599, 0))
    );
    this.host.dirty();
  }
  get state() {
    return {
      angle: this.angle,
      want: this.want,
      sink: this.sink,
      x: this.x,
      phase: this.phase,
      won: this.won,
      clearance: this.clearance,
      load: this.drag,
      feed: this.feed.v,
      twist: this.torsion.x,
      last: this.last,
    };
  }
}

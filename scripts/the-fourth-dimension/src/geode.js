// One fracture, read on both sides of the cut. Orthogonal to the saw
// face, the calcite band ends at a row of hollow, faceted crystals.
// Everything measures a few millimetres, including the branching seam.
import { X, Z, PI, sin, cos, Q, seed, mix } from './math.js';
import { build, INK, SLATE, WHITE, LIME, SPAR, CALCITE, GOLD, GILD, ONYX, DEW } from './craft.js';
import { moving, placeMoving, projectLeaf, shift } from './slices.js';

const split = (z) =>
  0.0045 * sin(z * 55 + 0.6) + 0.00181 * sin(109 * z) + 0.00213 * sin(77 * z - 1.88) + 0.0011 * cos(z * 271);
const widths = [
  0, 0.0032, 0.0044, 0.0068, 0.0081, 0.0093, 0.0138, 0.01454, 0.0176, 0.0231, 0.02342, 0.0249, 0.0286, 0.0404,
  0.0527, 0.0623, 0.0918, 0.1,
];
const media = [
  INK,
  SPAR,
  SLATE,
  WHITE,
  ONYX,
  SLATE,
  GOLD,
  INK,
  SPAR,
  WHITE,
  SLATE,
  CALCITE,
  LIME,
  CALCITE,
  LIME,
  CALCITE,
  SLATE,
];
const profile = [
  0.0025, 0.0045, 0.0067, 0.00679, 0.0071, 0.0074, 0.0076, 0.0077, 0.0085, 0.00819, 0.0089, 0.0093, 0.0101,
  0.0109, 0.0115, 0.0121, 0.01, 0.005,
];
// A band is not a scaled drawing. Each point has a different rake and
// thickness; close inspection reveals crystals growing off the fault.
function hem(c, side, cap) {
  const rng = seed(7651 + (side + 1) * 492 + (cap ? 83 : 0));
  const count = cap ? 70 : 89;
  const extent = cap ? 0.12 : 0.1557;
  const map = (s, h, t) => (cap ? [t, h, s * side] : [s * side, h, t]);
  const nodes = [];
  for (let i = 0; i <= count; i++) {
    const t = extent * ((i / count) * 2 - 1);
    const tooth = (rng() - 0.5) * 0.00281;
    const gap = cap
      ? 0.12836 - 0.04731 * (t / 0.12) ** 4 + 0.0079 * sin(t * 66 + side) + 0.00273 * cos(t * 188) + tooth
      : 0.00493 + 0.00936 * (1 - (t / 0.157) ** 2) + side * split(t) + tooth;
    const edge = cap ? 0.1596 : 0.1194;
    const tilt = sin(48 * t + 0.633 * side) + 0.45 * sin(104.9 * t + 0.83 * side);
    const shape = widths.map((w, j) => {
      const a = w / 0.1;
      const ripple = 0.00061 * tilt + 0.00043 * sin(157 * t + j * 0.13) + (0.00031 * tooth) / 0.00281;
      const x = mix(gap, edge, a) + sin(a * PI) * 0.00537 * tilt;
      const y = profile[j] + ripple + (cap ? 0.0091 : 0);
      return map(x, y, t);
    });
    nodes.push(shape);
    // Striated barite, ochre and a dusting of cubic pyrite.
    if (i > 1 && i < count - 1) {
      const n = rng() < 0.28 ? 3 : 1;
      for (let j = 0; j < n; j++) {
        const p = map(gap + 0.0008 + rng() * 0.0011, 0.0034 + (cap ? 0.0091 : 0), t + (rng() - 0.5) * 0.0027);
        const alpha = 0.39 + 0.869 * rng(),
          w = 0.00068 + 0.00141 * rng(),
          l = 0.0013 + rng() ** 2 * 0.00641;
        const q = Q(cap ? X : Z, side * (cap ? -alpha : alpha)).multiply(
          Q(cap ? Z : X, (rng() - 0.5) * 0.573)
        );
        const k = rng() < 0.071 ? GILD : rng() < 0.274 ? WHITE : SPAR;
        c.orient(p, q, () => {
          const a = w * 0.863;
          c.lathe(
            0,
            0,
            0,
            [
              [w, 0],
              [a, l * 0.722],
              [a * 0.948, l],
              [0.00004, l + w * 0.91],
            ],
            k,
            5
          );
        });
      }
      if (rng() > 0.29) {
        const base = shape[8 + Math.floor(rng() * 6)],
          w = 0.00021 + rng() ** 3 * 0.00156;
        c.orient(base, Q(X, rng()).multiply(Q(Z, rng())), () =>
          c.box(0, 0.00012, 0, w, w, w, rng() < 0.56 ? GILD : SLATE)
        );
      }
      if (rng() < 0.09) {
        const [x, y, z] = shape[11];
        c.ball(x, y + 0.00025, z, 0.00072, 0.00054, 0.00084, DEW, 8, 5);
      }
    }
  }
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1],
      b = nodes[i];
    for (let j = 1; j < a.length; j++) {
      c.id = (j % 3) * 0.16 + 0.297;
      const k = media[j - 1],
        s = 0.64 + 0.356 * Math.min(1, j / 7);
      c.zone(s, () => c.quad(a[j - 1], b[j - 1], b[j], a[j], k));
    }
    const under = (a) => [a[0], 0.00011, a[2]];
    for (const j of [0, a.length - 1]) c.quad(a[j], b[j], under(b[j]), under(a[j]), j ? SLATE : ONYX);
    for (const row of i === 1 ? [a] : i === count ? [b] : []) {
      for (let j = 1; j < row.length; j++)
        c.quad(row[j - 1], row[j], under(row[j]), under(row[j - 1]), SLATE);
    }
  }
  const trace = (i, j, h = 0.00019) => {
    const p = nodes[i][j].slice();
    p[1] += h;
    return p;
  };
  if (!cap) {
    const q = side === 1 ? 38 : 59;
    const seam = [
      [q - 14, 17],
      [q - 11, 16],
      [q - 10, 15],
      [q - 4, 14],
      [q - 2, 13],
      [q, 12],
      [q + 2, 10],
      [q + 4, 9],
      [q + 7, 7],
    ];
    c.line(
      seam.map(([i, j]) => trace(i, j)),
      0.00063,
      GOLD,
      6
    );
    c.line(
      [
        [q - 4, 14],
        [q + 4, 14],
        [q + 6, 15],
        [q + 13, 15],
        [q + 14, 16],
        [q + 21, 17],
      ].map(([i, j]) => trace(i, j)),
      0.00038,
      GOLD,
      5
    );
  }
}
export function cleavage(room, point) {
  const pieces = [-1, 1].map((s) => {
    const m = moving(
      build(room, 'Chalcedony · ' + (s < 0 ? 'dawn' : 'dusk'), (c) => hem(c, s, false), { cast: false }),
      false
    );
    const centre = shift(...point.toArray()).multiply(shift(0.1194 * s, 0, 0)),
      local = shift(-0.1194 * s, 0, 0);
    return { m, s, centre, local };
  });
  // The two fixed ends mask the corners of the real portal, rather than
  // painting a dark decal over its contents. The floor remains walkable.
  const ends = build(
    room,
    'Terminal veins',
    (c) =>
      c.local(...point.toArray(), 0, () => {
        for (const s of [-1, 1]) hem(c, s, true);
      }),
    { cast: false }
  );
  return (on, t) => {
    ends.visible = on;
    for (const { m, s, centre, local } of pieces) {
      m.visible = on;
      if (on)
        placeMoving(
          m,
          centre
            .clone()
            .multiply(projectLeaf([s * t * 1.437, 0, 0], 3.83))
            .multiply(local)
        );
    }
  };
}

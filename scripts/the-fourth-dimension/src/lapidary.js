// The stone edge is a pair of ruled surfaces interrupted by a small
// family of related fractures, not a bump texture over an unbroken box.
import { V, X, Z, PI, H, TAU, Q, sin, cos, clamp, smooth, seed } from './math.js';
import { INK, WHITE, CALCITE, BRONZE, BRASS, TURNED, ONYX, GOLD, JOINT } from './craft.js';
export const SPALL = 65,
  VEIN = 66,
  PYRITE = 67,
  PATINA = 68;
function crystal(c, p, n, r, rng, kind) {
  const v = V(0.831 + 0.11 * rng(), 0.148, 0.427)
    .cross(n)
    .normalize();
  const w = V().crossVectors(v, n);
  const base = p.clone().addScaledVector(n, -r * 0.29);
  const upper = base
    .clone()
    .addScaledVector(n, r * (0.75 + 0.846 * rng()))
    .addScaledVector(v, r * 0.37);
  const point = (j, b) => {
    const a = (j * TAU) / 5;
    return (b ? upper : base)
      .clone()
      .addScaledVector(v, r * cos(a) * (b ? 0.593 : 1.02))
      .addScaledVector(w, r * sin(a) * (b ? 0.671 : 1.07))
      .toArray();
  };
  c.id = rng();
  for (let i = 0; i < 5; i++) {
    c.quad(point(i, 0), point(i + 1, 0), point(i + 1, 1), point(i, 1), kind);
    c.tri(point(i, 1), point(i + 1, 1), upper.toArray(), i === 1 ? VEIN : kind);
  }
}
// Local +Z is the exposed arris. yTop and zFront refer to the finished
// surface, not the centre of the stone. Each block has its own fault map.
export function arris(c, x, yTop, zFront, width, depth, height, key, stone = WHITE, damage = 1) {
  const rng = seed(817 * key + 317),
    h = height,
    half = width * 0.5;
  const nicks = [];
  const big = width * (rng() * 0.55 - 0.28);
  for (let i = 0; i < 6; i++)
    nicks.push([
      i ? (rng() - 0.5) * width * 0.941 : big,
      (i ? 0.009 + 0.04 * rng() : 0.072 + 0.026 * rng()) * damage,
      (i ? 0.002 + 0.013 * rng() : 0.029 + 0.015 * rng()) * damage,
      13 * rng(),
    ]);
  const bins = new Set([-half, half]);
  for (const [a, b] of nicks) for (let i = -14; i <= 14; i++) bins.add(clamp(a + (b * i) / 12, -half, half));
  const Xs = [...bins].sort((a, b) => a - b).filter((v, i, all) => !i || v - all[i - 1] > 0.000035);
  const dark = stone === INK || stone === ONYX;
  const loss = (x, v) => {
    let d = 0;
    for (const [a, b, g, e] of nicks) {
      const u = (x - a + 0.29 * v * g) / b;
      if (Math.abs(u) > 1.18) continue;
      const jag = 1 - 0.202 * Math.abs(sin(u * 6.27 + e)) + 0.076 * cos(u * 35 + v * 4 + e);
      d = Math.max(d, g * jag * smooth(1.06, 0.257, Math.abs(u)));
    }
    return clamp(d, 0, height * 0.649);
  };
  c.local(x, yTop, zFront, 0, () => {
    let prev = null,
      last = 0;
    const lanes = [0, 0.056, 0.15, 0.225, 0.307, 0.449, 0.557, 0.634, 0.697, 0.773, 0.884, 0.971, 1];
    const grain = seed(51 + key);
    const source = rng();
    const material = dark ? ONYX : CALCITE;
    for (const x of Xs) {
      const section = lanes.map((v) => {
        const crack = loss(x, v),
          fall = sin(PI * v);
        const island = 0.00069 * fall * (grain() - 0.46) * smooth(0.001, 0.013, crack);
        const e = 0.0042 + crack;
        return [x, -e * (1 - v) ** 1.082 + island, -e * v ** 1.016 + island * 0.6];
      });
      if (prev) {
        const p = 0.5 * (x + last);
        for (let i = 0; i < lanes.length - 1; i++) {
          const depth = loss(p, lanes[i]);
          const A = prev[i],
            B = section[i],
            C = section[i + 1],
            D = prev[i + 1];
          const exposed = depth > 0.0034;
          const calcite = i === 3 || i === 7 || i === 8;
          const k = !exposed ? stone : calcite ? VEIN : dark ? SPALL : material;
          c.id = exposed ? 0.133 + 0.172 * (i % 4) + 0.066 * rng() : source;
          c.station = exposed ? (dark ? 1 : -1) * (lanes[i] + 0.01) : 0;
          const ao = i === 2 || i === 6 ? 0.719 : 0.958;
          c.zone(ao, () => {
            if (rng() > 0.51) {
              c.tri(A, B, D, k);
              c.tri(B, C, D, k);
            } else {
              c.tri(A, B, C, k);
              c.tri(A, C, D, k);
            }
          });
          if (depth > 0.006 && i > 1 && i < 10 && rng() > 0.863) {
            const f = rng(),
              m = V(...A).lerp(V(...C), f);
            const n = V(...B)
              .sub(V(...A))
              .cross(V(...D).sub(V(...A)))
              .normalize();
            if (n.y + n.z < 0) n.negate();
            crystal(c, m, n, 0.00028 + 0.001074 * rng() ** 2, rng, rng() > 0.826 ? PYRITE : VEIN);
          }
        }
        c.id = source;
        c.station = 0;
        c.quad(prev.at(-1), section.at(-1), [x, 0, -depth], [last, 0, -depth], stone);
        c.quad([last, -h, 0], [x, -h, 0], section[0], prev[0], stone);
      }
      prev = section;
      last = x;
    }
    c.box(0, -h + 0.001, -depth / 2, width, 0.002, depth, stone);
    c.box(0, -h / 2, -depth + 0.001, width, h, 0.002, stone);
    for (const s of [-1, 1])
      c.box(s * (half - 0.001), -h * 0.5, -depth * 0.5 - 0.0019, 0.002, h - 0.005, depth - 0.004, stone);
    c.station = 0;
  });
}
export function pinhead(c, x, y, z, d = 1, turn = 0) {
  c.local(x, y, z, turn, () => {
    c.zone(0.672, () => c.drum(0, -0.001 * d, 0, 0.0177 * d, 0.0014 * d, PATINA, 0.00017 * d, 22));
    c.lathe(
      0,
      0,
      0,
      [
        [0, 0],
        [0.0164 * d, 0],
        [0.0164 * d, 0.00063 * d],
        [0.0146 * d, 0.00221 * d],
        [0, 0.00221 * d],
      ],
      TURNED,
      26
    );
    c.box(0, 0.00224 * d, 0, 0.0281 * d, 0.00024 * d, 0.0028 * d, JOINT, 0.00007 * d);
    for (const j of [-1, 1])
      c.box(0, 0.002293 * d, j * 0.00152 * d, 0.0239 * d, 0.00023 * d, 0.00021 * d, GOLD);
  });
}
// A worn steel spindle, compression washers, split lock ring, oil port,
// witness line and two differently indexed screw heads.
export function bearing(c, x, y, z, sign, idx) {
  c.local(x, y, z, 0, () => {
    const lathe = [
      [0, 0],
      [0.05, 0, BRONZE, 0.61],
      [0.055, 0.003],
      [0.057, 0.009],
      [0.057, 0.016, PATINA, 0.624],
      [0.054, 0.018],
      [0.054, 0.032],
      [0.058, 0.033, BRASS],
      [0.06, 0.036, TURNED],
      [0.06, 0.043, BRONZE],
      [0.056, 0.045, PATINA, 0.51],
      [0.056, 0.049, TURNED],
      [0.058, 0.051],
      [0.058, 0.077],
      [0.054, 0.079, PATINA, 0.51],
      [0.054, 0.082, BRASS],
      [0.06, 0.083],
      [0.06, 0.088],
      [0.056, 0.09, BRONZE],
      [0.056, 0.11],
      [0.051, 0.116, TURNED],
      [0.044, 0.122],
      [0.034, 0.122, PATINA, 0.72],
      [0.033, 0.117],
      [0.024, 0.117],
      [0.024, 0.126, TURNED],
      [0.019, 0.129],
      [0, 0.129],
    ];
    c.lathe(0, 0, 0, lathe, BRONZE, 40);
    for (let k = -4; k <= 4; k++)
      c.local(0, 0.049, 0, k * 0.108, () =>
        c.box(0, 0.008, 0.0579, 0.001, k === 0 ? 0.015 : 0.007, 0.00064, k === 0 ? GOLD : JOINT)
      );
    c.orient([0, 0.099, 0.0559], Q(X, H), () => pinhead(c, 0, 0, 0, 0.469, idx * 0.71 + sign * 1.147));
    for (const h of [0.021, 0.023, 0.028, 0.104, 0.1057])
      c.ring(0, h, 0, h < 0.03 ? 0.0541 : 0.056, 0.00047, BRASS, 34, 5);
    c.box(sign * 0.087, 0.062, 0.074, 0.082, 0.089, 0.021, BRONZE, 0.004);
    for (const j of [-1, 1])
      c.orient([sign * 0.104, 0.061 + j * 0.024, 0.0844], Q(X, H), () =>
        pinhead(c, 0, 0, 0, 0.564, idx * 1.817 + j * 0.824)
      );
  });
}

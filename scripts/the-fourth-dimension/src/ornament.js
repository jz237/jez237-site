import { V, X, Y, Z, PI, H, TAU, sin, cos, Q, pos, seed, clamp, mix } from './math.js';
import {
  LIME,
  INK,
  BRASS,
  GOLD,
  JOINT,
  WHITE,
  BRONZE,
  ONYX,
  LIGHT,
  GLASS,
  SLATE,
  TRACE,
  ENAMEL,
  LIQUID,
  build,
} from './craft.js';
export const both = [-1, 1];
export function inGate(c, g, fn) {
  c.turn(g.m, () => fn(c, g.width, g.height));
}
// Brass socket with individually clocked slots.
export function socket(c, x, y, z, r = 0.08) {
  c.drum(x, y, z, r, 0.009, BRONZE, 0.002, 24);
  c.drum(x, y + 0.008, z, r * 0.85, 0.005, BRASS, 0.001, 24);
  for (let j = 0; j < 4; j++)
    c.local(x, y, z, H * j + 0.48, () => {
      c.drum(r * 0.66, 0.013, 0, r * 0.105, 0.0034, BRONZE, 0.0007, 12);
      c.local(r * 0.66, 0.0164, 0, c.rng() * PI, () => c.box(0, 0, 0, r * 0.17, 0.0005, 0.002, JOINT));
    });
}
export function ticks(c, x, y, z, r, n = 60, ratio = 0.09, k = BRASS, start = 0, end = TAU) {
  for (let i = 0; i < n; i++)
    c.local(x, y, z, start + ((end - start) * i) / n, () => {
      const l = r * ratio * (i % 5 ? 0.45 : 1);
      c.box(0, 0, r - l * 0.5, i % 5 ? 0.0028 : 0.005, 0.0017, l, k);
    });
}
export function spindle(c, x, y, z, h = 0.91) {
  c.lathe(
    x,
    y,
    z,
    [
      [0.072, 0],
      [0.072, 0.025],
      [0.053, 0.044],
      [0.053, 0.077],
      [0.039, 0.09],
      [0.032, 0.18],
      [0.023, h - 0.162],
      [0.039, h - 0.14],
      [0.039, h - 0.1],
      [0.024, h - 0.08],
      [0.028, h - 0.04],
      [0.048, h - 0.026],
      [0.04, h],
    ],
    BRONZE,
    14
  );
  c.drum(x, y + 0.089, z, 0.043, 0.012, BRASS, 0.002, 16);
  c.drum(x, y + h - 0.14, z, 0.044, 0.014, BRASS, 0.002, 16);
}
export function rail(c, a, b, count = 4, h = 0.91) {
  const A = pos(a),
    B = pos(b);
  for (let i = 0; i <= count; i++) {
    const p = A.clone().lerp(B, i / count);
    spindle(c, p.x, p.y, p.z, h);
  }
  for (const [y, r, k] of [
    [h, 0.044, BRASS],
    [h - 0.105, 0.013, BRONZE],
    [h * 0.27, 0.011, BRONZE],
  ]) {
    c.rod(A.clone().addScaledVector(Y, y), B.clone().addScaledVector(Y, y), r, k, 12);
  }
}
export function portalFrame(c, g, stone = ONYX, ornate = true) {
  inGate(c, g, (c, w, h) => {
    const x = w / 2;
    for (const s of both) {
      c.box(s * (x + 0.31), h / 2, 0, 0.62, h, 0.76, stone, 0.032);
      c.box(s * (x + 0.089), h / 2, 0, 0.17, h, 0.854, stone === ONYX ? INK : WHITE, 0.011);
      c.box(s * (x + 0.016), h / 2, 0, 0.032, h, 0.883, BRASS, 0.004);
      c.box(s * (x + 0.225), h / 2, 0.395, 0.019, h, 0.033, BRASS, 0.003);
      if (ornate) {
        for (let i = 0; i < 5; i++)
          c.box(s * (x + 0.309 + i * 0.052), h / 2, 0.382, 0.014, h - 0.42, 0.026, BRONZE);
        for (const y of [0, h - 0.21]) c.box(s * (x + 0.398), y + 0.105, 0, 0.49, 0.21, 0.878, stone, 0.017);
        for (let j = 0; j < 3; j++)
          c.box(s * (x + 0.448), 0.21 + 0.023 * j, 0.424, 0.32, 0.01, 0.13, BRASS, 0.003);
      }
    }
    c.box(0, h + 0.285, 0, w + 1.27, 0.57, 0.82, stone, 0.024);
    c.box(0, h + 0.637, 0, w + 1.47, 0.13, 0.94, stone, 0.012);
    c.box(0, h + 0.02, 0, w + 0.076, 0.04, 0.89, BRASS, 0.005);
    c.box(0, h + 0.502, 0.412, w + 1.25, 0.017, 0.012, BRASS);
    c.box(0, 0.003, 0, w, 0.008, 0.4, BRONZE, 0.002);
    for (const s of both) c.box(0, 0.008, s * 0.184, w, 0.005, 0.012, BRASS);
    if (ornate) {
      c.orient([0, h + 0.29, 0.424], Q(X, H), () => {
        c.drum(0, 0, 0, 0.213, 0.026, BRONZE, 0.008, 32);
        c.ring(0, 0.026, 0, 0.185, 0.008, BRASS, 44);
        for (let i = 0; i < 4; i++)
          c.local(0, 0.027, 0, (i * PI) / 4, () =>
            c.box(0, 0, 0, 0.207, 0.007, 0.207, i % 2 ? BRASS : INK, 0.003)
          );
        c.ball(0, 0.04, 0, 0.047, 0.022, 0.047, GOLD, 16);
      });
    }
  });
}
export function column(c, x, y, z, r, h, stone = LIME, n = 36, level = 1) {
  const base = r * 1.3;
  c.box(x, y + 0.13 * r, z, base * 2, 0.26 * r, base * 2, INK, 0.026);
  c.box(x, y + 0.358 * r, z, base * 1.86, 0.196 * r, base * 1.86, stone, 0.019);
  const profile = [
    [1.22, 0.45],
    [1.22, 0.54],
    [1.15, 0.61],
    [1.11, 0.64],
    [1.055, 0.7],
    [1.028, 0.76],
    [1.028, 0.84],
    [1, 0.88],
  ];
  c.lathe(
    x,
    y,
    z,
    profile.map(([a, b]) => [a * r, b * r]),
    stone,
    n
  );
  c.drum(x, y + r * 0.81, z, 1.047 * r, r * 0.034, BRASS, 0.002, n);
  const s = y + 0.88 * r,
    t = y + h - 1.36 * r,
    m = Math.max(1, Math.floor((t - s) / 2.1));
  for (let i = 0; i < m; i++) {
    const f = i / m,
      g = (i + 1) / m,
      dy = (t - s) / m,
      delta = level === 0 ? 0 : 0.004;
    const a = r * (1 - f * 0.095),
      b = r * (1 - g * 0.095);
    c.lathe(
      x,
      s + dy * i,
      z,
      [
        [a - delta, 0],
        [a, delta],
        [b, dy - delta],
        [b - delta, dy],
      ],
      stone,
      n
    );
    if (i)
      c.lathe(
        x,
        s + dy * i,
        z,
        [
          [a - delta, -0.003],
          [a - delta, 0.003],
        ],
        JOINT,
        n
      );
  }
  c.lathe(
    x,
    t,
    z,
    [
      [0.905, 0],
      [0.95, 0.038],
      [0.95, 0.123],
      [0.92, 0.145],
      [0.92, 0.33],
      [1.01, 0.365],
      [1.095, 0.53],
      [1.29, 0.76],
      [1.31, 0.8],
      [1.31, 0.91],
    ].map(([a, b]) => [a * r, b * r]),
    stone,
    n
  );
  c.drum(x, t + 0.259 * r, z, 0.93 * r, 0.049 * r, BRONZE, 0.003, n);
  c.box(x, y + h - 0.345 * r, z, 2.69 * r, 0.24 * r, 2.69 * r, stone, 0.018);
  c.box(x, y + h - 0.105 * r, z, 2.86 * r, 0.21 * r, 2.86 * r, stone, 0.018);
}
export function arcade(c, x, y, z, r, depth = 0.9, band = 0.53, k = LIME, count = 19) {
  c.arch(x, y, z, r + 0.036, r + band - 0.016, depth - 0.056, 0, PI, JOINT, 32);
  for (let i = 0; i < count; i++) {
    const key = i === (count - 1) / 2;
    c.arch(
      x,
      y,
      z,
      r - (key ? 0.04 : 0),
      r + band + (key ? 0.12 : 0),
      depth + (key ? 0.12 : 0),
      (PI * i) / count + 0.002,
      (PI * (i + 1)) / count - 0.002,
      key ? WHITE : k,
      Math.max(2, Math.ceil(42 / count))
    );
  }
  for (const d of both)
    c.arch(x, y, z + d * depth * 0.48, r + band + 0.006, r + band + 0.111, 0.155, 0, PI, k, 48);
}
// Hand laid slabs. A recessed bed is visible down the joint rather than
// light leaking between coincident faces.
export function tiles(c, x0, x1, z0, z1, y, dx, dz, k = LIME, b = 0.012, bed = true) {
  const nx = Math.max(1, Math.round((x1 - x0) / dx)),
    nz = Math.max(1, Math.round((z1 - z0) / dz));
  const w = (x1 - x0) / nx,
    d = (z1 - z0) / nz;
  if (bed) c.box((x0 + x1) * 0.5, y - 0.135, (z0 + z1) * 0.5, x1 - x0, 0.224, z1 - z0, JOINT);
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      c.box(
        x0 + w * (i + 0.5),
        y - 0.068,
        z0 + d * (j + 0.5),
        w - 0.005,
        0.136,
        d - 0.005,
        typeof k === 'function' ? k(i, j) : k,
        b
      );
    }
}
export function astral(c, x, y, z, r, k = BRASS) {
  for (const [a, w] of [
    [1, 0.012],
    [0.968, 0.004],
    [0.846, 0.008],
    [0.32, 0.012],
  ])
    c.ring(x, y, z, r * a, w, k, 80, 5);
  ticks(c, x, y, z, r * 0.95, 96, 0.09, k);
  for (let i = 0; i < 16; i++) {
    c.local(x, y + 0.003, z, (i * PI) / 8, () => {
      const l = r * (i % 2 ? 0.46 : 0.814);
      c.tri([0, 0, 0], [-r * 0.052, 0, r * 0.2], [0, 0, l], BRONZE, [0, 1, 0]);
      c.tri([0, 0, 0], [0, 0, l], [r * 0.052, 0, r * 0.2], k, [0, 1, 0]);
    });
  }
}

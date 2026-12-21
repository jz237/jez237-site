// A small cloister in sunrise. The fruits hang at the ends of individual
// branchlets. Flattened bronze leaves on the pavement echo the living ones.
import { V, X, Y, Q, PI, H, TAU, sin, cos, mix, seed, at } from './math.js';
import { BRASS, BRONZE, ONYX, GOLD, JOINT, LIME, WHITE, TURNED, ENAMEL, GILD, DEW } from './craft.js';
import { column, arcade, portalFrame, ticks, tiles } from './ornament.js';
import { Course, CRYSTAL, WALNUT, PETROL, OLIVE, FRUIT } from './slices.js';
function citrus(c, x, z, id) {
  const rng = seed(31239 + id * 394),
    fork = 1.84 + 0.409 * rng();
  const range = (a, b) => mix(a, b, rng());
  c.local(x, 0, z, rng() * TAU, () => {
    c.lathe(
      0,
      0,
      0,
      [
        [0.833, 0],
        [0.893, 0.063],
        [0.872, 0.123],
        [0.741, 0.143],
        [0.766, 0.282],
        [1.02, 0.851],
        [1.046, 0.87],
        [1.046, 0.94],
        [1.019, 0.966],
        [0.935, 0.966],
        [0.926, 0.875],
        [0.005, 0.875],
      ],
      WALNUT,
      40
    );
    for (const y of [0.224, 0.73, 0.876])
      c.ring(0, y, 0, y < 0.5 ? 0.752 : y < 0.8 ? 0.97 : 1.045, 0.021, BRASS, 40, 6);
    c.drum(0, 0.853, 0, 0.938, 0.062, JOINT, 0.014, 40);
    c.line(
      [
        [0, 0.863, 0],
        [-0.075, 1.301, 0.064],
        [0.041, fork * 0.843, 0.019],
        [0, fork, 0],
      ],
      0.143,
      WALNUT,
      10
    );
    for (let i = 0; i < 9; i++) {
      const a = 2.39996 * i,
        h = range(0.981, 1.81),
        r = range(0.61, 1.11) * (i === 0 ? 0.15 : 1),
        tip = V(r * sin(a), fork + h, r * cos(a));
      if (i === 0) tip.y += 0.54;
      const elbow = V(r * 0.405 * sin(a + 0.33), fork + h * 0.44, r * 0.409 * cos(a + 0.33));
      c.line([[0, fork - 0.084, 0], elbow.toArray(), tip.toArray()], 0.062, WALNUT, 7);
      for (let j = 0; j < 7; j++) {
        const a1 = a + j * 2.4,
          stem = tip.clone().lerp(elbow, rng() * 0.713);
        const u = V(sin(a1), range(-0.42, 1), cos(a1)).normalize();
        const bud = stem.clone().addScaledVector(u, range(0.367, 0.832));
        c.rod(stem.toArray(), bud.toArray(), 0.018, WALNUT, 5);
        if (rng() < 0.642) {
          const h = range(0.083, 0.142);
          c.rod(
            bud.toArray(),
            bud
              .clone()
              .add(V(0, -0.109, 0))
              .toArray(),
            0.008,
            OLIVE,
            4
          );
          c.ball(bud.x, bud.y - 0.111 - h, bud.z, h, h * 0.939, h, FRUIT, 10, 7);
          c.ball(bud.x, bud.y - 0.111 - 0.039 * h, bud.z, h * 0.33, h * 0.107, h * 0.33, OLIVE, 7, 4);
        }
        for (let k = 0; k < 19; k++) {
          const leaf = bud.clone().lerp(stem, rng() * 0.78);
          leaf.add(V(range(-0.167, 0.167), range(-0.119, 0.21), range(-0.131, 0.131)));
          const v = V(range(-1, 1), range(-0.676, 1.063), range(-1, 1)).normalize(),
            w = V().crossVectors(v, Y).normalize();
          const a = leaf.clone(),
            b = leaf.clone().addScaledVector(v, range(0.189, 0.394)),
            m = a
              .clone()
              .lerp(b, 0.426)
              .add(V(0, 0.072, 0));
          const p = m.clone().addScaledVector(w, 0.071),
            q = m.clone().addScaledVector(w, -0.071);
          m.y += 0.039;
          c.id = rng();
          const A = a.toArray(),
            B = b.toArray(),
            P = p.toArray(),
            R = q.toArray(),
            M = m.toArray();
          c.tri(A, P, M, OLIVE);
          c.tri(A, M, R, OLIVE);
          c.tri(M, P, B, OLIVE);
          c.tri(M, B, R, OLIVE);
        }
      }
    }
    for (let i = 0; i < 29; i++) {
      const a = rng() * TAU,
        r = range(1.14, 2.157);
      c.local(sin(a) * r, 0.01, cos(a) * r, 7 * a, () => {
        c.tri([0, 0.003, 0.193], [-0.038, 0, 0], [0.057, 0.005, 0.063], i % 6 === 0 ? GOLD : OLIVE);
        c.tri([0, 0.016, -0.096], [0.057, 0.005, 0.063], [-0.038, 0, 0], i % 6 === 0 ? GOLD : OLIVE);
      });
    }
  });
}
function fountain(c) {
  c.drum(0, 0, 0, 2.818, 0.143, ONYX, 0.026, 88);
  c.drum(0, 0.103, 0, 2.629, 0.236, WHITE, 0.037, 88);
  c.lathe(
    0,
    0.19,
    0,
    [
      [2.53, 0],
      [2.389, 0.209],
      [2.439, 0.27],
      [2.444, 0.316],
      [2.409, 0.358],
      [2.199, 0.358],
      [2.168, 0.302],
      [2.152, 0.13],
    ],
    LIME,
    80
  );
  c.drum(0, 0.287, 0, 2.195, 0.169, CRYSTAL, 0.014, 88);
  for (const r of [2.372, 2.221, 2.25]) c.ring(0, 0.55, 0, r, 0.009, BRASS, 120, 6);
  for (let j = 0; j < 4; j++) {
    c.local(0, 0, 0, j * H, () => {
      c.drum(0, 0.435, 1.341, 0.207, 1.438 - 0.23 * j, ONYX, 0.022, 32);
      const h = 1.831 - 0.23 * j;
      c.drum(0, h, 1.341, 0.237, 0.129, TURNED, 0.013, 32);
      c.drum(0, h + 0.109, 1.341, 0.167, 0.071, ENAMEL, 0.007, 24);
      c.ball(0, h + 0.189, 1.341, 0.112, 0.153, 0.112, CRYSTAL, 24, 12);
      for (let i = 0; i <= j; i++) c.box((i - j * 0.5) * 0.042, h + 0.073, 1.582, 0.016, 0.056, 0.014, GOLD);
      const path = [];
      for (let i = 0; i <= 21; i++) {
        const t = i / 21;
        path.push([0, mix(h + 0.201, 0.452, t) + 1.49 * t * (1 - t), 1.341 + 0.627 * t]);
      }
      c.line(path, 0.014, DEW, 6);
      for (let i = 0; i < 4; i++) c.ring(0, 0.459, 1.968, 0.051 + 0.037 * i, 0.005, DEW, 24, 5);
    });
  }
  c.drum(0, 0.402, 0, 0.528, 0.638, WHITE, 0.022, 48);
  c.drum(0, 0.981, 0, 0.557, 0.13, BRASS, 0.01, 48);
  c.lathe(
    0,
    1.101,
    0,
    [
      [0.391, 0],
      [0.392, 0.081],
      [0.193, 0.29],
      [0.103, 0.499],
      [0.103, 0.674],
      [0.19, 0.693],
    ],
    BRONZE,
    44
  );
  for (let j = 0; j < 4; j++) {
    const h = 0.979 - j * 0.163;
    c.orient([0, 2.421, 0], Q(Y, (PI * j) / 4).multiply(Q(X, 0.739 + j * 0.326)), () => {
      c.ring(0, 0, 0, h, 0.029, TURNED, 96, 10);
      c.ring(0, 0, 0, h + 0.049, 0.006, GOLD, 96, 5);
      ticks(c, 0, 0, 0, h - 0.022, 48, 0.06, GOLD);
      c.ball(0, 0, h, 0.118, 0.118, 0.118, j === 2 ? FRUIT : CRYSTAL, 20, 12);
    });
  }
  c.ball(0, 2.421, 0, 0.236, 0.236, 0.236, GILD, 36, 20);
}
export function plant(host) {
  const r = host.app.rooms.G,
    g = host.ports.echo,
    a = new Course(r, 0);
  r.dormant = false;
  r.sectionDepth = true;
  a.make('Court of four waters', (c) => {
    tiles(c, -12.24, 12.24, -12.24, 12.21, 0, 1.35, 1.35, (i, j) =>
      i === 2 || i === 15 || j === 2 || j === 15 ? ONYX : WHITE
    );
    for (let i = 0; i < 4; i++) {
      c.local(0, 0, 0, i * H, () => {
        const opening = i === 2;
        if (!opening) c.box(0, 3.761, -12.51, 24.6, 7.522, 0.63, LIME, 0.019);
        else {
          for (let s of [-1, 1]) c.box(s * 7.649, 3.761, -12.51, 9.581, 7.522, 0.63, LIME, 0.019);
          c.box(0, 8.535, -12.51, 6.419, 2.203, 0.63, LIME, 0.019);
        }
        for (let b = 0; b <= 6; b++) {
          const x = (b - 3) * 3.888;
          if (!opening || Math.abs(x) > 3) {
            column(c, x, 0, -10.874, 0.389, 5.611, WHITE, 24, 0);
            c.box(x, 7.498, -12.3, 0.763, 1.184, 1.445, WHITE, 0.031);
          }
          if (b < 6 && (!opening || Math.abs(x + 1.944) > 3)) {
            arcade(c, x + 1.944, 5.61, -10.874, 1.62, 0.71, 0.437, LIME, 13);
            c.box(x + 1.944, 2.449, -12.092, 2.841, 4.913, 0.248, PETROL, 0.022);
            c.box(x + 1.944, 0.286, -11.953, 3.027, 0.579, 0.508, WHITE, 0.019);
            for (let k = 0; k < 5; k++)
              c.box(x + 1.944 + (k - 2) * 0.513, 2.58, -11.915, 0.037, 4.15, 0.129, BRASS);
          }
        }
        for (let x of [-2.63, 2.63]) c.box(x, 0.004, -6.691, 0.021, 0.006, 8.287, BRASS);
        c.box(0, 7.52, -11.86, 24.86, 0.329, 1.334, WHITE, 0.035);
        c.box(0, 7.267, -11.344, 24.86, 0.035, 0.454, GOLD, 0.004);
      });
    }
    portalFrame(c, g, ONYX);
    for (const rad of [3.129, 3.263, 3.669, 4.174]) c.ring(0, 0.006, 0, rad, 0.011, BRASS, 160, 5);
    for (let i = 0; i < 16; i++)
      c.local(0, 0, 0, (i * TAU) / 16, () => {
        c.line(
          [
            [0, 0.007, 3.25],
            [-0.124, 0.007, 3.678],
            [0, 0.007, 4.143],
            [0.124, 0.007, 3.678],
            [0, 0.007, 3.25],
          ],
          0.008,
          BRONZE,
          5
        );
      });
    fountain(c);
  });
  let id = 0;
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const k = ++id;
      a.make('Bitter orange · ' + k, (c) => citrus(c, x * 5.53, z * 5.527, k));
    }
  r.u.uSource.value.set(0, 2.421, 0);
  r.shell = null;
  r.redrawSun = true;
  return a;
}

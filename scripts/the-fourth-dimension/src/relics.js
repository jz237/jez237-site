import * as T from 'three';
import {
  V,
  X,
  Y,
  Z,
  Q,
  PI,
  H,
  TAU,
  sin,
  cos,
  seed,
  clamp,
  mix,
  smooth,
  fade,
  mod,
  pin,
  spire,
  drip,
  poolY,
  capY,
  path3,
} from './math.js';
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
  SHELL,
  DEW,
  CALCITE,
  GILD,
  TURNED,
  CABOCHON,
  SCREW,
  SPAR,
  NACRE,
  build,
} from './craft.js';
import { socket, ticks, astral, both } from './ornament.js';
// The break is in cylindrical coordinates. A small Y-shaped branch winds
// around the unseen flank and goes past the joint between drums.
export const fault = [
  [0.0, -0.48],
  [0.51, -0.51],
  [0.74, -0.35],
  [0.95, -0.42],
  [1.16, -0.28],
  [1.25, -0.19],
  [1.52, -0.23],
  [1.68, -0.13],
  [1.87, -0.16],
  [2.08, 0.04],
  [2.4, 0.1],
  [2.54, 0.31],
  [2.94, 0.34],
  [3.21, 0.21],
  [3.98, 0.37],
  [4.67, 0.65],
  [5.1, 0.53],
  [5.39, 0.58],
  [5.75, 0.27],
  [6.2, 0.2],
  [6.53, 0.37],
  [6.77, 0.09],
  [7.36, 0.25],
  [8.3, 0.68],
  [8.76, 0.62],
  [9.12, 0.39],
  [9.53, 0.49],
  [10, 0.22],
];
export function seam(coords = fault, n = 188, shake = 0.022, rand = 28, r = 0.815) {
  const rnd = seed(rand),
    points = [];
  for (let i = 1; i < coords.length; i++) {
    const [a, b] = coords[i - 1],
      [y, t] = coords[i],
      m = Math.max(2, Math.round((n * Math.hypot(y - a, t - b)) / (coords.at(-1)[0] - coords[0][0] + 1)));
    for (let j = 0; j < m; j++) {
      const u = j / m,
        h = mix(a, y, u),
        k = mix(b, t, u) + (!j ? 0 : (rnd() - 0.5) * shake);
      points.push(V(r * sin(k), h, r * cos(k)));
    }
  }
  const [h, k] = coords.at(-1);
  points.push(V(r * sin(k), h, r * cos(k)));
  return points;
}
export function restored(c, x, y, z, h = 10, r = 0.815) {
  const base = h / 10;
  c.local(x, y, z, 0, () => {
    c.box(0, 0.035, 0, 2.2, 0.07, 2.2, INK, 0.014);
    c.drum(0, 0.07, 0, r + 0.15, 0.096, INK, 0.011, 80);
    c.drum(0, 0.166, 0, r + 0.096, 0.026, BRASS, 0.0024, 80);
    c.drum(0, 0.192, 0, r + 0.062, 0.075, INK, 0.009, 80);
    for (let i = 0; i < 6; i++) {
      const a = 0.267 + (i * (h - 0.267)) / 6,
        b = 0.267 + ((i + 1) * (h - 0.267)) / 6;
      c.lathe(
        0,
        a,
        0,
        [
          [r - 0.004, 0],
          [r, 0.006],
          [r, b - a - 0.006],
          [r - 0.004, b - a - 0.001],
        ],
        ONYX,
        96
      );
      if (i)
        c.lathe(
          0,
          a - 0.008,
          0,
          [
            [r - 0.004, 0],
            [r - 0.004, 0.015],
          ],
          BRONZE,
          96
        );
    }
    const branches = [
      [fault, 0.029, 31],
      [
        [
          [1.52, -0.23],
          [1.71, -0.44],
          [1.745, -0.59],
          [1.88, -0.89],
          [1.85, -1.17],
          [2.02, -1.36],
          [2.2, -1.84],
          [2.32, -1.91],
          [2.38, -2.07],
          [2.46, -2.45],
          [2.7, -2.69],
          [2.82, -2.94],
          [2.73, -3.3],
          [2.79, -3.7],
          [3.04, -4.0],
        ],
        0.019,
        44,
      ],
      [
        [
          [1.74, -0.59],
          [1.93, -0.64],
          [2.016, -0.81],
          [2.247, -0.75],
          [2.308, -0.79],
        ],
        0.008,
        5,
      ],
      [
        [
          [2.46, -2.45],
          [2.69, -2.4],
          [2.81, -2.53],
          [2.99, -2.42],
        ],
        0.009,
        19,
      ],
      [
        [
          [2.54, 0.31],
          [2.64, 0.58],
          [2.8, 0.64],
          [3.24, 0.98],
          [3.44, 1.37],
          [3.51, 1.4],
          [3.91, 2.5],
          [4.25, 2.73],
        ],
        0.013,
        26,
      ],
      [
        [
          [6.77, 0.09],
          [6.97, -0.38],
          [7.3, -0.49],
          [7.68, -1.02],
          [7.93, -1.16],
          [8.44, -2.22],
        ],
        0.019,
        24,
      ],
      [
        [
          [1.16, -0.28],
          [1.18, -0.12],
          [1.24, -0.1],
          [1.26, 0.018],
          [1.31, 0.05],
        ],
        0.004,
        1,
      ],
    ];
    // Three nested profiles share the same break. Cut dark margins, then
    // burnish a low, irregular, slightly convex strip of metal into them.
    // All offsets are reprojected onto the drum; a sweep around the rear
    // never floats off its stone, even at a hairline branch.
    for (const [path, size, s] of branches) {
      const original = seam(path, path === fault ? 437 : 159, path === fault ? 0.014 : 0.009, s, r).map((p) =>
        V(p.x, p.y * base, p.z)
      );
      const rand = seed(s + 31),
        station = [],
        ps = [];
      // Preserve the shape of the large fork and trace small brittle chips in
      // the lip of the fracture. They are offsets in the cylinder, not decals.
      for (let j = 1; j < original.length; j++) {
        const p = original[j - 1],
          q = original[j],
          div = Math.max(1, Math.ceil(p.distanceTo(q) / 0.0069));
        for (let k = 0; k < div; k++) {
          const v = p.clone().lerp(q, k / div);
          if (k) v.applyAxisAngle(Y, (rand() - 0.5) * 0.0025);
          ps.push(v);
        }
      }
      ps.push(original.at(-1));
      const bases = [
        -1.137, -1.028, -0.943, -0.852, -0.692, -0.468, -0.182, 0.173, 0.386, 0.659, 0.848, 0.955, 1.024,
        1.142,
      ];
      const levels = [
        0.09, 0.156, 0.331, 0.586, 0.771, 0.884, 0.959, 1, 0.936, 0.781, 0.538, 0.316, 0.169, 0.077,
      ];
      let width = 1;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i],
          u = V(p.x, 0, p.z).normalize();
        const dir = ps[Math.min(ps.length - 1, i + 3)]
          .clone()
          .sub(ps[Math.max(0, i - 3)])
          .normalize();
        const across = V().crossVectors(dir, u).normalize();
        const t = i / (ps.length - 1),
          taper = path === fault ? 1 : 1 - 0.864 * t;
        width = mix(width, 0.66 + 0.6 * rand(), 0.169);
        const w =
          size * (0.793 + 0.077 * cos(i * 0.207) + 0.071 * cos(i * 0.084) + 0.07 * rand()) * taper * width;
        const crown = 0.0012 + w * (0.134 + 0.021 * rand());
        const points = bases.map((lat, j) => {
          const R = r + 0.00032 + levels[j] * crown * (0.911 + 0.132 * rand());
          const v = p.clone().addScaledVector(across, (lat + 0.052 * (rand() - 0.5)) * w);
          const q = V(v.x, 0, v.z).normalize().multiplyScalar(R);
          q.y = v.y;
          return q;
        });
        station.push(points);
      }
      const sample = (i, j) => station[clamp(i, 0, station.length - 1)][clamp(j, 0, bases.length - 1)];
      const edgeN = (i, j) => {
        const line = sample(i + 1, j)
          .clone()
          .sub(sample(i - 1, j));
        const n = sample(i, j + 1)
          .clone()
          .sub(sample(i, j - 1))
          .cross(line)
          .normalize();
        return n.toArray();
      };
      c.id = rand();
      let edge = null;
      for (let i = 0; i < ps.length; i++) {
        // Adjacent quads share position and normal, except where stone,
        // bronze and gold meet. Keep those changes as hard material seams.
        const vs = station[i].map((p, j) => [p.toArray(), edgeN(i, j), {}]);
        if (edge)
          for (let j = 0; j < bases.length - 1; j++) {
            const k = j === 0 || j === 12 ? JOINT : j === 1 || j === 11 ? BRONZE : GILD;
            const vertex = (ar, j) =>
              (ar[j][2][k] ??= c.vert(ar[j][0], ar[j][1], k, j < 2 || j > 11 ? 0.71 : 1, bases[j]));
            const a = vertex(edge, j),
              b = vertex(vs, j),
              d = vertex(edge, j + 1),
              f = vertex(vs, j + 1);
            c.idx.push(a, d, b, b, d, f);
          }
        edge = vs;
      }
    }
    for (const [j, branch] of [
      [
        1,
        [
          [1.17, -0.298],
          [1.209, -0.42],
          [1.27, -0.485],
          [1.241, -0.59],
          [1.319, -0.682],
          [1.311, -0.707],
        ],
      ],
      [
        2,
        [
          [1.69, -0.441],
          [1.63, -0.461],
          [1.59, -0.517],
          [1.55, -0.509],
          [1.47, -0.58],
        ],
      ],
      [
        3,
        [
          [2.69, -2.403],
          [2.718, -2.314],
          [2.666, -2.281],
          [2.703, -2.17],
        ],
      ],
      [
        4,
        [
          [1.365, -0.217],
          [1.397, -0.111],
          [1.438, -0.073],
          [1.442, 0.036],
          [1.483, 0.052],
          [1.498, 0.097],
        ],
      ],
    ]) {
      const ps = seam(branch, 182, 0.009, 82 + j, r + 0.0003).map((p) => V(p.x, p.y * base, p.z));
      c.line(ps, (i, n) => 0.00237 - (0.00212 * i) / n, j === 1 || j === 4 ? GOLD : BRONZE, 5);
    }
  });
}
export function chipped(c, x, y, z, w = 1.94, depth = 0.48, height = 0.21, detail = true) {
  const rng = seed(294);
  c.local(x, y, z, 0, () => {
    const n = detail ? 258 : 46,
      a = w * 0.5,
      b = depth * 0.5,
      m = detail ? 23 : 4;
    const grid = [],
      flakes = [];
    // The ejected chip is undercut towards a diagonal cleavage. Use the
    // same fault on the first return stair, including its ragged second lobe.
    const profile = [
      [-1, 0],
      [-0.522, 0],
      [-0.463, 0.023],
      [-0.438, 0.063],
      [-0.389, 0.061],
      [-0.348, 0.084],
      [-0.308, 0.088],
      [-0.228, 0.071],
      [-0.167, 0.035],
      [-0.114, 0.046],
      [-0.059, 0.029],
      [0.012, 0.017],
      [0.063, 0],
      [1, 0],
    ];
    function notch(u) {
      const j = Math.max(
          1,
          profile.findIndex((pt) => pt[0] >= u)
        ),
        [x, a] = profile[j - 1],
        [z, b] = profile[j];
      return mix(a, b, clamp((u - x) / (z - x)));
    }
    // A fractured face follows an irregular family of crystal boundaries.
    // Distance to the second-nearest nucleus sharpens a flake's perimeter.
    const hash = (x, y, l) => {
      let k = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(l, 982451653);
      k = Math.imul(k ^ (k >>> 13), 1274126177);
      return ((k ^ (k >>> 16)) >>> 0) / 4294967296;
    };
    const cleavage = (x, y, seed) => {
      let a = 1e6,
        b = 1e6,
        tilt = 0;
      const X = Math.floor(x),
        Y = Math.floor(y);
      for (let i = X - 1; i <= X + 1; i++)
        for (let j = Y - 1; j <= Y + 1; j++) {
          const dx = x - i - 0.075 - 0.85 * hash(i, j, seed),
            dy = y - j - 0.075 - 0.85 * hash(i, j, seed + 9);
          const d = dx * dx + dy * dy;
          if (d < a) {
            b = a;
            a = d;
            tilt = dx * (hash(i, j, seed + 3) - 0.5) + dy * (hash(i, j, seed + 17) - 0.5);
          } else b = Math.min(b, d);
        }
      const f = Math.min(1, Math.sqrt(b) - Math.sqrt(a));
      return f * (0.741 + tilt) - 0.217;
    };
    // Concentrate the tessellation at the break. The broad fracture runs
    // diagonally into the lip; three scales of cleavage interrupt that plane.
    const U = (i) =>
      !detail
        ? mix(-1, 1, i / n)
        : i < 29
          ? mix(-1, -0.587, i / 29)
          : i < 211
            ? mix(-0.587, 0.081, (i - 29) / 182)
            : mix(0.081, 1, (i - 211) / (n - 211));
    for (let i = 0; i <= n; i++) {
      const u = U(i),
        x = u * a;
      const wear = -0.0122 * Math.cos(u * 1.57) ** 4;
      const row = (grid[i] = []);
      for (let j = 0; j <= m; j++) {
        let t = j / m;
        const shear = sin(PI * t),
          shape = notch(u + 0.017 * t + 0.026 * t * t);
        const amp = smooth(0.001, 0.048, shape),
          d = 0.0087 + shape;
        t += shear * amp * (rng() - 0.5) * 0.022;
        const l = t * (0.074 + 0.629 * shape),
          f = u + 0.011 * sin(l * 61 + u * 15) + 0.0012 * sin(u * 124 + 14 * l);
        const block =
          0.0143 * cleavage(f * 19 + 28, l * 20 + u * 6, 42) - 0.0077 * cleavage(u * 48 - 7, l * 49, 1);
        const plane = 0.00453 * cleavage((0.924 * u + 0.369 * l) * 93, (0.924 * l - 0.369 * u) * 101, 27);
        const v = d + amp * (block + plane + 0.00152 * (rng() - 0.5));
        const chip = amp * shear * ((rng() - 0.5) * 0.0036 + 0.0058 * cleavage(u * 36 - l * 10, l * 44, 103));
        const q = [
          x + shear * amp * (rng() - 0.5) * 0.00245,
          wear - v * (1 - t) ** 1.172 + chip,
          b - 0.917 * v * t ** 1.291 + chip * 0.49,
        ];
        row.push(q);
      }
    }
    const vAt = (i, j) => V(...grid[clamp(i, 0, n)][clamp(j, 0, m)]);
    const normals = grid.map((row, i) =>
      row.map((q, j) => {
        const u = vAt(i + 1, j).sub(vAt(i - 1, j)),
          v = vAt(i, j + 1).sub(vAt(i, j - 1));
        return u.cross(v).normalize();
      })
    );
    const fragment = (a, b, d, na, nb, nd, col) => {
      const f = V(...b)
        .sub(V(...a))
        .cross(V(...d).sub(V(...a)))
        .normalize();
      const polish = col === WHITE ? 0.77 : 0.31 + 0.387 * rng();
      const add = (q, v) => {
        const n = f.clone().lerp(v, polish).normalize();
        const ao = col === CALCITE ? 0.866 + 0.117 * rng() : 1;
        return c.vert(q, n.toArray(), col, ao);
      };
      c.idx.push(add(a, na), add(b, nb), add(d, nd));
      if (detail && col === CALCITE && rng() > 0.901) {
        const x = 0.072 + 0.783 * rng(),
          y = (1 - x) * rng();
        flakes.push(a.map((v, i) => v * x + b[i] * y + d[i] * (1 - x - y)));
      }
    };
    for (let i = 1; i <= n; i++) {
      const row = grid[i],
        last = grid[i - 1],
        x0 = last[m][0],
        x = row[m][0];
      const a0 = normals[i - 1],
        a1 = normals[i];
      for (let j = 1; j <= m; j++) {
        const A = last[j - 1],
          B = row[j - 1],
          C = row[j],
          D = last[j];
        const nA = a0[j - 1],
          nB = a1[j - 1],
          nC = a1[j],
          nD = a0[j];
        const t = j / m,
          col = notch(U(i) + 0.017 * t + 0.026 * t * t) > 0.008 ? CALCITE : WHITE;
        if (rng() > 0.5) {
          fragment(A, B, D, nA, nB, nD, col);
          fragment(B, C, D, nB, nC, nD, col);
        } else {
          fragment(A, B, C, nA, nB, nC, col);
          fragment(A, C, D, nA, nC, nD, col);
        }
      }
      c.quad(last[m], row[m], [x, 0, -b], [x0, 0, -b], WHITE);
      c.quad([x0, -height, b], [x, -height, b], row[0], last[0], LIME);
    }
    for (const sign of both)
      c.box(sign * (a - 0.002), -height / 2 - 0.004, 0, 0.004, height - 0.012, depth - 0.018, LIME);
    c.box(0, -height / 2, -b + 0.002, w, height, 0.004, LIME);
    c.box(0, -height + 0.01, 0, w, 0.02, depth, LIME);
    if (detail) {
      c.box(0.35, -0.064, b + 0.001, 0.196, 0.004, 0.004, BRONZE);
      for (let i = 0; i <= 20; i++)
        c.box(
          0.252 + 0.0098 * i,
          -0.071 - (i % 5 ? 0.001 : 0.006),
          b + 0.001,
          0.0015,
          i % 5 ? 0.013 : 0.023,
          0.003,
          BRASS
        );
      for (const p of flakes) {
        const r = 0.000098 + rng() ** 3.03 * 0.00121;
        c.ball(
          p[0],
          p[1] + 0.00023,
          p[2] + 0.00023,
          r * 1.37,
          r * 0.87,
          r,
          rng() > 0.127 ? WHITE : SLATE,
          5,
          3
        );
      }
      const hair = seed(8457);
      const atTop = (x, z) => {
        const k = clamp(
          grid.findIndex((q) => q[m][0] >= x),
          1,
          n
        );
        const A = grid[k - 1][m],
          B = grid[k][m],
          u = clamp((x - A[0]) / (B[0] - A[0]));
        const back = mix(A[2], B[2], u);
        return mix(A[1], B[1], u) * clamp((z + b) / (back + b));
      };
      const trace = (x0, z0, dx, dz, radius, count, branch) => {
        const path = [];
        let x = x0,
          z = z0,
          bias = 0;
        for (let i = 0; i < count; i++) {
          if (i) {
            bias = 0.59 * bias + (hair() - 0.5) * 2.04;
            x += dx / count + (Math.abs(dz) * (0.29 * bias + (hair() - 0.5) * 0.59)) / count;
            z += (dz / count) * (0.47 + 1.06 * hair());
          }
          path.push([x, atTop(x, z) + radius * 0.17, z]);
          if (branch && (i === 5 || i === 17))
            trace(x, z, dx * (i === 5 ? -0.767 : 0.482), dz * 0.229, radius * 0.472, 11, false);
        }
        c.line(path, (i, n) => radius * Math.pow(1 - (0.962 * i) / n, 1.41), SLATE, 5);
      };
      for (const [col, x, z, w] of [
        [92, -0.048, -0.137, 0.00074],
        [152, 0.036, -0.112, 0.00056],
        [132, 0.021, -0.039, 0.00034],
        [61, -0.084, -0.045, 0.00061],
      ]) {
        const p = grid[col][m];
        trace(p[0], p[2], x, z, w, 31, col === 92 || col === 152);
      }
    }
  });
}
export function instrument(c, fine = false) {
  // Tip height is y=-.49. Split bearing, fitted brass collet, interrupted
  // diamond knurl and a sixty-division drum. Local Y is the turning axis.
  const steps = fine ? 128 : 56;
  const low = [
    [0.0005, -0.49],
    [0.0082, -0.455],
    [0.0136, -0.383],
    [0.0142, -0.379],
    [0.0154, -0.371],
    [0.0185, -0.357],
    [0.0266, -0.334],
    [0.045, -0.298],
  ];
  for (let i = 1; i < 14; i++) {
    const f = i / 13;
    low.push([mix(0.045, 0.136, f) - 0.00393 * sin(PI * f), mix(-0.298, -0.132, f)]);
  }
  const profile = [
    ...low,
    [0.154, -0.094],
    [0.168, -0.063],
    [0.171, -0.056],
    [0.175, -0.036],
    [0.178, -0.018],
    [0.18, 0.012],
    [0.18, 0.071],
    [0.17, 0.087],
    [0.151, 0.098],
    [0.14, 0.118],
    [0.105, 0.151],
    [0.087, 0.183],
    [0.074, 0.198],
    [0.074, 0.21],
    [0.051, 0.219],
    [0.045, 0.295],
    [0.032, 0.302],
    [0.024, 0.327],
    [0, 0.33],
  ];
  c.lathe(0, 0, 0, profile, TURNED, steps);
  for (const [y, r, w, k] of [
    [-0.374, 0.016, 0.008, INK],
    [-0.081, 0.164, 0.012, BRONZE],
    [-0.025, 0.181, 0.011, BRONZE],
    [0.004, 0.184, 0.005, GOLD],
    [0.039, 0.182, 0.018, BRONZE],
    [0.072, 0.18, 0.005, INK],
    [0.162, 0.107, 0.013, GOLD],
    [0.22, 0.056, 0.017, BRONZE],
    [0.268, 0.052, 0.009, GOLD],
  ]) {
    c.drum(0, y, 0, r, w, k, 0.0012, steps);
  }
  for (let i = 0; i < 60; i++)
    c.local(0, 0.021, 0, (i * TAU) / 60, () => {
      if (!i) return;
      c.box(
        0,
        0,
        0.18,
        i % 5 ? 0.00226 : 0.0057,
        i % 5 ? 0.015 : 0.028,
        0.00241,
        i % 5 ? BRONZE : INK,
        fine ? 0.00037 : 0
      );
      if (fine && i % 5 === 0) {
        c.ball(0, 0.045, 0.18, 0.0028, 0.0028, 0.00146, INK, 12);
        c.ball(0, 0.045, 0.1811, 0.00172, 0.00172, 0.0011, GOLD, 10);
      }
    });
  if (fine) {
    for (const [y, r] of [
      [-0.376, 0.0149],
      [-0.089, 0.15686],
      [-0.069, 0.16318],
      [-0.059, 0.1703],
      [-0.0442, 0.1736],
      [-0.042, 0.1739],
      [-0.04, 0.1744],
      [-0.0362, 0.1751],
      [-0.031, 0.176],
      [-0.027, 0.1766],
      [-0.0102, 0.1787],
      [-0.008, 0.179],
      [-0.0053, 0.1791],
      [0.0021, 0.1795],
      [0.059, 0.18],
      [0.063, 0.1801],
      [0.069, 0.18],
      [0.081, 0.174],
      [0.0905, 0.1648],
      [0.145, 0.1116],
      [0.183, 0.0873],
      [0.1976, 0.0747],
    ]) {
      c.ring(0, y, 0, r, 0.00079, y < -0.07 ? BRONZE : y < -0.01 ? TURNED : GOLD, 112, 5);
    }
    // Chasing runs round the circumference at the joint of the two castings.
    for (let i = 0; i < 84; i++) {
      const a = (TAU * (i + 0.5)) / 84;
      const point = (du, h, r = 0.1825) => [r * sin(a + du), h, r * cos(a + du)];
      const p = point(-0.0296, 0.0478),
        q = point(0, 0.0545),
        t = point(0.0296, 0.0478),
        b = point(0, 0.0411);
      c.quad(p, q, t, b, BRASS);
      c.quad(
        point(-0.021, 0.0478, 0.1828),
        point(0, 0.052, 0.1828),
        point(0.021, 0.0478, 0.1828),
        point(0, 0.0436, 0.1828),
        BRONZE
      );
      if (!(i % 7)) c.ball(...point(0, 0.0478, 0.1831), 0.0017, 0.0023, 0.0014, INK, 8);
    }
    for (let j = 0; j < 96; j++) {
      const a = (j * TAU) / 96;
      const k = (s, h, d) => [(0.048 + d) * sin(a + s), h, (0.048 + d) * cos(a + s)];
      for (const s of both)
        c.line([k(-s * 0.037, 0.238, 0.00256), k(s * 0.037, 0.266, 0.00038)], 0.00064, TURNED, 4);
    }
    // One tiny bifurcated incision, keyed to the repair across the court.
    // Its cutting tool follows the conical surface rather than a plane.
    const mark = (u, t, d = 0) => {
      const f = (t + 0.298) / 0.166,
        a = -0.434 + u;
      const r = mix(0.045, 0.136, f) - 0.00393 * sin(PI * f) + 0.00014 + d;
      return [r * sin(a), t, r * cos(a)];
    };
    for (const seq of [
      [
        [0.018, -0.218],
        [0.011, -0.209],
        [0.037, -0.202],
        [0.031, -0.19],
        [0.07, -0.186],
        [0.056, -0.176],
        [0.119, -0.172],
      ],
      [
        [0.037, -0.202],
        [-0.014, -0.198],
        [-0.068, -0.195],
        [-0.054, -0.187],
        [-0.122, -0.182],
      ],
    ]) {
      c.line(
        seq.map((p) => mark(...p)),
        0.00095,
        BRONZE,
        5
      );
      c.line(
        seq.map((p) => mark(...p, 0.00075)),
        0.00042,
        GOLD,
        6
      );
    }
    for (let i = 0; i < 4; i++) c.ball(...mark(-0.088 + i * 0.071, -0.221), 0.0011, 0.00094, 0.00096, INK, 9);
  }
  for (const [y, axis] of [
    [0.359, X],
    [0.41, Z],
  ])
    c.orient([0, y, 0], Q(axis, H), () => c.ring(0, 0, 0, 0.036, 0.0087, BRONZE, fine ? 48 : 24));
  c.orient([0, 0.042, 0.177], Q(X, H), () => {
    c.drum(0, 0, 0, 0.034, 0.007, BRONZE, 0.002, fine ? 64 : 24);
    if (fine) {
      c.drum(0, 0.005, 0, 0.03, 0.0028, ONYX, 0.0011, 56);
      for (const r of [0.0219, 0.0241, 0.0291, 0.033]) c.ring(0, 0.0073, 0, r, 0.00078, BRASS, 52, 5);
      for (let i = 0; i < 24; i++) {
        const a = (i * TAU) / 24;
        c.ball(
          0.02641 * cos(a),
          0.00779,
          0.02641 * sin(a),
          0.00097,
          0.00068,
          0.00097,
          i % 6 ? GOLD : ENAMEL,
          7
        );
      }
    }
    c.ball(0, 0.007, 0, 0.021, 0.013, 0.021, CABOCHON, fine ? 48 : 20);
  });
}
export function makeBob(r, p = pin, twist = 0) {
  const rig = new T.Group();
  r.scene.add(rig);
  rig.position.copy(p);
  rig.position.y = 0.78;
  build(r, 'Weighing spindle', (c) => instrument(c, r.id === 'C'), { group: rig, cast: false });
  const line = build(r, 'Suspension', (c) => c.rod([0, 0, 0], [0, 1, 0], 0.005, BRONZE, 7), { cast: false });
  const silk = build(r, 'Reflected filament', (c) => c.rod([0, 0, 0], [0, 1, 0], 0.0018, BRASS, 6), {
    cast: false,
  });
  r.bob = { rig, p, twist, line, silk };
}
export function bobState(t) {
  const invert = fade(t, 516, 533, 578, 591);
  const swing = fade(t, 123, 143, 222, 238) * 0.37 * sin(t * 1.37);
  return { invert, swing };
}
export function sway(r, t, age = 0) {
  const { rig, p, twist, line, silk } = r.bob,
    { invert } = bobState(t);
  const swing =
    age > 0
      ? 0.37 *
        sin((t + age) * 1.37) *
        mix(fade(t, 123, 143, 222, 238), r.id === 'C' ? 0.18 : 1, smooth(0, 3, age))
      : bobState(t).swing;
  rig.rotation.set(0.072 * swing, twist + 0.44 * swing, PI * invert - swing * 0.09, 'YXZ');
  rig.position.set(p.x + swing * cos(twist), 0.78 + swing * swing * 0.12, p.z - swing * sin(twist));
  const from = V(0, 0.44, 0).applyQuaternion(rig.quaternion).add(rig.position);
  const limit = r.id === 'C' ? capY + 0.24 : 4.5;
  const dest = V(p.x, mix(limit, poolY, invert), p.z);
  const axis = dest.clone().sub(from);
  for (const o of [line, silk]) {
    o.position.copy(from);
    o.quaternion.setFromUnitVectors(Y, axis.clone().normalize());
    o.scale.y = Math.max(0.0001, axis.length());
  }
  silk.position.x += 0.005;
}
export function bronzeBall(c, R = 0.115) {
  c.ball(0, 0, 0, R, R, R, BRASS, 44);
  for (const a of [-0.27, -0.2, 0.2, 0.27]) {
    c.ring(0, R * a, 0, R * Math.sqrt(1 - a * a), a === 0.27 || a === -0.27 ? 0.0016 : 0.0035, ONYX, 56, 7);
  }
  for (let j = 0; j < 6; j++)
    c.local(0, 0, 0, (j * TAU) / 6, () => {
      c.orient([0, 0, R - 0.002], Q(X, H), () => {
        c.drum(0, 0, 0, 0.018, 0.003, INK, 0.001, 16);
        c.ring(0, 0.003, 0, 0.016, 0.0016, GOLD, 18, 5);
        c.ball(0, 0.003, 0, 0.009, 0.004, 0.009, j ? ENAMEL : WHITE, 12);
      });
    });
}
// The atelier is deliberately off the film rail. These are physical
// instruments, not enlarged texture patches. The keys are millimetres.
export const studies = [
  {
    id: 'vernier',
    name: 'The meridian dial',
    p: [-4.46, 0, 2.21],
    detail: [0.126, 1.114, 0.184],
    dir: [0.29, 0.62, 0.73],
  },
  {
    id: 'winch',
    name: 'The tide winch',
    p: [3.99, 0, 4.34],
    detail: [-0.135, 1.138, 0.241],
    dir: [-0.62, 0.33, 0.74],
  },
  {
    id: 'fossil',
    name: 'The quarry sample',
    p: [-7.52, 0, -8.62],
    detail: [-0.092, 1.118, 0.141],
    dir: [0.31, 0.76, 0.57],
  },
];
function stand(c) {
  c.box(0, 0.06, 0, 1.17, 0.12, 1.02, INK, 0.018);
  c.box(0, 0.154, 0, 1.01, 0.072, 0.88, LIME, 0.006);
  c.box(0, 0.56, 0, 0.828, 0.77, 0.71, ONYX, 0.02);
  for (const s of both) c.box(s * 0.341, 0.557, 0.354, 0.009, 0.711, 0.006, BRASS);
  c.box(0, 0.918, 0, 0.924, 0.045, 0.794, BRONZE, 0.008);
  c.box(0, 0.987, 0, 1.1, 0.112, 0.96, LIME, 0.012);
}
// Slotted, slightly domed screw. Each half of the crown is a circular
// segment with a real wall descending into a blackened screwdriver slot.
function fastener(c, x, y, z, r, clock = 0) {
  c.local(x, y, z, clock, () => {
    c.drum(0, -r * 0.072, 0, r * 1.078, r * 0.098, JOINT, 0.0001, 32);
    c.drum(0, 0, 0, r, r * 0.161, BRASS, r * 0.043, 36);
    c.ring(0, r * 0.169, 0, r * 0.945, r * 0.024, BRONZE, 42);
    const blade = 0.083,
      save = c.id;
    c.box(0, r * 0.162, 0, 1.867 * r, 0.054 * r, 2 * blade * r, JOINT);
    // Build each side of the screwdriver slot as a set of nested
    // circular segments. Interpolate the turner's *local* coordinates;
    // the bearing of the grain stays the same if the clocking changes.
    for (const sign of both) {
      const rings = [
        [0.084, 0.314],
        [0.22, 0.313],
        [0.48, 0.308],
        [0.71, 0.297],
        [0.86, 0.283],
        [0.899, 0.276],
        [0.922, 0.251],
        [0.927, 0.162],
      ];
      let prev = [];
      for (const [u, h] of rings) {
        const start = Math.asin(blade / u),
          row = [];
        for (let j = 0; j <= 40; j++) {
          const a = mix(start, PI - start, j / 40),
            v = u * cos(a),
            w = sign * u * sin(a);
          const pt = [v * r, h * r, w * r];
          const norm = V(
            v * (u > 0.908 ? 1.5 : 0.093),
            u > 0.9225 ? 0.067 : u > 0.908 ? 0.828 : 1,
            w * (u > 0.908 ? 1.5 : 0.093)
          ).normalize();
          c.id = v * r;
          const i = c.vert(pt, norm.toArray(), SCREW, 1, w * r);
          if (j && prev.length) c.idx.push(prev[j - 1].i, i - 1, i, prev[j - 1].i, i, prev[j].i);
          row.push({ i, pt });
        }
        c.id = save;
        if (prev.length) {
          for (const j of [0, 40]) {
            const [a, b] = [prev[j].pt, row[j].pt];
            c.quad(a, b, [b[0], r * 0.172, b[2]], [a[0], r * 0.172, a[2]], BRONZE);
          }
        } else
          c.quad(
            row[0].pt,
            row.at(-1).pt,
            [row.at(-1).pt[0], r * 0.172, sign * r * blade],
            [row[0].pt[0], r * 0.172, sign * r * blade],
            BRONZE
          );
        prev = row;
      }
    }
  });
}
function waterPearl(c, x, y, z, r) {
  // A spherical cap eased into a pinned rim. Normals are continuous
  // through the inflection. aStyle.yzw carries positions above the die
  // in millimetres, so sub-mm refraction doesn't lose float precision.
  const steps = r > 0.003 ? 64 : 32,
    bands = r > 0.003 ? 25 : 14,
    id = c.id;
  for (let j = 0; j <= bands; j++) {
    const t = 2.226 * (1 - j / bands),
      sn = sin(t),
      cs = cos(t);
    for (let i = 0; i < steps; i++) {
      const a = (TAU * i) / steps,
        u = sin(a),
        v = cos(a);
      const m = 1 + 0.013 * sin(3 * a + 0.58) * sn + 0.022 * cos(2 * a) * sn;
      const X = x + r * 0.849 * m * sn * u,
        Z = z + r * 0.849 * m * sn * v;
      const Y = y + r * (0.269 + 0.715 * cs);
      const n = V((sn * u) / 0.849, cs / 0.715, (sn * v) / 0.849).normalize();
      c.id = X * 1000;
      const b = c.vert([X, Y, Z], n.toArray(), DEW, (Y - 0.00212) * 1000, Z * 1000);
      if (j) {
        const d = i + 1 === steps ? b + 1 - steps : b + 1;
        c.idx.push(b - steps, d - steps, d, b - steps, d, b);
      }
    }
  }
  c.id = id;
}
function mark(c, x, y, z) {
  c.local(x, y, z, 0.603, () => {
    c.box(0, -0.002, 0, 0.077, 0.0044, 0.054, BRONZE, 0.00089);
    const h = 0.00212;
    // The two lozenges are cut through the surface, not drawn above it.
    for (let i = 0; i < 4; i++) {
      const axis = (j, r, level) => [r * sin(j * H), level, r * cos(j * H)];
      const corner = (j, level) => [
        0.0378 * Math.sign(sin((j + 0.5) * H)),
        level,
        0.0264 * Math.sign(cos((j + 0.5) * H)),
      ];
      const outer = (j, y) => axis(j, j % 2 ? 0.0378 : 0.0264, y);
      c.tri(outer(i, h), corner(i, h), axis(i, 0.0196, h), BRONZE);
      c.tri(axis(i, 0.0196, h), corner(i, h), axis(i + 1, 0.0196, h), BRONZE);
      c.tri(axis(i + 1, 0.0196, h), corner(i, h), outer(i + 1, h), BRONZE);
      const strip = (a, b, u, v, k) =>
        c.quad(axis(i, a, u), axis(i + 1, a, u), axis(i + 1, b, v), axis(i, b, v), k);
      strip(0.0196, 0.0187, h, h - 0.00045, BRASS);
      strip(0.0187, 0.01675, h - 0.00045, 0.00036, JOINT);
      strip(0.01675, 0.0141, 0.00036, h, BRASS);
      strip(0.0141, 0.0123, h, h, BRONZE);
      strip(0.0123, 0.0115, h, 0.00101, JOINT);
      strip(0.0115, 0.0108, 0.00101, h - 0.0004, GOLD);
      c.tri(
        [0, h - 0.00041, 0],
        axis(i, 0.0108, h - 0.00041),
        axis(i + 1, 0.0108, h - 0.00041),
        ONYX,
        [0, 1, 0]
      );
      c.quad(outer(i, h), corner(i, h), corner(i, 0.00004), outer(i, 0.00004), BRONZE);
      c.quad(corner(i, h), outer(i + 1, h), outer(i + 1, 0.00004), corner(i, 0.00004), BRONZE);
    }
    for (const s of both) {
      fastener(c, s * 0.0296, h, 0, 0.00422, s * 0.987 + 0.051);
      for (let j = -8; j <= 8; j++) {
        c.box(
          j * 0.00406,
          h + 0.000023,
          s * 0.02257,
          0.00031,
          0.000106,
          j % 4 === 0 ? 0.00313 : 0.00129,
          JOINT
        );
      }
    }
    c.orient([0, h - 0.00023, 0], Q(Y, 0.36), () => c.box(0, 0, 0, 0.0042, 0.00047, 0.0042, BRASS));
    // Water rests across the lower wall of the incision.
    waterPearl(c, 0.0091, 0.00146, 0.0082, 0.0078);
    waterPearl(c, 0.0151, 0.00204, 0.0151, 0.00184);
    waterPearl(c, 0.0187, 0.0021, 0.0148, 0.00086);
  });
}
function dial(c, fine) {
  if (!fine) {
    c.drum(0, 1.043, 0, 0.435, 0.036, BRONZE, 0.005, 80);
    c.drum(0, 1.079, 0, 0.424, 0.017, BRASS, 0.002, 80);
    c.drum(0, 1.096, 0, 0.364, 0.013, ONYX, 0.003, 80);
    c.ring(0, 1.107, 0, 0.357, 0.006, GOLD, 96);
    astral(c, 0, 1.111, 0, 0.334);
    c.orient([0, 1.11, 0], Q(Z, 0.98), () => c.ring(0, 0, 0, 0.276, 0.009, BRASS, 80));
    c.orient([0, 1.11, 0], Q(X, 0.73), () => c.ring(0, 0, 0, 0.294, 0.006, BRONZE, 80));
    c.lathe(
      0,
      1.11,
      0,
      [
        [0.054, 0],
        [0.052, 0.015],
        [0.033, 0.023],
        [0.026, 0.033],
        [0.02, 0.058],
        [0.008, 0.193],
        [0.001, 0.298],
      ],
      GOLD,
      42
    );
    const start = c.idx.length;
    c.local(0, 1.118, 0, -0.4, () => {
      c.box(0, 0, 0, 0.015, 0.011, 0.653, BRASS, 0.003);
      c.ball(0, 0.009, 0.283, 0.016, 0.013, 0.016, ENAMEL, 20);
    });
    c.drive = [start, c.idx.length];
  } else {
    ticks(c, 0, 1.097, 0, 0.419, 360, 0.076, JOINT);
    for (let j = 0; j < 48; j++)
      c.local(0, 1.097, 0, (j * TAU) / 48, () => {
        c.drum(0, 0, 0.376, j % 4 ? 0.002 : 0.005, 0.001, BRONZE, 0.0002, 10);
        if (j % 4 === 0) socket(c, 0, 0, 0.377, 0.009);
      });
    mark(c, 0.126, 1.113, 0.184);
    for (let j = 0; j < 5; j++) c.ring(0, 1.11, 0, 0.25 + 0.0025 * j, 0.00048, BRASS, 160, 4, 0.35, 1.47);
  }
}
function winch(c, fine) {
  if (!fine) {
    for (const s of both) {
      c.box(s * 0.308, 1.242, 0, 0.059, 0.4, 0.238, BRONZE, 0.017);
      c.orient([s * 0.308, 1.453, 0], Q(Z, H), () => c.drum(0, -0.047, 0, 0.141, 0.094, BRASS, 0.008, 44));
      c.orient([s * 0.233, 1.438, 0], Q(Z, H), () => c.drum(0, -0.013, 0, 0.219, 0.026, BRONZE, 0.005, 56));
    }
    const start = c.idx.length;
    c.rod([-0.418, 1.438, 0], [0.473, 1.438, 0], 0.065, BRASS, 32);
    c.rod([-0.226, 1.438, 0], [0.226, 1.438, 0], 0.141, INK, 48);
    c.line(
      [
        [0.438, 1.438, 0],
        [0.438, 1.34, 0.237],
        [0.63, 1.34, 0.237],
      ],
      0.023,
      BRASS,
      16
    );
    c.rod([0.477, 1.34, 0.237], [0.643, 1.34, 0.237], 0.041, ONYX, 24);
    c.line(
      Array.from({ length: 799 }, (_, i) => {
        const q = i / 798;
        return [mix(-0.216, 0.216, q), 1.438 + 0.151 * sin(q * TAU * 23), 0.151 * cos(q * TAU * 23)];
      }),
      0.00879,
      BRASS,
      7
    );
    c.drive = [start, c.idx.length];
    c.box(0, 1.07, 0.255, 0.481, 0.054, 0.134, BRONZE, 0.009);
    c.box(0, 1.101, 0.255, 0.438, 0.009, 0.105, BRASS, 0.003);
    c.rod([-0.169, 1.438, 0.149], [-0.134, 1.104, 0.251], 0.0031, BRONZE, 8);
    c.drum(-0.134, 1.105, 0.251, 0.028, 0.008, BRONZE, 0.002, 32);
    c.drum(-0.134, 1.113, 0.251, 0.021, 0.007, BRASS, 0.001, 32);
    c.drum(-0.134, 1.12, 0.251, 0.013, 0.014, BRONZE, 0.0009, 28);
    for (const side of both) c.drum(0.152 * side, 1.106, 0.255, 0.017, 0.006, BRONZE, 0.001, 26);
  } else {
    for (const s of both) {
      fastener(c, s * 0.199, 1.105, 0.255, 0.013, -0.42 * s);
      fastener(c, s * 0.152, 1.112, 0.255, 0.011, s * 0.819);
    }
    for (let i = 0; i < 33; i++)
      c.box(-0.083 + i * 0.0053, 1.10557, 0.253, 0.00084, 0.0002, i % 4 === 0 ? 0.029 : 0.012, BRONZE);
    for (let i = 0; i < 31; i++)
      c.orient([-0.38 + i * 0.00084, 1.438, 0], Q(Z, H), () =>
        c.ring(0, 0, 0, 0.068, 0.00056, BRONZE, 32, 4)
      );
    c.ring(-0.134, 1.1198, 0.251, 0.0187, 0.00055, BRONZE, 64);
    for (let i = 0; i < 5; i++) c.ring(-0.134, 1.1214 + i * 0.00275, 0.251, 0.0129, 0.00069, BRASS, 48);
    // Interlocking lays: four strands, each beaten from five finer wires.
    const A = V(-0.134, 1.127, 0.245),
      B = V(-0.169, 1.438, 0.149),
      D = B.clone().sub(A).normalize();
    const U = V().crossVectors(D, X).normalize(),
      W = V().crossVectors(U, D);
    for (let j = 0; j < 4; j++) {
      const turn = (f) => TAU * 9.3 * f + (j * PI) / 2;
      const pt = (f, t, r) =>
        A.clone()
          .lerp(B, f)
          .addScaledVector(U, r * cos(t))
          .addScaledVector(W, r * sin(t));
      c.line(
        Array.from({ length: 177 }, (_, i) => pt(i / 176, turn(i / 176), 0.00576)),
        0.00393,
        j % 2 ? BRONZE : BRASS,
        8
      );
      for (let w = 0; w < 5; w++) {
        const a = [];
        for (let i = 0; i <= 155; i++) {
          const f = (i / 155) * 0.327,
            angle = turn(f),
            a2 = TAU * (f * 35 + w / 5);
          a.push(
            pt(f, angle, 0.00576)
              .addScaledVector(U, 0.00334 * cos(a2))
              .addScaledVector(W, 0.00334 * sin(a2))
          );
        }
        c.line(a, 0.00104, j % 2 ? BRASS : BRONZE, 5);
      }
    }
    c.local(-0.134, 1.116, 0.251, 0, () => ticks(c, 0, 0.0043, 0, 0.0184, 48, 0.108, JOINT));
  }
}
function fossil(c, fine) {
  // A half-embedded logarithmic whorl. Its width grows at the rate of
  // expansion of successive turns, so adjacent chambers actually meet.
  const rng = seed(2873),
    max = TAU * 3.165,
    k = 0.135;
  const h = 1.1046,
    ratio = Math.tanh(k * PI);
  const origin = V(-0.103, h, 0.018);
  const point = (a, v) => {
    const r = 0.01784 * Math.exp(k * a),
      b = r * ratio,
      theta = a - 1.276,
      beat =
        19.34 * a +
        0.371 * a * a +
        0.203 * sin(a * 1.63) +
        0.223 * sin(6 * a) +
        2.15 * cos(v) +
        0.417 * sin(3 * v),
      ridge = Math.pow(0.5 + 0.5 * cos(beat), 3.91),
      lamella = Math.pow(0.5 + 0.5 * cos(beat * 4.27 + 0.416 * sin(14 * v)), 6.11),
      hum = 0.013 * sin(67.4 * a + 3 * v) + 0.009 * cos(v * 41 + a * 8.6),
      m = 0.968 + 0.111 * ridge + 0.026 * lamella + hum,
      u = r + b * cos(v) * m;
    const p = origin.clone().add(V(u * cos(theta), b * 0.84 * sin(v) * m - 0.00099, u * sin(theta)));
    return { p, r, b, t: theta, ridge, lamella };
  };
  if (!fine) {
    c.box(0, 1.074, 0, 0.922, 0.06, 0.75, WHITE, 0.012);
    for (let i = 0; i < 3; i++)
      c.local(0.33, 1.1057, 0.227 - i * 0.229, 0.17 - i * 0.19, () => {
        for (const s of both) {
          const p = (x, z) => [s * x, 0.0021, z];
          c.quad(p(0, 0.012), p(0.065, 0.033), p(0.065, -0.033), p(0, -0.012), BRONZE);
          c.box(s * 0.053, 0, 0, 0.023, 0.005, 0.061, BRONZE, 0.0016);
        }
      });
    c.line(
      [
        [0.35, 1.1041, 0.368],
        [0.324, 1.1041, 0.152],
        [0.352, 1.1041, 0.047],
        [0.292, 1.1041, -0.097],
        [0.354, 1.1041, -0.37],
      ],
      0.0021,
      JOINT
    );
    const n = 1100,
      slices = 29;
    for (let i = 0; i <= n; i++) {
      const a = max * (1 - (1 - i / n) ** 1.168);
      for (let j = 0; j <= slices; j++) {
        const v = (PI * j) / slices,
          { p, ridge, lamella, t } = point(a, v);
        const u = point(a + 0.001, v).p.sub(point(a - 0.001, v).p);
        const w = point(a, v + 0.003).p.sub(point(a, v - 0.003).p);
        const N = V().crossVectors(u, w).normalize();
        const idx = c.vert(
          p.toArray(),
          N.toArray(),
          SHELL,
          0.62 + 0.38 * sin(v) ** 0.47,
          0.164 + ridge * 0.69 + lamella * 0.148
        );
        if (i && j) {
          const m = idx - slices - 1;
          c.idx.push(idx, m, m - 1, idx, m - 1, idx - 1);
        }
      }
    }
    // The cut follows the last whorl exactly. Share shading normals
    // across the cleavage, not across the sharp edge of the spiral.
    const { b, t, r } = point(max, PI * 0.5);
    c.local(origin.x + r * cos(t), h - 0.00099, origin.z + r * sin(t), -t, () => {
      const nx = 116,
        ny = 24;
      function cap(a, u) {
        const v = clamp(u),
          edge = point(max, a).p;
        const m =
          (Math.hypot(edge.x - origin.x, edge.z - origin.z) - r) * cos(a) +
          ((edge.y - h + 0.00099) * sin(a)) / 0.84;
        const ridge = sin(a * 5.1 + 0.63 * sin(13 * a)) + 0.43 * cos(a * 23.4 + 0.4);
        const rad = v * mix(b, m, smooth(0.64, 1, v)) + 0.00193 * v * (1 - v) * ridge;
        const z =
          -0.00275 +
          0.00223 * v +
          0.00076 * sin(8.6 * v + ridge * 0.6) * v -
          0.00146 * smooth(0.63, 0.81, v) +
          0.00068 * sin(a * 2 + v * 10) +
          0.00053 * sin(a * 7.1 + 5.8 * v) * v +
          0.00029 * cos(a * 33.18) * v ** 2;
        return V(rad * cos(a), 0.84 * rad * sin(a), z * (1 - smooth(0.94, 1, v)));
      }
      for (let i = 0; i <= nx; i++)
        for (let j = 0; j <= ny; j++) {
          const a = (PI * i) / nx,
            u = j / ny,
            p = cap(a, u);
          const dx = cap(a + 0.00028, u).sub(cap(a - 0.00028, u)),
            dy = cap(a, u + 0.001).sub(cap(a, u - 0.001));
          const N = dx.cross(dy).normalize();
          if (!j) N.set(0, 0, -1);
          c.id = a;
          const idx = c.vert(p.toArray(), N.toArray(), NACRE, 0.53 + 0.47 * smooth(0.06, 0.93, u), u);
          if (i && j) {
            const m = idx - ny - 1;
            c.idx.push(idx, m, m - 1, idx, m - 1, idx - 1);
          }
        }
      // Close the spaces between the subdivided rim and its macro profile.
      for (let i = 0; i < nx; i++) {
        const a = cap((PI * i) / nx, 1),
          d = cap((PI * (i + 1)) / nx, 1);
        const back = (p) => [p.x * 0.971, p.y * 0.971, -0.006];
        c.quad(a.toArray(), d.toArray(), back(d), back(a), SHELL);
      }
    });
  } else {
    for (let i = 0; i < 3; i++)
      c.local(0.33, 1.1082, 0.227 - i * 0.229, 0.17 - i * 0.19, () => {
        for (const s of both) fastener(c, s * 0.052, 0, 0, 0.0063, i * 1.69 + s * 0.718);
      });
    for (let j = 0; j < 289; j++) {
      const a = rng() * max,
        v = (rng() > 0.5 ? PI : 0) + 0.24 * (rng() - 0.5);
      const { p } = point(a, v);
      const r = 0.00065 + rng() ** 3 * 0.00361;
      c.ball(
        p.x + r * (rng() - 0.5),
        h - 0.00019,
        p.z + r * (rng() - 0.5),
        r,
        r * 0.87,
        r * 1.29,
        rng() > 0.5 ? SLATE : LIME,
        6,
        4
      );
    }
    // Barite prisms and yellow ochre inclusions inside the fractured mouth.
    const { b, t } = point(max, PI * 0.5),
      r = 0.01784 * Math.exp(k * max);
    c.local(origin.x + r * cos(t), h, origin.z + r * sin(t), -t, () => {
      for (let i = 0; i < 356; i++) {
        const a = rng() * PI,
          u = (0.521 + 0.039 * cos(a * 6.4) + 0.043 * sin(a * 11.7)) * rng() ** 0.54,
          d = b * u;
        const q = Q(X, 1.18 + 0.73 * rng()).multiply(Q(Z, (rng() - 0.5) * 0.69));
        const w = 0.00053 + rng() ** 2 * 0.00387,
          len = 0.0055 + rng() ** 1.5 * 0.0121;
        const col = rng() > 0.902 ? GOLD : rng() > 0.619 ? SPAR : rng() > 0.742 ? WHITE : SLATE;
        c.orient([d * cos(a), d * sin(a) * 0.808, -0.0054], q, () => {
          // Two oblique cleavages, not a uniform pointed roof.
          const count = col === SPAR ? 4 : 6;
          const facet = (j, height, scale = 1) => {
            const a = (TAU * j) / count;
            return [
              w * scale * cos(a),
              height + w * (0.457 * cos(a) - 0.334 * sin(a)),
              w * scale * 0.819 * sin(a + 0.22),
            ];
          };
          const tip = facet(2, len + w * 0.788, 0.14);
          for (let j = 0; j < count; j++) {
            c.id = 0.51 + 0.362 * sin(i * 0.489 + j * 0.933);
            const low = facet(j, len),
              high = facet(j + 1, len);
            c.quad(facet(j, -w), facet(j + 1, -w), high, low, col, null, [0.59, 0.59, 1, 1]);
            c.tri(low, high, tip, col);
          }
        });
      }
    });
    for (let j = 0; j < 16; j++) {
      const x = -0.349 + 0.084 * rng(),
        z = 0.135 + 0.169 * rng(),
        w = 0.0021 + rng() * 0.00474;
      c.ring(x, h + 0.0003, z, w, 0.001, SLATE, 16, 4);
      c.drum(x, h, z, w * 0.51, 0.0005, BRONZE, 0.0001, 13);
    }
  }
}
export function atelier(r) {
  r.studies = studies;
  for (const [i, f] of [dial, winch, fossil].entries()) {
    const { name, p } = studies[i];
    for (const fine of [false, true]) {
      let drive;
      const component = build(
        r,
        name + (fine ? ' • tools' : ''),
        (c) =>
          c.local(...p, 0, () => {
            if (!fine) stand(c);
            f(c, fine);
            drive = c.drive;
            if (fine) for (let j = 0; j < c.style.length; j += 4) c.style[j] += 32;
          }),
        { range: fine ? 13.4 : 0 }
      );
      if (drive) component.userData.drive = drive;
    }
    r.solids.push({ x: p[0], z: p[2], w: 1.08, d: 0.92, h: 1.041 });
  }
}

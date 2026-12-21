// The book's 14 punch bits determine its handset serial as well as a
// mathematical flower. The two scales share the *same* geometry buffer.
import { Craft, BRASS, BRONZE, ENAMEL, GOLD } from './craft.js';
import { TAU, PI, sin, cos, seed } from './math.js';
// Stroke numerals after brass punches. Width 0.6 em; square counters and
// short bent serifs remain legible without depending on browser fonts.
const font = [
  [
    [0.31, 0],
    [0.12, 0.06],
    [0.02, 0.24],
    [0.02, 0.76],
    [0.12, 0.94],
    [0.31, 1],
    [0.5, 0.94],
    [0.6, 0.76],
    [0.6, 0.24],
    [0.5, 0.06],
    [0.31, 0],
  ],
  [[0.106, 0.75], [0.36, 1], [0.36, 0], null, [0.12, 0], [0.59, 0]],
  [
    [0.022, 0.797],
    [0.119, 0.946],
    [0.34, 1],
    [0.518, 0.935],
    [0.596, 0.782],
    [0.567, 0.63],
    [0.02, 0.019],
    [0.603, 0.019],
    [0.603, 0.15],
  ],
  [
    [0.02, 0.842],
    [0.132, 0.973],
    [0.383, 1],
    [0.574, 0.914],
    [0.598, 0.765],
    [0.481, 0.577],
    [0.235, 0.526],
    [0.491, 0.479],
    [0.609, 0.296],
    [0.591, 0.146],
    [0.44, 0.021],
    [0.166, 0.018],
    [0.018, 0.137],
  ],
  [
    [0.48, 0],
    [0.48, 1],
    [0.004, 0.27],
    [0.65, 0.27],
  ],
  [
    [0.57, 1],
    [0.082, 1],
    [0.028, 0.512],
    [0.158, 0.582],
    [0.397, 0.59],
    [0.555, 0.491],
    [0.61, 0.302],
    [0.574, 0.14],
    [0.417, 0.018],
    [0.164, 0.006],
    [0.018, 0.116],
  ],
  [
    [0.552, 0.919],
    [0.421, 0.992],
    [0.206, 0.966],
    [0.043, 0.754],
    [0.016, 0.27],
    [0.088, 0.089],
    [0.232, 0.009],
    [0.461, 0.025],
    [0.6, 0.196],
    [0.609, 0.38],
    [0.483, 0.534],
    [0.272, 0.562],
    [0.035, 0.445],
  ],
  [
    [0.018, 0.847],
    [0.018, 0.985],
    [0.599, 0.985],
    [0.236, 0.013],
  ],
  [
    [0.316, 0.532],
    [0.063, 0.668],
    [0.024, 0.845],
    [0.176, 0.988],
    [0.403, 0.988],
    [0.592, 0.868],
    [0.562, 0.678],
    [0.308, 0.534],
    [0.055, 0.373],
    [0.021, 0.194],
    [0.133, 0.036],
    [0.365, 0.009],
    [0.561, 0.084],
    [0.623, 0.299],
    [0.476, 0.433],
    [0.313, 0.532],
  ],
  [
    [0.06, 0.056],
    [0.217, 0.011],
    [0.417, 0.039],
    [0.581, 0.241],
    [0.598, 0.752],
    [0.523, 0.924],
    [0.376, 0.996],
    [0.151, 0.979],
    [0.018, 0.837],
    [0.008, 0.616],
    [0.139, 0.472],
    [0.347, 0.444],
    [0.582, 0.553],
  ],
];
function figures(c, number, x, y, z, h, k) {
  let i = -1;
  for (const ch of String(number).padStart(4, '0')) {
    i++;
    const u = x + (i - 1.5) * h * 0.976 - h * 0.308;
    let previous;
    for (const item of font[+ch]) {
      if (!item) {
        previous = undefined;
        continue;
      }
      const a = [u + item[0] * h, y + item[1] * h, z];
      if (previous) c.rod(previous, a, h * 0.029, k, 6);
      previous = a;
    }
  }
}
function flower(c, id, surface, k) {
  const petals = 4 + (id % 7),
    lace = 2 + (Math.floor(id / 97) % 4);
  const phase = ((id % 109) * TAU) / 109,
    points = [];
  for (let j = 0; j <= 256; j++) {
    const t = (j * TAU) / 256,
      r = 0.993 + 0.118 * sin(t * petals + phase) + 0.057 * cos(t * lace + phase);
    points.push([sin(t) * r, 1.704 + cos(t) * r, surface]);
  }
  c.line(points, 0.0064, k, 5);
  for (let i = 0; i < petals; i++) {
    const a = phase + (i * TAU) / petals;
    c.ball(1.181 * sin(a), 1.704 + 1.181 * cos(a), surface, 0.016, 0.016, 0.006, k, 9, 5);
  }
}
export function leafToken(id) {
  const c = new Craft(id);
  // Correct orientation on the outside of the closed cover when its
  // hinge has turned through a half-circle.
  c.local(0, 0, 0, PI, () => {
    flower(c, id, 0.273, GOLD);
    figures(c, id, 0, 0.315, 0.275, 0.137, GOLD);
    for (const x of [-1, 1])
      for (const y of [0.17, 3.233]) {
        c.line(
          [
            [x * 0.932, y, 0.276],
            [x * 1.123, y, 0.276],
            [x * 1.123, y + (y < 1 ? 0.213 : -0.213), 0.276],
          ],
          0.011,
          BRASS,
          6
        );
      }
  });
  figures(c, id, 0, 0.092, 0.029, 0.118, BRONZE);
  const rng = seed(id * 49 + 71);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 13; j++) {
      const h = 2.986 - j * 0.037;
      const rect = rng() > 0.43 ? 0.17 : 0.083;
      c.box(s * (1.061 - rect * 0.5), h, 0.024, rect, 0.008, 0.008, BRONZE);
    }
    for (let j = 0; j < 3; j++) {
      const h = 2.812 - j * 0.072;
      c.box(s * (0.26 + 0.114 * rng()), h, 0.028, 0.303, 0.014, 0.013, ENAMEL);
    }
  }
  return c.geometry();
}

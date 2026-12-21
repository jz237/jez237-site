import * as T from 'three';
import {
  V,
  X,
  Y,
  Z,
  Q,
  H,
  PI,
  TAU,
  arc,
  sin,
  cos,
  atan2,
  mod,
  clamp,
  mix,
  ramp,
  smooth,
  fade,
  facing,
  drip,
  pin,
  spire,
  cab,
  capY,
  pos,
} from './math.js';
import { stairPt, stairsZ, stairTop, stepHeight } from './gates.js';
import { orderAt } from './court.js';
import { rolling, ballPortal, ballEnd, beadAt, impact, upper } from './experiments.js';
import { turnPoint, bank } from './nave.js';
import { goldPoint, trip, actRotation, leafMatrix, seamTrack } from './fold.js';

export const startEye = V(1.054, 0.139, -2.218),
  startFocus = V(0.182, 0.21, -3.969),
  startLens = 46.3;
export const poster = {
  room: 'C',
  p: V(-3.02, 1.286, 4.575),
  q: facing([-3.02, 1.286, 4.575], [0.52, 2.462, -4.77]),
  fov: 58,
  focus: 9,
};
export const crossings = [];
const quat = (m) => new T.Quaternion().setFromRotationMatrix(m);
// Time-aware cubic Hermite. Limit the handles at local extrema so the lens
// cannot poke through a wall just because two adjacent beats differ in length.
function segment(a, b, t) {
  const h = b.t - a.t,
    f = clamp((t - a.t) / h),
    s = f * f * (3 - 2 * f);
  return a.v.map((v, i) => mix(v, b.v[i], s) + f * (1 - f) * h * (a.d[i] * (1 - f) - b.d[i] * f));
}
function tangents(keys) {
  keys.forEach((k, i) => {
    const a = keys[Math.max(0, i - 1)],
      b = keys[Math.min(keys.length - 1, i + 1)];
    k.d = k.v.map((x, j) => {
      if (a === k || b === k || k.still) return 0;
      const l = (x - a.v[j]) / (k.t - a.t),
        r = (b.v[j] - x) / (b.t - k.t);
      if (l * r <= 0) return 0;
      return (2 * l * r) / (l + r);
    });
  });
}
// All keys live on a developed (unwrapped) manifold. Charts change, but
// position, quaternion and the first derivative are interpolated continuously.
export class Director {
  constructor(gates) {
    this.g = gates;
    let chart = { time: 0, room: 'C', m: new T.Matrix4(), back: new T.Matrix4(), rot: Q(), id: 'pool' };
    this.charts = [chart];
    this.keys = [];
    const keys = this.keys;
    const add = (t, p, aim, fov = 52, up = Y, still = false) => {
      const a = pos(p),
        b = pos(aim),
        focus = a.distanceTo(b);
      const q = quat(chart.m).multiply(facing(a, b, up));
      const prev = keys.at(-1);
      if (prev && prev.t >= t) throw Error('Nonmonotone camera key ' + t);
      if (prev && q.dot(prev.q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      keys.push({ t, q, still, v: [...a.applyMatrix4(chart.m).toArray(), ...q.toArray(), fov, focus] });
    };
    const cross = (t, id, x, y, target, lens, up = Y) => {
      const gate = gates[id];
      if (chart.room !== gate.room.id) throw Error('Incorrect chart ' + id);
      add(t, V(x, y, 0).applyMatrix4(gate.m), target, lens, up);
      const m = chart.m.clone().multiply(gate.out.map),
        back = m.clone().invert();
      chart = { time: t, m, back, rot: quat(back), room: gate.out.room.id, id };
      this.charts.push(chart);
    };
    // I · Wait for the corona. Look past it, but do not yet see over the lip.
    add(0, startEye, startFocus, startLens, Y, true);
    add(1.6, startEye, startFocus, startLens, Y, true);
    add(4.98, [0.724, 0.166, -2.846], [0.18, -0.067, -4.525], 43);
    add(8.77, [-0.021, 0.237, -3.963], [-0.247, -0.024, -5.059], 39);
    add(12.36, [-0.428, 0.145, -4.681], [-0.205, -0.038, -5.114], 36);
    add(15.61, [-0.733, 0.105, -4.447], [-0.124, -0.017, -5.086], 36);
    add(21.53, [-1.852, 0.337, -2.882], [-1.44, 0.404, -4.18], 44);
    add(25.6, [-2.021, 0.8, -3.46], [-1.5, 0.781, -4.13], 43);
    add(29.21, [-1.143, 0.939, -3.272], [-1.5, 0.794, -4.12], 39);
    add(34.12, [-0.325, 1.027, -2.338], [-0.769, 0.833, -4.666], 47);
    add(38.6, [0.781, 1.16, -2.676], [3.913, 1.69, -5.19], 49);
    add(43.6, [2.931, 1.39, -3.234], [4.199, 1.36, -4.682], 46);
    add(47.32, [3.86, 1.579, -4.231], [4.221, 1.514, -4.634], 40);
    add(51.43, [3.534, 1.919, -3.676], [4.172, 1.978, -4.568], 45);
    add(56.2, [2.836, 1.985, -0.764], [3.092, 2.323, -5.38], 54);
    add(60, [1.536, 1.531, 2.13], [0.448, 2.181, -6.921], 56);
    // II · A second event belongs to two eyes.
    add(65, [0.716, 2.103, 2.559], [-0.441, 2.432, -7.57], 55);
    add(70.93, [-0.44, 5.388, -0.58], [0.03, 1.016, -6.73], 58);
    add(73.96, [-0.27, 5.779, -0.908], [0.162, 1.204, -6.024], 58);
    add(77.9, [0.66, 5.65, -1.19], [0.27, 1.516, -6.54], 59);
    add(83.55, [-1.851, 4.349, -2.44], [0.396, 1.73, -7.8], 56);
    add(89.5, [-1.418, 3.044, -4.862], [0.07, 1.07, -8.38], 54);
    add(94.1, [0.578, 2.197, -5.945], [0.37, 0.347, -10.12], 55);
    add(98, [0.648, 1.76, -6.882], [0.174, -0.477, -11.5], 54);
    cross(101, 'threshold', 0.326, 1.636, [-0.167, -1.395, -13.51], 55);
    add(103.4, [0.138, 7.254, 7.585], [0.05, 0.962, -4.549], 56);
    add(107.26, [-0.636, 7.543, 6.557], [-0.294, 0.424, -7.5], 61);
    add(111.37, [-1.187, 7.346, 6.179], [-4.511, 6.33, 6.73], 59);
    add(114.92, [-0.289, 7.386, 6.254], [-0.022, 7.815, 8.323], 56);
    add(117.46, [0.873, 7.674, 6.332], [1.827, 7.941, 8.301], 56);
    add(120.52, [2.139, 7.269, 5.622], [4.129, 6.059, 5.524], 58);
    add(122.66, [2.96, 6.283, 3.448], [4.445, 5.77, -4.59], 58);
    add(126.53, [5.973, 3.978, -3.415], [4.425, 3.22, -5], 55);
    add(129.9, [4.63, 1.853, -6.837], [4.478, 1.656, -5.91], 56);
    // III · Occultations in both directions. Keep the split in the foreground.
    const orbit = (t, a, y, d = 1.896, shift = 0.28, lens = 60) => {
      const p = V(spire.x + d * sin(a), y, spire.z + d * cos(a));
      const aim = V(spire.x + cos(a) * shift, y + 0.17, spire.z - sin(a) * shift);
      add(t, p, aim, lens);
    };
    orbit(132.22, -2.85, 1.732, 1.466, 0.16);
    orbit(137.51, -2.19, 1.701, 1.36, 0.479, 65);
    orbit(141.87, -1.604, 1.393, 1.733, 0.724, 66);
    orbit(146.25, -1.03, 1.601, 1.741, 0.79, 66);
    orbit(150.87, -0.3, 1.719, 1.396, 0.28, 57);
    orbit(154.86, 0.388, 1.856, 1.844, 0.686, 63);
    orbit(159.02, 1.145, 2.238, 2.462, 0.529, 67);
    orbit(162.61, 1.273, 2.719, 2.727, 0.086, 67);
    orbit(167.98, 0.427, 2.042, 2.071, -0.537, 63);
    orbit(172.21, -0.446, 1.533, 1.659, -0.669, 63);
    orbit(176.85, -1.491, 1.48, 1.612, -0.54, 61);
    orbit(181.59, -2.527, 2.084, 1.333, -0.243, 57);
    orbit(183.82, -2.868, 2.5, 1.44, -0.097, 57);
    add(187.38, [5.954, 2.291, -6.342], [6.08, 1.758, 0.78], 52);
    add(192.88, [6.37, 1.343, -3.529], [6.37, 1.453, 1.9], 40);
    add(196.28, [6.365, 1.212, -2.28], [6.366, 1.514, 2.41], 38);
    add(200, [6.566, 1.451, -1.977], [6.368, 1.485, 1.442], 42);
    // IV · The outside must be measured before the interior opens.
    add(204.44, [7.522, 1.766, -1.573], [11.79, 1.365, 1.994], 55);
    add(206.78, [9.398, 1.637, -1.463], [12.277, 1.515, 2.057], 59);
    add(209.57, [9.872, 1.43, 1.331], [12.162, 1.497, 2.091], 57);
    add(214.41, [10.488, 1.29, 3.935], [12.19, 1.454, 2.1], 59);
    add(218.67, [12.231, 1.652, 4.071], [12.436, 1.434, 2.83], 57);
    add(221.72, [12.95, 1.794, 3.693], [12.67, 1.69, 2.803], 61);
    add(225, [12.972, 1.653, 2.128], [12.612, 1.58, 1.809], 67);
    add(228.12, [12.968, 1.397, 0.414], [12.648, 1.482, 1.382], 64);
    add(231.22, [11.924, 1.135, 0.089], [12.442, 1.24, 1.253], 60);
    add(235.5, [9.808, 1.635, 0.477], [12.215, 1.462, 2.28], 62);
    add(239.93, [9.69, 1.742, 2.437], [12.15, 1.469, 2.159], 61);
    add(243.46, [9.652, 1.712, 4.37], [12.256, 1.46, 2.231], 55);
    add(246.7, [10.515, 1.61, 3.687], [13.13, 1.537, 1.411], 61);
    cross(250, 'cabinet', 0.249, 1.467, [18.92, 1.85, -3.71], 58);
    add(253.37, [0.275, 1.483, 34.766], [-0.194, 2.937, 10.49], 63);
    add(257.41, [1.778, 2.183, 31.7], [-0.862, 12.69, 5.727], 68);
    add(263.84, [3.478, 5.063, 19.81], [-3.331, 7.628, 1.049], 64);
    add(269.86, [-1.14, 4.88, 6.79], [-0.881, 1.139, -9.339], 58);
    add(275.46, [-5.734, 3.268, -6.711], [-2.14, 2.58, -17.87], 59);
    add(278.16, [-4.262, 1.51, -12.316], [-3.596, 0.396, -15.985], 56);
    // V · Four rises, no descending dolly.
    const step = (t, i, x, y, z, u, v, w, lens = 57) =>
      add(t, stairPt(i, x, y, z), stairPt(i, u, v, w), lens);
    for (let i = 0; i < 4; i++) {
      const t = 280 + i * 8;
      step(t, i, -3.613, 1.548, 3.38, -3.569, i ? 2.198 : 0.77, -1.555, 58);
      step(t + 2.368, i, -3.526, 2.119, 1.072, -3.58, 2.711, -2.6, 59);
      step(t + 5.02, i, -3.525, 3.294, -1.763, -3.434, 3.366, -4.859, 58);
      if (i < 3) step(t + 6.812, i, -3.626, 3.582, -3.232, -2.177, 3.353, -4.725, 59);
      else step(t + 6.77, i, -3.554, 3.587, -2.106, -3.56, 3.398, -3.68, 59);
    }
    // Fourth landing is identified with the entrance on the lower level.
    cross(311.43, 'crown', -0.041, 1.548, [-5.643, 9.193, -15.55], 59);
    add(312.63, [-3.465, 1.557, -14.406], [-4.125, 0.95, -15.457], 55);
    add(314.08, [-3.874, 1.036, -14.715], [-3.611, 0.216, -15.967], 49);
    add(316.24, [-3.943, 1.573, -15.141], [-3.227, 2.464, -20.818], 44);
    add(317.59, [-3.937, 1.22, -15.274], [-3.22, 2.08, -19.64], 45);
    add(320.54, [-3.966, 1.299, -16.538], [-3.24, 1.151, -17.141], 48);
    add(322.36, [-4.18, 0.979, -16.12], [-3.248, 0.298, -15.803], 55);
    add(324.146, [-3.655, 0.628, -14.182], [-2.531, 0.155, -13.636], 56);
    add(325.74, [-3.636, 1.237, -12.125], [-1.259, 0.746, -13.583], 64);
    add(327.22, [-2.528, 2.275, -10.836], [0.048, 6.539, -13.027], 45);
    add(328.55, [-0.857, 3.671, -10.871], [1.254, 6.801, -13.165], 34);
    add(329.79, [0.975, 5.296, -10.628], [2.393, 6.48, -13.06], 43);
    add(331.91, [4.464, 7.665, -11.723], [3.35, 6, -15.39], 59);
    add(333.48, [5.865, 7.883, -13.536], [3.465, 5.697, -16.644], 54);
    add(336.96, [5.085, 6.358, -16.771], [3.45, 4.645, -20.237], 51);
    add(340.054, [6.528, 5.459, -18.792], [4.979, 3.72, -20.957], 54);
    add(342.58, [5.736, 2.456, -16.752], [5.52, 0.405, -18.4], 61);
    add(345.68, [4.969, 1.094, -17.716], [6.725, 0.416, -18.533], 58);
    for (const [t, x, y, l, h] of [
      [348, 5.69, 1.331, 0.102, 0.581],
      [351.5, 7.123, 1.54, -0.08, 0.751],
      [354.73, 8.59, 1.386, -0.148, 0.719],
      [357, 9.768, 1.523, 0.156, 0.566],
    ]) {
      add(t, turnPoint(x, y, l), turnPoint(x + 2.32, h), 60, V(0, cos(bank(x)), sin(bank(x))));
    }
    cross(359.41, 'hinge', 0.07, 1.514, turnPoint(14, 1.403), 59, Z);
    // VI · Witness the projection, the plan, and then a true cut through W.
    add(361, [0.131, 1.721, 9.858], [0, 3.978, 0], 59);
    add(365.42, [-2.239, 2.915, 7.919], [0.04, 4.739, 0], 63);
    add(371.08, [-5.95, 4.999, 5.427], [0, 4.653, 0], 61);
    add(375.96, [-6.288, 9.551, 4.667], [0, 3.971, 0], 61);
    add(381.2, [-0.554, 10.828, 4.099], [0, 0.707, 0], 55);
    add(386.16, [0.126, 10.898, 3.871], [0, 0.587, 0], 54);
    add(391.74, [5.014, 8.096, 6.84], [0.092, 4.883, 0], 56);
    add(396.26, [5.53, 4.141, 2.657], [0, 4.858, 0], 61);
    add(399.93, [6.612, 3.807, 1.037], [0, 4.92, 0], 55);
    add(404.87, [6.72, 4.098, -3.831], [0, 4.98, 0], 61);
    add(410.84, [3.123, 6.375, -6.113], [0, 4.61, 0], 62);
    add(416.57, [-1.556, 4.394, -6.994], [0, 4.617, 0], 59);
    add(423.39, [-4.889, 2.631, -3.219], [0, 4.657, 0], 63);
    add(428.65, [-5.891, 1.788, 0.72], [0, 3.78, 0], 66);
    add(433.41, [-6.332, 2.698, 1.621], [0.416, 4.033, -0.096], 61);
    add(438.32, [-5.7, 3.145, -3.879], [-0.427, 3.56, -8.984], 60);
    add(442.24, [-1.766, 2.779, -6.767], [0.027, 3.18, -9.683], 57);
    cross(445, 'iris', 0.006, 2.273, [0.227, 4.307, -14], 61);
    // VII · Hold a single track in the rotating building. The broad view
    // comes after the seam returns to the heel of the column.
    add(449, [-1.66, 3.371, 11.29], [-2.063, 7.219, -0.821], 67);
    add(453.2, [-6.51, 4.279, 9.028], [-5.651, 4.629, -0.47], 67);
    add(457.18, [-7.168, 2.848, 4.853], [-5.177, 1.986, 0.416], 57);
    add(461, [-4.885, 1.308, 2.811], goldPoint(461), 49);
    const curveKeys = [
      [0.03, -5.162, 1.551, 2.548],
      [0.1, -5.452, 4.12, 2.948],
      [0.18, -5.28, 8.437, 4.837],
      [0.258, -3.363, 11.193, 4.676],
      [0.332, 0.214, 12.635, 5.988],
      [0.42, 2.982, 10.973, 4.189],
      [0.506, 2.077, 9.648, 5.498],
      [0.6, 1.867, 7.643, 8.645],
      [0.659, 1.082, 6.231, 8.868],
      [0.729, 0.017, 5.507, 8.936],
      [0.82, -2.817, 3.911, 8.791],
      [0.899, -5.539, 2.024, 7.991],
      [0.955, -5.533, 1.641, 5.622],
      [1, -4.909, 1.468, 3.758],
    ];
    for (const [s, x, y, z] of curveKeys) {
      const u = 0.5 - sin(Math.asin(1 - 2 * s) / 3),
        t = 461 + 40 * u;
      add(t, [x, y, z], goldPoint(t), s < 0.15 ? 48 : 53);
    }
    add(505.25, [-8.614, 5.21, 12.314], [-3.19, 4.68, 0.66], 58);
    add(511.6, [-25.573, 16.081, 35.755], [-0.482, 0.052, -1.75], 59);
    add(516.22, [-30.311, 24.962, 38.444], [1.15, 0.608, -1.55], 54);
    add(520.48, [-25.44, 18.533, 34.815], [0.688, 0.941, -1.774], 58);
    add(525.5, [-9.654, 6.179, 9.004], [-9.063, 2.407, -7.377], 56);
    add(529.6, [-9.011, 2.344, -3.38], [-8.927, 2.021, -12.162], 53);
    add(532.4, [-8.887, 1.638, -9.337], [-8.94, 1.367, -14.981], 52);
    cross(534.5, 'latch', 0.006, 1.57, [-8.812, 1.364, -16.963], 55);
    // VIII · One wet coordinate. In the overhead chart the ceiling is its
    // own return aperture. The forward vector passes through the pole.
    add(537.3, [-4.514, 1.368, 8.566], [-1.208, 1.141, -2.657], 57);
    add(541.86, [-1.518, 1.307, 4.373], [-0.544, 0.753, -4.185], 51);
    add(546.62, [0.831, 0.424, -0.225], [-1.355, 0.776, -4.07], 44);
    add(550.29, startEye, startFocus, startLens, Y, true);
    add(553.63, startEye, startFocus, startLens, Y, true);
    add(555.81, [0.858, 0.093, -2.771], [0.482, -0.056, -3.867], 39);
    add(558.01, [0.771, 0.19, -3.164], [0.48, beadAt(558.01), -3.87], 43);
    add(561.53, [0.113, 1.222, -2.537], [0.48, beadAt(561.53), -3.87], 52);
    add(566.86, [-0.827, 4.122, -2.597], [0.48, beadAt(566.86), -3.87], 56);
    add(572.08, [0.126, 8.591, -2.517], [0.48, beadAt(572.08), -3.87], 53);
    add(575.69, [0.491, 11.92, -3.541], [0.48, beadAt(575.69), -3.87], 54);
    cross(578.37, 'oculus', 0, 2.44, [0.48, 17.23, -3.87], 54, Z);
    add(581.03, [0.484, 12.923, -4.326], [0.48, beadAt(581.03), -3.87], 53);
    add(586.9, [1.783, 7.973, -4.092], [0.48, beadAt(586.9), -3.87], 55);
    add(591.22, [2.119, 4.639, -2.692], [0.48, beadAt(591.22), -3.87], 49);
    add(595.72, [1.353, 1.347, -2.18], [0.48, beadAt(595.72), -3.87], 45);
    add(598.76, startEye, startFocus, startLens, Y, true);
    add(600, startEye, startFocus, startLens, Y, true);
    tangents(keys);
  }
  // Filter the viewing direction in the continuous, developed space.
  // Filtering a room's Euler angles would turn a 90-degree change of chart
  // into a backwards sweep. Never average positions through the masonry.
  gentlePose(t) {
    const s = this.pose(t),
      chart = this.charts.findLast((c) => c.time <= t);
    const main = quat(chart.m).multiply(s.q);
    const sum = [0, 0, 0, 0];
    const width = 2.22 + 0.67 * fade(t, 211, 216, 232, 239) + 0.85 * fade(t, 312, 319, 340, 345);
    for (let i = -6; i <= 6; i++) {
      const dt = i / 7,
        tt = clamp(t + width * dt, 0, 600);
      const b = i ? this.pose(tt) : s,
        rot = this.charts.findLast((c) => c.time <= tt);
      const q = quat(rot.m).multiply(b.q);
      const w = (1 + Math.cos(PI * dt)) * (main.dot(q) < 0 ? -1 : 1);
      sum[0] += w * q.x;
      sum[1] += w * q.y;
      sum[2] += w * q.z;
      sum[3] += w * q.w;
    }
    const q = new T.Quaternion().fromArray(sum).normalize().premultiply(chart.rot);
    // Follow the lift of local gravity in the hinge, and parallel-transport
    // the horizon near a zenith where the projection of 'up' vanishes.
    const a = t < 359.41 ? bank(s.p.x) * smooth(343.25, 347.52, t) : 0;
    const screen = V(0, cos(a), sin(a)).applyQuaternion(q.clone().invert());
    const roll = Math.atan2(screen.x, screen.y);
    const strength = (1 - smooth(0.84, 0.973, Math.abs(screen.z))) * (1 - smooth(1.39, 2.21, Math.abs(roll)));
    q.multiply(Q(Z, -roll * strength));
    const weight = smooth(1.4, 4.2, t) * (1 - fade(t, 547, 550, 554, 556)) * (1 - smooth(596, 598.58, t));
    s.q.slerp(q, weight);
    s.fov += clamp(7.5 - 0.188 * (s.fov - 39), 2.21, 7.5);
    return s;
  }
  pose(t) {
    t = clamp(t, 0, 600);
    const i = clamp(
      this.keys.findLastIndex((k) => k.t <= t),
      0,
      this.keys.length - 2
    );
    const chart = this.charts.findLast((k) => k.time <= t);
    const v = segment(this.keys[i], this.keys[i + 1], t);
    const p = V(...v.slice(0, 3)).applyMatrix4(chart.back);
    const q = new T.Quaternion().fromArray(v, 3).normalize().premultiply(chart.rot);
    const aim = (target, w = 1, up = Y) => {
      q.slerp(facing(p, target, up), w);
      v[8] = mix(v[8], p.distanceTo(target), w);
    };
    // The operator anticipates a landing. Average the mark, not the
    // rolling body: tracking every individual impact shook the lens.
    const follow = () => {
      const centre = V();
      let n = 0;
      for (let i = -6; i <= 6; i++) {
        const u = t + i * 0.055,
          w = 1 + cos((PI * i) / 7),
          m = rolling(u);
        let v = m.p;
        if (u >= ballPortal && t < ballPortal) v = this.g.crown.point(v);
        if (m.room === 'O' && chart.room === 'N') v = this.g.plinth.point(v);
        centre.addScaledVector(v, w);
        n += w;
      }
      return centre.multiplyScalar(1 / n);
    };
    if (t > 314.73 && t < ballPortal) aim(follow(), fade(t, 314.73, 316.34, 323.35, 324.15) * 0.84);
    if (t > 325.56 && t < 344.54) aim(follow(), fade(t, 325.56, 327.69, 342.3, 344.54) * 0.8);
    if (t > 346 && t < 357.76) {
      const a = bank(p.x);
      aim(follow(), fade(t, 346, 348.9, 356.12, 357.76) * 0.59, V(0, cos(a), sin(a)));
    }
    if (t > 460.42 && t < 501.5) {
      // A smoothed follow spot, not a nearest-polygon camera.
      const f = trip(t),
        avg = V();
      for (let j = -4; j <= 4; j++) avg.add(seamTrack.getPointAt(clamp(f + 0.00296 * j)));
      avg.multiplyScalar(1 / 9).applyMatrix4(leafMatrix(0, actRotation(t)));
      aim(avg, fade(t, 460.42, 462.86, 499.32, 501.5) * 0.842);
    }
    const bearing = t < 132 || t > 184 ? -PI : orderAt(p);
    return {
      room: chart.room,
      p,
      q,
      fov: v[7],
      focus: v[8],
      bearing,
      t,
      chart: chart.id,
      sheet: Number(chart.id === 'oculus'),
    };
  }
}

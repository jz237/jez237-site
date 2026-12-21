// "The Fourth Note" • score in D Dorian. Times are film seconds. The
// recorded movements are through-composed; motifs, pulses and resonators
// remain live, so stopping for an hour doesn't loop a ten-minute recording.
import { V, pin, drip, cab, spire, seed, TAU } from './math.js';
import { impact, second, ballPortal, rollSpans } from './experiments.js';
export const stems = [
  ['register', 119.6, 0.64],
  ['nave', 224.75, 0.69],
  ['section', 355.6, 0.85],
  ['atlas', 446, 0.61],
];
export const library = [
  'water',
  'heel',
  'strike',
  'pivot',
  'roll',
  'leaf',
  'string',
  'masonry',
  'air',
  ...stems.map((s) => s[0]),
];
export const trim = {
  water: 0.36,
  heel: 0.084,
  strike: 0.06,
  pivot: 0.034,
  masonry: 0.182,
  leaf: 1.27,
  roll: 0.287,
};
export const motif = [50, 57, 64, 71]; // D3 A3 E4 B4
export function score() {
  const sheet = [],
    add = (t, name, gain = 1, args = {}) => sheet.push({ t, name, gain, ...args });
  const note = (t, n, gain = 0.081, voice = 'felt', dur = 5, opt = {}) =>
    add(t, voice, gain, { n, dur, music: true, ...opt });
  const noise = (t, name, room, p, gain = 1, extra = {}) => add(t, name, gain, { room, p, ...extra });
  const rnd = seed(8784);
  for (const [name, t, gain] of stems) add(t, name, gain, { music: true, bed: true });
  for (const t of [impact, second]) noise(t, 'water', 'C', drip, 1.04, { direct: true });
  noise(second + 0.031, 'water', 'C', drip, 0.58, { via: 'threshold', filter: 4050, duplicate: true });
  noise(24.47, 'pivot', 'C', pin.clone().setY(1.16), 0.87);
  noise(33.153, 'string', 'C', spire, 0.237, { music: true, rate: 0.71 });
  // Three notes belong to the room. The high B belongs to the far
  // landing until the first crossing reunites the voicing.
  note(7.4, 50, 0.142, 'felt', 9.6);
  note(18.07, 57, 0.106, 'felt', 8.4);
  note(29.76, 64, 0.106, 'glass', 9.8);
  note(38.6, 38, 0.073, 'bow', 16);
  note(43.4, 50, 0.074, 'felt', 12.6);
  note(48.4, 57, 0.061, 'glass', 11);
  note(54.4, 64, 0.069, 'felt', 11.3);
  note(58.6, 45, 0.054, 'bow', 15);
  const far = { room: 'C', p: V(0.21, 7.18, 7.71), via: 'threshold', filter: 2770, wet: 0.69 };
  note(65.6, 71, 0.094, 'glass', 7.02, far);
  note(77.14, 50, 0.073, 'felt', 8);
  note(81.1, 57, 0.088, 'felt', 7.51);
  note(84.48, 64, 0.057, 'glass', 8);
  note(88.42, 71, 0.114, 'glass', 6.8, far);
  note(92.03, 38, 0.08, 'bow', 18.3);
  note(96.99, 71, 0.113, 'glass', 4.1, far);
  motif.forEach((n, i) => note(101 + i * 0.034, n, 0.079, i > 1 ? 'glass' : 'felt', 10.6));
  note(102.12, 26, 0.093, 'bow', 19);
  [113, 116.39, 121.36, 126.31].forEach((t, i) => note(t, [69, 64, 57, 50][i], 0.046, 'felt', 6));
  for (const t of [101.32, 115.59, 153.4, 178.81, 193.4, 305.44, 396.89, 550.74])
    noise(t, 'pivot', t > 280 && t < 400 ? null : 'C', pin.clone().setY(1.02), 0.439 + 0.06 * rnd(), {
      rate: 0.72 + 0.52 * rnd(),
    });
  for (const [i, t] of [132.48, 140.26, 148.7, 166.718, 176.25].entries()) {
    noise(t, 'masonry', 'C', V(4.51, 2.6, -5.91), 0.565, { rate: 0.72 + i * 0.102, wet: 0.328 });
  }
  for (let i = 0; i < 4; i++)
    note(183.25 + i * 3.726, motif[3 - i], 0.039, 'glass', 8.111, {
      room: 'R1',
      p: V(-0.61, 1.14, 0),
      wet: 0.55,
    });
  note(198.32, 38, 0.062, 'bow', 19.47);
  note(202.25, 57, 0.067, 'felt', 6.07);
  note(211.748, 62, 0.05, 'felt', 9.2);
  noise(219.3, 'string', 'C', cab, 0.37, { rate: 0.683, music: true });
  noise(233.51, 'heel', 'C', V(11.993, 0.067, 2.1), 1.29, { wet: 0.93, cat: true });
  noise(236.3, 'leaf', 'C', cab.clone().setY(1.42), 1.079, { rate: 0.866, wet: 0.53, cat: true });
  noise(248.84, 'pivot', 'C', cab.clone().setY(1.49), 0.492, { rate: 0.771 });
  note(251.12, 38, 0.063, 'bow', 13.02);
  note(265.94, 64, 0.047, 'glass', 8.14);
  // Each landing shortens the metric cell. No metronome, and no beat
  // survives after the stair relinquishes its last note.
  const progression = [38, 45, 50, 57, 52, 47, 40, 45];
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 8 - i; j++) {
      const t = 280 + i * 8 + j;
      note(t, progression[j] + (i === 2 ? 5 : 0), 0.061 + (j ? 0 : 0.014), 'pulse', 1.68);
      if (j === 0 || j === 3) note(t + 0.063, 62 + i * 2, 0.042, 'felt', 4.5);
    }
  }
  note(311.413, 35, 0.089, 'bow', 8.87);
  note(314.24, 50, 0.073, 'glass', 6.8);
  noise(316.27, 'strike', 'N', V(-3.2, 2.2, -21), 0.76);
  for (const [a, b] of rollSpans) {
    add(a, 'roll', 0.394, { follow: 'ball', duration: b - a, rate: 0.936 });
    for (let i = 0; i < 12; i++)
      add(a + ((i + 1) * (b - a)) / 12, 'strike', (0.058 + 0.132 * rnd()) * (i % 4 === 3 ? 1.24 : 1), {
        follow: 'ball',
        rate: 0.75 + rnd() * 0.536,
      });
  }
  noise(323.364, 'roll', 'N', V(-2.04, 8.327, -13.2), 0.364, {
    duration: 3.75,
    filter: 7800,
    wet: 0.212,
    aloft: true,
    direct: true,
  });
  noise(341.8, 'strike', 'N', V(5.38, 0.13, -18.74), 0.86);
  noise(342.75, 'strike', 'N', V(5.53, 0.14, -18.33), 0.436);
  for (const t of [343, 348.3, 353.6]) add(t, 'roll', 0.135, { follow: 'ball', duration: 5.41, rate: 0.789 });
  noise(341.74, 'string', 'N', V(8.67, 2.085, -18), 0.47, { rate: 0.619, music: true });
  for (let i = 0; i < 4; i++)
    note(346.39 + 2.21 * i, motif[i], 0.052, 'glass', 7.3, { room: 'N', p: V(6.19 + i * 1.2, 2, -19) });
  note(362.777, 38, 0.054, 'bow', 18);
  for (const [j, t] of [374.1, 379.46, 383.21, 388.68, 395.046, 402.88, 411.2].entries())
    note(t, [57, 64, 71, 69, 57, 52, 62][j], 0.045, 'glass', 5.2, {
      room: 'O',
      p: V(Math.sin(j) * 3, 4.74, Math.cos(j) * 3),
    });
  noise(399.72, 'string', 'O', V(0, 5.5, 0), 0.37, { rate: 1.12, music: true });
  for (let i = 0; i < 4; i++)
    note(423.38 + i * 3.8, motif[(i + 2) % 4] - 12, 0.066, i % 2 ? 'felt' : 'bow', 9.7);
  noise(435.74, 'masonry', 'O', V(0, 5, -7.64), 0.41, { rate: 0.74 });
  for (const t of [447.11, 455.18, 495.3, 508.436])
    noise(t, 'masonry', 'F', V(-2, 7, -2.23), 0.61, { rate: 0.68, wet: 0.563 });
  for (const [i, t] of [450.69, 465.01, 473.37, 485.63, 494.72].entries())
    note(t, [38, 50, 57, 64, 71][i], 0.033, 'glass', 9.3);
  note(519, 38, 0.056, 'bow', 14.28);
  note(531.63, 50, 0.066, 'felt', 9.25);
  note(538.9, 57, 0.059, 'felt', 7.05);
  note(545.013, 64, 0.068, 'glass', 8.526);
  note(554.43, 71, 0.067, 'glass', 8.06);
  noise(556.147, 'water', 'C', drip, 0.47, { rate: 0.49, wet: 0.521 });
  for (const [i, t] of [558.3, 563.51, 570.08, 576.37].entries())
    note(t, [50, 57, 64, 71][i], 0.037, 'bow', 12.4);
  // No music is scheduled in the last eleven seconds.
  const walks = [
    [36.29, 39.419, 0.914],
    [44.37, 48.11, 1.123],
    [90.42, 103.98, 0.95],
    [111.49, 118.71, 1.36],
    [132.313, 159.31, 1.352],
    [166.53, 183.14, 1.144],
    [187.34, 196.61, 1.394],
    [203.776, 220.7, 1.014],
    [222.19, 232.79, 1.127],
    [235.749, 237.061, 1.058],
    [243.984, 254.543, 1.071],
    [277.9, 279.3, 0.71],
    [313.6, 315.061, 0.72],
    [348.94, 360.579, 0.938],
    [442.39, 447.62, 0.979],
    [533.42, 537.714, 1.062],
  ];
  for (const [a, end, step] of walks)
    for (let t = a; t < end; t += step * (0.883 + 0.233 * rnd()))
      add(t, 'heel', 0.181 + rnd() * 0.117, { follow: 'step', rate: 0.853 + rnd() * 0.223 });
  for (let f = 0; f < 4; f++)
    for (let j = 0; j < 12; j++)
      add(281.024 + f * 8 + j * 0.383, 'heel', 0.152 + 0.074 * rnd(), {
        follow: 'step',
        rate: 0.77 + rnd() * 0.36,
      });
  return sheet.sort((a, b) => a.t - b.t);
}

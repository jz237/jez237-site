// Everything the engine can play without a single downloaded file: fallbacks for each sound key, the resonant
// "body" layer under impacts, grain beds for rolling, room impulses and a small generative loop per world.

const TAU = Math.PI * 2;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); return h >>> 0; };

// partials: [frequency, amplitude, decay seconds, optional end frequency]
function addTone(d, sr, at, [f, a, tau, f1 = f], len = tau * 6) {
  const i0 = Math.max(0, Math.floor(at * sr)), n = Math.min(d.length - i0, Math.floor(len * sr));
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, k = Math.exp(-t / tau);
    ph += (TAU * (f1 + (f - f1) * Math.exp(-t / (tau * 0.7)))) / sr;
    d[i0 + i] += a * k * Math.sin(ph) * Math.min(1, i / 24);
  }
}
// band-shaped noise with a swell and a decay
function addNoise(d, sr, at, { a = 1, len = 0.1, tau = 0.03, rise = 0.001, lo = 200, hi = 8000, hi1 = hi, r }) {
  const i0 = Math.max(0, Math.floor(at * sr)), n = Math.min(d.length - i0, Math.floor(len * sr));
  let l = 0, h = 0;
  const kh = 1 - Math.exp((-TAU * lo) / sr);
  for (let i = 0; i < n; i++) {
    const t = i / sr, c = hi + (hi1 - hi) * (i / n), kl = 1 - Math.exp((-TAU * c) / sr);
    l += kl * (r() * 2 - 1 - l);
    h += kh * (l - h);
    d[i0 + i] += a * (l - h) * Math.min(1, t / rise) * Math.exp(-Math.max(0, t - rise) / tau);
  }
}

const BODY = {
  wood: [[410, 1, 0.045], [980, 0.45, 0.028], [1730, 0.2, 0.016]],
  metal: [[1180, 0.7, 0.26], [2790, 0.55, 0.19], [4630, 0.3, 0.11], [6900, 0.12, 0.07]],
  porcelain: [[1640, 0.8, 0.12], [3120, 0.5, 0.09], [5230, 0.25, 0.05]],
  paper: [[165, 1, 0.04], [320, 0.4, 0.03]],
  snow: [[128, 1, 0.045], [240, 0.35, 0.03]],
  candy: [[1320, 0.7, 0.03], [2480, 0.5, 0.022], [3900, 0.2, 0.015]],
  glass: [[2090, 0.8, 0.2], [3380, 0.45, 0.16], [5560, 0.25, 0.09]],
};
const NOISE = { wood: 5200, metal: 11000, porcelain: 9500, paper: 2600, snow: 3400, candy: 9000, glass: 11500 };

const hit = (fam) => [fam === 'metal' || fam === 'glass' ? 0.9 : 0.35, (d, sr, r) => {
  addNoise(d, sr, 0, { a: 1.4, len: 0.03, tau: 0.005, lo: 300, hi: NOISE[fam], r });
  for (const p of BODY[fam]) addTone(d, sr, 0, p);
}];
const bells = (notes, gap, tau, len) => [len, (d, sr) => notes.forEach((f, i) => {
  for (const [m, a, k] of [[1, 1, 1], [2.01, 0.4, 0.7], [3.02, 0.2, 0.5], [5.4, 0.07, 0.25]]) addTone(d, sr, i * gap, [f * m, a * 0.5, tau * k]);
})];

const RECIPES = {
  ...Object.fromEntries(Object.keys(BODY).map((f) => [`hit_${f}`, hit(f)])),
  ...Object.fromEntries(Object.keys(BODY).map((f) => [`body_${f}`, [Math.max(...BODY[f].map((p) => p[2])) * 5, (d, sr) => BODY[f].forEach((p) => addTone(d, sr, 0, p))]])),
  clack: [0.25, (d, sr, r) => { addNoise(d, sr, 0, { a: 1, len: 0.02, tau: 0.003, lo: 1500, hi: 12000, r }); addTone(d, sr, 0, [3900, 0.8, 0.03]); addTone(d, sr, 0, [6200, 0.4, 0.02]); }],
  clash: [0.6, (d, sr, r) => { addNoise(d, sr, 0, { a: 1.3, len: 0.05, tau: 0.01, lo: 400, hi: 9000, r }); [[720, 0.8, 0.12], [1910, 0.6, 0.1], [4100, 0.4, 0.06]].forEach((p) => addTone(d, sr, 0, p)); }],
  shatter: [1, (d, sr, r) => { addNoise(d, sr, 0, { a: 1.6, len: 0.2, tau: 0.03, lo: 1500, hi: 14000, r }); for (let i = 0; i < 26; i++) addTone(d, sr, 0.01 + 0.7 * r() ** 2, [2600 + 5200 * r(), 0.35 * r(), 0.02 + 0.05 * r()]); }],
  splash: [0.7, (d, sr, r) => { addTone(d, sr, 0, [1150, 0.9, 0.06, 220]); for (let i = 0; i < 22; i++) addTone(d, sr, 0.08 + 0.5 * r(), [700 + 2400 * r(), 0.16 * r(), 0.012, 3000]); }],
  fall: [1.2, (d, sr, r) => { addNoise(d, sr, 0, { a: 1.5, len: 1.2, rise: 0.3, tau: 0.35, lo: 120, hi: 3200, hi1: 300, r }); addTone(d, sr, 0, [620, 0.18, 0.5, 90]); }],
  spring: [0.6, (d, sr) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (TAU * (240 + 260 * t + 70 * Math.sin(TAU * 19 * t))) / sr; d[i] += 0.8 * Math.exp(-t / 0.16) * Math.sin(ph + 0.8 * Math.sin(ph * 2)); } }],
  boost: [0.7, (d, sr, r) => { addNoise(d, sr, 0, { a: 1.8, len: 0.7, rise: 0.22, tau: 0.16, lo: 300, hi: 1200, hi1: 9000, r }); addTone(d, sr, 0, [280, 0.15, 0.3, 900]); }],
  hammer: [0.4, (d, sr, r) => { addTone(d, sr, 0, [170, 1, 0.08, 62]); addNoise(d, sr, 0, { a: 1, len: 0.05, tau: 0.01, lo: 150, hi: 3500, r }); }],
  domino: [0.6, (d, sr, r) => { for (let i = 0; i < 9; i++) { const at = i * 0.055 + r() * 0.01; addTone(d, sr, at, [900 + 500 * r(), 0.6, 0.016]); addNoise(d, sr, at, { a: 0.5, len: 0.015, tau: 0.003, r }); } }],
  gulp: [0.4, (d, sr) => { addTone(d, sr, 0, [190, 0.9, 0.09, 420]); addTone(d, sr, 0.15, [430, 0.9, 0.07, 120]); }],
  squash: [0.25, (d, sr) => { addTone(d, sr, 0, [900, 0.6, 0.06, 1500]); addTone(d, sr, 0.08, [1300, 0.4, 0.05, 700]); }],
  crystal: bells([1318.5, 1568, 1975.5, 2637], 0.055, 0.35, 1.3),
  checkpoint: bells([659.3, 987.8], 0.13, 0.5, 1.4),
  bar: [0.9, (d, sr, r) => { addNoise(d, sr, 0, { a: 0.5, len: 0.012, tau: 0.003, lo: 900, hi: 7000, r }); addTone(d, sr, 0, [1046.5, 0.9, 0.17]); addTone(d, sr, 0, [4186, 0.3, 0.045]); addTone(d, sr, 0, [9628, 0.08, 0.02]); }],
  bell: bells([1174.7], 0, 0.7, 2.2),
  respawn: bells([523.3, 784, 1046.5], 0.07, 0.22, 0.9),
  bonus: bells([1046.5, 1568], 0.06, 0.18, 0.7),
  penalty: bells([392, 311.1], 0.11, 0.16, 0.6),
  goal: bells([523.3, 659.3, 784, 1046.5, 1318.5, 1568, 2093], 0.09, 0.6, 2.4),
  fanfare: bells([523.3, 523.3, 784, 1046.5], 0.2, 0.7, 2.6),
  tick: [0.12, (d, sr, r) => { addTone(d, sr, 0, [1900, 0.8, 0.012]); addNoise(d, sr, 0, { a: 0.8, len: 0.01, tau: 0.002, r }); }],
  timeup: [2, (d, sr, r) => { let t = 0, g = 0.09; while (t < 1.7) { addTone(d, sr, t, [1700 - 500 * t, 0.7, 0.012]); addNoise(d, sr, t, { a: 0.5, len: 0.01, tau: 0.002, r }); t += g; g *= 1.17; } addTone(d, sr, 1.8, [150, 0.9, 0.06, 80]); }],
  dome: bells([1174.7, 2725], 0.01, 0.8, 1.8),
  assemble: [2.5, (d, sr, r) => { for (let t = 0; t < 2.3; t += 0.03 + 0.05 * r()) addTone(d, sr, t, [500 + 1400 * r(), 0.25 + 0.4 * r(), 0.012 + 0.015 * r()]); }],
  crack: [0.35, (d, sr, r) => { for (let i = 0; i < 6; i++) addNoise(d, sr, 0.09 * r() ** 2, { a: 1.2, len: 0.02, tau: 0.004, lo: 900, hi: 11000, r }); addTone(d, sr, 0, [2900, 0.4, 0.05]); }],
  vanish: [1, (d, sr, r) => { for (let i = 0; i < 20; i++) addTone(d, sr, 0.6 * r(), [(5200 - 200 * i) * (0.9 + 0.2 * r()), 0.12, 0.12]); }],
  dizzy: [0.9, (d, sr) => { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (TAU * (760 - 260 * t + 130 * Math.sin(TAU * 7 * t))) / sr; d[i] += 0.45 * Math.min(1, t * 40) * Math.exp(-t / 0.34) * Math.sin(ph); } }],
  zap: [0.45, (d, sr, r) => { addNoise(d, sr, 0, { a: 0.9, len: 0.35, tau: 0.08, lo: 900, hi: 10000, r }); let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr; ph += (TAU * (2600 * Math.exp(-t * 9) + 90)) / sr; d[i] += 0.5 * Math.exp(-t / 0.11) * Math.sign(Math.sin(ph)) * 0.6; } }],
  gust: [1.6, (d, sr, r) => { addNoise(d, sr, 0, { a: 2.2, len: 1.6, rise: 0.5, tau: 0.4, lo: 160, hi: 900, hi1: 2600, r }); }],
  blink_on: bells([1244.5, 1864.7], 0.04, 0.1, 0.4),
  blink_off: bells([1244.5, 830.6], 0.04, 0.08, 0.4),
  void: [1.3, (d, sr, r) => { addTone(d, sr, 0, [330, 0.9, 0.5, 34], 1.3); addNoise(d, sr, 0, { a: 1, len: 1.2, rise: 0.4, tau: 0.25, lo: 60, hi: 1600, hi1: 120, r }); }],
  heart: [0.4, (d, sr) => { addTone(d, sr, 0, [96, 1, 0.05, 48]); addTone(d, sr, 0.17, [84, 0.65, 0.045, 44]); }],
  ui_move: [0.06, (d, sr) => addTone(d, sr, 0, [1500, 0.6, 0.008])],
  ui_ok: bells([880, 1318.5], 0.03, 0.12, 0.5),
  ui_back: [0.2, (d, sr) => addTone(d, sr, 0, [420, 0.8, 0.03, 260])],
  train_whistle: [1.6, (d, sr, r) => { for (const [f, a] of [[524, 0.7], [628, 1], [750, 0.4], [1884, 0.12]]) { let ph = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, k = Math.min(1, t / 0.22) * Math.min(1, Math.max(0, (1.45 - t) / 0.2)); ph += (TAU * f * (0.985 + 0.015 * Math.min(1, t / 0.25))) / sr; d[i] += a * k * Math.sin(ph); } } addNoise(d, sr, 0, { a: 0.5, len: 1.4, rise: 0.2, tau: 1.2, lo: 900, hi: 5000, r }); }],
  train_bell: bells([1058, 1058, 1058], 0.24, 0.16, 1.2),
  train_pass: [4.2, (d, sr, r) => { for (let t = 0.2; t < 3.8; t += 0.13) { const k = Math.exp(-(((t - 1.5) / 0.75) ** 2)); addNoise(d, sr, t, { a: 1.6 * k, len: 0.12, rise: 0.015, tau: 0.035, lo: 250, hi: 3200, r }); addTone(d, sr, t, [210, 0.4 * k, 0.03, 120]); } }],
  page: [0.35, (d, sr, r) => addNoise(d, sr, 0, { a: 1.6, len: 0.35, rise: 0.08, tau: 0.07, lo: 900, hi: 6000, r })],
};

function normalise(d, peak) {
  let m = 1e-6;
  for (let i = 0; i < d.length; i++) m = Math.max(m, Math.abs(d[i]));
  const k = peak / m;
  for (let i = 0; i < d.length; i++) d[i] *= k;
}
const fadeEnd = (d, sr, s = 0.01) => { const n = Math.min(d.length, Math.floor(s * sr)); for (let i = 0; i < n; i++) d[d.length - 1 - i] *= i / n; };

/** Every key this file can play. */
export const SYNTH_KEYS = Object.keys(RECIPES);

/** Buffer for any one-shot key, or null when the key is unknown. */
export function synthOneShot(ctx, key) {
  const rec = RECIPES[key];
  if (!rec) return null;
  const sr = ctx.sampleRate, buf = ctx.createBuffer(1, Math.ceil(rec[0] * sr), sr), d = buf.getChannelData(0);
  rec[1](d, sr, rng(hash(key)));
  normalise(d, 0.8);
  fadeEnd(d, sr);
  return buf;
}

/** Seamless coloured-noise loop: rolling and ambience fallbacks, wind. tilt 0 = white … 1 = brown. */
export function noiseLoop(ctx, seconds = 3, tilt = 0.5, channels = 1, seed = 7) {
  const sr = ctx.sampleRate, n = Math.floor(seconds * sr), x = Math.floor(0.2 * sr), buf = ctx.createBuffer(channels, n, sr);
  const k = Math.exp(-6 * tilt);
  for (let c = 0; c < channels; c++) {
    const r = rng(seed + c * 101), d = buf.getChannelData(c), t = new Float32Array(n + x);
    let y = 0, m = 0;
    for (let i = 0; i < n + x; i++) { y += k * (r() * 2 - 1 - y); m += 0.0008 * (y - m); t[i] = y - m; }
    for (let i = 0; i < n; i++) d[i] = t[i + x];
    for (let i = 0; i < x; i++) { const a = (i / x) * Math.PI * 0.5; d[n - x + i] = t[n + i] * Math.cos(a) + t[i] * Math.sin(a); }
    normalise(d, 0.6);
  }
  return buf;
}

/** Sparse irregular micro-bumps: played faster or slower this is the surface texture under the marble. */
export function grainLoop(ctx, seconds = 2.5) {
  const sr = ctx.sampleRate, n = Math.floor(seconds * sr), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), r = rng(4242);
  let t = 0;
  while (t < n) {
    const a = (0.15 + 0.85 * r() ** 3) * (r() < 0.5 ? -1 : 1), w = 12 + r() * 70;
    for (let i = 0; i < w * 5; i++) d[(Math.floor(t) + i) % n] += a * Math.exp(-i / w) * Math.sin((i / w) * 3.2);
    t += sr * (0.002 + 0.012 * r() ** 2);
  }
  normalise(d, 0.8);
  return buf;
}

/** Room impulse: seconds, brightness 0..1, pre-delay in seconds. */
export function roomImpulse(ctx, { size = 0.6, bright = 0.5, pre = 0.006 }) {
  const sr = ctx.sampleRate, n = Math.max(64, Math.floor(size * sr)), p = Math.floor(pre * sr), buf = ctx.createBuffer(2, n + p, sr);
  for (let c = 0; c < 2; c++) {
    const d = buf.getChannelData(c), r = rng(91 + c * 7);
    let y = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n, k = 1 - Math.exp((-TAU * (700 + 11000 * bright * (1 - t) ** 2)) / sr);
      y += k * (r() * 2 - 1 - y);
      d[p + i] = y * Math.exp(-6.9 * t);
    }
    for (let i = 0; i < 9; i++) d[p + Math.floor(r() * Math.min(n - 1, 0.045 * sr))] += (r() - 0.5) * 0.9 * (1 - i / 12);
    let e = 0;
    for (let i = 0; i < d.length; i++) e += d[i] * d[i];
    const g = 1 / Math.sqrt(e + 1e-9);
    for (let i = 0; i < d.length; i++) d[i] *= g;
  }
  return buf;
}

export const SCALES = { cabinet: [0, 2, 3, 7, 10], workbench: [0, 2, 4, 7, 9], clockwork: [0, 3, 5, 7, 10], porcelain: [0, 2, 4, 7, 11], papersky: [0, 2, 4, 7, 9], sweetshop: [0, 4, 5, 7, 9], starglass: [0, 2, 3, 7, 8], dream: [0, 2, 4, 6, 9], railway: [0, 2, 3, 7, 10], classic: [0, 2, 4, 7, 9] };

/** Stand-in music when a track cannot be loaded: eight bars of plucked notes over a soft drone. */
export function synthMusic(ctx, theme) {
  const sr = 22050, bpm = { cabinet: 76, workbench: 112, clockwork: 124, porcelain: 116, papersky: 130, sweetshop: 138, starglass: 134, dream: 118, railway: 126, classic: 120 }[theme] || 110;
  const beat = 60 / bpm, len = beat * 32, buf = ctx.createBuffer(1, Math.floor(len * sr), sr), d = buf.getChannelData(0), r = rng(hash(theme)), sc = SCALES[theme] || SCALES.workbench;
  const note = (at, midi, a, tau) => {
    const f = 440 * 2 ** ((midi - 69) / 12), n = Math.floor(tau * 5 * sr), i0 = Math.floor(at * sr);
    for (let i = 0; i < n; i++) { const t = i / sr; d[(i0 + i) % d.length] += a * Math.min(1, t * 200) * Math.exp(-t / tau) * (Math.sin(TAU * f * t) + 0.3 * Math.sin(TAU * 2 * f * t)); }
  };
  for (let bar = 0; bar < 8; bar++) {
    const root = 45 + [0, 0, 5, 5, 7, 7, 0, 0][bar];
    note(bar * 4 * beat, root, 0.35, beat * 2);
    note((bar * 4 + 2) * beat, root + 7, 0.2, beat);
    for (let s = 0; s < 8; s++) if (r() < 0.7) note((bar * 4 + s / 2) * beat, 69 + sc[Math.floor(r() * 5)] + (r() < 0.25 ? 12 : 0), 0.1 + 0.1 * r(), beat * 0.6);
  }
  normalise(d, 0.45);
  return { buffer: buf, bpm, beat, firstBeat: 0, loopStart: 0, loopEnd: buf.duration, gain: 1 };
}

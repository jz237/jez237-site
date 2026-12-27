// BELLWETHER sound foundry. Every instrument in the game is cast here from arithmetic: no recordings.
// Pure functions of their arguments (no DOM, no Web Audio), so this runs in a worker, on the page, or in Node.
// renderSound(id) -> { L, R, loop, base } with Float32Array channels at 48 kHz.

export const SR = 48000;
export const TONIC = 146.8323839587038; // D3. Every ratio in the game's music is measured from here.
const TAU = Math.PI * 2, LN1000 = Math.log(1000);

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hashStr(s) {
  let h = 2166136261; s = String(s);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/* ------------------------------------------------------------------ building blocks */

const stereo = sec => { const n = Math.ceil(sec * SR); return { L: new Float32Array(n), R: new Float32Array(n) }; };

// One decaying partial, split into a beating pair that leans left and right, so a struck note slowly turns in the air.
// env = e^(-t/T) - e^(-t/att): always starts at exactly zero, so a strike can never click.
function partial(out, { f, a, t60, split = 0, att = 0.0006, at = 0, pan = 0, r }) {
  if (f > 17000 || a === 0) return;
  const pair = split > 0 ? [[f + split * 0.42, 0.64, -0.55], [f - split * 0.58, 0.46, 0.6]] : [[f, 1, 0]];
  const { L, R } = out, n = L.length, i0 = Math.max(0, Math.round(at * SR));
  const len = Math.min(n - i0, Math.ceil(t60 * 1.7 * SR));
  const d1 = Math.exp(-LN1000 / (t60 * SR)), d2 = Math.exp(-1 / (att * SR));
  for (const [ff, aa, side] of pair) {
    const w = TAU * ff / SR, cw = Math.cos(w), sw = Math.sin(w), ph = r() * TAU;
    const p = Math.max(-1, Math.min(1, pan + side * 0.55)), th = (p + 1) * Math.PI / 4;
    const gl = a * aa * Math.cos(th) * 1.3, gr = a * aa * Math.sin(th) * 1.3;
    // a few degrees between the ears for the same partial gives width without hollowing the mono sum
    const dph = side * 0.5;
    let x = Math.cos(ph), y = Math.sin(ph), e1 = 1, e2 = 1;
    const cd = Math.cos(dph), sd = Math.sin(dph);
    for (let i = 0; i < len; i++) {
      const e = e1 - e2;
      L[i0 + i] += y * e * gl;
      R[i0 + i] += (y * cd + x * sd) * e * gr;
      const nx = x * cw - y * sw; y = x * sw + y * cw; x = nx;
      e1 *= d1; e2 *= d2;
    }
  }
}

// Noise through a state variable filter whose centre moves. shape(t) is the loudness, sweep(t) the centre in Hz.
function noise(out, { at = 0, dur, shape, sweep, q = 1, mode = 'bp', a = 1, width = 0.5, crackle = 0, r }) {
  const { L, R } = out, i0 = Math.round(at * SR), len = Math.min(L.length - i0, Math.ceil(dur * SR));
  const k = 1 / q;
  let l1 = 0, l2 = 0, r1 = 0, r2 = 0, g = 0, a1 = 0, a2 = 0, a3 = 0, e = 0, cr = 1, crT = 1;
  for (let i = 0; i < len; i++) {
    if ((i & 15) === 0) {
      const t = i / SR;
      g = Math.tan(Math.PI * Math.min(0.45, sweep(t) / SR));
      a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
      e = shape(t) * a;
      if (crackle && r() < crackle * 16 / SR) crT = 0.6 + r() * 1.6;
      crT *= crackle ? 0.93 : 1;
    }
    if (crackle) cr += (crT - cr) * 0.05;
    const m = r() * 2 - 1, s = r() * 2 - 1;
    const nl = m * (1 - width) + s * width, nr = m * (1 - width) - s * width;
    let v3 = nl - l2, v1 = a1 * l1 + a2 * v3, v2 = l2 + a2 * l1 + a3 * v3;
    l1 = 2 * v1 - l1; l2 = 2 * v2 - l2;
    const ol = mode === 'lp' ? v2 : mode === 'hp' ? nl - k * v1 - v2 : v1 * k;
    v3 = nr - r2; v1 = a1 * r1 + a2 * v3; v2 = r2 + a2 * r1 + a3 * v3;
    r1 = 2 * v1 - r1; r2 = 2 * v2 - r2;
    const or = mode === 'lp' ? v2 : mode === 'hp' ? nr - k * v1 - v2 : v1 * k;
    L[i0 + i] += ol * e * cr; R[i0 + i] += or * e * cr;
  }
}

// A sine whose pitch moves: for skins, thuds and creaks. phase is integrated, so it never jumps.
function glideTone(out, { at = 0, dur, freq, shape, a = 1, pan = 0 }) {
  const { L, R } = out, i0 = Math.round(at * SR), len = Math.min(L.length - i0, Math.ceil(dur * SR));
  const th = (pan + 1) * Math.PI / 4, gl = Math.cos(th) * 1.414 * a, gr = Math.sin(th) * 1.414 * a;
  let ph = 0;
  for (let i = 0; i < len; i++) {
    const t = i / SR, s = Math.sin(ph) * shape(t);
    L[i0 + i] += s * gl; R[i0 + i] += s * gr;
    ph += TAU * freq(t) / SR; if (ph > TAU) ph -= TAU;
  }
}
const hit = (att, t60) => t => (1 - Math.exp(-t / att)) * Math.exp(-LN1000 * t / t60);
const swell = (up, hold, down) => t => t < up ? 0.5 - 0.5 * Math.cos(Math.PI * t / up) : t < up + hold ? 1 : t < up + hold + down ? 0.5 + 0.5 * Math.cos(Math.PI * (t - up - hold) / down) : 0;

function finish(out, peak = 0.85) {
  const { L, R } = out, n = L.length, tail = Math.min(n, Math.floor(SR * 0.12));
  // remove any DC, then close the lid gently
  for (const c of [L, R]) {
    let px = 0, py = 0;
    for (let i = 0; i < n; i++) { const x = c[i]; py = x - px + 0.9993 * py; px = x; c[i] = py; }
    for (let i = 0; i < tail; i++) c[n - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / tail);
  }
  let m = 0;
  for (let i = 0; i < n; i++) { const a = Math.abs(L[i]), b = Math.abs(R[i]); if (a > m) m = a; if (b > m) m = b; }
  const g = m > 0 ? peak / m : 0;
  for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g; }
  out.loop = false;
  return out;
}

/* ------------------------------------------------------------------ spectral choir (loops) */

function ifft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
  }
  const cosT = new Float64Array(n / 2), sinT = new Float64Array(n / 2);
  for (let i = 0; i < n / 2; i++) { cosT[i] = Math.cos(TAU * i / n); sinT[i] = Math.sin(TAU * i / n); }
  for (let len = 2; len <= n; len <<= 1) {
    const half = len >> 1, st = n / len;
    for (let i = 0; i < n; i += len) for (let j = 0, k = 0; j < half; j++, k += st) {
      const a = i + j, b = a + half, wr = cosT[k], wi = sinT[k];
      const xr = re[b] * wr - im[b] * wi, xi = re[b] * wi + im[b] * wr;
      re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
    }
  }
}

// A loop with no seam: energy is painted into the spectrum (each harmonic a narrow cloud, as if many throats sang it),
// phases are drawn at random, and one inverse transform gives a tone that is exactly periodic over the buffer.
function cloud({ f0 = 0, harm, bw = 12, spread = 1, floor, bits = 17, width = 0.8, rms = 0.16, seed = 1, fmax = 11000 }) {
  const N = 1 << bits, r = mulberry(seed), half = N / 2, df = SR / N;
  const amp = new Float64Array(half);
  if (f0) for (let h = 1; h * f0 < fmax; h++) {
    const a = harm(h, h * f0); if (a < 1e-6) continue;
    const f = h * f0, w = Math.max(df * 0.8, (Math.pow(2, bw / 1200) - 1) * f0 * Math.pow(h, spread));
    const c = f / df, sg = w / df, lo = Math.max(1, Math.floor(c - sg * 4.5)), hi = Math.min(half - 1, Math.ceil(c + sg * 4.5));
    let e = 0; for (let k = lo; k <= hi; k++) { const d = (k - c) / sg; e += Math.exp(-d * d); }
    const s = a / Math.sqrt(e);
    for (let k = lo; k <= hi; k++) { const d = (k - c) / sg; amp[k] += s * Math.exp(-0.5 * d * d); }
  }
  if (floor) for (let k = 1; k < half; k++) amp[k] += floor(k * df) * Math.sqrt(df);
  // one complex transform yields two independent real channels: L in the real part, R in the imaginary part
  const re = new Float64Array(N), im = new Float64Array(N), mid = Math.sqrt(1 - width * 0.5), sid = Math.sqrt(width * 0.5);
  for (let k = 1; k < half; k++) {
    const a = amp[k]; if (a === 0) continue;
    const p1 = r() * TAU, p2 = r() * TAU;
    const mr = Math.cos(p1) * mid * a, mi = Math.sin(p1) * mid * a, sr = Math.cos(p2) * sid * a, si = Math.sin(p2) * sid * a;
    const lr = mr + sr, li = mi + si, rr = mr - sr, ri = mi - si;
    re[k] += lr - ri; im[k] += li + rr;          // L + iR, positive bins
    re[N - k] += lr + ri; im[N - k] += -li + rr; // conjugate-symmetric halves
  }
  ifft(re, im);
  const L = new Float32Array(N), R = new Float32Array(N);
  let e = 0; for (let i = 0; i < N; i++) e += re[i] * re[i] + im[i] * im[i];
  const g = rms / Math.sqrt(e / (2 * N));
  for (let i = 0; i < N; i++) { L[i] = re[i] * g; R[i] = im[i] * g; }
  return { L, R, loop: true };
}

// Vowels as resonances of a throat: [centre Hz, level dB, bandwidth Hz]
const VOWEL = {
  bassOo: [[330, 0, 60], [600, -19, 70], [2350, -34, 110], [2700, -33, 130]],
  bassOh: [[410, 0, 60], [760, -9, 75], [2380, -22, 110], [2650, -24, 130]],
  tenorOh: [[430, 0, 60], [830, -8, 80], [2550, -17, 110], [2850, -18, 130], [3100, -26, 140]],
  tenorAh: [[640, 0, 80], [1090, -5, 90], [2550, -14, 130], [2900, -15, 140], [3250, -26, 150]],
  altoAh: [[760, 0, 90], [1160, -4, 100], [2750, -20, 140], [3400, -33, 160]],
  altoOo: [[350, 0, 70], [720, -17, 80], [2650, -34, 150], [3500, -44, 180]],
  sopOo: [[420, 0, 90], [800, -10, 90], [2700, -34, 170], [3700, -40, 180]],
  reed: [[520, 0, 120], [1080, -4, 150], [1900, -13, 220], [2900, -24, 300]],
  sopAh: [[830, 0, 90], [1200, -5, 100], [2850, -27, 150], [3800, -34, 170]],
};
const throat = (vowel, tilt) => (h, f) => {
  let s = 0;
  for (const [fc, db, bw] of VOWEL[vowel]) { const x = (f - fc) / (bw * 1.35); s += Math.pow(10, db / 20) / Math.sqrt(1 + x * x); }
  return (s + 0.012) * Math.pow(h, -tilt);
};
const air = (fc, wide, level) => f => { const x = Math.log2(f / fc) / wide; return level * Math.exp(-x * x); };

const choir = (vowel, ratio, o = {}) => () => cloud({
  f0: TONIC * ratio, harm: throat(vowel, o.tilt ?? 0.9), bw: o.bw ?? 11, spread: o.spread ?? 0.86,
  floor: air(o.airAt ?? 1500, 1.1, o.air ?? 0.0007), seed: hashStr(vowel + ratio), bits: o.bits ?? 17, width: o.width ?? 0.85, fmax: 6500,
});

/* ------------------------------------------------------------------ struck things */

// The bell. Partials follow a real founder's profile (hum, prime, tierce, quint, nominal and up) but the main ones are
// tuned to pure ratios, so a bell on any note of the scale puts all of its strong partials on that same scale.
// major: the rare major-third profile, used where a minor tierce would fight the harmony.
function bell({ ratio, major = false, size = 1, hard = 0.5, dur, seed = 1, thump = 0 }) {
  const f = TONIC * ratio, out = stereo(dur), r = mulberry(seed * 977 + 13), T = size;
  const up = x => Math.pow(10, -(1 - hard) * Math.log2(Math.max(1, x / 2)) * 0.55);
  const third = major ? 1.25 : 1.2;
  const P = [
    [0.5, 0.5, 1.0, 0.23], [1, 0.6, 0.66, 0.37], [third, 0.5, 0.6, 0.55], [1.5, 0.2, 0.42, 0.7],
    [2, 0.8, 0.46, 0.85], [third * 2, 0.18, 0.25, 1.1], [3, 0.5, 0.3, 1.3], [4, 0.42, 0.23, 1.8],
    [5.43, 0.34, 0.16, 2.6], [6.8, 0.26, 0.12, 3.4], [8.21, 0.2, 0.09, 4.2], [9.7, 0.14, 0.07, 5], [11.2, 0.1, 0.055, 6], [13.1, 0.06, 0.045, 7],
  ];
  for (const [q, a, t, s] of P) partial(out, { f: f * q, a: a * up(q), t60: Math.max(0.18, t * T), split: s * Math.pow(f / 147, 0.35), att: q < 2 ? 0.0035 : 0.0011, pan: (r() - 0.5) * 0.3, r });
  // the clapper: a short dull knock of iron on bronze
  noise(out, { dur: 0.05, a: 0.35 * (0.4 + hard), q: 0.9, sweep: () => 900 + 1300 * hard, shape: hit(0.0008, 0.035), width: 0.25, r });
  if (thump) glideTone(out, { dur: 0.5, a: thump, freq: t => 46 + 34 * Math.exp(-t / 0.035), shape: hit(0.004, 0.34) });
  return finish(out);
}

// The Tocsin's bell: iron, cast thick. It has no third at all, so it is at home over any chord; what makes it iron is a
// handful of crooked modes that shout for a tenth of a second and are gone, and a body that dies in under two.
function iron({ ratio, dur, seed }) {
  const f = TONIC * ratio, out = stereo(dur), r = mulberry(seed);
  const P = [[0.5, 0.75, 1.5, 0.5], [1, 1, 1.25, 1.1], [1.5, 0.34, 0.7, 1.6], [2, 0.6, 0.55, 2.2], [3, 0.3, 0.32, 3], [4, 0.14, 0.2, 4]];
  for (const [q, a, t, s] of P) partial(out, { f: f * q, a, t60: t, split: s, att: q < 2 ? 0.003 : 0.0012, pan: (r() - 0.5) * 0.3, r });
  for (const [q, a, t] of [[2.74, 0.4, 0.16], [3.71, 0.34, 0.13], [5.18, 0.26, 0.1], [6.83, 0.16, 0.08], [9.1, 0.08, 0.06]]) partial(out, { f: f * q, a, t60: t, split: 7, att: 0.0009, pan: (r() - 0.5) * 0.6, r });
  noise(out, { dur: 0.07, a: 0.55, q: 0.8, sweep: t => 420 + 900 * Math.exp(-t / 0.012), shape: hit(0.0009, 0.05), width: 0.3, r });
  glideTone(out, { dur: 0.5, a: 0.75, freq: t => 48 + 44 * Math.exp(-t / 0.03), shape: hit(0.003, 0.32) });
  return finish(out);
}

// One of the Carillon's forty: small, quick and bright, its tierce filed down until it argues with nobody.
function wedding({ ratio, dur, seed }) {
  const f = TONIC * ratio, out = stereo(dur), r = mulberry(seed);
  for (const [q, a, t, s] of [[0.5, 0.28, 1.5, 0.3], [1, 1, 1.35, 0.6], [1.5, 0.12, 0.7, 0.9], [2, 0.5, 0.75, 1.1], [3, 0.24, 0.4, 1.7], [4, 0.14, 0.26, 2.3], [5.43, 0.12, 0.15, 3]]) partial(out, { f: f * q, a, t60: t, split: s, att: 0.0012, pan: (r() - 0.5) * 0.3, r });
  noise(out, { dur: 0.018, a: 0.16, q: 1, sweep: () => 1900, shape: hit(0.0006, 0.011), r });
  return finish(out);
}

// Gongstones: ringing rock. Three quarries, each with its own family of overtones, and a bloom that opens after the strike.
const QUARRY = {
  basalt: { P: [[1, 1, 1, 0.5, 0.0016], [2, 0.2, 0.7, 0.9, 0.05], [3, 0.36, 0.5, 1.2, 0.0012], [5.4, 0.16, 0.2, 2, 0.0008], [8.9, 0.06, 0.08, 3, 0.0006]], t: 3.0 },
  jade: { P: [[1, 1, 1, 0.35, 0.002], [2, 0.42, 0.8, 0.7, 0.08], [4, 0.24, 0.34, 1.4, 0.0011], [6, 0.12, 0.25, 1.8, 0.12], [9.2, 0.06, 0.07, 3, 0.0006]], t: 3.6 },
  slate: { P: [[1, 0.9, 1, 0.8, 0.0014], [1.5, 0.3, 0.6, 1.1, 0.06], [3, 0.42, 0.42, 1.6, 0.0011], [4, 0.18, 0.4, 1.5, 0.09], [6.7, 0.1, 0.1, 3, 0.0007]], t: 2.5 },
};
function stone({ ratio, quarry, seed = 1 }) {
  const f = TONIC * ratio, q = QUARRY[quarry], out = stereo(q.t * 1.35), r = mulberry(seed);
  for (const [x, a, t, s, att] of q.P) partial(out, { f: f * x, a, t60: q.t * t, split: s, att, pan: (r() - 0.5) * 0.4, r });
  partial(out, { f: f / 2, a: 0.22, t60: 0.5, att: 0.004, r });
  noise(out, { dur: 0.035, a: 0.5, q: 1.4, sweep: () => 1150, shape: hit(0.0006, 0.02), width: 0.3, r }); // tok
  noise(out, { at: 0.012, dur: 0.5, a: 0.035, q: 0.7, sweep: t => 3200 - 2200 * t, shape: hit(0.03, 0.4), width: 1, crackle: 240, r }); // sand jumping on the slab
  return finish(out);
}

// Wet fingers on the rim of a glass. sharp = the lance: a fast bow with a bright ping and air rushing past.
function glassStroke({ ratio, dur, seed }) {
  const f = TONIC * ratio, out = stereo(dur), r = mulberry(seed);
  const env = t => (1 - Math.exp(-t / 0.03)) * (t < 0.26 ? 1 : Math.exp(-(t - 0.26) * 2.9));
  const wob = t => 1 + 0.10 * Math.sin(TAU * 5.1 * t);
  for (const [h, a, pan] of [[1, 0.8, -0.25], [1, 0.45, 0.45], [2, 0.34, 0.2], [3, 0.2, -0.4], [4, 0.1, 0.3], [0.5, 0.42, 0]]) {
    const off = pan * 0.7;
    glideTone(out, { dur, a: a * 0.6, pan, freq: () => f * h + off, shape: t => env(t) * wob(t + pan * 0.05) * (h > 1 ? Math.exp(-t * h * 0.7) : 1) });
  }
  partial(out, { f: f * 2, a: 0.32, t60: 1.1, split: 1.2, att: 0.001, r });
  partial(out, { f: f * 3, a: 0.26, t60: 0.75, split: 1.7, att: 0.001, r });
  partial(out, { f: f * 5, a: 0.13, t60: 0.4, split: 2.3, att: 0.0008, r });
  partial(out, { f: f * 8, a: 0.05, t60: 0.22, split: 3, att: 0.0006, r });
  noise(out, { dur: 0.3, a: 0.42, q: 1.6, sweep: t => 420 + 1900 * Math.min(1, t / 0.12), shape: hit(0.02, 0.24), width: 0.8, r });
  glideTone(out, { dur: 0.25, a: 0.5, freq: t => 60 + 110 * Math.exp(-t / 0.02), shape: hit(0.002, 0.16) });
  return finish(out);
}

// Comb and pin: a tuned steel tooth, its high ghost, and the little wooden box it sits in.
function tine({ ratio, dur = 2.6, seed }) {
  const f = TONIC * ratio, out = stereo(dur), r = mulberry(seed);
  for (const [x, a, t, s] of [[1, 1, 1.9, 0.3], [2, 0.14, 1.2, 0.5], [3, 0.09, 0.7, 0.8], [6.27, 0.2, 0.18, 2]]) partial(out, { f: f * x, a, t60: t, split: s, att: 0.0012, r });
  partial(out, { f: 392, a: 0.1, t60: 0.09, att: 0.001, r });
  noise(out, { dur: 0.02, a: 0.12, q: 1.2, sweep: () => 2100, shape: hit(0.0005, 0.012), r });
  return finish(out);
}

// A plucked psaltery string.
function string({ ratio, dur = 3, seed }) {
  const f = TONIC * ratio, out = stereo(dur), r = mulberry(seed);
  for (let h = 1; h < 18 && h * f < 7000; h++) {
    const a = Math.abs(Math.sin(Math.PI * h * 0.21)) * Math.pow(h, -1.15), fh = f * h * Math.sqrt(1 + 0.00006 * h * h);
    partial(out, { f: fh, a, t60: 3.2 / (1 + 0.38 * (h - 1)), split: 0.25 + h * 0.08, att: 0.0016, pan: (h % 2 ? 1 : -1) * 0.12, r });
  }
  partial(out, { f: 220, a: 0.09, t60: 0.12, att: 0.002, r });
  noise(out, { dur: 0.02, a: 0.1, q: 1, sweep: () => 1500, shape: hit(0.0008, 0.012), r });
  return finish(out);
}

function drum(kind) {
  const r = mulberry(hashStr(kind));
  if (kind === 'dum') { // bare hand near the middle of a wide frame drum, tuned to D
    const o = stereo(1.5), f = TONIC / 2;
    glideTone(o, { dur: 1.4, a: 0.9, freq: t => f * (1 + 0.32 * Math.exp(-t / 0.028)), shape: hit(0.0022, 0.85) });
    glideTone(o, { dur: 0.6, a: 0.28, pan: -0.3, freq: t => f * 1.593 * (1 + 0.15 * Math.exp(-t / 0.02)), shape: hit(0.0015, 0.3) });
    glideTone(o, { dur: 0.5, a: 0.26, pan: 0.3, freq: () => f * 2.136, shape: hit(0.0015, 0.24) });
    glideTone(o, { dur: 0.4, a: 0.2, pan: -0.1, freq: t => f * 3.5 * (1 + 0.08 * Math.exp(-t / 0.02)), shape: hit(0.0012, 0.13) });
    noise(o, { dur: 0.08, a: 0.22, q: 0.8, sweep: () => 520, shape: hit(0.001, 0.05), r });
    return finish(o);
  }
  if (kind === 'tek') { // fingertips on the rim
    const o = stereo(0.5);
    for (const [f, a, t] of [[352, 0.5, 0.14], [561, 0.4, 0.1], [770, 0.3, 0.08], [1130, 0.18, 0.05]]) partial(o, { f, a, t60: t, att: 0.0009, split: 3, r });
    noise(o, { dur: 0.09, a: 0.5, q: 1.1, sweep: () => 1700, shape: hit(0.0008, 0.05), r });
    return finish(o);
  }
  if (kind === 'brush') { // palm drawn over the skin
    const o = stereo(0.45);
    noise(o, { dur: 0.4, a: 0.6, q: 0.8, sweep: t => 900 + 1200 * t, shape: swell(0.12, 0.02, 0.22), crackle: 300, r });
    return finish(o);
  }
  // heart: felt on a very large skin, far away
  const o = stereo(1.2);
  glideTone(o, { dur: 1.1, a: 1, freq: t => TONIC / 4 * 1.5 * (1 + 0.22 * Math.exp(-t / 0.05)), shape: hit(0.007, 0.75) });
  glideTone(o, { dur: 0.6, a: 0.5, freq: t => TONIC / 2 * (1 + 0.2 * Math.exp(-t / 0.04)), shape: hit(0.005, 0.35) });
  return finish(o);
}

/* ------------------------------------------------------------------ gestures */

const SCALE = [1, 6 / 5, 4 / 3, 3 / 2, 9 / 5]; // the five notes that agree with every chord of the voyage

const FX = {
  // A folded thing struck: a knuckle on stretched parchment.
  thwack(r) {
    const o = stereo(0.42);
    glideTone(o, { dur: 0.3, a: 0.6, freq: t => 165 + 220 * Math.exp(-t / 0.018), shape: hit(0.0016, 0.16) });
    noise(o, { dur: 0.16, a: 0.75, q: 0.8, sweep: t => 1500 * Math.exp(-t / 0.05) + 420, shape: hit(0.0012, 0.1), r });
    noise(o, { at: 0.03, dur: 0.33, a: 0.2, q: 0.8, sweep: () => 2300, shape: hit(0.02, 0.28), crackle: 380, width: 0.9, r });
    return finish(o);
  },
  // Refolds to nothing, then bursts into gold dust.
  dust(r) {
    const o = stereo(2.6);
    noise(o, { dur: 0.32, a: 0.5, q: 0.9, sweep: t => 2600 - 5200 * t, shape: swell(0.03, 0.05, 0.24), crackle: 520, width: 0.8, r });
    glideTone(o, { at: 0.2, dur: 0.5, a: 0.42, freq: t => 73.4 + 70 * Math.exp(-t / 0.04), shape: hit(0.004, 0.4) });
    for (let i = 0; i < 64; i++) {
      const t = 0.19 + Math.pow(r(), 1.9) * 1.35, oct = r() < 0.45 ? 4 : r() < 0.8 ? 8 : 16, f = TONIC * SCALE[(r() * 5) | 0] * oct;
      if (f > 3600) continue;
      partial(o, { f, a: 0.055 * (0.4 + r()) * Math.pow(700 / f, 0.35) * (1.5 - t * 0.7), t60: 0.25 + r() * 0.8, at: t, att: 0.0015, pan: r() * 1.7 - 0.85, r });
    }
    return finish(o);
  },
  // The Mute take sound away: pressure rises, air rushes inward, and the end is cut off by a soft wall.
  inhale(r) {
    const o = stereo(1.5);
    noise(o, { dur: 0.62, a: 0.8, q: 0.75, sweep: t => 260 + 900 * Math.pow(t / 0.62, 2), shape: t => Math.pow(t / 0.6, 2.4) * (t < 0.575 ? 1 : Math.max(0, 1 - (t - 0.575) / 0.045)), width: 0.9, r });
    glideTone(o, { at: 0.55, dur: 0.9, a: 0.8, freq: t => 41 + 16 * Math.exp(-t / 0.07), shape: hit(0.012, 0.75) });
    return finish(o);
  },
  // Paper torn along a ruled edge: the needle's line.
  tear(r) {
    const o = stereo(0.95);
    noise(o, { dur: 0.5, a: 0.8, q: 1.1, sweep: t => 700 + 2100 * Math.min(1, t / 0.2), shape: t => (1 - Math.exp(-t / 0.004)) * Math.exp(-t * 6.5), crackle: 900, width: 0.7, r });
    glideTone(o, { dur: 0.4, a: 0.4, freq: t => 98 + 120 * Math.exp(-t / 0.03), shape: hit(0.003, 0.25) });
    noise(o, { at: 0.1, dur: 0.8, a: 0.16, q: 0.6, sweep: t => 2400 - 1500 * t, shape: hit(0.05, 0.6), crackle: 160, width: 1, r });
    return finish(o);
  },
  // The hull is hurt: a cracked bell under a groan of timber.
  hurt(r) {
    const o = stereo(2.4), f = TONIC / 2;
    for (const [q, a, t] of [[1, 0.8, 1.5], [1.97, 0.62, 0.9], [2.4, 0.5, 0.8], [3.06, 0.42, 0.6], [4.1, 0.34, 0.42], [5.3, 0.24, 0.28], [7.2, 0.16, 0.2]]) partial(o, { f: f * q, a, t60: t, split: 5 + q * 2.4, att: 0.0016, r });
    glideTone(o, { dur: 0.6, a: 0.62, freq: t => 52 + 70 * Math.exp(-t / 0.03), shape: hit(0.003, 0.4) });
    noise(o, { dur: 0.25, a: 0.7, q: 0.8, sweep: t => 260 + 900 * Math.exp(-t / 0.03), shape: hit(0.0015, 0.16), r });
    for (let i = 0; i < 9; i++) { // timber
      const at = 0.16 + i * 0.055 + r() * 0.02, fc = 170 + 24 * i + r() * 20;
      partial(o, { f: fc, a: 0.3, t60: 0.1, at, att: 0.003, pan: -0.3 + i * 0.07, r });
      partial(o, { f: fc * 2.3, a: 0.15, t60: 0.06, at, att: 0.002, r });
    }
    return finish(o);
  },
  bump(r) {
    const o = stereo(1.1);
    glideTone(o, { dur: 0.7, a: 1, freq: t => 55 + 50 * Math.exp(-t / 0.04), shape: hit(0.004, 0.5) });
    noise(o, { dur: 0.6, a: 0.5, q: 0.8, sweep: t => 340 - 260 * t, shape: hit(0.006, 0.45), crackle: 120, r });
    partial(o, { f: TONIC, a: 0.3, t60: 0.6, split: 6, att: 0.003, r });
    return finish(o);
  },
  // A glutton eats a gongstone: grit, a swallow.
  eat(r) {
    const o = stereo(1.1);
    noise(o, { dur: 0.42, a: 0.7, q: 1.1, sweep: t => 900 - 1300 * t, shape: t => hit(0.004, 0.5)(t) * (0.55 + 0.45 * Math.sin(TAU * 11 * t)), crackle: 700, r });
    glideTone(o, { at: 0.36, dur: 0.6, a: 0.8, freq: t => 74 + 120 * Math.pow(Math.max(0, 1 - t / 0.16), 2), shape: hit(0.02, 0.38) });
    return finish(o);
  },
  // A hand laid on a ringing stone.
  choke(r) {
    const o = stereo(0.4);
    for (const q of [2, 3, 5.4]) partial(o, { f: TONIC * q, a: 0.5 / q, t60: 0.09, att: 0.002, r });
    noise(o, { dur: 0.22, a: 0.45, q: 0.7, sweep: t => 700 - 1800 * t, shape: hit(0.004, 0.14), r });
    return finish(o);
  },
  // An ember takes. Pitch is set by how close the star is to waking.
  ember(r) {
    const o = stereo(2.6), f = TONIC * 2;
    for (const [q, a, t, att] of [[1, 0.9, 2.1, 0.006], [2, 0.34, 1.5, 0.05], [3, 0.2, 1.0, 0.09], [4, 0.1, 0.8, 0.13], [0.5, 0.35, 1.2, 0.01]]) partial(o, { f: f * q, a, t60: t, split: 0.9, att, r });
    noise(o, { dur: 0.9, a: 0.15, q: 0.7, sweep: t => 700 + 700 * t, shape: swell(0.12, 0, 0.75), crackle: 70, width: 0.9, r });
    return finish(o);
  },
  // Breath of rest.
  breath(r) {
    const o = stereo(0.95);
    noise(o, { dur: 0.9, a: 0.8, q: 0.9, sweep: t => 480 + 420 * Math.sin(Math.PI * t / 0.9), shape: swell(0.34, 0.04, 0.5), width: 0.8, r });
    return finish(o);
  },
  fizzle(r) {
    const o = stereo(0.7);
    partial(o, { f: TONIC * 2, a: 0.5, t60: 0.16, split: 11, r }); partial(o, { f: TONIC * 3.02, a: 0.25, t60: 0.1, split: 9, r });
    noise(o, { dur: 0.6, a: 0.3, q: 0.7, sweep: t => 900 - 900 * t, shape: hit(0.02, 0.45), r });
    return finish(o);
  },
  // Dawn: a long rush of light, for ignition.
  dawn(r) {
    const o = stereo(7.5);
    noise(o, { dur: 7.2, a: 0.5, q: 0.6, mode: 'lp', sweep: t => 110 + 1500 * Math.sin(Math.min(1, t / 1.3) * Math.PI / 2) * Math.exp(-Math.max(0, t - 1.1) * 0.62), shape: t => (1 - Math.exp(-t / 0.35)) * Math.exp(-Math.max(0, t - 0.9) * 0.62), width: 0.9, r });
    glideTone(o, { dur: 3, a: 0.75, freq: t => TONIC / 4 * (1 + 0.8 * Math.exp(-t / 0.09)), shape: hit(0.006, 2.4) });
    // the harmonic series opens upward one after another
    for (let h = 2; h <= 16; h++) partial(o, { f: TONIC / 2 * h, a: 0.36 / Math.pow(h, 0.85), t60: 4.4 - h * 0.13, at: 0.05 + h * 0.055, att: 0.13, split: 0.4 + h * 0.07, pan: ((h % 3) - 1) * 0.55, r });
    return finish(o);
  },
  // An Eavesdrop leaps: a crease drawn tight, let go, and the flap of it through the air.
  leap(r) {
    const o = stereo(0.85);
    glideTone(o, { dur: 0.16, a: 0.4, freq: t => 150 + 900 * t, shape: t => Math.pow(Math.min(1, t / 0.13), 2) * (t < 0.135 ? 1 : Math.max(0, 1 - (t - 0.135) / 0.025)) });
    noise(o, { at: 0.02, dur: 0.14, a: 0.3, q: 1.6, sweep: t => 500 + 3200 * t, shape: swell(0.11, 0, 0.03), crackle: 900, r });
    noise(o, { at: 0.14, dur: 0.6, a: 0.85, q: 0.8, sweep: t => 1500 - 1500 * t, shape: t => hit(0.006, 0.55)(t) * (0.5 + 0.5 * Math.cos(TAU * (15 - 9 * t) * t)), width: 0.6, r });
    glideTone(o, { at: 0.135, dur: 0.4, a: 0.6, freq: t => 88 + 130 * Math.exp(-t / 0.03), shape: hit(0.002, 0.24) });
    return finish(o);
  },
  // A Snuffer closes its fingers on the wick: a hiss, a small dark thump, and the smoke.
  pinch(r) {
    const o = stereo(1.5);
    noise(o, { dur: 0.2, a: 0.5, q: 1, sweep: t => 2300 - 8500 * t, shape: swell(0.05, 0, 0.13), crackle: 300, width: 0.4, r });
    glideTone(o, { at: 0.13, dur: 0.5, a: 0.8, freq: t => 62 + 90 * Math.exp(-t / 0.025), shape: hit(0.003, 0.3) });
    noise(o, { at: 0.16, dur: 1.25, a: 0.34, q: 0.7, sweep: t => 950 - 480 * t, shape: swell(0.12, 0.05, 1.05), width: 1, r });
    return finish(o);
  },
  // A leaf of the ledger: bigger paper than a page, and it lands on the others.
  leaf(r) {
    const o = stereo(0.95);
    noise(o, { dur: 0.62, a: 0.75, q: 0.7, sweep: t => 600 + 1500 * Math.sin(Math.PI * Math.min(1, t / 0.55)), shape: swell(0.24, 0.04, 0.32), crackle: 180, width: 0.9, r });
    noise(o, { at: 0.5, dur: 0.2, a: 0.42, q: 0.7, sweep: t => 420 - 700 * t, shape: hit(0.009, 0.13), r });
    glideTone(o, { at: 0.5, dur: 0.3, a: 0.12, freq: t => 92 + 40 * Math.exp(-t / 0.02), shape: hit(0.004, 0.15) });
    return finish(o);
  },
  /* small brass and paper for the desk */
  tick(r) { return brass(r, [[1720, 0.5, 0.05], [2890, 0.24, 0.035], [470, 0.7, 0.03]], 0.25, 0.3); },
  tock(r) { return brass(r, [[1180, 0.55, 0.06], [2110, 0.2, 0.035], [340, 0.8, 0.04]], 0.28, 0.35); },
  latch(r) {
    const o = stereo(0.45);
    for (const [at, k] of [[0, 1], [0.062, 0.8]]) {
      for (const [f, a, t] of [[250, 0.9, 0.05], [905, 0.42, 0.07], [1630, 0.2, 0.05]]) partial(o, { f: f * (1 + at * 1.6), a: a * k, t60: t, at, att: 0.0008, split: 4, r });
      noise(o, { at, dur: 0.02, a: 0.5 * k, q: 1, sweep: () => 1500, shape: hit(0.0005, 0.012), r });
    }
    return finish(o);
  },
  page(r) {
    const o = stereo(0.6);
    noise(o, { dur: 0.5, a: 0.8, q: 0.75, sweep: t => 900 + 2300 * Math.sin(Math.PI * Math.min(1, t / 0.42)), shape: swell(0.16, 0.02, 0.28), crackle: 260, width: 0.9, r });
    noise(o, { at: 0.33, dur: 0.1, a: 0.35, q: 0.8, sweep: () => 700, shape: hit(0.002, 0.06), r });
    return finish(o);
  },
  scratch(r) { // quill
    const o = stereo(0.3);
    noise(o, { dur: 0.22, a: 0.7, q: 1.5, sweep: t => 2100 + 700 * Math.sin(t * 60), shape: swell(0.03, 0.05, 0.13), crackle: 600, width: 0.4, r });
    return finish(o);
  },
  ratchet(r) {
    const o = stereo(0.7);
    for (let i = 0; i < 7; i++) {
      const at = i * 0.052 + i * i * 0.004;
      partial(o, { f: 700 + 30 * i, a: 0.5, t60: 0.035, at, r }); partial(o, { f: 1660 + 40 * i, a: 0.22, t60: 0.03, at, r });
      noise(o, { at, dur: 0.012, a: 0.3, q: 1, sweep: () => 1900, shape: hit(0.0004, 0.008), r });
    }
    return finish(o);
  },
  no(r) { return brass(r, [[196, 1, 0.12], [294, 0.4, 0.08], [820, 0.16, 0.03]], 0.35, 0.3); },
};
function brass(r, modes, dur, tick) {
  const o = stereo(dur);
  for (const [f, a, t] of modes) partial(o, { f, a, t60: t, att: 0.0007, split: 3, r });
  noise(o, { dur: 0.012, a: tick, q: 1, sweep: () => 2300, shape: hit(0.0005, 0.007), r });
  return finish(o);
}

/* ------------------------------------------------------------------ the hall */

// Stone nave: a few early returns off the ribs, then a dense tail whose brightness dies before its body does.
export function renderHall(sr = SR, seconds = 2.4) {
  const n = Math.ceil(sr * seconds), L = new Float32Array(n), R = new Float32Array(n), r = mulberry(4242);
  for (const c of [L, R]) {
    let l1 = 0, l2 = 0, lo = 0;
    for (let i = Math.floor(0.021 * sr); i < n; i++) {
      const t = i / sr, k = 1 - Math.exp(-TAU * (420 + 5200 * Math.exp(-t * 2.3)) / sr);
      l1 += ((r() * 2 - 1) - l1) * k; l2 += (l1 - l2) * k;
      lo += (l2 - lo) * (1 - Math.exp(-TAU * 210 / sr)); // keep the mud out of the vault
      const on = Math.min(1, (t - 0.021) / 0.07);
      c[i] += (l2 - lo) * on * on * Math.exp(-LN1000 * t / (seconds * 0.95)) * (1 + 1.6 * Math.exp(-t * 3)) / Math.sqrt(k);
    }
    for (let j = 0; j < 11; j++) { const t = 0.013 + Math.pow(r(), 1.3) * 0.085, i = Math.floor(t * sr), a = (r() < 0.5 ? -1 : 1) * 0.14 * Math.exp(-t * 14); for (let k = 0; k < 48; k++) c[i + k] += a * (0.5 - 0.5 * Math.cos(TAU * (k + 0.5) / 48)); }
    const tail = Math.floor(sr * 0.2); for (let i = 0; i < tail; i++) c[n - 1 - i] *= i / tail;
  }
  let e = 0; for (let i = 0; i < n; i++) e += L[i] * L[i] + R[i] * R[i];
  const g = 1 / Math.sqrt(e / 2); for (let i = 0; i < n; i++) { L[i] *= g; R[i] *= g; }
  return { L, R, loop: false };
}

/* ------------------------------------------------------------------ catalogue */

const B = (ratio, major, o) => () => bell({ ratio, major, seed: Math.round(ratio * 100) + (major ? 7 : 0), ...o });
const S = (ratio, quarry) => () => stone({ ratio, quarry, seed: Math.round(ratio * 31) + quarry.length });

// id -> [render, base ratio]. Order matters: the things a player hears first are cast first.
export const CATALOGUE = {
  tick: [() => FX.tick(mulberry(1)), 1], tock: [() => FX.tock(mulberry(2)), 1], latch: [() => FX.latch(mulberry(3)), 1],
  page: [() => FX.page(mulberry(4)), 1], scratch: [() => FX.scratch(mulberry(5)), 1], no: [() => FX.no(mulberry(6)), 1],
  drone: [() => cloud({ f0: TONIC / 2, harm: h => Math.pow(h, -1.05) * (h % 2 ? 1 : 0.8) / (1 + Math.pow(h / 9, 3)), bw: 7, spread: 0.8, floor: air(700, 1.2, 0.0004), bits: 18, seed: 5, width: 0.7, fmax: 4000 }), 0.5],
  tollMin1: [B(1, false, { size: 6.2, dur: 6.6, hard: 0.86, thump: 0.5 }), 1],
  tollMaj1: [B(1.25, true, { size: 5.8, dur: 6.2, hard: 0.86, thump: 0.46 }), 1.25],
  tine1: [() => tine({ ratio: 4, seed: 21 }), 4], tine2: [() => tine({ ratio: 6, seed: 22, dur: 2.2 }), 6], tine0: [() => tine({ ratio: 2.7, seed: 23, dur: 3 }), 2.7],
  pad1: [() => cloud({ f0: TONIC, harm: h => Math.pow(h, -1.75), bw: 8, spread: 0.85, floor: air(900, 1.2, 0.0005), seed: 11, fmax: 5000 }), 1],
  pad2: [() => cloud({ f0: TONIC * 2, harm: h => Math.pow(h, -1.9), bw: 7, spread: 0.85, floor: air(1200, 1.2, 0.0004), seed: 12, fmax: 5000 }), 2],
  heart: [() => drum('heart'), 1],
  tollMin2: [B(1.55, false, { size: 5.2, dur: 5.6, hard: 0.8, thump: 0.38 }), 1.55],
  tollMaj2: [B(1.8, true, { size: 4.8, dur: 5.2, hard: 0.8, thump: 0.36 }), 1.8],
  lance: [() => glassStroke({ ratio: 3.4, dur: 2.2, seed: 31 }), 3.4],
  basalt: [S(2.4, 'basalt'), 2.4], jade: [S(2.4, 'jade'), 2.4], slate: [S(2.4, 'slate'), 2.4],
  thwack: [() => FX.thwack(mulberry(41)), 1], dust: [() => FX.dust(mulberry(42)), 1], ember: [() => FX.ember(mulberry(43)), 2],
  breath: [() => FX.breath(mulberry(44)), 1], hurt: [() => FX.hurt(mulberry(45)), 1], inhale: [() => FX.inhale(mulberry(46)), 1],
  smallMin: [B(3, false, { size: 2.7, dur: 3.2, hard: 0.72 }), 3], smallMaj: [B(3, true, { size: 2.7, dur: 3.2, hard: 0.72 }), 3],
  tear: [() => FX.tear(mulberry(47)), 1], bump: [() => FX.bump(mulberry(48)), 1], choke: [() => FX.choke(mulberry(49)), 1],
  fizzle: [() => FX.fizzle(mulberry(50)), 1], eat: [() => FX.eat(mulberry(51)), 1],
  altoAh1: [choir('altoAh', 1.6), 1.6], altoAh2: [choir('altoAh', 2.4), 2.4],
  grand: [B(0.5, true, { size: 9.5, dur: 9.8, hard: 0.85, thump: 0.6 }), 0.5],
  dawn: [() => FX.dawn(mulberry(52)), 1],
  ratchet: [() => FX.ratchet(mulberry(53)), 1],
  dum: [() => drum('dum'), 1], tek: [() => drum('tek'), 1], brush: [() => drum('brush'), 1],
  bassOh1: [choir('bassOh', 0.55, { bw: 8, width: 0.5 }), 0.55], bassOh2: [choir('bassOh', 0.8, { bw: 8, width: 0.5 }), 0.8],
  glass1: [() => cloud({ f0: TONIC * 4, harm: h => [0, 1, 0.13, 0.045, 0.012][h] || 0, bw: 3, spread: 0.5, floor: air(1500, 0.9, 0.0008), seed: 14, bits: 18 }), 4],
  tenor: [choir('tenorAh', 1.35, { bw: 5, spread: 0.6, tilt: 0.75, width: 0.35 }), 1.35], tenor2: [choir('tenorAh', 1.9, { bw: 5, spread: 0.6, tilt: 0.75, width: 0.35 }), 1.9],
  sopOo1: [choir('sopOo', 3.3, { bw: 10, tilt: 0.6 }), 3.3], sopOo2: [choir('sopOo', 4.4, { bw: 10, tilt: 0.6 }), 4.4],
  reed1: [() => cloud({ f0: TONIC * 1.5, harm: (h, f) => throat('reed', 0.45)(h, f) * (h % 2 ? 1 : 0.6), bw: 4, spread: 0.6, floor: air(1900, 0.8, 0.0009), seed: 71, width: 0.5, fmax: 6000 }), 1.5],
  reed2: [() => cloud({ f0: TONIC * 2.3, harm: (h, f) => throat('reed', 0.5)(h, f) * (h % 2 ? 1 : 0.6), bw: 4, spread: 0.6, floor: air(1900, 0.8, 0.0009), seed: 72, width: 0.5, fmax: 6000 }), 2.3],
  string1: [() => string({ ratio: 1.6, seed: 61 }), 1.6], string2: [() => string({ ratio: 2.7, seed: 62 }), 2.7],
  tenorAh: [choir('tenorAh', 1.1), 1.1], sopAh: [choir('sopAh', 4), 4],
  // the second edition
  iron1: [() => iron({ ratio: 0.95, dur: 2.6, seed: 81 }), 0.95], iron2: [() => iron({ ratio: 1.7, dur: 2.2, seed: 82 }), 1.7],
  wed1: [() => wedding({ ratio: 2.7, dur: 2.4, seed: 83 }), 2.7], wed2: [() => wedding({ ratio: 4.6, dur: 2, seed: 84 }), 4.6],
  leap: [() => FX.leap(mulberry(85)), 1], pinch: [() => FX.pinch(mulberry(86)), 1], leaf: [() => FX.leaf(mulberry(87)), 1],
  surf: [() => cloud({ floor: air(430, 0.95, 0.02), seed: 88, width: 1, rms: 0.16 }), 1], // moving air with no note in it: tides, and a comet going by
};
export const SOUND_IDS = Object.keys(CATALOGUE);

// Small and dry things need only one channel; the desk places them.
const MONO = new Set(['tick', 'tock', 'latch', 'no', 'heart', 'thwack', 'choke', 'fizzle', 'dum', 'tek', 'brush', 'ratchet', 'scratch', 'tine0', 'tine1', 'tine2', 'string1', 'string2', 'leap', 'leaf']);
// A tail nobody can hear still costs a voice: end each strike once it has fallen 54 dB, with a soft close.
function trimTail(s) {
  const { L, R } = s, H = 960; let top = 0, last = 0; const e = [];
  for (let i = 0; i < L.length; i += H) { let m = 0; for (let j = i; j < Math.min(L.length, i + H); j++) { m = Math.max(m, Math.abs(L[j]), R ? Math.abs(R[j]) : 0); } e.push(m); top = Math.max(top, m); }
  for (let k = 0; k < e.length; k++) if (e[k] > top * 0.002) last = k;
  const n = Math.min(L.length, (last + 6) * H), f = Math.min(n, 5760);
  for (const [k, c] of [['L', L], ['R', R]]) if (c) { const d = c.slice(0, n); for (let i = 0; i < f; i++) d[n - 1 - i] *= 0.5 - 0.5 * Math.cos(Math.PI * i / f); s[k] = d; }
}

export function renderSound(id) {
  const [make, base] = CATALOGUE[id], s = make();
  s.id = id; s.base = base;
  if (MONO.has(id)) { for (let i = 0; i < s.L.length; i++) s.L[i] = (s.L[i] + s.R[i]) * 0.5; s.R = null; }
  if (!s.loop) trimTail(s);
  return s;
}

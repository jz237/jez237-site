// Sound carving in plain numbers: every sample the game plays is computed here, in a worker, with no files. Runs in Node too, for tests.
export const TAU = Math.PI * 2, PI = Math.PI;
export const hz = m => 440 * Math.pow(2, (m - 69) / 12);
export const rand = s => { let a = s >>> 0; const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.r = (a, b) => a + (b - a) * f(); f.n = () => f() + f() + f() - 1.5; return f; };
// One recording in progress. ch 1 or 2. Every layer method adds into the take and returns it.
export class Take {
  constructor(sec, ch = 1, sr = 44100, seed = 1) { this.sr = sr; this.n = Math.ceil(sec * sr); this.sec = sec; this.c = Array.from({ length: ch }, () => new Float32Array(this.n)); this.r = rand(seed); }
  put(i, v, p) { const c = this.c; if (c.length === 1) c[0][i] += v; else { c[0][i] += v * (p > 0 ? 1 - p : 1); c[1][i] += v * (p < 0 ? 1 + p : 1); } }
  // Oscillator with pitch glide, FM, vibrato. f -> f1 with time constant g; env: attack at, hold h, decay time constant d.
  // fm: [ratio, index, index decay]; shape sine tri saw sq
  tone({ t = 0, f, f1 = f, g = .05, a = 1, at = .002, h = 0, d = .1, fm, shape = 'sine', p = 0, vib = 0, vr = 6, am = 0, ar = 8, len, ph = 0 }) {
    const { sr, n } = this, i0 = Math.floor(t * sr), N = Math.min(n - i0, Math.ceil((len ?? at + h + d * 7) * sr)); let x = ph, y = 0; const dt = 1 / sr, gk = Math.exp(-dt / g), dk = Math.exp(-dt / d); let gl = 1, en = 1, ix = fm ? fm[1] : 0; const ik = fm ? Math.exp(-dt / (fm[2] || d)) : 1;
    for (let i = 0; i < N; i++) {
      const s = i * dt, fr = (f1 + (f - f1) * gl) * (vib ? 1 + vib * Math.sin(TAU * vr * s) : 1), dx = fr * dt; gl *= gk; x += dx; let v;
      if (fm) { y += dx * fm[0]; v = Math.sin(TAU * x + ix * Math.sin(TAU * y)); ix *= ik; }
      else if (shape === 'sine') v = Math.sin(TAU * x);
      else { const w = x - Math.floor(x), bl = (q) => q < dx ? (q /= dx, q + q - q * q - 1) : q > 1 - dx ? (q = (q - 1) / dx, q * q + q + q + 1) : 0; v = shape === 'tri' ? 1 - 4 * Math.abs(w - .5) : shape === 'saw' ? 2 * w - 1 - bl(w) : (w < .5 ? 1 : -1) + bl(w) - bl((w + .5) % 1); }
      let e = s < at ? s / at : 1; if (s > at + h) { e = en; en *= dk; } if (am) e *= 1 - am * (.5 + .5 * Math.sin(TAU * ar * s)); this.put(i0 + i, v * e * a, p);
    } return this;
  }
  // Noise through a sweeping two-pole filter. type lp bp hp; f -> f1 over time constant g; wide = different noise in each ear
  noise({ t = 0, a = 1, at = .001, h = 0, d = .1, type = 'bp', f = 1000, f1 = f, g = .1, q = .8, p = 0, wide = 0, pink = 0, am = 0, ar = 8, len, rise = 0 }) {
    const { sr, n, r } = this, i0 = Math.floor(t * sr), N = Math.min(n - i0, Math.ceil((len ?? at + h + d * 7) * sr)), dt = 1 / sr, k = 1 / q, L = wide && this.c.length > 1 ? 2 : 1, mode = type === 'lp' ? 0 : type === 'bp' ? 1 : 2;
    for (let c = 0; c < L; c++) {
      let s1 = 0, s2 = 0, gl = 1, en = 1, b0 = 0, b1 = 0, g1 = 0, a1 = 0, a2 = 0, a3 = 0; const gk = Math.exp(-dt / g), dk = Math.exp(-dt / d);
      for (let i = 0; i < N; i++) {
        if (!(i & 15)) { const fr = Math.min(sr * .46, f1 + (f - f1) * gl); g1 = Math.tan(PI * fr / sr); a1 = 1 / (1 + g1 * (g1 + k)); a2 = g1 * a1; a3 = g1 * a2; } gl *= gk;
        let w = r() * 2 - 1; if (pink) { b0 = .985 * b0 + w * .13; b1 = .86 * b1 + w * .3; w = (b0 + b1 + w * .16) * 1.4; }
        const v3 = w - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; const s = i * dt; let e = s < at ? (rise ? Math.pow(s / at, rise) : s / at) : 1; if (s > at + h) { e = en; en *= dk; } if (am) e *= 1 - am * (.5 + .5 * Math.sin(TAU * ar * s + c));
        const v = (mode === 0 ? v2 : mode === 1 ? v1 * k : w - k * v1 - v2) * e * a; if (L === 2) this.c[c][i0 + i] += v; else this.put(i0 + i, v, p);
      }
    } return this;
  }
  // A struck object: a set of ringing modes [ratio, level, decay seconds]. spread throws them across the stereo field.
  modes({ t = 0, f, m, a = 1, d = 1, at = 0, det = 0, spread = 0, p = 0, max = 15000 }) {
    const { sr, n, r } = this, i0 = Math.floor(t * sr);
    for (const [q, l, k] of m) {
      const fr = f * q * (1 + det * (r() - .5) * 2); if (fr > Math.min(max, sr * .45)) continue; const tau = k * d, N = Math.min(n - i0, Math.ceil(tau * 7 * sr)), w = TAU * fr / sr, dk = Math.exp(-1 / (tau * sr)), c2 = 2 * Math.cos(w) * dk, d2 = dk * dk; let ph = r() * .6, y1 = Math.sin(ph - w) / dk, y2 = Math.sin(ph - 2 * w) / d2; const pp = Math.max(-1, Math.min(1, p + (r() * 2 - 1) * spread)), am = l * a, A = Math.max(1, at * sr);
      for (let i = 0; i < N; i++) { const y = c2 * y1 - d2 * y2; y2 = y1; y1 = y; this.put(i0 + i, y * am * (i < A ? i / A : 1), pp); }
    } return this;
  }
  // Scattered tiny events: glitter, crackle, falling gravel. tonal 0 = clicks, 1 = pings
  grains({ t = 0, len = .5, n: cnt = 30, a = .3, f = [1500, 6000], d = [.004, .02], tonal = 1, bias = 1.6, spread = .7, fall = 1.2, scale }) {
    const { r } = this; for (let i = 0; i < cnt; i++) { const u = Math.pow(r(), bias), T = t + u * len, fr = scale ? scale[Math.floor(r() * scale.length)] : f[0] * Math.pow(f[1] / f[0], r()), am = a * (.25 + .75 * r()) * Math.pow(1 - u * .9, fall), p = (r() * 2 - 1) * spread, dd = r.r(d[0], d[1]); if (r() < tonal) this.tone({ t: T, f: fr, a: am, at: .0006, d: dd, p, len: dd * 6 }); else this.noise({ t: T, f: fr, a: am * 1.6, at: .0004, d: dd, q: 1.2, p, len: dd * 6 }); } return this;
  }
  // Plucked string
  pluck({ t = 0, f, a = 1, bright = .5, damp = .996, p = 0, len = 3 }) {
    const { sr, n, r } = this, i0 = Math.floor(t * sr), P = sr / f - .5, L = Math.floor(P), fr = P - L, b = new Float32Array(L + 2); let z = 0; for (let i = 0; i < L + 1; i++) { z += ((r() * 2 - 1) - z) * (.15 + bright * .85); b[i] = z; } let j = 0, l = 0; const N = Math.min(n - i0, len * sr), Z = L + 1;
    for (let i = 0; i < N; i++) { const x = b[j], y = b[(j + 1) % Z], v = x + (y - x) * (1 - fr); l = v * (.5 + bright * .3) + l * (.5 - bright * .3); b[j] = l * damp; j = (j + 1) % Z; this.put(i0 + i, v * a, p); } return this;
  }
  each(f) { for (let c = 0; c < this.c.length; c++) f(this.c[c], c); return this; }
  drive(k) { const m = 1 / Math.tanh(k); return this.each(x => { for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * k) * m; }); }
  lp(f, q = .7) { return this.filt(f, q, 0); } hp(f, q = .7) { return this.filt(f, q, 2); } bp(f, q = 1) { return this.filt(f, q, 1); }
  filt(f, q, mode) { const g = Math.tan(PI * Math.min(.46, f / this.sr)), k = 1 / q, a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2; return this.each(x => { let s1 = 0, s2 = 0; for (let i = 0; i < x.length; i++) { const w = x[i], v3 = w - s2, v1 = a1 * s1 + a2 * v3, v2 = s2 + a2 * s1 + a3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; x[i] = mode === 0 ? v2 : mode === 1 ? v1 * k : w - k * v1 - v2; } }); }
  gain(k) { return this.each(x => { for (let i = 0; i < x.length; i++) x[i] *= k; }); }
  // A small smeared room, so that a sound carries its own air
  air(mix = .3, size = 1, dec = .7, dark = .4) {
    const { sr } = this; return this.each((x, c) => {
      const D = [.0297, .0371, .0411, .0437].map((s, i) => Math.floor((s * size + c * .0007 * (i + 1)) * sr)), B = D.map(d => new Float32Array(d)), I = [0, 0, 0, 0], Z = [0, 0, 0, 0], ap = [.0050, .0017].map(s => new Float32Array(Math.floor(s * sr * (1 + c * .07)))), J = [0, 0];
      for (let i = 0; i < x.length; i++) { let o = 0; for (let k = 0; k < 4; k++) { const v = B[k][I[k]]; o += v; Z[k] = v * (1 - dark) + Z[k] * dark; B[k][I[k]] = x[i] + Z[k] * dec; I[k] = (I[k] + 1) % D[k]; } o *= .25; for (let k = 0; k < 2; k++) { const b = ap[k], v = b[J[k]], y = v - o * .6; b[J[k]] = o + y * .6; J[k] = (J[k] + 1) % b.length; o = y; } x[i] += o * mix; }
    });
  }
  // Cuts the tail once it is silent, fades the edges
  trim(th = .0012, fade = .012) { let e = 0; this.each(x => { let i = x.length - 1; while (i > 0 && Math.abs(x[i]) < th) i--; e = Math.max(e, i); }); const n = Math.min(this.n, e + Math.floor(fade * this.sr)), F = Math.floor(fade * this.sr); this.c = this.c.map(x => { const y = x.slice(0, n); for (let i = 0; i < F && i < n; i++) y[n - 1 - i] *= i / F; return y; }); this.n = n; return this; }
  // Folds the end into the start so it loops without a seam (xf seconds)
  seam(xf = .5) { const X = Math.floor(xf * this.sr), n = this.n - X; this.c = this.c.map(x => { const y = x.slice(0, n); for (let i = 0; i < X; i++) { const u = i / X * PI / 2; y[i] = x[i] * Math.sin(u) + x[n + i] * Math.cos(u); } return y; }); this.n = n; return this; }
  // Loudest 60 ms, with the deep end counted for less, as ears do
  loud() { let best = 1e-9; const W = Math.min(this.n, Math.floor(.06 * this.sr)), hpk = 1 - Math.exp(-TAU * 110 / this.sr); const E = new Float32Array(Math.ceil(this.n / W)); this.each(x => { let l = 0; for (let i = 0; i < x.length; i++) { l += (x[i] - l) * hpk; const v = x[i] - l * .75; E[(i / W) | 0] += v * v / this.c.length; } }); for (const e of E) best = Math.max(best, e / W); return Math.sqrt(best); }
  // Sets the loudness in dB, then rounds off any peak over the ceiling
  level(db, ceil = .97) { this.gain(Math.pow(10, db / 20) / this.loud()); const k = ceil * .72, w = ceil - k; return this.each(x => { for (let i = 0; i < x.length; i++) { const v = x[i], s = Math.abs(v); if (s > k) x[i] = Math.sign(v) * (k + w * Math.tanh((s - k) / w)); } }); }
}
// A sung or bowed tone that loops perfectly: every partial, detune and vibrato completes whole cycles in `sec`.
// amp(freq, k) gives each partial's level. voices: how many singers; det: how far apart they stand in pitch; vib: vibrato depth
export function sustained({ f, sec = 4, sr = 24000, voices = 5, det = .004, vib = .004, vr = 5.2, amp, seed = 1, top = 9000, breath = 0, breathF = 1200, breathQ = .8 }) {
  const r = rand(seed), T = new Take(sec, 1, sr, seed + 9), x = T.c[0], n = T.n, S = n / sr, whole = v => Math.max(1, Math.round(v * S)) / S;
  for (let v = 0; v < voices; v++) {
    const fv = whole(f * (1 + det * (voices > 1 ? (v / (voices - 1) * 2 - 1) + (r() - .5) * .3 : 0))), K = Math.min(90, Math.floor(Math.min(top, sr * .45) / fv)), A = new Float32Array(K + 1), rv = whole(vr * r.r(.82, 1.18)), r2 = whole(.5 + r()), tv = r() * TAU, t2 = r() * TAU, dv = vib * fv / rv * r.r(.6, 1.2), d2 = .0012 * fv / r2, p0 = r() * TAU, am = whole(.3 + r() * .6), ta = r() * TAU; for (let k = 1; k <= K; k++) A[k] = amp(fv * k, k) / voices;
    for (let i = 0; i < n; i++) { const s = i / sr, ph = p0 + TAU * fv * s + dv * Math.sin(TAU * rv * s + tv) + d2 * Math.sin(TAU * r2 * s + t2), c = 2 * Math.cos(ph); let a = 0, b = Math.sin(ph), o = b * A[1]; for (let k = 2; k <= K; k++) { const y = c * b - a; a = b; b = y; o += y * A[k]; } x[i] += o * (1 - .22 * (.5 + .5 * Math.sin(TAU * am * s + ta))); }
  }
  if (breath) { const B = new Take(sec + .5, 1, sr, seed + 77); B.noise({ f: breathF, q: breathQ, a: breath, h: sec + 1, at: .001, type: 'bp' }).seam(.5); const b = B.c[0]; for (let i = 0; i < n; i++) x[i] += b[i % b.length]; }
  return T;
}

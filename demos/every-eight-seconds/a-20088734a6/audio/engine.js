// Every Eight Seconds: the whole sound of the film as one small deterministic machine.
// The same code runs in the browser's audio thread and offline in Node (tools/audio/render.mjs), so what is measured is what is played.
// In the film every sound is placed by the film sample F alone. Jumping to a time and playing up to it give the same sound; nothing can double or drift.
const TAU = Math.PI * 2, db = (x) => Math.pow(10, x / 20), clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const S = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
/** 0 outside [a,d], 1 inside [b,c], soft edges */
const win = (a, b, c, d, x) => S(a, b, x) * (1 - S(c, d, x));
const hash = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
/** piecewise linear, pairs [x, y, x, y ...] */
const line = (x, p) => { const n = p.length; if (x <= p[0]) return p[1]; for (let i = 2; i < n; i += 2) if (x < p[i]) return p[i - 1] + (p[i + 1] - p[i - 1]) * (x - p[i - 2]) / (p[i] - p[i - 2]); return p[n - 1]; };

export const BEAT = 8, MISS0 = 392, MISS1 = 400, LAST = 592, END = 600;
export const FIRST_Z = -52290;
const R_E = 6371000, NEAR = 1500, FAR = Math.log2(1 + 52290 / NEAR);
export const radius = (n) => { const N = Math.pow(2, n); return N < 1e13 ? Math.sqrt(N / Math.PI) : R_E * Math.acos(Math.max(-1, 1 - N / (TAU * R_E * R_E))); };
// message layout (Float64Array)
export const M = { f: 0, t: 1, n: 2, play: 3, scrub: 4, explore: 5, beat: 6, mix: 7, lx: 8, ly: 9, lz: 10, rx: 11, rz: 12, at: 13, vol: 14, mute: 15, hidden: 16, haveL: 17, SIZE: 18 };

/* ---------------------------------------------------------------- the lights */
const HOP = 512, N = 2048, LONE = 2048, CLUST = 640, P = LONE + CLUST, D4 = 293.6648;
const DEG = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3]; // D E F# A B, pure ratios. No light ever changes its note.
const FIRSTS = [[0, 1], [3, 1], [2, 1], [0, 2], [4, 1], [1, 1], [3, 0], [2, 2], [0, 0], [1, 2], [4, 0], [3, 2], [0, 3], [4, 2], [2, 0], [1, 3]]; // [degree, octave above D4]

class Lights {
  constructor(sr) {
    this.sr = sr; const f = (k) => new Float32Array(k);
    this.hz = f(P); this.deg = new Uint8Array(P); this.birth = f(P); this.w = f(P); this.pan = f(P); this.kw = f(P); this.bin = f(P); this.lg = f(P);
    this.c = new Float64Array(P); this.s = new Float64Array(P); this.dc = new Float64Array(P); this.ds = new Float64Array(P);
    this.e = f(CLUST * 4); this.ea = f(CLUST); this.br = f(P); this.a = f(P); this.st = f(P); this.dt = f(P); this.swarm = 0; this.dusk = 0; this.thin = 0; this.sp = f(P); this.sd = f(P); this.seed = 1;
    for (let i = 0; i < P; i++) {
      let d, o, cents, b;
      const h1 = hash(i * 7 + 1), h2 = hash(i * 7 + 2), h3 = hash(i * 7 + 3), h4 = hash(i * 7 + 4);
      const pick = (h) => (h < .28 ? 0 : h < .42 ? 1 : h < .62 ? 2 : h < .87 ? 3 : 4);
      if (i < 16) { [d, o] = FIRSTS[i]; cents = 0; b = Math.log2(i + 1); }
      else if (i < LONE) { b = Math.log2(i + 1); d = pick(h1); const top = 3.2 + 1.5 * S(4, 9, b), low = -.2 - 1.0 * S(5, 11, b); o = Math.floor(low + h2 * (top - low + .999)); cents = (h3 - .5) * (i < 64 ? 5 : 13); }
      else { // from here on each voice stands for a whole field of lights around one pitch
        const u = (i - LONE + .5) / CLUST; b = 11 + 37.6 * Math.pow(u, .92);
        const low = line(b, [11, -1, 20, -1.2, 25, -2, 29, -2.4, 33, -3, 49, -3]), x = Math.pow(h2, b < 34 ? 1.7 : 1.25); o = Math.floor(low + x * (5.6 - low)); d = pick(h1); if (o <= -2) d = h1 < .62 ? 0 : 3; if (o <= -3) d = 0; cents = (h3 - .5) * 16;
      }
      const hz = D4 * DEG[d] * Math.pow(2, o + cents / 1200); this.hz[i] = hz; this.deg[i] = d; this.birth[i] = b; this.lg[i] = Math.log2(hz / 587.33);
      this.w[i] = i < 16 ? 1 : .55 + .75 * h4; const wide = clamp((hz - 70) / 260); this.pan[i] = i === 0 ? 0 : (i < 16 ? [0, .5, -.5, .75, -.75, .3, -.3, .9][i & 7] * .8 : (hash(i * 7 + 5) * 2 - 1)) * wide;
      this.kw[i] = Math.sqrt(1 / (1 + Math.pow(60 / hz, 4))) * (hz > 1200 ? Math.min(1.5, 1 + .35 * Math.log2(hz / 1200)) : 1); // close to loudness weighting
      // every voice above the first sixteen is struck again and again, softly, each in its own time: a field of small bells, never a held vowel
      this.sp[i] = 1.1 + 3.4 * hash(i * 7 + 11); this.st[i] = hash(i * 7 + 12); this.dt[i] = (hash(i * 7 + 13) * 2 - 1) * TAU * Math.min(hz * .042, 30) * HOP / sr; this.sd[i] = clamp(1.5 * Math.pow(300 / hz, .75), .12, 1.6);
      const om = TAU * hz / sr, ph = i === 0 ? -Math.PI / 2 : TAU * hash(i * 7 + 6); this.bin[i] = hz * N / sr; this.c[i] = Math.cos(ph); this.s[i] = Math.sin(ph); this.dc[i] = Math.cos(om * HOP); this.ds[i] = Math.sin(om * HOP); this.br[i] = .1 + .25 * hash(i * 7 + 8);
    }
    for (let j = 0; j < CLUST; j++) { const bw = .12 + .5 * hash(j * 3 + 9001) * clamp(this.hz[LONE + j] / 500, .25, 2.4); this.ea[j] = Math.exp(-TAU * bw * HOP / sr); for (let q = 0; q < 4; q++) this.e[j * 4 + q] = this.gauss(); }
    // Hann main lobe, tabulated
    this.LB = 7; this.lt = new Float32Array((2 * this.LB + 2) * 256); for (let i = 0; i < this.lt.length; i++) { const x = i / 256 - this.LB - 1, y = Math.PI * x; this.lt[i] = Math.abs(x) < 1e-6 ? 1 : Math.abs(Math.abs(x) - 1) < 1e-6 ? .5 : Math.sin(y) / (y * (1 - x * x)); }
    this.re = new Float64Array(N); this.im = new Float64Array(N); this.lr = f(N / 2 + 1); this.li = f(N / 2 + 1); this.rr = f(N / 2 + 1); this.ri = f(N / 2 + 1);
    this.cos = new Float64Array(N / 2); this.sin = new Float64Array(N / 2); for (let i = 0; i < N / 2; i++) { this.cos[i] = Math.cos(TAU * i / N); this.sin[i] = Math.sin(TAU * i / N); } this.rev = new Uint16Array(N); for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < 11; b++) if (i & (1 << b)) r |= 1 << (10 - b); this.rev[i] = r; }
    this.ol = f(N); this.or = f(N); this.frame = 0; this.voices = 0; this.dw = new Float32Array([1, 1, 1, 1, 1]);
  }
  rnd() { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) | 0; return (this.seed >>> 0) / 4294967296; }
  gauss() { return (this.rnd() + this.rnd() + this.rnd() + this.rnd() - 2) * 1.732; }
  clear() { this.ol.fill(0); this.or.fill(0); this.pw = 0; }
  /** One hop. n: doublings, target: loudness in dB, far 0..1, dir: pan of the horizon -1..1, solo: 1 = only the first light, m: melody weights */
  hop(outL, outR, n, target, far, dir, solo) {
    const { hz, birth, w, kw, a, lg, c, s, dc, ds, deg, e, ea, st, sp, sd, dt } = this, sw = this.swarm, T = this.frame * HOP / this.sr; const tilt = line(n, [0, .15, 8, .3, 20, .42, 33, .5, 49, .5]), hp = 42 * Math.pow(34, far), lp = 11500 * Math.pow(.21, far) * (1 - .74 * this.dusk), mid = 1 - .6 * this.thin, hold = .03 + .2 * S(30, 33, n), dens = (1 - .6 * S(24, 33, n)) * (1 + 1.6 * this.dusk * (1 - S(26, 31, n))); let pw = 0; this.frame++;
    for (let i = 0; i < P; i++) {
      const d = n - birth[i]; let cr = c[i] * dc[i] - s[i] * ds[i], sr = c[i] * ds[i] + s[i] * dc[i]; if (sw > 0 && i >= 16 && hz[i] > 100) { const x = dt[i] * sw, y = Math.cos(x), z = Math.sin(x), q = cr * y - sr * z; sr = cr * z + sr * y; cr = q; } c[i] = cr; s[i] = sr; if (d <= -.004) { a[i] = 0; if (i < LONE) continue; continue; }
      let g = i < 16 ? clamp((d + .004) / .008) : i < LONE ? clamp(d / .02 + .2) : S(0, 1.6, d); if (i === 0) g = 1;
      const h = hz[i], r1 = hp / h, r2 = h / lp; g *= w[i] * Math.pow(2, -tilt * lg[i]) / ((1 + r1 * r1) * (1 + r2 * r2)); if (i && solo > 0) g *= 1 - solo;
      if (i > 15 || deg[i] === 2) g *= this.dw[deg[i]];
      if (i >= 16) { if (h > 330 && h < 2600) { const v = Math.log2(h / 1050); g *= (1 - .66 * Math.exp(-v * v * 1.1)) * mid; } else if (h > 6000) g *= 1 + .8 * (1 - far); if (h > 2200 && h < 6000) g *= .62; if (h > 140) { const q = sp[i] * dens, u = T / q + st[i], ce = Math.floor(u); let tau = (u - ce - .75 * hash(ce * 131 + i)) * q; if (tau < 0) tau += q; g *= hold + 1.9 * Math.exp(-tau / sd[i]) * clamp(tau / .02); } }
      const k = g * kw[i]; pw += k * k; a[i] = g;
    }
    this.pw = this.pw > 0 && Math.abs(n - this.ln) < .2 ? this.pw + (pw - this.pw) * .06 : pw; this.ln = n; const gain = this.pw > 0 ? db(target + 3.6) / Math.sqrt(this.pw) : 0, lr = this.lr, li = this.li, rr = this.rr, ri = this.ri; lr.fill(0); li.fill(0); rr.fill(0); ri.fill(0); let live = 0;
    for (let j = 0, i = LONE; j < CLUST; j++, i++) { const k = ea[j], z = Math.sqrt(1 - k * k), o = j * 4; for (let x = 0; x < 4; x++) e[o + x] = e[o + x] * k + this.gauss() * z; }
    if (gain > 0) for (let i = 0; i < P; i++) {
      let g = a[i] * gain; if (g < 2e-7) continue; live++; const p = clamp(dir * far + this.pan[i] * (1 - .8 * far), -1, 1); let gl = Math.sqrt(.5 * (1 - p)), gr = Math.sqrt(.5 * (1 + p)), ar, ai, br, bi;
      if (i >= LONE) { const o = (i - LONE) * 4, m = .7071, x = hz[i] < 110 ? 0 : 1, e2 = x ? e[o + 2] : e[o], e3 = x ? e[o + 3] : e[o + 1]; ar = (c[i] * e[o] - s[i] * e[o + 1]) * m * gl * g; ai = (c[i] * e[o + 1] + s[i] * e[o]) * m * gl * g; br = (c[i] * e2 - s[i] * e3) * m * gr * g; bi = (c[i] * e3 + s[i] * e2) * m * gr * g; }
      else { if (i > 0) g *= 1 + .18 * Math.sin(TAU * this.br[i] * T + i); ar = c[i] * g * gl; ai = s[i] * g * gl; br = c[i] * g * gr; bi = s[i] * g * gr; }
      this.stamp(this.bin[i], ar, ai, br, bi);
    }
    this.voices = live; this.ifft(); const re = this.re, im = this.im, ol = this.ol, or = this.or, sc = .5;
    for (let i = 0; i < N; i++) { ol[i] += re[i] * sc; or[i] += im[i] * sc; }
    for (let i = 0; i < HOP; i++) { outL[i] = ol[i]; outR[i] = or[i]; } ol.copyWithin(0, HOP); or.copyWithin(0, HOP); ol.fill(0, N - HOP); or.fill(0, N - HOP);
    if ((this.frame & 1023) === 0) for (let i = 0; i < P; i++) { const m = 1 / Math.hypot(c[i], s[i]); c[i] *= m; s[i] *= m; }
  }
  stamp(b, ar, ai, br, bi) {
    const k0 = Math.ceil(b - this.LB), k1 = Math.floor(b + this.LB), lt = this.lt, lr = this.lr, li = this.li, rr = this.rr, ri = this.ri; let x = (k0 - b + this.LB + 1) * 256;
    for (let k = k0; k <= k1; k++, x += 256) { const xi = x | 0; let h = lt[xi] + (lt[xi + 1] - lt[xi]) * (x - xi); if (k & 1) h = -h; if (k > 0) { if (k > N / 2) continue; lr[k] += ar * h; li[k] += ai * h; rr[k] += br * h; ri[k] += bi * h; } else if (k < 0) { lr[-k] += ar * h; li[-k] -= ai * h; rr[-k] += br * h; ri[-k] -= bi * h; } else { lr[0] += 2 * ar * h; rr[0] += 2 * br * h; } }
  }
  ifft() { // both channels in one complex transform; amplitude: a unit partial comes back as a unit sine times the window
    const { re, im, rev, cos, sin, lr, li, rr, ri } = this; const put = (k, x, y) => { const j = rev[k]; re[j] = x; im[j] = y; };
    for (let k = 0; k <= N / 2; k++) { put(k, (lr[k] - ri[k]) * .25, (li[k] + rr[k]) * .25); if (k > 0 && k < N / 2) put(N - k, (lr[k] + ri[k]) * .25, (rr[k] - li[k]) * .25); }
    for (let len = 2; len <= N; len <<= 1) { const h = len >> 1, st = N / len; for (let i = 0; i < N; i += len) for (let j = 0, q = 0; j < h; j++, q += st) { const u = i + j, v = u + h, wr = cos[q], wi = sin[q], xr = re[v] * wr - im[v] * wi, xi = re[v] * wi + im[v] * wr; re[v] = re[u] - xr; im[v] = im[u] - xi; re[u] += xr; im[u] += xi; } }
  }
}

/* ---------------------------------------------------------------- lights being lit */
class Sparks { // each light that comes on near us is one tiny glass tick; when there are too many to tell apart it is rain
  constructor(sr) { const f = () => new Float64Array(160); this.sr = sr; this.c = f(); this.s = f(); this.dc = f(); this.ds = f(); this.l = f(); this.r = f(); this.w = f(); this.life = new Int32Array(160); this.k = 0; this.seed = 5; this.n = -1; this.debt = 0; }
  clear() { this.life.fill(0); this.n = -1; this.debt = 0; }
  rnd() { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) | 0; return (this.seed >>> 0) / 4294967296; }
  strike(hz, g, pan, dec, wet) { const i = this.k = (this.k + 1) % 160; if (this.life[i] > 0) return; const om = TAU * hz / this.sr, d = Math.exp(-1 / (dec * this.sr)); this.c[i] = 1; this.s[i] = 0; this.dc[i] = Math.cos(om) * d; this.ds[i] = Math.sin(om) * d; this.l[i] = g * Math.sqrt(.5 * (1 - pan)); this.r[i] = g * Math.sqrt(.5 * (1 + pan)); this.w[i] = wet; this.life[i] = Math.round(dec * 7 * this.sr); }
  /** n: doublings now; far 0..1; rate: ticks a second of the rain */
  run(L, R, sL, sR, len, n, lights, level, far, dir, rate, rainLevel) {
    const at = Math.pow(2, n), was = this.n < 0 ? at : this.n; this.n = at; if (at > was && at - was < 40 && at < 1200) for (let i = Math.max(1, Math.ceil(was)); i < at; i++) { const j = i; this.strike(lights.hz[j], level * (i < 16 ? 1 : .8), dir * far + lights.pan[j] * (1 - far), clamp(.5 * Math.pow(600 / lights.hz[j], .6), .1, .6), .5); if (i < 64) this.strike(lights.hz[j] * 2.756, level * .22, lights.pan[j] * (1 - far), .05, .3); }
    if (rate > 0) { this.debt += rate * len / this.sr; while (this.debt > 0) { this.debt -= -Math.log(1 - this.rnd() * .9999); const d = DEG[Math.floor(this.rnd() * 5)], hz = D4 * (d === 1.25 && lights.dw[2] < .5 ? 1.5 : d) * (this.rnd() < .3 ? 8 : 16) * (1 + (this.rnd() - .5) * .05), near = Math.pow(this.rnd(), 3); this.strike(hz, rainLevel * (.25 + 1.6 * near) * Math.pow(3000 / hz, .3) * (1 - .6 * far), clamp(dir * far + (this.rnd() * 2 - 1) * (1 - .8 * far), -1, 1), (.012 + .05 * this.rnd()), .2 + .5 * far); } } else this.debt = 0;
    for (let k = 0; k < 160; k++) { if (this.life[k] <= 0) continue; this.life[k] -= len; let c = this.c[k], s = this.s[k]; const dc = this.dc[k], ds = this.ds[k], l = this.l[k], r = this.r[k], w = this.w[k]; for (let i = 0; i < len; i++) { const x = s * l, y = s * r; L[i] += x; R[i] += y; sL[i] += x * w; sR[i] += y * w; const q = c * dc - s * ds; s = c * ds + s * dc; c = q; } this.c[k] = c; this.s[k] = s; }
  }
}

/* ---------------------------------------------------------------- the air of the bay */
class Air { // an eight line feedback network, long and dark
  constructor(sr) { this.len = [1423, 1777, 2137, 2557, 2999, 3407, 3907, 4397].map((x) => Math.round(x * sr / 48000)); this.b = this.len.map((n) => new Float32Array(n)); this.p = new Int32Array(8); this.lp = new Float32Array(8); this.g = this.len.map((n) => Math.pow(10, -3 * n / (sr * 4.6))); this.x = new Float32Array(8); this.hot = 0; }
  clear() { if (this.hot) { for (const b of this.b) b.fill(0); this.lp.fill(0); this.hot = 0; } }
  run(L, R, sL, sR, n) { this.hot = 1; const { b, p, lp, g, x, len } = this; for (let i = 0; i < n; i++) { let sum = 0; for (let k = 0; k < 8; k++) { const y = b[k][p[k]]; lp[k] += (y - lp[k]) * .42; x[k] = lp[k] * g[k]; sum += x[k]; } sum *= .25; L[i] += (x[0] - x[2] + x[4] - x[6]) * .5; R[i] += (x[1] - x[3] + x[5] - x[7]) * .5; for (let k = 0; k < 8; k++) { b[k][p[k]] = x[k] - sum + (k & 1 ? sR[i] : sL[i]) * .35 + 1e-20; if (++p[k] === len[k]) p[k] = 0; } } }
}

/* ---------------------------------------------------------------- what plays when */
// The theme, one phrase to a beat: a child could find it on a piano.
const TH = { a: [[0, 69], [2, 66], [3, 64], [4, 62]], b: [[0, 64], [2, 66], [3, 69], [4, 71]], c: [[0, 74], [2, 71], [3, 69], [4, 66]], d: [[0, 64], [2, 66], [3, 64], [4, 62]] };
const notes = []; const phrase = (at, k, o = {}) => { for (let i = 0; i < 4; i++) { if (o.skip && o.skip.includes(i)) continue; const [dt, m] = TH[k][i], h = hash((at * 13 + i) | 0), hum = o.exact ? 0 : (h - .3) * .09; notes.push({ t: at + dt + hum, m: m + (o.up || 0), g: (o.g ?? -14) + (o.exact ? 0 : (h - .5) * 4 - (i === 3 ? 1.5 : 0)), side: o.side || 0, pan: o.pan ?? -.12 }); } if (o.low) for (const [dt, m] of o.low) notes.push({ t: at + dt + (o.exact ? 0 : .03), m, g: (o.g ?? -14) - 5, side: o.side || 0, pan: (o.pan ?? -.12) - .1 }); };
phrase(72, 'a', { g: -17 }); // the first time we see the hill
phrase(112, 'a', { g: -20 }); phrase(120, 'b', { g: -21, skip: [2] }); phrase(176, 'c', { g: -22, skip: [1, 2] }); // almost nothing
phrase(208, 'd', { g: -21, skip: [1, 2] });
phrase(280, 'a', { g: -10, low: [[0, 50], [4, 57]] }); phrase(296, 'b', { g: -10, low: [[0, 52], [4, 47]] }); phrase(312, 'c', { g: -11, low: [[0, 47], [4, 50]] });
// two bays, one tune. True: somebody is playing. Off: something is.
for (const [at, k, low] of [[432, 'a', [[0, 50], [4, 57]]], [440, 'b', [[0, 52], [4, 47]]], [448, 'c', [[0, 47], [4, 50]]], [456, 'd', [[0, 45], [4, 50]]], [472, 'a', [[0, 50], [4, 57]]], [480, 'b', [[0, 52], [4, 47]]]]) { phrase(at, k, { g: -15, side: 1, low, skip: at === 456 ? [2] : at === 480 ? [3] : null }); phrase(at, k, { g: -15.5, side: 2, low, exact: 1, pan: 0 }); }
phrase(512, 'a', { g: -17, skip: [3] }); // the hill: its last note is left to the light
export const NOTES = notes;
// Single sounds of the bay. place: where it is; send: how much of the bay answers.
export const SHOTS = [
  { t: 66, c: 'buoy', g: -25, at: 'far', send: .7 }, { t: 86, c: 'bird_a', g: -25, at: 'sky', send: .8 }, { t: 101.6, c: 'ferry_horn', g: -21, at: 'ferry', send: .3 }, { t: 89, c: 'dog_bark', g: -20, at: 'near', send: .08 }, { t: 144.2, c: 'hammer', g: -23, at: 'near', send: .15 }, { t: 118, c: 'anchor', g: -26, at: 'boat', send: .5 }, { t: 136, c: 'school_bell', g: -25, at: 'school', send: .6 }, { t: 126, c: 'chalk', g: -30, at: 'board', send: .6, end: 134.5 },
  { t: 110.6, c: 'knife', g: -20, at: 'near' }, { t: 190, c: 'bird_b', g: -28, at: 'sky', send: .9 }, 
  { t: 203, c: 'school_bell', g: -29, at: 'school', send: .8 }, { t: 224.1, c: 'chalk', g: -30, at: 'board', send: 1.4, end: 228.8 }, { t: 235, c: 'bird_b', g: -30, at: 'harbor', send: .3 }, 
  { t: 264, c: 'gust', g: -8, at: 'near', send: .15 }, { t: 258, c: 'chain_free', g: -25, at: 'boat', send: 1.6 }, { t: 291, c: 'wings', g: -27, at: 'sky', send: .6 }, { t: 284, c: 'bird_a', g: -27, at: 'sky', send: .8 },
  { t: 432, c: 'bird_a', g: -24, at: 'sky', side: 1, send: .6 }, { t: 433.6, c: 'dog_bark', g: -20, at: 'near', side: 1, send: .08 }, { t: 438.5, c: 'hammer', g: -22, at: 'near', side: 1, send: .2 }, { t: 454, c: 'school_bell', g: -26, at: 'school', side: 1, send: .6 }, { t: 464, c: 'bird_b', g: -26, at: 'sky', side: 1, send: .8 }, { t: 487, c: 'dog_bark', g: -22, at: 'near', side: 1, send: .08 },
  
];
// place: x, y, z, reach in metres, gain on the hill, gain beside it
const PLACE = { near: [6, 215, -8, 60, 1, 1], hill: [0, 215, 0, 400, 1, 1], sky: [500, 260, -900, 1200, 1, 1.3], harbor: [-80, 5, -2200, 260, .2, 1.1], ferry: [-420, 8, -2290, 160, .8, 2], boat: [350, 3, -3300, 250, 1, 2.2], school: [-1060, 20, -1660, 200, 1, 2], board: [-690, 20, -1640, 60, .12, 2], mill: [2380, 20, -1600, 420, .8, 2], river: [1500, 4, -1990, 350, .35, 1.2], town: [100, 20, -1500, 700, 1, 1.2], farm: [-2700, 40, -1150, 700, 1, 1.6], far: [600, 0, -6000, 6000, 1, 1], sea: [0, 0, -5000, 5000, 1, 1] };
// Beds: [name, place]. Levels are in level() below.
const BEDS = [['wind_grass', 'hill'], ['wind_warm', 'hill'], ['water_quay', 'harbor'], ['water_bay', 'sea'], ['water_lift', 'sea'], ['river_clear', 'river'], ['crickets', 'hill'], ['birds_many', 'hill'], ['town_hum', 'town'], ['mill', 'mill'], ['boat_engine', 'ferry'], ['kite', 'near'], ['sprinkler', 'town'], ['tractor', 'farm'], ['build', null], ['world', null]];
const OFF = -120, TRIM = .84, PULSE = -7.6; // the loudest moment of the film peaks near .7, under the ceiling

export class Engine {
  constructor(sr) {
    this.sr = sr; this.lights = new Lights(sr); this.air = new Air(sr); this.sparks = new Sparks(sr); this.clips = {}; this.F = 0; this.t = 0; this.nn = 0; this.A = 0; this.gate = 0; this.ev = 1; this.vol = 1; this.volT = 1; this.on = false; this.scrub = false; this.explore = false; this.beat = 8; this.mix = 0; this.mixT = 0; this.pend = -1; this.pendT = NaN; this.msgAge = 1e9; this.build = 'B'; this.err = new Float64Array(31); this.ei = 0; this.ec = 0; this.jumps = 0; this.nT = 0; this.solo = {}; this.only = null;
    this.L = { x: 0, y: 215, z: 0, rx: 1, rz: 0 }; this.LT = { x: 0, y: 215, z: 0, rx: 1, rz: 0 }; this.hopL = new Float32Array(HOP); this.hopR = new Float32Array(HOP); this.hp = HOP; this.sL = new Float32Array(128); this.sR = new Float32Array(128); this.bL = new Float32Array(128); this.bR = new Float32Array(128);
    this.bed = BEDS.map(([c, at], i) => ({ c, at, g: 0, gl: 0, gr: 0, tl: 0, tr: 0, pos: 0, rate: 1, i })); this.uni = []; for (let i = 0; i < 12; i++) this.uni.push({ c: null, start: 0, g: 0, pan: 0, rate: 1, on: false, send: 0 });
    this.pulse(); this.nz = new Float64Array(8); this.seed = 77; this.airG = 0; this.airT = 0; this.peak = 0; this.lineP = 0; this.act = new Int32Array(64); this.actN = 0; this.nAct = new Int32Array(64); this.nActN = 0; this.scan = 0; this.chordT = -60; this.last = 0; this.missed = false;
  }
  /** pcm: {l: Int16Array, r?: Int16Array}, meta: {loop?: [startSec, lenSec], g?: dB} */
  add(name, l, r, meta = {}) { const c = { l, r: r || l, n: l.length, g: db(meta.g || 0) / 32768, ls: 0, ll: 0, stereo: !!r }; if (meta.loop) { c.ls = Math.round(meta.loop[0] * this.sr); c.ll = Math.round(meta.loop[1] * this.sr); } this.clips[name] = c; for (const b of this.bed) if (b.c === name && c.ll) b.pos = Math.floor(hash(b.i + 40) * c.ll); }
  /** The beat. A low A (55 Hz), its octave so that a laptop can carry it, a trace above. It starts on the sample, with no click, and it never changes: not the tempo, not the level, not the note. */
  pulse() {
    const sr = this.sr, n = this.pn = Math.round(3.4 * sr), a = this.p0 = new Float32Array(n), f = D4 * 3 / 16; // 55.06 Hz, the pure fifth of D
    for (let i = 0; i < n; i++) { const t = i / sr, at = 1 - Math.exp(-t / .03), end = 1 - S(2.6, 3.4, t); let x = 0; for (const [h, g, d] of [[1, 1, .62], [2, .5, .5], [3, .13, .36], [4, .085, .3], [6, .03, .2]]) x += Math.sin(TAU * f * h * t) * g * Math.exp(-t / d); a[i] = x * at * at * end; }
  }
  set(m) {
    this.msgAge = 0; this.volT = m[M.mute] ? 0 : clamp(m[M.vol], 0, 1.5); const ex = !!m[M.explore], sc = !!m[M.scrub], play = !!m[M.play] && !m[M.hidden]; this.nT = m[M.n]; this.mixT = clamp(m[M.mix]); if (m[M.haveL]) { const L = this.LT; L.x = m[M.lx]; L.y = m[M.ly]; L.z = m[M.lz]; L.rx = m[M.rx]; L.rz = m[M.rz]; }
    const want = !m[M.hidden] && (play || sc || ex); this.beat = clamp(m[M.beat] || 8, 1, 600); this.run = play; const f = Math.max(0, m[M.f]), lead = f < .25 ? -f : m[M.at];
    if (ex !== this.explore) { this.pend = f; this.pendX = ex; this.pendT = m[M.t]; }
    if (ex) { const e = m[M.t] - this.t; if (Math.abs(e) > (play ? .35 : .02)) { this.pendT = m[M.t]; if (sc || !this.on) this.t = m[M.t]; } }
    else if (sc) { this.F = Math.round(f * this.sr); this.t = m[M.t]; this.ec = 0; }
    else {
      this.t = m[M.t]; const e = f + lead - this.F / this.sr;
      if (!this.on || this.gate === 0) { this.pend = f + lead; this.ec = 0; }
      else if (this.pend < 0) {
        if (this.scrub || e < -.35 || e > .4) { this.pend = f + lead; this.ec = 0; this.jumps++; } // a jump: fade, move, return
        else { this.err[this.ei++ % 31] = e; if (++this.ec >= 31) { let s = 0; for (let i = 0; i < 31; i++) s += this.err[i]; s /= 31; if (Math.abs(s) > (f < 5.5 ? .35 : f < 7.5 ? .03 : .085)) { this.pend = f + lead; this.ec = 0; this.jumps++; } } } // slow drift between the picture and the sound card: one inaudible 40 ms hand-over, never a change of tempo
      } else this.pend = f + lead;
    }
    this.scrub = sc; this.on = want;
  }
  event(name, o = {}) { const c = this.clips[name]; if (!c) return false; let u = this.uni.find((x) => !x.on) || this.uni[0]; u.c = c; u.start = this.A + Math.round((o.delay || 0) * this.sr); u.g = db(o.gain ?? -10) * c.g; u.pan = clamp(o.pan || 0, -1, 1); u.rate = clamp(o.rate || 1, .05, 4); u.send = o.send ?? .15; u.on = true; return true; }
  /** gain and pan of a place, as heard by the listener */
  hear(at, o) { const p = PLACE[at] || PLACE.hill, L = this.L, dx = p[0] - L.x, dy = p[1] - L.y, dz = p[2] - L.z, h = Math.hypot(dx, dz), d = Math.hypot(h, dy); o.g = p[4] + (p[5] - p[4]) / (1 + Math.pow(d / p[3], 2)); if (at === 'near' || at === 'hill') o.g = clamp(1.3 / (1 + Math.pow(d / 900, 1.4)), .05, 1); const w = h > 1 ? (dx * L.rx + dz * L.rz) / h : 0; o.p = clamp(w * .75 * S(0, p[3] * .15, h), -.85, .85); return o; }
  /** Control rate: every level as a function of where we are. */
  levels(f, t, n) {
    const ex = this.explore, L = this.L, mix = this.mix, B = this.bed, high = 1 - S(500, 5200, Math.max(0, L.y - 215)), film = (y, x) => (ex ? x : y);
    const off = mix * S(262, 300, t), tru = 1 - off, after = S(258, 275, t), hush = 1 - S(258.6, 260.2, t) * (1 - S(278, 288, t)), sway = 2.2 * Math.sin(f * .57 + 1) + 1.8 * Math.sin(f * .371) + 1.5 * Math.sin(f * .217 + 2), sing = 1.6 * Math.sin(f * .43) + 1.4 * Math.sin(f * .281 + 1); // everything alive falls silent four seconds before it comes; the wind and the insects are never level
    const out = film(S(56, 74, f) * (1 - S(312.5, 320.5, f)) + S(426.5, 430.5, f) * (1 - S(594, 598.5, f)) * (1 - win(545.2, 546.6, 554, 557, f)), 1), g2 = film(win(426, 430, 496, 502, f), S(300, 340, t)), hill = film(win(498, 505, 545, 549, f), 0), rush = film(win(545, 548, 560, 571, f), 0), quiet = 1 - .55 * hill - .5 * rush, ch5 = film(win(262, 268, 318, 330, f), 0); // ch 8, ch 9, ch 10
        const lv = { wind_grass: -14 + 1.5 * sway - 9 * win(259.5, 262.5, 263.8, 264.2, t) + 12 * win(264.1, 265.8, 268, 276, film(f, 0)) - 2 * after * tru, wind_warm: Math.max(line(film(f, t), [258, -60, 261, -30, 263.2, -26, 264.1, -11, 265.4, -4, 267.5, -4, 271, -7, 276, -11, 284, -16, 296, -20, 320, -26]) + (ex ? -6 : 0), film(-26 * g2 - 60 * (1 - g2), -40)), water_quay: -14 - 3 * after + .5 * sing, water_bay: -19 + 2 * S(200, 240, t), water_lift: film(f, 0) > 540 ? line(f, [544, -60, 549, -17, 558, -18, 568, -30, 576, -60]) : line(film(f, t), [214, -60, 226, -36, 240, -27, 252, -20, 262, -15, 264, -14, 270, -24, 280, -60]), river_clear: line(t, [225, -60, 245, -26, 262, -21]), crickets: -26 + sing - film(4 * win(206.9, 207.1, 231.8, 232.2, f), 0), birds_many: line(t, [262, -60, 280, -33, 300, -29]) + 3 * g2 + sing, town_hum: line(t, [0, -18, 200, -18, 228, -23, 256, -40, 262, -70]), mill: line(t, [0, -21, 236, -21, 246, -27, 250, -70]), boat_engine: line(t, [0, -22, 200, -22, 236, -30, 240, -70]), kite: film(Math.max(win(80, 84, 196, 206, f) * (.35 * win(0, .3, .7, 1, (f / 17) % 1) + win(93.6, 94.4, 100.2, 101.2, f)), win(262.5, 264.6, 272, 290, f) * 1.8, g2) * 1, .7), sprinkler: OFF, tractor: line(t, [0, -25, 170, -25, 200, -29, 240, -70]) };
    for (const b of B) {
      let x = lv[b.c], k; if (b.c === 'kite') x = 20 * Math.log10(Math.max(1e-6, x)) - 21; if (b.c === 'build') { this.setBed(b, this.build === 'B' && !ex && f >= 230 && f < 292 ? -2.5 - (f < 262 ? 7.5 * Math.exp(-(f % 8) / .7) * S(231, 249, f) : 0) : OFF, 1, f - 232); continue; } if (b.c === 'world') { this.setBed(b, !ex && f >= 318 && f < 392 ? -5 : OFF, 1, f - 320); continue; }
      k = out * quiet * high;
      if (b.c === 'wind_grass') k *= 1 - .25 * off; if (b.c === 'crickets') k *= hush * tru * (1 - .5 * rush); if (b.c === 'birds_many') k *= hush * tru * (1 - .6 * hill); if (b.c === 'water_quay') k *= 1 - .4 * off;
      if (b.c === 'boat_engine' && (g2 > 0)) x = Math.max(x, -25 * 1) - 60 * (1 - g2 * tru); if (b.c === 'sprinkler') x = off > .01 && g2 > 0 ? -17 + 20 * Math.log10(off * g2) : OFF; if (b.c === 'wind_warm' || b.c === 'water_lift') k = high; if (b.c === 'kite') k *= film(1, high);
      if (hill && (b.c === 'river_clear' || b.c === 'kite')) k *= 1 - .8 * hill; this.setBed(b, x + (b.c === 'wind_warm' || b.c === 'water_lift' ? 0 : film(-3.5 + 3.5 * win(72, 90, 196, 212, f) + 3.5 * S(414, 424, f), -1)) + 20 * Math.log10(Math.max(1e-6, k)), 0); if (b.c === 'mill' || b.c === 'boat_engine') b.rate = b.c === 'mill' ? 1 - .35 * S(240, 250, t) : 1; if (b.c === 'crickets') b.rate = .82;
    }
    // the lights
    const near0 = ex ? 0 : 1 - S(56, 80, f), front = Math.max(0, (ex ? Math.hypot(L.x, L.z - FIRST_Z) : 52290) - radius(n)); this.front = front; let far = Math.log2(1 + front / NEAR) / FAR; if (!ex) far *= 1 - near0; far = clamp(far); this.far = far;
    let T = -47.6 + .97 * Math.min(n, 33) - 15 * far + near0 * 5 * (1 - clamp(n / 10)); if (ex) T = Math.min(T - 3, -28 + .4 * Math.max(0, n - 33)); else if (f >= 264 && f < 392) T = line(f, [264, -23, 266, -21, 270, -19, 276, -20.5, 288, -23, 320, -27, 350, -25, 391, -15.4]); else if (f >= 400 && f < 416) T = -90; else if (f >= 416 && f < 500) T = -36; else if (f >= 500 && f < 545.01) T = -43; else if (f >= 545) T = Math.min(T, line(f, [545, -43, 551, -27, 560, -29, 571, -45, 582, -48, 592, -60, 596, -80]));
    if (!ex)  T -= ex ? 0 : 13 * win(70, 88, 192, 216, f) + 5 * win(196, 212, 236, 256, f); this.chordT = T; this.soloT = ex ? 0 : f < 392 ? 0 : f < 400 ? 1 : f < 497 ? 0 : f < 545 ? S(497, 503, f) : f < 549 ? 1 - S(545, 547, f) : S(563, 571, f);
    // lights being lit, near enough to hear
    const past = f >= 264 && !ex; this.rainR = film(f > 224 && f < 264 ? 64 * Math.pow(2, n - 33) : past && f < 330 ? line(f, [264, 64, 267, 30, 276, 8, 300, 3, 330, 4]) : past && f < 392 ? 4 * Math.pow(2, (f - 330) / 14) : 0, n > 16 && front < 20000 ? Math.min(64, 64 * Math.pow(2, n - 33)) * (n < 33.5 ? 1 : .2) : 0); // the ticks double with the lights, beat by beat
    this.rainG = db(-42 + 5 * S(16000, 0, front) - (past ? 2 : 0)); this.sparkG = db(-37 - 9 * S(3, 10, n) - 14 * far) * (ex || f < 392 ? 1 : 0);
    this.lights.dusk = film(Math.max(win(80, 90, 263.4, 264, f), .6 * win(322, 340, 391, 393, f)), 0); this.lights.thin = film(Math.max(win(544, 545, 575, 580, f), .8 * win(263.9, 264, 300, 330, f)), 0);
    this.lights.swarm = film(f < 264 ? S(204, 236, f) : f < 320 ? 1 - S(264, 264.25, f) : f < 392 ? .75 * S(360, 391, f) : 0, S(20000, 500, front) * (n < 33.02 ? 1 : 0) * .7);
    const dw = this.lights.dw, w = (i, v) => { dw[i] += (v - dw[i]) * (this.snap ? 1 : .04); }, X = this.build === 'B' && !ex, mE = X ? win(255.6, 256.6, 263.4, 264, f) : 0, dark = X ? win(196, 204, 263.8, 265.5, f) : 0; w(0, 1); w(1, 1 + 1.2 * mE); w(2, 1 - .97 * dark); w(3, 1); w(4, 1 - .75 * dark); // the major third is there all the time; until the light arrives you can hardly hear it
    const dn = 1 - S(0, 14000, front); this.airT = film(S(26000, 0, front) * .55 * (f < 264 && f > 220 ? 1 : 1 - S(264.5, 274, f)) * (f > 220 && f < 300 ? 1 : .0) + .3 * win(340, 391, 392, 393, f), S(9000, 0, front) * (1 - S(33.2, 35, n)) * .5) * (.45 + .55 * dn); if (!ex && f > 545 && f < 575) this.airT = .22 * win(546, 551, 562, 572, f);
    const hx = -L.x, hz = FIRST_Z - L.z; this.dirPan = near0 > .5 ? 0 : clamp((hx * L.rx + hz * L.rz) / (Math.hypot(hx, hz) || 1) * .8, -1, 1);
    this.pg = !ex && f >= 566 && f < 591 ? OFF : f >= 400 && f < 416 && !ex ? PULSE - 6 : PULSE;
  }
  setBed(b, x, sync, at) { const h = this.hear(b.at || 'hill', this._h || (this._h = { g: 1, p: 0 })), c = this.clips[b.c]; const solo = this.only && !this.only.beds ? 0 : 1; if (!c) { b.tl = b.tr = 0; return; } let g = x <= -70 ? 0 : db(x) * solo; if (b.at && b.at !== 'sea' && b.at !== 'hill') { g *= h.g; b.tl = g * Math.sqrt(1 - h.p); b.tr = g * Math.sqrt(1 + h.p); } else b.tl = b.tr = g; b.sync = sync ? 1 : 0; b.at0 = at || 0; }
  /** n must be 128 */
  process(outL, outR, n = 128) {
    outL.fill(0); outR.fill(0); const sr = this.sr; this.msgAge += n; const alive = this.msgAge < .7 * sr; let want = this.on && alive && this.pend < 0; // if the page stops telling us the time (hidden tab, crash) we stop too
    if (this.gate === 0) { // completely quiet: the only moment anything may move
      if (this.pend >= 0 && this.on && alive) { this.F = Math.round(this.pend * sr); this.pend = -1; if (this.pendX !== undefined) { this.explore = this.pendX; this.pendX = undefined; } if (this.pendT === this.pendT) { this.t = this.pendT; this.pendT = NaN; } this.nn = this.nT; this.mix = this.mixT; Object.assign(this.L, this.LT); this.lights.clear(); this.sparks.clear(); this.air.clear(); this.hp = HOP; this.ev = this.scrub ? 0 : 1; this.nz.fill(0); this.snap = true; this.scan = 0; want = true; for (const u of this.uni) u.on = false; }
      else if (!want) return;
    }
    const f = this.F / sr, ex = this.explore, miss = !ex && f >= MISS0 - n / sr && f < MISS1; if (!ex && f >= END) { this.F += this.scrub ? 0 : n; return; }
    if (!ex && f >= MISS0 && f < MISS1) { if (!this.missed) { this.missed = true; this.lights.clear(); this.sparks.clear(); this.air.clear(); this.nz.fill(0); this.hp = HOP; for (const u of this.uni) u.on = false; } } else this.missed = false;
    if (this.missed) { this.nn = this.nT; this.gate = want ? 1 : 0; if (!this.scrub) this.F += n; this.scan = 0; this.snap = true; return; } // the missing beat: nothing is computed, nothing is written; the output is zero
    if (!want && this.gate === 0) return;
    // controls
    const k = this.snap ? 1 : .05; this.nn += (this.nT - this.nn) * (this.snap ? 1 : .08); this.mix += (this.mixT - this.mix) * (this.snap ? 1 : .004); const L = this.L, T = this.LT; for (const q in L) L[q] += (T[q] - L[q]) * (this.snap ? 1 : .012);
    if (ex) { if (this.run && this.pendT !== this.pendT) this.t += (8 / this.beat) * n / sr; }
    if (this.scan-- <= 0) { this.scan = 3; const wt = ex ? this.t : this.t; this.levels(f, wt, this.nn); this.pick(f); }
    const b0 = this.ev, evT = this.scrub || this.pendT === this.pendT ? 0 : 1; this.ev += clamp(evT - this.ev, -n / (.012 * sr), n / (.012 * sr)); if (ex && this.ev === 0 && this.pendT === this.pendT) { this.t = this.pendT; this.pendT = NaN; }
    const only = this.only, sL = this.sL, sR = this.sR; sL.fill(0); sR.fill(0);
    // lights
    if (!only || only.lights) { if (this.hp >= HOP) { this.hp = 0; const thin = ex ? 0 : (this.soloT || 0), late = this.far * .15; this.lights.hop(this.hopL, this.hopR, Math.max(0, this.nn - (this.nn > 8 ? late : 0)), this.chordT - (ex ? 0 : 3 * Math.exp(-(f % 8) / .6) * (this.nn > 20 ? 1 : 0)), this.far, this.dirPan, thin); } for (let i = 0; i < n; i++) { const a = this.hopL[this.hp + i], b = this.hopR[this.hp + i]; outL[i] += a; outR[i] += b; const w = .22 + .2 * this.far; sL[i] += a * w; sR[i] += b * w; } this.hp += n; if (!ex && this.scrub) this.sparks.n = -1; this.sparks.run(outL, outR, sL, sR, n, this.nn, this.lights, this.sparkG, this.far, this.dirPan, this.rainR * this.ev, this.rainG); } else this.hp = HOP;
    // the moving air: under 90 Hz, felt
    if (!only || only.air) { const z = this.nz, g0 = this.airG; this.airG += (this.airT - this.airG) * (this.snap ? 1 : .01); if (this.airG > 1e-4 || g0 > 1e-4) { for (let i = 0; i < n; i++) { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) | 0; const a = this.seed / 2147483648; this.seed = (Math.imul(this.seed, 1664525) + 1013904223) | 0; const b = this.seed / 2147483648; z[0] += (a - z[0]) * .0065; z[1] += (z[0] - z[1]) * .0085; z[2] += (z[1] - z[2]) * .0022; z[3] += (b - z[3]) * .0065; z[4] += (z[3] - z[4]) * .0085; z[5] += (z[4] - z[5]) * .0022; z[6] += (a * .0004 - z[6] * .00002); const g = (g0 + (this.airG - g0) * i / n) * 3.1; const m = (z[1] - z[2]), s = (z[4] - z[5]); outL[i] += (m + s * .5) * g; outR[i] += (m - s * .5) * g; } } }
    // beds
    if (!only || only.beds) for (const b of this.bed) {
      const c = this.clips[b.c], g0 = b.gl, g1 = b.gr; if (!c) continue; b.gl += (b.tl - b.gl) * k; b.gr += (b.tr - b.gr) * k; if (b.gl < 1e-5 && g0 < 1e-5 && b.gr < 1e-5) { b.gl = b.gr = 0; if (!b.sync && c.ll) b.pos = (b.pos + n * b.rate) % c.ll; continue; }
      const sg = c.g, dl = (b.gl - g0) / n, dr = (b.gr - g1) / n; if (b.sync) { if (this.scrub) continue; const p = this.F - Math.round((b.c === 'build' ? 232 : 320) * sr); for (let i = 0; i < n; i++) { const q = p + i; if (q >= 0 && q < c.n) { const x = c.l[q] * sg * (g0 + dl * i), y = c.r[q] * sg * (g1 + dr * i); outL[i] += x; outR[i] += y; sL[i] += x * .12; sR[i] += y * .12; } } continue; }
      let p = b.pos; if (b.rate === 1) for (let i = 0; i < n; i++) { const q = c.ls + (p | 0); outL[i] += c.l[q] * sg * (g0 + dl * i); outR[i] += c.r[q] * sg * (g1 + dr * i); if (++p >= c.ll) p -= c.ll; } else for (let i = 0; i < n; i++) { const q0 = c.ls + (p | 0), u = p - (p | 0); outL[i] += (c.l[q0] + (c.l[q0 + 1] - c.l[q0]) * u) * sg * (g0 + dl * i); outR[i] += (c.r[q0] + (c.r[q0 + 1] - c.r[q0]) * u) * sg * (g1 + dr * i); p += b.rate; if (p >= c.ll) p -= c.ll; } b.pos = p;
    }
    const e0 = b0, e1 = (this.ev - b0) / n;
    if (!ex && this.ev + b0 > 0) {
      if (!only || only.shots) for (let j = 0; j < this.actN; j++) { const s = SHOTS[this.act[j]]; this.shot(s, this.clips[s.c], this.F - Math.round(s.t * sr), outL, outR, n, e0, e1); }
      if (!only || only.score) { for (let j = 0; j < this.nActN; j++) { const s = NOTES[this.nAct[j]]; this.shot(s, this.clips['p' + s.m], this.F - Math.round(s.t * sr), outL, outR, n, e0, e1, 1); } this.mech(f, outL, outR, n, e0, e1); }
      if (!only || only.line) this.select(outL, outR, n);
    } else if (ex && (!only || only.shots)) this.life(outL, outR, n, e0, e1);
    if (ex && (!only || only.score)) this.mech(this.A / sr, outL, outR, n, e0, e1);
    // the pulse, by sample count
    if ((!only || only.pulse) && this.ev + b0 > 0) { const g = db(this.pg); let p; if (ex) p = ((this.t % 8 + 8) % 8) * this.beat / 8 * sr; else p = this.F % (BEAT * sr); if (this.pg > OFF && (!ex || (this.run && this.t > 0))) for (let i = 0; i < n; i++) { let q = p + i; if (!ex && q >= BEAT * sr) q -= BEAT * sr; q |= 0; if (q < this.pn) { const v = this.p0[q] * g * (e0 + e1 * i); outL[i] += v; outR[i] += v; sL[i] += v * .06; sR[i] += v * .06; } } }
    for (const u of this.uni) if (u.on) { const c = u.c; let p = (this.A - u.start) * u.rate; const gl = u.g * Math.sqrt(1 - u.pan), gr = u.g * Math.sqrt(1 + u.pan); if (p > c.n) { u.on = false; continue; } for (let i = 0; i < n; i++, p += u.rate) { if (p < 0) continue; const q = p | 0; if (q >= c.n - 1) break; const z = p - q, x = (c.l[q] + (c.l[q + 1] - c.l[q]) * z), y = (c.r[q] + (c.r[q + 1] - c.r[q]) * z); outL[i] += x * gl; outR[i] += y * gr; sL[i] += x * gl * u.send; sR[i] += y * gr * u.send; } }
    if (!only || !only.dry) this.air.run(outL, outR, sL, sR, n);
    // out: gate, volume, the last breath before the missing beat, and a soft ceiling that the mix is not meant to reach
    const gT = want ? 1 : 0, gs = 1 / ((gT > this.gate ? .03 : .014) * sr); let g = this.gate, v = this.vol; const vs = (this.volT - v) / n * .12, cut = !ex && !this.scrub && f > MISS0 - .2 && f < MISS0, tail = !ex && f > END - 2, breath = !ex && !this.scrub && f > 263.2 && f < 264.1; let pk = 0, bad = 0;
    for (let i = 0; i < n; i++) { g = clamp(g + (gT > g ? gs : gT < g ? -gs : 0)); v += vs; let z = g * g * (3 - 2 * g) * v * TRIM; if (cut) z *= 1 - S(MISS0 - .12, MISS0 - 1 / sr, f + i / sr); if (tail) z *= 1 - S(END - 1.6, END - .4, f + i / sr); if (breath) z *= line(f + i / sr, [263.2, 1, 263.42, .12, 263.93, .12, 264, 1]); let x = outL[i] * z, y = outR[i] * z; const ax = Math.abs(x), ay = Math.abs(y); if (ax > pk) pk = ax; if (ay > pk) pk = ay; if (!(ax < 64 && ay < 64)) bad = 1; if (ax > .72) x = Math.sign(x) * (.72 + .2 * Math.tanh((ax - .72) / .2)); if (ay > .72) y = Math.sign(y) * (.72 + .2 * Math.tanh((ay - .72) / .2)); outL[i] = x; outR[i] = y; }
    if (bad) { outL.fill(0); outR.fill(0); this.faults = (this.faults || 0) + 1; this.lights = new Lights(sr); this.air = new Air(sr); this.sparks = new Sparks(sr); this.nz.fill(0); this.hp = HOP; this.airG = 0; g = 0; pk = 0; v = this.volT; for (const b of this.bed) b.gl = b.gr = 0; this.pend = f; } // a numerical fault never reaches the speakers and never lasts
    if (g < 1e-7) { g = 0; } this.gate = g; this.vol = Math.abs(this.volT - v) < 1e-5 ? this.volT : v; this.peak = Math.max(pk, this.peak * .9995); this.A += n; if (!ex && !this.scrub) this.F += n; this.snap = false;
  }
  pick(f) { const sr = this.sr; this.actN = this.nActN = 0; for (let i = 0; i < SHOTS.length && this.actN < 60; i++) { const c = this.clips[SHOTS[i].c], d = f - SHOTS[i].t; if (c && d > -.03 && d < c.n / sr) this.act[this.actN++] = i; } for (let i = 0; i < NOTES.length && this.nActN < 60; i++) { const c = this.clips['p' + NOTES[i].m], d = f - NOTES[i].t; if (c && d > -.03 && d < c.n / sr) this.nAct[this.nActN++] = i; } }
  /** one recorded sound, exactly where the film sample says it is */
  shot(s, c, p, outL, outR, n, e0, e1, note) {
    if (!c || p + n <= 0 || p >= c.n) return; if (s.end && this.F > s.end * this.sr) return; if (s.end) { const z = clamp((s.end - this.F / this.sr) / .6); e0 *= z; e1 *= z; } const side = s.side === 1 ? 1 - this.mix : s.side === 2 ? this.mix : 1; if (side < .001) return; let g = db(s.g + (note ? 5 : 4)) * c.g * Math.sqrt(side), pan = s.pan || 0; if (!note) { const h = this.hear(s.at, this._h || (this._h = { g: 1, p: 0 })); g *= h.g; pan = h.p; } const gl = g * Math.sqrt(1 - pan), gr = g * Math.sqrt(1 + pan), sd = s.send ?? (note ? (s.side === 2 ? .1 : .3) : .06), sL = this.sL, sR = this.sR, i0 = Math.max(0, -p), i1 = Math.min(n, c.n - p), l = c.l, r = c.r;
    for (let i = i0; i < i1; i++) { const e = e0 + e1 * i, x = l[p + i] * gl * e, y = r[p + i] * gr * e; outL[i] += x; outR[i] += y; sL[i] += x * sd; sR[i] += y * sd; }
  }
  /** the new harbour: small exact mechanisms, tuned, always the same eight seconds */
  mech(f, outL, outR, n, e0, e1) {
    const ex = this.explore, t = this.t, on = ex ? S(246, 262, t) * .7 : f < 392 ? win(244, 256, 300, 318, f) * (1 - .6 * win(256, 262, 268, 280, f)) : win(427, 431, 494, 501, f), off = this.mix * (ex ? S(262, 300, t) : f > 400 ? 1 : 0), g = on * db(-20 + 9 * off) * (f > 400 && !ex ? .12 + .88 * off : 1); if (g < 1e-4) return; const h = this.hear('harbor', this._h || (this._h = { g: 1, p: 0 })), sr = this.sr, cyc = f % 8;
    for (let k = 0; k < 16; k++) { const at = k * .5; for (let v = 0; v < 2; v++) { const pat = v ? 0b0100010001000100 : 0b1001001010010010; if (!((pat >> k) & 1)) continue; const c = this.clips['m' + (v ? [0, 2, 3, 1][(k >> 2) & 3] : (k * 3) % 5)]; if (!c) continue; let d = cyc - at; if (d < -.1) d += 8; const p = Math.round(d * sr); if (p + n <= 0 || p >= c.n) continue; const pan = clamp(h.p + (v ? .3 : -.2), -1, 1), gl = g * h.g * c.g * Math.sqrt(1 - pan), gr = g * h.g * c.g * Math.sqrt(1 + pan); for (let i = Math.max(0, -p); i < Math.min(n, c.n - p); i++) { const x = c.l[p + i] * (e0 + e1 * i); outL[i] += x * gl; outR[i] += x * gr; this.sL[i] += x * gl * .25; this.sR[i] += x * gr * .25; } } }
  }
  /** 6:40 to 6:46.5, as the picture draws it: two strokes leave one corner and meet at the opposite one. Four sides, the four notes of the theme: A over E to open, F# over D to close. Then nothing. */
  select(outL, outR, n) {
    const sr = this.sr, a = 400 * sr, F = this.F; if (F + n < a || F > 407 * sr) return; const g = db(-38);
    for (let i = 0; i < n; i++) { const t = (F + i - a) / sr; if (t < 0 || t >= 6.5) continue; const h = t < 3.25 ? 0 : 1, q = t - h * 3.25, w = t / 6.5, e = Math.min(1, q / .014, (3.25 - q) / .014) * Math.min(1, t / .5) * g, k = clamp(w * w * w * (w * (w * 6 - 15) + 10) * 2 - h), x = Math.sin(TAU * D4 * (h ? 5 : 6) * q) * e, y = Math.sin(TAU * D4 * (h ? 4 : 4.5) * q) * e, p = h ? .8 : -.8 + 1.6 * k, r = h ? -.8 + 1.6 * k : -.8; outL[i] += x * Math.sqrt(1 - p) + y * Math.sqrt(1 - r); outR[i] += x * Math.sqrt(1 + p) + y * Math.sqrt(1 + r); }
  }
  /** walking free: the bay goes on living, by the clock of the ear; what lives there depends on the light */
  life(outL, outR, n, e0, e1) {
    const t = this.t, sr = this.sr, L = LIFE; for (let j = 0; j < L.length; j++) { const q = L[j], c = this.clips[q.c]; if (!c) continue; const P0 = q.p * sr, cell = Math.floor(this.A / P0); for (let k = 0; k < 2; k++) { const ce = cell - k; if (ce < 0) continue; const h = hash(ce * 31 + j * 977), st = Math.floor(ce * P0 + h * P0 * .7), p = this.A - st; if (p + n <= 0 || p >= c.n) continue; const w = q.on(t) * (q.life ? 1 - this.mix * S(262, 300, t) : 1); if (w < .01) continue; _S.g = q.g + 20 * Math.log10(w); _S.at = q.at; _S.send = q.s || .08; this.shot(_S, c, p, outL, outR, n, e0, e1); } }
  }
}
const _S = { g: 0, at: 'hill', send: .1, pan: 0 };
const LIFE = [
  { c: 'bird_a', p: 37, g: -26, s: .7, at: 'sky', life: 1, on: () => 1 }, { c: 'bird_b', p: 31, g: -28, s: .8, at: 'harbor', life: 1, on: () => 1 }, { c: 'halyard', p: 19, g: -20, at: 'harbor', life: 1, on: () => 1 }, { c: 'dog_bark', p: 47, g: -23, s: .08, at: 'near', life: 1, on: () => 1 },
  { c: 'ferry_horn', p: 71, g: -17, at: 'ferry', s: .4, life: 0, on: (t) => 1 - S(236, 240, t) }, { c: 'school_bell', p: 97, g: -20, at: 'school', s: .3, life: 0, on: (t) => 1 - S(208, 212, t) }, { c: 'hammer', p: 53, g: -20, at: 'town', life: 1, on: (t) => 1 - .5 * S(236, 262, t) }, { c: 'wings', p: 41, g: -17, at: 'sky', life: 1, on: (t) => S(240, 262, t) }, { c: 'moor', p: 29, g: -19, at: 'harbor', life: 1, on: () => 1 },
];
// halyards tap all through the film while there is life in the harbour
for (let i = 0, t = 78; t < 590; i++, t += 21 + 14 * hash(i + 500)) if (t < 206 || (t > 230 && t < 250) || (t > 268 && t < 312) || (t > 431 && t < 494) || (t > 563 && t < 586)) SHOTS.push({ t, c: 'halyard', g: -31 - 4 * hash(i + 900), send: .12, at: 'harbor', side: t > 416 && t < 500 ? 1 : 0 });

/* ---------------------------------------------------------------- in the browser's audio thread */
if (typeof registerProcessor === 'function') {
  registerProcessor('every-eight', class extends AudioWorkletProcessor {
    constructor(o) { super(); this.e = new Engine(sampleRate); this.k = 0; this.dead = false; this.st = new Float64Array(9); if (o.processorOptions?.build) this.e.build = o.processorOptions.build; this.port.onmessage = (m) => { try { const d = m.data; if (d instanceof Float64Array) { d[M.at] = d[M.at] >= 0 ? clamp(currentTime - d[M.at], 0, .25) + (d[M.SIZE] || 0) : 0; this.e.set(d); } else if (d.clip) this.e.add(d.clip, d.l, d.r, d.meta); else if (d.event) this.e.event(d.event, d.o); else if (d.dispose) this.dead = true; else if (d.only !== undefined) this.e.only = d.only; } catch (x) { this.port.postMessage({ error: String(x) }); } }; }
    process(_, out) { if (this.dead) return false; const o = out[0]; try { this.e.process(o[0], o[1] || o[0], o[0].length); } catch (x) { o[0].fill(0); o[1]?.fill(0); if (!this.bad) { this.bad = 1; this.port.postMessage({ error: String(x) + (x.stack || '') }); } } if (++this.k % 48 === 0) { const e = this.e, s = this.st; s[0] = e.F / e.sr; s[1] = e.gate; s[2] = e.peak; s[3] = e.lights.voices; s[4] = e.jumps; s[5] = currentTime; s[6] = e.actN + e.nActN; s[7] = e.chordT; s[8] = e.faults || 0; this.port.postMessage(s); } return true; }
  });
}

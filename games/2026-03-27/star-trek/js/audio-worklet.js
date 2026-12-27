// The desk, on the audio thread: every voice, the hall, the felt wall of the Mute and the limiter in one processor.
// Doing it here costs a third of what the same graph costs as separate nodes, and gives a limiter that sees ahead.
// Nothing is allocated while sound is running, apart from the messages themselves.

const MAXV = 160, Q = 128;
const STRIPS = 28, TRIM = 1.32;
// control numbers shared with audio-engine.js
const C = { mus: 0, sfx: 1, ui: 2, duck: 3, hush: 4, wool: 5, dusk: 6, world: 7, hall: 8, strip: 9 };
const START = [1, 1, 1, 1, 1, 20000, 20000, 1, 0.9];

class Hall { // eight delay lines folded through a Hadamard mixer, each darkening as it goes round, three breathing slowly
  constructor(sr) {
    const k = sr / 48000, P = Math.ceil(Math.log2(3000 * k + 64)), L = [1439, 1607, 1867, 2063, 2267, 2411, 2657, 2917].map(x => Math.round(x * k));
    this.size = 1 << P; this.mask = this.size - 1; this.len = Float64Array.from(L); this.w = 0;
    this.line = new Float32Array(this.size * 8); // all eight share one write position
    this.g = Float64Array.from(L, n => Math.pow(10, -3 * n / sr / 4.4)); // about 3 s to -60 dB in the low middle
    this.lp = new Float64Array(8); this.hp = new Float64Array(8); this.v = new Float64Array(8);
    this.damp = 1 - Math.exp(-2 * Math.PI * 4200 / sr); this.low = 1 - Math.exp(-2 * Math.PI * 130 / sr);
    const A = [Math.round(0.022 * sr), 241, 173, 613, 449, Math.round(0.029 * sr), 263, 191, 577, 467].map((n, i) => i % 5 ? Math.round(n * k) : n);
    this.d = Int32Array.from(A); this.ap = new Float32Array(this.size * 10); // two pre-delays and two chains of four all-passes
    this.ph = 0; this.dph = 2 * Math.PI * 0.31 / sr; this.quiet = 1e9;
  }
  run(inL, inR, outL, outR, g0, g1, n) {
    let heard = false; for (let i = 0; i < n; i++) if (inL[i] !== 0 || inR[i] !== 0) { heard = true; break; }
    if (heard) this.quiet = 0; else if ((this.quiet += n) > sampleRate * 7) return; // an empty room costs nothing
    const { line, ap, d, len, g, lp, hp, v, damp, low, mask, size } = this, dg = (g1 - g0) / n, h = 0.35355339;
    let ga = g0, w = this.w;
    const m0 = Math.sin(this.ph) * 9 + 10, m1 = Math.cos(this.ph) * 9 + 10; this.ph += this.dph * n;
    const s0 = (Math.sin(this.ph) * 9 + 10 - m0) / n, s1 = (Math.cos(this.ph) * 9 + 10 - m1) / n;
    let q0 = m0, q1 = m1;
    for (let i = 0; i < n; i++) {
      let x0 = 0, x1 = 0;
      for (let c = 0; c < 2; c++) {
        let o = c * 5, B = o * size;
        ap[B + w] = c ? inR[i] : inL[i];
        let x = ap[B + ((w - d[o]) & mask)];
        for (let k = 1; k < 5; k++) { o++; B += size; const e = ap[B + ((w - d[o]) & mask)], q = k < 3 ? 0.7 : 0.6, y = e - q * x; ap[B + w] = x + q * y; x = y; }
        if (c) x1 = x; else x0 = x;
      }
      for (let k = 0, B = 0; k < 8; k++, B += size) {
        let y;
        if (k === 1 || k === 4 || k === 6) {
          const D = len[k] + (k === 1 ? q0 : k === 4 ? q1 : 20 - q0), j = D | 0, u = D - j, a = line[B + ((w - j) & mask)];
          y = a + (line[B + ((w - j - 1) & mask)] - a) * u;
        } else y = line[B + ((w - len[k]) & mask)];
        const a = lp[k] += (y - lp[k]) * damp, b = hp[k] += (a - hp[k]) * low;
        v[k] = (a * 0.965 + y * 0.035 - b * 0.2) * g[k];
      }
      q0 += s0; q1 += s1;
      const v0 = v[0], v1 = v[1], v2 = v[2], v3 = v[3], v4 = v[4], v5 = v[5], v6 = v[6], v7 = v[7];
      const l = v0 - v2 + v4 - v6 + 0.5 * (v1 - v5), r = v1 - v3 + v5 - v7 + 0.5 * (v2 - v4);
      const a0 = v0 + v1, a1 = v0 - v1, a2 = v2 + v3, a3 = v2 - v3, a4 = v4 + v5, a5 = v4 - v5, a6 = v6 + v7, a7 = v6 - v7;
      const c0 = a0 + a2, c1 = a1 + a3, c2 = a0 - a2, c3 = a1 - a3, c4 = a4 + a6, c5 = a5 + a7, c6 = a4 - a6, c7 = a5 - a7;
      let B = w;
      line[B] = (c0 + c4) * h + x0; line[B += size] = (c1 + c5) * h + x1; line[B += size] = (c2 + c6) * h - x0; line[B += size] = (c3 + c7) * h - x1;
      line[B += size] = (c0 - c4) * h + x1; line[B += size] = (c1 - c5) * h + x0; line[B += size] = (c2 - c6) * h - x1; line[B += size] = (c3 - c7) * h - x0;
      w = (w + 1) & mask;
      outL[i] += (l * 0.55 + x0 * 0.2) * ga; outR[i] += (r * 0.55 + x1 * 0.2) * ga; ga += dg;
    }
    this.w = w;
  }
}

class Limiter { // looks 2 ms ahead; the ceiling is a wall, not a suggestion
  constructor(sr) {
    this.w = Math.round(sr * 0.002); const w = this.w;
    this.dl = new Float32Array(w); this.dr = new Float32Array(w); this.i = 0;
    this.qv = new Float64Array(w + 2); this.qt = new Float64Array(w + 2); this.h = 0; this.t = 0; this.n = 0; // sliding minimum
    this.box = new Float64Array(w).fill(1); this.sum = w; this.env = 1; this.rel = 1 - Math.exp(-1 / (sr * 0.14));
    this.hist = new Float64Array(6); this.red = 1; this.ceil = 0.815;
  }
  run(L, R, n) {
    const { w, dl, dr, qv, qt, box, hist, ceil } = this, S = w + 2;
    for (let i = 0; i < n; i++) {
      const l = L[i], r = R[i];
      // also look between the samples, where a converter would overshoot
      const ml = Math.abs(0.5625 * (hist[0] + hist[1]) - 0.0625 * (hist[2] + l)), mr = Math.abs(0.5625 * (hist[3] + hist[4]) - 0.0625 * (hist[5] + r));
      hist[2] = hist[1]; hist[1] = hist[0]; hist[0] = l; hist[5] = hist[4]; hist[4] = hist[3]; hist[3] = r;
      let p = Math.abs(l); const q = Math.abs(r); if (q > p) p = q; if (ml > p) p = ml; if (mr > p) p = mr;
      const want = p > ceil ? ceil / p : 1;
      while (this.n && qv[(this.h + this.n - 1) % S] >= want) this.n--;
      const e = (this.h + this.n) % S; qv[e] = want; qt[e] = this.t; this.n++;
      if (qt[this.h] <= this.t - w) { this.h = (this.h + 1) % S; this.n--; }
      this.t++;
      const low = qv[this.h];
      this.env = low < this.env ? low : this.env + (low - this.env) * this.rel;
      const k = this.i; this.sum += this.env - box[k]; box[k] = this.env;
      const g = this.sum / w; if (g < this.red) this.red = g;
      const a = dl[k], b = dr[k]; dl[k] = l; dr[k] = r; if (++this.i === w) { this.i = 0; let s = 0; for (let j = 0; j < w; j++) s += box[j]; this.sum = s; }
      const y = a * g, z = b * g; L[i] = y > ceil ? ceil : y < -ceil ? -ceil : y; R[i] = z > ceil ? ceil : z < -ceil ? -ceil : z;
    }
  }
}

class Desk extends AudioWorkletProcessor {
  constructor() {
    super();
    const N = C.strip + STRIPS;
    this.val = new Float64Array(N); this.old = new Float64Array(N); this.tgt = new Float64Array(N); this.tau = new Float64Array(N).fill(0.05); this.segs = [];
    for (let i = 0; i < N; i++) { this.val[i] = this.tgt[i] = this.old[i] = START[i] ?? 0; this.segs.push([]); }
    this.stripGL = new Float64Array(STRIPS); this.stripGR = new Float64Array(STRIPS); this.stripS = new Float64Array(STRIPS);
    this.bufs = []; this.vs = []; this.byId = new Map(); this.alive = true; this.act = new Array(MAXV).fill(null); this.nAct = 0; // the ones sounding, packed
    for (let i = 0; i < MAXV; i++) this.vs.push({ on: false, id: 0, L: null, R: null, len: 0, loop: false, t0: 0, pos: 0, rate: 1, x: 0, tgt: 0, tau: 0.01, off: 0, rel: 0.1, bus: 0, gl: 1, gr: 1, send: 0, lp: 0, a: 0, b: 0, c: 0, d: 0, vd: 0, vf: 0, vp: 0, vx: 0, at: 0, lvl: null, age: 0 });
    this.dL = new Float32Array(Q); this.dR = new Float32Array(Q); this.wL = new Float32Array(Q); this.wR = new Float32Array(Q); this.uL = new Float32Array(Q); this.uR = new Float32Array(Q);
    this.hall = new Hall(sampleRate); this.lim = new Limiter(sampleRate); this.st = new Float64Array(16); this.hpA = 1 - Math.exp(-2 * Math.PI * 26 / sampleRate);
    this.port.onmessage = e => { const m = e.data; if (Array.isArray(m)) for (const x of m) this.take(x); else this.take(m); };
  }
  take(m) {
    switch (m.k) {
      case 'buf': this.bufs[m.i] = m; break;
      case 'strip': { const th = (m.pan + 1) * Math.PI / 4; this.stripGL[m.i] = Math.cos(th) * 1.4142; this.stripGR[m.i] = Math.sin(th) * 1.4142; this.stripS[m.i] = m.send; break; }
      case 'c': { const s = this.segs[m.i]; s.length = 0; for (const q of m.s) s.push(q); break; }
      case 'v': this.start(m); break;
      case 'r': { const v = this.byId.get(m.id); if (v) { v.off = m.t; v.rel = m.tau; v.lvl = null; } break; }
      case 'l': { const v = this.byId.get(m.id); if (v) v.lvl = m; break; }
      case 'x': { const v = this.byId.get(m.id); if (v) { v.off = 0; v.rel = 0.004; v.tgt = 0; } break; }
      case 'ping': this.port.postMessage({ pong: m.n, voices: this.byId.size, red: this.lim.red }); this.lim.red = 1; break;
      case 'end': this.alive = false; break;
    }
  }
  start(m) {
    const B = this.bufs[m.b]; if (!B) return;
    let v = null; for (let i = 0; i < MAXV; i++) if (!this.vs[i].on) { v = this.vs[i]; break; }
    if (!v) return;
    v.on = true; v.id = m.id; v.L = B.L; v.R = B.R; v.len = B.L.length; v.loop = B.loop; v.t0 = m.t; v.rate = m.rate * B.sr / sampleRate; v.pos = B.loop ? m.o * v.len : (m.sk || 0) * B.sr; // a struck sound may be joined part way through
   
    v.x = m.att ? 0 : m.g; v.tgt = m.g; v.tau = m.att || 1; v.off = m.off || Infinity; v.rel = m.rel || 0.05; v.bus = m.bus; v.send = m.send; v.lvl = null; v.age = 0;
    if (v.R) { v.gl = m.pan > 0 ? 1 - m.pan : 1; v.gr = m.pan < 0 ? 1 + m.pan : 1; } else { const th = (m.pan + 1) * Math.PI / 4; v.gl = Math.cos(th) * 1.4142; v.gr = Math.sin(th) * 1.4142; }
    v.lp = m.lp ? 1 - Math.exp(-2 * Math.PI * m.lp * 1.35 / sampleRate) : 0; v.a = v.b = v.c = v.d = 0;
    v.vd = m.vib || 0; v.vf = 2 * Math.PI * (m.vf || 5) * Q / sampleRate; v.vp = 0; v.vx = 0;
    this.byId.set(m.id, v); v.at = this.nAct; this.act[this.nAct++] = v;
  }
  process(_, outs) {
    const out = outs[0], L = out[0], R = out[1] || out[0], n = L.length, t = currentTime, sr = sampleRate, dt = n / sr;
    const { val, old, tgt, tau, segs, dL, dR, wL, wR, uL, uR, st } = this;
    dL.fill(0); dR.fill(0); wL.fill(0); wR.fill(0); uL.fill(0); uR.fill(0);
    for (let i = 0; i < val.length; i++) {
      const s = segs[i]; while (s.length && s[0][0] <= t + dt * 0.5) { tgt[i] = s[0][1]; tau[i] = s[0][2]; s.shift(); }
      old[i] = val[i]; if (val[i] !== tgt[i]) { val[i] += (tgt[i] - val[i]) * (1 - Math.exp(-dt / Math.max(0.0005, tau[i]))); if (Math.abs(val[i] - tgt[i]) < 1e-7) val[i] = tgt[i]; }
    }
    const m0 = old[C.mus] * old[C.duck], m1 = val[C.mus] * val[C.duck];
    for (let k = this.nAct - 1; k >= 0; k--) {
      const v = this.act[k]; if (v.t0 >= t + dt) { if (v.off < t) this.free(v); continue; }
      let i0 = 0; if (v.t0 > t) i0 = Math.min(n - 1, Math.round((v.t0 - t) * sr));
      // loudness
      if (v.lvl && v.lvl.t <= t) { v.tgt = v.lvl.g; v.tau = v.lvl.tau; v.lvl = null; }
      const x0 = v.x, going = t >= v.off, T = going ? 0 : v.tgt, ta = going ? v.rel : v.tau;
      if (x0 !== T) v.x += (T - x0) * (1 - Math.exp(-dt * (n - i0) / n / ta));
      const x1 = v.x; if (going && x1 < 2e-5) { this.free(v); continue; }
      let b0, b1, bl, br, se, ui = false;
      if (v.bus < STRIPS) { const s = v.bus; b0 = old[C.strip + s] * m0; b1 = val[C.strip + s] * m1; bl = this.stripGL[s]; br = this.stripGR[s]; se = this.stripS[s]; }
      else { ui = v.bus === 101; const q = ui ? C.ui : C.sfx; b0 = old[q]; b1 = val[q]; bl = v.gl; br = v.gr; se = v.send * (ui ? 0.6 : 1); }
      let ga = x0 * b0; const step = (x1 * b1 - ga) / n;
      // pitch
      let rate = v.rate; if (v.vd) { v.age += dt; if (v.age > 0.35) v.vx += (v.vd - v.vx) * (1 - Math.exp(-dt / 0.4)); v.vp += v.vf; rate *= 1 + v.vx * Math.sin(v.vp); }
      const A = v.L, B = v.R, len = v.len, loop = v.loop, lp = v.lp, dl = ui ? uL : dL, dr = ui ? uR : dR;
      let p = v.pos, a = v.a, b = v.b, c = v.c, d = v.d, done = false;
      const sl = bl * se, srr = br * se;
      if (ga === 0 && step === 0) { p += rate * (n - i0); if (loop) p %= len; else if (p >= len - 2) done = true; }
      else for (let i = i0; i < n; i++) {
        let j = p | 0;
        if (j >= len - 1) { if (loop) { if (j >= len) { p -= len; j = p | 0; } } else { done = true; break; } }
        const u = p - j, jn = j + 1 < len ? j + 1 : 0;
        let l = A[j] + (A[jn] - A[j]) * u, r;
        if (B) r = B[j] + (B[jn] - B[j]) * u; else r = l;
        if (lp) { a += (l - a) * lp; b += (a - b) * lp; l = b; if (B) { c += (r - c) * lp; d += (c - d) * lp; r = d; } else r = l; }
        l *= ga; r *= ga; ga += step;
        dl[i] += l * bl; dr[i] += r * br; wL[i] += l * sl; wR[i] += r * srr;
        p += rate;
      }
      v.pos = p; v.a = a; v.b = b; v.c = c; v.d = d;
      if (done) this.free(v);
    }
    this.hall.run(wL, wR, dL, dR, old[C.hall], val[C.hall], n);
    // the wall of felt: two steep low passes and one gentle, coefficients per block
    const g1 = Math.tan(Math.PI * Math.min(0.46, val[C.wool] / sr)), k1 = 1.75, a1 = 1 / (1 + g1 * (g1 + k1)), a2 = g1 * a1, a3 = g1 * a2;
    const du = 1 - Math.exp(-2 * Math.PI * Math.min(20000, val[C.dusk]) / sr), hp = this.hpA;
    let w = old[C.world] * old[C.hush] * TRIM; const dw = (val[C.world] * val[C.hush] * TRIM - w) / n;
    for (let ch = 0; ch < 2; ch++) {
      const X = ch ? dR : dL, U = ch ? uR : uL, Y = ch ? R : L, o = ch * 8; let s0 = st[o], s1 = st[o + 1], s2 = st[o + 2], s3 = st[o + 3], s4 = st[o + 4], s5 = st[o + 5], q = w;
      for (let i = 0; i < n; i++) {
        s4 += (X[i] + 1e-20 - s4) * du;
        let e = s4 - s1, y1 = a1 * s0 + a2 * e, y2 = s1 + a2 * s0 + a3 * e; s0 = 2 * y1 - s0; s1 = 2 * y2 - s1;
        e = y2 - s3; y1 = a1 * s2 + a2 * e; const y3 = s3 + a2 * s2 + a3 * e; s2 = 2 * y1 - s2; s3 = 2 * y3 - s3;
        const y = y3 * q + U[i] * TRIM; q += dw; s5 += (y - s5) * hp; Y[i] = y - s5;
      }
      st[o] = s0; st[o + 1] = s1; st[o + 2] = s2; st[o + 3] = s3; st[o + 4] = s4; st[o + 5] = s5;
      if (!Number.isFinite(s1 + s3 + s4 + s5)) { st.fill(0); Y.fill(0); this.hall = new Hall(sr); } // never let one bad number poison the voyage
    }
    this.lim.run(L, R, n);
    return this.alive;
  }
  free(v) { const z = this.act[--this.nAct]; this.act[v.at] = z; z.at = v.at; this.act[this.nAct] = null; v.on = false; v.L = v.R = null; this.byId.delete(v.id); }
}
registerProcessor('bellwether-desk', Desk);

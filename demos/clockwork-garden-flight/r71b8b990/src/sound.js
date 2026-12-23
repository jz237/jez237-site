// The sound of it, made on the spot: warm air, birds outside, the wings, and the movement ticking when the bee sits still. Off until asked for.
import { clamp, mix } from './math.js';
const R = Math.random, U = (a, b) => a + (b - a) * R();
export class Sound {
  constructor() { this.on = false; this.beat = 0; this.bird = 2; this.was = 'sit'; }
  make() {
    const C = this.C = new (window.AudioContext || window.webkitAudioContext)(), G = (v, to) => { const g = C.createGain(); g.gain.value = v; g.connect(to); return g; }, F = (type, f, Q, to) => { const b = C.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = Q; b.connect(to); return b; };
    this.out = G(0, C.destination); const n = C.sampleRate * 4, nb = this.nb = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = nb.getChannelData(c); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1; }
    const loop = (to, rate = 1) => { const s = C.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = rate; s.connect(to); s.start(0, R() * 3); return s; };
    // a small glass room to put things in
    const ir = C.createBuffer(2, C.sampleRate * 1.6, C.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { l += ((R() * 2 - 1) - l) * .45; d[i] = l * Math.exp(-i / C.sampleRate / .34); } } const cv = C.createConvolver(); cv.buffer = ir; cv.connect(this.out); this.room = G(.5, cv);
    this.air = G(.05, this.out); loop(F('lowpass', 420, .4, this.air)); loop(F('bandpass', 1900, .5, G(.10, this.air)), .9); this.rush = G(0, this.out); this.rushF = F('bandpass', 700, .6, this.rush); loop(this.rushF, 1.1);
    this.leaf = G(0, this.out); loop(F('highpass', 2600, .4, F('lowpass', 7500, .4, this.leaf)), 1.2); this.far = G(0, this.out); this.farP = C.createStereoPanner(); this.farP.connect(this.far); { const o = this.osc2 = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 205; o.connect(F('lowpass', 900, .5, this.farP)); o.start(); }
    this.fallG = G(0, this.out); loop(F('bandpass', 2100, .5, this.fallG), .8); loop(F('bandpass', 620, .8, G(.7, this.fallG)), .7);
    // the wings: one oscillator with the buzz's own overtones, never quite steady
    const a = [0, .75, 1, .62, .45, .30, .22, .17, .12, .09, .07], w = C.createPeriodicWave(new Float32Array(a.length), new Float32Array(a)), o = this.osc = C.createOscillator(); o.setPeriodicWave(w); o.frequency.value = 190; this.wing = G(0, this.out); this.wing.connect(this.room); const sh = C.createWaveShaper(); sh.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 1.8)); sh.connect(F('lowpass', 2600, .3, this.wing)); o.connect(sh); o.start();
    loop(F('lowpass', 9, .5, G(70, o.frequency)), .5); loop(F('bandpass', 2400, .5, G(.05, this.wing)));
  }
  // each new flower: the next note of the film's tune
  note(n) { if (!this.on || !this.C) return; const T = [78, 81, 86, 85, 81, 78, 76, 78, 81, 78, 74, 71, 74, 79, 78, 76, 74, 73, 76, 81, 79, 76, 78, 81, 86, 88, 90, 88, 86, 83, 81, 79, 83, 81, 85, 81, 79, 76, 78, 81, 86, 90], f = 440 * 2 ** ((T[(n - 1) % T.length] - 69) / 12); for (const [r, g, d] of [[1, 1, 2.2], [2.003, .28, 1.1], [3.01, .10, .7], [5.42, .13, .25]]) this.ping(f * r, g * .030, d, .1, 0, 1, .9); }
  find(n) { if (!this.on || !this.C) return; for (const [i, m] of [74, 78, 81, 86, 90].entries()) this.ping(440 * 2 ** ((m - 69) / 12), .030, 1.8, U(-.3, .3), i * .09, 1, .9); for (let i = 0; i < 9; i++) this.ping(4200 + 180 * (i % 2), .012, .03, 0, .5 + i * .055); }
  plop() { if (!this.on || !this.C) return; this.ping(210, .09, .16, 0, 0, 2.6, .8); this.ping(520, .03, .09, 0, .05, 1.7, .8); }
  flutter(l) { if (!this.on || !this.C) return; for (let i = 0; i < 6 + l * 4; i++) this.ping(150 + 40 * R(), .035, .035, U(-.3, .3), i * .066, .6, .3); }
  toggle(on = !this.on) { this.on = on; if (on && !this.C) this.make(); if (this.C) { if (on) this.C.resume(); this.out.gain.setTargetAtTime(on ? 1.5 : 0, this.C.currentTime, .12); clearTimeout(this.z); if (!on) this.z = setTimeout(() => !this.on && this.C.suspend(), 900); } return on; }
  hush(h) { if (this.C && this.on) h ? this.C.suspend() : this.C.resume(); }
  ping(f, g, d, pan = 0, at = 0, bend = 1, send = .4) { const C = this.C, t = C.currentTime + at, o = C.createOscillator(), v = C.createGain(), p = C.createStereoPanner(), s = C.createGain(); o.frequency.setValueAtTime(f, t); if (bend !== 1) o.frequency.exponentialRampToValueAtTime(f * bend, t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + (bend === 1 ? .0008 : d * .4)); v.gain.exponentialRampToValueAtTime(g * .001, t + d); p.pan.value = pan; s.gain.value = send; o.connect(v).connect(p); p.connect(this.out); p.connect(s).connect(this.room); o.start(t); o.stop(t + d + .02); }
  update(t, dt, f, life) {
    if (!this.on || !this.C || this.C.state !== 'running') return; const now = this.C.currentTime, to = (p, v, k = .06) => p.setTargetAtTime(v, now, k), spd = Math.hypot(...f.vel), fly = f.mode !== 'sit', fl = f.P.flap;
    to(this.wing.gain, .055 * fl * mix(.8, 1.15, clamp(spd))); to(this.osc.frequency, fly ? 186 + 26 * clamp(spd / 1.5) + 10 * Math.abs(f.bank) + 14 * clamp(f.vel[2], -1, 1) : 70 + 110 * fl, .09); to(this.rush.gain, .05 * clamp(spd / 2.2) ** 1.6, .15); to(this.rushF.frequency, 500 + 500 * clamp(spd / 2.2), .2);
    { const l = Math.hypot(f.pos[0] - .15, f.pos[1] - 11.95, f.pos[2] - .5); to(this.fallG.gain, .10 / (1 + (l / .8) ** 2), .2); } to(this.leaf.gain, .10 * f.pl.touch, .03); { let b = null, m = 9; for (const x of life?.bees || []) if (x.mode === 'go') { const l = Math.hypot(...x.pos.map((v, i) => v - f.pos[i])); if (l < m) { m = l; b = x; } } to(this.far.gain, b ? .016 / (1 + (m / .22) ** 2) : 0, .1); if (b) { const s = [Math.sin(f.yaw), -Math.cos(f.yaw)]; to(this.farP.pan, clamp(((b.pos[0] - f.pos[0]) * s[0] + (b.pos[1] - f.pos[1]) * s[1]) / m, -.8, .8), .1); to(this.osc2.frequency, 208 + 10 * Math.sin(t * 1.7 + b.k), .1); } }
    if (f.mode === 'sit' && this.was !== 'sit') for (const [i, d] of [0, .035, .07].entries()) this.ping(400 + 85 * i, .035, .06, 0, d); this.was = f.mode;
    this.beat -= dt; if (this.beat <= 0) { this.beat += .2; if (this.beat < 0) this.beat = .2; this.hi = !this.hi; if (f.mode === 'sit' && f.t0 > .8) for (const [q, g, d] of [[5200, .5, .02], [3350, .6, .03], [7900, .3, .012], [1240, .25, .05]]) this.ping(q * (this.hi ? 1.06 : 1), g * .016 * U(.85, 1.1), d, .05, 0, 1, .15); }
    this.bird -= dt; if (this.bird <= 0) { this.bird = U(1.2, 5.5); let at = 0; const pan = U(-.9, .9), g = .012 * U(.4, 1.2); for (let k = U(2, 6) | 0; k > 0; k--) { const d = U(.05, .13); this.ping(U(2700, 4600), g, d, pan, at, U(.74, 1.3), 1.6); at += d + U(.03, .1); } }
  }
}

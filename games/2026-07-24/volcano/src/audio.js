// Recorded layers from the first Volcano, a set of explosions built by scripts/volcano/make_sounds.py, and synthesised roar, sea and glass. Everything that comes from a place is heard from that place.
import { clamp, norm, smooth, sub } from './gpu.js';
const FILES = ['rumble', 'blast', 'rockfall', 'thunder', 'surge'], BANGS = { crack: 4, boom: 5, mega: 2, pop: 5, far: 3, rain: 3, wet: 3, tear: 1 };
const BANK = Object.entries(BANGS).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => `bang/${k}${i}`)), rnd = (a, b) => a + Math.random() * (b - a);
export const LAG = 0.36; // seconds per kilometre, the pace of the pressure wave you can see. Real sound takes eight times as long
export class Sound {
  constructor() { this.on = true; this.buf = {}; this.ear = [0, 1, 9]; this.src = [0, 2, 0]; this.air = 1; this.voice = []; this.turn = {}; this.last = 0; this.raw = [...FILES, ...BANK].map(k => [k, fetch(`assets/audio/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)]); }
  async start(simple = false) {
    if (this.ac) { this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ac = this.ac = new AC(); this.model = simple ? 'equalpower' : 'HRTF';
    this.most = simple ? 14 : 30; this.out = ac.createGain(); this.out.gain.value = this.on ? 0.85 : 0; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -9; cp.knee.value = 9; cp.ratio.value = 2.5; cp.attack.value = 0.004; cp.release.value = 0.22;
    // the last stop: loud peaks are rounded off instead of cut, so nothing ever leaves the page distorted
    const lim = ac.createWaveShaper(), trim = ac.createGain(), N = 4097, cv = new Float32Array(N); for (let i = 0; i < N; i++) { const x = (i / (N - 1) * 2 - 1) * 4, a = Math.abs(x); cv[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.34 * Math.tanh((a - 0.6) / 0.34)); } lim.curve = cv; lim.oversample = simple ? 'none' : '2x'; trim.gain.value = 0.25;
    // what the world does to every sound: nothing here, muffled in thin air, and on an airless moon only what comes up through the ground
    this.world = ac.createBiquadFilter(); this.world.type = 'lowpass'; this.world.Q.value = 0.3; this.boost = ac.createGain(); this.out.connect(this.world).connect(this.boost).connect(cp).connect(trim).connect(lim).connect(ac.destination); this.setAir(this.air);
    // two ways in. The bed is all that goes on and on, and it steps back for a moment when something blows up. So do the small shots when a great one goes. The bangs also ring round the island
    this.bed = ac.createGain(); this.bed.connect(this.out); this.bang = ac.createGain(); this.bang.gain.value = 0.8; this.bang.connect(this.out); this.small = ac.createGain(); this.small.connect(this.bang);
    { const T = simple ? 1.3 : 2.8, n = Math.round(T * ac.sampleRate), ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let a = 0; for (let i = 0; i < n; i++) { const t = i / ac.sampleRate, q = Math.min(1, 0.06 + 0.5 * Math.exp(-t * 2.2)); a += (Math.random() * 2 - 1 - a) * q; d[i] = a / Math.sqrt(q) * Math.exp(-t * 4.2 / T) * Math.min(1, t * 22); } } const cn = ac.createConvolver(); cn.buffer = ir; this.echo = ac.createGain(); this.echo.gain.value = 0.42; this.echo.connect(cn).connect(this.bang); }
    const len = ac.sampleRate * 4, nb = ac.createBuffer(1, len, ac.sampleRate), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < len; i++) { b = (b + (Math.random() * 2 - 1) * 0.06) / 1.02; d[i] = b * 6; }
    this.nb = nb; this.vent = this.place(this.src, this.bed); const body = ac.createGain(); body.gain.value = 0.4; body.connect(this.bed); const both = g => { g.connect(this.vent); g.connect(body); }; // low sound has little direction, so part of it stays all round you
    const layer = (type, f, q, placed) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = 0.8 + Math.random() * 0.4; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl).connect(g); if (placed) both(g); else g.connect(this.bed); s.start(0, Math.random() * 3); return { g, fl }; };
    this.roar = layer('lowpass', 210, 0.4, true); this.jet = layer('bandpass', 760, 0.5, true); this.sea = layer('bandpass', 420, 0.35); this.rain = layer('highpass', 2600, 0.2);
    const loop = (k, rate, a = 0) => { const s = ac.createBufferSource(); s.buffer = this.buf[k]; s.loop = true; s.playbackRate.value = rate; if (a) { s.loopStart = a; s.loopEnd = s.buffer.duration - a; } const g = ac.createGain(); g.gain.value = 0; both(g); s.start(); return [s, g]; };
    // each sound is ready as soon as it has arrived, the old recordings first: they stand in for explosions that are still on their way
    await Promise.all(this.raw.map(async ([k, p]) => { const r = await p; if (!r) return; try { this.buf[k] = await ac.decodeAudioData(r); } catch { return; /* layer stays silent */ }
      if (k === 'rumble') { const [s, g] = loop(k, 0.72); s.connect(g); this.rum = g; } if (k === 'bang/tear0') { const [s, g] = loop(k, 1, 0.1), f = this.dull = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 3000; s.connect(f).connect(g); this.tear = g; } }));
  }
  get live() { return this.ac && this.ac.state === 'running'; }
  toggle(v) { this.on = v; if (this.out) this.out.gain.setTargetAtTime(v ? 0.85 : 0, this.ac.currentTime, 0.08); }
  setAir(a) { this.air = a; if (!this.world) return; const t = this.ac.currentTime; this.world.frequency.setTargetAtTime(a > 0.5 ? 20000 : a > 0 ? 1900 : 230, t, 0.1); this.boost.gain.setTargetAtTime(a > 0.5 ? 1 : a > 0 ? 1.15 : 1.1, t, 0.1); }
  // a point in the world that sound comes from. Loudness with distance is worked out in play()
  place(p, to = this.out) { const n = this.ac.createPanner(); n.panningModel = this.model; n.distanceModel = 'linear'; n.rolloffFactor = 0; this.put(n, p); n.connect(to); return n; }
  put(n, p) { const v = norm(sub(p, this.ear)); if (n.positionX) { n.positionX.value = v[0]; n.positionY.value = v[1]; n.positionZ.value = v[2]; } else n.setPosition(...v); }
  // where you are and which way you face. The ear stays at the origin and sounds are placed by direction, so kilometres never upset the panner
  hear(eye, target, src) {
    this.ear = eye; this.src = src; if (!this.live) return; const l = this.ac.listener, f = norm(sub(target, eye)); if (Math.abs(f[1]) > 0.98) return;
    if (l.forwardX) { l.forwardX.value = f[0]; l.forwardY.value = f[1]; l.forwardZ.value = f[2]; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; } else l.setOrientation(...f, 0, 1, 0); if (this.vent) this.put(this.vent, src);
  }
  // sound travels: distant blasts arrive late, duller and quieter
  play(k, vol = 1, rate = 1, dist = 6, pos = this.src, delay = Math.min(5.5, dist * LAG)) {
    if (!this.live || !this.buf[k]) return; const ac = this.ac, s = ac.createBufferSource(); s.buffer = this.buf[k]; s.playbackRate.value = rate; if (this.air === 0) delay = Math.min(delay, 0.4);
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 14000 / (1 + dist * 0.55); const g = ac.createGain(); g.gain.value = vol * (k === 'surge' ? 0.6 : 1) * Math.min(1.3, 5 / (dist + 1.5)); s.connect(f).connect(g).connect(this.place(pos, k === 'rockfall' ? this.out : this.bed)); s.start(ac.currentTime + delay);
  }
  // everything that is about to be heard, or is ringing out, belongs to an eruption that is over
  hush() { if (!this.small) return; const t = this.ac.currentTime; for (const v of this.voice) { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, 0.06); for (const s of v.s) try { s.stop(t + 0.4); } catch { /* already over */ } } this.voice = []; this.last = 0; for (const p of [this.bed.gain, this.small.gain]) { p.cancelScheduledValues(t); p.setTargetAtTime(1, t, 0.1); } }
  // one sample out of a family, never the same twice running
  pick(k) { const n = BANGS[k]; let i = Math.random() * n | 0; if (n > 1 && i === this.turn[k]) i = (i + 1) % n; this.turn[k] = i; return this.buf[`bang/${k}${i}`] || this.buf[k === 'rain' ? 'rockfall' : 'blast']; }
  // An explosion. k is its size: 0.2 a gas bubble in the lava, 1 a cannon shot, 2.5 the mountain itself. sea: under water
  // Near by you hear the crack and the rocks. Far off the treble is gone, and what is left arrives late and rolls
  explode(k = 1, dist = 6, pos = this.src, delay = Math.min(5.5, dist * LAG), sea = false) {
    if (!this.live || !this.bang) return; const ac = this.ac, now = ac.currentTime; if (this.air === 0) { delay = Math.min(delay, 0.4); dist = Math.min(dist, 5); }
    this.voice = this.voice.filter(v => v.end > now); const near = Math.min(1.1, Math.pow(4.5 / (dist + 1), 0.45 / (1 + 0.6 * Math.max(0, k - 1)))), loud = near * (0.16 + 0.86 * Math.min(k, 2.6) ** 0.9), t = now + delay;
    // too many at once: a small one is left out, a big one takes the place of the quietest
    if (this.voice.length >= this.most) { const w = this.voice.reduce((a, b) => b.l < a.l ? b : a); if (w.l >= loud) return; w.g.gain.cancelScheduledValues(now); w.g.gain.setTargetAtTime(0, now, 0.03); for (const s of w.s) try { s.stop(now + 0.2); } catch { /* already over */ } this.voice.splice(this.voice.indexOf(w), 1); }
    const g = ac.createGain(), f = ac.createBiquadFilter(), all = ac.createGain(), v = { g, l: loud, s: [], end: t }; g.gain.value = loud; f.type = 'lowpass'; f.Q.value = 0.2; f.frequency.value = 17000 / (1 + dist * 0.26); f.connect(g); const to = k < 0.85 ? this.small : this.bang; const pn = this.place(pos, to); pn.panningModel = 'equalpower'; /* HRTF comes 6 ms late, and beside the copy that is all round you that sounds hollow */ g.connect(pn); all.gain.value = 0.38; g.connect(all).connect(to); const send = ac.createGain(); send.gain.value = (0.35 + 0.35 * smooth(3, 16, dist)) * (k < 0.85 ? 0.5 : 1); g.connect(send).connect(this.echo);
    const lay = (kind, vol, rate, at = 0) => { const b = this.pick(kind); if (!b) return; const s = ac.createBufferSource(), a = ac.createGain(); s.buffer = b; s.playbackRate.value = rate * rnd(0.93, 1.07); a.gain.value = vol * rnd(0.85, 1.1); s.connect(a).connect(f); s.start(t + at); v.s.push(s); v.end = Math.max(v.end, t + at + b.duration / s.playbackRate.value); };
    const close = 1 - smooth(4, 15, dist), low = 1.12 - 0.17 * Math.min(k, 2.5);
    if (sea) { lay('wet', 1, 1.12 - 0.2 * k); if (k > 0.7) lay('boom', 0.6 * k, 1.05, 0.02); }
    else if (k < 0.5) { lay('pop', 1, 1.25 - 0.7 * k); if (close < 0.35) lay('far', 0.5, 1.2); }
    else if (k < 0.85) { lay('pop', 0.7, 0.95); lay('crack', 0.35 + 0.4 * close, 1.1); lay(close < 0.35 ? 'far' : 'boom', 0.7, 1.12, 0.01); }
    else { lay(k > 1.6 ? 'mega' : 'boom', 1, low); lay('crack', 0.5 + 0.35 * close, 1.06 - 0.1 * Math.min(k, 2)); if (k > 1.2) { lay('blast', 0.55, 0.8); lay('boom', 0.7, low * 0.82, rnd(0.18, 0.34)); } lay('rain', (0.14 + 0.22 * close) * Math.min(1.4, k), 0.95, rnd(0.9, 1.5)); if (k > 1) lay('far', 0.55, 0.85, rnd(1.3, 1.9)); }
    if (!v.s.length) return; this.voice.push(v);
    // the bed steps back just ahead of it, and swells up again behind it
    const dip = 1 - Math.min(0.78, 0.62 * k ** 0.7) * Math.min(1, near * 1.6); if (t >= this.last || dip <= this.low) { for (const p of k < 0.85 ? [this.bed.gain] : [this.bed.gain, this.small.gain]) { p.cancelScheduledValues(t); p.setTargetAtTime(dip, t, 0.02); p.setTargetAtTime(1, t + 0.25 + 0.35 * Math.min(k, 2.5), 0.45 + 0.25 * Math.min(k, 2)); } this.last = t + 0.4 + 0.4 * k; this.low = dip; }
  }
  // the town's warning siren: two detuned horns that wind up, hold and run down
  siren(len = 11, pos = this.src) {
    if (!this.live || !this.roar) return; const ac = this.ac, t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.055, t + 1.6); g.gain.setValueAtTime(0.055, t + len - 3); g.gain.linearRampToValueAtTime(0, t + len); f.connect(g).connect(this.place(pos));
    for (const k of [1, 1.334]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150 * k, t); o.frequency.exponentialRampToValueAtTime(430 * k, t + 2.2); o.frequency.setValueAtTime(430 * k, t + len - 3.4); o.frequency.exponentialRampToValueAtTime(170 * k, t + len); o.connect(f); o.start(t); o.stop(t + len + 0.1); }
  }
  // water flashing to steam
  hiss(vol, dist, pos = this.src) {
    if (!this.live || !this.nb) return; const ac = this.ac, t = ac.currentTime + Math.min(4, dist * LAG), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.nb; s.playbackRate.value = 1.6; f.type = 'bandpass'; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(700, t + 1.6); f.Q.value = 0.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * vol * Math.min(1.3, 5 / (dist + 1.5)), t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); s.connect(f).connect(g).connect(this.place(pos)); s.start(t, Math.random() * 2, 2);
  }
  // the wave takes hold of the houses: sashes buzz in their frames, and the hard ones break glass
  rattle(vol, smash) {
    if (!this.live || !this.nb) return; const ac = this.ac, t = ac.currentTime, side = a => this.place([this.ear[0] + Math.cos(a), this.ear[1] + 0.1, this.ear[2] + Math.sin(a)]);
    for (let i = 0; i < 3; i++) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), a = ac.createGain(), o = ac.createOscillator(); s.buffer = this.nb; s.playbackRate.value = 3.2; f.type = 'bandpass'; f.frequency.value = 1900 + i * 1300; f.Q.value = 5; o.type = 'square'; o.frequency.value = 19 + i * 5.5; a.gain.value = 0.5; const od = ac.createGain(); od.gain.value = 0.5; o.connect(od).connect(a.gain);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(1.5 * vol, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1 + i * 0.3); s.connect(f).connect(a).connect(g).connect(side(i * 2.1 + 0.4)); s.loop = true; s.start(t, Math.random() * 2); s.stop(t + 1.9); o.start(t); o.stop(t + 1.9); }
    if (smash > 0) for (let i = 0; i < 9; i++) { const o = ac.createOscillator(), g = ac.createGain(), u = t + 0.04 + Math.random() ** 2 * 1.3, l = 0.08 + Math.random() * 0.22; o.type = 'triangle'; o.frequency.setValueAtTime(2300 + Math.random() * 5200, u); o.frequency.exponentialRampToValueAtTime(1700 + Math.random() * 2500, u + l); g.gain.setValueAtTime(0.0001, u); g.gain.exponentialRampToValueAtTime(0.05 * smash, u + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, u + l); o.connect(g).connect(side(Math.random() * 6.28)); o.start(u); o.stop(u + l + 0.02); }
  }
  update(s) {
    if (!this.ac || !this.roar) return; const t = this.ac.currentTime, near = Math.min(1.4, 6 / (s.dist + 1.5)), set = (p, v) => p.setTargetAtTime(clamp(v, 0, 4), t, 0.25);
    set(this.roar.g.gain, s.paused ? 0 : (0.05 + s.power * 0.20) * near); set(this.jet.g.gain, s.paused ? 0 : s.fountain * 0.075 * near); set(this.sea.g.gain, s.paused || s.dry ? 0 : (0.040 + 0.018 * Math.sin(t * 0.6)) * (s.shore ? 2.2 : 1) * (1 + (s.shore ? 1.6 : 0.9) * Math.min(1.4, s.swell || 0))); set(this.rain.g.gain, s.paused ? 0 : s.rain * (s.shore ? 0.09 : 0.05)); if (this.rum) set(this.rum.gain, s.paused ? 0 : s.tremor * 0.55 * near);
    if (this.tear) { set(this.tear.gain, s.paused ? 0 : 0.13 * smooth(0.42, 1.0, s.power) * Math.pow(near, 0.6)); this.dull.frequency.setTargetAtTime(9000 / (1 + s.dist * 0.22), t, 0.3); }
  }
}

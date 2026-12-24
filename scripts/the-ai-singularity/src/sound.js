// The mix. Every level is a function of film time, so a pause, a scrub or a replay always lands on the same sound.
import { key, smooth, smoother, clamp } from './common.js';
import { when, warp } from './warp.js';
import { BUILD } from './garage.js';
import { speedAt } from './film.js';

const LOOPS = ['tires', 'rain', 'idle', 'cruise', 'train', 'wind', 'glasshum', 'workshop', 'air', 'chord_low', 'chord_mid', 'chord_high', 'steps', 'fire', 'hooves', 'rail', 'halls', 'neon', 'paper', 'street1', 'street2', 'street3'];
const SHOTS = ['start', 'wiper', 'hands', 'switch', 'stone', 'flyer', 'rocket', 'lock', 'run'];
export const CUESFX = [['switch', 3.35, .9, 0], ['switch', 58.3, .5, 0], ['flyer', 109.9, .8, .2], ['rocket', 113.3, 1, 0], ['stone', 231.86, 1.1, -.25], ['lock', 649.35, 1, -.5], ['run', 662.5, .7, .1], ['wiper', 749.4, .9, 0]];
export const MUSIC = [{ f: 'night', t: -11, end: 262 }, { f: 'space', t: when(691.5), end: when(739.5) }, { f: 'drive', t: when(410.5), end: when(456) }, { f: 'reveal', t: when(564) - 33, end: when(564) + 89 }];
const db = x => Math.pow(10, x / 20);

/** Layer levels at film time T (linear), before ducking. */
export function levels(T) {
  const v = speedAt(T), o = {}; const cut = T >= 492 && T < 517 ? 0 : 1, gar = smooth(341, 347, T) * (1 - smooth(408.5, 412.5, T));
  const drive = clamp(v / 26), out = smooth(464, 468, T) * (1 - smooth(481, 485, T));
  const feel = T > 516 && T < 549 ? smooth(518, 530, T) : 1; o.tires = drive * db(-14) * (1 - .93 * smooth(445, 456, T)) * (1 - .4 * gar) * feel * (T > 516 && T < 541 ? .55 : 1); o.rain = db(-23) * (1 - .8 * gar) * (1 - .9 * smooth(445, 455, T)) * (T < 541 ? 1 : 0) * (1 - .6 * out);
  o.idle = db(-22) * (1 - smooth(4, 14, v)) * (1 - smooth(348.5, 351, T) * (1 - smooth(406, 409, T))) * (T < 541 || T > 625 ? 1 : 0); o.cruise = db(-12.5) * smooth(3, 13, v) * (1 + .6 * smooth(104, 108, T) * (1 - smooth(111, 114, T))) * (1 - .92 * smooth(444, 455, T)) * feel;
  o.workshop = db(-17) * smooth(357.6, 359.5, T) * (.6 + .4 * smooth(366, 378, T)) * (1 - smooth(379.5, 390, T)); o.air = db(-19) * smooth(544, 556, T) * (1 - smooth(620, 627, T));
  // the Light: nobody notices it in Chapter 2; in Chapter 6 it is the whole room
  const near = key(T, [138, 0], [150, .010], [190, .016], [265, .035], [330, .05], [357, .06], [386, .13], [409, .15], [430, .24], [441, .46], [449, .72], [456, .84], [464, .94], [474, 1.06], [480, .92], [484.6, .42], [488, .46], [491.9, .60]);
  const far = T >= 540 ? key(T, [541, 0], [549, .10], [566, .26], [580, .16], [620, .20], [625, .1], [632, 0]) : 0;
  const n = T < 540 ? near : far; o.chord_low = db(-5) * Math.pow(n, .8); o.chord_mid = db(-9) * Math.pow(n, 1.35); o.chord_high = db(-13) * Math.pow(n, 2.3);
  o.train = db(-4) * smoother(440, 455, T) * key(T, [440, 0], [453, .7], [458, .82], [474, 1.12], [480, .9], [484.8, .22], [492, .16]) * (T < 492 ? 1 : 0); o.wind = db(-13) * (smoother(441, 455, T) * (1 - .6 * smooth(480, 491, T)) * (T < 492 ? 1 : 0)); o.glasshum = db(-15) * smoother(442, 450, T) * (1 - smooth(459, 465, T) * .9) * (T < 492 ? 1 : 0) + db(-22) * smooth(484, 487, T) * (T < 492 ? 1 : 0);
  // before the car, and after it
  const foot = smooth(58.6, 60, T) * (1 - smooth(87.4, 88.4, T)), noCar = T < 3.4 || (T > 58.2 && T < 103.6) || (T >= 690 && T < 740) || (T >= 635 && T < 644.6) || (T >= 659.6 && T < 671.9) ? 0 : 1; for (const k of ['tires', 'cruise', 'idle', 'rain']) o[k] *= noCar; if (T < 60) o.idle *= smooth(3.6, 5, T);
  o.steps = db(-17) * foot; o.fire = db(-17) * foot * (.35 + .65 * Math.pow(.5 + .5 * Math.cos((T - 63.4) / 4.15 * 6.283), 2)); o.hooves = db(-14) * smooth(88.2, 89, T) * (1 - smooth(95, 95.8, T)); o.rail = db(-13) * smooth(95.6, 96.6, T) * (1 - smooth(103.2, 104, T));
  o.halls = db(-14) * smooth(136, 140, T) * (1 - smooth(154, 161, T)); o.neon = db(-20) * smooth(190.4, 191, T) * (1 - smooth(200, 203, T)) * (.4 + .6 * smooth(193, 199, T)); o.paper = db(-14) * smooth(238, 245, T) * (1 - smooth(259, 266, T));
  o.rain *= 1 - .75 * smooth(226, 228, T) * (1 - smooth(237, 239, T)); if (T > 266 && T < 322) o.rain = db(-15); if (T >= 740) { o.rain = db(-14) * smooth(740, 742, T) * (1 - .92 * smooth(751, 752.8, T)); o.idle = db(-24) * smooth(740, 742, T) * (1 - .9 * smooth(751, 752.8, T)); }
  o.street1 = db(-10) * smooth(634.6, 638, T) * (1 - smooth(643.4, 644.8, T)); o.street2 = db(-15) * smooth(645, 646.5, T) * (1 - smooth(658.8, 659.8, T)); o.street3 = db(-14) * smooth(659.6, 661, T) * (1 - smooth(670.6, 672, T));
  if (T >= 740) { const k = key(T, [741, .006], [752.6, .010], [753.8, .08], [756, .30], [758.4, .66], [761, .95], [764, 1.38]); o.chord_low = db(-5) * Math.pow(k, .8); o.chord_mid = db(-9) * Math.pow(k, 1.35); o.chord_high = db(-13) * Math.pow(k, 2.3); o.train = db(-3.5) * smooth(753.4, 761, T); o.glasshum = db(-19) * smooth(757.4, 761, T); }
  for (const k in o) o[k] *= cut; if (T >= 764.1 || T < .1) for (const k in o) o[k] = 0; return o;
}
export class Sound {
  constructor(base) { this.base = base; this.buf = {}; this.on = false; this.vol = 1; this.live = new Set(); this.started = new Set(); }
  async load(onP) { // fetch early, decode when a gesture has given us a context
    const f = [...LOOPS, ...SHOTS, ...MUSIC.map(m => m.f)]; let n = 0; this.raw = {}; await Promise.all(f.map(async k => { const r = await fetch(`${this.base}audio/${k}.mp3`); if (!r.ok) throw new Error('audio ' + k); this.raw[k] = await r.arrayBuffer(); onP && onP(++n / f.length); }));
  }
  async unlock() {
    if (this.ctx) { await this.ctx.resume(); return; } const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'playback', sampleRate: 48000 }); await c.resume();
    const lim = this.lim = c.createDynamicsCompressor(); lim.threshold.value = -4; lim.knee.value = 3; lim.ratio.value = 14; lim.attack.value = .003; lim.release.value = .18; this.master = c.createGain(); this.cut = c.createGain(); this.an = c.createAnalyser(); this.an.fftSize = 2048; this.cut.connect(this.master); this.master.connect(lim); lim.connect(this.an); this.an.connect(c.destination);
    this.bed = c.createGain(); this.mus = c.createGain(); const eq = c.createBiquadFilter(); eq.type = 'peaking'; eq.frequency.value = 900; eq.Q.value = .7; eq.gain.value = 0; this.eq = eq; this.bed.connect(this.cut); this.mus.connect(eq); eq.connect(this.cut); this.master.gain.value = this.vol;
    await Promise.all(Object.keys(this.raw).map(async k => { this.buf[k] = await c.decodeAudioData(this.raw[k]); })); this.raw = null;
    this.g = {}; for (const k of LOOPS) { const g = c.createGain(); g.gain.value = 0; const p = c.createStereoPanner(); const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; g.connect(lp); lp.connect(p); p.connect(this.bed); const s = c.createBufferSource(); s.buffer = this.buf[k]; s.loop = true; s.loopStart = .5; s.loopEnd = this.buf[k].duration - .5; s.connect(g); s.start(0, .5 + Math.random() * (k.startsWith('chord') ? 0 : 4)); this.g[k] = { g, p, lp, s }; } this.on = true;
  }
  now() { return this.ctx.currentTime; }
  setVol(v) { this.vol = v; if (this.master) this.master.gain.setTargetAtTime(v, this.now(), .03); }
  stopAll() { for (const n of this.live) { try { n.g.gain.cancelScheduledValues(0); n.g.gain.setTargetAtTime(0, this.now(), .012); n.s.stop(this.now() + .08); } catch { } } this.live.clear(); this.started.clear(); }
  _play(buf, dest, { off = 0, dur, gain = 1, when = 0, rate = 1, fade = .02, pan = 0, until }) { const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = rate; const w = c.currentTime + when; g.gain.setValueAtTime(0, w); g.gain.linearRampToValueAtTime(gain, w + fade); let d = dest; if (pan) { const p = c.createStereoPanner(); p.pan.value = pan; p.connect(dest); d = p; } s.connect(g); g.connect(d); s.start(w, off, dur); const n = { s, g }; this.live.add(n); s.onended = () => this.live.delete(n); return n; }
  /** Called every frame while the film runs. */
  frame(R, look = 0) {
    if (!this.on) return; const [T, rate] = warp(R); const c = this.ctx, t = c.currentTime, L = levels(T), v = speedAt(T) * rate; const silent = (T >= 492 && T < 516) || T >= 764.15; for (const [k, at, g, pan] of CUESFX) { const id = 'x' + at; if (!this.started.has(id) && T > at && T < at + .3) { this.started.add(id); this._play(this.buf[k], this.bed, { gain: g, pan }); } } if (!this.started.has('hands') && T > 350.4 && T < 351) { this.started.add('hands'); this._play(this.buf.hands, this.bed, { gain: .8, dur: 7.2, pan: -.25 }); }
    this.cut.gain.setTargetAtTime(silent ? 0 : 1, t, silent ? .0008 : .02); if (silent && (T < 764 ? T > 492.05 : T > 764.2)) this.cut.gain.setValueAtTime(0, t);
    
    for (const k of LOOPS) { const q = this.g[k]; q.g.gain.setTargetAtTime(L[k] || 0, t, .06); }
    const pitch = .74 + .62 * Math.pow(clamp(v / 92), .8); this.g.cruise.s.playbackRate.setTargetAtTime(pitch, t, .1); this.g.tires.s.playbackRate.setTargetAtTime(.86 + .3 * clamp(v / 90), t, .2);
    // it comes from behind, passes on the left, and goes ahead; turning the head turns it
    const az = T < 447 ? 0 : T < 462 ? -smooth(447, 458, T) : -1 + smooth(474, 490, T); const p = clamp(az * .72 * Math.cos(look) + .0, -1, 1); for (const k of ['train', 'wind', 'chord_mid', 'chord_high']) this.g[k].p.pan.setTargetAtTime(T < 510 ? p : 0, t, .15); const behind = T < 447 ? 1 : 0; this.g.chord_mid.lp.frequency.setTargetAtTime(T < 510 ? key(T, [138, 260], [335, 420], [415, 700], [441, 1600], [452, 9000]) : T >= 740 ? key(T, [740, 300], [753.5, 600], [757.5, 2600], [763, 9000]) : 12000, t, .1); this.g.train.lp.frequency.setTargetAtTime(key(T, [440, 180], [452, 1500], [470, 2600], [486, 700], [492, 300]), t, .1);
    for (const m of MUSIC) { const id = 'm' + m.f, b = this.buf[m.f]; if (!this.started.has(id) && R > m.t - .2 && R < Math.min(m.end, m.t + b.duration) - .1) { this.started.add(id); const off = Math.max(R - m.t, 0); const n = this._play(b, this.mus, { off, when: Math.max(m.t - R, 0), fade: off ? .25 : .01, gain: 0.0001 }); n.m = m; } } for (const n of this.live) if (n.m) n.g.gain.setTargetAtTime(musicLevel(n.m.f, T), t, .08);
    for (let i = 0; i < BUILD.length; i++) { const at = BUILD[i][1] - .15, id = 's' + i; if (!this.started.has(id) && T > at && T < at + .3) { this.started.add(id); this._play(this.buf.start, this.bed, { gain: db(-9 - i * .9), rate: Math.pow(2, Math.min(i * 1.6, 13) / 12), pan: clamp(-.3 + i * .08, -1, .3) }); } }
  }
  /** Free drive: only the car, the road and, far behind, the chord. */
  drive(v, q, look) { if (!this.on) return; const c = this.ctx, t = c.currentTime; c.state === 'suspended' && c.resume(); this.cut.gain.setTargetAtTime(1, t, .05); this.bed.gain.setTargetAtTime(1, t, .1); const L = { tires: clamp(v / 26) * db(-16), rain: db(-27), idle: db(-21) * (1 - smooth(4, 14, v)), cruise: db(-17) * smooth(3, 13, v), wind: db(-20) * smooth(35, 110, v), chord_low: db(-9) * q, chord_mid: db(-15) * q * q, chord_high: db(-24) * q * q * q }; for (const k in this.g) this.g[k].g.gain.setTargetAtTime(L[k] || 0, t, .12); this.g.cruise.s.playbackRate.setTargetAtTime(.74 + .8 * Math.pow(clamp(v / 118), .8), t, .1); this.g.tires.s.playbackRate.setTargetAtTime(.86 + .4 * clamp(v / 118), t, .2); }
  /** A recordable copy of exactly what the speakers get. */
  tap() { const d = this.ctx.createMediaStreamDestination(); this.an.connect(d); return d.stream; }
  /** RMS of the last block after the limiter, for tests. */
  level() { if (!this.an) return 0; const d = new Float32Array(2048); this.an.getFloatTimeDomainData(d); let s = 0; for (const x of d) s += x * x; return Math.sqrt(s / d.length); }
}
function musicLevel(f, T) { if (f === 'night') return db(-3.5) * smooth(3.6, 8, T) * (1 - smooth(338, 347, T)) * (1 - .55 * smooth(318, 333, T)); if (f === 'space') return db(-3); if (f === 'drive') return db(-3) * smooth(411, 424, T) * (.55 + .45 * smooth(424, 440, T)) * (1 - smooth(443, 452.5, T)); if (f === 'reveal') return db(-1.5) * smooth(533, 545, T) * (1 - .35 * smooth(626, 632, T)) * (1 - smooth(640, 652, T)); return 0; }

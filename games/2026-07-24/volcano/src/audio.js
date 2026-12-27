// Recorded layers from the first Volcano, plus synthesised roar, sea, glass and crackle. Everything that comes from a place is heard from that place.
import { clamp, norm, sub } from './gpu.js';
const FILES = ['rumble', 'blast', 'rockfall', 'thunder', 'surge'];
export const LAG = 0.36; // seconds per kilometre, the pace of the pressure wave you can see. Real sound takes eight times as long
export class Sound {
  constructor() { this.on = true; this.buf = {}; this.ear = [0, 1, 9]; this.src = [0, 2, 0]; this.air = 1; this.raw = Promise.all(FILES.map(k => fetch(`assets/audio/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).then(b => [k, b]).catch(() => [k, null]))); }
  async start(simple = false) {
    if (this.ac) { this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ac = this.ac = new AC(); this.model = simple ? 'equalpower' : 'HRTF';
    this.out = ac.createGain(); this.out.gain.value = this.on ? 0.85 : 0; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5;
    // what the world does to every sound: nothing here, muffled in thin air, and on an airless moon only what comes up through the ground
    this.world = ac.createBiquadFilter(); this.world.type = 'lowpass'; this.world.Q.value = 0.3; this.boost = ac.createGain(); this.out.connect(this.world).connect(this.boost).connect(cp).connect(ac.destination); this.setAir(this.air);
    const len = ac.sampleRate * 4, nb = ac.createBuffer(1, len, ac.sampleRate), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < len; i++) { b = (b + (Math.random() * 2 - 1) * 0.06) / 1.02; d[i] = b * 6; }
    this.nb = nb; this.vent = this.place(this.src); const body = ac.createGain(); body.gain.value = 0.4; body.connect(this.out); const both = g => { g.connect(this.vent); g.connect(body); }; // low sound has little direction, so part of it stays all round you
    const layer = (type, f, q, placed) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = 0.8 + Math.random() * 0.4; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl).connect(g); if (placed) both(g); else g.connect(this.out); s.start(0, Math.random() * 3); return { g, fl }; };
    this.roar = layer('lowpass', 210, 0.4, true); this.jet = layer('bandpass', 760, 0.5, true); this.sea = layer('bandpass', 420, 0.35); this.rain = layer('highpass', 2600, 0.2);
    for (const [k, r] of await this.raw) if (r) try { this.buf[k] = await ac.decodeAudioData(r.slice(0)); } catch { /* layer stays silent */ }
    if (this.buf.rumble) { const s = ac.createBufferSource(); s.buffer = this.buf.rumble; s.loop = true; s.playbackRate.value = 0.72; this.rum = ac.createGain(); this.rum.gain.value = 0; s.connect(this.rum); both(this.rum); s.start(); }
  }
  get live() { return this.ac && this.ac.state === 'running'; }
  toggle(v) { this.on = v; if (this.out) this.out.gain.setTargetAtTime(v ? 0.85 : 0, this.ac.currentTime, 0.08); }
  setAir(a) { this.air = a; if (!this.world) return; const t = this.ac.currentTime; this.world.frequency.setTargetAtTime(a > 0.5 ? 20000 : a > 0 ? 1500 : 150, t, 0.1); this.boost.gain.setTargetAtTime(a > 0.5 ? 1 : a > 0 ? 1.15 : 1.9, t, 0.1); }
  // a point in the world that sound comes from. Loudness with distance is worked out in play()
  place(p) { const n = this.ac.createPanner(); n.panningModel = this.model; n.distanceModel = 'linear'; n.rolloffFactor = 0; this.put(n, p); n.connect(this.out); return n; }
  put(n, p) { const v = norm(sub(p, this.ear)); if (n.positionX) { n.positionX.value = v[0]; n.positionY.value = v[1]; n.positionZ.value = v[2]; } else n.setPosition(...v); }
  // where you are and which way you face. The ear stays at the origin and sounds are placed by direction, so kilometres never upset the panner
  hear(eye, target, src) {
    this.ear = eye; this.src = src; if (!this.live) return; const l = this.ac.listener, f = norm(sub(target, eye)); if (Math.abs(f[1]) > 0.98) return;
    if (l.forwardX) { l.forwardX.value = f[0]; l.forwardY.value = f[1]; l.forwardZ.value = f[2]; l.upX.value = 0; l.upY.value = 1; l.upZ.value = 0; } else l.setOrientation(...f, 0, 1, 0); if (this.vent) this.put(this.vent, src);
  }
  // sound travels: distant blasts arrive late, duller and quieter
  play(k, vol = 1, rate = 1, dist = 6, pos = this.src, delay = Math.min(5.5, dist * LAG)) {
    if (!this.live || !this.buf[k]) return; const ac = this.ac, s = ac.createBufferSource(); s.buffer = this.buf[k]; s.playbackRate.value = rate; if (this.air === 0) delay = Math.min(delay, 0.4);
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 14000 / (1 + dist * 0.55); const g = ac.createGain(); g.gain.value = vol * Math.min(1.3, 5 / (dist + 1.5)); s.connect(f).connect(g).connect(this.place(pos)); s.start(ac.currentTime + delay);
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
    set(this.roar.g.gain, s.paused ? 0 : (0.05 + s.power * 0.5) * near); set(this.jet.g.gain, s.paused ? 0 : s.fountain * 0.11 * near); set(this.sea.g.gain, s.paused || s.dry ? 0 : (0.045 + 0.03 * Math.sin(t * 0.6)) * (s.shore ? 2.2 : 1) * (1 + 3 * Math.min(1.4, s.swell || 0))); set(this.rain.g.gain, s.paused ? 0 : s.rain * (s.shore ? 0.09 : 0.05)); if (this.rum) set(this.rum.gain, s.paused ? 0 : s.tremor * 0.75 * near);
  }
}

// Recorded layers from the first Volcano, plus synthesised roar, sea and crackle.
const FILES = ['rumble', 'blast', 'rockfall', 'thunder', 'surge'];
export class Sound {
  constructor() { this.on = true; this.buf = {}; this.raw = Promise.all(FILES.map(k => fetch(`assets/audio/${k}.mp3`).then(r => r.ok ? r.arrayBuffer() : null).then(b => [k, b]).catch(() => [k, null]))); }
  async start() {
    if (this.ac) { this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ac = this.ac = new AC();
    this.out = ac.createGain(); this.out.gain.value = this.on ? 0.85 : 0; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; this.out.connect(cp).connect(ac.destination);
    const len = ac.sampleRate * 4, nb = ac.createBuffer(1, len, ac.sampleRate), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < len; i++) { b = (b + (Math.random() * 2 - 1) * 0.06) / 1.02; d[i] = b * 6; }
    this.nb = nb; const layer = (type, f, q) => { const s = ac.createBufferSource(); s.buffer = nb; s.loop = true; s.playbackRate.value = 0.8 + Math.random() * 0.4; const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(fl).connect(g).connect(this.out); s.start(0, Math.random() * 3); return { g, fl }; };
    this.roar = layer('lowpass', 210, 0.4); this.jet = layer('bandpass', 760, 0.5); this.sea = layer('bandpass', 420, 0.35); this.rain = layer('highpass', 2600, 0.2);
    for (const [k, r] of await this.raw) if (r) try { this.buf[k] = await ac.decodeAudioData(r.slice(0)); } catch { /* layer stays silent */ }
    if (this.buf.rumble) { const s = ac.createBufferSource(); s.buffer = this.buf.rumble; s.loop = true; s.playbackRate.value = 0.72; this.rum = ac.createGain(); this.rum.gain.value = 0; s.connect(this.rum).connect(this.out); s.start(); }
  }
  toggle(v) { this.on = v; if (this.out) this.out.gain.setTargetAtTime(v ? 0.85 : 0, this.ac.currentTime, 0.08); }
  // sound travels: distant blasts arrive late, duller and quieter
  play(k, vol = 1, rate = 1, dist = 6) {
    if (!this.ac || !this.buf[k] || this.ac.state !== 'running') return; const ac = this.ac, s = ac.createBufferSource(); s.buffer = this.buf[k]; s.playbackRate.value = rate;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 14000 / (1 + dist * 0.55); const g = ac.createGain(); g.gain.value = vol * Math.min(1.3, 5 / (dist + 1.5)); s.connect(f).connect(g).connect(this.out); s.start(ac.currentTime + dist * 0.16);
  }
  // the town's warning siren: two detuned horns that wind up, hold and run down
  siren(len = 11) {
    if (!this.ac || !this.roar || this.ac.state !== 'running') return; const ac = this.ac, t = ac.currentTime, g = ac.createGain(), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.055, t + 1.6); g.gain.setValueAtTime(0.055, t + len - 3); g.gain.linearRampToValueAtTime(0, t + len); f.connect(g).connect(this.out);
    for (const k of [1, 1.334]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(150 * k, t); o.frequency.exponentialRampToValueAtTime(430 * k, t + 2.2); o.frequency.setValueAtTime(430 * k, t + len - 3.4); o.frequency.exponentialRampToValueAtTime(170 * k, t + len); o.connect(f); o.start(t); o.stop(t + len + 0.1); }
  }
  // water flashing to steam
  hiss(vol, dist) {
    if (!this.ac || !this.nb || this.ac.state !== 'running') return; const ac = this.ac, t = ac.currentTime + dist * 0.16, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = this.nb; s.playbackRate.value = 1.6; f.type = 'bandpass'; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(700, t + 1.6); f.Q.value = 0.4;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * vol * Math.min(1.3, 5 / (dist + 1.5)), t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); s.connect(f).connect(g).connect(this.out); s.start(t, Math.random() * 2, 2);
  }
  update(s) {
    if (!this.ac || !this.roar) return; const t = this.ac.currentTime, near = Math.min(1.4, 6 / (s.dist + 1.5)), set = (p, v) => p.setTargetAtTime(v, t, 0.25);
    set(this.roar.g.gain, s.paused ? 0 : (0.05 + s.power * 0.5) * near); set(this.jet.g.gain, s.paused ? 0 : s.fountain * 0.11 * near); set(this.sea.g.gain, s.paused ? 0 : (0.045 + 0.03 * Math.sin(t * 0.6)) * (s.shore ? 2.2 : 1)); set(this.rain.g.gain, s.paused ? 0 : s.rain * (s.shore ? 0.09 : 0.05)); if (this.rum) set(this.rum.gain, s.paused ? 0 : s.tremor * 0.75 * near);
  }
}

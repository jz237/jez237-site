// Audio: effects are positioned in 3D (Web Audio panners with the listener on the camera) so pick strikes,
// blasts, bats and geysers sit where they happen; footsteps and climbing are quiet low one-shots. Ambient beds
// (each depth's cave air, a burning flare) follow the action. Voices duck the music and only one plays at a time;
// the old prospector speaks RARELY (key moments only) and can be switched off. Music loops with a crossfade.
// All effects, music and voice lines are ElevenLabs renders (scripts/gold-digger/gen_audio.py + process_audio.py).
const SFX = ['pebble', 'rustle', 'tinkle', 'potbreak', 'dig', 'rubble', 'woodknock', 'clang', 'roll', 'splinter', 'timber', 'topple', 'step', 'land', 'jump', 'climb', 'hurt', 'death', 'splash', 'swim', 'swing', 'pick', 'rockbreak', 'ore', 'hitflesh', 'gold', 'gem', 'bigloot',
  'oil', 'heart', 'life', 'key', 'door', 'relic', 'fossil', 'chest', 'throw', 'fuse', 'boom', 'boomfar', 'debris', 'flare', 'flareloop', 'lamp', 'crack', 'stalfall',
  'crumble', 'rumble', 'geyserwarn', 'geyser', 'burn', 'lift', 'liftstop', 'cart', 'cartstop', 'bat', 'batdie', 'shade', 'shadefade', 'crawler', 'crawldie', 'eel', 'growl',
  'bossroar', 'bosshit', 'bossdie', 'slam', 'burrow', 'wings', 'screech', 'beam', 'shatter', 'surge', 'magma', 'checkpoint', 'discover', 'journal', 'upgrade', 'medal',
  'uimove', 'uiok', 'uiback', 'rewind', 'slowmo', 'warn', 'amb1', 'amb2', 'amb3', 'amb4', 'amb5', 'waterfall'];
const VOICE = ['begin', 'd2', 'd3', 'd4', 'd5', 'deep', 'boss', 'bossdown', 'wonder', 'relic', 'lowoil', 'lastlife', 'gameover', 'newrecord', 'champion'];
export const MUSIC = new Set(['title', 'd1', 'd2', 'd3', 'd4', 'd5', 'deep', 'boss', 'clear', 'over', 'discover']);
const V = '?v=28';

export class Audio {
  constructor(base) {
    this.base = base;
    this.ctx = null;
    this.buf = new Map();
    this.vol = { master: 0.9, music: 0.5, sfx: 0.9, voice: 1 };
    this.music = null; this.musicName = null;
    this.speaking = 0; this.voiceQ = []; this.lastPlay = new Map();
    this.rate = 1; this.loading = null; this.loops = new Map(); this.beds = new Map();
  }

  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC({ latencyHint: 'interactive' });
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -12; this.comp.ratio.value = 4; this.comp.attack.value = 0.004; this.comp.release.value = 0.22;
    this.master.connect(this.comp).connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.musicFilter = ctx.createBiquadFilter(); this.musicFilter.type = 'lowpass'; this.musicFilter.frequency.value = 20000;
    this.duck = ctx.createGain();
    this.musicBus.connect(this.musicFilter).connect(this.duck).connect(this.master);
    this.sfxBus = ctx.createGain(); this.sfxBus.connect(this.master);
    this.voiceBus = ctx.createGain(); this.voiceBus.connect(this.master);
    this.applyVolumes();
    this.loading = this.loadAll();
  }
  applyVolumes() {
    if (!this.ctx) return;
    this.master.gain.value = this.vol.master; this.musicBus.gain.value = this.vol.music;
    this.sfxBus.gain.value = this.vol.sfx; this.voiceBus.gain.value = this.vol.voice;
  }
  async load(name, url) {
    if (this.buf.has(name)) return this.buf.get(name);
    try {
      const r = await fetch(url);
      if (!r.ok) return null;
      const b = await this.ctx.decodeAudioData(await r.arrayBuffer());
      this.buf.set(name, b);
      return b;
    } catch { return null; }
  }
  // the dog is synthesised: a throat (a falling buzz) through a mouth (two moving resonances) with some breath in it
  voiceDog() {
    const sr = this.ctx.sampleRate, mk = (name, len, f) => { const b = this.ctx.createBuffer(1, Math.ceil(sr * len), sr), d = b.getChannelData(0); f(d, sr); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= 0.85 / (m || 1); this.buf.set(name, b); };
    const throat = (d, i0, n, pitch, env, f1, f2, breath) => {
      let ph = 0, a1 = 0, a2 = 0, b1 = 0, b2 = 0, r = 1234567;
      for (let i = 0; i < n && i0 + i < d.length; i++) {
        const u = i / n; ph += pitch(u) / sr; ph -= Math.floor(ph); r = (r * 16807) % 2147483647; const src = (1 - 2 * ph) * (ph < 0.5 ? 1 : 0.55) + (r / 1073741823.5 - 1) * breath;
        const res = (x1, x2, f, q) => { const w = 2 * Math.PI * f / sr, k = Math.exp(-w / (2 * q)); return [2 * k * Math.cos(w), -k * k]; };
        const [p, q] = res(0, 0, f1(u), 3.2), y1 = src + p * a1 + q * a2; a2 = a1; a1 = y1; const [p2, q3] = res(0, 0, f2(u), 5), y2 = src + p2 * b1 + q3 * b2; b2 = b1; b1 = y2;
        d[i0 + i] += Math.tanh((y1 * 0.22 + y2 * 0.12) * 1.6) * env(u);
      }
    };
    const woof = (d, at, k) => throat(d, Math.floor(at * sr), Math.floor(0.17 * sr), (u) => k * (190 + 260 * Math.sin(Math.PI * Math.min(1, u * 1.5 + 0.18))), (u) => Math.min(1, u * 22) * (1 - u) ** 1.6, (u) => 520 + 620 * Math.sin(Math.PI * Math.min(1, u * 1.3)), (u) => 1500 + 500 * Math.sin(Math.PI * u), 0.5);
    mk('bark', 0.5, (d) => { woof(d, 0, 1.05); woof(d, 0.25, 0.98); }); mk('bark1', 0.2, (d) => woof(d, 0, 1.1));
    mk('growl', 0.95, (d) => throat(d, 0, d.length, (u) => 78 + 9 * Math.sin(u * 40), (u) => Math.min(1, u * 5) * Math.min(1, (1 - u) * 4) * (0.65 + 0.35 * Math.sin(u * 150)), () => 430, () => 1050, 0.9));
    mk('whine', 0.6, (d) => throat(d, 0, d.length, (u) => 620 + 330 * Math.sin(Math.PI * u) + 14 * Math.sin(u * 60), (u) => Math.min(1, u * 8) * (1 - u), () => 950, () => 1900, 0.06));
  }
  // the dragon and the rope, made the same way: a snore (in, and out), a snort, a breath of fire, and the hook's line paying out
  voiceDragon() {
    const sr = this.ctx.sampleRate, noise = (() => { let r = 7654321; return () => (r = (r * 16807) % 2147483647) / 1073741823.5 - 1; })();
    const mk = (name, len, amp, f) => { const b = this.ctx.createBuffer(1, Math.ceil(sr * len), sr), d = b.getChannelData(0); f(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); for (let i = 0; i < d.length; i++) d[i] *= amp / (m || 1); this.buf.set(name, b); };
    // src(u, t) through two resonances that may move
    const pipe = (d, src, f1, q1, f2, q2, mix, env) => { let a1 = 0, a2 = 0, b1 = 0, b2 = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length, s = src(u, i / sr), w1 = 2 * Math.PI * f1(u) / sr, k1 = Math.exp(-w1 / (2 * q1)), w2 = 2 * Math.PI * f2(u) / sr, k2 = Math.exp(-w2 / (2 * q2)), g1 = 1 - k1, g2 = 1 - k2; const y1 = s * g1 + 2 * k1 * Math.cos(w1) * a1 - k1 * k1 * a2; a2 = a1; a1 = y1; const y2 = s * g2 + 2 * k2 * Math.cos(w2) * b1 - k2 * k2 * b2; b2 = b1; b1 = y2; d[i] = Math.tanh((y1 + y2 * mix) * 2.2) * env(u); } };
    const flap = (t, f) => { const p = (t * f) % 1; return Math.exp(-p * 7); };
    mk('snore', 2.5, 0.8, (d) => pipe(d, (u, t) => (u < 0.46 ? flap(t, 27 + 5 * Math.sin(u * 9)) * (1.1 + noise() * 0.9) : noise() * 0.45), (u) => (u < 0.46 ? 118 + u * 90 : 260 - u * 90), 2.2, (u) => (u < 0.46 ? 420 + u * 380 : 760), 2.5, 0.55, (u) => (u < 0.46 ? Math.sin(Math.PI * u / 0.46) ** 0.8 : 0.6 * Math.sin(Math.PI * (u - 0.46) / 0.54) ** 1.4)));
    mk('snort', 0.75, 0.9, (d) => pipe(d, (u, t) => noise() + flap(t, 46) * 0.8, (u) => 300 - u * 130, 1.6, (u) => 1250 - u * 600, 1.8, 0.7, (u) => Math.min(1, u * 26) * (1 - u) ** 1.7));
    mk('flame', 1.55, 0.95, (d) => { let slow = 0; pipe(d, (u, t) => { slow += (noise() - slow) * 0.0035; return noise() * (0.75 + slow * 9); }, (u) => 130 + 60 * Math.sin(u * 5), 0.9, (u) => 620 + 700 * Math.sin(Math.PI * Math.min(1, u * 1.4)), 0.8, 0.8, (u) => Math.min(1, u * 9) * Math.min(1, (1 - u) * 3.2)); });
    mk('zip', 0.34, 0.7, (d) => pipe(d, (u, t) => flap(t, 60 + u * 150) + noise() * 0.25, (u) => 900 + u * 1100, 4, (u) => 2300 + u * 1700, 5, 0.7, (u) => Math.min(1, u * 18) * (1 - u) ** 0.8));
  }
  // the Big Drill: the bit in rock, the engine ticking over and the steam jets, three loops whose ends meet
  voiceDrill() {
    const sr = this.ctx.sampleRate, mk = (name, len, amp, f) => { const n = Math.floor(sr * len), x = Math.floor(sr * 0.12), t = new Float32Array(n + x); f(t); const b = this.ctx.createBuffer(1, n, sr), d = b.getChannelData(0); let m = 0; for (let i = 0; i < n; i++) { d[i] = i < x ? t[i] * (i / x) + t[n + i] * (1 - i / x) : t[i]; m = Math.max(m, Math.abs(d[i])); } for (let i = 0; i < n; i++) d[i] *= amp / (m || 1); this.buf.set(name, b); };
    let r = 24681357; const noise = () => (r = (r * 16807) % 2147483647) / 1073741823.5 - 1, low = (f) => { let a = 0; const k = 1 - Math.exp(-2 * Math.PI * f / sr); return (v) => (a += (v - a) * k); };
    mk('grind', 1.5, 0.8, (d) => { const a = low(900), b = low(170), c = low(2600); for (let i = 0; i < d.length; i++) { const t = i / sr, tooth = Math.exp(-((t * 34) % 1) * 5), turn = 0.7 + 0.3 * Math.sin(t * 2 * Math.PI * 4), n = noise(); d[i] = Math.tanh((a(n * tooth) * 2.2 + b(n) * 2.4 + (c(n) - a(0)) * 0.25 * tooth) * turn * 1.7); } });
    mk('chug', 1.2, 0.8, (d) => { const a = low(420), b = low(120); for (let i = 0; i < d.length; i++) { const t = i / sr, p = (t * 5) % 1, k = Math.exp(-p * 9) * (Math.floor(t * 5) % 2 ? 0.7 : 1), n = noise(); d[i] = a(n * k) * 1.8 + b(n * k) * 3 + Math.sin(2 * Math.PI * 55 * t) * k * 0.35; } });
    mk('jet', 1.4, 0.7, (d) => { const a = low(3200), b = low(500), c = low(9); for (let i = 0; i < d.length; i++) { const n = noise(), w = 1 + c(noise()) * 6; d[i] = ((a(n) - b(n) * 0.7) * 0.9 + b(n) * 0.5) * w; } });
  }
  async loadAll() {
    try { this.voiceDog(); this.voiceDragon(); this.voiceDrill(); } catch (e) { console.warn('voices', e); }
    const jobs = [];
    for (const n of SFX) jobs.push([n, `${this.base}audio/${n}.mp3${V}`]);
    for (const n of VOICE) jobs.push(['v_' + n, `${this.base}voice/v_${n}.mp3${V}`]);
    let i = 0;
    const worker = async () => { while (i < jobs.length) { const j = jobs[i++]; await this.load(j[0], j[1]); } };
    await Promise.all([worker(), worker(), worker(), worker(), worker(), worker()]);
  }

  // the listener rides on the camera
  setListener(cam) {
    if (!this.ctx) return;
    const L = this.ctx.listener, p = cam.position, t = this.ctx.currentTime;
    const f = _f.set(0, 0, -1).applyQuaternion(cam.quaternion), u = _u.set(0, 1, 0).applyQuaternion(cam.quaternion);
    if (L.positionX) {
      L.positionX.setTargetAtTime(p.x, t, 0.03); L.positionY.setTargetAtTime(p.y, t, 0.03); L.positionZ.setTargetAtTime(p.z, t, 0.03);
      L.forwardX.value = f.x; L.forwardY.value = f.y; L.forwardZ.value = f.z; L.upX.value = u.x; L.upY.value = u.y; L.upZ.value = u.z;
    } else { L.setPosition(p.x, p.y, p.z); L.setOrientation(f.x, f.y, f.z, u.x, u.y, u.z); }
  }
  panner(x, y, z) {
    const p = this.ctx.createPanner();
    p.panningModel = 'equalpower'; p.distanceModel = 'inverse'; p.refDistance = 16; p.rolloffFactor = 0.9; p.maxDistance = 400;
    if (p.positionX) { p.positionX.value = x; p.positionY.value = y; p.positionZ.value = z || 0; } else p.setPosition(x, y, z || 0);
    return p;
  }

  // o: { x, y, z } position, vol, rate, vary, gap, loop, bus
  play(name, o = {}) {
    if (!this.ctx) return null;
    const b = this.buf.get(name);
    if (!b) return null;
    const now = this.ctx.currentTime;
    const gap = o.gap ?? 0.03, last = this.lastPlay.get(name) || 0;
    if (now - last < gap) return null;
    this.lastPlay.set(name, now);
    const src = this.ctx.createBufferSource();
    src.buffer = b;
    src.playbackRate.value = (o.rate ?? 1) * (1 + (Math.random() - 0.5) * (o.vary ?? 0.08)) * (o.noSlow ? 1 : this.rate);
    const g = this.ctx.createGain();
    g.gain.value = o.vol ?? 1;
    let node = src.connect(g);
    let pan = null;
    if (o.x !== undefined) { pan = this.panner(o.x, o.y ?? 1, o.z ?? 0); node = node.connect(pan); }
    node.connect(o.bus === 'voice' ? this.voiceBus : this.sfxBus);
    if (o.loop) src.loop = true;
    src.start(now + (o.delay || 0));
    return { src, gain: g, pan };
  }
  // a positioned loop that can be moved and re-pitched every frame
  loop(key, name, vol = 0.4) {
    if (!this.ctx) return null;
    let h = this.loops.get(key);
    if (h) return h;
    h = this.play(name, { loop: true, vol: 0, vary: 0, gap: 0, x: 0, y: 0, z: 0 });
    if (!h) return null;
    h.base = vol;
    this.loops.set(key, h);
    return h;
  }
  setLoop(key, x, y, z, vol, rate) {
    const h = this.loops.get(key);
    if (!h) return;
    const t = this.ctx.currentTime;
    h.gain.gain.setTargetAtTime(vol * h.base, t, 0.08);
    if (rate) h.src.playbackRate.setTargetAtTime(rate * this.rate, t, 0.1);
    if (h.pan.positionX) { h.pan.positionX.setTargetAtTime(x, t, 0.03); h.pan.positionY.setTargetAtTime(y, t, 0.03); h.pan.positionZ.setTargetAtTime(z, t, 0.03); }
  }
  // a non-positional ambient bed (wind, surf, dive rush) whose level is driven every frame
  bed(key, name) {
    if (!this.ctx) return null;
    let h = this.beds.get(key);
    if (h && h.name === name) return h;
    if (h) { const t = this.ctx.currentTime; h.gain.gain.cancelScheduledValues(t); h.gain.gain.setTargetAtTime(0, t, 0.4); h.src.stop(t + 2.5); this.beds.delete(key); }   // another place, another air
    const b = this.buf.get(name);
    if (!b) return null;
    const src = this.ctx.createBufferSource(); src.buffer = b; src.loop = true;
    src.loopStart = 0; src.loopEnd = b.duration;
    const g = this.ctx.createGain(); g.gain.value = 0;
    src.connect(g).connect(this.sfxBus);
    src.start(this.ctx.currentTime, Math.random() * b.duration);
    h = { src, gain: g, name };
    this.beds.set(key, h);
    return h;
  }
  setBed(key, name, vol, rate = 1) {
    const h = this.bed(key, name);
    (this.want ||= {})[key] = name; if (!h) { if (this.loading && !this.buf.has(name)) this.loading.then(() => { if (this.want[key] === name && this.buf.has(name)) this.setBed(key, name, vol, rate); }); return; }
    const t = this.ctx.currentTime;
    h.gain.gain.setTargetAtTime(vol, t, 0.25);
    h.src.playbackRate.setTargetAtTime(rate * this.rate, t, 0.3);
  }
  stopLoops() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    for (const h of this.loops.values()) { h.gain.gain.setTargetAtTime(0, t, 0.1); h.src.stop(t + 0.5); }
    this.loops.clear();
  }

  // narration: one line at a time, music ducks underneath
  say(name, o = {}) {
    if (!this.ctx || !this.buf.has(name)) return false;
    const now = this.ctx.currentTime;
    if (this.speaking > now + 0.1) { if (o.priority) this.voiceQ = [{ name, o }]; return false; }
    const b = this.buf.get(name), start = now + (o.delay || 0);
    this.line = this.play(name, { bus: 'voice', vary: 0, noSlow: true, vol: o.vol ?? 1, gap: 0, delay: o.delay });
    this.speaking = start + b.duration;
    const d = this.duck.gain;
    d.cancelScheduledValues(now);
    d.setTargetAtTime(0.42, start, 0.05);
    d.setTargetAtTime(1, this.speaking + 0.1, 0.25);
    clearTimeout(this.qTimer);
    this.qTimer = setTimeout(() => { const n = this.voiceQ.shift(); if (n) this.say(n.name, n.o); }, (this.speaking - now) * 1000 + 120);
    return true;
  }
  hush() {
    this.voiceQ = []; clearTimeout(this.qTimer);
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    try { if (this.line) this.line.src.stop(); } catch { /* ended */ }
    this.line = null; this.speaking = 0;
    this.duck.gain.cancelScheduledValues(now); this.duck.gain.setTargetAtTime(1, now, 0.2);
  }

  async playMusic(name, fade = 1.5) {
    if (!this.ctx || this.musicName === name || !MUSIC.has(name)) return;
    this.musicName = name;
    const b = await this.load('music_' + name, `${this.base}music/${name}.mp3${V}`);
    if (!b || this.musicName !== name) return;
    this.stopMusic(fade);
    const m = { name, b, voices: [], stop: false };
    this.music = m;
    const XF = 3;
    const schedule = (when) => {
      if (m.stop) return;
      const src = this.ctx.createBufferSource();
      src.buffer = b; src.playbackRate.value = this.rate;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0, when);
      g.gain.linearRampToValueAtTime(1, when + (m.voices.length ? XF : fade));
      src.connect(g).connect(this.musicBus);
      src.start(when);
      const dur = b.duration / this.rate;
      g.gain.setValueAtTime(1, when + dur - XF);
      g.gain.linearRampToValueAtTime(0, when + dur);
      src.stop(when + dur + 0.1);
      m.voices.push({ src, g });
      if (m.voices.length > 3) m.voices.shift();
      m.timer = setTimeout(() => schedule(when + dur - XF), Math.max(0, (when + dur - XF - this.ctx.currentTime - 1) * 1000));
    };
    schedule(this.ctx.currentTime + 0.05);
  }
  stopMusic(fade = 1) {
    const m = this.music;
    if (!m) return;
    m.stop = true; clearTimeout(m.timer);
    const now = this.ctx.currentTime;
    for (const v of m.voices) {
      try { v.g.gain.cancelScheduledValues(now); v.g.gain.setValueAtTime(v.g.gain.value, now); v.g.gain.linearRampToValueAtTime(0, now + fade); v.src.stop(now + fade + 0.05); } catch { /* stopped */ }
    }
    this.music = null;
    if (!fade) this.musicName = null;
  }
  sting(name) {
    if (!this.ctx || !MUSIC.has(name)) return;
    this.musicName = null;
    this.stopMusic(0.6);
    this.load('music_' + name, `${this.base}music/${name}.mp3${V}`).then((b) => {
      if (!b) return;
      const src = this.ctx.createBufferSource(); src.buffer = b;
      src.connect(this.musicBus); src.start();
    });
  }
  // a short sting over the music (the music ducks under it)
  overlay(name, vol = 0.9) {
    if (!this.ctx || !MUSIC.has(name)) return;
    this.load('music_' + name, `${this.base}music/${name}.mp3${V}`).then((b) => {
      if (!b) return;
      const src = this.ctx.createBufferSource(); src.buffer = b;
      const g = this.ctx.createGain(); g.gain.value = vol;
      src.connect(g).connect(this.voiceBus); src.start();
      const now = this.ctx.currentTime, d = this.duck.gain;
      d.cancelScheduledValues(now); d.setTargetAtTime(0.35, now, 0.08); d.setTargetAtTime(1, now + b.duration * 0.8, 0.5);
    });
  }
  setRate(r) {
    if (!this.ctx || Math.abs(r - this.rate) < 0.01) return;
    this.rate = r;
    const now = this.ctx.currentTime;
    if (this.music) for (const v of this.music.voices) v.src.playbackRate.setTargetAtTime(r, now, 0.12);
    this.musicFilter.frequency.setTargetAtTime(r < 0.9 ? 900 + r * 3000 : 20000, now, 0.1);
  }
  muffle(on) { if (this.ctx) this.musicFilter.frequency.setTargetAtTime(on ? 700 : 20000, this.ctx.currentTime, 0.15); }
}
const _f = { x: 0, y: 0, z: 0, set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }, applyQuaternion(q) { const { x, y, z } = this, qx = q.x, qy = q.y, qz = q.z, qw = q.w; const ix = qw * x + qy * z - qz * y, iy = qw * y + qz * x - qx * z, iz = qw * z + qx * y - qy * x, iw = -qx * x - qy * y - qz * z; this.x = ix * qw + iw * -qx + iy * -qz - iz * -qy; this.y = iy * qw + iw * -qy + iz * -qx - ix * -qz; this.z = iz * qw + iw * -qz + ix * -qy - iy * -qx; return this; } };
const _u = { ..._f };
_u.set = _f.set; _u.applyQuaternion = _f.applyQuaternion;

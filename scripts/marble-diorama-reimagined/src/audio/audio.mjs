// GameAudio: music, ambience, announcer, impacts and the rolling marble.
// Nothing here may ever throw into, or block, the game: files load in the background and every sound has a
// synthesized stand-in (src/audio/synth.mjs) until, or in case, its file does not arrive.
import { SYNTH_KEYS, synthOneShot, noiseLoop, grainLoop, roomImpulse, synthMusic } from './synth.mjs';
import { Score, bell } from './score.mjs';

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const semis = (n) => 2 ** (n / 12);

// ---------------------------------------------------------------- worlds and materials
const SLOTS = ['floor', 'floor2', 'ramp', 'channel', 'wall', 'rail', 'side', 'accent', 'metal', 'glass', 'ice', 'sticky', 'bouncy'];
const family = (base, over = {}) => ({ ...Object.fromEntries(SLOTS.map((s) => [s, base])), metal: 'metal', glass: 'glass', ice: 'glass', ...over });
const WORLDS = {
  cabinet: { mats: family('wood'), room: { size: 0.7, bright: 0.35 }, wet: 0.2, music: 0.9, amb: 1 },
  workbench: { mats: family('wood', { sticky: 'paper', bouncy: 'paper' }), room: { size: 0.4, bright: 0.45 }, wet: 0.13, music: 1.18, amb: 0.9, fx: 1.15 },
  clockwork: { mats: family('metal', { floor2: 'wood', wall: 'wood', side: 'wood', sticky: 'wood', bouncy: 'wood' }), room: { size: 0.9, bright: 0.5 }, wet: 0.18, music: 1.08, amb: 1, fx: 1.07 },
  porcelain: { mats: family('porcelain', { sticky: 'paper' }), room: { size: 1.1, bright: 0.75 }, wet: 0.16, music: 1, amb: 1, fx: 0.94 },
  papersky: { mats: family('paper', { rail: 'wood' }), room: { size: 1.6, bright: 0.4 }, wet: 0.14, music: 1.02, amb: 1.1, fx: 0.84 },
  sweetshop: { mats: family('candy'), room: { size: 0.5, bright: 0.8 }, wet: 0.15, music: 1, amb: 0.9, fx: 1.04 },
  starglass: { mats: family('glass'), room: { size: 2.8, bright: 0.65, pre: 0.02 }, wet: 0.3, music: 1, amb: 1, fx: 0.93 },
  railway: { mats: family('wood', { floor2: 'snow', side: 'snow', sticky: 'snow', bouncy: 'snow', channel: 'metal', rail: 'metal' }), room: { size: 0.8, bright: 0.3 }, wet: 0.13, music: 1.12, amb: 1, fx: 1.14 },      // boards, rails, and snow that swallows the echo
  classic: { mats: family('porcelain', { sticky: 'paper', bouncy: 'candy' }), room: { size: 1.9, bright: 0.5, pre: 0.018 }, wet: 0.2, music: 1.15, amb: 1, fx: 1.1 },      // glazed mosaic in a dark museum hall
  dream: { mats: family('wood', { floor2: 'porcelain', ramp: 'paper', channel: 'glass', side: 'paper', accent: 'candy', bouncy: 'candy', sticky: 'candy' }), room: { size: 2.1, bright: 0.45, pre: 0.015 }, wet: 0.26, music: 1, amb: 1.1 },
};
const FAMILIES = ['wood', 'metal', 'porcelain', 'paper', 'candy', 'glass', 'snow'];
// loop: recorded roll and its pitch; lp: low-pass at rest and at full speed; gr: grain band-pass at rest and full speed, level
const ROLL = {
  wood: { loop: 'roll_wood', rate: 1, gain: 1, lp: [300, 5200], gr: [380, 1500, 0.55], body: 0.5, joint: 0.5, jointRate: 1.25 },
  metal: { loop: 'roll_metal', rate: 0.95, gain: 0.85, lp: [420, 8200], gr: [900, 3300, 0.3], body: 0.38, joint: 0.3, jointRate: 1.1 },
  porcelain: { loop: 'roll_porcelain', rate: 0.95, gain: 0.8, lp: [420, 7600], gr: [800, 2900, 0.32], body: 0.42, joint: 0.32, jointRate: 1.2 },
  paper: { loop: 'roll_paper', rate: 0.95, gain: 1.15, lp: [240, 3000], gr: [1300, 3000, 0.6], body: 0.7, joint: 0.45, jointRate: 1.2 },
  candy: { loop: 'roll_glass', rate: 1.28, gain: 0.85, lp: [420, 6800], gr: [1000, 3400, 0.36], body: 0.5, joint: 0.4, jointRate: 1.1 },
  glass: { loop: 'roll_glass', rate: 1, gain: 1, lp: [360, 7800], gr: [700, 2900, 0.3], body: 0.45, joint: 0.32, jointRate: 1.15 },
  snow: { loop: 'roll_snow', rate: 0.9, gain: 1, lp: [380, 6000], gr: [900, 2400, 0.4], body: 0.6, joint: 0, jointRate: 1 },       // no seams under snow
};
// how a surface slot bends its family's rolling sound: gain, brightness, pitch, grain, joints
const SLOT = {
  ice: [0.5, 1.2, 1.2, 0.15, 0.15], sticky: [0.75, 0.35, 0.75, 0.7, 0], bouncy: [0.7, 0.45, 0.9, 0.4, 0.2],
  channel: [1.1, 0.85, 0.9, 1, 0.5], rail: [1, 1.15, 1.15, 0.8, 0.25], ramp: [1, 1, 1.03, 1, 1],
};
const PLAIN = [1, 1, 1, 1, 1];
const FULL_SPEED = 14;

// a line the game asks for, and the ways the toymaker has of saying it; nothing comes back until the others have been heard
export const GROUPS = {
  ready: ['ready1', 'ready2', 'ready3'], go: ['go', 'go2', 'go3', 'go4'], check: ['check1', 'check2', 'check3', 'check4'], hurry: ['hurry', 'hurry2', 'hurry3'],
  fall: ['fall2', 'fall3', 'fall4', 'fall5', 'fall6', 'fall7', 'fall8'], shatter: ['shatter1', 'shatter2', 'shatter3', 'shatter4'], ink: ['ink', 'ink2'], steelie: ['steelie', 'steelie2'],
  crystal: ['crystal', 'crystal2', 'crystal3'], crystals: ['crystals', 'crystals2'], timeup: ['timeup', 'timeup2', 'timeup3'],
  goal: ['goal1', 'goal3', 'goal4', 'goal5'], record: ['record', 'record2', 'record3'], gold: ['gold', 'gold2', 'gold3'], clean: ['clean', 'clean2'],
};
// lines for something that comes round again and again: seconds before they may be said once more, whatever their priority
const REST = { train: 25, ontime: 25, w_classic: 300 };                     // six courses share the last one: turning the discs must not repeat it
const MUSIC_TRIM = 0.62, MAX_HITS = 10, MAX_SHOTS = 30, KEEP_TRACKS = 3;

export class GameAudio {
  constructor({ base = 'assets/' } = {}) {
    this.base = base.endsWith('/') ? base : base + '/';
    this.ctx = null;
    this.errors = [];
    this.volumes = { master: 1, music: 0.7, sfx: 0.9, voice: 1 };
    this.muted = false;
    this.paused = false;
    this.theme = null;
    this.worldReady = Promise.resolve();
    this._bytes = new Map();      // url -> Promise<ArrayBuffer>, fetched but not decoded
    this._buffers = new Map();    // url -> Promise<AudioBuffer|null>
    this._decoded = new Map();    // url -> AudioBuffer, ready to play this instant
    this._synth = new Map();
    this._shots = new Set();
    this._last = new Map();
    this._lastVariant = new Map();
    this._rolls = [];
    this._queue = [];
    this._active = 0;
    this._level = { bass: 0, mid: 0, high: 0 };
    this._listener = { pos: [0, 0, 0], right: [1, 0, 0], ref: 0 };
    this._crystals = 0;
    this._hurry = false;
    this._track = null;
    this._voice = { now: null, next: null, endedAt: -99, groupAt: new Map(), bags: new Map() };
    this.score = new Score(this);
    this._manifest = null;
    this._manifestReady = this._fetchManifest();
    this.asleep = false;          // stopped on purpose: nobody sees the page. Whoever suspends the context sets it
    this._heard = false; this._tries = 0; this._since = 0;
  }

  // ---------------------------------------------------------------- life cycle
  /** Call from any user gesture, as often as you like. Also revives a suspended or interrupted context. */
  async unlock() {
    try {
      if (!this.ctx) this._boot();
      const ctx = this.ctx;
      if (!ctx) return false;
      if (ctx.state !== 'running') {
        const s = ctx.createBufferSource();                    // iOS wants a source started inside the gesture
        s.buffer = ctx.createBuffer(1, 1, 22050);
        s.connect(ctx.destination);
        s.start();
        await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 600))]);
      }
      return ctx.state === 'running';
    } catch (err) { this._oops('unlock', err); return false; }
  }

  _boot() {
    const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!AC) return;
    let ctx;
    try { ctx = new AC({ latencyHint: 'interactive' }); } catch { ctx = new AC(); }
    this.ctx = ctx;
    const gain = (v, ...to) => { const g = ctx.createGain(); g.gain.value = v; to.forEach((t) => g.connect(t)); return g; };
    const filter = (type, f, to, q = 0.5) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; };

    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -5; lim.knee.value = 3; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.14;
    const n = this.n = { lim };
    n.meter = ctx.createAnalyser(); n.meter.fftSize = 1024;
    n.out = gain(0.78, ctx.destination, n.meter);       // takes back the compressor's automatic make-up gain
    lim.connect(n.out);
    n.master = gain(0, lim);
    // analyser hears music and effects before the volume sliders, so visuals keep dancing when muted
    n.fft = ctx.createAnalyser(); n.fft.fftSize = 512; n.fft.smoothingTimeConstant = 0.72; n.fft.minDecibels = -100; n.fft.maxDecibels = -20;
    this._bins = new Uint8Array(n.fft.frequencyBinCount);

    n.musicVol = gain(0, n.master);
    n.speechDuck = gain(1, n.musicVol);
    n.dip = gain(1, n.speechDuck, n.fft);
    n.hush = gain(1, n.dip);
    n.body = filter('lowshelf', 190, n.hush);           // height: the bass comes in on the way down (score.mjs)
    n.musicLP = filter('lowpass', 20000, n.body);
    n.sfxVol = gain(0, n.master);
    n.sfx = gain(1, n.sfxVol, n.fft);
    n.voiceVol = gain(0, n.master);
    // the toymaker has a dark, soft voice: clear the mud, lift the consonants, and hold his quiet words up over the rolling
    n.voice = ctx.createDynamicsCompressor(); n.voice.threshold.value = -26; n.voice.knee.value = 8; n.voice.ratio.value = 3; n.voice.attack.value = 0.004; n.voice.release.value = 0.16;
    n.voice.connect(gain(0.62, n.voiceVol));            // takes back most of the compressor's make-up gain
    const shine = filter('highshelf', 6500, n.voice), edge = filter('peaking', 3100, shine, 0.8); shine.gain.value = 2.5; edge.gain.value = 4;
    n.voiceIn = filter('highpass', 105, edge);
    n.ambLP = filter('lowpass', 20000, n.sfxVol);
    n.amb = gain(1, n.ambLP);
    n.rollDuck = gain(1, n.sfx);                        // the marble steps back a little too while he speaks
    n.roll = gain(1, n.rollDuck);
    n.send = gain(1);
    n.rollSend = gain(0.35, n.send);
    n.roll.connect(n.rollSend);

    this._applyVolumes(0.05);
    this._setRoom(WORLDS.cabinet);
    this._loops = { grain: grainLoop(ctx), noise: noiseLoop(ctx, 3, 0.25) };
    this._startWind();

    ctx.onstatechange = () => {
      if (ctx.state === 'running') { this._heard = true; this._since = performance.now(); clearTimeout(this._again); return; }
      if (ctx.state === 'interrupted' && !document.hidden) ctx.resume().catch(() => {});
      this._revive();
    };
    if (typeof document !== 'undefined') {
      this.asleep = document.hidden;
      this._onVis = () => {
        this.asleep = document.hidden; this._tries = 0;
        if (document.hidden) ctx.suspend().catch(() => {});
        else ctx.resume().catch(() => {});
      };
      this._onTap = () => { this._tries = 0; if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {}); };
      document.addEventListener('visibilitychange', this._onVis);
      for (const t of ['pointerup', 'touchend', 'keydown']) addEventListener(t, this._onTap, { passive: true, capture: true });
    }
    // if the game stops calling update (menu, crash, results) the marble must fall silent
    this._watch = setInterval(() => { if (this._stamp && performance.now() - this._stamp > 260) this._quietRolls(); }, 130);
    this._warm();
    if (this.theme) { const t = this.theme; this.theme = null; this.world(t); }
  }

  /** The sound went away by itself (a headset unplugged, the system's audio restarted): ask for it again after a moment, four
   *  times at most, then leave it to the next press. Sound that has lasted ten seconds starts the count afresh. */
  _revive() {
    clearTimeout(this._again);
    const lost = () => this.ctx && this._heard && !this.asleep && !document.hidden && this.ctx.state !== 'running' && this.ctx.state !== 'closed';
    if (!lost()) return;
    if (this._since && performance.now() - this._since > 10000) this._tries = 0;
    this._since = 0;
    const s = [0.3, 1, 3, 8][this._tries++];
    if (s) this._again = setTimeout(() => { if (!lost()) return; this.ctx.resume().catch(() => {}); this._revive(); }, s * 1000);
  }

  dispose() {
    clearInterval(this._watch); clearTimeout(this._again); clearTimeout(this._askT); this._gone = true;
    if (this._onVis) document.removeEventListener('visibilitychange', this._onVis);
    if (this._onTap) for (const t of ['pointerup', 'touchend', 'keydown']) removeEventListener(t, this._onTap, { capture: true });
    this.ctx?.close().catch(() => {});
    this.ctx = null;
  }

  _oops(where, err) {
    if (this.errors.length < 50) this.errors.push(`${where}: ${err?.stack || err}`);
    if (this.errors.length < 4) console.warn('[audio]', where, err);
  }

  // ---------------------------------------------------------------- volumes and states
  setVolumes(v = {}) {
    for (const k of ['master', 'music', 'sfx', 'voice']) if (Number.isFinite(v[k])) this.volumes[k] = clamp(v[k]);
    this._applyVolumes();
  }
  setMuted(on) { this.muted = !!on; this._applyVolumes(); }
  _applyVolumes(tau = 0.03) {
    if (!this.ctx) return;
    const v = this.volumes, n = this.n, curve = (x) => x ** 1.5;
    this._to(n.master.gain, this.muted ? 0 : curve(v.master), tau);
    this._to(n.musicVol.gain, curve(v.music) * MUSIC_TRIM * 1.6, tau);
    this._to(n.sfxVol.gain, curve(v.sfx), tau);
    this._to(n.voiceVol.gain, curve(v.voice) * 1.35, tau);
  }
  setPaused(on) {
    this.paused = !!on;
    if (!this.ctx) return;
    this._tone();
    this._to(this.n.amb.gain, on ? 0.35 : 1, 0.15);
    this._to(this.n.hush.gain, on ? 0.45 : 1, 0.12);
    if (on) this._quietRolls();
  }
  // music brightness: closed while paused; in play score.follow opens it with the marble's speed
  _tone(intensity = this._intensity ?? 1) {
    this._intensity = intensity;
    if (this.paused) this._to(this.n.musicLP.frequency, 480, 0.08); else this.score.next = 0;      // otherwise score.follow decides
    this._to(this.n.ambLP.frequency, this.paused ? 700 : 20000, 0.12);
  }
  _dip(depth = 0.4, hold = 0.12, back = 0.45) {
    const g = this.n.dip.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(depth, t, 0.03);
    g.setTargetAtTime(1, t + hold, back);
  }
  _to(param, v, tau = 0.04, at = this.ctx.currentTime) {
    if (param._v !== undefined && Math.abs(param._v - v) <= Math.abs(v) * 0.004 + 1e-5) return;
    param._v = v;
    param.cancelScheduledValues(at);
    param.setTargetAtTime(v, at, tau);
  }

  // ---------------------------------------------------------------- loading
  async _fetchManifest() {
    try { this._manifest = await this._askManifest(); }
    catch (err) { this._manifest = { music: {}, voice: {}, sfx: {} }; this.offline = String(err); this._askAgain([1, 4, 15]); }
    return this._manifest;
  }
  async _askManifest() {
    const r = await fetch(this.base + 'audio.json');
    if (!r.ok) throw new Error(`audio.json ${r.status}`);
    return r.json();
  }
  /** The list of recordings did not arrive. Seconds between further tries; when it comes, the recordings take over from the synthesizer. */
  _askAgain(waits) {
    clearTimeout(this._askT);
    if (!this.offline || this._gone || !waits.length) return;
    this._askT = setTimeout(async () => {
      try {
        const m = await this._askManifest(); if (!this.offline || this._gone) return;
        this._manifest = m; this._manifestReady = Promise.resolve(m); this.offline = null;
        if (this.ctx) this._warm();
        if (this.theme) { if (this.ctx) this.worldReady = this._enter(this.theme).catch((e) => this._oops('world', e)); else this.preload(this.theme); }
      } catch { this._askAgain(waits.slice(1)); }
    }, waits[0] * 1000);
  }
  _fetchBytes(url) {
    if (!this._bytes.has(url)) {
      const p = fetch(this.base + url).then((r) => { if (!r.ok) throw new Error(`${url} ${r.status}`); return r.arrayBuffer(); });
      p.catch(() => {});
      this._bytes.set(url, p);
    }
    return this._bytes.get(url);
  }
  /** Fetch and decode once; four at a time, urgent requests first. Resolves to null when the file is unusable. */
  _load(url, urgent = false, trim = false) {
    if (this._buffers.has(url)) return this._buffers.get(url);
    const p = new Promise((done) => {
      const job = async () => {
        try {
          const bytes = await this._fetchBytes(url);
          const buf = await new Promise((ok, no) => { const q = this.ctx.decodeAudioData(bytes, ok, no); q?.then?.(ok, no); });
          if (trim) buf._from = onset(buf);
          this._decoded.set(url, buf);
          done(buf);
        } catch (err) {
          (this.failed ||= []).push(`${url}: ${err?.message || err}`);
          setTimeout(() => this._buffers.delete(url), 20000);                 // worth another try later
          done(null);
        } finally {
          this._bytes.delete(url);
          this._active--;
          this._pump();
        }
      };
      urgent ? this._queue.unshift(job) : this._queue.push(job);
    });
    this._buffers.set(url, p);
    this._pump();
    return p;
  }
  _pump() { while (this._active < 4 && this._queue.length) { this._active++; this._queue.shift()(); } }

  async _warm() {
    const m = await this._manifestReady;
    if (!this.ctx) return;
    const late = /^(amb_|roll_)/;
    for (const [k, s] of Object.entries(m.sfx || {})) if (!late.test(k)) s.files.forEach((f) => this._load(f, false, true));
    for (const [k, s] of Object.entries(m.sfx || {})) if (k.startsWith('roll_')) s.files.forEach((f) => this._load(f));
    for (const v of Object.values(m.voice || {})) this._load(v.file);
    // render the synthesized sounds now, one at a time between frames, so the first knock in play costs nothing
    const todo = SYNTH_KEYS.filter((k) => !m.sfx?.[k]).map((k) => () => this._synthBuf(k, () => synthOneShot(this.ctx, k)));
    if (this.theme) todo.unshift(() => this._synthBuf(`bell_${this.theme}`, () => bell(this.ctx, this.theme)));
    for (const f of FAMILIES) if (!m.sfx?.[ROLL[f].loop]) todo.push(() => this._rollNoise(f));
    const next = () => { if (!this.ctx || !todo.length) return; try { todo.shift()(); } catch (err) { this._oops('synth', err); } setTimeout(next, 24); };
    setTimeout(next, 200);
  }

  /** Fetch a world's files ahead of time. Works before unlock too (bytes only; decoding needs a context). */
  async preload(themeId) {
    try {
      const m = await this._manifestReady, urls = [m.music?.[themeId]?.file, m.sfx?.[`amb_${themeId}`]?.files[0]].filter(Boolean);
      await Promise.all(urls.map((u) => (this.ctx ? this._load(u) : this._fetchBytes(u))));
      return true;
    } catch { return false; }
  }

  // ---------------------------------------------------------------- worlds
  /** Resolves at once so nobody can stall gameplay on it; `worldReady` resolves when the new music is sounding. */
  async world(themeId) {
    try {
      if (themeId === this.theme) return;
      this.theme = themeId;
      this._crystals = 0;
      if (this.offline) this._askAgain([0, 4, 15]);
      if (!this.ctx) { this.preload(themeId); return; }
      this._setRoom(WORLDS[themeId] || WORLDS.workbench);
      this._to(this.n.sfx.gain, (WORLDS[themeId] || WORLDS.workbench).fx ?? 1, 0.3);         // evens out the worlds: tools/audio-mix.mjs measures it
      this._setHurry(false);
      this._quietRolls();
      this.worldReady = this._enter(themeId).catch((e) => this._oops('world', e));
    } catch (err) { this._oops('world', err); }
  }

  async _enter(theme) {
    const turn = (this._turn = (this._turn || 0) + 1), gone = () => this._turn !== turn || !this.ctx;
    const m = await this._manifestReady, w = WORLDS[theme] || WORLDS.workbench;
    const mu = m.music?.[theme], am = m.sfx?.[`amb_${theme}`];
    const old = this._track, oldAmb = this._ambient;
    const ambience = (am ? this._load(am.files[0], true) : Promise.resolve(null)).then((buf) => {
      if (gone()) return;
      const loop = buf ? { buffer: buf, loopStart: am.loopStart, loopEnd: am.loopEnd } : { buffer: this._synthBuf('amb', () => noiseLoop(this.ctx, 6, 0.85, 2)), loopStart: 0, loopEnd: 6 };
      this._ambient = this._loop(loop, this.n.amb, (buf ? 1.5 : 0.05) * w.amb, 1.6);
      this._fadeOut(oldAmb, 1.4);
    });
    // on a slow connection let go of the previous world's tune rather than keep it over the new one
    const slow = setTimeout(() => { if (this.theme === theme) this._fadeOut(old, 2.5); }, 2500);
    const buf = mu ? await this._load(mu.file, true) : null;
    clearTimeout(slow);
    if (gone()) return;
    const t = buf ? { ...mu, buffer: buf } : this._synthBuf(`music_${theme}`, () => synthMusic(this.ctx, theme));
    this._fadeOut(old, 1.6);
    const voice = this._loop(t, this.n.musicLP, (t.gain ?? 1) * w.music, old ? 1.4 : 0.5);
    this._track = Object.assign(voice, { made: !buf, beat: t.beat, firstBeat: t.firstBeat, a: t.loopStart, b: t.loopEnd, pos: 0, rate: 1, want: 1, at: voice.t0, lastBeat: -1 });
    this._evict(mu?.file);
    this._synthBuf(`bell_${theme}`, () => bell(this.ctx, theme));                // so the first crystal costs nothing
    await ambience;
  }

  // Loops are baked seamless (see tools/audio-build.py), so the browser's own sample-accurate looping is enough.
  _loop({ buffer, loopStart = 0, loopEnd }, to, level, fade) {
    const ctx = this.ctx, src = ctx.createBufferSource(), g = ctx.createGain(), t0 = ctx.currentTime + 0.02;
    src.buffer = buffer; src.loop = true; src.loopStart = loopStart; src.loopEnd = Math.min(loopEnd ?? buffer.duration, buffer.duration);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(level, t0 + fade);
    src.connect(g); g.connect(to); src.start(t0);
    return { src, g, t0, level };
  }
  _fadeOut(v, s) {
    if (!v || v.dead) return;
    v.dead = true;
    const t = this.ctx.currentTime;
    const held = v.g.gain.value;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setValueAtTime(held, t);
    v.g.gain.setTargetAtTime(0, t, s / 4);
    v.src.stop(t + s * 1.6);
    v.src.onended = () => v.g.disconnect();
  }
  // decoded music is ~30 MB a track: keep the few most recent
  _evict(url) {
    if (!url) return;
    this._recent = [url, ...(this._recent || []).filter((u) => u !== url)];
    const files = new Set(Object.values(this._manifest.music || {}).map((x) => x.file));
    for (const u of [...this._decoded.keys()]) if (files.has(u) && this._recent.indexOf(u) >= KEEP_TRACKS) { this._decoded.delete(u); this._buffers.delete(u); }
  }

  _setRoom(w) {
    const ctx = this.ctx, n = this.n, old = this._room;
    const conv = ctx.createConvolver(), g = ctx.createGain(), t = ctx.currentTime;
    conv.normalize = false;
    conv.buffer = roomImpulse(ctx, w.room);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(w.wet, t + 0.6);
    n.send.connect(conv); conv.connect(g); g.connect(n.sfxVol);
    if (old) { old.g.gain.cancelScheduledValues(t); old.g.gain.setTargetAtTime(0, t, 0.25); setTimeout(() => { try { n.send.disconnect(old.conv); old.g.disconnect(); } catch { /* already gone */ } }, 1800); }
    this._room = { conv, g };
  }

  // ---------------------------------------------------------------- one-shots
  _synthBuf(key, make) {
    if (!this._synth.has(key)) this._synth.set(key, make());
    return this._synth.get(key);
  }
  _pick(key) {
    const s = this._manifest?.sfx?.[key];
    if (s) {
      const ready = s.files.filter((f) => this._decoded.has(f));
      if (ready.length) {
        let f = ready[Math.floor(Math.random() * ready.length)];
        if (ready.length > 1 && f === this._lastVariant.get(key)) f = ready[(ready.indexOf(f) + 1) % ready.length];
        this._lastVariant.set(key, f);
        return [this._decoded.get(f), s.gain ?? 1];
      }
      s.files.forEach((f) => this._load(f, false, true));
    }
    return [this._synthBuf(key, () => synthOneShot(this.ctx, key)), s?.gain ?? 0.6];
  }

  /** Play one sound. opts: gain, rate, vary (± fraction), pos, pan, lp, hp, wet, when, hit (counts against the impact limit), to (a bus other than the effects). */
  play(key, { gain = 1, rate = 1, vary = 0.03, pos = null, pan = 0, lp = 0, hp = 0, wet = 1, when = 0, hit = false, to = null } = {}) {
    if (!this.ctx || this.ctx.state === 'closed') return null;
    const [buf, k] = this._pick(key);
    if (!buf) return null;
    let g = gain * k;
    if (pos) { const p = this._place(pos); pan = p.pan; g *= p.gain; }
    if (g < 0.002) return null;
    if (!this._room_for(g, hit)) return null;
    const ctx = this.ctx, t = Math.max(ctx.currentTime, when || 0), src = ctx.createBufferSource(), amp = ctx.createGain();
    src.buffer = buf;
    src.playbackRate.value = rate * (1 + rand(-vary, vary));
    amp.gain.value = g;
    let node = src;
    for (const [type, f] of [['lowpass', lp], ['highpass', hp]]) if (f) {
      const q = ctx.createBiquadFilter(); q.type = type; q.frequency.value = Math.min(f, ctx.sampleRate * 0.45); q.Q.value = 0.4; node.connect(q); node = q;
    }
    node.connect(amp);
    let end = amp;
    if (pan && ctx.createStereoPanner) { end = ctx.createStereoPanner(); end.pan.value = pan; amp.connect(end); }
    end.connect(to || this.n.sfx);
    if (wet) { if (wet === 1) end.connect(this.n.send); else { const w = ctx.createGain(); w.gain.value = wet; end.connect(w); w.connect(this.n.send); } }
    const shot = { src, amp, g, hit, t };
    this._shots.add(shot);
    src.onended = () => { this._shots.delete(shot); end.disconnect(); };
    src.start(t, buf._from || 0);
    return shot;
  }
  // voice limiting: a louder newcomer takes the place of the quietest, a quieter one is not heard anyway
  _room_for(g, hit) {
    let count = 0, weakest = null;
    for (const s of this._shots) if (!hit || s.hit) { count++; if (!weakest || s.g < weakest.g) weakest = s; }
    if (count < (hit ? MAX_HITS : MAX_SHOTS)) return true;
    if (!weakest || weakest.g >= g) return false;
    const t = this.ctx.currentTime;
    weakest.amp.gain.setTargetAtTime(0, t, 0.006);
    weakest.src.stop(t + 0.04);
    this._shots.delete(weakest);
    return true;
  }
  _place(pos) {
    const L = this._listener, dx = pos[0] - L.pos[0], dy = pos[1] - L.pos[1], dz = pos[2] - L.pos[2], d = Math.hypot(dx, dy, dz);
    const side = dx * L.right[0] + dy * L.right[1] + dz * L.right[2];
    // the camera floats well away from the marble, so loudness is relative to the marble's own distance
    return { pan: clamp(side / (8 + L.ref * 0.45), -0.85, 0.85), gain: 1 / (1 + Math.max(0, d - L.ref) / 13) ** 1.3 };
  }
  _due(key, ms = 60) {
    const t = performance.now();
    if (t - (this._last.get(key) ?? -1e9) < ms) return false;
    this._last.set(key, t);
    return true;
  }
  _family(mat) {
    if (FAMILIES.includes(mat)) return mat;
    return (WORLDS[this.theme] || WORLDS.workbench).mats[mat] || (WORLDS[this.theme] || WORLDS.workbench).mats.floor;
  }

  _impact(e, speed, soft = 1) {
    // a hard knock right after a graze still has to be heard
    const key = `hit${e.i ?? ''}`, prev = this._hitSpeed ||= {}, now = performance.now();
    if (now - (this._last.get(key) ?? -1e9) < 60 && !(speed > prev[key] * 2)) return;
    this._last.set(key, now); prev[key] = speed;
    const mat = e.mat ?? this._rolls[e.i ?? 0]?.mat ?? 'floor', fam = this._family(mat), v = clamp(speed / FULL_SPEED);
    const gain = clamp(v ** 1.1 * 1.1, 0.03, 1.1) * soft, dull = mat === 'sticky' || mat === 'bouncy' ? 0.35 : 1;
    const lp = 800 * 2 ** (4.6 * Math.sqrt(v)) * dull, pos = e.pos, hit = true;
    if (e.kind === 'marble') { this.play('clack', { gain: gain * 1.1, rate: lerp(1.08, 0.94, v), vary: 0.05, pos, lp: Math.max(lp, 2500), hit }); return; }
    this.play(`hit_${fam}`, { gain, rate: lerp(1.12, 0.92, v), vary: 0.07, pos, lp, hit });
    this.play(`body_${fam}`, { gain: gain * v * ROLL[fam].body * 1.6, rate: lerp(1.1, 0.9, v), vary: 0.05, pos, lp: lp * 1.4, hit });
    if (e.kind === 'mover' && v > 0.3) this.play('hammer', { gain: v * 0.55, rate: fam === 'wood' ? 1 : 1.2, pos, lp: 3000, hit });
    if (e.kind === 'prop' && fam === 'wood' && v > 0.12 && this._due('domino', 220)) this.play('domino', { gain: 0.3 + v * 0.7, vary: 0.1, pos });
    if (e.kind === 'actor' && v > 0.15) this.play('squash', { gain: 0.3 + v * 0.4, rate: 0.9, vary: 0.1, pos, hit });
    if (v > 0.55) this.play('heart', { gain: (v - 0.4) * 0.9, rate: 1.5, pos, wet: 0, hit });       // weight
  }

  // ---------------------------------------------------------------- simulation events
  event(e, ctx) {
    if (!this.ctx || !e) return;
    try { this._event(e, ctx || {}); } catch (err) { this._oops(`event ${e.type}`, err); }
  }
  _event(e, info = {}) {
    const pos = e.pos || null, id = e.type + (e.i ?? '');
    if (e.type === 'impact') return this._impact(e, e.speed || 1.2);
    if (e.type === 'land') return this._impact(e, clamp(4 * Math.sqrt(Math.max(0.05, e.drop ?? 0.5)), 1.5, 22), 0.95);
    if (!this._due(id, 60)) return;
    switch (e.type) {
      case 'start': this._crystals = 0; this.score.begin(info.course); this.play('boost', { gain: 0.45, rate: 1.1, pos }); break;
      case 'bounce': this.play('spring', { gain: 0.75, rate: 1.12, vary: 0.09, pos }); if (this.theme === 'sweetshop') this.play('squash', { gain: 0.5, vary: 0.12, pos }); break;
      case 'boost': this.play('boost', { gain: 1, vary: 0.06, pos }); break;
      case 'launch': this.play('spring', { gain: 1, rate: 0.9, pos }); this.play('boost', { gain: 0.6, rate: 0.9, pos }); break;
      case 'crystal': { const k = Math.min(2, info.crystals > 0 ? info.crystals - 1 : this._crystals++); this.play('crystal', { gain: 0.42, rate: this.score.tune(0), vary: 0, pos }); this.score.play(`crystal${k + 1}`, { pos }); if (k === 2) this._dip(0.6, 0.5, 0.5); break; }
      case 'checkpoint':
        this.play('checkpoint', { gain: 0.65, rate: this.score.tune(4, false), vary: 0, pos }); this.score.play('checkpoint', { pos, gain: 0.38, after: 0.3 });
        if (!info.demo && !info.replay && !(info.players > 1) && !(info.left < 14)) this.say('check', { chance: 0.5 });
        break;
      case 'death': this._death(e, pos, info.course?.theme === 'porcelain'); break;
      case 'respawn': this.play('respawn', { gain: 0.6, vary: 0, pos }); break;
      case 'dizzy': this.play('dizzy', { gain: 0.6, pos }); break;
      case 'goal': this.play('goal', { gain: 0.9, rate: this.score.tune(0), vary: 0, pos }); this.score.play('goal', { pos, gain: 0.42, after: 0.62 }); this.score.home = true; this._setHurry(false); this._dip(0.45, 1.2, 0.9); break;
      case 'done': this._setHurry(false); if (e.record || e.medal === 'gold') this.play('fanfare', { gain: 1, rate: this.score.tune(0), vary: 0, when: this.ctx.currentTime + 0.4 }); break;
      case 'failed': this._setHurry(false); if (this._due('timeup-sound', 3000)) this.play('timeup', { gain: 1, vary: 0 }); break;
      case 'tick': this.play('tick', { gain: lerp(1, 0.5, clamp((e.left ?? 5) / 10)), rate: lerp(1.25, 1, clamp((e.left ?? 5) / 10)), vary: 0.01, wet: 0.4 }); break;
      case 'timeup': this._setHurry(false); this._dip(0.25, 1.4, 1); if (this._due('timeup-sound', 3000)) this.play('timeup', { gain: 1, vary: 0 }); break;
      case 'time': this.play((e.s ?? 1) >= 0 ? 'bonus' : 'penalty', { gain: 0.6, vary: 0, pos }); break;
      case 'award': this.play('bonus', { gain: 0.75, rate: this.score.tune(0, false), vary: 0, pos }); break;
      case 'squash': this.play('squash', { gain: 1, vary: 0.12, pos }); break;
      case 'steelie': this.play('body_metal', { gain: 0.7, rate: 0.42, vary: 0, pos }); this.play('void', { gain: 0.35, rate: 1.3, pos }); break;
      case 'clash': this.play('clash', { gain: clamp((e.speed ?? 9) / 11, 0.35, 1), vary: 0.06, pos, hit: true }); break;
      case 'steelieFall': this.play('fall', { gain: 0.7, rate: 0.72, pos }); this.play('body_metal', { gain: 0.35, rate: 0.5, pos }); break;
      case 'hop': this.play('ui_move', { gain: 1, rate: 0.8, vary: 0.12, pos }); break;
      case 'gust': this.play('gust', { gain: 0.8, vary: 0.12, pos }); break;
      case 'blink': this.play(e.on === false ? 'blink_off' : 'blink_on', { gain: 0.35, vary: 0, pos }); break;
      case 'crack': this.play('crack', { gain: 0.8, vary: 0.08, pos }); break;
      case 'crumble': this.play('crack', { gain: 0.9, rate: 0.7, vary: 0.08, pos }); this.play('domino', { gain: 0.6, rate: 0.7, vary: 0.1, pos, lp: 3500 }); break;
      default: break;
    }
  }
  _death(e, pos, sea) {
    this._dip();
    const r = this._rolls[e.i ?? 0];
    if (r) this._silence(r, 0.02);
    switch (e.cause) {
      case 'shatter': this.play('shatter', { gain: 1, vary: 0.05, pos }); break;
      case 'ink': this.play('splash', { gain: 0.9, pos }); break;
      case 'void': this.play('void', { gain: 0.9, pos }); this.play('vanish', { gain: 0.8, rate: 0.8, pos }); break;
      case 'gulp': this.play('gulp', { gain: 1, vary: 0.05, pos }); break;
      case 'laser': this.play('zap', { gain: 0.55, pos }); this.play('shatter', { gain: 0.6, rate: 1.15, pos }); break;
      default: this.play('fall', { gain: 1, pos }); if (sea) this.play('splash', { gain: 1, rate: 0.85, vary: 0.08, pos, when: this.ctx.currentTime + 0.12 }); break;
    }
  }
  /** Small sounds made by the scenery, asked for with stage.onDecor(name, pos, n) from a theme's update; n defaults to 0.
   *   'bell' a bell that was struck; 'note' bar n (0 to 7) of the xylophone
   *   'train_whistle' the engine's two-second whistle, at most every 14 s
   *   'train_bell' one burst (1.2 s) of the crossing bell: ask as often as you like while a gate is down, it rings again when the last
   *                burst is over and grows quieter the longer it goes on; n = which gate, each keeps its own time
   *   'train_pass' the train going by (4.3 s, loudest 1.5 s in: ask about that long before it is nearest), at most every 5 s
   *   'train_mind', 'train_ontime' not sounds but the toymaker's lines 'Mind the train!' and 'Right on time.', each at most every 25 s
   * All are placed at pos, so far trains are faint; a call too far away to be heard does not use up the wait. */
  decor(name, pos, n = 0) {
    if (!this.ctx) return;
    if (String(name).startsWith('train_')) { try { this._train(name, pos, n); } catch (err) { this._oops(`decor ${name}`, err); } return; }
    if (!this._due('decor' + name + n, 70)) return;
    if (name === 'bell') this.play('bell', { gain: 0.9, vary: 0.01, pos });
    else if (name === 'note') this.play('bar', { gain: 1, rate: semis(-[0, 1, 3, 5, 7, 8, 10, 12][n]), vary: 0, pos });
  }

  _train(name, pos, n) {
    if (name === 'train_mind' || name === 'train_ontime') return void this.say(name === 'train_mind' ? 'train' : 'ontime', { priority: 1 });
    const key = name === 'train_bell' ? name + n : name, now = performance.now(), T = (this._trains ||= {}), s = (T[key] ||= { at: -1e9, runs: 0 }), since = now - s.at;
    const wait = { train_whistle: 14000, train_bell: 1250, train_pass: 5000 }[name];
    if (!wait || since < wait || (pos && this._place(pos).gain < 0.03)) return;
    const runs = since < wait * 2 ? s.runs + 1 : 0;                                                       // the same gate, still ringing
    let shot = null;
    if (name === 'train_whistle') shot = this.play(name, { rate: this.score.tune(0, false), vary: 0.004, pos });
    else if (name === 'train_bell') shot = this.play(name, { gain: Math.max(0.3, 0.8 ** runs), vary: 0.006, pos });
    else shot = this.play(name, { vary: 0.04, pos });
    if (shot) { s.at = now; s.runs = runs; }
  }

  ui(name) {
    if (!this.ctx) return;
    try { if (this._due(`ui-${name}`, name === 'ui_move' ? 35 : 60)) this.play(name, { gain: 1, vary: name === 'ui_move' ? 0.05 : 0.01, wet: 0.5 }); } catch (err) { this._oops(`ui ${name}`, err); }
  }

  // ---------------------------------------------------------------- the frame
  update({ dt = 1 / 60, marbles = [], listener, timeLeft, intensity } = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      this._stamp = performance.now();
      const L = this._listener;
      if (listener?.pos) L.pos = listener.pos;
      if (listener?.right) L.right = listener.right;
      let ref = Infinity, wind = 0, pan = 0;
      for (const m of marbles) if (m.alive !== false && m.pos) ref = Math.min(ref, Math.hypot(m.pos[0] - L.pos[0], m.pos[1] - L.pos[1], m.pos[2] - L.pos[2]));
      if (ref < Infinity) L.ref = L.ref ? lerp(L.ref, ref, clamp(dt * 4)) : ref;
      for (let i = 0; i < Math.max(marbles.length, this._rolls.length); i++) {
        const m = marbles[i];
        if (!m || m.alive === false || !m.pos || this.paused) { if (this._rolls[i]) { this._silence(this._rolls[i], 0.03); this._rolls[i].prev = null; } continue; }
        this._roll(i, m, dt);
        const w = clamp((m.speed - 6) / 13) ** 1.6 * (m.grounded ? 0.75 : 1);
        if (w > wind) { wind = w; pan = this._rolls[i].panV; }
      }
      const W = this._wind;
      this._to(W.g.gain, wind * 0.5, 0.09);
      this._to(W.f.frequency, 350 + wind * 1500, 0.09);
      if (W.p) this._to(W.p.pan, pan * 0.6, 0.08);
      if (Number.isFinite(intensity)) this._intensity = intensity;
      this.score.follow(dt, marbles, this._intensity ?? 1);
      this._setHurry(!this.paused && Number.isFinite(timeLeft) && timeLeft > 0 && timeLeft < 10);
      this._pulse(timeLeft, marbles.length > 0);
    } catch (err) { this._oops('update', err); }
  }

  _startWind() {
    const ctx = this.ctx, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner?.();
    src.buffer = this._loops.noise; src.loop = true;
    f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.value = 350; g.gain.value = 0;
    src.connect(f); f.connect(g);
    if (p) { g.connect(p); p.connect(this.n.roll); } else g.connect(this.n.roll);
    src.start();
    this._wind = { src, f, g, p };
  }

  _rollNoise(fam) { return this._synthBuf(`roll_${fam}`, () => noiseLoop(this.ctx, 3, { wood: 0.7, metal: 0.35, porcelain: 0.4, paper: 0.8, candy: 0.4, glass: 0.45, snow: 0.55 }[fam], 1, 31)); }
  _makeRoll() {
    const ctx = this.ctx, out = ctx.createGain(), pan = ctx.createStereoPanner?.();
    if (pan) { out.connect(pan); pan.connect(this.n.roll); } else out.connect(this.n.roll);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.6; lp.frequency.value = 300; lp.connect(out);
    const grain = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), gg = ctx.createGain();
    grain.buffer = this._loops.grain; grain.loop = true; bp.type = 'bandpass'; bp.Q.value = 1; gg.gain.value = 0;
    grain.connect(bp); bp.connect(gg); gg.connect(out); grain.start(0, Math.random() * 2);
    out.gain.value = 0;
    return { out, pan, lp, grain, bp, gg, bed: null, fam: null, mat: null, prev: null, panV: 0, lastJoint: 0 };
  }
  _setBed(r, fam) {
    const def = ROLL[fam], ctx = this.ctx, s = this._manifest?.sfx?.[def.loop], f = s?.files[0], buf = f && this._decoded.get(f);
    if (f && !buf) this._load(f, true);
    const key = buf ? def.loop + def.rate : `synth_${fam}`;
    if (r.bed?.key === key) return;
    const src = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime;
    src.buffer = buf || this._rollNoise(fam);
    src.loop = true;
    if (buf) { src.loopStart = s.loopStart; src.loopEnd = s.loopEnd; }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(buf ? 1 : 0.6, t + 0.07);
    src.connect(g); g.connect(r.lp);
    src.start(t, (src.loopStart || 0) + Math.random() * 2);
    if (r.bed) { const o = r.bed; o.g.gain.cancelScheduledValues(t); o.g.gain.setTargetAtTime(0, t, 0.025); o.src.stop(t + 0.2); o.src.onended = () => o.g.disconnect(); }
    r.bed = { src, g, key };
  }
  _roll(i, m, dt) {
    const r = (this._rolls[i] ||= this._makeRoll()), speed = Number.isFinite(m.speed) ? Math.max(0, m.speed) : 0;
    const mat = m.mat ?? r.mat ?? 'floor', fam = this._family(mat), def = ROLL[fam], sl = SLOT[mat] || PLAIN;
    r.mat = mat;
    if (m.grounded || !r.bed) this._setBed(r, fam);
    const v = clamp(speed / FULL_SPEED), place = this._place(m.pos);
    r.panV = place.pan;
    if (r.pan) this._to(r.pan.pan, place.pan, 0.05);
    const on = m.grounded && speed > 0.12;
    // loudness follows speed quickly at the bottom and saturates; in the air there is nothing at all
    const level = on ? (1 - Math.exp(-speed / 6.5)) * clamp(speed / 0.8) * place.gain : 0;
    this._to(r.out.gain, level, m.grounded ? 0.045 : 0.016);
    if (on) {
      this._to(r.bed.src.playbackRate, clamp(0.5 + 1.15 * Math.sqrt(v) + 0.35 * v, 0.4, 2.4) * def.rate * sl[2], 0.07);
      this._to(r.lp.frequency, def.lp[0] * (def.lp[1] / def.lp[0]) ** Math.sqrt(v) * sl[1], 0.06);
      this._to(r.bp.frequency, lerp(def.gr[0], def.gr[1], v) * sl[1], 0.06);
      this._to(r.grain.playbackRate, clamp(0.15 + speed * 0.13, 0.15, 2.6), 0.06);
      this._to(r.gg.gain, def.gr[2] * sl[3] * lerp(1, 0.85, v), 0.06);
      r.bed.gainWant = def.gain * sl[0];
      this._to(r.bed.g.gain, def.gain * sl[0], 0.06, Math.max(this.ctx.currentTime, 0));
      this._joints(r, m, def, sl, speed, v, dt);
    }
    if (r.prev) { r.prev[0] = m.pos[0]; r.prev[1] = m.pos[2]; } else r.prev = [m.pos[0], m.pos[2]];
  }
  // tiles are one unit: click each time the marble crosses a seam, placed inside the frame where it happened
  _joints(r, m, def, sl, speed, v, dt) {
    if (!r.prev || !sl[4] || speed < 0.5) return;
    const now = this.ctx.currentTime;
    for (let a = 0; a < 2; a++) {
      const p = r.prev[a], q = m.pos[a * 2], step = q - p;
      if (!step || Math.abs(step) > 1.5 || Math.floor(p) === Math.floor(q)) continue;
      const line = step > 0 ? Math.floor(q) : Math.floor(p), when = now + clamp((line - p) / step) * Math.min(dt, 0.05);
      if (when - r.lastJoint < 0.045) continue;
      r.lastJoint = when;
      const g = def.joint * sl[4] * (0.1 + 0.32 * Math.sqrt(v));
      this.play(`hit_${this._family(r.mat)}`, { gain: g, rate: def.jointRate * (a ? 1 : 1.07), vary: 0.06, pos: m.pos, lp: 900 + 5200 * v, hp: 180, wet: 0.5, when, hit: true });
    }
  }
  _silence(r, tau) { this._to(r.out.gain, 0, tau); }
  _quietRolls() {
    for (const r of this._rolls) { this._silence(r, 0.05); r.prev = null; }
    if (this._wind) this._to(this._wind.g.gain, 0, 0.1);
  }

  // ---------------------------------------------------------------- the last ten seconds
  _setHurry(on) {
    if (on === this._hurry) return;
    this._hurry = on;
    const t = this._track;
    if (!t || t.dead) return;
    this._advance(t);
    t.want = on ? 1.035 : 1;
    t.src.playbackRate.cancelScheduledValues(this.ctx.currentTime);
    t.src.playbackRate.setTargetAtTime(t.want, this.ctx.currentTime, 0.6);
  }
  // where the music is right now, integrating the same exponential glide the audio thread performs
  _advance(t) {
    const now = this.ctx.currentTime, d = now - t.at;
    if (d <= 0) return;
    const k = Math.exp(-d / 0.6);
    t.pos += t.want * d + (t.rate - t.want) * 0.6 * (1 - k);
    t.rate = t.want + (t.rate - t.want) * k;
    t.at = now;
    while (t.pos >= t.b) { t.pos -= t.b - t.a; t.lastBeat = -1; }
  }
  _pulse(timeLeft, rolling) {
    const t = this._track;
    if (!t || t.dead) return;
    this._advance(t);
    if (!this._hurry && !(rolling && !this.paused)) return;
    const n = (t.pos - t.firstBeat) / t.beat, next = Math.ceil(n), wait = ((next - n) * t.beat) / t.rate;
    if (wait > 0.09 || next === t.lastBeat) return;
    t.lastBeat = next;
    if (!this.paused) this.score.beat(next, this.ctx.currentTime + wait, t.beat / t.rate);
    if (!this._hurry) return;
    const slow = t.beat < 0.62 && timeLeft > 5;                 // on brisk tunes start at half time
    if (slow && next % 2) return;
    this.play('heart', { gain: lerp(1, 0.55, clamp(timeLeft / 10)), vary: 0, wet: 0, when: this.ctx.currentTime + wait });
  }

  // ---------------------------------------------------------------- the toymaker
  /** key: a line, or a group (see GROUPS). Returns true when the line was accepted. */
  say(key, { priority = 0, chance = 1 } = {}) {
    try {
      if (!this.ctx || Math.random() >= chance) return false;
      const V = this._voice, now = this.ctx.currentTime, group = GROUPS[key] ? key : null;
      if (REST[key] && now - (V.said?.[key] ?? -99) < REST[key]) return false;
      if (V.now) {
        if (priority > V.now.priority) this._hush();
        else { if (priority > 0) V.next = { key, priority, until: now + 3 }; return priority > 0; }
      } else if (priority <= 0) {
        if (now - V.endedAt < 4) return false;
        if (group && now - (V.groupAt.get(group) ?? -99) < 9) return false;
      }
      this._speak(key, group, priority);
      return true;
    } catch (err) { this._oops('say', err); return false; }
  }
  _speak(key, group, priority) {
    const V = this._voice, asked = this.ctx.currentTime;
    if (group) {
      let bag = V.bags.get(group);
      if (!bag?.length) V.bags.set(group, (bag = GROUPS[group].filter((k) => k !== this._lastVariant.get(`say-${group}`))));      // a refill never starts with the line just heard
      key = bag.splice(Math.floor(Math.random() * bag.length), 1)[0];
      this._lastVariant.set(`say-${group}`, key);
      V.groupAt.set(group, asked);
    }
    if (REST[key]) (V.said ||= {})[key] = asked;
    const line = (V.now = { key, priority });
    const over = () => { if (V.now === line) { V.now = null; V.endedAt = this.ctx.currentTime; this._to(this.n.speechDuck.gain, 1, 0.3); this._to(this.n.rollDuck.gain, 1, 0.3); this._nextLine(); } };
    this._manifestReady.then((m) => (m.voice?.[key] ? this._load(m.voice[key].file, true) : null)).then((buf) => {
      if (V.now !== line || !this.ctx) return;
      const t = this.ctx.currentTime;
      if (!buf || t - asked > (priority ? 2.5 : 1)) return over();           // a remark that arrives late is no remark
      const src = this.ctx.createBufferSource(), g = this.ctx.createGain();
      src.buffer = buf; g.gain.value = this._manifest?.voice?.[key]?.gain ?? 1; src.connect(g); g.connect(this.n.voiceIn);
      if (!line.wet) { const w = this.ctx.createGain(); w.gain.value = 0.18; g.connect(w); w.connect(this.n.send); }
      this._to(this.n.speechDuck.gain, 0.5, 0.06); this._to(this.n.rollDuck.gain, 0.66, 0.08);
      src.onended = () => { g.disconnect(); over(); };
      src.start(t + 0.03);
      Object.assign(line, { src, g });
    }).catch((err) => { this._oops('say', err); over(); });
  }
  _hush() {
    const V = this._voice, l = V.now;
    V.now = null; V.next = null;
    if (!l?.src) return;
    const t = this.ctx.currentTime;
    l.g.gain.setTargetAtTime(0, t, 0.02);
    l.src.stop(t + 0.12);
  }
  _nextLine() {
    const V = this._voice, n = V.next;
    V.next = null;
    if (n && this.ctx.currentTime < n.until) setTimeout(() => { if (!V.now && this.ctx) this._speak(n.key, GROUPS[n.key] ? n.key : null, n.priority); }, 220);
  }

  // ---------------------------------------------------------------- for the visuals
  level() {
    const o = this._level;
    if (!this.ctx) return o;
    const b = this._bins, hz = this.ctx.sampleRate / 512;
    this.n.fft.getByteFrequencyData(b);
    const band = (lo, hi) => { const a = Math.max(1, Math.floor(lo / hz)), z = Math.min(b.length, Math.ceil(hi / hz)); let s = 0; for (let i = a; i < z; i++) s += b[i]; return s / ((z - a) * 255); };
    // offsets measured on the shipped tracks, so each band uses most of 0..1
    o.bass = clamp((band(40, 220) - 0.25) / 0.65); o.mid = clamp((band(300, 2400) - 0.2) / 0.42); o.high = clamp(band(3500, 12000) / 0.42);
    return o;
  }
}

// Some decoders keep the encoder's leading padding; skip to just before the first real sample.
function onset(buf) {
  const d = buf.getChannelData(0), n = Math.min(d.length, buf.sampleRate * 0.12);
  let peak = 0;
  for (let i = 0; i < d.length; i += 2) peak = Math.max(peak, Math.abs(d[i]));
  for (let i = 0; i < n; i++) if (Math.abs(d[i]) > peak * 0.03) return Math.max(0, i / buf.sampleRate - 0.0015);
  return 0;
}

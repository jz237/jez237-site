// The desk: buses, echo, limiter, and a fixed set of channels that effects borrow. Nothing here is created per shot except the sample player itself.
import { SFX, LOOPS } from './recipes.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// name: [priority 0..3, reach in metres (half loudness), most at once, echo send, how far the music bows]
const RULE = {
  boost: [2, 14, 2, .25], scrape: [0, 12, 2, .3], hurt: [3, 12, 3, .2], dead: [3, 60, 1, .5, .85], lamp: [1, 14, 2, .5], empty: [1, 12, 1, .1], switch: [1, 12, 1, .1], photo: [1, 12, 1, .2], lock: [2, 12, 2, .05], pulse: [1, 16, 4, .30], prism: [2, 18, 3, .4], arc: [1, 16, 4, .35], darts: [2, 18, 3, .4], nova: [2, 26, 2, .6, .4], singularity: [2, 30, 2, .6, .5], 'singularity-pop': [3, 60, 1, .8, .8],
  hit: [0, 26, 3, .1], armor: [0, 18, 3, .25], kill: [2, 34, 3, .4], 'explode-s': [1, 24, 5, .5], 'explode-m': [2, 34, 4, .6, .28], 'explode-l': [3, 55, 3, .75, .65], shatter: [1, 18, 4, .45], carve: [1, 24, 3, .5], pickup: [1, 16, 3, .3], 'pickup-big': [2, 20, 1, .4, .3], wisp: [2, 16, 3, .6], refill: [1, 14, 1, .4], 'chime-hit': [2, 34, 4, .7], 'lava-bubble': [1, 24, 3, .4], 'water-drip': [0, 16, 2, .7], 'chime-ring': [3, 70, 5, .8, .3], 'chime-wake': [3, 90, 1, .7, .6],
  'gate-open': [3, 60, 1, .8, .4], 'gate-shut': [3, 60, 1, .8, .5], 'fall-rumble': [2, 80, 2, .5, .15], exit: [3, 70, 1, .5, .5], tide: [2, 34, 2, .4], burrow: [1, 22, 3, .4], heart: [2, 10, 2, 0], alert: [3, 12, 1, .1], 'enemy-shot': [1, 20, 5, .4], 'enemy-charge': [2, 22, 3, .3], 'enemy-lance': [2, 28, 3, .5], 'enemy-mine': [1, 18, 3, .35], 'enemy-alert': [1, 20, 3, .5], 'warden-roar': [3, 80, 1, .7, .55], 'warden-hurt': [2, 60, 2, .6, .2], 'warden-die': [3, 90, 1, .9, .85]
}, LOOPREACH = { 'chime-hum': 18, 'well-hum': 14, 'warden-hum': 34, 'auger-loop': 18, 'hush-hum': 14, 'water-drip': 20, wind: 24, 'lava-bubble': 20, engine: 14, 'boost-loop': 14 };
export class Mixer {
  constructor(ctx, lite) {
    this.ctx = ctx; this.lite = lite; const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; }, lp = f => { const n = ctx.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = f; n.Q.value = .5; return n; }, link = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[0]; }; this.g = g; this.lp = lp;
    // master: gentle glue, then a limiter, then a curve that cannot pass full scale
    this.master = g(0); const glue = ctx.createDynamicsCompressor(), lim = ctx.createDynamicsCompressor(), clip = ctx.createWaveShaper(); Object.entries({ threshold: -16, knee: 14, ratio: 2.2, attack: .012, release: .22 }).forEach(([k, v]) => { glue[k].value = v; }); Object.entries({ threshold: -5, knee: 3, ratio: 18, attack: .002, release: .12 }).forEach(([k, v]) => { lim[k].value = v; });
    const N = 4097, c = new Float32Array(N); for (let i = 0; i < N; i++) { const x = (i / (N - 1) * 2 - 1) * 2, a = Math.abs(x); c[i] = Math.sign(x) * (a < .72 ? a : .72 + .25 * Math.tanh((a - .72) / .25)); } clip.curve = c; this.makeup = g(.70); link(this.master, glue, this.makeup, lim, g(.5), clip, ctx.destination); this.end = clip;
    // world effects: dry path and two echoes (narrow tunnel, great room), all behind one filter for water and dizziness
    this.sfxVol = g(1); this.worldGain = g(1); this.worldLp = lp(20000); this.world = g(1); this.send = g(1); this.wetBig = g(.4); this.wetSmall = g(.3); link(this.world, this.worldLp, this.worldGain, this.sfxVol, this.master); this.big = ctx.createConvolver(); this.big.normalize = false; link(this.send, this.big, this.wetBig, this.worldLp); if (!lite) { this.small = ctx.createConvolver(); this.small.normalize = false; link(this.send, this.small, this.wetSmall, this.worldLp); }
    this.ui = g(1); this.ui.connect(this.sfxVol);
    // music: bows to explosions, darkens with the hull
    this.musicVol = g(1); this.musicLp = lp(20000); this.duck = g(1); this.music = g(1); this.musicEcho = g(1); link(this.music, this.duck, this.musicLp, this.musicVol, this.master); this.hallWet = g(lite ? .5 : .75); if (!lite) { this.hall = ctx.createConvolver(); this.hall.normalize = false; link(this.musicEcho, this.hall, this.hallWet, this.duck); } else { this.hall = ctx.createConvolver(); this.hall.normalize = false; link(this.musicEcho, this.hall, this.hallWet, this.duck); }
    this.voiceVol = g(1); this.voiceVol.connect(this.master);
    // cents added to every sounding note: slow motion and death pull both of these down
    const bend = () => { if (!ctx.createConstantSource) return null; const n = ctx.createConstantSource(); n.offset.value = 0; n.start(); return n; }; this.bendM = bend(); this.bendS = bend();
    this.an = ctx.createAnalyser(); this.an.fftSize = 1024; this.an.smoothingTimeConstant = .35; this.an.minDecibels = -78; this.an.maxDecibels = -22; this.bins = new Uint8Array(this.an.frequencyBinCount); this.duck.connect(this.an); this.worldLp.connect(this.an);
    this.free3 = []; this.free2 = []; this.on = []; this.loops = []; this.max3 = lite ? 14 : 26; this.max2 = lite ? 8 : 12; this.made3 = this.made2 = 0; this.last = {}; this.duckT = 0; this.turn = 0;
  }
  setRoom(which, buf) { if (this[which] && buf && this[which].buffer !== buf) this[which].buffer = buf; }
  glide(p, v, tc = .08) { p.setTargetAtTime(v, this.ctx.currentTime, tc); }
  // One channel: sampler -> filter -> level (-> direction) -> world, with its own echo send
  channel(flat, spare) {
    const F = flat ? this.free2 : this.free3; let c = F.pop(); if (c) return c; if (!spare && (flat ? this.made2 >= this.max2 : this.made3 >= this.max3)) return null; flat ? this.made2++ : this.made3++; const ctx = this.ctx; c = { flat, lp: this.lp(20000), g: this.g(0), s: this.g(0), src: null };
    c.lp.connect(c.g); c.lp.connect(c.s); c.s.connect(this.send); if (flat) c.g.connect(this.world); else { const p = c.p = ctx.createPanner(); p.panningModel = this.lite ? 'equalpower' : 'HRTF'; p.distanceModel = 'linear'; p.rolloffFactor = 0; c.g.connect(p); p.connect(this.world); } return c;
  }
  place(c, pos) { const p = c.p; if (!p) return; if (p.positionX) { p.positionX.value = pos.x; p.positionY.value = pos.y; p.positionZ.value = pos.z; } else p.setPosition(pos.x, pos.y, pos.z); }
  release(c) { const s = c.src; if (s) { c.src = null; s.onended = null; try { s.stop(); } catch { } s.disconnect(); if (this.bendS && s.detune) try { this.bendS.disconnect(s.detune); } catch { } } c.used = null; (c.flat ? this.free2 : this.free3).push(c); }
  source(c, buf, rate, loop) { const s = this.ctx.createBufferSource(); s.buffer = buf; s.loop = loop; s.playbackRate.value = rate; if (this.bendS && s.detune) this.bendS.connect(s.detune); s.connect(c.lp); c.src = s; return s; }
  // How a place sounds from here: level, filter and echo from distance and whether rock is in the way
  hear(d, reach, occ, send, out) { const a = 1 / (1 + Math.pow(d / reach, 1.6)); out.a = a * (occ ? .5 : 1); out.f = cl(19000 * Math.exp(-d / 95), 1100, 19000) * (occ ? .16 : 1); if (out.f < 420) out.f = 420; out.s = send * Math.pow(a, .55) * (occ ? .8 : 1); return out; }
  play(name, buf, { d = -1, pos = null, gain = 1, rate = 1, occ = false }) {
    const R = RULE[name] || [1, 18, 3, .3], ctx = this.ctx, now = ctx.currentTime, H = this.H ||= {}, flat = !pos; if (now - (this.last[name] ?? -9) < .028) return null; if (flat) { H.a = 1; H.f = 20000; H.s = R[3]; } else { this.hear(d, R[1], occ, R[3], H); if (H.a * gain < .012) return null; }
    const score = R[0] + H.a * Math.min(1, gain); let same = 0, oldest = null; for (const v of this.on) if (v.name === name) { same++; if (!oldest || v.t < oldest.t) oldest = v; } if (same >= R[2]) this.fade(oldest);
    let c = this.channel(flat); if (!c) { let w = null, ws = score; for (const v of this.on) if (v.c.flat === flat) { const s = v.score - Math.min(1.5, (now - v.t) / Math.max(.3, v.len) * 1.5); if (s < ws) { ws = s; w = v; } } if (!w) return null; this.drop(w); c = this.channel(flat); if (!c) return null; }
    this.last[name] = now; const s = this.source(c, buf, rate, false), v = { c, name, t: now, len: buf.duration / rate, score, pos: flat ? null : (c.at ||= { x: 0, y: 0, z: 0 }), reach: R[1], send: R[3], gain, occ, next: now + .15 }; if (pos) { v.pos.x = pos.x; v.pos.y = pos.y; v.pos.z = pos.z; this.place(c, pos); }
    for (const [p, x] of [[c.g.gain, H.a * gain], [c.s.gain, H.s * gain], [c.lp.frequency, H.f]]) { p.cancelScheduledValues(now); p.setValueAtTime(x, now); } s.onended = () => this.drop(v); s.start(now); this.on.push(v); if (R[4]) this.bow(R[4] * (flat ? 1 : cl(H.a * 1.5)) * Math.min(1, gain), Math.min(1.6, buf.duration * .22)); return v;
  }
  drop(v) { const i = this.on.indexOf(v); if (i < 0) return; this.on.splice(i, 1); this.release(v.c); }
  // Lets an old copy go quickly without a click
  fade(v) { if (!v || v.dying) return; v.dying = true; v.score = -9; v.name = ''; const now = this.ctx.currentTime; v.c.g.gain.setTargetAtTime(0, now, .018); v.c.s.gain.setTargetAtTime(0, now, .03); try { v.c.src.stop(now + .12); } catch { } }
  // The music bows under something big
  bow(k, hold = .3) { const now = this.ctx.currentTime, p = this.duck.gain; if (now < this.duckT && k < this.duckK) return; this.duckT = now + hold; this.duckK = k; p.cancelScheduledValues(now); p.setTargetAtTime(1 - .82 * k, now, .014); p.setTargetAtTime(1, now + .06 + hold, .30 + .25 * k); }
  // ---- loops: any number may exist; only the most audible are really playing ----
  loop(name, o) { const L = { name, gain: o.gain ?? 1, rate: o.rate ?? 1, pos: null, dead: false, c: null, a: 0, reach: LOOPREACH[name] || 16, occ: false, own: o.own, bus: 0 }; if (o.pos) L.pos = { x: o.pos.x, y: o.pos.y, z: o.pos.z }; this.loops.push(L); return L; }
  loopStart(L, buf, ratio) { const c = this.channel(!L.pos, true), now = this.ctx.currentTime; for (const p of [c.g.gain, c.s.gain]) { p.cancelScheduledValues(now); p.setValueAtTime(0, now); } c.lp.frequency.cancelScheduledValues(now); c.lp.frequency.setValueAtTime(8000, now); if (L.pos) this.place(c, L.pos); const s = this.source(c, buf, L.rate * ratio, true); s.start(now, Math.random() * buf.duration); L.c = c; L.lr = 0; L.la = L.lf = -1; }
  loopStop(L, tc = .12) { const c = L.c; if (!c) return; L.c = null; const now = this.ctx.currentTime; c.g.gain.setTargetAtTime(0, now, tc); c.s.gain.setTargetAtTime(0, now, tc); c.src.onended = () => this.release(c); try { c.src.stop(now + tc * 6); } catch { this.release(c); } }
  // Called about twenty times a second
  refresh(eye, blocked, bank, ratio) {
    const now = this.ctx.currentTime, H = this.H ||= {}; let rays = this.lite ? 1 : 3; const N = this.on.length + this.loops.length;
    for (const v of this.on) if (v.pos && !v.dying && now > v.next && v.len > .5) { v.next = now + .12; const d = Math.hypot(v.pos.x - eye.x, v.pos.y - eye.y, v.pos.z - eye.z); if (v.len > 1.2 && rays > 0) { rays--; v.occ = blocked(v.pos, d); } this.hear(d, v.reach, v.occ, v.send, H); this.glide(v.c.g.gain, H.a * v.gain, .06); this.glide(v.c.s.gain, H.s * v.gain, .1); this.glide(v.c.lp.frequency, H.f, .08); }
    for (let i = this.loops.length - 1; i >= 0; i--) { const L = this.loops[i]; if (L.dead) { this.loopStop(L, L.fade ?? .12); this.loops.splice(i, 1); continue; } if (L.pos) { const d = Math.hypot(L.pos.x - eye.x, L.pos.y - eye.y, L.pos.z - eye.z); L.d = d; L.a = L.gain / (1 + Math.pow(d / L.reach, 1.6)); if (d > L.reach * 9) L.a = 0; } else { L.d = 0; L.a = L.gain; } }
    this.loops.sort((a, b) => b.a - a.a); const most = this.lite ? 7 : 14, n = this.loops.length; this.turn++;
    for (let i = 0; i < n; i++) { const L = this.loops[i], want = i < most && L.a > .008; if (!want) { if (L.c) this.loopStop(L, .2); continue; } if (!L.c) { const b = bank.loop(L.name); if (!b) continue; if (L.pos) L.occ = blocked(L.pos, L.d); this.loopStart(L, b, LOOPS[L.name].tune ? ratio(L) : 1); } if (L.pos && (this.turn + i) % 5 === 0 && rays > 0) { rays--; L.occ = blocked(L.pos, L.d); }
      if (L.pos) { this.hear(L.d, L.reach, L.occ, .22, H); this.place(L.c, L.pos); } else { H.a = 1; H.f = 18000; H.s = .08; } const a = H.a * L.gain, r = L.rate * (LOOPS[L.name].tune ? ratio(L) : 1); if (Math.abs(a - L.la) > .004 || Math.abs(H.f - L.lf) > 60) { this.glide(L.c.g.gain, a, .07); this.glide(L.c.s.gain, H.s * L.gain, .1); this.glide(L.c.lp.frequency, H.f, .1); L.la = a; L.lf = H.f; } if (Math.abs(r - L.lr) > .0015) { if (L.lr) this.glide(L.c.src.playbackRate, r, .07); else L.c.src.playbackRate.value = r; L.lr = r; } }
  }
  low() { this.an.getByteFrequencyData(this.bins); const b = this.bins, hz = this.ctx.sampleRate / 1024, n = Math.max(2, Math.round(150 / hz)); let s = 0; for (let i = 1; i <= n; i++) s += b[i]; return s / n / 255; }
}
export const KNOWN = name => !!SFX[name], KNOWNLOOP = name => !!LOOPS[name], rule = name => RULE[name];

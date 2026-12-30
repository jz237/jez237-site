// Plays the score: a look-ahead scheduler walks the written harmony and dresses it by mode, intensity and by which chimes are awake.
import { TUNES, MIX, LAYERS, TRIM, PACE, MOTIF } from './tunes.js';
import { INSTR } from './instruments.js';
import { BOW, GIVE, PLAY, SONG, join } from './songs.js';
const mod = (a, b) => ((a % b) + b) % b, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), R = Math.random;
const NONE = { gain: 0 }; // a note is shut until its envelope opens it: born open, it could let one sample through and click
export class Score {
  // out: where the dry music goes; echo: input of the music's reverb; bank: rendered samples; bend: a node carrying cents, wired to every note
  constructor(ctx, out, echo, bank, bend, lite) {
    this.ctx = ctx; this.bank = bank; this.bend = bend; this.lite = lite; this.live = 0; this.cap = lite ? 32 : 56; this.beats = []; this.L = {}; this.out = out;
    for (const k in LAYERS) { const g = ctx.createGain(), s = ctx.createGain(); g.gain.value = 0; s.gain.value = LAYERS[k]; g.connect(out); g.connect(s); s.connect(echo); this.L[k] = { g, want: 0 }; }
    // these two are not in the mix of any mode: what is played when the music is silent, and bells across a valley, which are nearly all echo
    this.L.solo.g.gain.value = 2.4; { const far = this.L.far.g, l = ctx.createBiquadFilter(), d = ctx.createGain(); far.disconnect(out); l.type = 'lowpass'; l.frequency.value = 1500; d.gain.value = .45; far.connect(l); l.connect(d); d.connect(out); far.gain.value = 2; } this.C = {}; this.haste = 1; this.dusk = 0; this.season = -1; this.breath = false; this.held = null; this.songT = -1; this.verse = 0; this.roof = 0; this.roofed = 0; // 1: rock overhead, in a tune that knows the sky
    // the sub: one sine that follows the bass
    this.sub = ctx.createOscillator(); this.sub.frequency.value = 36.7; this.subG = ctx.createGain(); this.subG.gain.value = .045; this.sub.connect(this.subG); this.subG.connect(this.L.drone.g); if (bend && this.sub.detune) bend.connect(this.sub.detune); this.sub.start();
    this.beds = {}; this.voices = [0, 0, 0]; this.heard = [0, 0, 0]; this.mode = 'silence'; this.next = 0; this.pos = 0; this.x = 0; this.key = 0; this.lift = 0; this.slow = 1; this.phase = 0; this.bloom = 0; this.plan = []; this.gen = 0; this.round = 0; this.setTune('title', 0); this.want = 'silence';
  }
  // ---- controls ----
  setTune(id, shift = 0) { const t = TUNES[id] || TUNES.geode; if (this.tune === t && this.key === shift) return; this.tune = t; this.id = id; this.key = shift; this.pos = 0; this.lift = 0; this.phase = 0; this.plan = []; this.fits = {}; this.fresh = true; this.bright = false; this.round = 0; this.turn = 0; this.up = null; this.told = false; this.since = 0; this.rest = undefined; this.haste = 1; if (!t.alone) this.hush(); }
  setMode(m) { if (!MIX[m]) m = 'explore'; this.want = m; }
  setVoice(i, v) { if (i >= 0 && i < 3) this.voices[i] = v; }
  // A chime has just begun to sing: its line enters on the next lean of the bar, and everything opens for a moment
  sing(i) { this.setVoice(i, 1); this.heard[i] = 0; this.bloom = 1; this.arrive = i; }
  quiet() { this.voices[0] = this.voices[1] = this.voices[2] = 0; this.bloom = 0; }
  get singing() { return this.voices.reduce((a, v) => a + (v >= 1 ? 1 : 0), 0); }
  // A hollow passed on the way up brings its tune
  voice(id) { if (this.tune.own === 'climb') join(this, id); }
  // A bell across the valley, on a note of the moment: the lower ones first, each from its own side
  distant(i = 0) { const c = this.chordAt(Math.max(0, this.pos - 1)), d = c.t[[0, 2, 1, 3, 2, 0, 3, 1, 2, 0][mod(i, 10)] % c.t.length], k = i % 3 === 1 ? 'hand' : 'tower', t = this.ctx.currentTime + .03, pan = [-.7, .5, -.25, .75, 0, -.55, .3, -.8, .6, -.1][mod(i, 10)]; let m = this.midi(d); while (m > 69) m -= 12; while (m < 55) m += 12; if (k === 'hand') m += 12; this.note(k, m, t, 0, .13, 'far', { pan, must: 1 }); this.note(k, m, t + 1.9, 0, .055, 'far', { pan: -pan, must: 1 }); }
  // ---- outside the modes ----
  tell(list, late = 0) { const t = this.ctx.currentTime + .03 - late, g = this.L.solo.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(3.5, t, .02); for (const [at, inst, m, dur, v, pan] of list) this.note(inst, m, t + at, dur, v, 'solo', { pan, must: 1, at: dur > 1.4 ? .45 : .12, rel: dur > 1.4 ? 1.1 : .5, swell: dur ? 1.1 : 0 }); }
  hush() { if (this.songT >= 0) this.L.solo.g.gain.setTargetAtTime(0, this.ctx.currentTime, .3); this.songT = -1; }
  // The last song. Each verse waits for its stroke of the bell; if the stroke is not heard, it goes on alone
  sung(k) { if (k && this.songT < 0 || k && k !== this.verse) return; this.verse = k + 1; if (!k) this.songT = this.ctx.currentTime; this.tell(SONG[k]); }
  get singingLast() { return this.songT >= 0; }
  bow() { this.tell(BOW); } give() { this.tell(GIVE); }
  solos(now) {
    if (this.songT >= 0) { const u = now - this.songT; if (this.verse < 4 && u > [0, 2.1, 4.7, 7.3][this.verse]) this.sung(this.verse); if (u > 13.5) this.songT = -1; }
    // the one breath that is held while everything else is quiet
    if (this.breath && !this.held) { const s = this.bank.note('oo', 57); if (s) { const c = this.ctx, src = c.createBufferSource(), g = new GainNode(c, NONE); src.buffer = s.buf; src.loop = true; src.playbackRate.value = Math.pow(2, (57 - s.key) / 12); src.connect(g); g.connect(this.L.solo.g); this.L.solo.g.gain.setTargetAtTime(2.4, now, .05); g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.042, now + 3.5); src.start(now); src.onended = () => { src.disconnect(); g.disconnect(); }; this.held = { src, g }; } }
    else if (!this.breath && this.held) { const h = this.held; this.held = null; h.g.gain.cancelScheduledValues(now); h.g.gain.setTargetAtTime(0, now, .5); h.src.stop(now + 3); }
  }
  // Scale step to midi note, in the current key
  midi(d) { const s = this.bright ? TUNES.geode.scale : this.tune.scale; return this.tune.root + this.key + this.lift + s[mod(d, 7)] + 12 * Math.floor(d / 7); }
  chordAt(pos) { const C = this.chords; return C[Math.floor(pos / (this.tune.bar * 2)) % C.length]; }
  get chords() { return this.bright ? TUNES.geode.chords : this.tune.chords; }
  get lines() { return this.bright ? TUNES.geode.lines : this.tune.lines; }
  // The chord tone that needs the least bending from A: keeps weapons punchy while still in tune
  nearRatio() { const c = this.chordAt(Math.max(0, this.pos - 1)); let b = 12; for (let i = 0; i < 4 && i < c.t.length; i++) { let s = mod(this.midi(c.t[i]) - 69, 12); if (s > 6) s -= 12; if (Math.abs(s) < Math.abs(b)) b = s; } return Math.pow(2, b / 12); }
  rootRatio(step = 0) { let s = mod(this.midi(step) - 69, 12); if (s > 6) s -= 12; return Math.pow(2, s / 12); }
  // ---- one note ----
  note(inst, midi, t, dur, vel, layer, o = {}) {
    if (this.live >= this.cap + (this.tune.own ? this.lite ? 4 : 12 : 0) && !o.must) return; const L = this.L[layer]; if (!L || vel < .004) return; const def = INSTR[inst], drum = def.drum, s = this.bank.note(inst, midi); if (!s) return; const ctx = this.ctx, src = ctx.createBufferSource(), g = new GainNode(ctx, NONE); src.buffer = s.buf; src.playbackRate.value = drum ? (o.rate || 1) : Math.pow(2, (midi - s.key) / 12); if (this.bend && src.detune) this.bend.connect(src.detune);
    let p = null; if (o.pan && ctx.createStereoPanner) { p = ctx.createStereoPanner(); p.pan.value = cl(o.pan, -1, 1); src.connect(g); g.connect(p); p.connect(L.g); } else { src.connect(g); g.connect(L.g); }
    t = Math.max(t, ctx.currentTime + .002); const G = g.gain; let end;
    if (def.loop) { src.loop = true; const at = Math.min(o.at ?? .5, dur * .8), rel = o.rel ?? .8; G.setValueAtTime(0, t); G.linearRampToValueAtTime(vel, t + at); if (o.swell) G.linearRampToValueAtTime(vel * o.swell, t + dur); else G.setValueAtTime(vel, t + dur); G.setTargetAtTime(0, t + dur, rel / 3.5); end = t + dur + rel * 1.5; src.start(t, R() * s.buf.duration); src.stop(end); }
    else { G.setValueAtTime(vel, t); if (dur) { G.setValueAtTime(vel, t + dur); G.setTargetAtTime(0, t + dur, .12); end = t + dur + .7; src.start(t); src.stop(end); } else src.start(t); }
    this.live++; src.onended = () => { this.live--; src.disconnect(); g.disconnect(); p?.disconnect(); if (this.bend && src.detune) try { this.bend.disconnect(src.detune); } catch { } };
  }
  hit(inst, t, vel, layer = 'drums', o = {}) { const K = INSTR[inst].keys; this.note(inst, K[Math.floor(R() * K.length)], t, 0, vel * (.88 + R() * .2), layer, { rate: 1 + (R() - .5) * .04, must: this.live < this.cap * 1.4, ...o }); }
  // The long beds under everything, swapped with a cross-fade when the key changes
  bed(name, layer, midi, vel, t) {
    const old = this.beds[name]; if (old && old.midi === midi) return; const s = this.bank.note(name, midi); if (!s) return; const ctx = this.ctx, src = ctx.createBufferSource(), g = new GainNode(ctx, NONE); src.buffer = s.buf; src.loop = true; src.playbackRate.value = Math.pow(2, (midi - s.key) / 12); if (this.bend && src.detune) this.bend.connect(src.detune); src.connect(g); g.connect(this.L[layer].g); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vel, t + 2.5); src.start(t, R() * s.buf.duration); src.onended = () => { src.disconnect(); g.disconnect(); if (this.bend && src.detune) try { this.bend.disconnect(src.detune); } catch { } };
    if (old) { old.g.gain.cancelScheduledValues(t); old.g.gain.setTargetAtTime(0, t, .7); old.src.stop(t + 4); } this.beds[name] = { src, g, midi };
  }
  // ---- the scheduler: call often; writes everything due before `horizon` seconds from now ----
  pump(horizon = .3) {
    const now = this.ctx.currentTime; this.solos(now); if (this.want === 'silence' && this.mode === 'silence') { this.next = 0; return; } if (this.next < now - .02) { if (this.next < now - 1) { for (const k in TRIM) this.L[k].want = -1; } this.next = now + .06; }
    let guard = 0; while (this.next < now + horizon && guard++ < 24) { this.unit(this.next); this.next += this.unitSec(); this.pos = (this.pos + 1) % (this.tune.bar * 2 * this.chords.length); }
    while (this.beats.length > 64) this.beats.shift();
  }
  unitSec() { return 60 / this.tune.bpm * (this.tune.unit || 1) / (PACE[this.mode] || 1) / this.slow / this.haste; }
  mixTo(t, soft) { const M = MIX[this.mode], own = this.tune.mix?.[this.mode]; for (const k in TRIM) { const L = this.L[k], m = own?.[k] || M[k] || [0, 0]; let v = m[0] + (m[1] - m[0]) * this.x; if (this.bloom > .1 && this.mode !== 'fall') { if (k === 'pad' || k === 'shimmer' || k === 'chimes' || k === 'bells') v *= 1 + .5 * this.bloom; if (k === 'drums' || k === 'tick') v *= 1 - .4 * this.bloom; } if (this.tune.sky && !this.bright) v *= k === 'pad' ? this.roof : k === 'drone' || k === 'pulse' ? 1 : 1 - this.roof; if (Math.abs(v - L.want) < .01) continue; L.g.gain.setTargetAtTime(v * TRIM[k], t, v > L.want ? .3 : soft ? 1.1 : .7); L.want = v; } }
  unit(t) {
    let T = this.tune; const u = this.pos % T.bar, bar0 = u === 0; let lean = false; { let a = 0; for (const g of T.groups) { if (a === u) lean = true; a += g; } }
    // modes change on bar lines; danger may come in on any lean of the bar
    const rank = { silence: 0, title: 1, explore: 1, victory: 1, climb: 1, finale: 1, combat: 2, warden: 3, fall: 4 };
    if (this.want !== this.mode && (bar0 || this.fresh || this.mode === 'silence' || (lean && rank[this.want] > rank[this.mode]))) this.enter(t);
    this.fresh = false; T = this.tune; if (bar0) { this.bloom *= .55; if (this.mode === 'fall' && this.pos === 0) this.lift = Math.min(5, this.lift + 1); if (this.mode === 'warden' && this.pos % (T.bar * 2) === 0) this.lift = T.lifts ? T.lifts[Math.max(0, Math.min(2, this.phase - 1))] : Math.max(0, Math.min(3, this.phase - 1)); } if (bar0 || (lean && (this.x > (this.mx || 0) + .15 || this.roof !== this.roofed))) { this.mx = this.x; this.roofed = this.roof; this.mixTo(t, true); }
    const n = this.pos, U = this.unitSec(), W = this.mode, x = this.x, bar = Math.floor(n / T.bar), chord = this.chordAt(n), cs = n % (T.bar * 2) === 0, S = this.singing, D = this.L, on = k => D[k].want > .02, hot = W === 'combat' || W === 'warden' || W === 'fall', tier = W === 'fall' ? 2 : W === 'warden' ? (x > .5 || this.phase > 1 ? 2 : 1) : x < .34 ? 0 : x < .7 ? 1 : 2, step = U / T.sub, cl = T.bar * 2;
    if ((T.beat ? n % T.beat === 0 : lean) && W !== 'silence') { const bar0 = T.beat ? cs : u === 0, s = W === 'title' ? (bar0 ? .55 : .25) : W === 'explore' ? (bar0 ? .75 : .32) + x * .2 : W === 'victory' ? (bar0 ? .7 : .4) : bar0 ? 1 : .8; this.beats.push({ t, s: Math.min(1, s), bar: bar0 }); if (T.clock && on('tick')) this.hit(T.clock, t, (bar0 ? .54 : .40) * (hot ? .82 : 1), 'tick', { rate: n / T.beat % 2 ? .84 : 1, pan: n / T.beat % 2 ? .3 : -.3, must: 1 }); }
    if (W === 'silence') return;
    const C = this.C; if (T.own && !this.bright) { C.t = t; C.n = n; C.U = U; C.W = W; C.hot = hot; C.x = x; C.sing = S; C.chord = chord; C.ci = Math.floor(n / (T.bar * 2)) % this.chords.length; C.tier = tier; C.on = on; }
    if (T.alone) { if (bar0) this.beds2(t); PLAY[T.own](this, C); return; }
    // beds and sub
    if (bar0) this.beds2(t);
    if (cs) { let b = this.midi(chord.b); while (b > 40) b -= 12; while (b < 28) b += 12; this.sub.frequency.setTargetAtTime(440 * Math.pow(2, (b - 69) / 12), t, .12); }
    // harmony: hollow at first, fuller with each voice that wakes
    if (cs && on('pad')) { const k = Math.min(chord.t.length, W === 'title' || W === 'victory' ? 4 : 2 + S), dur = cl * U - .25, v = .20 / Math.sqrt(k) * 1.4; for (let i = 0; i < k; i++) { const m = this.midi(chord.t[i]) - (chord.t[i] >= 7 ? 12 : 0); this.note('oo', m, t + i * .03, dur, v, 'pad', { at: hot ? .4 : 1.3, rel: 1.6, pan: (i % 2 ? 1 : -1) * (.25 + i * .15) }); if (S > 1 || W === 'victory' || hot) this.note('ah', m, t + .02, dur, v * (hot ? .55 : .35), 'pad', { at: hot ? .5 : 1.8, rel: 1.4, pan: (i % 2 ? -1 : 1) * .4 }); } let b = this.midi(chord.b) - 12; while (b < 41) b += 12; this.note('oo', b, t, dur, .17, 'pad', { at: .9, rel: 1.5 }); }
    if (cs && on('glass') && R() < .85) { const d = chord.t[Math.floor(R() * chord.t.length)] + 7; this.note('glass', this.midi(d), t + U * (R() < .5 ? 0 : 1), (cl - 2) * U, .085, 'glass', { at: 1.8, rel: 2.2, pan: (R() - .5) * 1.4 }); if (R() < .4) this.note('glass', this.midi(d + (R() < .5 ? 2 : 4)), t + U * 2, (cl - 3) * U, .05, 'glass', { at: 2, rel: 2.4, pan: (R() - .5) * 1.6 }); }
    if (cs && T.deep) this.deeps(T, t, U, chord, hot, x, on);
    this.chimes(t, n, U, hot, W); if (T.own && !this.bright) PLAY[T.own](this, C); this.melody(t, n, U, W, S, hot);
    // little steps
    for (let i = 0; i < T.sub; i++) {
      const s = u * T.sub + i, st = t + i * step, hum = hot ? 0 : (R() - .3) * .018;
      if (on('bells')) { const c = T.arp[s % T.arp.length]; if (c !== '.' && (W === 'title' || W === 'victory' ? R() < .8 : hot ? true : R() < .42 + x * .3 + S * .06)) { const up = R() < .3 ? 7 : 0, d = chord.t[+c % chord.t.length] + (T.root > 53 ? 0 : 7) + up; this.note(T.bells === 'tower' && R() < .4 ? 'bell' : T.bells, this.midi(d), st + hum, hot ? 1.4 : 0, (.085 + R() * .06) * (up ? .7 : 1), 'bells', { pan: (R() * 2 - 1) * T.wide }); } }
      if (on('bells') && !this.bright) {
        if (T.run && this.runs) { const c = T.run[(n % cl) * T.sub + i]; if (c !== '.' && c) { const d = chord.t[+c % 4] + 7 * Math.floor(+c / 4); this.note('pluck', this.midi(d), st + hum, hot ? .5 : 0, (.095 + .018 * +c) * (hot ? .7 : 1) * (.9 + R() * .2), 'bells', { pan: (+c / 6 - .5) * .9 }); } }
        if (T.rain && R() < T.rain * (hot ? .5 : 1)) this.note('bell', this.midi(chord.t[Math.floor(R() * 4)] + 14), st + R() * step * .6, 0, .018 + R() * R() * .05, 'bells', { pan: R() * 1.8 - .9 });
      }
      if (on('pulse')) { const c = T.ost[tier][s % T.ost[tier].length]; if (c !== '.') { const q = +c, d = q === 0 ? chord.b : chord.t[(q - 1) % chord.t.length], acc = i === 0 ? 1 : .72; if (q === 0) { let b = this.midi(d) - 12; while (b > 45) b -= 12; while (b < 28) b += 12; this.note('bass', b, st, step * 3, .30 * acc, 'pulse'); } let p = this.midi(d); while (p > 64) p -= 12; while (p < 50) p += 12; this.note('pluck', p, st, .3, .24 * acc, 'pulse', { pan: (s % 2 ? .35 : -.35) }); } }
      if (on('drums')) { const fill = hot && bar % 4 === 3 && u === T.bar - 1, a = T.drums.low[tier][s], b = T.drums.mid[tier][s]; if (a === 'X') this.hit('low', st, .62); else if (a === 'x') this.hit('low', st, .34, 'drums', { rate: 1.12 }); if (b === 'o' || (fill && R() < .8)) this.hit('mid', st, .28 + (fill ? i * .05 : 0), 'drums', { pan: (R() - .5) * 1.1, rate: .92 + R() * .2 }); if (hot && tier > 0 && s % (T.sub * 2) === T.sub) this.hit('rim', st, .2, 'drums', { pan: .3 }); }
      if (on('tick')) { const every = tier === 2 ? 1 : tier === 1 ? 2 : 4; if (s % every === 0 && (hot || R() < (T.clock ? .12 : .5))) { const acc = i === 0 ? 1 : i % 2 ? .45 : .65; if (R() < (hot ? .8 : 1)) this.hit(hot && (s % 4 !== 2 || T.tick === 'tickanvil' && s % T.bar) ? 'husk' : T.tick, st, (hot ? .5 : .32) * acc, 'tick', { pan: (R() * 2 - 1) * .8, rate: .9 + R() * .25 }); } if (W === 'fall' && i % 2 === 0) this.hit(T.tick, st, .34, 'tick', { pan: i ? .5 : -.5 }); }
    }
    // low horns lean on the bar when it gets serious
    if (on('horn') && lean && (W === 'warden' || W === 'fall' || x > .5)) { let b = this.midi(chord.b); while (b > 47) b -= 12; while (b < 35) b += 12; const long = bar0; this.note('horn', b, t, long ? U * 1.7 : U * .55, long ? .26 : .17, 'horn', { at: .03, rel: .3, swell: long ? 1.3 : 0, pan: -.2 }); if (bar0) this.note('horn', b + 7, t, U * 1.4, .13, 'horn', { at: .05, rel: .35, pan: .3 }); if (bar0 && x > .7) this.note('horn', this.midi(chord.t[1]) - (this.midi(chord.t[1]) > 60 ? 12 : 0), t, U * 1.4, .10, 'horn', { at: .06, rel: .35, pan: .1 }); }
    if (cs && hot && n === 0) this.hit('sub', t, .5, 'drums');
    if (hot && n === cl * this.chords.length - T.bar) this.note('swell', 0, t, T.bar * U, .5, 'tick');
  }
  beds2(t) { let r = this.midi(0) - 12; while (r > 43) r -= 12; this.bed('drone', 'drone', r, .24, t); this.bed('shimmer', 'shimmer', 69 + Math.round(12 * Math.log2(this.rootRatio())), .42, t); }
  // What only the deep hollows play, once for each chord: a bass that turns as slowly as a planet, and open fifths with a current in them
  deeps(T, t, U, chord, hot, x, on) {
    this.runs = R() < (hot ? .9 : .7); if (this.bright || !on('pad')) return; let b = this.midi(chord.b); while (b > 46) b -= 12; while (b < 34) b += 12;
    if (T.walk) { let a = 0; for (const [d, len] of T.walk) { const f = this.midi(chord.b + d) - this.midi(chord.b); this.note('horn', b + (f > 5 && b > 41 ? f - 12 : f), t + a * U, len * U * .96, hot ? .09 : .12, 'pad', { at: len * U * .4, rel: 1.2, swell: .7, pan: d ? .25 : -.15 }); a += len; } }
    if (T.tremor) { const L = T.bar * 2 * U, v = hot ? .10 + .05 * x : .085; let m = this.midi(chord.t[0]); while (m > 60) m -= 12; while (m < 48) m += 12; this.note('tremor', m, t, L * .8, v, 'pad', { at: L * .5, rel: 1.6, swell: 1.2, pan: -.55 }); this.note('tremor', m + 7, t + U * 2, L * .7, v * .8, 'pad', { at: L * .5, rel: 1.8, swell: 1.2, pan: .55 }); }
  }
  // Crossing into a new mode
  enter(t) { const was = this.mode; this.mode = this.want; const hot = { combat: 1, warden: 1, fall: 1 }; this.lift = 0; const br = this.mode === 'victory'; if (br !== this.bright) { this.bright = br; this.fits = {}; } if (this.mode === 'victory' || this.mode === 'fall' || this.mode === 'warden' || this.tune.alone || (hot[this.mode] && !hot[was])) { this.pos = 0; this.plan = []; } if (hot[this.mode] && !(was in hot) && !(this.tune.plain && this.mode === 'combat')) { this.L.drums.g.gain.setTargetAtTime(.8 * TRIM.drums, t, .02); this.L.drums.want = .8; this.hit('sub', t, this.mode === 'combat' ? .45 : .9, 'drums', { must: 1 }); this.hit('low', t, .6, 'drums', { must: 1 }); } if (this.mode === 'victory') this.bloom = 1; this.mixTo(t, false); }
  // ---- the three chimes' voices ----
  chimes(t, n, U, hot, W) {
    const cl = this.tune.bar * 2, ci = Math.floor(n / cl) % this.chords.length, at = n % cl, all = W === 'title' || W === 'victory'; if (!this.L.chimes.want) return;
    for (let i = 0; i < 3; i++) {
      const lv = all ? 1 : this.voices[i]; if (lv <= .02) { this.heard[i] = 0; continue; } let a = 0; const line = this.lines[i][ci], k = this.bright ? (cl / 8) : 1;
      for (const [d, len0] of line) { const len = len0 * k, first = !this.heard[i]; if (Math.round(a) === at || (first && at >= a && at < a + len - 1)) { const dur = (a + len - at) * U, m = this.midi(d), pan = [-.42, .42, 0][i], v = lv >= 1 ? 1 : lv * .55, o = { at: first ? Math.min(1.6, dur * .6) : hot ? .10 : .35, rel: hot ? .5 : 1.1, swell: 1.12 }; this.heard[i] = 1; const burst = this.arrive === i ? 1.35 : 1; if (this.arrive === i) this.arrive = -1;
        if (i === 0) { this.note('ah', m, t, dur, .25 * v * burst, 'chimes', { ...o, pan }); this.note('oo', m, t, dur, .22 * v, 'chimes', { ...o, pan: pan - .3 }); }
        else if (i === 1) { this.note('ah', m, t, dur, .20 * v * burst, 'chimes', { ...o, pan }); this.note('glass', m, t, dur, .14 * v * burst, 'chimes', { ...o, pan: pan + .3 }); }
        else { this.note('ah', m, t, dur, .21 * v * burst, 'chimes', { ...o, pan: .12 }); this.note('glass', m + 12, t, dur, .05 * v, 'chimes', { ...o, pan: -.25 }); if (lv >= 1) this.note('bell', m + 12, t, 0, .10 * burst, 'chimes', { pan: .2 }); } }
        a += len; }
    }
  }
  // ---- the motif, told a little further with every chime ----
  melody(t, n, U, W, S, hot) {
    if (!(this.L.lead.want > .02)) return; const cl = this.tune.bar * 2, span = cl * this.chords.length;
    if (n % cl === 0) {
      if (!n) this.round++; if (!this.bright && this.tune.tells?.[W]) return; const ci = n / cl, all = W === 'title' || W === 'victory' || W === 'fall', want = all ? 8 : [3, 5, 7, 8][S], half = ci % 2; let how = null;
      if (W === 'fall') how = half ? 'shutHigh' : 'shut'; else if (W === 'warden') how = half ? (S ? 'plain' : null) : 'low'; else if (W === 'combat') how = ci === 0 ? 'plain' : ci === 2 && R() < .6 ? 'mirror' : null; else if (all) how = ['plain', null, 'high', 'mirror'][ci]; else how = ci === 0 ? 'plain' : ci === 2 && R() < .75 ? ['mirror', 'high', 'plain'][Math.floor(R() * 3)] : null;
      if (how) this.compose(how, n, want, W, ci);
    }
    for (let i = this.plan.length - 1; i >= 0; i--) { const e = this.plan[i]; if (e.u >= n && e.u < n + 1) { const tt = t + (e.u - n) * U, o = { at: hot ? .04 : .12, rel: .9, pan: e.pan, swell: 1.1 }; let m = this.midi(e.d); if (e.inst === 'horn') while (m < 38) m += 12; if (!INSTR[e.inst].loop) this.note(e.inst, m, tt, 0, e.v * 1.15, 'lead', o); else this.note(e.inst, m, tt, e.len * U * .97, e.v, 'lead', o); if (e.also) this.note(e.also, m, tt, 0, e.v * .55, 'lead', { pan: -e.pan }); this.plan.splice(i, 1); } else if (e.u < n || e.u >= n + span) this.plan.splice(i, 1); }
  }
  compose(how, n, count, W, ci) {
    const T = this.tune, own = T.theme && !this.bright && how[0] !== 's' && how !== 'twin' && (how === 'low' || this.round % 2 === 0), base = own ? T.span : T.rhythm; let deg = (own ? T.theme : MOTIF).slice(), len = base.slice(); if (how === 'mirror') deg = deg.map(d => 4 - d); if (how[0] === 's') { deg = [6, 0, 4, 1, 3, 2, 2, 2]; deg.length = 6; len = base.slice(0, 6); } deg = deg.slice(0, count); len = len.slice(0, count); if (count < 8 && how[0] !== 's') len[len.length - 1] = base[7]; if (how[0] === 's') len[5] = base[7];
    // move it stepwise until its long notes sit on the harmony
    const id = how + ci + '/' + count + (own ? 'o' : ''); let off = this.fits[id]; if (off === undefined) { let best = 1e9; for (const o of [0, -1, 1, -2, 2, -3, 3]) { let a = n, c = Math.abs(o) * .16; deg.forEach((d, i) => { const ch = this.chordAt(Math.floor(a)); if (!ch.t.some(q => mod(q - d - o, 7) === 0)) { c += len[i]; if (ch.t.some(q => { const z = mod(this.midi(d + o) - this.midi(q), 12); return z === 1; })) c += len[i] * .8; } a += len[i]; }); if (c < best) { best = c; off = o; } } this.fits[id] = off; }
    const hi = 7, oct = how === 'low' ? -14 : how === 'twin' || how === 'high' || how === 'shutHigh' ? 7 : 0, inst = how === 'low' ? 'horn' : how === 'twin' ? 'celesta' : W === 'fall' ? (how === 'shut' ? 'ah' : 'bell') : W === 'warden' ? 'ah' : W === 'combat' ? 'glass' : W === 'title' ? (how === 'plain' ? 'glass' : how === 'high' ? 'bell' : 'ah') : how === 'plain' ? 'glass' : how === 'high' ? 'bell' : ['oo', 'bell'][ci % 2]; const v = { celesta: .17, horn: .30, ah: .24, bell: .20, glass: .20, oo: .26 }[inst]; let a = n;
    deg.forEach((d, i) => { this.plan.push({ u: a, d: d + off + hi + oct, len: len[i], v: v * (.85 + .15 * (i % 2)), inst, pan: how === 'plain' ? -.18 : .22, also: W === 'title' && how === 'plain' && i % 2 === 0 || W === 'victory' ? 'bell' : W === 'warden' && inst === 'ah' ? 'tower' : null }); a += len[i]; });
  }
  // Beat pulse 0..1 for the lights, at audio time t
  pulse(t) { let b = 0; const Q = this.beats; while (Q.length > 1 && Q[1].t <= t) Q.shift(); for (const q of Q) { if (q.t > t) break; b = Math.max(b, q.s * Math.exp(-(t - q.t) * 6.5)); } return b; }
  dispose() { try { this.held?.src.stop(); } catch { } for (const k in this.beds) try { this.beds[k].src.stop(); } catch { } try { this.sub.stop(); } catch { } for (const k in this.L) this.L[k].g.disconnect(); }
}

// The score that answers the marble: short phrases in the world's own key when something good happens, and music that opens as
// the marble picks up speed. Everything is synthesized here from the key of each recorded track (found by chroma analysis of
// the shipped files); there are no sound files behind it. GameAudio owns the nodes and calls `follow` and `beat`.
import { SCALES } from './synth.mjs';

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const semis = (n) => 2 ** (n / 12);
/** Tonic (0 = C) and mode of each track. */
export const KEYS = {
  cabinet: [7, false], workbench: [11, false], clockwork: [7, false], porcelain: [2, true],
  papersky: [9, false], sweetshop: [5, false], starglass: [1, true], dream: [0, true],
  railway: [2, true], classic: [0, false],
};
// Semitones above the tonic. Three crystals make one sentence: each phrase starts and ends higher, and only the third comes home.
const PHRASES = {
  crystal1: [[0, 4, 7], [0, 3, 7]], crystal2: [[4, 7, 9], [3, 7, 10]], crystal3: [[7, 9, 14, 12], [7, 10, 14, 12]],
  checkpoint: [[4, 12], [3, 12]], goal: [[0, 7, 12, 16], [3, 10, 15, 19]],
};
export const phrase = (name, minor) => PHRASES[name][minor ? 1 : 0];
/** The tonic a cheerful major sound should be tuned to: the key itself, or its relative major in a minor world. */
export const bright = ([root, minor]) => (minor ? (root + 3) % 12 : root);
/** Shortest way, in semitones, from the pitch class a recording is in to the one we want. */
export const toward = (from, to) => ((to - from + 18) % 12) - 6;

// The instrument of each world: [ratio, level, seconds to fade] per partial, then attack in seconds.
const BELLS = {
  cabinet: [[[1, 1, 0.8], [4, 0.22, 0.22]], 0.002], workbench: [[[1, 1, 0.42], [2, 0.12, 0.3], [5.4, 0.2, 0.05]], 0.001],
  clockwork: [[[1, 1, 0.95], [2, 0.3, 0.5], [6.27, 0.18, 0.16]], 0.001], porcelain: [[[1, 1, 0.8], [3, 0.32, 0.4], [5, 0.14, 0.14]], 0.001],
  papersky: [[[1, 1, 0.6], [2, 0.36, 0.32], [3, 0.14, 0.2]], 0.008], sweetshop: [[[1, 1, 0.3], [3, 0.3, 0.12], [6.1, 0.12, 0.05]], 0.001],
  starglass: [[[1, 1, 1.2], [2, 0.2, 0.8], [3.01, 0.08, 0.5]], 0.022], dream: [[[1, 0.7, 1], [1.005, 0.5, 1], [2.01, 0.2, 0.6], [4.1, 0.1, 0.2]], 0.006],
  railway: [[[1, 1, 0.75], [2.76, 0.28, 0.3], [5.4, 0.12, 0.1]], 0.001], classic: [[[1, 1, 0.5], [2, 0.3, 0.34], [7, 0.13, 0.045]], 0.001],     // a cold little station chime; an arcade's electric bell
};
const BASE = 79;                                          // G5, the middle of the range the phrases use, so no copy is bent far

export function bell(ctx, theme) {
  const [partials, attack] = BELLS[theme] || BELLS.cabinet, sr = ctx.sampleRate, n = Math.floor(sr * 2.4), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), f = 440 * semis(BASE - 69);
  for (const [r, a, tau] of partials) { const w = (2 * Math.PI * f * r) / sr; if (f * r * 2 > sr / 2.2) continue; const q = Math.exp(-1 / sr / tau), k = 2 * q * Math.cos(w), z = q * q; let y1 = 0, y0 = a * q * Math.sin(w); for (let i = 1; i < n; i++) { d[i] += y0; const y = k * y0 - z * y1; y1 = y0; y0 = y; } }   // a ringing resonator: no trigonometry per sample
  let peak = 0; const fade = sr * 0.1;
  const up = sr * attack; for (let i = 0; i < n; i++) { if (i < up) d[i] *= i / up; else if (n - i < fade) d[i] *= (n - i) / fade; const v = d[i] < 0 ? -d[i] : d[i]; if (v > peak) peak = v; }
  const g = 0.7 / peak; for (let i = 0; i < n; i++) d[i] *= g;
  return buf;
}

export class Score {
  constructor(audio) {
    this.a = audio; this.drive = 1; this.high = 0; this.top = 0; this.low = 0; this.home = false; this.next = 0;
    this.opts = { gain: 0, rate: 1, vary: 0, pos: null, wet: 1, when: 0, to: null };       // reused, so the beat costs no garbage of its own
  }
  key() { const a = this.a, t = a.theme; return a._track?.made ? [9, (SCALES[t] || []).includes(3)] : KEYS[t] || KEYS.workbench; }
  /** How far the music has been sped up right now: phrases follow it, or they would sound flat in the last seconds. */
  bend() { return this.a._track?.rate || 1; }
  _note(midi, gain, when, pos = null, wet = 1, to = null) {
    const a = this.a, theme = BELLS[a.theme] ? a.theme : 'cabinet', id = `bell_${theme}`, o = this.opts;
    a._synthBuf(id, () => bell(a.ctx, theme));
    o.gain = gain; o.rate = semis(midi - BASE) * this.bend(); o.when = when; o.pos = pos; o.wet = wet; o.to = to;
    a.play(id, o);
  }
  /** crystal1..3, checkpoint, goal. `after` leaves room for the recorded sound the phrase answers. */
  play(name, { pos = null, gain = 0.5, after = 0 } = {}) {
    const a = this.a, [root, minor] = this.key(), notes = phrase(name, minor), beat = a._track?.beat || 0.5, step = clamp(beat / 4, 0.085, 0.125), t = a.ctx.currentTime + 0.01 + after, base = 72 + root - (root > 7 ? 12 : 0);
    for (let i = 0; i < notes.length; i++) this._note(base + notes[i], gain * (i === notes.length - 1 ? 1 : 0.8), t + i * step, pos);
    if (name === 'crystal3') { const end = t + (notes.length - 1) * step; this._note(base, gain * 0.45, end, pos); this._note(base + (minor ? 3 : 4), gain * 0.35, end, pos); this._note(base + 7, gain * 0.35, end, pos); }
  }
  /** Playback rate that brings a recording made in `from` (0 = C) into this world's key; `major` for sounds with a major third in them. */
  tune(from, major = true) { const k = this.key(); return semis(toward(from, major ? bright(k) : k[0])) * this.bend(); }

  /** A new run: remember how high this course goes. */
  begin(course) {
    this.home = false; this.drive = 0; this.top = this.low = 0;
    const p = course?.path; if (!p?.length) return;
    let hi = -Infinity, lo = Infinity; for (const q of p) { const y = q.p ? q.p[1] : q[1]; if (y > hi) hi = y; if (y < lo) lo = y; }
    if (hi > lo) { this.top = hi; this.low = lo; }
  }
  /** Every frame. Standing still the music plays behind a cloth; at speed it is all there. High up it is light, and the bass fills in on the way down. */
  follow(dt, marbles, intensity) {
    if (this.a.paused) return;
    let v = -1, y = 0; for (let i = 0; i < marbles.length; i++) { const m = marbles[i]; if (m.alive !== false && m.pos && m.speed > v) { v = m.speed; y = m.pos[1]; } }
    const free = this.home || !marbles.length, want = free ? 1 : v < 0 ? this.drive : clamp(v / 10);
    this.drive += (want - this.drive) * (1 - Math.exp(-dt / (want > this.drive ? 0.45 : 1.3)));
    const up = free || this.top <= this.low || v < 0 ? 0 : clamp((y - this.low) / (this.top - this.low)); this.high += (up - this.high) * (1 - Math.exp(-dt / 0.8));
    this.next -= dt; if (this.next > 0) return; this.next = 0.1;                 // ten times a second is enough for a slow filter
    const a = this.a, n = a.n;
    const open = free ? 1 : clamp(0.08 + 0.72 * this.drive ** 0.75 + 0.2 * clamp(intensity));
    a._to(n.musicLP.frequency, 2600 * (20000 / 2600) ** (a._hurry ? Math.max(open, 0.85) : open), 0.18);
    a._to(n.body.gain, -5 * this.high, 0.3);
  }
  /** On each beat of the tune: at a good speed the world's own instrument joins in, tonic and fifth in eighths, never louder than the tune. */
  beat(k, when, len) {
    const a = this.a, hurry = a._hurry, lift = this.home ? 0 : Math.max(clamp((this.drive - 0.42) / 0.5), hurry ? 0.6 : 0); if (lift <= 0.02 || !this.a._listener.ref) return;
    const root = this.key()[0], base = 60 + root + (root < 5 ? 12 : 0), odd = k & 1, g = 0.2 * lift, to = a.n.dip;                        // on the music bus: it follows the music slider and steps back with it
    this._note(base + (odd ? 12 : 0), g, when, null, 0, to); this._note(base + 7, g * 0.7, when + len / 2, null, 0, to);
  }
}

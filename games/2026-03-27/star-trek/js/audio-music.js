// The voyage's music. One slow modal chorale, eight bars long, that every scene shares; each rekindled choir star
// is a real part in it, so the score grows as the sky does. One beat = one second, like the game.
//
// Harmony is written in pure ratios over D. Every chord below is beatless and shares the same scale, which is why the
// ship's bells, the gongstones and the resonances can sound at any moment and still belong.
import { mulberry, hashStr } from './audio-dsp.js';

const D = 1, Eb = 16 / 15, E = 9 / 8, F = 6 / 5, Fs = 5 / 4, G = 4 / 3, A = 3 / 2, Bb = 8 / 5, B = 5 / 3, C = 9 / 5, Cs = 15 / 8;

// n: triad from the root up. add: a colour note that stays pure. toll: the ship's four bell notes, one per beat of the bar.
export const CHORDS = {
  i: { n: [D, F, A], add: 2 * E, toll: [D, A, F, 2 * D] },
  III: { n: [F, A, C], add: 2 * E, toll: [F, A, C, 2 * F] },
  iv: { n: [G, Bb, 2 * D], add: 2 * A, toll: [G, D, Bb, 2 * D] },
  v: { n: [A, C, 2 * E], add: 2 * D, toll: [A / 2, C / 2, A, C] },
  VI: { n: [Bb, 2 * D, 2 * F], add: 2 * A, toll: [Bb / 2, D, F, Bb] },
  bII: { n: [Eb, G, Bb], add: 2 * D, toll: [Eb, Bb, G, 2 * Eb], dark: true },
  I: { n: [D, Fs, A], add: 2 * E, toll: [D, A, Fs, 2 * D], bright: true },
  IV: { n: [G, B, 2 * D], add: 2 * A, toll: [G, D, B, 2 * D], bright: true },
  V: { n: [A, Cs, 2 * E], add: 2 * D, toll: [A / 2, Cs / 2, A, Cs], bright: true },
  vi: { n: [B, 2 * D, 2 * Fs], add: 2 * Cs, toll: [B / 2, D, Fs, B], bright: true },
};
const PROG = {
  title: ['i', 'VI', 'III', 'v', 'i', 'iv', 'VI', 'v'],
  chart: ['i', 'VI', 'III', 'v', 'i', 'iv', 'VI', 'v'],
  battle: ['i', 'VI', 'III', 'v', 'i', 'iv', 'VI', 'v'],
  boss: ['i', 'bII', 'i', 'v', 'VI', 'bII', 'iv', 'v'],
  dawn: ['I', 'IV', 'I', 'V', 'vi', 'IV', 'V', 'I'],
  dusk: ['i', 'iv', 'i', 'VI', 'i', 'iv', 'bII', 'i'],
};
// The Bellwether's tune: [scale degree, octave, beat, length] for each of the eight bars.
const TUNE = [
  [[4, 0, 0, 2], [2, 0, 2, 1], [1, 0, 3, 1]],
  [[0, 0, 0, 3], [1, 0, 3, 1]],
  [[2, 0, 0, 2], [6, 0, 2, 1], [4, 0, 3, 1]],
  [[1, 0, 0, 3]],
  [[4, 0, 0, 2], [0, 1, 2, 1], [6, 0, 3, 1]],
  [[5, 0, 0, 2], [3, 0, 2, 1], [4, 0, 3, 1]],
  [[2, 0, 0, 2], [0, 0, 2, 1], [2, 0, 3, 1]],
  [[1, 0, 0, 4]],
];
// The Unsung sings it backwards.
const TUNE_BACK = TUNE.slice().reverse().map(b => b.slice().reverse().map(([d, o, at, len]) => [d, o, 4 - at - len, len]).sort((p, q) => p[2] - q[2]));
const MINOR = [D, E, F, G, A, Bb, C], MAJOR = [D, E, Fs, G, A, B, Cs];

export const LAYERS = ['bourdon', 'alto', 'glass', 'musicbox', 'drum', 'reed', 'psaltery', 'tenor', 'treble'];
const ARRIVAL = ['bourdon', 'musicbox', 'alto', 'drum', 'reed', 'glass', 'psaltery', 'tenor', 'treble'];
const KIN = [
  ['reed', /reed|oboe|shawm|bagpipe|accordion/],  ['psaltery', /psalt|harp|lute|string|viol|pluck|zither|dulcimer|lyre/], ['musicbox', /box|tine|comb|clock|celest|chime|carillon/],
  ['drum', /drum|skin|tabor|pulse|percuss|heart/], ['glass', /glass|rim|crystal|ice|bow/],
  ['treble', /treble|sopran|descant|high|child|flute/], ['tenor', /tenor|bariton|solo|cantor|horn/],
  ['bourdon', /bourdon|bass|low|deep|drone|organ|ground/], ['alto', /alto|choir|chorus|mezzo|vowel|formant|voice/],
];
// Accepts anything the rest of the game may call its voices: strings, or objects with voice / layer / id / name.
export function assignLayers(list) {
  const out = [], free = new Set(LAYERS);
  const words = x => (x && typeof x === 'object' ? [x.layer, x.voice, x.timbre, x.id, x.name] : [x]).filter(v => typeof v === 'string').join(' ').toLowerCase();
  const later = [];
  for (const x of Array.isArray(list) ? list : []) {
    const s = words(x), k = LAYERS.find(l => s.includes(l) && free.has(l)) || KIN.find(([l, re]) => free.has(l) && re.test(s))?.[0];
    if (k) { free.delete(k); out.push(k); } else later.push(x);
  }
  for (const _ of later) { const k = ARRIVAL.find(l => free.has(l)); if (!k) break; free.delete(k); out.push(k); }
  return out;
}

/** Which bell profile keeps its tierce inside a chord: true for the major one. r is measured from the tonic. */
export function bellIsMajor(chord, r) {
  const o = r / Math.pow(2, Math.floor(Math.log2(r) + 1e-6)), is = x => Math.abs(o - x) < 0.004;
  return chord.bright ? is(D) || is(G) || is(A) : is(F) || is(Bb) || is(C) || is(Eb);
}
/**
 * The three bells to sail. One stroke at ratio r over a chord, as [[sound, ratio, gain, delay, low pass], ...].
 * bellwether: one great bronze voice. carillon: a handful of small bells tumbling out together. tocsin: iron.
 */
export function strokeOf(bell, chord, r) {
  if (bell === 'tocsin') return [[r < 1.25 ? 'iron1' : 'iron2', r, 1.5, 0, 0], ['iron1', r / 2, 0.55, 0.004, 900]];
  if (bell === 'carillon') {
    const t = [r * 2, near([chord.n[2]], r * 3), near([chord.n[1]], r * 3.9), near([chord.n[0]], r * 5)];
    return [[bellIsMajor(chord, r) ? 'tollMaj1' : 'tollMin1', r, 0.26, 0, 2600], ...t.map((x, i) => [x < 3.6 ? 'wed1' : 'wed2', x, [0.5, 0.36, 0.3, 0.2][i], 0.004 + [0, 0.034, 0.062, 0.104][i], 0])];
  }
  const maj = bellIsMajor(chord, r);
  return [[r > 2.45 ? (maj ? 'smallMaj' : 'smallMin') : r < 1.42 ? (maj ? 'tollMaj1' : 'tollMin1') : maj ? 'tollMaj2' : 'tollMin2', r, 1, 0, 0]];
}

export const near = (tones, target) => { // the chord note closest to a register, in any octave
  let best = target, bd = 9;
  for (const n of tones) { const o = Math.round(Math.log2(target / n)), r = n * Math.pow(2, o), d = Math.abs(Math.log2(r / target)); if (d < bd) { bd = d; best = r; } }
  return best;
};

// strip name -> [level, pan, hall send]
const STRIPS = {
  drone: [0.135, 0, 0.12], pad: [0.17, 0, 0.35], bells: [0.24, 0, 0.7], pulse: [0.21, 0, 0.16], clock: [0.26, 0.25, 0.3], hum: [0.165, -0.15, 0.55],
  bourdon: [0.22, -0.12, 0.25], alto: [0.215, 0.1, 0.5], glass: [0.145, 0.38, 0.65], musicbox: [0.2, 0.42, 0.45], drum: [0.31, -0.08, 0.2],
  sky: [0.15, 0, 0.75], tenor: [0.26, -0.3, 0.5], treble: [0.1, 0.22, 0.7], psaltery: [0.25, -0.42, 0.4], reed: [0.15, -0.2, 0.4],
};
const MIX = { // scene shading on top of the strips
  title: { drone: 0.95, pad: 1, hum: 1, pulse: 0, all: 0.95 },
  chart: { drone: 0.7, pad: 0.8, hum: 0.85, pulse: 0.5, drum: 0.45, all: 0.8 },
  battle: { drone: 0.8, pad: 0.8, hum: 0.75, pulse: 1, all: 1 },
  boss: { drone: 1.15, pad: 0.85, hum: 0.7, pulse: 1.25, drum: 1.15, all: 1 },
  dawn: { drone: 0.8, pad: 1, hum: 1, pulse: 0.5, all: 1.1 },
  dusk: { drone: 1, pad: 0.7, hum: 0.8, pulse: 0, all: 0.7 },
};

export function createMusic(eng) {
  const strips = {}, live = new Set();
  let scene = null, mood = 'title', layers = new Set(), rich = 0, key = 1, rnd = mulberry(7), seed = 7;
  let anchor = 0, beatDur = 1, barNo = 0, nextBeat = 0, running = false;   // beat k of the current bar sounds at anchor + k * beatDur
  let prog = 0, hold = 0, chord = CHORDS.i, prevChord = CHORDS.i, chordFrom = 0;
  let lastBeatCall = -9, lastBeatN = -1, playing = false, heat = 0, phase = 1, silence = 0;
  let resting = new Set(), breathOut = false;
  let peril = false, reuse = false; // a bar that restarts almost at once keeps its chord
  let sky = null, airs = []; // the weather of this battle, and its long quiet sounds
  let cantor = null, cycle = 0, newcomer = null, lift = [], drones = [];

  for (const k in STRIPS) strips[k] = eng.strip(...STRIPS[k]);

  function shade(now, tau = 0.8) {
    const m = MIX[mood] || MIX.battle;
    for (const k in STRIPS) {
      let g = LAYERS.includes(k) ? (layers.has(k) ? (m[k] ?? 1) * m.all : 0) : (m[k] ?? 1) * (k === 'clock' ? (mood === 'chart' ? 1 : mood === 'battle' || mood === 'boss' ? 0.4 : 0) : 1);
      // the ground stays, the singers thin out as the Silence comes
      if (k !== 'drone') g *= 1 - 0.55 * silence;
      // more voices, each a little softer: the choir gains width, not weight
      if (LAYERS.includes(k)) g *= 1 / Math.sqrt(1 + Math.max(0, layers.size - 2) * 0.16);
      strips[k].level(g, now, tau);
    }
  }

  function note(strip, id, ratio, t, o = {}) {
    if (silence > 0 && strip !== 'drone' && rnd() < silence * 0.42) return null; // notes go missing
    const v = eng.play(id, { ratio: ratio * key, t, gain: o.v ?? 1, dest: strips[strip], prio: o.prio ?? 1, group: 'music', att: o.att, dur: o.dur, rel: o.rel, lp: o.lp, vib: o.vib });
    if (v) live.add(v);
    return v;
  }
  const pick = (r, table) => { let b = table[0], bd = 99; for (const e of table) { const d = Math.abs(Math.log2(r / e[1])); if (d < bd) { bd = d; b = e; } } return b[0]; };
  const T = {
    tine: [['tine0', 2.7], ['tine1', 4], ['tine2', 6]], pad: [['pad1', 1], ['pad2', 2]], bass: [['bassOh1', 0.55], ['bassOh2', 0.8]],
    alto: [['altoAh1', 1.6], ['altoAh2', 2.4]], tenor: [['tenor', 1.35], ['tenor2', 1.9]], sop: [['sopOo1', 3.3], ['sopOo2', 4.4]], string: [['string1', 1.6], ['string2', 2.7]], reed: [['reed1', 1.5], ['reed2', 2.3]],
  };
  const sing = (strip, fam, ratio, t, o) => note(strip, pick(ratio, T[fam]), ratio, t, o);
  const bellFor = r => bellIsMajor(chord, r);

  function tuneNote([deg, oct], strongBeat) {
    let r = (chord.bright ? MAJOR : MINOR)[deg] * Math.pow(2, oct);
    if (strongBeat || chord.dark) { // lean on a chord tone when the note is long
      const tones = [...chord.n, chord.add], q = near(tones, r);
      if (Math.abs(Math.log2(q / r)) < 0.21) r = q;
    }
    return r;
  }
  function chooseCantor() {
    const able = ['tenor', 'glass', 'musicbox', 'treble', 'reed', 'psaltery'].filter(l => layers.has(l));
    if (newcomer && able.includes(newcomer)) { cantor = newcomer; newcomer = null; return; }
    newcomer = null;
    if (!able.length) cantor = mood === 'title' || cycle % 2 === 0 ? 'hum' : null;
    else { const pool = [...able, ...(cycle % 3 === 2 ? [null] : [])].filter(l => l !== cantor || able.length === 1); cantor = pool[(rnd() * pool.length) | 0]; }
  }

  // Everything that happens in one beat. t: when it lands. d: how long a beat lasts.
  function beat(b, t, d) {
    const m = mood, fight = m === 'battle' || m === 'boss', act = fight && playing, bar = d * 4;
    const n = chord.n, all = [...n, chord.add], j = () => (rnd() - 0.5) * 0.012; // human, never sloppy
    const on = l => layers.has(l) && !resting.has(l), S = l => on(l) && cantor !== l;

    if (b === 0) { // pad and choir breathe once a bar
      // even the ground swells and sinks, or the ear stops hearing it
      const mx = MIX[m] || MIX.battle; breathOut = !breathOut; strips.drone.level((mx.drone ?? 1) * (breathOut ? 1 : 0.55), t, bar * 0.4);
      const c = m === 'title' || m === 'dusk' ? [1, 1.55] : [1.02, 1.5, 2.15];
      c.forEach((x, i) => sing('pad', 'pad', near(all, x), t, { v: 0.62 - i * 0.12, att: 1.1 * d, dur: bar * 0.98, rel: 1.7, prio: 2 }));
      if (S('bourdon')) {
        const root = near([n[0]], 0.72), q = fight && act ? 2 : 1;
        for (let k = 0; k < q; k++) sing('bourdon', 'bass', k ? near(n, 0.95) : root, t + k * 2 * d, { v: k ? 0.5 : 0.75, att: 0.3, dur: bar / q * 0.94, rel: 0.9, prio: 2 });
        if (rich || layers.size > 4) sing('bourdon', 'bass', near([n[0]], 0.5), t, { v: 0.4, att: 0.5, dur: bar * 0.95, rel: 1, prio: 1 });
      }
      if (S('alto')) {
        const up = prog % 4 >= 2 ? 1.12 : 1;
        sing('alto', 'alto', near(n, 1.5 * up), t, { v: 0.56, att: 0.55, dur: bar * 0.92, rel: 1.3, prio: 2 });
        sing('alto', 'alto', near(all, 2.05 * up), t + 0.04, { v: 0.46, att: 0.8, dur: bar * 0.9, rel: 1.4, prio: 2 });
        if (heat > 0.5 || m === 'dawn') sing('alto', 'alto', near(n, 2.6), t + 0.08, { v: 0.32, att: 1, dur: bar * 0.85, rel: 1.4 });
      }
      if (S('glass')) note('glass', 'glass1', near(all, prog % 2 ? 4.6 : 3.7), t + d * 0.5, { v: 0.62, att: 1.2, dur: bar * 0.8, rel: 1.9 });
      if (S('treble') && prog % 8 >= 3) sing('treble', 'sop', near(n, 3.4), t + 0.1, { v: 0.6, att: 0.9, dur: bar * 0.88, rel: 1.6, vib: 0.0035 });
      if (S('tenor') && prog % 2) sing('tenor', 'tenor', near([n[1]], 1.45), t + d, { v: 0.55, att: 0.5, dur: d * 2.7, rel: 1, vib: 0.005 });
      if (m === 'title' && !layers.size && prog % 8 >= 4) { sing('hum', 'alto', near(n, 1.6), t, { v: 0.3, att: 1.2, dur: bar * 0.85, rel: 1.8, lp: 700 }); sing('hum', 'alto', near(all, 2.2), t + 0.1, { v: 0.24, att: 1.5, dur: bar * 0.8, rel: 1.8, lp: 800 }); }
      if (m === 'title' && barNo % 2 === 0) note('bells', bellFor(chord.toll[0]) ? 'tollMaj1' : 'tollMin1', chord.toll[0], t, { v: 0.42, prio: 2, lp: 1500 });
      if (m === 'dusk') note('bells', 'tollMin1', near([D], 1), t, { v: prog % 2 ? 0.22 : 0.4, prio: 2, lp: 900 });
      if (m === 'boss' && prog % 4 === 0) note('bells', 'grand', 0.5, t, { v: 0.5, prio: 2, lp: 700 });
      if (m === 'dawn') { const r = chord.toll[prog % 2]; note('bells', bellFor(r) ? 'tollMaj1' : 'tollMin1', r, t, { v: 0.5, prio: 2 }); }
    }
    if (sky && fight) weather(b, t, d);
    if (m === 'dawn' && rnd() < 0.8) { const r = near(n, [3, 2.5, 3.8, 3][b]); note('bells', bellFor(r) ? 'smallMaj' : 'smallMin', r, t + (b % 2 ? d / 2 : 0), { v: 0.22, lp: 3200 }); }

    // the escapement of the great orrery, and in battle the ship's own clock
    if (m === 'chart' || act) { note('clock', b % 2 ? 'tock' : 'tick', 1, t, { v: b ? 0.5 : 0.75, prio: 0 }); }

    // pulse: a felted heart and a low plucked ground, so even an empty sky has a way forward
    if (fight) {
      const r0 = near([n[0]], m === 'boss' ? 0.5 : 0.6), r5 = near([n[2]], 0.85);
      if (act) {
        if (b % 2 === 0) note('pulse', 'heart', 1, t, { v: b ? 0.5 : 0.8, prio: 2 });
        if (b === 3) note('pulse', 'heart', 1.12, t + d / 2, { v: 0.34 });
        if (m === 'boss' && b % 2) note('pulse', 'heart', 0.9, t, { v: 0.45 });
        sing('pulse', 'string', b === 2 ? r5 : r0, t, { v: 0.4, lp: 900 + 900 * heat });
        if (b % 2 || heat > 0.35) sing('pulse', 'string', b === 3 ? r5 : r0 * 2, t + d / 2 + j(), { v: 0.24, lp: 1100 });
        if (m === 'boss' && phase > 1) sing('pulse', 'string', near(n, 1.2), t + d * 0.75 + j(), { v: 0.17, lp: 1200 });
      } else if (peril && b % 2 === 0) { note('pulse', 'heart', 1, t, { v: 0.5, prio: 2 }); note('pulse', 'heart', 0.92, t + d * 0.28, { v: 0.34, prio: 2 }); } // nearly lost: the heart does not rest
      else if (b === 0) { note('pulse', 'heart', 1, t, { v: 0.36, prio: 2 }); sing('pulse', 'string', r0, t, { v: 0.26, lp: 800 }); }
    } else if (m === 'chart' && b === 0) sing('pulse', 'string', near([n[0]], 0.65), t, { v: 0.4, lp: 900 });

    if (on('drum')) {
      if (act || m === 'dawn') {
        if (b === 0) note('drum', 'dum', 1, t, { v: 0.8 });
        if (b === 1) { note('drum', 'tek', 1, t + j(), { v: 0.36 }); if (rnd() < 0.55) note('drum', 'dum', 1.12, t + d / 2, { v: 0.45 }); }
        if (b === 2) { note('drum', 'dum', 1, t, { v: 0.55 }); note('drum', 'tek', 0.94, t + d / 2 + j(), { v: 0.24 }); }
        if (b === 3) {
          note('drum', 'tek', 1.05, t + j(), { v: 0.4 });
          if (prog % 4 === 3) [0.25, 0.5, 0.75].forEach((x, i) => note('drum', i === 1 ? 'dum' : 'tek', 1 + x * 0.1, t + d * x, { v: 0.22 + x * 0.25 }));
          else note('drum', 'brush', 1, t + d * 0.4, { v: 0.3 });
        }
        if (heat > 0.6 && b % 2 === 0) note('drum', 'tek', 1.1, t + d * 0.75 + j(), { v: 0.2 });
      } else if (b === 0) note('drum', 'dum', 1, t, { v: 0.42 });
      else if (b === 3 && rnd() < 0.4) note('drum', 'brush', 0.9, t, { v: 0.22 });
    }

    if (S('reed') && b % 2 === 0) { // two brothers, one note: each comes in before the other has let go
      const who = (b / 2 + prog) % 2, r = near(n, prog % 4 < 2 ? 1.5 : 1.8);
      sing('reed', 'reed', r, t, { v: who ? 0.4 : 0.46, att: 0.5, dur: d * 2.25, rel: 0.7, lp: who ? 1500 : 2100 });
    }

    if (S('musicbox')) { // an ambling broken chord, thinner while the player is thinking
      const dens = act ? 0.82 : m === 'chart' ? 0.6 : 0.42;
      for (let k = 0; k < 2; k++) if (rnd() < (k ? dens * 0.8 : dens)) {
        const reg = 3.1 + 1.9 * Math.abs(Math.sin((prog * 4 + b + k / 2) * 0.93));
        sing('musicbox', 'tine', near(k ? all : n, reg), t + k * d / 2 + j(), { v: 0.42 - k * 0.12 });
      }
    } else if (!layers.size && cantor !== 'hum' && (b === 1 || b === 2) && rnd() < 0.45) sing('hum', 'tine', near(n, 2.8 + b * 0.5), t + j(), { v: 0.36, lp: 2600 });

    if (S('psaltery')) {
      if (b === 0) [0.8, 1.2, 1.6, 2.1, 2.7].forEach((x, i) => sing('psaltery', 'string', near(n, x), t + i * 0.034, { v: 0.36 - i * 0.03 }));
      else if (act || b === 2) sing('psaltery', 'string', near(all, 1.5 + 0.7 * ((b * 2 + prog) % 3)), t + d / 2 + j(), { v: 0.3 });
    }

    // the tune
    if (cantor) for (const e of TUNE[prog % 8]) if (Math.floor(e[2]) === b) {
      const r = tuneNote(e, e[3] >= 2), at = t + (e[2] - b) * d, len = e[3] * d;
      if (cantor === 'hum') {
        if (m === 'title' && cycle % 2 === 0) { // second time round the title, a wet finger on glass sings it and the box remembers a beat late
          note('hum', 'glass1', r * 2, at, { v: 0.62, att: 0.35, dur: len * 0.96, rel: 1.1, prio: 2 });
          sing('hum', 'tine', r * 4, at + d, { v: 0.2 });
        } else { sing('hum', 'tine', r * 2, at + j(), { v: 0.62, lp: m === 'title' ? 3400 : 2400 }); if (m === 'title' && e[3] >= 2) sing('hum', 'tine', near(n, r * 1.4), at + d, { v: 0.2 }); }
      }
      if (cantor === 'musicbox') { sing('musicbox', 'tine', r * 4, at, { v: 0.62 }); if (e[3] >= 2) sing('musicbox', 'tine', near(n, r * 2.6), at + d * 0.5, { v: 0.3 }); }
      if (cantor === 'tenor') sing('tenor', 'tenor', r, at, { v: 0.95, att: 0.16, dur: len * 0.96, rel: 0.4, vib: 0.007, prio: 2 });
      if (cantor === 'glass') note('glass', 'glass1', r * 4, at, { v: 1, att: 0.3, dur: len * 0.98, rel: 1, prio: 2 });
      if (cantor === 'treble') sing('treble', 'sop', r * 2.0, at, { v: 1.05, att: 0.2, dur: len * 0.97, rel: 0.5, vib: 0.006, prio: 2 });
      if (cantor === 'reed') { sing('reed', 'reed', r * (r < 1.1 ? 2 : 1), at, { v: 0.85, att: 0.1, dur: len * 0.96, rel: 0.25, prio: 2 }); if (e[3] >= 2) sing('reed', 'reed', near(n, r * 0.7), at + 0.12, { v: 0.4, att: 0.4, dur: len * 0.8, rel: 0.5, lp: 1300 }); }
      if (cantor === 'psaltery') { sing('psaltery', 'string', r * 2, at, { v: 0.6 }); if (e[3] >= 2) sing('psaltery', 'string', near(n, r), at + d, { v: 0.34 }); }
    }
    if (m === 'boss' && phase > 1) for (const e of TUNE_BACK[prog % 8]) if (Math.floor(e[2]) === b)
      sing('bells', 'pad', tuneNote(e, true) * 1, t, { v: 0.5, att: 0.35, dur: e[3] * d, rel: 0.8 });
  }

  /* Each sky has a quiet bed of its own under the battle. Never a tune: only something the place is doing. */
  const BEDS = {
    tide: [['surf', 0.8, 0.46, 700], ['pad1', 1, 0.18, 500]],
    echo: [['glass1', 3, 0.1, 0]],
    comet: [['surf', 1.8, 0.34, 1300], ['glass1', 4, 0.17, 0]],
    twin: [['pad2', 2, 0.24, 900], ['pad2', 2.0055, 0.22, 900], ['glass1', 3, 0.1, 0], ['glass1', 3.006, 0.1, 0]], // two of everything, a hair apart, turning
  };
  function openSky(now) {
    for (const v of airs) v?.release(now, 0.8);
    airs = (mood === 'battle' || mood === 'boss') && BEDS[sky] ? BEDS[sky].map(([id, r, v, lp]) => note('sky', id, id === 'surf' ? r / key : r, now, { v, att: 3, dur: 1e5, rel: 3, prio: 2, lp })) : [];
  }
  function weather(b, t, d) {
    const n = chord.n, swell = (i, x, tau) => airs[i]?.level(BEDS[sky][i][2] * x, t, tau);
    if (sky === 'tide' && b === 0) { const up = barNo % 2; swell(0, up ? 1 : 0.35, d * 2.2); swell(1, up ? 0.5 : 1, d * 2.2); } // it comes in for a bar and goes out for a bar
    if (sky === 'comet' && b === 0) { const near3 = barNo % 3 === 0; swell(0, near3 ? 1 : 0.4, d * 1.6); swell(1, near3 ? 1 : 0.55, d * 2); }
    if (sky === 'twin' && b === 0) { const a = barNo % 2; [0, 1].forEach(i => swell(i, a ? 1 : 0.45, d * 2)); [2, 3].forEach(i => swell(i, a ? 0.45 : 1, d * 2)); }
    if (sky === 'echo' && b === 1 && barNo % 2 === 0) { // a drop, and two beats later the same drop from much farther off
      const r = near(n, 3.4);
      note('sky', 'tine0', r, t, { v: 0.5, lp: 1800, prio: 0 }); note('sky', 'tine0', r, t + d * 2, { v: 0.26, lp: 900, prio: 0 });
    }
  }

  function openBar(t) { // choose the harmony for the bar that starts now
    const table = PROG[mood] || PROG.battle, fight = mood === 'battle' || mood === 'boss';
    prevChord = chord; const again = reuse; reuse = false;
    if (lift.length) chord = CHORDS[lift.shift()];
    else {
      if (barNo > 0 && !again && (playing || !fight || ++hold % 2 === 0)) prog++; // while the player thinks, chords last twice as long
      chord = CHORDS[table[prog % 8]];
    }
    if (prog % 8 === 0 && cycle !== Math.floor(prog / 8) + 1) { cycle = Math.floor(prog / 8) + 1; chooseCantor(); }
    if (prog % 4 === 0) { // a big choir takes turns: about four parts at a time, the rest listen
      const free = [...layers].filter(l => l !== cantor), spare = Math.max(0, layers.size - (heat > 0.6 || mood === 'dawn' ? 6 : 4)); resting = new Set();
      while (resting.size < spare && free.length) { const pick = free.splice((rnd() * free.length) | 0, 1)[0]; if (pick !== 'bourdon' || rnd() < 0.4) resting.add(pick); }
    }
    chordFrom = t;
    barNo++;
    eng.onChord?.(chord, t);
  }

  function pump(now, ahead) {
    if (!running) return;
    for (const v of live) if (v.dead) live.delete(v);
    if (playing && now - lastBeatCall > beatDur * 1.45) { playing = false; hold = 0; beatDur = 1; if (nextBeat < 4) { anchor = now + 0.02 - nextBeat * beatDur; } else { anchor = now + 0.02; nextBeat = 0; } }
    heat *= 0.9985;
    let guard = 0;
    for (;;) {
      const t = anchor + nextBeat * beatDur;
      if (t > now + ahead || guard++ > 8) break;
      if (t < now - 0.25) { // the page stalled: catch up without a burst of late notes
        const miss = Math.ceil((now - t) / beatDur); anchor += miss * beatDur; continue;
      }
      if (nextBeat === 4) { anchor += 4 * beatDur; nextBeat = 0; }
      if (nextBeat === 0) openBar(anchor);
      beat(nextBeat, Math.max(now + 0.004, anchor + nextBeat * beatDur), beatDur);
      nextBeat++;
    }
  }

  function cutFuture(t, tau) {
    for (const v of live) { if (v.dead) continue; if (v.t0 > t + 0.002) v.kill(); else if (v.end > t + tau) v.release(t, tau); }
  }

  return {
    strips,
    get chord() { const t = eng.now(); return t + 0.004 >= chordFrom ? chord : prevChord; },
    get key() { return key; }, get mood() { return mood; }, get playing() { return playing; }, get heat() { return heat; },
    get layers() { return [...layers]; }, get beatDur() { return beatDur; }, get cantor() { return cantor; },
    pump,
    bellIsMajor: r => bellFor(r),
    near,
    phaseNow() { const x = (eng.now() - anchor) / beatDur; return { bar: barNo, beat: ((x % 4) + 4) % 4, playing }; },
    warm(x) { heat = Math.min(1, heat + x); },
    setPeril(x) { peril = !!x; },
    setSky(id, now) { if (sky === (id || null)) return; sky = id || null; if (scene) openSky(now); },
    get sky() { return sky; },
    setPhase(n) { phase = Math.max(1, n | 0 || 1); },
    setSilence(x, now) { silence = x; shade(now, 1.2); },
    setVoices(list, now) {
      const next = assignLayers(list); rich = Math.max(0, (list?.length || 0) - 6);
      // whoever sings without words also sings alone, and a grown choir finds its low men
      if (next.includes('alto')) { if (!next.includes('treble')) next.push('treble'); if (next.length >= 4 && !next.includes('tenor')) next.push('tenor'); }
      const came = next.find(l => !layers.has(l));
      if (came) newcomer = came === 'alto' ? 'treble' : came;
      layers = new Set(next); if (cantor && cantor !== 'hum' && !layers.has(cantor)) cantor = null;
      if (cantor === 'hum' && layers.size) cantor = null;
      if (!cantor) chooseCantor();
      if (scene) shade(now, 0.8);
    },
    lift(names) { lift = names.slice(); },
    start(name, info, now) {
      const won = info && (info.won ?? info.victory ?? (info.how ? /win|vict|ignit|dawn|finale/i.test(String(info.how)) : info.result ? /win|vict/i.test(String(info.result)) : false));
      mood = name === 'end' ? (won ? 'dawn' : 'dusk') : PROG[name] ? name : 'battle';
      seed = hashStr(`${name}:${info?.seed ?? info?.system ?? info?.id ?? ''}`); rnd = mulberry(seed);
      // each sky has its own key a tone or so either side of home; the chart, the title and the end are always home
      key = mood === 'battle' && (info?.seed ?? info?.system ?? info?.id) !== undefined ? [1, 9 / 8, 8 / 9, 1, 16 / 15][seed % 5] : 1;
      cutFuture(now, 0.45);
      for (const v of drones) v.release(now, 0.7);
      scene = name; peril = false; phase = info?.phase || 1; heat = mood === 'boss' ? 0.4 : 0; playing = false; beatDur = 1;
      prog = 0; barNo = 0; hold = 0; cycle = 0; lift = []; cantor = null; nextBeat = 0; anchor = now + 0.06; running = true;
      shade(now, 0.5);
      sky = (mood === 'battle' || mood === 'boss') && info?.sky || null; openSky(now);
      drones = [[0.5, 0.8], [1, 0.34], ...(mood === 'boss' ? [[0.25, 0.75]] : [])].map(([r, v]) => note('drone', 'drone', r, now, { v, att: 2.2, dur: 1e5, rel: 2, prio: 3 })).filter(Boolean);
    },
    stop(now) { running = false; cutFuture(now, 0.4); for (const v of drones) v.release(now, 0.6); drones = []; for (const v of airs) v?.release(now, 0.6); airs = []; scene = null; },
    get droning() { return drones.some(v => !v.dead); },
    // The game's own beat. The music bends to it at once: a new bar of play always opens a new bar of music.
    beat(n, now, speed) {
      if (!running) return;
      n = ((n | 0) % 4 + 4) % 4;
      const gap = now - lastBeatCall;
      if (gap < 0.06 && n === lastBeatN) return;
      if (speed > 0) beatDur = 1 / speed;
      else if (playing && n === (lastBeatN + 1) % 4 && gap > 0.12 && gap < 1.6) beatDur = gap < 0.36 ? 0.25 : gap < 0.72 ? 0.5 : 1;
      const wasPlaying = playing; playing = true; lastBeatCall = now; lastBeatN = n;
      const want = now - n * beatDur, err = want - anchor, inBar = Math.abs(err) < 0.07;
      const nextBar = Math.abs(want - (anchor + 4 * beatDur)) < 0.07;
      if (wasPlaying && (inBar || nextBar)) { // on the grid: drift towards it, never jump
        anchor += (inBar ? err : want - anchor - 4 * beatDur) * 0.35; return;
      }
      cutFuture(now, 0.3);
      reuse = n === 0 && now - chordFrom < 1.3 && now >= chordFrom;
      anchor = want; nextBeat = n; hold = 0;
      if (n > 0 && !barNo) openBar(now);
    },
  };
}

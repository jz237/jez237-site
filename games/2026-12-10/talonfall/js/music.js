// Talonfall 2026 — original synthesized soundtrack (v3).
// Every note is generated in the browser with Web Audio: there are no music files. One sequencer drives
// a drum kit, a mono bass, an arpeggiator, a pad and a lead voice. The layers follow the action:
// a quiet corridor is pads, bass and a light beat; a fight brings in the full kit, the arpeggio and the lead.
// All tunes here were written for this game.

const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function midiOf(name) {                       // 'f#5' 'bb4' 'c6'
  const m = /^([a-g])([#b]?)(-?\d)$/.exec(name);
  if (!m) return null;
  return 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
}
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// chord name -> { root (pitch class), tones (semitones above root) }
function chordOf(name) {
  const m = /^([A-G])([#b]?)(.*)$/.exec(name);
  const pc = (NOTE[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12;
  const q = m[3];
  const tones = q === 'm' ? [0, 3, 7] : q === 'm7' ? [0, 3, 7, 10] : q === '7' ? [0, 4, 7, 10] : q === 'sus4' ? [0, 5, 7]
    : q === '5' ? [0, 7, 12] : q === 'dim' ? [0, 3, 6] : q === 'maj7' ? [0, 4, 7, 11] : [0, 4, 7];
  return { pc, tones };
}

// melody: 'a4:2 d5:2 -:4 ...' -> [{ step, len, midi }]
function parseMelody(bars) {
  const out = [];
  let step = 0;
  for (const bar of bars) {
    for (const tok of bar.trim().split(/\s+/)) {
      const [n, l] = tok.split(':');
      const len = Number(l);
      if (n !== '-') out.push({ step, len, midi: midiOf(n) });
      step += len;
    }
  }
  return out;
}

const DRUMS = {
  //           1...2...3...4...
  four:  { k: 'x...x...x...x...', s: '....x.......x...', h: 'x.xxx.xxx.xxx.xx', o: '..x...x...x...x.' },
  drive: { k: 'x..x..x.x..x..x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', o: '..........x.....' },
  rock:  { k: 'x.....x.x.x.....', s: '....x.......x..x', h: 'x.x.x.x.x.x.x.x.', o: '..............x.' },
  march: { k: 'x.x...x.x.x...x.', s: '....x..x....x...', h: 'x.xxx.xxx.xxx.xx', o: '......x.......x.' },
  rush:  { k: 'x...x...x...x.x.', s: '....x.......x...', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
  siege: { k: 'x.x.x.x.x.x.x.xx', s: '....x.......x.x.', h: 'xxxxxxxxxxxxxxxx', o: '..x...x...x...x.' },
  slow:  { k: 'x.......x.......', s: '........x.......', h: 'x...x...x...x...', o: '................' },
};
const BASS = {
  pulse:  'r.r.r.R.r.r.r.Rr',
  bounce: 'r.rRr.rRr.rRr.rR',
  gallop: 'r.rrr.rrr.rrr.rR',
  run:    'rrRrrrRrrrRrrRrR',
  synco:  'r..r..r.r..r..R.',
  dread:  'rrrRrrrRrrsRrrRr',
  engine: 'rrrrRrrrrrsrRrfr',
  walk:   'r...r.r.f...R.r.',
  hold:   'r-------r-------',
};
const ARP = {
  rise:   [0, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1],
  weave:  [0, 2, 1, 3, 2, 4, 3, 5, 4, 3, 2, 4, 3, 2, 1, 2],
  gate:   [0, -1, 2, -1, 3, -1, 2, 0, -1, 2, -1, 3, -1, 2, 3, 4],
  spark:  [3, 2, 0, 2, 3, 2, 0, 2, 4, 2, 0, 2, 3, 2, 0, 2],
  chime:  [0, -1, -1, 3, -1, -1, 2, -1, 4, -1, -1, 3, -1, 2, -1, -1],
  climb:  [0, 1, 2, 0, 1, 2, 3, 1, 2, 3, 4, 2, 3, 4, 5, 3],
};

// ------------------------------------------------------------------------------------------------
// The tunes. Each section is 8 bars: one chord per bar and a lead line written bar by bar (16 steps a bar).
// ------------------------------------------------------------------------------------------------
export const TRACKS = {
  title: {
    name: 'Talonfall', bpm: 120, drums: 'four', bass: 'pulse', arp: ['rise', 'chime'], lead: 'saw', padCut: 1500,
    sections: [
      { chords: ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'A'],
        lead: ['a4:2 d5:2 f5:4 e5:2 d5:2 a5:4', 'g5:6 f5:2 e5:2 f5:2 d5:4', 'bb4:2 d5:2 f5:4 g5:2 f5:2 d5:4', 'e5:6 g5:2 e5:4 c5:4',
          'a4:2 d5:2 f5:4 e5:2 d5:2 a5:4', 'c6:6 a5:2 g5:2 a5:2 f5:4', 'd5:2 f5:2 bb5:4 a5:2 g5:2 f5:4', 'e5:8 c#5:4 e5:2 a5:2'] },
      { chords: ['F', 'C', 'Gm', 'Dm', 'Bb', 'F', 'Gm', 'A'],
        lead: ['c5:2 f5:2 a5:4 c6:4 a5:4', 'g5:6 e5:2 g5:4 c6:4', 'bb5:4 a5:2 g5:2 d5:4 g5:4', 'f5:6 e5:2 d5:8',
          'd5:2 f5:2 bb5:4 d6:4 bb5:4', 'c6:6 a5:2 f5:4 a5:4', 'bb5:2 a5:2 g5:2 a5:2 bb5:4 d6:4', 'c#6:8 a5:4 e5:4'] },
    ],
    order: [0, 0, 1, 1],
  },
  act1: {
    name: 'First Sortie', bpm: 132, drums: 'four', bass: 'bounce', arp: ['rise', 'weave'], lead: 'saw', padCut: 1700,
    sections: [
      { chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'G', 'E'],
        lead: ['e5:3 e5:1 a5:4 g5:2 e5:2 c5:4', 'f5:3 f5:1 a5:4 g5:2 f5:2 c5:4', 'e5:3 e5:1 g5:4 c6:4 b5:2 g5:2', 'd5:6 b4:2 d5:4 g5:4',
          'e5:3 e5:1 a5:4 b5:2 c6:2 e6:4', 'd6:2 c6:2 a5:4 f5:4 a5:4', 'b5:2 a5:2 g5:4 d5:4 g5:2 b5:2', 'g#5:4 b5:4 e5:8'] },
      { chords: ['Dm', 'G', 'C', 'Am', 'Dm', 'E', 'Am', 'Am'],
        lead: ['d5:2 f5:2 a5:2 d6:2 c6:4 a5:4', 'b5:2 d6:2 b5:2 g5:2 d5:4 g5:4', 'e5:2 g5:2 c6:4 e6:4 d6:2 c6:2', 'c6:6 a5:2 e5:8',
          'f5:2 a5:2 d6:4 f6:4 e6:2 d6:2', 'e6:4 b5:4 g#5:4 b5:4', 'a5:2 c6:2 e6:4 c6:2 a5:2 e5:4', 'a5:8 -:4 e5:2 g#5:2'] },
    ],
    order: [0, 0, 1, 0],
  },
  act2: {
    name: 'Iron Works', bpm: 126, drums: 'march', bass: 'gallop', arp: ['gate', 'spark'], lead: 'square', padCut: 1200,
    sections: [
      { chords: ['Em', 'Em', 'C', 'D', 'Em', 'Em', 'C', 'B'],
        lead: ['e5:2 -:2 e5:2 g5:2 f#5:2 e5:2 b4:4', 'e5:2 -:2 e5:2 g5:2 a5:4 b5:4', 'c6:6 b5:2 g5:4 e5:4', 'f#5:4 a5:4 d5:4 f#5:4',
          'e5:2 -:2 e5:2 g5:2 f#5:2 e5:2 b4:4', 'e5:2 -:2 e5:2 g5:2 b5:4 d6:4', 'e6:6 d6:2 c6:4 g5:4', 'f#5:4 b5:4 d#6:8'] },
      { chords: ['G', 'D', 'Am', 'Em', 'G', 'D', 'C', 'B'],
        lead: ['d5:2 g5:2 b5:4 d6:4 b5:4', 'a5:6 f#5:2 d5:4 a5:4', 'c6:4 b5:2 a5:2 e5:4 a5:4', 'g5:6 f#5:2 e5:8',
          'd5:2 g5:2 b5:4 g6:4 d6:4', 'f#6:6 d6:2 a5:4 d6:4', 'e6:4 c6:4 g5:4 c6:4', 'b5:8 f#5:4 b5:4'] },
    ],
    order: [0, 0, 1, 0],
  },
  act3: {
    name: 'Reactor Tide', bpm: 138, drums: 'drive', bass: 'run', arp: ['weave', 'climb'], lead: 'saw', padCut: 2000,
    sections: [
      { chords: ['F#m', 'D', 'A', 'E', 'F#m', 'D', 'E', 'C#'],
        lead: ['c#5:2 f#5:2 a5:2 c#6:6 a5:4', 'b5:2 a5:2 f#5:4 d5:4 f#5:4', 'e5:2 a5:2 c#6:2 e6:6 c#6:4', 'b5:6 g#5:2 e5:4 g#5:4',
          'c#5:2 f#5:2 a5:2 c#6:6 a5:4', 'd6:2 c#6:2 a5:4 f#5:4 a5:4', 'g#5:2 b5:2 e6:4 d6:2 b5:2 g#5:4', 'c#6:8 g#5:4 f5:4'] },
      { chords: ['Bm', 'F#m', 'D', 'C#', 'Bm', 'F#m', 'E', 'C#'],
        lead: ['b5:4 d6:4 f#6:4 d6:4', 'c#6:6 a5:2 f#5:8', 'a5:4 d6:4 f#6:4 e6:2 d6:2', 'c#6:4 g#5:4 f5:4 g#5:4',
          'b5:2 d6:2 f#6:4 b6:4 f#6:4', 'a6:6 f#6:2 c#6:8', 'e6:2 g#6:2 b6:4 g#6:4 e6:4', 'f6:8 c#6:4 g#5:4'] },
    ],
    order: [0, 0, 1, 0],
  },
  act4: {
    name: 'Above the Gantries', bpm: 140, drums: 'rush', bass: 'synco', arp: ['spark', 'rise'], lead: 'saw', padCut: 2200,
    sections: [
      { chords: ['Cm', 'Ab', 'Eb', 'Bb', 'Cm', 'Ab', 'Bb', 'G'],
        lead: ['g5:4 c6:4 eb6:6 d6:2', 'c6:8 ab5:4 c6:4', 'bb5:4 eb6:4 g6:6 f6:2', 'd6:8 bb5:4 f5:4',
          'g5:4 c6:4 eb6:6 d6:2', 'eb6:4 c6:4 ab5:4 c6:2 eb6:2', 'f6:6 d6:2 bb5:4 d6:4', 'd6:4 b5:4 g5:8'] },
      { chords: ['Fm', 'Cm', 'Ab', 'G', 'Fm', 'Cm', 'Ab', 'G'],
        lead: ['f5:2 ab5:2 c6:4 f6:4 c6:4', 'eb6:6 c6:2 g5:8', 'ab5:2 c6:2 eb6:4 ab6:4 eb6:4', 'g6:4 d6:4 b5:4 d6:4',
          'f6:2 eb6:2 c6:4 ab5:4 c6:4', 'g5:2 c6:2 eb6:4 g6:8', 'ab6:4 eb6:4 c6:4 eb6:4', 'g6:8 d6:4 b5:4'] },
    ],
    order: [0, 0, 1, 0],
  },
  act5: {
    name: 'Eclipse Run', bpm: 148, drums: 'drive', bass: 'dread', arp: ['climb', 'weave'], lead: 'saw', padCut: 1800,
    sections: [
      { chords: ['Dm', 'Dm', 'Eb', 'Dm', 'Dm', 'Bb', 'C', 'A'],
        lead: ['d5:2 d5:1 d5:1 f5:2 a5:2 d6:4 a5:4', 'c6:2 a5:2 f5:2 a5:2 d5:8', 'eb5:2 eb5:1 eb5:1 g5:2 bb5:2 eb6:4 bb5:4', 'd6:4 a5:4 f5:4 a5:4',
          'd5:2 d5:1 d5:1 f5:2 a5:2 d6:4 a5:4', 'f6:4 d6:4 bb5:4 d6:4', 'e6:4 g6:4 e6:4 c6:4', 'c#6:6 e6:2 a5:8'] },
      { chords: ['Gm', 'Dm', 'Bb', 'A', 'Gm', 'Dm', 'Eb', 'A'],
        lead: ['g5:2 bb5:2 d6:4 g6:4 d6:4', 'f6:6 d6:2 a5:8', 'bb5:2 d6:2 f6:4 bb6:4 f6:4', 'a6:4 e6:4 c#6:4 e6:4',
          'g6:2 f6:2 d6:4 bb5:4 d6:4', 'a5:2 d6:2 f6:4 a6:8', 'g6:4 eb6:4 bb5:4 eb6:4', 'e6:8 c#6:4 a5:4'] },
    ],
    order: [0, 0, 1, 0],
  },
  boss: {
    name: 'Fortress Engine', bpm: 152, drums: 'siege', bass: 'engine', arp: ['spark', 'climb'], lead: 'square', padCut: 1400, full: true,
    sections: [
      { chords: ['Em', 'Em', 'F', 'Em', 'Em', 'G', 'F', 'B'],
        lead: ['e5:2 -:2 e5:2 f5:2 e5:2 -:2 b4:2 d5:2', 'e5:2 -:2 e5:2 g5:2 f5:4 e5:4', 'f5:2 -:2 f5:2 a5:2 c6:4 a5:4', 'b5:4 g5:4 e5:8',
          'e6:2 -:2 e6:2 f6:2 e6:2 -:2 b5:2 d6:2', 'g6:4 d6:4 b5:4 d6:4', 'f6:4 c6:4 a5:4 c6:4', 'b5:4 d#6:4 f#6:8'] },
      { chords: ['Am', 'Em', 'F', 'B', 'Am', 'Em', 'F', 'B'],
        lead: ['a5:2 c6:2 e6:4 a6:4 e6:4', 'g6:6 e6:2 b5:8', 'f6:2 a6:2 c7:4 a6:4 f6:4', 'f#6:4 d#6:4 b5:8',
          'a6:2 g6:2 e6:4 c6:4 e6:4', 'b5:2 e6:2 g6:4 b6:8', 'a6:4 f6:4 c6:4 f6:4', 'd#6:8 b5:4 f#5:4'] },
    ],
    order: [0, 0, 1, 0],
  },
  victory: {
    name: 'Corridor Reopened', bpm: 116, drums: 'four', bass: 'walk', arp: ['rise', 'chime'], lead: 'saw', padCut: 2400, full: true,
    sections: [
      { chords: ['D', 'A', 'Bm', 'G', 'D', 'A', 'G', 'D'],
        lead: ['a4:2 d5:2 f#5:4 a5:8', 'g5:2 f#5:2 e5:4 c#5:4 e5:4', 'd5:2 f#5:2 b5:4 a5:4 f#5:4', 'g5:6 b5:2 d6:8',
          'a5:2 d6:2 f#6:4 e6:4 d6:4', 'c#6:6 a5:2 e5:4 a5:4', 'b5:4 g5:4 d6:4 b5:4', 'd6:8 a5:4 d5:4'] },
    ],
    order: [0],
  },
  gameover: {
    name: 'Sortie Ended', bpm: 84, drums: 'slow', bass: 'hold', arp: ['chime', 'chime'], lead: 'saw', padCut: 900, once: true, calm: true,
    sections: [
      { chords: ['Dm', 'Bb', 'Gm', 'A'], lead: ['a5:8 f5:8', 'd5:12 f5:4', 'g5:8 bb5:8', 'a5:16'] },
    ],
    order: [0],
  },
};
for (const t of Object.values(TRACKS)) for (const s of t.sections) { s.bars = s.chords.length; s.melody = parseMelody(s.lead); s.ch = s.chords.map(chordOf); }

// ------------------------------------------------------------------------------------------------
// Drum samples, rendered once into buffers
// ------------------------------------------------------------------------------------------------
function makeKit(ctx) {
  const sr = ctx.sampleRate;
  const buf = (secs, fn) => {
    const b = ctx.createBuffer(1, Math.floor(sr * secs), sr), d = b.getChannelData(0);
    fn(d, sr); return b;
  };
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
  const kick = buf(0.42, (d) => {
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr;
      const f = 46 + 130 * Math.exp(-t * 28);
      ph += (2 * Math.PI * f) / sr;
      const body = Math.sin(ph) * Math.exp(-t * 7.5);
      const click = rnd() * Math.exp(-t * 320) * 0.35;
      d[i] = Math.tanh((body + click) * 1.6) * 0.95;
    }
  });
  const snare = buf(0.3, (d) => {
    let lp = 0, ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr;
      const n = rnd();
      lp += (n - lp) * 0.55;
      const noise = (n - lp * 0.6) * Math.exp(-t * 17);
      ph += (2 * Math.PI * (185 + 60 * Math.exp(-t * 40))) / sr;
      const tone = Math.sin(ph) * Math.exp(-t * 26) * 0.6;
      d[i] = Math.tanh((noise * 0.85 + tone) * 1.3) * 0.8;
    }
  });
  const hat = buf(0.09, (d) => {
    let prev = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, n = rnd();
      const hp = n - prev; prev = n;                       // crude high-pass
      d[i] = hp * Math.exp(-t * 75) * 0.5;
    }
  });
  const open = buf(0.34, (d) => {
    let prev = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, n = rnd();
      const hp = n - prev; prev = n;
      d[i] = hp * Math.exp(-t * 11) * 0.42;
    }
  });
  const tom = buf(0.3, (d) => {
    let ph = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr;
      ph += (2 * Math.PI * (95 + 90 * Math.exp(-t * 18))) / sr;
      d[i] = Math.sin(ph) * Math.exp(-t * 11) * 0.8;
    }
  });
  const crash = buf(1.6, (d) => {
    let prev = 0;
    for (let i = 0; i < d.length; i++) {
      const t = i / sr, n = rnd();
      const hp = n - prev; prev = n;
      d[i] = hp * Math.exp(-t * 2.6) * 0.34;
    }
  });
  return { kick, snare, hat, open, tom, crash };
}

function makeReverb(ctx) {
  const sr = ctx.sampleRate, len = Math.floor(sr * 2.4);
  const b = ctx.createBuffer(2, len, sr);
  let seed = 99991;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; };
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      lp += (rnd() - lp) * (0.5 - 0.35 * Math.min(1, t / 1.6));   // darker as it decays
      d[i] = lp * Math.pow(1 - i / len, 2.2) * Math.exp(-t * 1.5) * (t < 0.012 ? t / 0.012 : 1);
    }
  }
  const conv = ctx.createConvolver();
  conv.buffer = b;
  return conv;
}

function pulseWave(ctx, duty) {
  const n = 48, real = new Float32Array(n), imag = new Float32Array(n);
  for (let k = 1; k < n; k++) real[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
  return ctx.createPeriodicWave(real, imag);
}

// ------------------------------------------------------------------------------------------------
export function createMusic(ctx, dest, dbg = {}) {
  const kit = makeKit(ctx);
  const master = ctx.createGain(); master.gain.value = 0.55;
  const muffle = ctx.createBiquadFilter(); muffle.type = 'lowpass'; muffle.frequency.value = 20000; muffle.Q.value = 0.4;
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.16;
  master.connect(muffle); muffle.connect(comp); comp.connect(dest);

  const reverb = makeReverb(ctx);
  const revIn = ctx.createGain(); revIn.gain.value = 1;
  const revOut = ctx.createGain(); revOut.gain.value = 0.5;
  revIn.connect(reverb); reverb.connect(revOut); revOut.connect(master);

  const delay = ctx.createDelay(1.5);
  const dFb = ctx.createGain(); dFb.gain.value = 0.34;
  const dLp = ctx.createBiquadFilter(); dLp.type = 'lowpass'; dLp.frequency.value = 3200;
  const dOut = ctx.createGain(); dOut.gain.value = 0.42;
  delay.connect(dLp); dLp.connect(dFb); dFb.connect(delay); dLp.connect(dOut); dOut.connect(master);

  const pulse25 = pulseWave(ctx, 0.25), pulse12 = pulseWave(ctx, 0.125);

  let cur = null;                 // the playing track's voices and cursor
  let heat = 0.5, heatLock = null, overdrive = false, timer = null;

  function bus(vol, parent, rev = 0, dly = 0) {
    const g = ctx.createGain(); g.gain.value = vol; g.connect(parent);
    if (rev) { const s = ctx.createGain(); s.gain.value = rev; g.connect(s); s.connect(revIn); }
    if (dly) { const s = ctx.createGain(); s.gain.value = dly; g.connect(s); s.connect(delay); }
    return g;
  }

  function monoVoice(type, parent, cutoff, q) {
    const oscs = [];
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = cutoff; filt.Q.value = q;
    const amp = ctx.createGain(); amp.gain.value = 0;
    const pan = type === 'arp' && ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    filt.connect(amp);
    if (pan) { amp.connect(pan); pan.connect(parent); } else amp.connect(parent);
    let flip = 1;
    const add = (wave, detune, level, octave = 0) => {
      const o = ctx.createOscillator();
      if (typeof wave === 'string') o.type = wave; else o.setPeriodicWave(wave);
      o.detune.value = detune + octave * 1200;
      const g = ctx.createGain(); g.gain.value = level;
      o.connect(g); g.connect(filt); o.start();
      oscs.push(o);
    };
    if (type === 'bass') { add('sawtooth', -4, 0.5); add('square', 3, 0.3); add('sine', 0, 0.55); }
    else if (type === 'saw') { add('sawtooth', -9, 0.4); add('sawtooth', 9, 0.4); add(pulse25, 0, 0.22, -1); }
    else if (type === 'square') { add(pulse25, -6, 0.42); add(pulse25, 6, 0.42); add('sawtooth', 0, 0.16, 1); }
    else { add(pulse25, 0, 0.5); add(pulse12, 7, 0.3); }
    let lfo = null;
    if (type === 'saw' || type === 'square') {
      lfo = ctx.createOscillator(); lfo.frequency.value = 5.6;
      const lg = ctx.createGain(); lg.gain.value = 9;
      lfo.connect(lg); for (const o of oscs) lg.connect(o.detune);
      lfo.start();
    }
    return {
      note(t, midi, dur, vel, cutPeak, cutBase, glide = 0) {
        const f = hz(midi);
        if (pan) { flip = -flip; pan.pan.setValueAtTime(flip * 0.55, t); }
        for (const o of oscs) { if (glide > 0) o.frequency.setTargetAtTime(f, t, glide); else o.frequency.setValueAtTime(f, t); }
        amp.gain.setTargetAtTime(vel, t, 0.005);
        amp.gain.setTargetAtTime(0, t + dur, 0.035);
        filt.frequency.setValueAtTime(cutPeak, t);
        filt.frequency.setTargetAtTime(cutBase, t + 0.012, Math.min(0.22, dur * 0.7));
      },
      kill(t) {
        amp.gain.cancelScheduledValues(t); amp.gain.setTargetAtTime(0, t, 0.05);
        for (const o of oscs) o.stop(t + 0.6);
        if (lfo) lfo.stop(t + 0.6);
      },
    };
  }

  function hit(buffer, t, vel, parent, rate = 1) {
    const s = ctx.createBufferSource(); s.buffer = buffer; s.playbackRate.value = rate;
    const g = ctx.createGain(); g.gain.value = vel;
    s.connect(g); g.connect(parent); s.start(t);
  }

  function padChord(tr, t, chord, dur) {
    const base = 48 + ((chord.pc - 0 + 12) % 12);                 // around C3..B3
    const root = base > 56 ? base - 12 : base;
    const filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.Q.value = 0.7;
    filt.frequency.setValueAtTime(tr.def.padCut * 0.45, t);
    filt.frequency.linearRampToValueAtTime(tr.def.padCut, t + dur * 0.6);
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0, t);
    amp.gain.linearRampToValueAtTime(0.11, t + 0.22);
    amp.gain.setValueAtTime(0.11, t + dur - 0.08);
    amp.gain.linearRampToValueAtTime(0, t + dur + 0.5);
    filt.connect(amp); amp.connect(tr.padBus);
    const wide = ctx.createStereoPanner ? [ctx.createStereoPanner(), ctx.createStereoPanner()] : null;
    if (wide) { wide[0].pan.value = -0.7; wide[1].pan.value = 0.7; wide[0].connect(filt); wide[1].connect(filt); }
    const notes = [root, root + chord.tones[2], root + 12, root + 12 + chord.tones[1]];   // open voicing, C3..E5
    for (const m of notes) {
      for (const det of [-8, 8]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = det;
        o.connect(wide ? wide[det < 0 ? 0 : 1] : filt); o.start(t); o.stop(t + dur + 0.6);
      }
    }
  }

  function start(id, opts = {}) {
    const def = TRACKS[id];
    if (!def) return;
    if (cur && cur.id === id && !opts.restart) { if (opts.heat !== undefined) heatLock = opts.heat; return; }
    stop(0.35);
    heatLock = opts.heat !== undefined ? opts.heat : null;
    const out = ctx.createGain();
    const t0 = ctx.currentTime + (opts.delay !== undefined ? opts.delay : 0.12);
    out.gain.setValueAtTime(0, ctx.currentTime);
    out.gain.linearRampToValueAtTime(1, t0 + 0.05);
    out.connect(master);
    const duck = ctx.createGain(); duck.connect(out);              // everything the kick pushes down
    const gate = (name, parent) => { const g = ctx.createGain(); g.gain.value = dbg.solo && dbg.solo !== name ? 0 : 1; g.connect(parent); return g; };
    const tr = {
      id, def, out, duck,
      drumLite: bus(0.55, gate('drums', out), 0.05), drumFull: bus(0.55, gate('drums', out), 0.12),
      bassBus: bus(0.48, gate('bass', duck)), padBus: bus(0.5, gate('pad', duck), 0.5), arpBus: bus(0.38, gate('arp', duck), 0.3, 0.5),
      leadBus: bus(0.64, gate('lead', out), 0.35, 0.4),
      step: 0, nextTime: t0, ordIdx: 0, secStep: 0, melIdx: 0, loops: 0, done: false,
    };
    tr.stepDur = 60 / def.bpm / 4;
    tr.bass = monoVoice('bass', tr.bassBus, 500, 5);
    tr.arp = monoVoice('arp', tr.arpBus, 3000, 1.5);
    tr.lead = monoVoice(def.lead, tr.leadBus, 4000, 2.2);
    delay.delayTime.setValueAtTime((60 / def.bpm) * 0.75, ctx.currentTime);
    cur = tr;
    applyLayers(true);
    if (!ctx.startRendering && !timer) timer = setInterval(pump, 45);
    pump();
  }

  function stop(fade = 0.5) {
    if (!cur) return;
    const tr = cur, t = ctx.currentTime;
    cur = null;
    tr.out.gain.cancelScheduledValues(t);
    tr.out.gain.setValueAtTime(tr.out.gain.value, t);
    tr.out.gain.linearRampToValueAtTime(0, t + fade);
    tr.bass.kill(t + fade); tr.arp.kill(t + fade); tr.lead.kill(t + fade);
    setTimeout(() => { try { tr.out.disconnect(); } catch {} }, (fade + 1.5) * 1000);
  }

  function layerGains() {
    const def = cur.def;
    const h = def.full ? 1 : def.calm ? 0 : (heatLock !== null ? heatLock : heat);
    return {
      h,
      full: smooth(0.1, 0.34, h),
      arp: def.calm ? 0.5 : 0.25 + 0.75 * smooth(0.08, 0.42, h),
      lead: def.calm ? 0.8 : h <= 0.001 ? 0 : 0.3 + 0.7 * smooth(0.14, 0.46, h),
      lite: def.calm ? 0.35 : 0.5 + 0.5 * smooth(0.05, 0.3, h),
      bassCut: 320 + 900 * h,
    };
  }
  function applyLayers(now = false) {
    if (!cur) return;
    const L = layerGains(), t = ctx.currentTime, k = now ? 0.01 : 0.6;
    cur.drumFull.gain.setTargetAtTime(0.55 * L.full, t, k);
    cur.drumLite.gain.setTargetAtTime(0.55 * L.lite, t, k);
    cur.arpBus.gain.setTargetAtTime(0.38 * L.arp, t, k);
    cur.leadBus.gain.setTargetAtTime(0.64 * L.lead, t, k);
    cur.L = L;
  }

  function scheduleStep(tr, t) {
    const def = tr.def, sec = def.sections[def.order[tr.ordIdx]];
    const s = tr.secStep, bar = Math.floor(s / 16), st = s % 16, sd = tr.stepDur;
    const chord = sec.ch[bar], L = tr.L || layerGains();
    const lastBar = bar === sec.bars - 1;
    const pass = tr.ordIdx;                                       // which repeat of the form we are in

    // drums
    const D = DRUMS[def.drums];
    const fill = lastBar && st >= 8 && !def.calm && sec.bars >= 8;
    if (D.k[st] === 'x' && !(fill && st > 8)) {
      hit(kit.kick, t, 0.95, tr.drumLite);
      tr.duck.gain.setValueAtTime(0.42, t);
      tr.duck.gain.linearRampToValueAtTime(1, t + Math.min(0.22, sd * 3.2));
    }
    if (fill) {
      const v = 0.35 + (st - 8) * 0.07;
      if (st >= 12) hit(kit.snare, t, v, tr.drumFull);
      else if (st % 2 === 0) hit(kit.tom, t, 0.7, tr.drumFull, 1.3 - (st - 8) * 0.07);
    } else if (D.s[st] === 'x') hit(kit.snare, t, 0.8, tr.drumFull);
    if (D.h[st] === 'x') hit(kit.hat, t, (st % 4 === 0 ? 0.5 : st % 2 === 0 ? 0.36 : 0.22), tr.drumLite);
    if (D.o[st] === 'x') hit(kit.open, t, 0.42, tr.drumFull);
    if (overdrive && st % 2 === 1) hit(kit.hat, t, 0.3, tr.drumFull, 1.4);
    if (s === 0 && !def.calm) hit(kit.crash, t, 0.6, tr.drumFull);

    // pad: one chord per bar
    if (st === 0) padChord(tr, t, chord, sd * 16);

    // bass
    const bp = BASS[def.bass][st];
    if (bp !== '.' && bp !== '-') {
      let m = 36 + chord.pc; if (m > 43) m -= 12;                 // E1..G2 register
      if (bp === 'R') m += 12; else if (bp === 'f') m += 7; else if (bp === 's') m += 10;
      let len = 1; while (st + len < 16 && BASS[def.bass][st + len] === '-') len++;
      tr.bass.note(t, m, sd * len * 0.82, 0.9, L.bassCut * 2.6 + 200, L.bassCut, 0);
    }

    // arpeggio: chord tones spread over two octaves
    const ap = ARP[def.arp[pass % 2 === 0 ? 0 : 1]][st];
    if (ap >= 0) {
      const tones = [chord.tones[0], chord.tones[1], chord.tones[2], 12, 12 + chord.tones[1], 12 + chord.tones[2], 24];
      let root = 60 + chord.pc; if (root > 66) root -= 12;
      tr.arp.note(t, root + tones[ap], sd * 0.7, 0.8, 1800 + 3200 * L.h, 900 + 900 * L.h, 0);
    }

    // lead
    const mel = sec.melody;
    while (tr.melIdx < mel.length && mel[tr.melIdx].step === s) {
      const n = mel[tr.melIdx++];
      // melodies are written an octave high for readability; the voice plays them in the lead register
      tr.lead.note(t, n.midi - 12, sd * n.len * 0.9, 0.85, 5200, 2400, n.len <= 2 ? 0 : 0.012);
    }

    // advance
    tr.secStep++;
    if (tr.secStep >= sec.bars * 16) {
      tr.secStep = 0; tr.melIdx = 0;
      tr.ordIdx++;
      if (tr.ordIdx >= def.order.length) {
        tr.ordIdx = 0; tr.loops++;
        if (def.once) tr.done = true;
      }
    }
  }

  function pump(until) {
    if (!cur || cur.done) return;
    const horizon = until !== undefined ? until : ctx.currentTime + 0.32;
    // if the tab stalled, jump ahead instead of machine-gunning the missed steps
    if (until === undefined && cur.nextTime < ctx.currentTime - 0.2) cur.nextTime = ctx.currentTime + 0.05;
    applyLayers();
    let guard = 0;
    while (cur && !cur.done && cur.nextTime < horizon && guard++ < 4000) {
      scheduleStep(cur, cur.nextTime);
      cur.nextTime += cur.stepDur;
    }
    if (cur && cur.done) {
      const tr = cur, t = tr.nextTime;
      tr.bass.kill(t); tr.arp.kill(t); tr.lead.kill(t);
      cur = null;
    }
  }

  return {
    play: start,
    stop,
    pump,                                             // offline rendering: pump(durationSeconds) once
    current: () => (cur ? cur.id : null),
    setHeat(h) { heat = Math.max(0, Math.min(1, h)); },
    setOverdrive(on) { overdrive = !!on; },
    setMuffled(on) { muffle.frequency.setTargetAtTime(on ? 520 : 20000, ctx.currentTime, 0.12); },
    setVolume(v) { master.gain.setTargetAtTime(0.55 * v, ctx.currentTime, 0.05); },
    trackName: (id) => (TRACKS[id] ? TRACKS[id].name : ''),
  };
}

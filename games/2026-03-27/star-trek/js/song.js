// The voyage sings back. Every bar the player rings is written down here, and at the end the whole voyage is composed
// into one short piece. Pure: no DOM, no sound, no clock. The same voyage always gives the same song.
//
// What the player hears of themselves:
//   rhythm   the four slots of a real bar are the four beats of a song bar, rests and all
//   pitch    tolls ring the notes they rang in battle; a lance aimed up the sky sings high, aimed down it sings low;
//            a chime hung far up the sky is a high one
//   habit    the bar they rang most often is the motto: hinted at in the opening, sung in full at the end
//   chords   stand where chords were made; the music holds its breath where the ship was hurt
import { mulberry, hashStr } from './audio-dsp.js';
import { CHORDS } from './audio-music.js';

const BYTES = 60000;      // the whole voyage, as JSON
const MAX_SECONDS = 74.5;
const REST = '-';

/* ------------------------------------------------------------------ writing down */

const num = (x, d = 0) => (Number.isFinite(+x) ? +x : d);
const nine = x => Math.max(-9, Math.min(9, Math.round(num(x) * 9))) || 0;

function writeSlot(a) {
  if (!a || !a.type || a.type === 'rest') return REST;
  if (a.type === 'toll') return 'T';
  if (a.type === 'lance') return `L${nine(-Math.sin(num(a.angle)))},${nine(Math.cos(num(a.angle)))}`; // up the sky is -z
  if (a.type === 'chime') return `C${nine(-num(a.z) / 80)},${nine(num(a.x) / 80)}`;
  return REST;
}

/** One resonance is several hits: keep the biggest of each cluster as [tick, notes, x]. */
function writeChords(hits) {
  const out = [];
  for (const h of (Array.isArray(hits) ? hits : []).slice().sort((a, b) => num(a?.bt) - num(b?.bt))) {
    const n = Math.min(9, num(h?.chord)), bt = Math.round(num(h?.bt)), x = Math.round(num(h?.x));
    if (n < 2) continue;
    const l = out[out.length - 1];
    if (l && bt - l[0] < 24) { if (n > l[1]) { l[1] = n; l[2] = x; } } else out.push([bt, n, x]);
  }
  return out.sort((a, b) => b[1] - a[1]).slice(0, 4).sort((a, b) => a[0] - b[0]);
}

/**
 * Append one played bar to run.song. rec: {node, bar, plan, hits:[{bt, chord, x, hp}], taken, kindle, kills, won}.
 * Stored as [node, bar, slots, course, chords, taken, kindle, kills, won], about 60 bytes a bar.
 */
export function noteBar(run, rec) {
  if (!run || typeof run !== 'object' || !rec) return null;
  if (!Array.isArray(run.song)) run.song = []; // a voyage begun in the first edition starts being written down now
  const plan = rec.plan || {}, slots = [0, 1, 2, 3].map(i => writeSlot(plan.slots?.[i]));
  const kindle = typeof rec.kindle === 'object' ? num(rec.kindle?.add ?? rec.kindle?.n) : num(rec.kindle);
  const row = [
    String(rec.node ?? run.at ?? ''), num(rec.bar), slots.join('|'), nine(-num(plan.move?.z)), writeChords(rec.hits),
    Math.max(0, num(rec.taken)), Math.max(0, kindle), Array.isArray(rec.kills) ? rec.kills.length : Math.max(0, num(rec.kills)), rec.won === true ? 1 : 0,
  ];
  // a battle picked up from a save plays its last bar again: the later telling stands
  const l = run.song[run.song.length - 1];
  if (l && l[0] === row[0] && l[1] === row[1]) run.song.pop();
  run.song.push(row);
  let size = JSON.stringify(run.song).length;
  while (size > BYTES && run.song.length > 8) { // forget the plainest bar first, never the newest ones
    let k = 0, best = 1e9;
    for (let i = 0; i < run.song.length - 4; i++) { const v = interest(read(run.song[i])) + i * 1e-4; if (v < best) { best = v; k = i; } }
    size -= JSON.stringify(run.song[k]).length + 1; run.song.splice(k, 1);
  }
  return row;
}

function read(row) {
  if (!Array.isArray(row) || typeof row[2] !== 'string') return null;
  const parts = row[2].split('|');
  const slots = [0, 1, 2, 3].map(i => {
    const s = parts[i] || REST, [u, x] = s.slice(1).split(',').map(v => num(v) / 9);
    return s[0] === 'T' ? { type: 'toll', up: 0, x: 0 } : s[0] === 'L' ? { type: 'lance', up: u, x: x || 0 } : s[0] === 'C' ? { type: 'chime', up: u, x: x || 0 } : null;
  });
  const chords = (Array.isArray(row[4]) ? row[4] : []).filter(Array.isArray).map(c => ({ bt: Math.max(0, Math.min(239, num(c[0]))), n: Math.max(2, Math.min(9, num(c[1]))), x: num(c[2]) }));
  return { node: String(row[0]), bar: num(row[1]), slots, up: num(row[3]) / 9, chords, taken: num(row[5]), kindle: num(row[6]), kills: num(row[7]), won: !!row[8], acts: slots.filter(Boolean).length, shape: shapeOf(slots) };
}
const shapeOf = slots => slots.map(s => (s ? s.type[0] : REST)).join(''); // 't-lc'
const bigChord = r => r.chords.reduce((m, c) => Math.max(m, c.n), 0);
const interest = r => (r ? bigChord(r) * 1.6 + Math.min(4, r.kills) * 1.2 + Math.min(4, r.kindle) * 0.5 + r.acts * 0.8 + (r.taken ? 1.5 : 0) + (r.won ? 50 : 0) : -1);

/* ------------------------------------------------------------------ harmony */

const MINOR = [1, 9 / 8, 6 / 5, 4 / 3, 3 / 2, 8 / 5, 9 / 5], MAJOR = [1, 9 / 8, 5 / 4, 4 / 3, 3 / 2, 5 / 3, 15 / 8];
const fold = d => ((d % 7) + 7) % 7;
/** Degree 0 is the D below middle C; 7 is the octave above it. */
const ratioOf = (deg, ch) => (ch.dark && fold(deg) === 1 ? 16 / 15 : (ch.bright ? MAJOR : MINOR)[fold(deg)]) * Math.pow(2, Math.floor(deg / 7));
function degreeOf(r, ch) {
  let best = 0, bd = 9;
  for (let d = -14; d < 24; d++) { const e = Math.abs(Math.log2(ratioOf(d, ch) / r)); if (e < bd) { bd = e; best = d; } }
  return best;
}
// Intervals two long notes may hold together, in cents within the octave. Semitones, tritones and the two wolves are out.
const SWEET = [0, 182, 204, 294, 316, 386, 408, 498, 702, 814, 884, 906, 996, 1018, 1200];
export const agrees = (a, b) => { const c = (((1200 * Math.log2(a / b)) % 1200) + 1200) % 1200; return SWEET.some(s => Math.abs(s - c) < 5); };

const TONES = {}, SAFE = {}, BELLS = {};
for (const name in CHORDS) {
  const ch = CHORDS[name];
  TONES[name] = [...new Set(ch.n.map(r => fold(degreeOf(r, ch))))];
  SAFE[name] = [0, 1, 2, 3, 4, 5, 6].filter(d => ch.n.every(r => agrees(ratioOf(d, ch), r)));
  BELLS[name] = ch.toll.map(r => degreeOf(r, ch));
}
function snap(target, set, lo, hi, avoid = null) { // the nearest degree of a set, inside a range
  let best = null, bd = 1e9;
  for (let d = lo; d <= hi; d++) {
    if (!set.includes(fold(d))) continue;
    const e = Math.abs(d - target) + (d === avoid ? 1.6 : 0);
    if (e < bd - 1e-9) { bd = e; best = d; }
  }
  return best ?? Math.round(target);
}

// Each star has harmony of its own, chosen by its own seed, so the same star always sounds like itself.
const WAYS = {
  mute: [['i', 'VI', 'III', 'v'], ['i', 'iv', 'VI', 'v'], ['III', 'VI', 'iv', 'v'], ['VI', 'III', 'iv', 'i'], ['iv', 'i', 'VI', 'III'], ['i', 'v', 'VI', 'iv'], ['i', 'IV', 'i', 'III'], ['III', 'v', 'iv', 'VI']],
  elite: [['i', 'bII', 'iv', 'v'], ['i', 'bII', 'VI', 'v'], ['iv', 'i', 'bII', 'i']],
  choir: [['VI', 'iv', 'v', 'I'], ['iv', 'III', 'v', 'I'], ['i', 'III', 'v', 'I'], ['VI', 'III', 'IV', 'I']],
  caesura: [['i', 'bII', 'i', 'v'], ['i', 'bII', 'iv', 'v']],
  unsung: [['i', 'bII', 'VI', 'v'], ['i', 'VI', 'bII', 'v']],
};
function harmonise(g, count, before) {
  const table = WAYS[g.kind] || WAYS.mute, first = (g.seed >>> 3) % table.length;
  const pick = k => { let w = table[(first + k) % table.length]; if (k === 0 && w.join() === before && table.length > 1) w = table[(first + 1) % table.length]; return w; };
  const out = [];
  for (let i = 0; i < count; i++) out.push(pick(i >> 2)[i % 4]);
  if (count === 1) return out;
  if (count === 2) out[1] = pick(0)[3];
  // a star that wakes ends its phrase in the light; one that was lost ends it on the darkest step there is
  out[count - 1] = !g.won ? 'bII' : g.voice ? 'I' : out[count - 2] === 'III' ? 'VI' : 'III';
  if (g.kind === 'caesura' && g.won) out[count - 1] = 'v';
  if (g.kind === 'unsung') out[count - 1] = g.won ? 'v' : 'bII';
  return out;
}

/* ------------------------------------------------------------------ choosing the bars */

function groups(run, recs) {
  const out = [], byId = new Map((run.nodes || []).map(n => [n.id, n]));
  for (const r of recs) {
    let g = out[out.length - 1];
    if (!g || g.node !== r.node) {
      const n = byId.get(r.node) || {};
      out.push(g = { node: r.node, name: n.name || 'A far star', kind: n.kind || 'mute', seed: num(n.seed, hashStr(r.node)), voice: null, nodeVoice: n.voice || null, recs: [], won: false });
    }
    g.recs.push(r); if (r.won) g.won = true;
  }
  // the star that ended the voyage is known by the voyage; every other star that was left behind was lit
  out.forEach((g, i) => { if (i < out.length - 1 || run.phase === 'won') g.won = true; if (g.won) g.voice = g.nodeVoice; });
  return out;
}

function motto(recs) { // the bar this player rings most: longer and busier shapes count for more than bare ones
  const by = new Map();
  for (const r of recs) { if (!r.acts) continue; const e = by.get(r.shape) || { n: 0, r, best: -1 }; e.n += 0.6 + r.acts * 0.2; const v = interest(r) - (r.won ? 50 : 0); if (v > e.best) { e.best = v; e.r = r; } by.set(r.shape, e); }
  let top = null; for (const e of by.values()) if (!top || e.n > top.n) top = e;
  return top ? top.r : { slots: [{ type: 'toll', up: 0, x: 0 }, null, { type: 'toll', up: 0, x: 0 }, null], up: 0, chords: [], acts: 2, shape: 't-t-' };
}

/** k bars of one battle, in the order they were rung. Plain repeats wait their turn; the last bar is always heard. */
function choose(g, k, sig, rnd) {
  const R = g.recs, m = R.length;
  if (m <= k) { // a short battle is answered: its bars come round again, sung an octave away
    const out = R.map(r => ({ r, answer: false }));
    for (let i = 0; out.length < k; i++) out.splice(out.length - (g.won ? 1 : 0), 0, { r: R[i % m], answer: true });
    return out;
  }
  const taken = new Set([m - 1]), seen = new Map([[R[m - 1].shape, 1]]);
  let hurt = R[m - 1].taken > 0;
  const jitter = R.map(() => rnd() * 0.6);
  while (taken.size < k) {
    let best = -1, bv = -1e9;
    for (let i = 0; i < m; i++) {
      if (taken.has(i)) continue;
      const r = R[i], v = interest(r) - (r.won ? 50 : 0) + jitter[i] + (r.shape === sig.shape && !seen.has(r.shape) ? 2.5 : 0)
        - 3.2 * (seen.get(r.shape) || 0) - (r.acts ? 0 : 3) + (r.taken && !hurt ? 2 : r.taken ? -1.5 : 0) + (i === 0 ? 1 : 0);
      if (v > bv) { bv = v; best = i; }
    }
    taken.add(best); seen.set(R[best].shape, (seen.get(R[best].shape) || 0) + 1); if (R[best].taken) hurt = true;
  }
  const order = [...taken].sort((a, b) => a - b), used = new Set(taken);
  return order.map((i, j) => { // an unheard bar from the same stretch of the battle is laid over this one, where it leaves room
    const from = j ? order[j - 1] + 1 : 0, to = j + 1 < order.length ? order[j + 1] : m; let over = null, bv = 0;
    for (let q = from; q < to; q++) {
      if (used.has(q)) continue;
      let v = bigChord(R[q]) * 0.3; R[q].slots.forEach((s, b) => { if (s) v += R[i].slots[b] ? 0.25 : 1; });
      if (v > bv) { bv = v; over = q; }
    }
    if (over !== null) used.add(over);
    return { r: R[i], answer: false, over: over === null ? null : R[over] };
  });
}

/** How many song bars each star gets, in pairs where there is room. */
function share(gs, total) {
  const n = gs.length, out = gs.map(() => 1); let left = total - n;
  const heft = g => 1 + (g.kind === 'choir' || g.kind === 'elite' ? 0.45 : 0) + (g.kind === 'caesura' ? 0.7 : 0) + (g.kind === 'unsung' ? 1.1 : 0) + Math.min(1, g.recs.length / 14);
  const order = gs.map((g, i) => i).sort((a, b) => heft(gs[b]) - heft(gs[a]) || a - b);
  for (const i of order) if (left > 0) { out[i]++; left--; }
  while (left >= 2) {
    let best = -1, bv = 0;
    for (let i = 0; i < n; i++) { const v = heft(gs[i]) / out[i]; if (out[i] + 2 <= Math.min(8, Math.max(4, gs[i].recs.length * 2)) && v > bv) { bv = v; best = i; } }
    if (best < 0) break; out[best] += 2; left -= 2;
  }
  return out;
}

/* ------------------------------------------------------------------ composing */

// Who can carry a tune, and where they are comfortable: [lowest, highest degree]
const SINGERS = { hum: [6, 14], formant: [3, 11], glass: [9, 16], musicbox: [9, 17], reed: [3, 11], harp: [4, 13] };
const ENTRY = { bourdon: [-7, 0], drum: [0, 0], ...SINGERS };

/**
 * The song of a voyage, or null when fewer than three bars were written.
 * Beyond the contract, notes also carry d (length, s), v (loudness 0..1), r (ratio to D3), rs (all ratios of a chord) and
 * by (who sings), key (when the road has gone up a step); bars carry chord (biggest made, 0 when none), harmony and over (the slots laid on top);
 * `parts` is the accompaniment, which nobody needs to draw.
 */
export function composeSong(run) {
  const recs = (Array.isArray(run?.song) ? run.song : []).map(read).filter(Boolean);
  if (recs.length < 3) return null;
  const won = run.phase === 'won', gs = groups(run, recs), sig = motto(recs), rnd = mulberry(hashStr(`${run.seed}:${recs.length}:${gs.length}:${sig.shape}`));

  // length: a short voyage is a slow short song, a long one is chosen from, not hurried
  const spb = recs.length > 60 || gs.length > 5 ? 0.56 : recs.length > 24 ? 0.6 : 0.66, bar = spb * 4;
  const TAIL = won ? 5.6 : 5, ends = won ? [1, 1.06, 1.14, 1.3] : [1.12, 1.28, 1.5], coda = ends.reduce((a, b) => a + b, 0) * bar;
  const turn = gs.some((g, i) => g.kind === 'caesura' && i < gs.length - 1) ? spb * 3 : 0;
  const goal = Math.max(36, Math.min(MAX_SECONDS, 37 + recs.length * 0.8)), room = t => Math.floor((t - TAIL - coda - turn - 2 * bar) / bar);
  const counts = share(gs, Math.max(Math.min(gs.length * 2, room(MAX_SECONDS)), room(goal)));

  const notes = [], parts = [], bars = [], sections = [];
  const choir = [];           // the voices with us so far, in the order they came
  let t = 0, key = 1, leadAt = 7, cantor = 'hum', before = '', heat = 0.35;

  const add = (kind, at, deg, ch, o = {}) => { const n = { t: at, kind, pitch: deg, n: o.n || 1, x: o.x || 0, d: o.d || spb, v: o.v ?? 0.7, r: ratioOf(deg, ch) * key, by: o.by || null }; if (key !== 1) n.key = key; if (o.rs) n.rs = o.rs; notes.push(n); return n; };
  const under = (role, at, r, d, v, o = {}) => { if (v > 0.01) parts.push({ t: at, role, r: r * key, d, v, ...o }); };
  const near = (tones, target) => { let b = target, bd = 9; for (const x of tones) { const r = x * Math.pow(2, Math.round(Math.log2(target / x))), e = Math.abs(Math.log2(r / target)); if (e < bd) { bd = e; b = r; } } return b; };

  /** The four pitches a bar was, on a given chord. */
  function sing(r, name, shift = 0) {
    const tones = TONES[name], safe = SAFE[name]; let last = null, lt = '';
    return r.slots.map((s, i) => {
      if (!s) return null;
      let d;
      if (s.type === 'toll') d = BELLS[name][i];
      else { // long notes and strong beats lean on the chord; the others may pass through
        const set = i % 2 ? safe : tones, [lo, hi, mid, wide] = s.type === 'lance' ? [6, 14, 10, 4] : [10, 18, 13.5, 4];
        d = snap(mid + s.up * wide + (i - 1.5) * 0.3, set, lo, hi, s.type === lt ? last : null);
      }
      last = d; lt = s.type;
      return d + shift;
    });
  }

  function strikeChord(at, n, ch, x, v) {
    // struck bells ring long, so the colour note joins only where it rubs against nobody
    const top = ch.n.every(r => agrees(r, ch.add)) ? ch.add : ch.n[2]; n = Math.min(5, n);
    const rs = [[ch.n[0], 2.1], [ch.n[2], 3], [ch.n[1], 3.9], [top, 5], [ch.n[0], 8]].slice(0, n).map(([r, reg]) => near([r], reg) * key);
    add('chord', at, degreeOf(rs[0] / key, ch), ch, { n, x: Math.max(-1, Math.min(1, x / 100)), rs, v, d: spb * 2 });
  }

  /** The tune: the player's rhythm and rise and fall, brought inside one singer's range and joined up. */
  function tune(r, name, at, who, v, { beat = spb, stop = 4, up = 0 } = {}) {
    const [lo, hi] = SINGERS[who] || SINGERS.hum, on = r.slots.map((s, i) => (s && i < stop ? i : -1)).filter(i => i >= 0), out = [];
    on.forEach((i, k) => {
      const s = r.slots[i], centre = (lo + hi) / 2 + up, aim = s.type === 'toll' ? leadAt + (BELLS[name][i] > (BELLS[name][on[k - 1]] ?? 0) ? 1.6 : -1.6) + r.up * 1.5 : centre + s.up * 4 + (s.type === 'chime' ? 1 : 0);
      const next = on[k + 1] ?? stop, long = next - i > 1;
      // no leap wider than a sixth, and never far from the middle of the voice
      const target = Math.max(leadAt - 5, Math.min(leadAt + 5, aim)) * 0.85 + centre * 0.15;
      const d = snap(target, i % 2 === 0 || long ? TONES[name] : SAFE[name], lo, hi, leadAt);
      leadAt = d;
      out.push(add('voice', at + i * beat, d, CHORDS[name], { by: who, v: v * (i ? 0.9 : 1), d: (next - i) * beat * 0.95, x: s.x * 0.3 }));
    });
    return out;
  }

  /** Everyone who is with us, under one bar. stop: the beat where the music catches its breath. */
  function accompany(at, r, name, e, { beat = spb, stop = 4, lead = null, thin = 0, end = false } = {}) {
    const ch = CHORDS[name], n = ch.n, all = [...n, ch.add], len = beat * stop, full = beat * 4 * 0.98, soft = 1 / Math.sqrt(1 + Math.max(0, choir.length - 2) * 0.2);
    const here = v => choir.includes(v) && v !== lead, hold = Math.min(full, len);
    [1.02, 1.5, 2.15].forEach((x, i) => under('pad', at, near(all, x), hold, (0.5 - i * 0.09) * (0.75 + e * 0.35) * (1 - thin)));
    if (!thin) {
      under('ground', at, near([n[0]], 0.62), beat * 2, 0.5 + e * 0.15);
      if (stop > 2) under('ground', at + 2 * beat, near([n[2]], 0.85), beat * 2, 0.36 + e * 0.1);
      if (e > 0.6 && stop > 3) under('ground', at + 3.5 * beat, near([n[0]], 1.24), beat, 0.24);
    }
    if (here('bourdon')) under('bourdon', at, near([n[0]], 0.72), hold, 0.72 * soft);
    if (here('formant')) { under('formant', at, near(n, 1.55), hold, 0.52 * soft); under('formant', at + 0.04, near(all, 2.1), hold, 0.42 * soft); }
    if (here('glass')) under('glass', at + beat * 0.5, near(all, bars.length % 2 ? 4.5 : 3.7), hold * 0.85, 0.5 * soft);
    if (here('reed')) [0, 2].forEach(b => { if (b < stop) under('reed', at + b * beat, near(n, b ? 1.8 : 1.5), beat * 2.2, 0.4 * soft); });
    if (here('harp')) [0.8, 1.2, 1.6, 2.1, 2.7].forEach((x, i) => under('harp', at + i * 0.034, near(n, x), beat * 2, (0.34 - i * 0.03) * soft));
    // the box and the drum pick up the player's own rhythm: she answers each action half a beat late, he walks on it
    r.slots.forEach((s, b) => {
      if (b >= stop) return;
      if (here('musicbox') && !thin) { if (s) under('musicbox', at + (b + 0.5) * beat, near(all, 3.2 + 0.8 * ((b * 3 + bars.length) % 3)), beat, 0.4 * soft); else if (b % 2 === 0) under('musicbox', at + b * beat, near(n, 3.2), beat, 0.24 * soft); }
      if (here('drum') && !thin) {
        if (b === 0 || s?.type === 'toll') under('dum', at + b * beat, 1, beat, (b ? 0.5 : 0.78) * soft);
        else if (s) under('tek', at + b * beat, 1 + b * 0.02, beat, 0.34 * soft);
        if (e > 0.55 && b === 3) under('tek', at + (b + 0.5) * beat, 0.94, beat, 0.2 * soft);
      }
    });
    if (end) under('sub', at, 0.5, full, 0.5);
  }

  /* the Cradle: one stroke of the ship's bell, and somebody far off humming what is to come */
  sections.push({ node: gs[0] && run.nodes?.[0]?.id || 'n0', name: run.nodes?.[0]?.name || 'The Cradle', t0: 0, t1: 2 * bar, voice: null });
  for (let i = 0; i < 2; i++) {
    const name = i ? 'v' : 'i';
    bars.push({ t, node: sections[0].node, name: sections[0].name, kind: 'cradle', slots: [null, null, null, null], chord: 0, hurt: 0, kindle: 0, won: false, harmony: name });
    accompany(t, { slots: [null, null, null, null] }, name, 0.3, { thin: 0.15 });
    if (!i) { add('toll', t, 0, CHORDS.i, { v: 0.8, d: bar }); } else tune(sig, name, t, 'hum', 0.6);
    t += bar;
  }
  const drones = [{ t: 0, k: 1 }];

  gs.forEach((g, gi) => {
    const k = counts[gi], chosen = choose(g, k, sig, rnd), names = harmonise(g, k, before), t0 = t, last = gi === gs.length - 1;
    before = (WAYS[g.kind] || WAYS.mute)[(g.seed >>> 3) % (WAYS[g.kind] || WAYS.mute).length].join();
    if (g.kind === 'unsung' && key !== 1) { key = 1; drones.push({ t, k: 1 }); }
    let lit = 0, all = g.recs.reduce((a, r) => a + r.kindle, 0) || 1;
    chosen.forEach(({ r, answer, over }, i) => {
      const name = names[i], ch = CHORDS[name], final = i === k - 1, dawn = final && g.won, boss = g.kind === 'caesura' || g.kind === 'unsung';
      // a wound: the music stops at the first rest after it, or on the last beat
      let stop = 4; if (r.taken > 0 && !answer && !dawn) { const q = r.slots.findIndex((s, b) => b > 0 && !s); stop = q > 0 ? q : r.taken > 2 ? 2 : 3; }
      const hollow = !r.acts;
      heat += ((r.acts / 4) * 0.55 + Math.min(3, bigChord(r)) * 0.12 + (gi / Math.max(1, gs.length)) * 0.3 - heat) * 0.55;
      const e = Math.max(0.1, Math.min(1, heat));
      bars.push({ t, node: g.node, name: g.name, kind: g.kind, slots: r.slots.map(s => (s ? s.type : null)), chord: bigChord(r), hurt: r.taken, kindle: r.kindle, won: r.won || dawn, harmony: name, bar: r.bar, answer, over: over ? over.slots.map(s => (s ? s.type : null)) : null });

      const own = sing(r, name, 0);
      own.forEach((d, b) => {
        if (d === null || b >= stop) return;
        const s = r.slots[b], v = (b ? 0.8 : 0.95) * (0.72 + 0.28 * e) * (answer ? 0.72 : 1);
        add(s.type, t + b * spb, d + (answer && s.type !== 'toll' && d < 12 ? 7 : 0), ch, { v, x: s.x, d: s.type === 'toll' ? spb * 3 : spb * 2 });
      });
      if (over) { // the bar laid over this one speaks half a beat late, or in the gaps, and never crowds
        let left = r.acts >= 3 ? 2 : 3;
        sing(over, name, 0).forEach((d, b) => {
          if (d === null || left <= 0 || b >= stop) return; const s = over.slots[b], gap = !r.slots[b]; left--;
          add(s.type, t + (b + (gap ? 0 : 0.5)) * spb, s.type === 'toll' ? d + 7 : d, ch, { v: 0.4 * (0.7 + 0.3 * e), x: -s.x, d: spb * 1.5 });
        });
      }
      let lastAt = -9;
      for (const c of r.chords) { // chords where chords were made, to the nearest half beat
        const b = Math.round(c.bt / 30) / 2; if (b >= Math.min(stop + 0.5, 4) || b - lastAt < 1 || answer) continue; lastAt = b;
        strikeChord(t + b * spb, c.n, ch, c.x, 0.5 + 0.1 * Math.min(5, c.n));
      }

      // who sings: the voice that has just been won, at its own star
      const comes = dawn && g.voice ? g.voice : null, who = comes && SINGERS[comes] ? comes : cantor;
      if (!hollow && !(boss && i % 2 === 0 && !dawn)) tune(r, name, t, who, comes ? 0.95 : who === 'hum' ? 0.5 : 0.74, { stop, up: answer ? 2 : 0 });
      else if (boss && r.acts && stop === 4) { // the great silences sing it back to you, last note first
        const back = own.slice().reverse(); back.forEach((d, b) => { if (d !== null) under('shade', t + b * spb, ratioOf(snap(fold(d), TONES[name], 0, 6), ch), spb * 1.4, 0.5); });
      }
      if (comes) {
        choir.push(comes);
        if (comes === 'bourdon') add('voice', t, degreeOf(0.5, ch), ch, { by: comes, v: 0.95, d: bar * 1.6 });
        if (comes === 'drum') [0, 0.75, 1.5, 2, 3].forEach((b, q) => add('voice', t + b * spb, 0, ch, { by: comes, v: q % 3 ? 0.55 : 0.9, d: spb }));
      }
      accompany(t, r, name, e, { stop, lead: who, thin: hollow ? 0.55 : 0 });
      if (stop < 4) add('hush', t + stop * spb, 0, ch, { n: Math.round(r.taken), v: Math.min(1, 0.4 + r.taken * 0.12), d: (4 - stop) * spb });

      // embers climb as the star warms
      lit += r.kindle;
      if (r.kindle > 0 && !dawn) add('star', t + (stop > 2.5 ? 2.5 : 0.5) * spb, snap(7 + 8 * Math.min(1, lit / all), TONES[name], 7, 16), ch, { n: Math.round(r.kindle), v: 0.45, d: spb * 2 });
      if (dawn) add('star', t + 2 * spb, snap(14, [TONES[name][0]], 11, 17), ch, { n: g.kind === 'mute' ? 5 : 7, v: g.kind === 'mute' ? 0.6 : 0.8, d: spb * 4 });
      t += bar;
      if (comes && SINGERS[comes]) cantor = comes;
      else if (final && choir.length > 2) { const able = choir.filter(c => SINGERS[c] && c !== cantor); if (able.length) cantor = able[(rnd() * able.length) | 0]; }
    });
    sections.push({ node: g.node, name: g.name, t0, t1: t, voice: g.voice });
    if (g.kind === 'caesura' && !last) { // the turn: three beats of nothing, and the road goes on a step higher
      add('hush', t, 0, CHORDS.i, { n: 0, v: 0.2, d: turn }); drones.push({ t, k: 0 });
      t += turn; sections[sections.length - 1].t1 = t; key = 9 / 8; drones.push({ t, k: key });
    }
  });

  /* the end */
  const back = key !== 1; key = 1; if (back) drones.push({ t, k: 1 });
  const home = gs[gs.length - 1], t0 = t, title = won ? 'Everyone' : run.over?.how === 'left' ? 'The way home' : 'And then quiet', path = won ? ['IV', 'V', 'I', 'I'] : ['VI', 'iv', 'i'];
  const singers = choir.filter(c => SINGERS[c]); if (!singers.length) singers.push('hum');
  let left = sig.slots.map((s, i) => (s ? i : -1)).filter(i => i >= 0);
  path.forEach((name, i) => {
    const ch = CHORDS[name], b = spb * ends[i], end = i === path.length - 1, slots = sig.slots.map((s, q) => (left.includes(q) && !(won && end) ? s : null)), r = { slots, up: sig.up, chords: [], acts: left.length };
    if (won && end) r.slots[0] = { type: 'toll', up: 0, x: 0 };
    bars.push({ t, node: home.node, name: title, kind: won ? 'dawn' : 'dusk', slots: r.slots.map(s => (s ? s.type : null)), chord: won ? i + 2 : 0, hurt: 0, kindle: 0, won: won && end, harmony: name });
    if (won) {
      if (!end) {
        sing(r, name).forEach((d, q) => { if (d !== null) add(slots[q].type, t + q * b, d, ch, { v: 0.95, x: slots[q].x, d: b * 2 }); });
        if (!r.slots[0]) add('toll', t, BELLS[name][0], ch, { v: 0.85, d: b * 4 });
        leadAt = 7 + i; // each time a step higher
        tune(r, name, t, singers[i % singers.length], 0.95, { beat: b, up: i });
        if (singers.length > 1) tune(r, name, t, singers[(i + 1) % singers.length], 0.6, { beat: b, up: -1 });
        strikeChord(t, i + 3, ch, 0, 0.75);
      } else {
        add('toll', t, 0, ch, { v: 1, d: 6 }); strikeChord(t + 0.01, 5, ch, 0, 0.95);
        singers.slice(0, 4).forEach((who, q) => { const [lo, hi] = SINGERS[who]; add('voice', t + q * 0.05, snap([7, 9, 11, 14][q], TONES.I, lo, hi), ch, { by: who, v: 0.85, d: b * 4 + 0.8 }); });
        add('star', t + b, 14, ch, { n: 9, v: 0.9, d: 5 });
      }
      accompany(t, r, name, 1, { beat: b, end: i === 2 || end });
    } else {
      // what is left of the motto: each time one note fewer
      sing(r, name).forEach((d, q) => { if (d !== null) add(slots[q].type, t + q * b, d, ch, { v: 0.6 - i * 0.14, x: slots[q].x, d: b * 2 }); });
      if (!end) tune(r, name, t, singers[i % singers.length], 0.6 - i * 0.16, { beat: b, up: -1 });
      const all = choir.splice(0); choir.push(...all.filter((_, q) => q % 2 === 0).slice(0, i ? 1 : 3)); // one after another they stop
      if (!end) accompany(t, r, name, 0.15, { beat: b, thin: 0.3 + i * 0.25 });
      else { // home, but only the bare fifth, and a second left hanging over it that nobody answers
        for (const [x, v] of [[1, 0.3], [1.5, 0.26]]) under('pad', t, x, b * 5, v);
        add('voice', t + 2 * b, 8, ch, { by: 'hum', v: 0.5, d: b * 3 });
      }
      left = left.slice(0, Math.max(1, left.length - 1));
    }
    t += b * 4;
  });
  sections.push({ node: home.node, name: title, t0, t1: t, voice: null, coda: true });
  const seconds = Math.min(75, t + TAIL - (won ? 1.4 : 0));
  // a low drone for each stretch of road, one dying as the next begins
  drones.forEach((d, i) => { if (d.k) { const to = drones[i + 1]?.t ?? t - (won ? 0 : bar * 0.6); parts.push({ t: d.t, role: 'drone', r: d.k / 2, d: to - d.t, v: 0.8 }); parts.push({ t: d.t, role: 'drone', r: d.k, d: to - d.t, v: 0.3 }); } });

  const tidy = a => { a.sort((p, q) => p.t - q.t); for (const n of a) { n.t = Math.round(n.t * 1e4) / 1e4; n.d = Math.round(n.d * 1e4) / 1e4; n.v = Math.round(n.v * 1e3) / 1e3; } return a; };
  for (const b of bars) b.t = Math.round(b.t * 1e4) / 1e4;
  for (const s of sections) { s.t0 = Math.round(s.t0 * 1e4) / 1e4; s.t1 = Math.round(s.t1 * 1e4) / 1e4; }
  return { seconds: Math.round(seconds * 100) / 100, spb, won, bell: run.bell || 'bellwether', motto: sig.shape, bars, sections, notes: tidy(notes), parts: tidy(parts) };
}

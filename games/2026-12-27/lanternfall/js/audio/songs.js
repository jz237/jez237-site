// What the last two hollows, the way up and the morning play for themselves. The score calls a player once a unit, with everything it needs to know in one object that is used again and again.
// Tunes are lists of [step of the scale, units]; `tell` finds the notes that begin within this unit.
import { MOTIF } from './tunes.js';
const R = Math.random, mod = (a, b) => ((a % b) + b) % b, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const line = L => { let u = 0; return L.map(([d, len]) => { const q = { u, d, len }; u += len; return q; }); }, back = (L, span) => L.map(q => ({ u: span - q.u - q.len, d: q.d, len: q.len })).sort((a, b) => a.u - b.u);
const beat = (steps, counts, unit = 1 / 3, at = 0) => { let u = at; return steps.map((d, i) => { const q = { u, d, len: counts[i] * unit }; u += counts[i] * unit; return q; }); };
const tell = (L, n, f) => { for (let i = 0; i < L.length; i++) { const q = L[i]; if (q.u >= n - 1e-6 && q.u < n + 1 - 1e-6) f(q, q.u - n, i); } };
const fold = (m, lo, hi) => { while (m > hi) m -= 12; while (m < lo) m += 12; return m; };
// ---------- IX: a waltz played from both ends at once ----------
// Sixteen bars. Wherever you stand in it, the bar as far from the end holds the same harmony, so the tune is its own accompaniment
export const WALTZ = line([[4, 2], [7, 1], [6, 1], [5, 1], [4, 1], [5, 2], [3, 1], [7, 3], [6, 1], [7, 1], [8, 1], [10, 2], [8, 1], [9, 1], [8, 1], [6, 1], [4, 3], [2, 1], [4, 1], [6, 1], [9, 2], [6, 1], [8, 1], [7, 1], [6, 1], [3, 3], [5, 1], [6, 1], [7, 1], [10, 2], [9, 1], [9, 1], [8, 1], [7, 1], [4, 3]]), ZTLAW = back(WALTZ, 48);
function stair(s, c) {
  const { t, n, U, W, hot, sing, chord, ci, tier } = c, b3 = n % 3, bar = Math.floor(n / 3), quiet = !hot && !sing; if (n === 0) s.turn = (s.turn || 0) + 1;
  // a far piano: one low note, and two that answer it
  if (c.on('bells')) {
    if (b3 === 0 && (!quiet || bar % 2 === 0)) s.note('piano', fold(s.midi(bar % 2 && !quiet ? chord.b + 4 : chord.b), 34, 46), t, U * 2.7, hot ? .16 : .13, 'bells', { pan: -.35 });
    else if (b3 && (hot ? tier < 2 : bar % 2 === 0 || sing > 1)) for (let i = 1; i < 3; i++) s.note('piano', fold(s.midi(chord.t[i]), 53, 65), t + i * .012 + (hot ? 0 : R() * .02), hot ? .2 : U * .75, (b3 === 1 ? .062 : .048) * (hot ? 1.25 : 1), 'bells', { pan: -.35 + i * .12 });
  }
  // forward on steel bars at your right hand, backward on bowed glass at your left. In the long dark only the reflection plays on
  const dark = s.dusk > .5, fwd = !dark && (sing || s.turn % 2 || s.turn > 2), rev = dark || sing || s.turn % 2 === 0 || s.turn > 2, L = hot ? 'bells' : 'lead', k = hot ? .5 : 1; if (!c.on(L)) return;
  if (fwd) tell(WALTZ, n, (q, o) => { const at = t + o * U, m = s.midi(q.d + 7), v = (.17 + (q.len > 1 ? .03 : 0)) * k; s.note('celesta', m, at, q.len * U + .5, v, L, { pan: .45, must: 1 }); s.note('celesta', m + 12, at + .008, q.len * U * .8, v * (sing > 1 ? .42 : .22), L, { pan: .6 }); });
  if (rev) tell(ZTLAW, n, (q, o) => { const at = t + o * U, m = s.midi(q.d + 7); s.note(hot ? 'piano' : 'glass', m, at, hot ? U : q.len * U * .96, (hot ? .20 : .105) * k, L, { at: .16, rel: .6, pan: -.45, swell: 1.25, must: 1 }); if (sing > 1 && !hot && q.len > 1) s.note('piano', m, at, U * 1.6, .05, L, { pan: -.55 }); });
  // in the fight with your own reflection the motif and its image are sounded together, note against note
  if (W === 'warden' && ci % 2 === 0 && n % 6 === 0) s.compose('twin', n, tier > 1 ? 8 : 5, W, ci);
}
// ---------- X: the cradle song, and what it remembers ----------
export const CRADLE = [[2, 1, 2, 4, 2], [3, 2, 3, 5, 3], [1, 0, 1, 4, 1], [4, 3, 4, 6, 4], [0, -1, 0, 2, 0], [6, 5, 6, 8, 8], [5, 4, 5, 7, 3], [4, 3, 2, 1, 0]].map(d => beat(d, [4, 2, 4, 2, 9]));
// One phrase from each hollow, in the voice it had there, set where the cradle song breathes
export const MEMORY = [
  { id: 'geode', inst: 'bell', v: .15, o: 7, L: beat([9, 8, 11], [4, 2, 6], 1 / 3, 4) }, { id: 'nave', inst: 'tower', v: .15, o: 7, L: beat([3, 4, 5], [6, 2, 4], 1 / 3, 4) },
  { id: 'kiln', inst: 'tower', v: .14, o: 0, also: 'tickanvil', L: beat([4, 6, 5], [4, 4, 4], 1 / 3, 4) }, { id: 'rime', inst: 'glass', v: .10, o: 7, L: beat([9, 11, 8], [2, 6, 4], 1 / 3, 4) },
  { id: 'heart', inst: 'tower', v: .16, o: 0, L: beat([7, 8, 9], [5, 2, 5], 1 / 3, 4) }, { id: 'orrery', inst: 'harp', v: .15, o: 7, also: 'tickgear', L: beat([4, 6, 10, 9, 8], [3, 2, 2, 3, 2], 1 / 3, 4) },
  { id: 'garden', inst: 'harp', v: .13, o: 7, L: beat([3, 4, 5, 7, 8, 7, 5, 4], [1, 1, 1, 3, 1, 1, 1, 3], 1 / 3, 4) }, { id: 'shatter', inst: 'bell', v: .12, o: 7, also: 'tickspark', L: beat([0, 4, 1, 5, 2, 7, 6, 4], [1, 2, 1, 2, 1, 2, 1, 2], 1 / 3, 4) }
];
const ROCK = '0.24.20.24.2', ROCK2 = '0.24.21.35.3';
const cradle = (s, c, v, inst = 'harp') => { const P = c.ci % 2 ? ROCK : ROCK2; for (let i = 0; i < 3; i++) { const q = P[(c.n % 4) * 3 + i]; if (q === '.') continue; const d = c.chord.t[+q % 4] + 7 * Math.floor(+q / 4); s.note(inst, fold(s.midi(d), 50, 80), c.t + i * c.U / 3 + R() * .012, 0, v * (i ? .8 : 1) * (.9 + R() * .2), 'bells', { pan: (+q / 5 - .45) * .8 }); } };
const remember = (s, c, k, v) => { const M = MEMORY[k]; tell(M.L, c.n % 8, (q, o, i) => { const at = c.t + o * c.U, m = s.midi(q.d + M.o), pan = k % 2 ? .55 : -.55; if (M.inst === 'glass') s.note('glass', m, at, q.len * c.U * .95, M.v * v, 'lead', { at: .1, rel: 1.2, pan }); else s.note(M.inst, m, at, 0, M.v * v, 'lead', { pan }); if (M.also) s.hit(M.also, at, .16 * v, 'tick', { pan }); }); };
function firstbell(s, c) {
  const { t, n, U, W, hot, sing, ci } = c, at8 = n % 8, war = W === 'warden'; if (n === 0) s.turn = (s.turn || 0) + 1;
  if (c.on('bells')) cradle(s, c, hot ? .075 : .06 + .012 * sing); if (!c.on('lead') || (hot && !war)) return;
  // Before any chime has sung there are only the first notes of its phrases, far apart: the motif, slowed until it is a cradle
  const whole = war || sing > 1 || (sing && ci < 4);
  if (!whole && at8 === 0) { const m = s.midi(MOTIF[ci] + 7); s.note('hand', m, t, 0, .20, 'lead', { pan: .12 }); s.note('glass', m, t, U * 5, .055, 'lead', { at: .9, rel: 2, pan: -.2 }); }
  if (whole) tell(CRADLE[ci], at8, (q, o, i) => { const at = t + o * U, m = s.midi(q.d + 7), d = q.len * U * .97; if (war) { s.note('ah', m, at, d, .22, 'lead', { at: .09, rel: .8, pan: 0, swell: 1.1, must: 1 }); s.note('oo', m - 12, at, d, .14, 'lead', { at: .1, rel: .8, pan: -.3 }); if (!i || i === 4) s.note('hand', m + 12, at, 0, .10, 'lead', { pan: .3 }); } else { s.note('hand', m, at, 0, i ? .14 : .18, 'lead', { pan: .14, must: 1 }); s.note('oo', m, at, d, sing > 2 ? .17 : .12, 'lead', { at: .14, rel: .9, pan: -.12 }); if (sing > 2) s.note('ah', m, at, d, .10, 'lead', { at: .2, rel: 1, pan: .3 }); } });
  const know = war ? 8 : [3, 5, 7, 8][sing]; if (mod(ci - s.turn * 3, 8) < know) remember(s, c, ci, war ? .75 : 1);
}
// ---------- a side door: one tune in four colours ----------
// Sixteen bars in nine, a tune that anybody could whistle by the second time. null: a rest
export const YEAR = line([[4, 2], [5, 1], [4, 2], [2, 1], [4, 3], [7, 3], [4, 2], [2, 1], [0, 3], [1, 2], [2, 1], [3, 2], [1, 1], [6, 3], [5, 2], [3, 1], [1, 6], [3, 2], [4, 1], [5, 2], [3, 1], [7, 3], [9, 2], [7, 1], [5, 3], [3, 3], [4, 2], [2, 1], [0, 2], [2, 1], [4, 3], [2, 9],
  [5, 2], [7, 1], [9, 2], [7, 1], [5, 3], [9, 3], [8, 2], [7, 1], [5, 3], [8, 2], [7, 1], [5, 2], [3, 1], [5, 3], [8, 3], [5, 2], [3, 1], [1, 3], [4, 2], [6, 1], [8, 2], [6, 1], [11, 3], [10, 2], [8, 1], [6, 3], [4, 3], [3, 2], [5, 1], [6, 2], [5, 1], [3, 3], [1, 6], [null, 3]]);
// The nearest note of the chord at least a third below
const under = (T, d) => { for (let k = 2; k < 7; k++) for (const q of T) if (mod(q - d + k, 7) === 0) return d - k; return d - 7; };
// Each: play(note, time, seconds, level) tells the tune, hum() is a second voice a third or more below it, go() keeps the measure: one figure to a bar of nine
const pick = (s, c, inst, P, at, v, len = 0) => { const u = c.n % 9, q = P[u]; if (q === '.' || q === undefined) return; s.note(inst, fold(s.midi(c.chord.t[+q % 4] + 7 * Math.floor(+q / 4)), at, at + 26), c.t + (c.hot ? 0 : R() * .014), len, v * (u % 3 ? .8 : 1) * (.9 + R() * .2), 'bells', { pan: (+q / 6 - .5) * .9 }); };
const COLOUR = [
  // winter: steel bars and a bowed glass, hardly any measure at all, frost ticking
  { play(s, m, t, d, v, L) { s.note('celesta', m + 12, t, 0, v * 1.05, L, { pan: .25, must: 1 }); if (d > .5) s.note('glass', m, t, d, v * .42, L, { at: .14, rel: .9, pan: -.25 }); }, hum(s, m, t, d, v, L) { s.note('glass', m, t, d, v * .38, L, { at: .2, rel: .8, pan: -.5 }); }, go(s, c, v) { pick(s, c, 'hand', c.n % 18 < 9 ? '0.....2..' : '......1..', 60, v * .7); if (c.n % 9 === 0 && !c.hot) s.note('glass', fold(s.midi(c.chord.b), 50, 62), c.t, c.U * 8, .075, 'bells', { at: .9, rel: 1.2, pan: .4 }); if (R() < .22) s.hit('tickice', c.t + c.U * .5, .3, 'tick', { pan: R() * 1.6 - .8 }); } },
  // spring: a harp in thirds and running water
  { play(s, m, t, d, v, L) { s.note('harp', m + 12, t, 0, v * .95, L, { pan: .2, must: 1 }); s.note('oo', m, t, d, v * .55, L, { at: .07, rel: .5, pan: -.12 }); }, hum(s, m, t, d, v, L) { s.note('harp', m + 12, t + .012, 0, v * .5, L, { pan: -.35 }); }, go(s, c, v) { pick(s, c, 'harp', c.n % 18 < 9 ? '012345432' : '021324354', 54, v * .8); if (R() < .3) s.hit('tickdrop', c.t + c.U * (R() < .5 ? 0 : .5), .34, 'tick', { pan: R() * 1.6 - .8 }); } },
  // summer: people singing over a fiddler's fifth, and the off beats of a dance
  { play(s, m, t, d, v, L) { s.note('ah', m, t, d, v * 1.1, L, { at: .05, rel: .35, pan: .08, must: 1 }); s.note('hand', m + 12, t, 0, v * .32, L, { pan: .4 }); }, hum(s, m, t, d, v, L) { s.note('ah', m, t, d, v * .6, L, { at: .06, rel: .4, pan: -.35 }); }, go(s, c, v) { const u = c.n % 9; if (u === 0 && c.on('pad')) for (const k of [0, 7]) s.note('horn', fold(s.midi(0), 39, 50) + k, c.t, c.U * 8.8, c.hot ? .05 : .075, 'pad', { at: .3, rel: .6, pan: k ? .35 : -.35 }); if (u % 3) for (let i = 1; i < 3; i++) s.note('pluck', fold(s.midi(c.chord.t[i]), 56, 68), c.t + i * .008, .25, v * .62 * (u % 3 > 1 ? 1 : .7), 'bells', { pan: i * .3 - .5 }); s.hit('husk', c.t, u % 3 ? .20 : .32, 'tick', { pan: .3 }); if (u % 3 === 2) s.hit('husk', c.t + c.U * .5, .16, 'tick', { pan: -.3 }); } },
  // autumn: an old piano and a low horn, the bell of a far tower on the first of every other bar
  { play(s, m, t, d, v, L) { s.note('piano', m, t, 0, v * 1.1, L, { pan: -.15, must: 1 }); s.note('piano', m + 12, t + .01, 0, v * .3, L, { pan: .1 }); if (d > .5) s.note('horn', m - 12, t, d, v * .34, L, { at: .1, rel: .5, pan: .3 }); }, hum(s, m, t, d, v, L) { s.note('horn', m, t, d, v * .34, L, { at: .08, rel: .5, pan: .45 }); }, go(s, c, v) { const u = c.n % 9; if (u === 0) s.note('piano', fold(s.midi(c.chord.b), 34, 46), c.t, c.U * 5, v * 1.25, 'bells', { pan: -.4 }); else pick(s, c, 'piano', c.n % 18 < 9 ? '..1..2..3' : '..1.2.3..', 53, v * .75, .5); if (c.n % 36 === 0) s.note('tower', fold(s.midi(c.chord.t[0]), 50, 62), c.t, 0, v * .9, 'bells', { pan: .55 }); if (R() < .3) s.hit(R() < .7 ? 'husk' : 'tickwire', c.t + R() * c.U * .5, .26, 'tick', { pan: R() * 1.8 - .9, rate: .8 + R() * .3 }); } }
];
function almanac(s, c) {
  const { t, n, U, W, hot, sing, chord, ci } = c, war = W === 'warden'; if (n === 0) s.turn = (s.turn || 0) + 1;
  // It changes on the bar. Where nobody can say what the season is, each time through the tune is another one
  if (n % 9 === 0 || !s.tint) s.tint = COLOUR[mod(s.season >= 0 ? s.season : s.turn, 4)]; const Q = s.tint;
  if (c.on('bells')) Q.go(s, c, hot ? .085 : .088 + .008 * sing); if (hot && !war || !c.on('lead')) return;
  // With no chime awake only the first half of each phrase is known
  if (!war && !sing && ci % 4 > 1) return; const v = war ? .21 : .19;
  tell(YEAR, n, (q, o) => { if (q.d === null) return; const at = t + o * U, d = q.len * U * .95; Q.play(s, s.midi(q.d + 7), at, d, v * (q.u % 9 ? .88 : 1), 'lead'); if (sing > 1 || war) Q.hum(s, s.midi(under(chord.t, q.d) + 7), at, d, v, 'lead'); });
}
// ---------- the other: a night piece in five ----------
// What the piano plays while it waits: eight phrases, the last one a question
export const NIGHT = line([[4, 5], [2, 2], [3, 3], [6, 5], [4, 2], [2, 3], [3, 2], [5, 3], [7, 5], [8, 2], [6, 3], [4, 5], [4, 2], [7, 3], [9, 5], [9, 2], [7, 3], [5, 5], [8, 2], [10, 3], [8, 2], [5, 3], [6, 5], [null, 5]]);
function nightline(s, c) {
  const { t, n, U, W, hot, sing, chord, ci } = c, u = n % 5, at10 = n % 10; if (n === 0) s.turn = (s.turn || 0) + 1;
  // the rails: a pair of wheels, a pair of wheels, a gap. Each time through the tune a train goes by, one way and then the other, never quite here
  const p = n / 80, near = hot ? 1 : .30 + .70 * Math.sin(p * Math.PI) ** 2, pan = (s.turn % 2 ? 1 : -1) * (p * 1.5 - .75);
  if (c.on('tick') && (u === 0 || u === 2)) for (let i = 0; i < 2; i++) { const at = t + i * U * .5, v = near * (i ? .8 : 1) * (u ? .85 : 1); s.hit('tickgear', at, .40 * v, 'tick', { pan, rate: .62 + .05 * i }); s.hit('husk', at, .34 * v, 'tick', { pan, rate: .7 }); }
  if (hot || W !== 'explore') return;
  // left hand: a low note and a tenth above it, slow as a lamp going past a window
  if (c.on('bells')) { if (at10 === 0) s.note('piano', fold(s.midi(chord.b), 33, 45), t, U * 9, .15, 'bells', { pan: -.35 }); else if (at10 === 2 || at10 === 7 && sing) s.note('piano', fold(s.midi(chord.t[at10 === 2 ? 1 : 2]), 50, 62), t, U * 3, .075, 'bells', { pan: -.2 }); }
  if (!c.on('lead')) return;
  // the tune; before any chime sings, only every other phrase. Later the station bell doubles it, an octave up, and then a low voice hums along
  if (sing || ci % 2 === 0) tell(NIGHT, n, (q, o) => { if (q.d === null) return; const m = s.midi(q.d + 7), at = t + o * U + R() * .016, d = q.len * U * .96; s.note('piano', m, at, 0, q.len > 3 ? .21 : .17, 'lead', { pan: .12, must: 1 }); if (sing > 1 || s.turn % 2 === 0) s.note('hand', m + 12, at + .01, 0, .055 + .015 * sing, 'lead', { pan: .4 }); if (sing > 2) s.note('oo', m - 12, at, d, .14, 'lead', { at: .16, rel: .7, pan: -.2 }); });
  // after the question somebody whistles, two tunnels away: two notes, and lower
  if (n === 75) { const w = (d, at, len, v) => { for (const k of [0, 2]) s.note('oo', s.midi(d + k), at, len, v, 'glass', { at: .12, rel: .9, pan: -pan, swell: .8 }); }; w(8, t, U * 2, .13); w(6, t + U * 2, U * 2.6, .11); }
}
// ---------- the Covered House: a music box with teeth missing ----------
// Sixteen bars, a list for each. MISS: the note a bar leaves out, and the chime that has it
export const BOX = line([[[4, 1], [2, .5], [4, .5], [7, .5], [6, .5]], [[4, 1], [2, 1], [1, .5], [2, .5]], [[5, 1], [2, .5], [5, .5], [7, .5], [5, .5]], [[2, 1], [0, 1], [2, .5], [4, .5]], [[5, 1], [3, .5], [5, .5], [8, .5], [7, .5]], [[5, 1], [3, 1], [2, .5], [3, .5]], [[4, 1], [6, .5], [4, .5], [8, .5], [6, .5]], [[4, 1], [3, .5], [2, .5], [1, 1]],
  [[7, 1], [4, .5], [7, .5], [9, .5], [8, .5]], [[7, 1], [4, 1], [2, .5], [4, .5]], [[7, 1], [5, .5], [7, .5], [10, .5], [9, .5]], [[7, 1], [5, 1], [3, .5], [5, .5]], [[8, 1], [6, .5], [8, .5], [10, .5], [8, .5]], [[6, 1], [4, 1], [6, .5], [8, .5]], [[7, 1], [4, .5], [2, .5], [4, .5], [2, .5]], [[0, 1], [2, 1], [0, 1]]].flat());
export const MISS = ['30', '11', '32', '20', '41', '12', '20', '31', '32', '20', '41', '12', '30', '21', '32', '10'], TEETH = BOX.map(q => { const b = Math.floor(q.u / 3), k = BOX.filter(o => Math.floor(o.u / 3) === b).indexOf(q); return k === +MISS[b][0] ? +MISS[b][1] : -1; });
function covered(s, c) {
  const { t, n, U, W, hot, sing, chord } = c, b3 = n % 3, bar = Math.floor(n / 3), war = W === 'warden'; if (n === 0) s.turn = (s.turn || 0) + 1;
  // It runs down towards the end of the tune, and somebody winds it again. Whole, or in a fight, it keeps its pace
  s.haste = hot || sing > 2 || n < 42 ? 1 : 1 - .05 * (n - 41); if (n === 47 && !hot && sing < 3) for (let i = 0; i < 6; i++) s.hit('tickgear', t + U * (.25 + i * .12), .5, 'tick', { rate: 1.5 + i * .05, pan: .5 });
  if (c.on('bells')) { const v = hot ? .10 : .115; if (!b3) s.note('comb', fold(s.midi(chord.b), 50, 61), t, 0, v * 1.2, 'bells', { pan: -.3 }); else if (hot || sing > 0 || bar % 2) for (let i = 1; i < 3; i++) s.note('comb', fold(s.midi(chord.t[i]), 62, 74), t + i * .01, 0, v * (b3 > 1 ? .42 : .55), 'bells', { pan: -.35 + i * .15 }); }
  if (hot && !war || !c.on('lead')) return;
  tell(BOX, n, (q, o, i) => {
    const at = t + o * U, m = s.midi(q.d + 14), who = TEETH[i], v = (q.u % 3 ? .15 : .18) * (war ? 1.1 : 1);
    // where a tooth is gone only the wheel is heard
    if (who >= 0 && !war && s.voices[who] < 1) { s.hit('tickgear', at, .34, 'tick', { rate: 1.7, pan: .2 }); return; }
    s.note('comb', m, at, 0, v, 'lead', { pan: .15, must: 1 }); s.note('comb', m - 12, at + .006, 0, v * .45, 'lead', { pan: .3 });
    // a note that was given back rings longer than the rest
    if (who >= 0) { s.note('hand', m - 12, at, 0, .10, 'lead', { pan: [-.5, .5, 0][who] }); s.note('glass', m - 12, at, U * 1.6, .05, 'lead', { at: .12, rel: 1, pan: [-.5, .5, 0][who] }); }
    if (war) s.note('oo', m - 12, at, q.len * U * .95, .15, 'lead', { at: .05, rel: .5, pan: -.2 });
  });
}
// ---------- the Table: a tune over itself ----------
const WALK = [[4, 2], [5, 1], [4, 1], [2, 2], [1, 2], [2, 1], [4, 3], [7, 1], [5, 1], [4, 1], [1, 3], [0, 1], [1, 1], [2, 1], [0, 3]];
export const SMALL = line(WALK), GREAT = line(WALK.map(([d, len]) => [d, len * 7]));
function table(s, c) {
  const { t, n, U, W, hot, sing, chord } = c, b3 = n % 3, bar = Math.floor(n / 3), war = W === 'warden'; if (n === 0) s.turn = (s.turn || 0) + 1;
  // strips of paper, plucked: one low, two high
  if (c.on('bells')) { const v = hot ? .15 : .17; if (!b3) s.note('paper', fold(s.midi(chord.b), 40, 51), t, 0, v * 1.25, 'bells', { pan: -.25 }); else if (hot || sing > 0 || bar % 2 === 0) for (let i = 1; i < 3; i++) s.note('paper', fold(s.midi(chord.t[i]), 57, 69), t + i * .014 + (hot ? 0 : R() * .012), 0, v * (b3 > 1 ? .5 : .66), 'bells', { pan: i * .4 - .3 }); }
  if (hot && !war || !c.on('lead')) return;
  // the great one: every note seven times as long, an octave and more below, struck once and held
  tell(GREAT, n, (q, o) => { const at = t + o * U, m = s.midi(q.d) - 12, d = q.len * U * .97; s.note('tower', m, at, 0, war ? .16 : .13, 'lead', { pan: -.3, must: 1 }); s.note('paper', m - 12, at, 0, .2, 'lead', { pan: -.3 }); if (war) { s.note('horn', m - 12, at, d, .15, 'lead', { at: .2, rel: .8, pan: -.2, swell: 1.2, must: 1 }); s.note('ah', m, at, d, .15, 'lead', { at: .3, rel: .9, pan: .1 }); } else { s.note('glass', m + 12, at, d, .055 + .01 * sing, 'lead', { at: 1.2, rel: 2, pan: -.35, must: 1 }); s.note('oo', m, at, d, .10 + .02 * sing, 'lead', { at: .8, rel: 1.6, pan: -.15, must: 1 }); } });
  // the small one: seven times over while the great one goes through it once. Before any chime sings, every other time
  if (!war && !sing && Math.floor(n / 24) % 2) return;
  tell(SMALL, n % 24, (q, o) => { const at = t + o * U, m = s.midi(q.d + 7), v = q.u % 3 ? .15 : .18; s.note('comb', m, at, 0, v, 'lead', { pan: .25, must: 1 }); s.note('comb', m + 12, at + .008, 0, v * (sing > 1 ? .5 : .28), 'lead', { pan: .4 }); if (sing > 1 || war) s.note('paper', s.midi(under(chord.t, q.d) + 7), at + .012, 0, .13, 'lead', { pan: .5 }); if (sing > 2 && q.len > 1) s.note('hand', m, at, 0, .07, 'lead', { pan: 0 }); });
}
// ---------- outside: one cello over the wind ----------
// Sixteen bars, four phrases. The first climbs the open strings, C G D A; the second climbs them from the next one up; the last comes down again
export const CELLO = line([[-8, 2], [-4, 2], [0, 2], [4, 6], [5, 1], [4, 1], [2, 2], [-4, 2], [0, 2], [4, 2], [8, 5], [7, 1], [6, 1], [5, 1], [4, 2], [0, 2], [4, 2], [6, 3], [5, 1], [4, 2], [3, 2], [2, 4], [4, 2], [0, 2], [-4, 2], [-8, 6], [null, 4]]);
function string(s, c) {
  const { t, n, U, W, hot, sing, chord, ci } = c, at8 = n % 8; if (n === 0) s.turn = (s.turn || 0) + 1; if (!c.on('lead')) return;
  // Before any chime sings only the first phrase and the last are played, and between them there is wind. In a fight the tune goes on, an octave down where it can
  const v = hot ? .20 : .24, all = sing > 0 || hot;
  tell(CELLO, n, (q, o) => { if (q.d === null || !all && q.u >= 16 && q.u < 48) return; const m = s.midi(q.d), d = q.len * U * .97, at = t + o * U + (hot ? 0 : R() * .02); s.note('cello', m, at, d, v * (q.len > 3 ? 1 : .88), 'lead', { at: hot ? .07 : q.len > 1 ? .22 : .1, rel: q.len > 3 ? 1.6 : .6, swell: q.len > 3 ? 1.2 : 1.06, pan: -.06, must: 1 });
    // the third voice: another string, a third or more below, moving when the tune moves
    if (sing > 1 && q.len > 1) s.note('cello', s.midi(under(chord.t, q.d + 7)), at + .03, d, v * .5, 'lead', { at: .3, rel: .9, pan: .4 });
    // the fourth: what a bow finds when it hardly touches the string, two octaves up
    if (sing > 2 && q.len > 1) s.note('glass', m + 24, at, d, .075, 'lead', { at: .5, rel: 1.6, pan: .15 }); });
  // the second voice: a low string that only changes with the harmony, and plucked ones over it
  if (sing > 0 && at8 === 0 && c.on('lead')) { const b = fold(s.midi(chord.b), 36, 47); s.note('cello', b, t, U * 7.8, .15, 'lead', { at: 1.2, rel: 1.4, pan: -.45, swell: 1.15 }); if (sing > 1) s.note('cello', b + 7, t + .05, U * 7.6, .08, 'lead', { at: 1.6, rel: 1.4, pan: .5 }); }
  if (sing > 1 && !hot && c.on('bells')) { const q = (ci % 2 ? '0.2.1.3.' : '0.1.2...')[at8]; if (q !== '.') s.note('harp', fold(s.midi(chord.t[+q]), 50, 66), t + R() * .015, 0, .11 * (at8 ? .8 : 1), 'bells', { pan: .3 - .15 * +q }); }
}
// Hers. Four notes, a chord each, and four back; and what they turn into when the sun is gone
export const SLOW = line([[-8, 6], [-4, 6], [0, 6], [4, 6], [6, 6], [5, 6], [3, 6], [0, 6]]), DANCE = line([[6, 2], [10, 1], [14, 3], [12, 2], [10, 1], [12, 3], [7, 2], [11, 1], [14, 2], [16, 1], [15, 2], [13, 1], [11, 3], [6, 2], [10, 1], [14, 2], [13, 1], [12, 3], [14, 2], [12, 1], [15, 2], [14, 1], [12, 2], [10, 1], [11, 6]]);
function nocturne(s, c) {
  const { t, n, U, chord } = c, b3 = n % 3, bar = Math.floor(n / 3), p = s.phase, night = p > 2; if (n === 0) s.turn = (s.turn || 0) + 1; if (!c.on('lead')) return;
  if (night) {
    if (b3 === 0) { s.note('cello', fold(s.midi(chord.b), 36, 47), t, U * .9, .17, 'bells', { at: .03, rel: .3, pan: -.35 }); s.note('harp', fold(s.midi(chord.b), 38, 50), t, 0, .17, 'bells', { pan: -.35 }); } else for (let i = 1; i < 3; i++) s.note('harp', fold(s.midi(chord.t[i]), 54, 67), t + i * .012, 0, b3 > 1 ? .06 : .085, 'bells', { pan: i * .4 - .2 });
    tell(DANCE, n, (q, o) => { const m = s.midi(q.d), at = t + o * U, d = q.len * U * .94; s.note('cello', m, at, d, .23, 'lead', { at: .06, rel: .4, swell: 1.12, must: 1 }); s.note('hand', m + 12, at, 0, .10, 'lead', { pan: .35 }); if (q.len > 1) s.note('cello', s.midi(under(chord.t, q.d)), at + .02, d, .11, 'lead', { at: .09, rel: .4, pan: -.4 }); }); return;
  }
  // plucked: every note is answered twice, softer, on the next two bars' weak beats. Bowed: long, with the octave under it
  tell(SLOW, n, (q, o) => { const m = s.midi(q.d), at = t + o * U; s.note('harp', m, at, 0, .30, 'lead', { pan: -.1, must: 1 }); s.note('harp', m + 12, at + .02, 0, .11, 'lead', { pan: .15 }); if (p > 1) { s.note('cello', m, at, U * 5.7, .25, 'lead', { at: .35, rel: .8, swell: 1.25, must: 1 }); s.note('cello', m + 12, at + U * 1.5, U * 4, .09, 'lead', { at: .8, rel: .8, pan: .35 }); } });
  const u = n % 6; if (u === 2 || u === 4 || p > 1 && b3) s.note('harp', fold(s.midi(chord.t[(u + bar) % 4]), 55, 70), t, 0, u === 4 ? .07 : .10, 'bells', { pan: u === 2 ? .45 : -.45 });
}
// ---------- the way up ----------
// Steps counted from the bass of the moment, which rises for ever; `seat` nudges each phrase until its long notes sit in the harmony. drop: the chord at which this voice slips down an octave, so that nobody hears the stair begin again
const UP = {
  firstbell: { drop: 5, L: [], go(s, c, v) { cradle(s, c, .085 * v); } },
  stair: { drop: 4, L: beat([4, 7, 6, 5, 4, 5], [4, 4, 4, 4, 4, 4]), go(s, c, v, q, at, m) { s.note('celesta', m + 12, at, 0, .17 * v, 'lead', { pan: .5 }); }, M: beat([0, -3, -2, -1, 0, -1], [4, 4, 4, 4, 4, 4]), mir(s, c, v, q, at, m) { s.note('glass', m + 12, at, q.len * c.U, .065 * v, 'lead', { at: .1, rel: .5, pan: -.5 }); } },
  shatter: { drop: 3, L: line([[0, 1.5], [4, 1.5], [1, 1], [5, 1.5], [2, 1], [7, 1.5]]), go(s, c, v, q, at, m) { s.note('bell', m + 12, at, 0, .10 * v, 'bells', { pan: -.7 }); s.hit('tickspark', at, .30 * v, 'tick', { pan: -.7 }); s.hit('tickspark', at + c.U * .25, .18 * v, 'tick', { pan: .7 }); if (q.len > 1.2) s.note('tremor', fold(m, 48, 60), at, q.len * c.U, .07 * v, 'pad', { at: .2, rel: .5, pan: -.5 }); } },
  garden: { drop: 6, L: [0, 1, 2, 4, 5, 4, 2, 1, 2, 4, 5, 7, 9, 7, 5, 4].map((d, i) => ({ u: i / 2, d, len: .5 })), go(s, c, v, q, at, m) { s.note('harp', m + 12, at, 0, .11 * v * (.85 + R() * .3), 'bells', { pan: .3 + .4 * Math.sin(q.u) }); if (R() < .2) s.note('bell', m + 24, at + c.U * .25, 0, .03 * v, 'bells', { pan: R() * 1.8 - .9 }); } },
  orrery: { drop: 2, L: line([[0, 1.5], [2, 1], [6, 1.5], [5, 1.5], [4, 1], [2, 1.5]]), go(s, c, v, q, at, m) { s.note('piano', m, at, 0, .15 * v, 'bells', { pan: -.25 }); }, each(s, c, v) { s.hit('tickgear', c.t, .5 * v, 'tick', { rate: c.n % 2 ? .84 : 1, pan: c.n % 2 ? .35 : -.35 }); } },
  heart: { drop: 7, L: line([[0, 1.5], [0, .5], [0, 2], [0, 1.5], [0, .5], [0, 2]]), go(s, c, v, q, at, m) { s.note('horn', fold(m, 34, 46), at, q.len * c.U * .7, (q.len > 1 ? .17 : .11) * v, 'horn', { at: .03, rel: .3 }); s.hit('low', at, (q.len > 1 ? .5 : .3) * v, 'drums'); } },
  rime: { drop: 4, L: line([[8, 2], [9, 4], [7, 2]]), go(s, c, v, q, at, m) { s.note('glass', m + 12, at, q.len * c.U, .13 * v, 'glass', { at: .3, rel: 1.1, pan: .25, swell: 1.2 }); s.hit('tickice', at, .3 * v, 'tick', { pan: .6 }); } },
  kiln: { drop: 1, L: line([[7, 1.5], [9, 1.5], [8, 1], [7, 1.5], [9, 1.5], [8, 1]]), go(s, c, v, q, at, m) { s.hit('tickanvil', at, .42 * v, 'tick', { pan: .4 }); s.hit('mid', at, .30 * v, 'drums', { pan: -.3 }); s.note('horn', fold(m, 50, 64), at, q.len * c.U * .8, .10 * v, 'horn', { at: .03, rel: .25, pan: .35 }); } },
  nave: { drop: 5, L: line([[7, 4], [8, 1.5], [9, 2.5]]), go(s, c, v, q, at, m) { s.note('tower', m, at, 0, .13 * v, 'bells', { pan: -.45 }); s.note('oo', m, at, q.len * c.U, .15 * v, 'chimes', { at: .2, rel: .8, pan: -.4 }); } },
  geode: { drop: 6, L: line([[9, 3], [8, 1], [11, 4]]), go(s, c, v, q, at, m) { s.note('bell', m + 12, at, 0, .15 * v, 'bells', { pan: .2 }); s.note('ah', m, at, q.len * c.U, .17 * v, 'chimes', { at: .12, rel: .8, pan: .2, swell: 1.15 }); } }
}, ORDER = ['stair', 'shatter', 'garden', 'orrery', 'heart', 'rime', 'kiln', 'nave', 'geode', 'firstbell'], HUM = line([[0, 5], [1, 1], [0, 2]]), WEDGE = MOTIF.map((d, i) => ({ u: [0, 3, 4, 7, 8, 10, 12, 14][i], d, len: [3, 1, 3, 1, 2, 2, 2, 2][i] }));
function seat(s, id, L, ci, base) { const key = id + ci; let o = s.fits[key]; if (o !== undefined) return o; let best = 1e9; for (const k of [0, -1, 1, -2, 2, -3, 3]) { let e = Math.abs(k) * .16; for (const q of L) { const T = s.chords[(ci + (q.u >= 8 ? 1 : 0)) % s.chords.length].t; if (!T.some(x => mod(x - q.d - base - k, 7) === 0)) e += q.len * (q.u ? 1 : 1.4) + (T.some(x => mod(s.midi(q.d + base + k) - s.midi(x), 12) === 1) ? q.len * .8 : 0); } if (e < best - 1e-9) { best = e; o = k; } } return s.fits[key] = o; }
// A new voice, asked for by the event; it comes in on the next lean of the bar and stands a little forward until the one after it
export function join(s, id) { const V = s.up ||= []; let k = String(id || ''); if (k) s.told = true; if (k === 'firstbell') return; /* the voice that is there from the start */ if (!UP[k] || V.some(v => v.k === k)) k = ORDER.find(q => !V.some(v => v.k === q)); if (!k) { s.bloom = 1; return; } V.push({ k, on: false, age: 0 }); s.since = 0; }
function climb(s, c) {
  const { t, n, U, chord, ci } = c, V = s.up ||= [], at8 = n % 8, p = ci / 8; s.since = (s.since || 0) + 1; if (n % 2 === 0) for (const v of V) if (!v.on) { v.on = true; s.note('swell', 0, Math.max(t - 3, s.ctx.currentTime), 0, .12, 'tick'); s.hit('sub', t, .16 + .02 * V.length, 'drums'); }
  if (!s.told && s.since > 30 && V.length && V.length < 9) join(s); let N = 0; for (const v of V) if (v.on) N++; s.haste = 1 + .014 * N; const grow = .98 + .015 * N;
  // the harmony rises; its low octave swells as the high one thins, so the climb never reaches its top
  const both = (d, f) => { f(d, Math.cos(p * Math.PI / 2)); if (p > .1) f(d - 7, Math.sin(p * Math.PI / 2)); };
  if (at8 === 0) {
    s.sub.frequency.setTargetAtTime(440 * Math.pow(2, (fold(s.midi(chord.b), 26, 38) - 69) / 12), t, .15); const D = 8 * U - .2, k = Math.min(4, 1 + Math.ceil(N / 3)), v = .12 + .013 * N;
    if (N) for (let i = 0; i < k; i++) both(chord.t[i], (d, g) => { if (g > .3) s.note(N > 5 && i % 2 ? 'ah' : 'oo', s.midi(d) - (d >= 9 ? 12 : 0), t + i * .03, D, v * g / Math.sqrt(k) * 1.5, 'pad', { at: .9, rel: 1.3, pan: (i % 2 ? 1 : -1) * (.25 + i * .15) }); });
    if (N > 1) both(chord.b, (d, g) => { if (g > .3) s.note('horn', s.midi(d) - 12, t, D, .10 * g, 'pad', { at: .7, rel: 1, swell: 1.1 }); });
  }
  // the one voice it begins with, and never loses
  const o0 = seat(s, 'hum', HUM, ci, chord.b + 2); tell(HUM, at8, (q, o) => { const m = s.midi(q.d + chord.b + 2 + o0 + (ci > 5 ? 0 : 7)); s.note('ah', m, t + o * U, q.len * U * .98, .17 * grow, 'lead', { at: .25, rel: .8, swell: 1.15, pan: -.08, must: 1 }); s.note('oo', m, t + o * U, q.len * U * .98, .13 * grow, 'lead', { at: .3, rel: .9, pan: .12, must: 1 }); });
  // The newest is always heard; once there are many the others take turns, chord by chord, so that they weave and do not pile up
  for (let i = 0; i < V.length; i++) { const v = V[i], last = i === V.length - 1; if (!v.on) continue; const w = UP[v.k], g = (last ? 1.15 : .72 + .035 * N) * cl(.75 + v.age * .06); v.age++; const low = ci >= w.drop ? -7 : 0; if (!last && N > 4 && (ci + i) % (N > 7 ? 3 : 2) === 0) continue; w.each?.(s, c, g); if (!w.L.length) { w.go(s, c, g); continue; } const b = chord.b + low, o1 = seat(s, v.k, w.L, ci, chord.b); tell(w.L, at8, (q, o) => w.go(s, c, g, q, t + o * U, s.midi(q.d + b + o1))); if (w.M) { const o2 = seat(s, v.k + 'm', w.M, ci, chord.b); tell(w.M, at8, (q, o) => w.mir(s, c, g, q, t + o * U, s.midi(q.d + b + o2))); } }
  // half way, the motif over all of it; and drums that open out
  if (N > 4) { const c2 = ci - ci % 2, o2 = seat(s, 'wedge', WEDGE, c2, s.chords[c2].b); tell(WEDGE, n % 16, (q, o) => { const m = s.midi(q.d + s.chords[c2].b + o2 + (c2 > 3 ? 0 : 7)); s.note('ah', m, t + o * U, q.len * U * .97, .27 * grow, 'lead', { at: .06, rel: .6, must: 1 }); s.note('hand', m + (N > 7 ? 12 : 0), t + o * U, 0, .15 * grow, 'lead', { pan: .25, must: 1 }); }); }
  if (N > 3) for (let i = 0; i < 4; i++) { const st = (n % 4) * 4 + i, at = t + i * U / 4, a = (N > 7 ? 'X..x..X.X..x..x.' : N > 5 ? 'X.....x.X.......' : 'X.......x.......')[st]; if (a !== '.') s.hit('low', at, (a === 'X' ? .62 : .36) * grow); if (N > 6 && (N > 8 ? '..o...o...o.o.oo' : '......o.......o.')[st] === 'o') s.hit('mid', at, .27 * grow, 'drums', { pan: (R() - .5) * 1.1, rate: .92 + R() * .2 }); if (N > 5 && i % 2) s.hit('husk', at, .24, 'tick', { pan: R() * 1.6 - .8 }); }
}
// ---------- the morning ----------
function finale(s, c) {
  const { t, n, U, chord } = c, at8 = n % 8; if (s.rest === undefined) s.rest = -1; if (s.rest >= 0) { after(s, c); return; } const ci = c.ci, k = ci - 2, late = k >= 4;
  if (at8 === 0) {
    s.sub.frequency.setTargetAtTime(440 * Math.pow(2, (fold(s.midi(chord.b), 26, 38) - 69) / 12), t, .2); const D = 8 * U - .15, m = ci ? 4 : 2;
    for (let i = 0; i < m; i++) { const q = s.midi(chord.t[i]) - (chord.t[i] >= 7 ? 12 : 0); s.note('oo', q, t + i * .05, D, .13 + (late ? .03 : 0), 'pad', { at: ci ? 1.2 : 3, rel: 1.8, pan: (i % 2 ? 1 : -1) * (.25 + i * .15) }); if (late || ci === 11) s.note('ah', q, t + .04, D, .07, 'pad', { at: 1.6, rel: 1.8, pan: (i % 2 ? -1 : 1) * .45 }); }
    if (late) s.note('horn', fold(s.midi(chord.b), 34, 46), t, D, .10, 'pad', { at: 1, rel: 1.4 }); s.note('glass', s.midi(chord.t[ci % 3] + 14), t + U, 6 * U, .05, 'glass', { at: 2, rel: 2.4, pan: R() * 1.2 - .6 });
  }
  if (ci && ci < 11) cradle(s, c, ci === 1 ? .055 : late ? .085 : .07);
  // the song itself, whole at last: hummed, then sung, with bells on it; and all that it remembers
  if (k >= 0 && k < 8) { tell(CRADLE[k], at8, (q, o, i) => { const at = t + o * U, m = s.midi(q.d + 7), d = q.len * U * .98; s.note('oo', m, at, d, .23, 'lead', { at: .16, rel: 1, pan: -.1, swell: 1.08 }); if (late) { s.note('ah', m, at, d, .24, 'lead', { at: .18, rel: 1, pan: .12, swell: 1.12 }); s.note('ah', m - 12, at, d, .11, 'lead', { at: .2, rel: 1, pan: -.4 }); } if (late || !i) s.note('hand', m + (late && !i ? 12 : 0), at, 0, i ? .10 : .15, 'lead', { pan: .25 }); }); remember(s, c, k, late ? .9 : .75); }
  // and once more its last bar, by bells alone
  if (ci === 10) { s.haste = 1 - .035 * at8; tell(CRADLE[7], at8, (q, o, i) => s.note(i < 4 ? 'hand' : 'celesta', s.midi(i < 4 ? q.d + 14 : 9), t + o * U, 0, .13 - .01 * i, 'lead', { pan: .1 })); }
  if (ci === 11) { s.haste = .72; if (at8 === 0) { for (let i = 0; i < 6; i++) s.note('harp', s.midi([0, 4, 7, 9, 11, 14][i]), t + i * .13, 0, .15 - .012 * i, 'bells', { pan: i * .22 - .55 }); s.note('hand', s.midi(7), t + .1, 0, .17, 'lead'); s.note('oo', s.midi(7), t + .1, U * 6, .15, 'lead', { at: .8, rel: 3 }); } if (at8 === 7) { s.rest = 0; for (const [q, tc] of [['pad', 5], ['shimmer', 9], ['drone', 7]]) { const L = s.L[q]; L.g.gain.setTargetAtTime(q === 'pad' ? 0 : L.want * .45, t + U, tc); } } }
}
// Afterwards one small bell now and then, each fainter, then only the valley
function after(s, c) { s.pos = 88 + c.n % 8; const r = s.rest++; if (r % 8 === 0 && r < 40) s.note('hand', s.midi([14, 11, 9, 11, 7][r / 8]), c.t, 0, .10 * Math.pow(.72, r / 8), 'lead', { pan: [.3, -.3, .1, -.1, 0][r / 8] }); if (r === 44) for (const q of ['shimmer', 'drone']) s.L[q].g.gain.setTargetAtTime(0, c.t, 8); }
export const PLAY = { stair, firstbell, almanac, nightline, covered, table, string, nocturne, climb, finale };
// ---------- what sounds when the music is silent ----------
// [seconds after the cue, instrument, midi note, seconds held, level, pan]. The great bell falls A, F sharp, D beneath her song; the song is the motif, opened out until it reaches the top
const A = 'ah', O = 'oo', H = 'hand', P = 'harp', G = 'glass';
export const SONG = [
  [[0, O, 50, 1.9, .16, -.3], [0, O, 57, 1.9, .14, .3], [.1, P, 50, 0, .16, -.4], [.24, P, 57, 0, .13, -.2], [.38, P, 62, 0, .13, 0], [.52, P, 66, 0, .12, .2], [.3, A, 66, .78, .26, 0], [1.08, A, 67, .66, .24, 0], [.3, G, 78, .78, .06, .2]],
  [[.02, O, 45, 2.6, .15, -.3], [.02, O, 57, 2.6, .13, .3], [.02, O, 62, 2.6, .12, -.1], [.05, A, 64, .95, .25, 0], [1.05, A, 69, 1.5, .28, 0], [1.05, G, 81, 1.5, .06, .2], [.5, P, 57, 0, .12, -.3], [.75, P, 62, 0, .12, -.1], [1, P, 66, 0, .12, .1], [1.25, P, 69, 0, .12, .3], [1.6, H, 81, 0, .07, .4], [2, H, 78, 0, .06, -.4]],
  [[.02, O, 47, 2.6, .16, -.3], [.02, O, 54, 2.6, .14, .3], [.02, A, 62, 2.5, .09, -.4], [.05, A, 62, .6, .25, 0], [.7, A, 73, 1.2, .30, 0], [1.95, A, 71, .62, .27, 0], [.7, G, 85, 1.2, .06, .2], [.35, P, 59, 0, .12, -.3], [.6, P, 62, 0, .12, -.1], [.85, P, 66, 0, .12, .1], [1.1, P, 71, 0, .12, .3], [1.5, H, 86, 0, .06, .4], [2, H, 83, 0, .06, -.4]],
  [[.02, O, 43, 1.95, .17, -.3], [.02, O, 59, 1.95, .14, .3], [.02, O, 62, 1.95, .13, 0], [.05, A, 71, 1.1, .29, 0], [1.2, A, 69, .72, .27, 0], [1.2, G, 81, .72, .06, .2], [2, O, 50, 2.8, .16, -.35], [2, O, 57, 2.8, .15, .35], [2, A, 62, 2.8, .13, -.15], [2, A, 66, 2.8, .12, .15], [2, A, 74, .9, .27, 0], [2.95, A, 78, 2.1, .26, 0], [2.95, G, 90, 2.1, .06, .2], [2, P, 50, 0, .15, -.4], [2.14, P, 57, 0, .13, -.25], [2.28, P, 62, 0, .13, -.1], [2.42, P, 66, 0, .13, .05], [2.56, P, 69, 0, .13, .2], [2.7, P, 74, 0, .13, .35], [3.3, H, 86, 0, .08, .4], [3.9, H, 81, 0, .07, -.4], [4.5, H, 78, 0, .06, .3], [5.2, H, 74, 0, .06, 0]]
];
// The Other Lantern bows to its own tune, the wrong way up; and gives you the lamp, and the tune, the right way up
export const BOW = [[0, 'piano', 73, 0, .16, -.3], [.42, 'piano', 71, 0, .13, -.3], [.62, 'piano', 74, 0, .14, -.3], [1.05, 'piano', 69, 0, .15, -.3], [0, G, 57, 1.7, .07, -.4]];
export const GIVE = [[0, 'celesta', 67, 0, .17, .2], [.34, 'celesta', 69, 0, .15, .2], [.51, 'celesta', 66, 0, .16, .2], [.85, 'celesta', 71, 0, .17, .2], [1.02, 'celesta', 64, 0, .16, .2], [1.3, 'celesta', 74, 0, .18, .2], [1.7, 'celesta', 73, 0, .16, .2], [2.1, 'celesta', 71, 0, .17, .2], [0, O, 52, 2.9, .13, -.3], [0, O, 59, 2.9, .12, .3], [1.3, A, 62, 2.2, .10, -.2], [1.3, A, 66, 2.2, .09, .2], [2.1, H, 83, 0, .08, 0]];

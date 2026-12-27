// BELLWETHER autopilot: looks for a good bar by trying them. Used by Suggest, by the demo, and by the balance tests.
import { rollBar, cloneState, commitPlan, step, normalizePlan, predictShip, slotCost } from './sim.js';
import { makeRng, OVERTONE_BY_ID } from './content.js';
import { reachable, encounter, foundryOptions, currentNode } from './run.js';

const PATTERNS = ['T.T.', 'T..T', '.T.T', 'TC..', 'CT.T', 'CT..', 'T...', '.T..', '..T.', '...T', 'TT..', 'L...', '.L..', 'T.L.', 'L.T.', 'L.L.', 'CCT.', 'C.T.', '....', '..TT', 'C..T', 'TL..', 'LT..', '.TT.', 'CT.L', 'TTT.', 'T.TT', 'CTT.', '.CT.', 'C...', '.T.L', 'TLT.'];
// what each bell likes to play, tried as often again as everything else
const FAVOURITES = {
  carillon: ['CCC.', 'CC..', 'C.C.', 'CCT.', 'CTC.', 'C.CC', '.CCC', 'CCTC', 'CC.T', 'CLC.', 'CT.C', 'C..C'],
  tocsin: ['L.L.', 'L..L', '.L.L', 'TL..', 'LT..', 'L.T.', 'T.L.', 'LL..', '.LL.', 'L.C.', 'CL.L', '..LL'],
};
const K = { T: 'toll', L: 'lance', C: 'chime' };

function affordable(s, slots) { // turn slots that cannot be paid for into rests, honouring the running breath
  let b = s.ship.breath; const p = { slots };
  for (let i = 0; i < 4; i++) { if (!slots[i]) { b = Math.min(s.ship.breathMax, b + 1); continue; } const c = slotCost(s, p, i); if (c > b) { slots[i] = null; b = Math.min(s.ship.breathMax, b + 1); } else b -= c; }
}

const THREAT = { mote: 1.1, hush: 1.6, needle: 1.5, shroud: 1.2, glutton: 1.0, mirrorling: 1.0, eaves: 1.2, snuffer: 1.3, caesura: 2.2, unsung: 2.2 };

/** How good is the world after a bar, relative to before. */
export function evaluate(a, b) {
  const B = b.ship, sa = a.stats, sb = b.stats, taken = sb.taken - sa.taken, mended = sb.mended - sa.mended;
  if (b.phase === 'won') return 1000 + B.hull * 14 - b.barTick * 0.05;
  if (b.phase === 'lost') return -1000;
  let v = 0;
  const low = B.hull <= 3 ? 1.9 : B.hull <= 5 ? 1.35 : 1;
  v -= taken * 17 * low; v += mended * 12;
  let left = 0, all = 0;
  for (const m of b.mutes) if (m.hp > 0) { left += m.hp * THREAT[m.type]; all++; }
  let was = 0; for (const m of a.mutes) if (m.hp > 0) was += m.hp * THREAT[m.type];
  v += (was - left) * 5.5; v += (sb.kills - sa.kills) * 9;
  // the star: progress is worth more as it nears the end
  const n = b.star.need, f = b.star.kindle / n, g = a.star.kindle / a.star.need, all0 = b.star.sealed ? 40 : 62;
  v += (f - g) * all0 + (f * f - g * g) * all0 * 0.6; v += (b.star.novas - a.star.novas) * 60;
  v += Math.min(B.breath, 5) * 3.2;
  // stones are worth keeping, and so is sound still in the air
  let stones = 0; for (const q of b.gongs) stones += q.kind === 'stone' ? 2 : 1.2; v += Math.min(10, stones);
  for (const w of b.waves) if (w.team === 'bell') v += 1.1; else { const d = Math.hypot(w.x - B.x, w.z - B.z), r = w.speed * (b.tick - w.tick0) / 60; if (d > r && d < w.maxR) v -= 11; }
  for (const m of b.mutes) { if (m.hp <= 0) continue; const d = Math.hypot(m.x - B.x, m.z - B.z); if (d < 26) v -= (26 - d) * (m.boss ? 0.8 : 0.35); }
  const c = Math.hypot(B.x, B.z), out = B.vx * B.x + B.vz * B.z;
  if (c > 72) v -= (c - 72) * 0.5; if (c < 24) v -= (24 - c) * 0.9 + (out < 0 ? 6 : 0);
  for (const p of b.planets) { const dx = p.x - B.x, dz = p.z - B.z, d = Math.hypot(dx, dz) - p.r; if (d < 14 && dx * B.vx + dz * B.vz > 0) v -= (14 - d) * 0.8; }
  return v;
}

/**
 * Incremental planner. opts: {samples=160, skill=1 (0..1), rng, look=true}
 * .work(ms) runs for about that long and returns true when finished; .best is always a legal plan; .value its score.
 */
export function createPlanner(state, opts = {}) {
  const skill = opts.skill == null ? 1 : opts.skill, samples = opts.samples || 160, look = opts.look == null ? skill >= 0.8 : opts.look;
  const r = opts.rng && opts.rng.int ? opts.rng : makeRng(opts.seed == null ? (state.rng ^ (state.tick * 7919)) | 0 : opts.seed);
  const s = state, h = s.ship, likes = FAVOURITES[s.loadout.bell], P = { best: normalizePlan(null), value: -1e9, tried: 0, done: false, work, top: [] };
  const live = s.mutes.filter((m) => m.hp > 0);
  const at = {};                                 // where each Mute will be on each beat if you do nothing
  for (const m of live) at[m.id] = [];
  const idle = cloneState(s); idle.quiet = true; commitPlan(idle, null);
  while (idle.phase === 'play') {
    if (idle.barTick % 60 === 0) for (const m of idle.mutes) if (at[m.id]) at[m.id].push([m.x, m.z]);
    step(idle);
  }
  idle.quiet = false;
  for (const m of live) while (at[m.id].length < 4) at[m.id].push(at[m.id].at(-1));   // the bar ended early
  consider(normalizePlan(null), idle);

  const shaky = s.loadout.bell === 'tocsin' ? 0.04 : 0.12;      // whoever sails for the lance has practised it

  function randomMove() {
    const k = r(), d = Math.hypot(h.x, h.z) || 1; let a;
    if (k < 0.12) return { x: 0, z: 0 };
    if (k < 0.3) a = Math.atan2(-h.z, -h.x) + (r() - 0.5) * 0.9;            // inward
    else if (k < 0.55) a = Math.atan2(h.x / d, -h.z / d) + (r() < 0.5 ? Math.PI : 0) + (r() - 0.5) * 0.8;   // around
    else if (k < 0.7 && s.gongs.length) { const g = r.pick(s.gongs); a = Math.atan2(g.z - h.z, g.x - h.x); }
    else if (k < 0.8 && live.length) { const m = r.pick(live); a = Math.atan2(h.z - m.z, h.x - m.x); }       // away
    else a = r() * 6.2832;
    const l = r() < 0.6 ? 1 : 0.55; return { x: Math.cos(a) * l, z: Math.sin(a) * l };
  }
  function lanceAt(path, b) {
    const p = path[b * 10]; if (!live.length) return r() * 6.28;
    const good = live.filter((m) => m.type !== 'mirrorling'), m = good.length ? r.pick(good) : r.pick(live); let t = at[m.id][b];
    if (m.parts) { const ps = m.parts.filter((q) => q.hp > 0 && q.beats.includes(b)), q = ps.length ? r.pick(ps) : m.parts[0]; t = [q.x, q.z]; }
    return Math.atan2(t[1] - p[1], t[0] - p[0]) + (r() - 0.5) * (0.02 + (1 - skill) * shaky);
  }
  function chimeAt(path, b) {                    // somewhere on the way to a target, so its echo arrives with the toll
    const p = path[b * 10]; let tx = 0, tz = 0; if (r() < 0.6 && live.length) { const m = r.pick(live); tx = m.x; tz = m.z; }
    const f = r.range(0.35, 0.95), a = r() * 6.28, q = r.range(2, 12); return [p[0] + (tx - p[0]) * f + Math.cos(a) * q, p[1] + (tz - p[1]) * f + Math.sin(a) * q];
  }
  function slot(kind, path, b) { if (kind === 'toll') return { type: 'toll' }; if (kind === 'lance') return { type: 'lance', angle: lanceAt(path, b) }; const c = chimeAt(path, b); return { type: 'chime', x: c[0], z: c[1] }; }
  function fresh() {
    const move = randomMove(), path = predictShip(s, move), pat = r() < 0.85 ? r.pick(likes && r() < 0.25 ? likes : PATTERNS) : null, slots = [null, null, null, null];
    for (let i = 0; i < 4; i++) { const k = pat ? K[pat[i]] : r.pick([null, 'toll', 'lance', 'chime']); if (k) slots[i] = slot(k, path, i); }
    affordable(s, slots); return { move, slots };
  }
  function mutate(p) {
    const q = { move: { ...p.move }, slots: p.slots.map((x) => (x ? { ...x } : null)) }, k = r();
    if (k < 0.45) { if (r() < 0.3) q.move = randomMove(); else { q.move.x += (r() - 0.5) * 0.6; q.move.z += (r() - 0.5) * 0.6; const l = Math.hypot(q.move.x, q.move.z); if (l > 1) { q.move.x /= l; q.move.z /= l; } } }
    else {
      const path = predictShip(s, q.move), i = r.int(4), a = q.slots[i];
      if (k < 0.65 && a && a.type !== 'toll') { if (a.type === 'lance') a.angle = lanceAt(path, i); else { a.x += (r() - 0.5) * 14; a.z += (r() - 0.5) * 14; } }
      else if (k < 0.8) { const j = r.int(4); q.slots[i] = q.slots[j]; q.slots[j] = a; }
      else { const kk = r.pick([null, 'toll', 'toll', 'lance', 'chime']); q.slots[i] = kk ? slot(kk, path, i) : null; }
    }
    affordable(s, q.slots); return q;
  }
  function consider(p, done) {
    const e = done || rollBar(s, p); let v = evaluate(s, e);
    if (look && e.phase === 'plan') v += 0.55 * Math.max(-400, Math.min(400, evaluate(e, rollBar(e, null)) - 16));
    if (skill < 1) v += (r() - 0.5) * (1 - skill) * 40;
    P.tried++;
    if (v > P.value) { P.value = v; P.best = p; }
    P.top.push([v, p]); if (P.top.length > 6) { P.top.sort((x, y) => y[0] - x[0]); P.top.length = 5; }
  }
  function one() { consider(P.tried < samples * 0.55 || r() < 0.12 ? fresh() : mutate(P.top.length ? r.pick(P.top)[1] : P.best)); }
  function work(ms = 8) {
    const now = typeof performance !== 'undefined' ? () => performance.now() : () => Date.now(), end = now() + ms;
    while (P.tried < samples) { one(); if (now() >= end) break; }
    P.done = P.tried >= samples; if (P.done) P.best = normalizePlan(P.best);
    return P.done;
  }
  P.runAll = () => { while (P.tried < samples) one(); P.done = true; P.best = normalizePlan(P.best); return P.best; };
  return P;
}

/** Synchronous search. A strong player: {samples:200, skill:1}. A person: {samples:26, skill:0.55}. */
export function choosePlan(state, opts = {}) { return createPlanner(state, opts).runAll(); }

const VALUE = { overflow: 9, cascade: 9, canon: 9, last_light: 8, world_bells: 7, second_harmonic: 8.5, candle_choir: 7, staccato: 7.5, counterpoint: 6, bourdon: 7, perfect_third: 6, twin_chimes: 6.5, kintsugi: 5.5, shepherd: 4.5, vigil: 3.5, answering_bell: 4.5, long_string: 4.5, silvered: 2.5, drawn_breath: 7.5, ghost_note: 6.5, long_decay: 6, deep_chimes: 5.5, ember_keeper: 5, unfolding: 5, sympathetic_hull: 5, struck_string: 4, fermata: 4.5, anacrusis: 4.5, refrain: 5, opening_bell: 5, deep_lungs: 3.5, second_wind: 3, tenuto: 3.5, silk_sails: 4, swell: 3, morning_bells: 3, harp_strings: 3, recoil: 2, rough_music: 3, change_ringing: 5.5, wind_chimes: 6.5, hot_iron: 4, sounding_board: 5.5, antiphon: 7 };
const BELL_TAG = { carillon: 'chime', tocsin: 'lance' };
export function overtoneValue(run, id) {
  let v = VALUE[id] || 4; const tags = OVERTONE_BY_ID[id].tags;
  for (const o of run.overtones) for (const t of OVERTONE_BY_ID[o].tags) if (tags.includes(t)) v += 0.35;
  if (tags.includes(BELL_TAG[run.bell])) v += 1;
  return v;
}
export function chooseOvertone(run, choices) {
  let b = null, bv = -1; for (const c of choices) { const id = typeof c === 'string' ? c : c.id, v = overtoneValue(run, id); if (v > bv) { bv = v; b = id; } } return b;
}
export function chooseNode(run) {
  const f = run.hull / run.hullMax; let b = null, bv = -1e9;
  for (const n of reachable(run)) {
    let v = { mute: 5, elite: f > 0.75 ? 5.5 : 1, choir: f > 0.6 ? 8 : 3, foundry: 6, drift: 4.5, caesura: 5, unsung: 5 }[n.kind];
    if (n.sky) v += { echo: 0.5, twin: 0.5, tide: 0, comet: f < 0.4 ? -0.5 : 0.2 }[n.sky] || 0;   // weather only settles a close thing
    if (n.swallowed) v -= n.kind === 'foundry' || n.kind === 'drift' ? 0 : 3;
    if (n.layer === currentNode(run).layer) v -= f > 0.7 ? 1 : 5;
    if (v > bv) { bv = v; b = n.id; }
  }
  return b;
}
export function chooseEncounter(run) {
  const e = encounter(run), f = run.hull / run.hullMax; let b = null, bv = -1e9;
  for (const c of e.choices) {
    if (c.disabled) continue; let v = 0; const t = c.outcome;
    if (/mythic/.test(t)) v += 7; else if (/rare/.test(t)) v += 6; else if (/overtone/.test(t) && !/Lose a random/.test(t)) v += 4; if (/Lose a random/.test(t)) v -= 5;
    const m = /Mend (\d+)/.exec(t); if (m) v += Math.min(+m[1], run.hullMax - run.hull) * (f < 0.5 ? 2.2 : 1.2); if (/Mend all/.test(t)) v += (run.hullMax - run.hull) * 1.5;
    if (/Lose (\d+) hull/.test(t)) v -= +/Lose (\d+) hull/.exec(t)[1] * (f < 0.6 ? 3 : 1.2); if (/Gain (\d+) maximum/.test(t)) v += 2.5; if (/Lose \d+ maximum/.test(t)) v -= 4;
    if (/Silence gains/.test(t)) v -= 1; if (/falls back/.test(t)) v += 1.5; if (/score/.test(t)) v += 0.8;
    if (v > bv) { bv = v; b = c.id; }
  }
  return b;
}
export function chooseFoundry(run) {
  const miss = run.hullMax - run.hull, o = foundryOptions(run), f = o.find((q) => q.id === 'mend');
  if (miss >= 7) return 'linger'; if (miss >= 3 && !f.disabled) return 'mend';
  const weak = run.overtones.filter((id) => OVERTONE_BY_ID[id].rarity !== 'mythic').sort((a, b) => overtoneValue(run, a) - overtoneValue(run, b))[0];
  return weak ? { id: 'recast', overtone: weak } : 'temper';
}

// BELLWETHER voyage layer: the chart, the Silence, rewards, drift encounters, foundries. Pure and JSON-serialisable.
import { makeRng, hashSeed, BELLS, BELL_BY_ID, SKIES, OVERTONES, OVERTONE_BY_ID, STAR_NAMES, CHOIR, ENCOUNTERS, ENCOUNTER_BY_ID, DIFFICULTY, CRADLE, makeSpec, MUTES } from './content.js';

export const RUN_VERSION = 1;
export const LAYERS = 10;                       // 0 is the Cradle, 10 is the Unsung
export const NODE_KINDS = {
  cradle: { name: 'The Cradle', text: 'Home.' },
  mute: { name: 'Dying star', text: 'A battle.' },
  elite: { name: 'Old quiet', text: 'A battle with something older and stronger. The reward is rarer.' },
  choir: { name: 'Choir star', text: 'A hard battle. Win and its voice joins yours, with a strong overtone.' },
  foundry: { name: 'Foundry', text: 'Mend the ship, or recast an overtone.' },
  drift: { name: 'Drift', text: 'No battle. Something is out there.' },
  caesura: { name: 'The Caesura', text: 'It stands across every road. There is no way round.' },
  unsung: { name: 'The Unsung', text: 'It silenced the stars. Reach it, wake it, and they will sing again.' },
};
const BATTLE = { mute: 1, elite: 1, choir: 1, caesura: 1, unsung: 1 };
export const isBattle = (kind) => !!BATTLE[kind];

function roll(run) { const r = makeRng(run.rng); const v = r(); run.rng = r.state(); return v; }
const rpick = (run, a) => a[Math.floor(roll(run) * a.length)];

/**
 * The voyage everyone sails on one UTC day: '2026-12-26' -> {date, seed, bell, difficulty}. The three bells take turns.
 * Give the result's seed, bell, difficulty and date (as `daily`) to createRun.
 */
export function dailyVoyage(date) {
  const day = String(date).slice(0, 10), m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(day);
  const turn = m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : hashSeed(day) >>> 0;
  return { date: day, seed: (hashSeed('daily', day) >>> 2) + 1, bell: BELLS[turn % BELLS.length].id, difficulty: 'true' };
}

/** Weather comes from its own stream, so a seed keeps the chart it always had. Never on layer 1, never over a boss. */
function giveSkies(nodes, S) {
  const r = makeRng(hashSeed(S, 'skies')); let bag = [];
  for (const n of nodes) {
    n.sky = null;
    if (n.layer < 2 || !['mute', 'elite', 'choir'].includes(n.kind) || r() >= 0.45) continue;
    if (!bag.length) bag = r.shuffle(Object.keys(SKIES));      // every kind turns up before any comes again
    n.sky = bag.pop();
  }
}

export function createRun({ seed, difficulty = 'true', tutorial = false, bell = 'bellwether', daily = null } = {}) {
  const S = typeof seed === 'string' && !/^-?\d+$/.test(seed) ? hashSeed(seed) : (Number(seed) | 0) || 237;
  const diff = DIFFICULTY[difficulty] ? difficulty : 'true', D = DIFFICULTY[diff], hull = D.hull + (BELL_BY_ID[bell] || BELLS[0]).hull, r = makeRng(hashSeed(S, 'chart'));
  const nodes = [], layers = [];
  const names = r.shuffle(STAR_NAMES), voices = r.shuffle(CHOIR), enc = r.shuffle(ENCOUNTERS.map((e) => e.id));
  // what may stand on each layer; lanes are shuffled. 26 stars in all.
  const plan = [
    ['cradle'], ['mute', 'mute'], ['mute', 'mute', 'drift'], ['choir', 'mute', 'elite'], ['foundry', 'drift', 'foundry'], ['caesura'],
    ['mute', 'choir', 'mute'], ['elite', 'mute', 'mute'], ['choir', 'mute', 'elite'], ['foundry', 'drift', 'foundry'], ['unsung'],
  ];
  plan.forEach((kinds, L) => {
    const ks = r.shuffle(kinds), n = ks.length, row = [];
    ks.forEach((kind, i) => {
      const id = 'n' + nodes.length, y = n === 1 ? 0 : -1 + (2 * i) / (n - 1);
      const jx = n === 1 ? 0 : r.range(-0.028, 0.028), jy = n === 1 ? 0 : r.range(-0.12, 0.12);
      const node = {
        id, layer: L, lane: i, kind, x: L / LAYERS + jx, y: y * 0.82 + jy, name: '', text: NODE_KINDS[kind].text, edges: [], depth: L + (n === 1 ? 0 : r.range(-0.25, 0.25) - Math.abs(y) * 0.15),
        visited: false, lit: false, swallowed: false, seed: hashSeed(S, 'node', nodes.length), voice: null, encounter: null, how: null,
      };
      if (kind === 'cradle') { node.name = CRADLE.name; node.text = CRADLE.text; node.visited = true; node.lit = true; }
      else if (kind === 'caesura' || kind === 'unsung') node.name = MUTES[kind].name;
      else if (kind === 'choir') { const v = voices.pop(); node.voice = v.id; node.name = v.name; node.text = `${v.name}, ${v.title}.`; }
      else node.name = names.pop();
      if (kind === 'drift') node.encounter = enc.pop();
      nodes.push(node); row.push(node);
    });
    layers.push(row);
  });
  for (let L = 0; L < LAYERS; L++) {
    const A = layers[L], B = layers[L + 1];
    for (const a of A) {
      if (B.length === 1 || A.length === 1) { for (const b of B) link(a, b); continue; }
      const near = B.slice().sort((p, q) => Math.abs(p.y - a.y) - Math.abs(q.y - a.y));
      link(a, near[0]); if (r() < 0.75) link(a, near[1]);
    }
    for (const b of B) if (!A.some((a) => a.edges.includes(b.id))) link(A.slice().sort((p, q) => Math.abs(p.y - b.y) - Math.abs(q.y - b.y))[0], b);
  }
  giveSkies(nodes, S);
  // a few sideways roads: one more star, but the Silence gains a step
  for (const L of [2, 3, 6, 7, 8]) for (let i = 0; i + 1 < layers[L].length; i++) if (r() < 0.45) { const [a, b] = r() < 0.5 ? [layers[L][i], layers[L][i + 1]] : [layers[L][i + 1], layers[L][i]]; link(a, b); }
  return {
    version: RUN_VERSION, seed: S, difficulty: diff, bell: BELL_BY_ID[bell] ? bell : 'bellwether', daily, song: [], rng: hashSeed(S, 'run'), nodes, at: 'n0', path: ['n0'], phase: 'chart', silence: -1.4, jumps: 0,
    hull, hullMax: hull, overtones: [], voices: [], score: 0, nextBreath: null, pending: null, pickedKind: null, tutorial: !!tutorial,
    stats: { battles: 0, kills: 0, dealt: 0, taken: 0, bars: 0, kindled: 0, bestChord: 0, chords: [0, 0, 0, 0, 0, 0], litStars: 0, clears: 0, kindles: 0 }, over: null, lastReward: null,
  };
}
function link(a, b) { if (a !== b && !a.edges.includes(b.id)) a.edges.push(b.id); }

export const nodeById = (run, id) => run.nodes.find((n) => n.id === id) || null;
export const currentNode = (run) => nodeById(run, run.at);

/** Nodes you can travel to from here. */
export function reachable(run) {
  if (run.phase !== 'chart') return [];
  return currentNode(run).edges.map((id) => nodeById(run, id)).filter((n) => n && !n.visited);
}

function swallow(run) {
  const out = [];
  for (const n of run.nodes) if (!n.swallowed && !n.lit && !n.visited && n.kind !== 'unsung' && n.kind !== 'caesura' && n.depth <= run.silence) { n.swallowed = true; out.push(n.id); }
  return out;
}
/** Which stars would be swallowed if you travelled to `id` (for the chart to show before you choose). */
export function silencePreview(run, id) {
  const s = run.silence + DIFFICULTY[run.difficulty].silence;
  return { silence: s, swallows: run.nodes.filter((n) => !n.swallowed && !n.lit && !n.visited && n.id !== id && n.kind !== 'unsung' && n.kind !== 'caesura' && n.depth <= s).map((n) => n.id) };
}

export function travel(run, id) {
  const n = reachable(run).find((q) => q.id === id);
  if (!n) return null;
  run.at = id; run.path.push(id); run.jumps++; n.visited = true;
  run.silence += DIFFICULTY[run.difficulty].silence;
  const swallowed = swallow(run);
  run.phase = isBattle(n.kind) ? 'battle' : n.kind === 'drift' ? 'encounter' : 'foundry';
  run.pending = null;
  return { node: n, swallowed };
}

export function battleSpec(run) {
  const n = currentNode(run);
  return makeSpec({ seed: n.seed, kind: n.kind, layer: n.layer, difficulty: run.difficulty, name: n.name, swallowed: n.swallowed, voice: n.voice, tutorial: run.tutorial && n.layer === 1, sky: n.sky || null });
}
export function battleLoadout(run) {
  return { overtones: run.overtones.slice(), hull: run.hull, hullMax: run.hullMax, breathMax: 6, breathStart: run.nextBreath == null ? 4 : run.nextBreath, difficulty: run.difficulty, bell: run.bell || 'bellwether' };
}

const WEIGHTS = { mute: [0.68, 0.28, 0.04], elite: [0.25, 0.6, 0.15], choir: [0.2, 0.55, 0.25], caesura: [0, 0.6, 0.4] };
function offer(run, kind, first, minRarity) {
  const have = new Set(run.overtones), out = [], names = ['common', 'rare', 'mythic'];
  if (first && !have.has(first)) out.push(first);
  let guard = 0;
  while (out.length < 3 && guard++ < 400) {
    const w = WEIGHTS[kind] || WEIGHTS.mute, x = roll(run); let ri = x < w[0] ? 0 : x < w[0] + w[1] ? 1 : 2;
    if (minRarity != null) ri = minRarity;
    if (guard > 200) ri = Math.floor(roll(run) * 3);
    const pool = OVERTONES.filter((o) => o.rarity === names[ri] && !have.has(o.id) && !out.includes(o.id));
    if (pool.length) out.push(rpick(run, pool).id);
  }
  return out;
}
const mendRun = (run, n) => { const a = Math.max(0, Math.min(n, run.hullMax - run.hull)); run.hull += a; return a; };

/** Call once when a battle state is 'won' or 'lost'. Returns {won, score, parts, mended, voice, choices:[overtone], final}. */
export function finishBattle(run, state) {
  const n = currentNode(run), st = state.stats, D = DIFFICULTY[run.difficulty], S = run.stats;
  if (run.phase !== 'battle') return run.lastReward || { won: false, score: 0, choices: [], parts: [] };
  S.battles++; S.kills += st.kills; S.dealt += st.dealt; S.taken += st.taken; S.bars += st.bars; S.kindled += st.kindled; S.bestChord = Math.max(S.bestChord, st.bestChord);
  st.chords.forEach((c, i) => { S.chords[i] += c; });
  run.hull = state.ship.hull; run.nextBreath = null;
  const taken = n.swallowed;                      // it is about to be lit again, but it was fought in the dark
  const won = state.phase === 'won';
  const parts = [
    { label: 'Mutes unfolded', n: st.kills, score: st.kills * 40 },
    { label: 'Chords', n: st.chords[2] + st.chords[3] + st.chords[4] + st.chords[5], score: st.chords[2] * 15 + st.chords[3] * 40 + st.chords[4] * 80 + st.chords[5] * 140 },
  ];
  if (won) {
    parts.push({ label: 'Star rekindled', n: 1, score: 150 + n.layer * 40 + (n.kind === 'elite' ? 150 : n.kind === 'choir' ? 250 : n.kind === 'caesura' ? 700 : n.kind === 'unsung' ? 2500 : 0) });
    if (st.bars <= 8) parts.push({ label: 'Quick work', n: 9 - st.bars, score: (9 - st.bars) * 25 });
    if (st.taken === 0) parts.push({ label: 'Not a scratch', n: 1, score: 150 });
    if (n.kind === 'unsung') parts.push({ label: 'Hull brought home', n: run.hull, score: run.hull * 120 });
  }
  const score = Math.round(parts.reduce((a, p) => a + p.score, 0) * D.scoreMul);
  run.score += score;
  const res = { won, how: state.how, score, parts, mul: D.scoreMul, mended: 0, breath: null, voice: null, choices: [], final: false };
  if (!won) { run.phase = 'lost'; run.over = { won: false, at: n.name, layer: n.layer, how: state.how }; run.lastReward = res; return res; }
  n.lit = true; n.how = state.how; n.swallowed = false; S.litStars++;
  if (state.how === 'kindle') S.kindles++; else S.clears++;
  // two ways to win, two rewards: a star you kindled sends you off with full breath; a sky you cleared gives you time to mend
  if (state.how === 'kindle') { run.nextBreath = 6; res.breath = 6; }
  res.mended = mendRun(run, D.mendAfter + (state.how === 'clear' ? 1 : 0) + (n.kind === 'caesura' ? 2 : 0));
  let first = null;
  if (n.voice) { const v = CHOIR.find((c) => c.id === n.voice); run.voices.push(v.id); res.voice = v; first = v.overtone; }
  if (n.kind === 'unsung') { run.phase = 'won'; run.over = { won: true, at: n.name, layer: n.layer, how: state.how }; res.final = true; run.lastReward = res; return res; }
  const ids = offer(run, n.kind === 'mute' && taken ? 'elite' : n.kind, first);
  run.pending = { kind: 'overtone', choices: ids, from: n.kind }; run.phase = 'reward';
  res.choices = ids.map((id) => OVERTONE_BY_ID[id]); run.lastReward = res;
  return res;
}
export const pendingChoices = (run) => (run.pending && run.pending.choices ? run.pending.choices.map((id) => OVERTONE_BY_ID[id]) : []);

/** Take one of the offered overtones, or pass null to decline (mends 1 hull instead). */
export function takeOvertone(run, id) {
  if (!run.pending || run.pending.kind !== 'overtone') return false;
  if (id == null) mendRun(run, 1);
  else { if (!run.pending.choices.includes(id)) return false; run.overtones.push(id); }
  run.pending = null; run.phase = 'chart';
  return true;
}

export function encounter(run) {
  const n = currentNode(run); if (run.phase !== 'encounter') return null;
  const e = ENCOUNTER_BY_ID[n.encounter];
  return { id: e.id, title: e.title, body: e.body, choices: e.choices.map((c) => {
    let why = ''; if (c.needs === 'overtone' && run.overtones.length === 0) why = 'You have no overtone to trade.';
    if ((c.ops.hull || 0) < 0 && run.hull + c.ops.hull < 1) why = 'The ship would not survive it.';
    return { id: c.id, text: c.text, outcome: c.outcome, disabled: !!why, why };
  }) };
}

export function resolveEncounter(run, choice) {
  const n = currentNode(run); if (run.phase !== 'encounter') return null;
  const view = encounter(run), id = typeof choice === 'number' ? view.choices[choice] && view.choices[choice].id : choice;
  const v = view.choices.find((c) => c.id === id); if (!v || v.disabled) return null;
  const c = ENCOUNTER_BY_ID[n.encounter].choices.find((q) => q.id === id), o = c.ops, res = { text: c.after, outcome: c.outcome, lost: null, choices: [], swallowed: [] };
  if (o.lose && run.overtones.length) { const i = Math.floor(roll(run) * run.overtones.length); res.lost = OVERTONE_BY_ID[run.overtones[i]]; run.overtones.splice(i, 1); }
  if (o.hullMax) { run.hullMax = Math.max(4, run.hullMax + o.hullMax); run.hull = Math.min(run.hull, run.hullMax); }
  if (o.hull) run.hull = Math.max(1, Math.min(run.hullMax, run.hull + o.hull));
  if (o.mendAll) run.hull = run.hullMax;
  if (o.breath != null) run.nextBreath = o.breath;
  if (o.score) { run.score = Math.max(0, run.score + o.score); }
  if (o.silence) { run.silence += o.silence; res.swallowed = swallow(run); if (o.silence < 0) for (const q of run.nodes) if (q.swallowed && !q.visited && q.depth > run.silence) q.swallowed = false; }
  if (o.overtone) { const ids = offer(run, 'mute', null, ['common', 'rare', 'mythic'].indexOf(o.overtone)); run.pending = { kind: 'overtone', choices: ids, from: 'drift' }; run.phase = 'reward'; res.choices = ids.map((q) => OVERTONE_BY_ID[q]); }
  else run.phase = 'chart';
  return res;
}

export function foundryOptions(run) {
  const D = DIFFICULTY[run.difficulty], f = D.foundry, missing = run.hullMax - run.hull;
  return [
    { id: 'mend', title: 'Mend the hull', text: `Mend ${f} hull.`, disabled: missing <= 0, why: 'There is nothing to mend.' },
    { id: 'temper', title: 'Temper the bronze', text: 'Gain 1 maximum hull and mend 2.', disabled: false, why: '' },
    { id: 'recast', title: 'Recast an overtone', text: 'Melt one overtone down and choose a rarer one in its place.', needs: 'overtone', disabled: run.overtones.length === 0, why: 'You have no overtone to melt.' },
    { id: 'linger', title: 'Stay a while', text: 'Mend everything. The Silence gains one step.', disabled: missing <= 0, why: 'There is nothing to mend.' },
  ];
}
/** option: 'mend' | 'temper' | 'linger' | {id:'recast', overtone:id}. Recast leaves run.phase === 'reward' with choices. */
export function useFoundry(run, option) {
  if (run.phase !== 'foundry') return null;
  const id = typeof option === 'string' ? option : option && option.id, o = foundryOptions(run).find((q) => q.id === id); if (!o || o.disabled) return null;
  const res = { id, mended: 0, choices: [], swallowed: [] };
  if (id === 'mend') res.mended = mendRun(run, DIFFICULTY[run.difficulty].foundry);
  else if (id === 'temper') { run.hullMax++; res.mended = mendRun(run, 2); }
  else if (id === 'linger') { res.mended = mendRun(run, 99); run.silence += 1; res.swallowed = swallow(run); }
  else {
    const what = option.overtone || run.overtones[0], i = run.overtones.indexOf(what); if (i < 0) return null;
    run.overtones.splice(i, 1);
    const rar = ['common', 'rare', 'mythic'].indexOf(OVERTONE_BY_ID[what].rarity), ids = offer(run, 'mute', null, Math.min(2, rar + 1)).filter((q) => q !== what);
    run.pending = { kind: 'overtone', choices: ids, from: 'foundry' }; run.phase = 'reward'; res.choices = ids.map((q) => OVERTONE_BY_ID[q]); return res;
  }
  run.phase = 'chart'; return res;
}
/** Leave a foundry without using it. */
export function leaveFoundry(run) { if (run.phase === 'foundry') run.phase = 'chart'; }

export function runSummary(run) {
  const S = run.stats, n = currentNode(run);
  return {
    won: run.phase === 'won', over: run.phase === 'won' || run.phase === 'lost', seed: run.seed, difficulty: run.difficulty, difficultyName: DIFFICULTY[run.difficulty].name, bell: (BELL_BY_ID[run.bell] || BELLS[0]).id, bellName: (BELL_BY_ID[run.bell] || BELLS[0]).name, daily: run.daily || null, score: run.score, level: n.layer, at: n.name,
    hull: run.hull, hullMax: run.hullMax, stars: S.litStars, battles: S.battles, bars: S.bars, kills: S.kills, chords: S.chords.slice(), bestChord: S.bestChord, kindles: S.kindles, clears: S.clears,
    overtones: run.overtones.map((id) => OVERTONE_BY_ID[id]), voices: run.voices.map((id) => CHOIR.find((c) => c.id === id)), jumps: run.jumps, silence: run.silence,
  };
}
export function serialize(run) { return JSON.stringify(run); }
export function deserialize(text) {
  try { const r = typeof text === 'string' ? JSON.parse(text) : text; return validRun(r) ? r : null; } catch (e) { return null; }
}
const COUNTS = ['battles', 'kills', 'dealt', 'taken', 'bars', 'kindled', 'bestChord', 'litStars', 'clears', 'kindles'];   // run.stats, besides chords
const PHASES = ['chart', 'battle', 'reward', 'encounter', 'foundry', 'won', 'lost'];
/** Can this voyage be carried on? A save may be damaged, or older than the code that reads it. */
export function validRun(r) {
  try {
    if (!r || r.version !== RUN_VERSION || !DIFFICULTY[r.difficulty] || !PHASES.includes(r.phase) || !Array.isArray(r.nodes) || !Array.isArray(r.path) || !r.path.includes(r.at)) return false;
    for (const v of [r.seed, r.rng, r.hull, r.hullMax, r.silence, r.score, r.jumps]) if (!Number.isFinite(v)) return false;
    if (r.nextBreath != null && !Number.isFinite(r.nextBreath)) return false;
    if (r.song != null && !Array.isArray(r.song)) return false;       // the first edition wrote no song
    const ids = new Set(r.nodes.map((n) => n.id)), here = nodeById(r, r.at); if (!here || !r.path.every((id) => ids.has(id))) return false;
    for (const n of r.nodes) if (!NODE_KINDS[n.kind] || !Array.isArray(n.edges) || !n.edges.every((id) => ids.has(id)) || !Number.isFinite(n.x + n.y + n.layer + n.depth + n.seed)) return false;
    if (r.hull < 1 && r.phase !== 'lost') return false;
    if (r.phase === 'battle' && !isBattle(here.kind)) return false;
    if (r.phase === 'encounter' && !ENCOUNTER_BY_ID[here.encounter]) return false;
    if (r.phase === 'reward' && !(r.pending && Array.isArray(r.pending.choices) && r.pending.choices.every((id) => OVERTONE_BY_ID[id]))) return false;
    if (!r.overtones.every((id) => OVERTONE_BY_ID[id]) || !r.voices.every((id) => CHOIR.some((c) => c.id === id))) return false;
    const { chords } = r.stats; if (!Array.isArray(chords) || chords.length !== 6 || !chords.every(Number.isFinite)) return false;
    if (!COUNTS.every((k) => Number.isFinite(r.stats[k]))) return false;
    runSummary(r); return true;
  } catch (e) { return false; }
}

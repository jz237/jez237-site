// What can be heard. Every loud thing the ship does leaves a short entry here, for machines that listen and for whatever sleeps.
// One ring of entries made once and used again for good: nothing is created in flight.
// An entry: pos where, r how far it carries (m), k how much it stirs a sleeper, t when (G.time), kind, n its running number.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/noise.js';
// gap: the same kind is not written down again sooner than this, so a stream of shots is a row of ticks and not a flood
export const KIND = {
  shot: { r: 55, k: .05, gap: .08 }, hit: { r: 62, k: .02, gap: .08 }, heavy: { r: 75, k: .2, gap: .1 }, boost: { r: 60, k: .07, gap: .2 },
  bump: { r: 45, k: .15, gap: .35 }, carve: { r: 60, k: .1, gap: .2 }, comet: { r: 90, k: .15, gap: .3 }, blast: { r: 110, k: .5, gap: .04 },
  voice: { r: 60, k: .05, gap: .2 }, bell: { r: 110, k: .5, gap: .2 } // for whatever speaks somewhere else than the ship (the lamp Elsewhere), and for a telephone or a bell on the wall
};
const SIZE = 64, LIFE = 2.5;
export function createNoise(G) {
  const list = Array.from({ length: SIZE }, () => ({ pos: new THREE.Vector3(), r: 0, k: 0, t: -99, kind: '', n: 0 })), last = {}; let broke = null; for (const k in KIND) last[k] = -99;
  const N = { list, n: 0, LIFE };
  // kind from the table above; k and r only when this one was louder or softer than its kind. Returns the entry, or null when it was too soon
  N.make = (kind, pos, k, r) => {
    const d = KIND[kind]; if (!d || !pos || G.state !== 'play' || G.time - last[kind] < d.gap - 1e-4 && G.time >= last[kind]) return null;
    if (kind === 'blast' && broke && G.time - broke.t < .15) broke.t = -99; /* the rock it broke belongs to it */ last[kind] = G.time; const e = list[++N.n % SIZE]; e.pos.set(pos.x, pos.y, pos.z); e.kind = kind; e.k = k ?? d.k; e.r = r ?? d.r; e.t = G.time; e.n = N.n; if (kind === 'carve') broke = e; return e;
  };
  // Everything newer than the number you were given last time, oldest first. Keep what it returns: cur = G.noise.read(cur, e => ...). Start with cur = G.noise.n
  N.read = (cur, f) => { for (let i = Math.max(cur, N.n - SIZE) + 1; i <= N.n; i++) { const e = list[i % SIZE]; if (e.n === i && e.t > -9) f(e); } return N.n; };
  // What an ear at p makes out best: near ones and fresh ones before others. null when all is quiet. age: how far back it remembers (s)
  N.loudest = (p, age = 1, kinds) => { let best = null, bs = 0; for (const e of list) { const a = G.time - e.t; if (a < 0 || a > age || kinds && !kinds.includes(e.kind)) continue; const s = 1 - p.distanceTo(e.pos) / e.r - a / age * .3; if (s > bs) { bs = s; best = e; } } return best; };
  N.clear = () => { for (const e of list) e.t = -99; for (const k in last) last[k] = -99; };
  // What goes on rather than happens: boost and Comet, as long as they burn
  let boostT = -99; N.step = () => { const P = G.player; if (P.boosting && P.alive) { if (G.time - boostT >= .2 - 1e-4) { N.make('boost', P.pos, .35 * clamp(G.time - boostT, .04, .25)); boostT = G.time; } } if (G.powers?.cometT > 0) N.make('comet', P.pos); };
  // Rock that breaks. A blast has already been heard, and so has Comet
  G.events.on('carve', ({ op }) => { if (!op || op.fill || G.powers?.cometT > 0 || G.time - last.blast < .15 && G.time >= last.blast) return; N.make('carve', op, clamp(((op.r || 2) - 1.5) / 15, .05, .5)); });
  return N;
}

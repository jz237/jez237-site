// The Dragon's Hoard: a cave full of gold with its owner asleep on top. Noise wakes her: running, landing hard, swinging the
// pick. Now and then she opens an eye, and then only a digger standing still goes unseen. If she wakes, run for the lift.
import { solidT } from './physics.js?v=22';
export const HOARD = { quiet: 2.75, tiptoe: 0.58, crown: 6000 };

export function hoardArena(makeMap, setT, T, LEVELS, seed) {
  const W = 54, H = 24, F = 6, M = makeMap(W, H), fill = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) setT(M, x, y, t); };
  Object.assign(M, { depth: 0, level: LEVELS, biome: 0, seed, boss: 'dragon', rW: 0, rH: 0, hoard: true });
  fill(2, F, W - 3, H - 4, T.AIR);
  const ledge = (x0, x1, y) => fill(x0, y - 1, x1, y - 1, T.ROCK), ladder = (x, y0, y1) => fill(x, y0, x, y1, T.LADDER);
  ledge(19, 23, 10); ladder(20, F, 9); ledge(27, 32, 13); ledge(40, 46, 11); ladder(46, F, 10); ledge(34, 37, 15);
  fill(16, F, 16, F + 1, T.ROCK); fill(25, F, 25, F + 1, T.ROCK); fill(50, F, 51, F, T.ROCK);   // two stumps to hide behind, and the step under the king's chest
  M.start = { x: 5, y: F, shaftX: 5 }; for (let y = F; y < H; y++) for (const x of [4, 5]) setT(M, x, y, T.AIR);
  M.exit = { x: 11, y: F, x0: 10, x1: 12 }; for (let y = 0; y < F; y++) for (const x of [10, 11]) setT(M, x, y, T.AIR);
  M.arena = { x0: 2, x1: W - 2, floorY: F, top: H - 4, kind: 'dragon' }; M.seen = new Uint8Array(W * H).fill(1); M.totalGold = 0;
  return M;
}

export function makeHoard(W, rnd, k = 1) {   // (k: a stop on an expedition pays a third, or the store would be bought empty)
  const F = W.M.arena.floorY, D = W.hoard = { st: 'sleep', t: 0, x: 31, face: -1, turn: 0, noise: 0, eye: 'shut', eyeT: 0, next: 7, fire: 'rest', fireT: 1.2, reach: 0, crown: 0, woke: false, peak: 0, p0: W.purse, items: 0 };
  const k0 = k, put = (k, x, y, v, o = {}) => { W.loot.push({ id: W.uid++, k, x, y, v: Math.max(5, Math.round(v * k0 / 5) * 5), got: false, ...o }); D.items++; };
  for (let x = 17.6; x < 49; x += 0.85) { if (Math.abs(x - 25.5) < 1 || rnd() < 0.12) continue; const rich = Math.max(0, 1 - Math.abs(x - 38) / 20); put('gold', x + rnd() * 0.3, F, Math.round((60 + rich * 190 + rnd() * 60) / 5) * 5); }
  for (const [x, g] of [[24, 0], [29.5, 1], [34, 2], [38.5, 3], [43.5, 4], [47.6, 1]]) put('gem', x, F, 700 + g * 150, { gem: g });
  for (const [x, y] of [[22, 10], [29.5, 13], [43, 11]]) put('chest', x, y, 1500);
  put('gem', 35.5, 15, 1800, { gem: 4 }); put('chest', 51, F + 1, HOARD.crown, { crown: 1 });
  return D;
}
export const mouthOf = (D) => ({ x: D.x + D.face * 1.0 });

export function stepHoard(W, dt, P, api) {
  const D = W.hoard, F = W.M.arena.floorY, still = Math.abs(P.vx) < 0.7 && Math.abs(P.vy) < 0.7 && P.pickT <= 0 && !P.hook, here = !P.dead && !P.inCage && !W.clear && !(W.exitCage && W.exitCage.state === 'down'); D.t += dt;
  const got = W.loot.reduce((n, l) => n + (l.got ? 1 : 0), 0), dist = Math.abs(P.x - D.x), near = Math.max(0.4, Math.min(1.15, 1.35 - dist / 26));
  if (D.st === 'sleep') {
    let n = 0; const v = Math.abs(P.vx);
    if (here && W.cage.state !== 'down') {
      if (P.ground && v > HOARD.quiet) n += 0.3 * dt; if (P.landed > 0.6) n += 0.05 + P.landed * 0.035; if (P.pickT > 0) n += 0.42 * dt; if (P.hook) n += 0.3 * dt; if (P.vy > 5 && !D.up) n += 0.03; D.up = P.vy > 5;
      if (got > (D.got || 0)) n += 0.026 * (got - (D.got || 0));
    }
    // the king's chest was under her tail
    if (!D.crown && W.loot.some((l) => l.crown && l.got)) { D.crown = 1; D.noise = Math.max(D.noise, 0.45) + 0.3; api.ev(W, 'crown', { x: P.x, y: P.y + 1 }); }
    D.got = got; if (W.bombs.some((b) => b.dead)) n += 1;
    // the eye: a snort, then open; nothing may move in front of it
    D.eyeT += dt;
    if (D.eye === 'shut' && D.eyeT > D.next) { D.eye = 'warn'; D.eyeT = 0; api.ev(W, 'snort', { x: D.x, y: F + 1 }); }
    else if (D.eye === 'warn' && D.eyeT > 0.95) { D.eye = 'open'; D.eyeT = 0; api.ev(W, 'eye', { x: D.x, y: F + 1.4 }); }
    else if (D.eye === 'open') { if (here && !still && dist < 30) n += 0.95 * dt; if (D.eyeT > 1.7) { D.eye = 'shut'; D.eyeT = 0; D.next = 4 + api.rnd(W) * 4.5 - Math.min(1.5, got * 0.035); } }
    D.noise = Math.max(0, Math.min(1, D.noise + n * near - (n ? 0 : Math.max(0.045, 0.09 - got * 0.001) * dt))); D.peak = Math.max(D.peak, D.noise);
    if (D.noise >= 1) { D.st = 'rise'; D.t = 0; D.woke = true; D.eye = 'open'; api.ev(W, 'dragonwake', { x: D.x, y: F + 3 }); }
    return;
  }
  if (D.st === 'rise') { if (D.t > 1.9) { D.st = 'hunt'; D.t = 0; D.fire = 'rest'; D.fireT = 0.5; } return; }
  if (!D.crown && W.loot.some((l) => l.crown && l.got)) { D.crown = 1; api.ev(W, 'crown', { x: P.x, y: P.y + 1 }); }
  // awake: she stalks after the digger and breathes along the floor; rock stops the fire
  const want = P.x > D.x + 1.5 ? 1 : P.x < D.x - 1.5 ? -1 : D.face;
  if (want !== D.face && D.fire === 'rest') { D.turn += dt; if (D.turn > 0.7) { D.face = want; D.turn = 0; } } else D.turn = 0;
  if (D.fire === 'rest' && dist > 7 && here) D.x = Math.max(15, Math.min(46, D.x + Math.sign(P.x - D.x) * 3.5 * dt));
  D.fireT -= dt; const m = mouthOf(D);
  if (D.fire === 'rest' && D.fireT <= 0 && here) { D.fire = 'warn'; D.fireT = 0.85; api.ev(W, 'inhale', { x: m.x, y: F + 4 }); }
  else if (D.fire === 'warn' && D.fireT <= 0) { D.fire = 'blow'; D.fireT = 1.25; D.reach = 0; api.ev(W, 'dragonfire', { x: m.x, y: F + 2 }); }
  else if (D.fire === 'blow') {
    const far = Math.min(13, D.reach + 17 * dt); let r = 0; for (; r < far; r += 0.25) if (solidT(W.M, Math.floor(m.x + D.face * r), F) || solidT(W.M, Math.floor(m.x + D.face * r), F + 1)) break; D.reach = Math.min(r, far);
    const dx = (P.x - m.x) * D.face; if (here && dx > 0.4 && dx < D.reach + 0.2 && P.y < F + 2.1) api.hurt(W, P, 1, 'dragon fire', m.x);
    if (D.fireT <= 0) { D.fire = 'rest'; D.fireT = 1.35; D.reach = 0; }
  }
}

// the autopilot's heist: tiptoe, freeze for the eye, let the noise settle, leave with full pockets
export function hoardControl(W, P, ap, out) {
  const D = W.hoard, X = W.M.exit.x, F = W.M.arena.floorY, go = (x, quiet) => { const dx = x - P.x; if (Math.abs(dx) < 0.12) return; out.mx = Math.sign(dx) * Math.min(1, Math.abs(dx) * 4); if (quiet) out.my = -1; const nx = Math.floor(P.x + Math.sign(dx) * 0.85), fy = Math.floor(P.y + 0.1); if (P.ground && solidT(W.M, nx, fy) && !P.jumpHeld) ap.leap = [W.t + 0.42, Math.sign(dx)]; };
  if (P.state === 'climb') { out.my = -1; return out; }
  if (ap.leap && W.t < ap.leap[0]) { out.jump = true; out.mx = ap.leap[1]; return out; } if (!P.ground) { out.mx = ap.leap ? ap.leap[1] * (P.vy > -3 ? 1 : 0.4) : 0; return out; }
  if (D.st !== 'sleep') { ap.home = true; const m = mouthOf(D), dx = (P.x - m.x) * D.face; if (D.fire === 'blow' && dx > D.reach + 0.5 && dx < 13.6 && (X - P.x) * D.face < 0) return out; go(X, false); return out; }
  if (D.eye !== 'shut' && !(D.eye === 'warn' && D.eyeT < 0.35)) return out;
  if (D.noise > 0.62) return out;
  if (W.t > 105 || ap.home) { ap.home = true; go(X, true); return out; }
  let best = null, bd = 1e9; for (const l of W.loot) if (!l.got && Math.abs(l.y - F) < 1.3) { const d = Math.abs(l.x - P.x); if (d < bd) { bd = d; best = l; } }
  if (best) go(best.x, true); else if (best === null) { ap.home = true; }
  return out;
}

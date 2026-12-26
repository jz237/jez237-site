// Zip lines: a rope from a high floor down to a lower one across open air, with gold hung along it. USE at the top post to
// ride; JUMP lets go. The line only goes where a hanging digger clears every rock on the way.
import { T } from './config.js?v=22';
import { tileAt, solidT, standable } from './physics.js?v=22';
export const ZIP = { top: 2.35, end: 1.95, hang: 1.78 };
export const zipAt = (t, u) => [t.x + (t.bx - t.x) * u, t.y + ZIP.top + (t.by + ZIP.end - t.y - ZIP.top) * u - 0.9 * u * (1 - u)];

export function placeZip(W, { add, take, mid, open, rnd }) {
  const M = W.M, bad = (x, y) => { const k = tileAt(M, x, y); return solidT(M, x, y) || k === T.LAVA || k === T.WATER || k === T.SPIKES || k === T.LADDER || k === T.ROPE; };
  const clear = (t) => { for (let u = 0.02; u <= 0.985; u += 0.02) { const [x, y] = zipAt(t, u); for (const dx of [-0.42, 0.42]) for (const dy of [-1.72, -0.95, -0.1]) if (bad(Math.floor(x + dx), Math.floor(y + dy))) return false; } return true; };
  const floor = (x, y) => tileAt(M, x, y - 1) === T.ROCK && standable(M, x, y) && !solidT(M, x, y + 2) && tileAt(M, x, y) === T.AIR;
  // from a post at (x, y): the longest clear line down to a floor on either side
  const best = (x, y) => { let b = null, bl = 0; for (const s of [-1, 1]) for (let dx = 24; dx >= 7; dx--) for (let dy = 9; dy >= 2; dy--) { const X = x + s * dx, Y = y - dy; if (X < 2 || Y < 2 || X >= M.w - 2 || dy / dx < 0.17 || dx + dy <= bl || !floor(X, Y) || !floor(X + s, Y)) continue; const t = { x: x + 0.5, y, bx: X + 0.5, by: Y }; if (clear(t)) { b = t; bl = dx + dy; } } return b; };
  // (first the cheap question: is there open air beside the post for the line to leave by?)
  const leaves = (x, y) => [-1, 1].some((s) => !solidT(M, x + s, y + 2) && !solidT(M, x + s * 2, y + 1) && !solidT(M, x + s * 3, y));
  const seen = new Map(), line = (x, y) => { const k = y * M.w + x; if (!seen.has(k)) seen.set(k, best(x, y)); return seen.get(k); }, p = take(mid, 1, { head: 3, fix: true, near: (x, y) => leaves(x, y) && !!line(x, y) }) || take(open, 1, { head: 3, fix: true, near: (x, y) => leaves(x, y) && !!line(x, y) });
  if (!p) return null; const L = line(Math.floor(p.x), p.y), q = add('zip', p.x, p.y, { bx: L.bx, by: L.by, u: 0, dir: Math.sign(L.bx - p.x) }), n = 4 + Math.floor(rnd() * 3); if (M.bed) for (const d of [-1, 0, 1]) M.bed[(L.by - 1) * M.w + Math.floor(L.bx) + d] = 1;
  for (let i = 0; i < n; i++) { const [x, y] = zipAt(L, 0.16 + 0.7 * i / (n - 1)); W.loot.push({ id: W.uid++, k: 'gold', x, y: y - 1.25, v: 50 + 10 * Math.min(4, W.biome), got: false, ex: 1 }); }
  return q;
}
export function startZip(W, P, t, api) { P.zip = { id: t.id, u: 0, v: 2.4, still: 0, hp: P.hp }; P.state = 'walk'; P.hook = null; W.tally.zip++; api.ev(W, 'zipgo', { x: P.x, y: P.y + 2 }); }
// true while the digger hangs on the line (the step then gets no steering)
export function stepZip(W, P, edge, dt, api) {
  const Z = P.zip; if (!Z) return false; const t = W.things.find((q) => q.id === Z.id), off = (hop) => { P.zip = null; P.peakY = P.y; P.soft = 1; P.coyote = 0; P.buffer = 0; if (t) t.u = Z.u; if (hop) { P.vy = 7.5; api.ev(W, 'jump', { x: P.x, y: P.y }); } return false; };
  if (!t || P.dead || P.hp < Z.hp) return off(false); if (edge('jump') && Z.u > 0.04) return off(true);
  const len = Math.hypot(t.bx - t.x, t.by - t.y), slope = (t.y + 0.4 - t.by) / len; Z.v = Math.min(10.5, Z.v + (9.5 * slope + 1.2) * dt); Z.u += Z.v * dt / len; t.u = Math.min(1, Z.u); if (Z.u >= 1) { P.vx = Math.sign(t.bx - t.x) * Math.min(5, Z.v); P.vy = 0; return off(false); }
  const [lx, ly] = zipAt(t, Z.u), dx = lx - P.x, dy = ly - ZIP.hang - P.y; if (Math.hypot(dx, dy) > 1.2) { Z.still += dt; if (Z.still > 0.12) return off(false); } else Z.still = 0;
  P.vx = Math.max(-14, Math.min(14, dx / dt)); P.vy = Math.max(-14, Math.min(14, dy / dt)); P.ground = false; P.coyote = 0; P.buffer = 0; P.peakY = P.y; P.face = Math.sign(t.bx - t.x); return true;
}

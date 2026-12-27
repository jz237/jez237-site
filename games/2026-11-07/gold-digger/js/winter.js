// THE FROZEN MINE, the sim half: ice you slide on, eight wrapped gifts a level, snowmen with a good arm, and a great dark
// tree that wants five gifts before it lights. Deterministic like the rest of the sim; winterview.js draws it.
import { T } from './config.js?v=27';
import { tileAt, solidT, standable } from './physics.js?v=27';

export const FROZEN = { levels: ['THE ICE STAIR', 'THE GIFT HALLS', 'THE WINTER HEART', 'THE THRONE OF ICE'], boss: 'king', bossName: 'THE SNOW KING', gifts: 8, tree: 5 };
const D2 = (x, y, X, Y) => (x - X) ** 2 + (y - Y) ** 2;

// h: { add, take, mid, any, rnd } from placeThings
export function placeWinter(W, h) {
  const M = W.M, { add, take, mid, open, any, rnd } = h; let p;
  W.gifts = 0;
  if ((p = take(mid, 5, { main: true, head: 5, fix: true }) || take(mid, 5, { head: 4, fix: true }) || take(mid, 3, { head: 4, fix: true }) || take(mid, 3, { head: 3, fix: true }) || take(open, 2, { head: 3, fix: true }) || take(open, 1, { head: 2, fix: true }))) add('xtree', p.x, p.y);
  for (let i = 0; i < 3 + W.level; i++) if ((p = take(mid, 3, { head: 3, fix: true }) || take(mid, 2, { head: 2, fix: true }) || take(open, 1, { head: 2, fix: true }))) add('snowman', p.x, p.y, { hp: 2, cd: 1 + rnd() * 1.5, face: 1 });
  for (let i = 0, n = 0; i < 40 && n < FROZEN.gifts; i++) if ((p = take(any(), 1, {}) || (i > 30 && take(open, 1, {})))) { add('gift', p.x, p.y, { hue: n % 4, has: ['gold', 'gold', 'dyn', 'gold', 'heart', 'flare', 'gold', 'oil'][n] }); n++; }
  // ice: long flat floors, well away from anything sharp, hot or deep and from the lifts
  const ice = M.ice = new Uint8Array(M.w * M.h), bad = (x, y) => { for (let yy = y - 2; yy <= y + 1; yy++) for (let xx = x - 3; xx <= x + 3; xx++) { const t = tileAt(M, xx, yy); if (t === T.SPIKES || t === T.LAVA || t === T.WATER) return true; } return [M.start, M.exit].some((q) => q && Math.abs(q.x - x) < 4 && Math.abs(q.y - y) < 3); };
  M.iceRuns = []; const lay = (x0, y, w) => { for (let k = 0; k < w; k++) ice[(y - 1) * M.w + x0 + k] = 1; M.iceRuns.push([x0, y, w]); }; let long = null;
  for (let y = 1; y < M.h - 2; y++) for (let x = 1; x < M.w - 1; x++) {
    let n = 0; while (x + n < M.w - 1 && tileAt(M, x + n, y - 1) === T.ROCK && tileAt(M, x + n, y) === T.AIR && tileAt(M, x + n, y + 1) === T.AIR && standable(M, x + n, y) && !bad(x + n, y)) n++;
    if (n > 3 && (!long || n > long[2])) long = [x, y, n];
    if (n >= 6) { const w = Math.min(n - 2, 4 + Math.floor(rnd() * 6)), x0 = x + 1 + Math.floor(rnd() * (n - 1 - w)); if (rnd() < 0.62) lay(x0, y, w); }
    x += n;
  }
  if (!M.iceRuns.length && long) lay(long[0], long[1], Math.min(9, long[2]));
}
// dig a hole in a sheet of ice and the whole sheet cracks
export function crackIce(W, x, y) {
  const M = W.M; if (!M.ice || !M.ice[y * M.w + x]) return false;
  const r = M.iceRuns.find(([x0, y0, w]) => y0 - 1 === y && x >= x0 && x < x0 + w); if (!r) return false; for (let k = 0; k < r[2]; k++) M.ice[y * M.w + r[0] + k] = 0; return r;
}
export const onIce = (M, P) => !!M.ice && M.ice[Math.floor(P.y - 0.3) * M.w + Math.floor(P.x)] === 1 && solidT(M, Math.floor(P.x), Math.floor(P.y - 0.3));

export function stepWinter(W, t, P, dt, api) {
  t.t += dt;
  if (t.k === 'gift') {
    if (t.st !== 'idle' || P.dead || P.inCage || D2(t.x, t.y + 0.4, P.x, P.y + 0.7) > 1.05) return;
    t.st = 'gone'; t.t = 0; W.gifts++; W.tally.gift++; let v = t.has === 'gold' ? 350 + 150 * W.level : 100; v = api.addScore(W, v, t.x, t.y + 0.8); W.purse += v;
    if (t.has === 'dyn') P.dyn = Math.min(P.dynMax, P.dyn + 2); else if (t.has === 'flare') P.flares = Math.min(P.flareMax, P.flares + 2); else if (t.has === 'heart') P.hp = Math.min(P.maxHp, P.hp + 1); else if (t.has === 'oil') P.oil = P.oilMax;
    api.ev(W, 'gift', { x: t.x, y: t.y + 0.4, n: W.gifts, hue: t.hue, has: t.has, v });
    if (W.gifts === FROZEN.gifts) { const b = api.addScore(W, 2500, t.x, t.y + 1.3); W.purse += b; api.ev(W, 'giftall', { x: t.x, y: t.y + 0.5, v: b }); }
  } else if (t.k === 'snowman' && t.st !== 'gone') {
    const dx = P.x - t.x, awake = !P.dead && !P.inCage && Math.abs(dx) < 9 && Math.abs(P.y - t.y) < 2.6; if (awake) t.face = Math.sign(dx) || 1; t.hurtT = Math.max(0, (t.hurtT || 0) - dt);
    if (t.st === 'idle') { if (awake && (t.cd -= dt) <= 0) { t.st = 'wind'; t.t = 0; api.ev(W, 'snowwind', { x: t.x, y: t.y + 1.2 }); } }
    else if (t.st === 'wind' && t.t > 0.55) { t.st = 'idle'; t.t = 0; t.cd = 2.1 - W.level * 0.25; const T0 = 0.35 + Math.abs(dx) * 0.075, x = t.x + t.face * 0.5, y = t.y + 1.35; W.proj.push({ id: W.uid++, x, y, vx: (P.x - x) / T0, vy: (P.y + 0.8 - y) / T0 + 0.5 * 14 * T0, r: 0.24, dmg: 0, grav: 14, kind: 'snow' }); api.ev(W, 'snowthrow', { x, y }); }
  }
}
// a snowball lands: no wound, but it shoves you and the lamp gutters
export function snowHit(W, P, p, api) { P.vx = Math.sign(p.vx || 1) * 6.5; if (P.state === 'climb') P.vx = 0; else if (P.ground) { P.vy = 3.4; P.ground = false; } P.oil = Math.max(Math.min(P.oil, 6), P.oil - 5); W.tally.snowed++; api.ev(W, 'snowhit', { x: p.x, y: p.y }); }
export function snowmanHit(W, t, api, n) {
  if (t.hurtT > 0 && n < 3) return; t.hp -= n; t.hurtT = 0.25;
  if (t.hp > 0) { api.ev(W, 'snowmanhit', { x: t.x, y: t.y + 1 }); return; }
  t.st = 'gone'; t.t = 0; W.tally.snowman++; const v = api.addScore(W, 400, t.x, t.y + 1); W.purse += v; api.ev(W, 'snowmandie', { x: t.x, y: t.y + 0.8, v });
}
export function lightTree(W, t, P, api) {
  if (W.gifts < FROZEN.tree) { api.ev(W, 'treeno', { x: t.x, y: t.y + 2, n: W.gifts }); return; }
  t.st = 'lit'; t.t = 0; W.tally.tree++; const v = api.addScore(W, 3000 + 1000 * W.level, t.x, t.y + 3); W.purse += v; P.hp = P.maxHp; P.oil = P.oilMax; api.ev(W, 'treelit', { x: t.x, y: t.y + 2, v });
}

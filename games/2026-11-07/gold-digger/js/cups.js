// The cup game: a pack rat with a folding table, three tin cups and one nugget. He shows it, shuffles, and you stand at the
// cup you believe in and press USE. Three rounds, each faster and worth more; it costs nothing to play, and one wrong
// guess ends it. Everything is drawn from the state here, so what the eye follows is what the game knows.
export const CUPS = { gap: 0.86, swaps: [4, 6, 9], dur: [0.52, 0.38, 0.27], prize: [300, 700, 1500], show: 1.25, reveal: 1.7 };
const ease = (u) => u * u * (3 - 2 * u);
export const slotX = (t, s) => t.x + (s - 1) * CUPS.gap;
export const cupPrize = (t, d) => Math.round(CUPS.prize[Math.min(2, t.n)] * (1 + 0.25 * d) / 50) * 50;

// where cup i stands now: [offset along the table, toward the viewer, height it is lifted]
export function cupPose(t, i) {
  let x = (t.at[i] - 1) * CUPS.gap, z = -0.1, lift = 0;
  if (t.st === 'mix' && t.si < t.sw.length) {
    const [a, b] = t.sw[t.si], s = t.at[i], u = ease(Math.min(1, t.t / CUPS.dur[t.n]));
    if (s === a || s === b) { const o = s === a ? b : a; x = (s - 1 + (o - s) * u) * CUPS.gap; z = -0.1 + Math.sin(Math.PI * u) * (s === a ? 0.3 : -0.3); }
  }
  if (t.st === 'show' && i === t.ball) lift = 0.36 * Math.sin(Math.PI * Math.min(1, t.t / (CUPS.show - 0.15))) ** 0.6;
  if (t.st === 'reveal') { const up = (t0) => 0.36 * ease(Math.max(0, Math.min(1, (t.t - t0) / 0.2))) * ease(Math.max(0, Math.min(1, (CUPS.reveal - t.t) / 0.2))); if (i === t.guess) lift = up(0); else if (i === t.ball) lift = up(0.65); }
  return [x, z, lift];
}
export function dealCups(W, t, ti, api) {
  t.st = 'show'; t.t = 0; t.si = 0; t.guess = -1; t.ball = ti(3); t.sw = [];
  let last = -1; for (let k = 0; k < CUPS.swaps[t.n]; k++) { let p = ti(3); if (p === last) p = (p + 1 + ti(2)) % 3; last = p; t.sw.push([[0, 1], [1, 2], [0, 2]][p]); }
  api.ev(W, 'cupshow', { x: t.x, y: t.y + 2.2, n: t.n });
}
export function guessCup(W, t, slot, d, api) {
  t.guess = t.at.indexOf(slot); t.st = 'reveal'; t.t = 0; const x = slotX(t, slot), y = t.y + 2.3;
  if (t.guess === t.ball) { const v = cupPrize(t, d), pts = api.addScore(W, v, x, y); W.purse += v; W.stats.gold += v; W.tally.cups++; api.ev(W, 'cupwin', { x, y, v: pts, n: t.n }); }
  else api.ev(W, 'cuplose', { x, y, n: t.n });
}
export function stepCups(W, t, dt, far, api) {
  if (t.st === 'idle' || t.st === 'done') return; t.t += dt;
  if (t.st === 'show') { if (t.t >= CUPS.show) { t.st = 'mix'; t.t = 0; api.ev(W, 'cupswap', { x: t.x, y: t.y + 1, n: t.n }); } return; }
  if (t.st === 'mix') {
    if (t.t < CUPS.dur[t.n]) return; const [a, b] = t.sw[t.si]; t.at = t.at.map((s) => (s === a ? b : s === b ? a : s)); t.t = 0; t.si++;
    if (t.si >= t.sw.length) t.st = 'pick'; else api.ev(W, 'cupswap', { x: t.x, y: t.y + 1, n: t.n }); return;
  }
  if (t.st === 'pick') { if (far || t.t > 25) { t.st = 'idle'; t.t = 0; } return; }   // walked off: he will deal again
  if (t.t >= CUPS.reveal) { const won = t.guess === t.ball; t.t = 0; t.st = 'idle'; if (won) t.n++; if (!won || t.n > 2) { t.st = 'done'; t.all = won; if (won) api.ev(W, 'cupall', { x: t.x, y: t.y + 2.6 }); } }
}

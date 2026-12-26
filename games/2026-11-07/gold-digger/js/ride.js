// The runaway cart: the rules. Three tracks down the mountain, seen from behind. Change track, jump, duck. No drawing in
// here, so a ride can be played out headless (scripts/gold-digger/tests.js does, with the autopilot at the bottom).
export const LANE = 2.1, SEG = 4;                       // metres between tracks, metres per piece of track
export const RIDE = { hearts: 3, jump: 8.4, g: 24, duck: 0.68, coin: 10, gem: 100 };
const mk = (seed) => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export function makeRide({ seed = 1, len = 0, biome = 0 } = {}) {
  const r = mk(seed), o = { seed, len, biome, r, s: 12, v: 0, lane: 0, x: 0, y: 0, vy: 0, duck: 0, inv: 0, hp: RIDE.hearts, coins: 0, gems: 0, crates: 0, gold: 0, bumps: 0, streak: 0, t: 0, over: '', overT: 0, buf: 0, ev: [], items: [], head: 0, segs: [], genS: 44, path: [[0, 0, 0, 0, 0]], ph: [r() * 6, r() * 6, r() * 6], stretch: { cave: false, end: 112 } };
  extend(o); return o;
}
// ---- the line itself: a point, a heading and a slope for every metre
function pathTo(o, n) {
  while (o.path.length <= n) {
    const i = o.path.length, p = o.path[i - 1], soft = Math.min(1, i / 60), yaw = soft * (0.42 * Math.sin(i * 0.0125 + o.ph[0]) + 0.24 * Math.sin(i * 0.029 + o.ph[1])), pit = -0.075 + soft * 0.105 * Math.sin(i * 0.024 + o.ph[2]);
    o.path.push([p[0] + Math.cos(yaw) * Math.cos(pit), p[1] + Math.sin(pit), p[2] - Math.sin(yaw) * Math.cos(pit), yaw, pit]);
  }
}
export function at(o, s) { s = Math.max(0, s); const i = Math.floor(s), f = s - i; pathTo(o, i + 2); const a = o.path[i], b = o.path[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f, a[3] + (b[3] - a[3]) * f, a[4] + (b[4] - a[4]) * f]; }
export function world(o, s, lat, up) { const p = at(o, s); return [p[0] + Math.sin(p[3]) * lat, p[1] + up, p[2] + Math.cos(p[3]) * lat]; }
export const speedAt = (o, s) => o.len ? 14 + 8 * Math.min(1, s / 500) : 14 + 13 * Math.min(1, s / 1500) + 8 * Math.min(1, Math.max(0, s - 1500) / 5000);

const seg = (o, i) => { while (o.segs.length <= i) { const n = o.segs.length, s = n * SEG; if (s >= o.stretch.end) { const cave = !o.stretch.cave; o.stretch = { cave, end: s + SEG * Math.round((cave ? 15 : 22) + o.r() * (cave ? 9 : 14)) }; if (o.len && s > o.len - 130) o.stretch = { cave: false, end: 1e9 }; } o.segs.push({ i: n, cave: o.stretch.cave, mask: 7, v: Math.floor(o.r() * 1e6) }); } return o.segs[i]; };
const put = (o, k, s, lane, more) => o.items.push({ k, s, lane, y: 0.75, ...more });
const line = (o, s, lane, n, gap = 1.7, y) => { for (let i = 0; i < n; i++) put(o, 'coin', s + i * gap, lane, y ? { y: y(i / Math.max(1, n - 1)) } : null); };
const arc = (o, s, lane, v) => line(o, s - v * 0.33, lane, 6, v * 0.132, (f) => 0.7 + Math.sin(f * Math.PI) * 1.45);

function extend(o) {
  if (o.genS >= o.s + 135) return;
  if (o.head > 200) { o.items.splice(0, o.head); o.head = 0; }
  while (o.genS < o.s + 135) {
    seg(o, Math.ceil((o.genS + 60) / SEG));
    const s = o.genS, v = speedAt(o, s), r = o.r, L = () => Math.floor(r() * 3) - 1, a = L(), b = [-1, 0, 1].filter((q) => q !== a), side = b[Math.floor(r() * 2)], cave = seg(o, Math.floor(s / SEG)).cave && seg(o, Math.floor(s / SEG) + 5).cave;
    if (o.len && s > o.len - 34) { o.genS = 1e9; break; }
    let used = v * 1.15; const hard = Math.min(1, s / 700), k = r();
    if (cave && k < 0.62) {                               // out on the bridges: pieces of track are missing
      const i = Math.ceil(s / SEG), all = r() < 0.35 + hard * 0.2, gone = all ? [-1, 0, 1] : r() < 0.4 + hard * 0.4 ? b : [a];
      for (const l of gone) { seg(o, i).mask &= ~(1 << (l + 1)); put(o, 'gap', i * SEG, l, { e: i * SEG + SEG }); }
      if (all) arc(o, i * SEG + SEG / 2, a, v); else { const ok = [-1, 0, 1].filter((l) => !gone.includes(l)); line(o, i * SEG - 2, ok[Math.floor(r() * ok.length)], 5); if (r() < 0.4) put(o, 'gem', i * SEG + SEG / 2, gone[0], { y: 1.75 }); }
      used = SEG + v * 1.05;
    } else if (k < 0.2) line(o, s, a, 7);
    else if (k < 0.3) { line(o, s, a, 4); line(o, s + 9, side, 4); used = 14 + v * 0.7; }
    else if (k < 0.45) { put(o, 'rock', s + 5, a); line(o, s + 1, side, 6); }
    else if (k < 0.58) { for (const l of b) put(o, 'rock', s + 5, l); line(o, s + 1, a, 6); }
    else if (k < 0.70) { put(o, 'beam', s + 5, 9); line(o, s + 0.5, a, 6, 1.7, () => 0.5); }
    else if (k < 0.80) { for (const l of [-1, 0, 1]) put(o, r() < 0.34 ? 'crate' : 'crate', s + 4 + Math.abs(l - a) * 1.2, l); }
    else if (k < 0.90 && s > 220) { for (const l of [-1, 0, 1]) put(o, 'rock', s + 5, l); arc(o, s + 5, a, v); if (r() < 0.5) put(o, 'gem', s + 5, a, { y: 1.9 }); }
    else if (s > 160) { put(o, 'beam', s + 3, 9); const g = v * 0.95; for (const l of b) put(o, 'rock', s + 3 + g, l); line(o, s + g - 1, a, 5); used = g + v * 1.1; }
    else { put(o, 'crate', s + 4, a); line(o, s, side, 5); }
    o.genS = s + Math.max(9, used * (1.22 - 0.26 * hard));
  }
  o.items.sort((p, q) => p.s - q.s);
}
const hit = (o, it) => { o.hp--; o.bumps++; o.inv = 1.5; o.streak = 0; o.v *= 0.62; o.ev.push({ k: 'bump', what: it.k }); if (o.hp <= 0) { o.over = 'crash'; o.ev.push({ k: 'crash' }); } };

// one tick. inp: { left, right, jump, duck } are presses; { hold } keeps you down for as long as it is held
export function stepRide(o, dt, inp = {}) {
  o.t += dt; o.inv = Math.max(0, o.inv - dt); o.buf = Math.max(0, o.buf - dt);
  if (o.over) { o.overT += dt; o.v = Math.max(0, o.v - (o.over === 'crash' ? 22 : 9) * dt); o.s += o.v * dt; o.vy -= RIDE.g * dt; o.y = Math.max(0, o.y + o.vy * dt); return; }
  const want = speedAt(o, o.s); o.v += Math.max(-8, Math.min(o.t < 2.2 ? 8 : 5, (want - o.v) * 2)) * dt;
  if (inp.left && o.lane > -1) { o.lane--; o.ev.push({ k: 'lane' }); } if (inp.right && o.lane < 1) { o.lane++; o.ev.push({ k: 'lane' }); }
  const dx = o.lane * LANE - o.x, m = 13.5 * dt; o.x += Math.max(-m, Math.min(m, dx));
  if (inp.jump) o.buf = 0.14;
  if (o.buf > 0 && o.y <= 0) { o.vy = RIDE.jump; o.y = 0.001; o.buf = 0; o.duck = 0; o.ev.push({ k: 'jump' }); }
  if (inp.duck) { if (o.y > 0.05) o.vy = Math.min(o.vy, -13); if (o.duck <= 0) o.ev.push({ k: 'duck' }); o.duck = RIDE.duck; } else if (inp.hold && o.duck > 0) o.duck = Math.max(o.duck, 0.1); o.duck = Math.max(0, o.duck - dt);
  if (o.y > 0 || o.vy > 0) { o.vy -= RIDE.g * dt; o.y += o.vy * dt; if (o.y <= 0) { o.y = 0; o.ev.push({ k: 'land', v: -o.vy }); o.vy = 0; } }
  o.s += o.v * dt;
  while (o.head < o.items.length && (o.items[o.head].e || o.items[o.head].s) < o.s - 3) o.head++;
  for (let i = o.head; i < o.items.length; i++) {
    const it = o.items[i]; if (it.s > o.s + 1.2) break; if (it.got) continue;
    const ds = it.s - o.s, dl = Math.abs(o.x - it.lane * LANE);
    if (it.k === 'coin' || it.k === 'gem') { if (Math.abs(ds) < 0.95 && dl < 1.15 && Math.abs(o.y + 0.75 - it.y) < 1.15) { it.got = o.t; if (it.k === 'gem') { o.gems++; o.gold += RIDE.gem; } else { o.coins++; o.gold += RIDE.coin; o.streak++; } o.ev.push({ k: it.k, s: it.s, lane: it.lane, y: it.y, n: o.streak }); } }
    else if (it.k === 'gap') { if (o.s > it.s + 0.55 && o.s < it.e - 0.35 && dl < 1.0 && o.y <= 0 && o.inv <= 0) { it.got = o.t; hit(o, it); o.vy = 8.6; o.y = 0.01; } }
    else if (ds < 0.75 && ds > -0.6) {
      if (it.k === 'crate') { if (dl < 1.2 && o.y < 0.8) { it.got = o.t; o.crates++; o.gold += RIDE.coin * 3; o.ev.push({ k: 'crate', s: it.s, lane: it.lane }); } }
      else if (it.k === 'rock') { if (dl < 1.2 && o.y < 0.62 && o.inv <= 0) { it.got = o.t; hit(o, it); } }
      else if (it.k === 'beam') { if (o.duck <= 0 && o.inv <= 0 && Math.abs(ds) < 0.3) { it.got = o.t; hit(o, it); } }
    }
  }
  if (!o.over && o.len && o.s >= o.len - 26) { o.over = 'station'; o.ev.push({ k: 'station' }); }
  extend(o);
}
// ---- a driver: used by the AI playthrough and the tests
export function drive(o) {
  if (o.over) return {}; const v = Math.max(10, o.v), out = {}, look = v, near = []; for (let i = o.head; i < o.items.length && o.items[i].s < o.s + look; i++) { const it = o.items[i]; if (!it.got && (it.e || it.s) > o.s - 0.2) near.push(it); }
  const cost = [-1, 0, 1].map((l) => { let c = Math.abs(l - o.lane) * 6; for (const it of near) { const mine = it.lane === l; if (!mine) continue; const w = 1.4 - (it.s - o.s) / look; if (it.k === 'rock') c += 60 * w; else if (it.k === 'gap') c += 60 * w; else if (it.k === 'coin') c -= 3; else if (it.k === 'gem') c -= 12; else if (it.k === 'crate') c -= 7; } return c; });
  const best = cost.indexOf(Math.min(...cost)) - 1; if (cost[best + 1] < cost[o.lane + 1] - 4 && Math.abs(o.x - o.lane * LANE) < 0.3) { if (best < o.lane) out.left = true; else out.right = true; }
  const lane = o.lane + (out.left ? -1 : out.right ? 1 : 0);
  for (const it of near) { const d = it.s - o.s; if (it.k === 'beam' && d < v * 0.26 && d > -0.3 && o.duck < 0.12) out.duck = true; if (o.y <= 0 && it.lane === lane && ((it.k === 'rock' && d < v * 0.24 && d > 0) || (it.k === 'gap' && d < v * 0.10 + 0.4 && d > -0.4))) out.jump = true; }
  return out;
}

// The sights: should I shoot this? Four signs round what the pilot looks at, a wedge over the piece to hit, and the mark a shot leaves.
// What a thing is, game/signs.js knows; here it is only drawn. Shape says what to do, colour whose it is, the word why.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp } from '../core/noise.js';
import { h } from './dom.js';
import { CHOIR, GILDED } from './lore.js';
import { PLAIN, FIRE } from '../game/signs-say.js';
import { digs } from '../world/dig.js';
const TAU = Math.PI * 2, IVORY = '#fbf1dd', GOLD = '#ffc978', RED = '#ff6a48', INK = '#06040a', HAIR = 'rgba(255,246,232,.5)';
export const TINT = { foe: '#ff8660', task: '#ffd36b', shut: '#bcd9ee', spare: '#ffffff', none: '#e6dcc8' };
const V = new THREE.Vector3(), V2 = new THREE.Vector3(), TP = new THREE.Vector3(), TQ = new THREE.Vector3(), TV = new THREE.Vector3(), GA = new THREE.Vector3(), GD = new THREE.Vector3();

// The signs themselves, on any canvas: the flight display and the page "What to shoot" share them.
// Whatever is straight lies on whole pixels of the screen, so it is as sharp at a scale of 1.25 as at 2
export function createMarks(c) {
  let u = 1, K = 1, T = 3, E = 1.5; const boxes = new Float64Array(64); let n = 0;
  const M = { fit(unit, k) { u = unit; K = k; T = Math.max(2, Math.round(2.7 * u * clamp(k, .74, 1.3))) / u; E = Math.max(1, Math.round(1.4 * u)) / u; } }, snap = v => Math.round(v * u) / u;
  const bar = (x0, y0, x1, y1) => { if (x1 - x0 < .01 || y1 - y0 < .01) return; boxes[n++] = x0; boxes[n++] = y0; boxes[n++] = x1 - x0; boxes[n++] = y1 - y0; };
  // All bars of one sign at once: a dark edge, the colour, and a pale hair along the middle
  function ink(col, a, hair = true) { const g = c.globalAlpha, t = 1 / u, lay = (o, f) => { c.beginPath(); for (let i = 0; i < n; i += 4) { const w = boxes[i + 2], k = boxes[i + 3]; if (o >= 0) c.rect(boxes[i] - o, boxes[i + 1] - o, w + 2 * o, k + 2 * o); else if (w > k) c.rect(boxes[i] + t, boxes[i + 1] + mid(k), w - 2 * t, t); else c.rect(boxes[i] + mid(w), boxes[i + 1] + t, t, k - 2 * t); } c.fillStyle = f; c.fill(); }, mid = w => Math.floor(w * u / 2) / u; c.globalAlpha = g * a * .72; lay(E, INK); c.globalAlpha = g * a; lay(0, col); if (hair && T * u > 2.5) lay(-1, HAIR); c.globalAlpha = g; n = 0; }
  // A path that is not straight: the same dark edge
  function line(col, w, a, join = 'miter') { const g = c.globalAlpha; c.lineJoin = join; c.lineCap = 'butt'; c.globalAlpha = g * a * .72; c.strokeStyle = INK; c.lineWidth = w + 2 * E; c.stroke(); c.globalAlpha = g * a; c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.globalAlpha = g; c.lineJoin = c.lineCap = 'round'; }
  // m 0: two flat bars, shut. m 1: four corners, shoot. Between: the bars part and bend. turn: there is a way round it
  M.frame = (x, y, r, m, col, a = 1, turn = 0) => {
    x = snap(x); y = snap(y); r = snap(r); const L = Math.max(r * .38, Math.min(r, 6 * K)) + T / 2, x0 = snap(lerp(r * .64, r, m)), x1 = snap(lerp(0, r - L, m)), v = snap(L * m), t = y - r, b = y + r;
    if (x1 <= 0) { bar(x - x0, t, x + x0, t + T); bar(x - x0, b - T, x + x0, b); } else for (const k of [t, b - T]) { bar(x - x0, k, x - x1, k + T); bar(x + x1, k, x + x0, k + T); }
    if (v > T) if (v >= r - .5) for (const k of [x - r, x + r - T]) bar(k, t + T, k + T, b - T); else for (const k of [x - r, x + r - T]) { bar(k, t + T, k + T, t + v); bar(k, b - v, k + T, b - T); }
    ink(col, a); const w = a * turn * (1 - m); if (w > .02) for (const s of [-1, 1]) { const q = 7.5 * K, X = x + s * (r + 1); c.beginPath(); c.moveTo(X - s * q, y - q * 1.15); c.lineTo(X, y); c.lineTo(X - s * q, y + q * 1.15); line(col, T, w); }
  };
  // A dart has it: from the corners thin lines of its colour run towards each other, and meet when it holds
  M.hold = (x, y, r, k, col, a, whole) => { x = snap(x); y = snap(y); r = snap(r); const L = Math.max(r * .38, Math.min(r, 6 * K)) + T / 2 + E, i = whole ? r : snap(r - L), j = snap(i * (1 - k)), t = Math.max(1, Math.floor(1.1 * u)) / u, o = snap((T - t) / 2); if (i - j < .5) return; for (const s of [y - r + o, y + r - o - t]) { bar(x - i, s, x - j, s + t); bar(x + j, s, x + i, s + t); } for (const s of [x - r + o, x + r - o - t]) { bar(s, y - i, s + t, y - j); bar(s, y + j, s + t, y + i); } ink(col, a * .8, false); };
  M.dot = (x, y, col, a = 1, r = 3.3 * K) => { const g = c.globalAlpha; c.globalAlpha = g * a * .78; c.beginPath(); c.arc(x, y, r + E, 0, TAU); c.fillStyle = INK; c.fill(); c.globalAlpha = g * a; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = col; c.fill(); c.globalAlpha = g; };
  // Not now: two upright bars, as on the key that makes a song wait. No use: one level dash, and nothing else. Neither can be taken for the other, not even small and grey
  M.shut = (x, y, a = 1, k = 1) => { const t = Math.max(1, Math.round(T * u * .9)) / u, i = snap(6 * K * k), q = snap(10 * K * k); x = snap(x); y = snap(y); bar(x - i - t, y - q, x - i, y + q); bar(x + i, y - q, x + i + t, y + q); ink(TINT.shut, a, false); };
  M.dash = (x, y, a = 1, k = 1) => { const t = Math.round(T * u) / u, w = snap(12 * K * k); x = snap(x); y = snap(y - t / 2); bar(x - w, y, x + w, y + t); ink(TINT.none, a, false); };
  M.leave = (x, y, a = 1, k = 1) => { const r = 23 * K * k, q = r * Math.SQRT1_2; c.beginPath(); c.arc(x, y, r, 0, TAU); c.moveTo(x - q, y + q); c.lineTo(x + q, y - q); line(TINT.spare, Math.max(2, 3.1 * K), a); };
  // at: the way its point looks, down if nothing is said
  M.wedge = (x, y, col, a = 1, at = Math.PI / 2, k = 1) => { const s = 7.5 * K * k, p = Math.cos(at), q = Math.sin(at); c.beginPath(); c.moveTo(x + p * s * .72, y + q * s * .72); c.lineTo(x - p * s * .72 - q * s, y - q * s * .72 + p * s); c.lineTo(x - p * s * .72 + q * s, y - q * s * .72 - p * s); c.closePath(); const g = c.globalAlpha; c.lineJoin = 'round'; c.globalAlpha = g * a * .78; c.strokeStyle = c.fillStyle = INK; c.lineWidth = 2 * E + 1; c.stroke(); c.fill(); c.globalAlpha = g * a; c.fillStyle = col; c.fill(); c.globalAlpha = g; };
  M.cross = (x, y, a0, l, col, w, a) => { c.beginPath(); for (let i = 0; i < 4; i++) { const p = i & 1 ? 1 : -1, q = i & 2 ? 1 : -1; c.moveTo(x + p * a0 * Math.SQRT1_2, y + q * a0 * Math.SQRT1_2); c.lineTo(x + p * (a0 + l) * Math.SQRT1_2, y + q * (a0 + l) * Math.SQRT1_2); } line(col, w, a); };
  M.ring = (x, y, r, col, w, a) => { c.beginPath(); c.arc(x, y, r, 0, TAU); line(col, w, a); };
  M.glance = (x, y, k, a) => { c.beginPath(); c.moveTo(x + 9 * K + 13 * K * k, y - 12 * K - 8 * K * k); c.lineTo(x + 24 * K + 17 * K * k, y - 22 * K - 11 * K * k); line('#fff', Math.max(1.4, 1.8 * K), a); };
  // How much is left of something, v of 1, from x on over w
  M.meter = (x, y, w, v, col, a) => { const t = Math.max(1, Math.round(3.2 * u * clamp(K, .8, 1.2))) / u; x = snap(x); y = snap(y); w = snap(w); const g = c.globalAlpha; c.globalAlpha = g * a * .66; c.fillStyle = INK; c.fillRect(x - E, y - E, w + 2 * E, t + 2 * E); c.globalAlpha = g * a; c.fillStyle = col; c.fillRect(x, y, Math.max(1 / u, snap(w * v)), t); c.globalAlpha = g; };
  // Three small teeth: this lamp digs, and the rock is near enough
  M.teeth = (x, y, col, a) => { const s = 3.6 * K; c.beginPath(); for (let i = -1; i < 2; i++) { const q = x + i * s * 2.3; c.moveTo(q - s, y + 12 * K); c.lineTo(q + s, y + 12 * K); c.lineTo(q, y + 12 * K + s * 1.5); c.closePath(); } const g = c.globalAlpha; c.globalAlpha = g * a * .66; c.strokeStyle = INK; c.lineWidth = 2 * E; c.stroke(); c.globalAlpha = g * a; c.fillStyle = col; c.fill(); c.globalAlpha = g; };
  // The plain sights of the first lamp, for the page
  M.hairs = (x, y, a = 1) => { const t = Math.max(1, Math.round(1.6 * u)) / u, q = snap(t / 2), i = snap(9 * K), o = snap(16 * K); x = snap(x); y = snap(y); bar(x - o, y - q, x - i, y - q + t); bar(x + i, y - q, x + o, y - q + t); bar(x - q, y - o, x - q + t, y - i); bar(x - q, y + i, x - q + t, y + o); ink(IVORY, a, false); };
  return M;
}

// ---- in flight ----
// What a shot has done, how long its mark stands, and which of two at once is worth seeing
const LIFE = { hurt: .18, broken: .36, worked: .34, away: .3, nothing: .3, wrong: .6 }, WORTH = { broken: 6, worked: 5, wrong: 4, hurt: 3, away: 2, nothing: 1 }, LONG = 170, BOLT = .28 /* as wide as a shot is when it meets something */, LOOK = .35, TIMES = 3, STRAIGHT = /^(pulse|prism|auger|tidebow)$/;
export function createSights(G, tools) {
  const { c, word, toScreen } = tools, S = G.save.settings, P1 = {}, P2 = {}, M = createMarks(c), vel = new WeakMap(), mark = { t: 9, ans: 'hurt' }, warm = { fire: 0, shut: 0, none: 0, spare: 0, dig: 0 };
  let K = 1, R = 100, W = 1, H = 1, target = null, sees = PLAIN, on = false, off = 9, go = false, tgtK = 0, morph = 1, r0 = 0, clock = 0, scanT = 0, scanned = null, behind = null, body = PLAIN, tickT = 0, wrongT = 9, tell = null, tellT = 0, dirty = false, box = { l: 0, t: 0, r: 0, b: 0, up: false }, spot = { x: 0, y: 0, up: false }, veil = 1, lastFoe = null, lastShut = false, high = false; const soft = [], stand = new Float64Array(24); let stood = 0;
  const kindOf = () => G.weapons.list?.[G.weapons.primary]?.id || 'pulse', signOf = (t, k) => G.signs ? G.signs.of(t, k) : t.prop ? PLAIN : FIRE, chimeOf = t => t.kind === 'chime' ? G.director.chimes?.[t.i] : null;
  // The first solid thing along d between `from` and len: no shot passes it. The walk of a bolt, and small steps over the last metres: there a warden's own body stands before its part
  function solid(a, d, len, from) { if (!G.colliders.length || len <= from) return -1; for (let s = from; s < len;) { s = Math.min(len, s + (len - s > 5.6 ? 1.6 : .4)); TP.copy(a).addScaledVector(d, s); TQ.copy(TP); TV.copy(d); G.solid(TP, .2, TV); if (TP.distanceToSquared(TQ) > 1e-5) return s; } return -1; }
  // The same from the guns, which hang a little under the eye: to a ball of radius r that the eye's line d enters after e metres, and no further
  function before(d, e, r, slack) { const P = G.player, low = /^(prism|auger)$/.test(kindOf()); GA.copy(P.pos).addScaledVector(P.up, low ? -.95 : -.59).addScaledVector(d, low ? 1.35 : 1.45); GD.copy(P.pos).addScaledVector(d, e + r * .4).sub(GA); const l = GD.length(); return solid(GA, GD.divideScalar(l || 1), l - r * .4 - slack, 0); }
  // Can a shot reach it from here? Asked eight times a second at most, and only for what would be marked
  function open(t, q, d = q.d, shut = false) { /* what is shut may lie within a body that is shut as well: there its own frame tells more */
    if (clock < q.at) return q.open; const o = G.player.pos, r = t.radius || 1, L = d; q.at = clock + .125; V2.subVectors(t.pos, o).divideScalar(L || 1); q.open = (G.world.clear(o, t.pos, 0) || (G.world.raycast(o, V2, L) + 1 || 1e9) > L - r) && before(V2, L - r, r, t.kind === 'chime' ? 3.6 + r * .1 : shut ? .6 + r * .1 : BOLT) < 0; return q.open;
  }
  const known = t => { let q = vel.get(t); if (!q) vel.set(t, q = { p: t.pos.clone(), v: new THREE.Vector3(), d: 1, at: 0, open: true, n: 0 }); return q; };
  // What the pilot looks at: first what the shot will really meet, then what is nearest to the sights, things worth a shot before the others
  function find(dt) {
    clock += G.rawDt || 0; const P = G.player, o = P.pos, f = P.fwd, kind = kindOf(), hit = G.weapons.aimTarget; let best = null, bq = null, bs = 1e9, sign = PLAIN, edge0 = 9;
    if ((scanT -= G.rawDt || 0) <= 0 || hit !== scanned && scanT < .08) { scanT = .125; scanned = hit; behind = null; const e = hit ? G.weapons.aimDist : -1; let s = e > 0 ? before(f, e, hit.radius || 1, hit.kind === 'chime' ? 1 : BOLT) : -1; if (s >= 0) behind = hit; /* something solid stands before what the sights rest on */ else s = solid(o, f, Math.min(LONG, P.aim(LONG)), Math.max(1.2, e - BOLT)); body = PLAIN; if (s >= 0 && G.signs?.body) body = G.signs.body(TQ) || PLAIN; choose(kind); }
    const A = G.targets, Z = G.wardens?.asleep, n = A.length; for (let i = n + (Z?.length || 0); i-- > 0;) { // Z: places of a warden whose time has not come, only to be looked at
      const t = i < n ? A[i] : Z[i - n]; if (i < n && !t.alive || !t.pos) continue; V.subVectors(t.pos, o); const d = V.length(); if (d > LONG || d < 1) continue; const s = V.dot(f) / d; if (s < .94 && t !== hit) continue; const r = t.radius || 1, edge = Math.acos(Math.min(1, s)) - Math.atan(r / d), met = t === hit && t !== behind && (G.weapons.aimDist >= 0 || open(t, known(t), d)); if (edge > .2 && !met) continue;
      const g = signOf(t, kind); if (g.s === 'plain') continue; const q = known(t); q.d = d; if (dt > .0005) { if (G.time - q.n < .2) { V2.subVectors(t.pos, q.p).divideScalar(dt); if (V2.lengthSq() < 4e4) q.v.lerp(V2, 1 - Math.exp(-9 * dt)); } q.p.copy(t.pos); q.n = G.time; }
      const shy = g.s === 'none' || g.s === 'spare'; if (shy && edge > .03) continue; const score = met ? -9 : Math.max(0, edge) + (g.s === 'fire' ? 0 : g.s === 'shut' ? .035 : .05) + d * 1e-4 - (t === target ? .012 : 0) + Math.acos(Math.min(1, s)) * .15;
      if (score < bs && (met || q.open || clock >= q.at)) { if (!met && !open(t, q, d, g.s === 'shut')) continue; bs = score; best = t; bq = q; sign = g; edge0 = met ? -1 : edge; }
    }
    // a great body that is no target, or a stone that lies before everything in the sights
    if (body.s !== 'plain' && (!best || best === behind && !(sign.s === 'shut' && body.s === 'shut') || edge0 > .004 && best !== hit)) { best = null; sign = body; edge0 = -1; }
    if (best !== target) { target = best; tgtK = 0; r0 = 0; } const was = sees; sees = sign; off = edge0; on = edge0 < .02 && !(best && best === behind && sign.s === 'fire'); // on: a shot now would meet it
    if (best && best === lastFoe && lastShut && sign.s === 'fire' && tickT <= 0 && !G.demo) { tickT = .5; G.audio.play('ui-move', { gain: .4, rate: 1.3 }); } if (best) { if (best !== lastFoe || was.s !== sign.s && tgtK === 0) morph = sign.s === 'fire' ? 1 : 0; lastFoe = best; lastShut = sign.s === 'shut'; } tickT -= dt;
    if (sign.s === 'spare') wrongT = 0; else wrongT += G.rawDt || 0;
  }
  // The pieces that wear the wedge: the few nearest to the sights that a shot can reach
  function choose(kind) {
    soft.length = 0; const P = G.player, most = G.input.touch.active ? 3 : 4; for (const t of G.targets) { if (!t.alive || !t.weak || !t.pos) continue; V.subVectors(t.pos, P.pos); const d = V.length(); if (d > 90 || d < 1 || V.dot(P.fwd) < d * .35 || signOf(t, kind).s !== 'fire') continue; const q = known(t); q.d = d; q.k = 1 - V.dot(P.fwd) / d + d * .002; let i = soft.length; while (i > 0 && known(soft[i - 1]).k > q.k) i--; soft.splice(i, 0, t); if (soft.length > 8) soft.length = 8; }
    for (let i = 0, k = 0; i < soft.length;) { if (k < most && open(soft[i], known(soft[i]))) { k++; i++; } else soft.splice(i, 1); }
  }
  // ---- words: they wait a third of a second, come the first three times for each kind and state, and after that only when a shot was turned away
  const slot = () => ({ key: '', text: '', t: 0, a: 0, gone: 0, up: false, told: false, ask: 0 }), here = slot(), there = slot();
  const keyOf = (t, s) => s.word ? 'sg-' + (t ? chimeOf(t)?.kind || t.type || (t.boss ? G.wardens.current?.kind || 'warden' : t.kind) : 'body') + '-' + s.word : '';
  function speak(q, key, text, dt, allowed) {
    if (!key) { q.gone += dt; if (q.gone > .5) q.key = ''; q.up = false; } else { if (key !== q.key) { q.key = key; q.t = 0; q.told = false; q.a = 0; q.up = false; } q.text = text; q.gone = 0; q.t += dt; }
    const seen = G.save.progress.seen ||= {}, mode = S.signWords, n = +seen[q.key] || 0; q.ask -= dt; if (key && !q.up) q.up = allowed && mode !== 'never' && q.t > LOOK && (mode === 'always' || !G.demo && n < TIMES || q.ask > 0); if (q.ask > 0 && key && mode !== 'never' && allowed) q.up = true; if (!allowed || mode === 'never') q.up = false;
    q.a = damp(q.a, q.up ? 1 : 0, q.up ? 16 : 11, dt); if (q.up && !q.told && q.a > .9 && q.t > LOOK + .6) { q.told = true; if (!G.demo && n < TIMES) { seen[q.key] = n + 1; dirty = true; } }
  }
  G.events.on('state', e => { if (dirty && e.state !== 'play') { dirty = false; G.save.write(); } });
  G.events.on('answer', e => {
    if (!LIFE[e.ans]) return; if (mark.t < .1 && WORTH[e.ans] < WORTH[mark.ans]) return; if (mark.ans !== e.ans || mark.t > .05) mark.t = 0; mark.ans = e.ans; const no = e.ans === 'away' || e.ans === 'nothing' || e.ans === 'wrong'; if (!no || !e.sign?.word || e.target && e.target === target && e.sign.s === 'fire') return;
    if (e.ans === 'wrong') wrongT = 0; if (e.sign.word === sees.word) { here.ask = 1.4; tellT = 0; } else { tell = e.sign; tellT = e.ans === 'wrong' ? 1.5 : 1.1; }
  });
  // ---- drawing
  const px = (r, z) => r * H * .5 / Math.tan(G.gfx.camera.fov * Math.PI / 360) / z, size = () => Math.max(13, 17 * K);
  function frame(cx, cy, dt, quiet) {
    const lock = G.weapons.lockTarget, full = clamp(G.weapons.lock ?? 1), dart = () => tools.css(G.weapons.alts[G.weapons.secondary]?.color, .2); box.up = false;
    if (lock?.pos && lock.alive !== false && lock !== target) { toScreen(lock.pos, P2); if (P2.z > 1) M.hold(P2.x, P2.y, 9 * K, full, dart(), 1, true); } // somewhere else: a small square is enough
    const s = sees.s, shown = target && (s === 'fire' || s === 'shut'); speak(here, keyOf(target, sees), sees.word, dt, !quiet && !(tellT > 0) /* one word at a time */); if (!shown) { tgtK = 0; return; } toScreen(target.pos, P1); if (P1.z < 1) { /* so large and near that its middle lies behind the glass */ if (!on) return; P1.x = cx; P1.y = cy; P1.z = 1; }
    tgtK = damp(tgtK, 1, 15, dt); morph += clamp((s === 'fire' ? 1 : 0) - morph, -dt / .12, dt / .12); const real = px((target.radius || 1.5) * 1.12, P1.z), want = clamp(real, 17 * K, R * .66); if (Math.abs(want - r0) > .8) r0 = want; const r = r0 + (1 - tgtK) * 10 * K, give = Math.max(0, real - want);
    // Of something larger than the frame, the frame holds the part the sights rest on
    let x = P1.x, y = P1.y; if (give) { x += clamp(cx - x, -give, give); y += clamp(cy - y, -give, give); } const mine = lock === target, col = s === 'shut' ? TINT.shut : TINT[sees.who] || TINT.foe;
    M.frame(x, y, r, morph, col, tgtK, sees.turn ? 1 : 0); if (mine && morph > .9) M.hold(x, y, r, full, dart(), tgtK); if (target.weak && s === 'fire') M.wedge(x, y - r - 3 * K, col, tgtK, Math.PI / 2, .9);
    // Its name, its hull (of a chime: how far it has come) and the word. Below it, or above where the numbers of the ship or the foot of the screen are
    const big = K > .8, f = size(), known = target.type && target.type !== 'mote' && P1.z < 95 ? CHOIR[target.type]?.[0] : '', name = known && GILDED[target.affix] ? GILDED[target.affix][0] + ' ' + known.toLowerCase() : known, hp = target.hp ?? target.health, mx = target.hpMax ?? target.maxHp ?? target.healthMax ?? target.max, ch = chimeOf(target), done = ch && ch.state !== 'singing' ? clamp(ch.site?.progress ?? ch.charge ?? 0) : 0, bar = done > .01 || s === 'fire' && hp > 0 && mx > 1 && !target.boss, said = here.a > .02 && here.text, both = big && name && said, ward = bar && target.ward > 0 ? clamp(target.ward / (target.wardMax || target.ward)) : 0, half = f * .27 * Math.max(name ? name.length : 0, said ? said.length : 0) + 4, rows = (name || said ? f * .98 : 0) + (bar ? 9 * K + 3 : 0) + (both ? f * 1.06 : 0);
    const foot = y + r, clash = foot + rows > cy + R * .5 && foot < cy + R * 1.06 && Math.abs(x - cx) + half > R * .74 && Math.abs(x - cx) - half < R * 1.62, mid = Math.abs(x - cx) < half + 14 * K && foot < cy + 20 * K && foot + rows > cy - 16 * K /* never over the sights themselves */, top = y - r - rows - (target.weak ? 12 * K : 0), write = name || said, over = Math.abs(x - cx) < half + 14 * K && y - r > cy - 16 * K && top < cy + 16 * K /* nor there from above */, off = foot + rows > H - 12 * K, low = clash || off || write && tools.taken(x - half, foot + f * .3, x + half, foot + rows + (high ? 10 * K : 0)), up = high = low && (off || !(write && (over || tools.taken(x - half, top, x + half, y - r)))) /* above, where it would lie over other writing or a button, unless it does so there too */; let ty = up ? top + f * .3 : (mid ? Math.max(foot, cy + 20 * K) : foot) + f * .92; const first = ty;
    const say = (t, a, tint = IVORY) => { word(t, x, ty, f, tint, 'center', a * tgtK); ty += f * 1.1; }; if (name && (both || !said)) say(name, .84, target.elite ? GOLD : IVORY); else if (name) say(name, .84 * clamp(1 - here.a * 2), target.elite ? GOLD : IVORY), ty -= f * 1.1; if (said && !both) say(said, name ? clamp(here.a * 2 - 1) : here.a); /* one goes, then the other comes */
    if (bar) { if (!name && !said) ty -= f * .2; ty -= f * (ward ? .02 : .1); const w = clamp(r * .82, 15, 40); M.meter(x - w, ty, 2 * w, done || clamp(hp / mx), ch ? TINT.task : TINT.foe, tgtK); if (ward) M.meter(x - w, ty - 5.5 * Math.max(.8, K), 2 * w, ward, '#cfe6f6', tgtK); ty += f * .98; } if (both) say(said, here.a);
    const wide = Math.max(r + 8 * K, name || said ? half : 0); box.up = true; box.l = x - wide; box.r = x + wide; box.t = (up ? first - f * .6 : y - r) - 9 * K; box.b = (up ? foot : ty - f * .3) + 7 * K;
    // Where it will be when the shot arrives
    const q = vel.get(target), w = G.weapons.list?.[G.weapons.primary], sp = w?.speed || 0; if (s === 'fire' && q && sp > 20 && q.v.lengthSq() > 9) { V.copy(target.pos).addScaledVector(q.v, Math.min(1.4, q.d / sp)); toScreen(V, P2); if (P2.z > 1 && Math.hypot(P2.x - P1.x, P2.y - P1.y) > 5 && V.distanceTo(target.pos) > (target.radius || 1) * .6 /* else a shot at its middle meets it anyhow */) { const at = Math.hypot(P2.x - cx, P2.y - cy) < 13 * K; on ||= at; c.beginPath(); c.moveTo(P1.x, P1.y); c.lineTo(P2.x, P2.y); c.setLineDash([1, 5]); c.strokeStyle = 'rgba(255,236,205,.5)'; c.lineWidth = 1.2; c.stroke(); c.setLineDash([]); M.ring(P2.x, P2.y, 4.5 * K, at ? '#fff' : col, 1.6, 1); if (at) { c.fillStyle = '#fff'; c.fill(); } } }
  }
  // The wedges: over each soft piece, and where the work is when this is not the place for a shot
  function wedges(cx, cy, dt, quiet) {
    const t = target, s = sees.s; let lead = null, ld = 1e9, hint = null; stood = 0; spot.up = false; if (t && s !== 'fire' && s !== 'plain') { hint = t.instead ?? chimeOf(t)?.site?.instead?.(); if (typeof hint === 'function') hint = hint.call(t); if (hint?.alive === false) hint = null; if (hint?.pos && soft.includes(hint)) hint = null; }
    const put = (p, r, col, far, who) => { toScreen(p, P1); let x = P1.x, y = P1.y - clamp(px(r * 1.1, Math.max(1, P1.z)), 5 * K, H * .3) - 8 * K; const out = P1.z < 1 || x < 20 || x > W - 20 || y < 46 || y > H - 20; if (out) { if (!far || G.director.objective?.pos?.distanceTo(p) < 8) return; /* the lantern at the rim points there already */ const l = Math.hypot(P1.dx, P1.dy) || 1, a = Math.atan2(P1.dy / l, P1.dx / l); M.wedge(cx + Math.cos(a) * R * 1.22, cy + Math.sin(a) * R * 1.22, col, 1, a); return; } if (!far && s === 'fire' && box.up && x > box.l && x < box.r && y > box.t && y < box.b) return; /* one sign at a time */ for (let i = 0; i < stood; i += 2) if (Math.hypot(x - stand[i], y - stand[i + 1]) < 15 * Math.max(.8, K)) return; /* two in one place are one */ stand[stood++] = x; stand[stood++] = y; M.wedge(x, y, col, 1); if (far) { spot.up = true; spot.x = x; spot.y = y + 12 * K; } const d = Math.hypot(x - cx, y - cy); if (who && d < R * 1.5 && d < ld) { ld = d; lead = who; P2.x = x; P2.y = y - 9 * K; } };
    if (hint) { const p = hint.pos || hint, g = hint.pos && signOf(hint, kindOf()); if (Number.isFinite(p.x)) put(p, hint.radius || .6, g?.s === 'fire' ? TINT[g.who] : t.type || t.boss ? TINT.foe : TINT.task, true, g?.s === 'fire' ? hint : null); }
    for (const e of soft) { if (!e.alive || e === t && s === 'fire') continue; const g = signOf(e, kindOf()); if (g.s === 'fire') put(e.pos, e.radius || 1, TINT[g.who] || TINT.foe, false, e); }
    const g = lead && signOf(lead, kindOf()); speak(there, g && (!here.up || s !== 'fire') ? keyOf(lead, g) : '', g?.word || '', dt, !quiet); if (lead && there.a > .02) word(there.text, P2.x, P2.y - size() * .7, size(), IVORY, 'center', there.a);
  }
  // The middle: what a shot would do that left now, and under it the word if nothing stands round the thing itself
  function middle(cx, cy, dt, quiet) {
    go = !!target && sees.s === 'fire' && target !== behind && wrongT > .3 && (on || off < (go ? .13 : STRAIGHT.test(kindOf()) ? .04 : .1)); /* begun when a shot would meet it, kept up while it is near */
    const s = on ? sees.s : 'plain', calm = G.demo; for (const k of ['fire', 'shut', 'none', 'spare']) warm[k] = damp(warm[k], s === k && !(calm && (k === 'none' || k === 'spare')) ? 1 : 0, 20, dt); warm.dig = damp(warm.dig, s === 'plain' && digs(G) ? 1 : 0, 14, dt);
    // while a shot is answered with the sign that stands there already, the answer is that sign, grown and falling back into place
    const rest = k => warm[k] * (mark.ans === SAME[k] ? 1 - fresh() : 1);
    if (S.crosshair !== false) { if (warm.fire > .02) M.dot(cx, cy, TINT[sees.who] || TINT.foe, warm.fire); if (warm.shut > .02) M.shut(cx, cy, rest('shut')); if (warm.none > .02) M.dash(cx, cy, rest('none')); if (warm.spare > .02) M.leave(cx, cy, rest('spare')); if (warm.dig > .02) M.teeth(cx, cy, IVORY, warm.dig * .85); }
    const own = !box.up && sees.s !== 'plain' && sees.s !== 'fire', a = own ? here.a : 0, f = size(), y = cy + (sees.s === 'spare' || wrongT < .6 ? 23 * K + f * 1.06 : 15 * K + f * 1.14); tellT -= dt; if (sees.s !== 'plain') tellT = 0; /* what was said of the last thing is not said over the next */ if (a > .02 && !calm) word(here.text, cx, y, f, IVORY, 'center', a); else if (tell && tellT > 0 && !quiet && !calm && S.signWords !== 'never') word(tell.word, cx, tell.s === 'shut' ? cy + 20 * K + f : y, f, IVORY, 'center', clamp(tellT * 4));
  }
  // What the last shot did
  const SAME = { shut: 'away', none: 'nothing', spare: 'wrong' }, fresh = () => clamp((1 - mark.t / LIFE[mark.ans]) * 2.2), back = q => 1 + .5 * (1 - q) * (1 - q);
  function answers(cx, cy, dt) {
    mark.t += dt; const L = LIFE[mark.ans], k = 1 - mark.t / L; if (!(k > 0)) return; const q = 1 - k, a = Math.min(1, k * 2.2);
    switch (mark.ans) {
      case 'hurt': M.cross(cx, cy, 11 * K + q * 3 * K, 9 * K, '#fff', Math.max(1.6, 2.1 * K), a); break;
      case 'broken': M.cross(cx, cy, 13 * K + q * 8 * K, 12 * K, TINT.task, Math.max(2, 2.7 * K), a); M.ring(cx, cy, (19 + q * 20) * K, TINT.task, Math.max(1.3, 1.6 * K), a * .85); break;
      case 'worked': { const i = clamp(q * 4); M.frame(cx, cy, lerp(34, 21, i * (2 - i)) * K, 1, TINT.task, a); M.dot(cx, cy, TINT.task, a); break; }
      case 'away': M.shut(cx, cy, a, back(q)); M.glance(cx, cy, q, a); break;
      case 'nothing': M.dash(cx, cy, a, back(q)); break;
      case 'wrong': M.leave(cx, cy, a, 1 + .25 * Math.max(0, 1 - q * 4) ** 2); break;
    }
  }
  return {
    get target() { return target; }, get sees() { return sees; }, get on() { return on; }, find, frame, wedges, middle, answers,
    // For thumbs: may the ship fire by itself at what it sees?
    get free() { return go && sees.s === 'fire' && !target?.byHand; },
    size(w, hgt, k, r, unit) { W = w; H = hgt; K = k; R = r; M.fit(unit, k); },
    // How much is left of the plain sights and their own small dot while a sign stands there
    get hairs() { return clamp(1 - warm.none - warm.shut - warm.spare - ((mark.ans === 'wrong' || mark.ans === 'away') && mark.t < LIFE[mark.ans] * .7 ? 1 : 0)); }, get dotted() { return warm.fire > .5 || warm.spare > .5 || warm.none > .5; },
    // The pointer to the next thing to do makes way: gone inside a frame and its words and where a wedge shows the work, faint beside the sights
    veil(x, y, cx, cy, dt, pad = 0) { const inside = spot.up && Math.hypot(x - spot.x, y - spot.y) < 42 * K || box.up && x > box.l - pad && x < box.r + pad && y > box.t - pad && y < box.b + pad, close = sees.s !== 'plain' && Math.hypot(x - cx, y - cy) < 60 * Math.max(.8, K); veil = damp(veil, inside ? 0 : close ? .25 : 1, 12, dt); return veil; },
    over: (x, y, cx, cy) => box.up && x > box.l && x < box.r && y > box.t && y < box.b || sees.s !== 'plain' && Math.hypot(x - cx, y - cy) < 34 * K,
    reset() { go = false; target = scanned = behind = null; scanT = 0; sees = PLAIN; body = PLAIN; on = false; soft.length = 0; mark.t = 9; tell = null; tellT = 0; wrongT = 9; here.key = there.key = ''; here.a = there.a = 0; here.up = there.up = false; box.up = spot.up = false; veil = 1; lastFoe = null; for (const k in warm) warm[k] = 0; }
  };
}

// ---- on the page "How to fly" ----
// The six signs by the same hand, each round a small stand-in for the thing
const PAGE = [
  ['fire', 'Shoot', 'Four corners round it. Every shot counts.'], ['shut', 'Not now', 'Flat bars, and two upright ones in the sights. Wait, or fly round it where arrows show.'], ['none', 'No use', 'One dash in the sights. Shots do nothing here, and the word says what does.'],
  ['spare', 'Leave it', 'A crossed ring. A shot here costs you something.'], ['wedge', 'Here', 'A small wedge stands over the piece to shoot.'], ['plain', 'Nothing', 'Plain sights. That is scenery. Shoot it if you like.']
];
function picture(kind, side = 104) {
  const u = Math.min(2, devicePixelRatio || 1), cv = h('canvas', { width: Math.round(side * u), height: Math.round(side * u), 'aria-hidden': 'true', style: `width:${side}px;height:${side}px` }), c = cv.getContext('2d'), m = side / 2; c.setTransform(u, 0, 0, u, 0, 0); const M = createMarks(c); M.fit(u, 1);
  const body = (x, y, r, a, b) => { const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = g; c.fill(); };
  if (kind === 'fire') { body(m, m, 27, '#8a5148', '#3a1f22'); M.hairs(m, m); M.dot(m, m, TINT.foe); M.frame(m, m, 40, 1, TINT.foe); }
  if (kind === 'shut') { body(m, m, 31, '#6d7c88', '#26303a'); M.shut(m, m); M.dot(m, m, IVORY, 1, 1.8); M.frame(m, m, 41, 0, TINT.shut, 1, 1); }
  if (kind === 'none') { body(m, m, 27, '#584f5c', '#262230'); M.dash(m, m); }
  if (kind === 'spare') { body(m, m, 31, '#6b6250', '#2b2721'); M.leave(m, m); }
  if (kind === 'wedge') { body(m, m + 12, 29, '#584f5c', '#262230'); body(m + 15, m - 6, 10, '#ffd9a0', '#a8562e'); M.wedge(m + 15, m - 25, TINT.foe); }
  if (kind === 'plain') { body(m, m, 27, '#4d4a57', '#23212b'); M.hairs(m, m); M.dot(m, m, '#fff', 1, 1.8); } return cv;
}
const chip = (w, t) => h('i.' + w, {}, t);
export const whatToShoot = () => h('section.signs', {}, h('h3', {}, 'What to shoot'), h('div.signrow', {}, ...PAGE.map(([k, name, line]) => h('figure', {}, picture(k), h('figcaption', {}, h('b', {}, name), h('span', {}, line))))),
  h('p', {}, chip('foe', 'Ember'), ' is against you. ', chip('task', 'Gold'), ' is your task, or a gift. ', chip('shut', 'Ice blue'), ' is shut for now. After a shot, a white cross means it hurt, gold corners mean it worked, two upright bars mean it was turned away, and a dash means nothing happened.'),
  h('p', {}, 'Thin lines between the corners: your darts have it. A small square somewhere else: your darts have that one. A small ring ahead of something that moves: aim there.'));

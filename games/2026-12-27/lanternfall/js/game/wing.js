// The way home on a moth's back (spec.home 'wing'), by night, by the light of her own lantern.
// What the others rely on: G.wing.on, G.wing.done (the director ends the flight when it is true and at no other time), mode, goal(), text(), bot(), and D.calm while it lasts. There is no clock and nothing can be lost.
//   wait   she stands on the wood with one wing laid down. The ship settles on it within 14 m, or after 20 s she takes it by herself (10 s, if no hand is on the stick)
//   board  it rides up the wing to the place behind her collar while she rises. Hull and lantern fill
//   ride   45 s (51 and 59 at the slower paces: the time runs slower there, that is enough) over the whole instrument (wing-way.js). The look is free, the stick leans: a wing tip goes down and what it touches answers (wing-touch.js). Doing nothing is fine: then the strings sound by themselves, softly. Fire makes her hurry
//   own    she lifts the ship off over the strings. The last 230 m are the pilot's own; each string sounds as one passes, and from the horizon seven answer, one after the other, each with its light. Whoever does nothing is carried there by a slow wind
//   sit    on top of the scroll. It ends ten real seconds later, or with fire. Whoever does not settle: 100 s after she set out it ends as well
// Her body is made by warden-nocturne-body.js, and the mind that fought (warden-nocturne.js) leaves it lying on the wood with its lantern lit, in `this.body`. From fall-start on it is moved and updated here. Without a body everything goes on in the same way, only unseen.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { reducedMotion } from '../ui/dom.js';
import { DRUMS } from '../world/land/string.js';
import { createBody } from './warden-nocturne-body.js';
import { createRoad, SEE, LIT } from './wing-way.js';
import { createTouch, ALL } from './wing-touch.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), X = new THREE.Vector3(), D3 = new THREE.Vector3(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), RIGHT = new THREE.Vector3(1, 0, 0), DOWN = new THREE.Vector3(0, -1, 0);
const NEAR = 14, PATIENCE = 20, ALONE = 10, RIDE = 45, MOST = 100, SIT = 10, BOARD = 5.2, STAND = 14.5, HURRY = 2.2, BEAT = 3.75, GROUND = [[66, -94], [70, -20], [84, 150], [-78, 170], [-70, -20]], LAMP = new THREE.Color(1, .62, .24), COOL = new THREE.Color(.62, .76, 1), HALL = [[-52, -10, 166, 52], [-60, -14, 76, 46], [60, -14, 76, 46]], GOLD = new THREE.Color(1, .60, .22);
const round = (deg, r, y) => [Math.cos(deg * Math.PI / 180) * r, y, Math.sin(deg * Math.PI / 180) * r];
// who answers from the horizon, round from the right hand of a pilot on the strings: its number in G.places.horizon (-1: nobody knows whose light that is), where it stands if there is no such thing, and which note (half steps over the open G)
const SEVEN = [[3, round(-28, 950, 120), 0], [-1, [-640, 96, -760], 7], [4, round(38, 990, 108), 4], [5, round(82, 1030, 6), -5], ...[2, 0, 1].map((i, k) => [i, [DRUMS[i][0], DRUMS[i][3] + 14, DRUMS[i][1]], [-8, -5, -12][k]])];
export function createWing(G) {
  const S = { on: false, done: false, mode: '', seat: new THREE.Vector3(), t: 0, all: 0, touched: 0, answers: 0, hurry: false }, plan = { goal: new THREE.Vector3(), only: true, peace: true }, road = createRoad(), touch = createTouch(G), B0 = { pos: new THREE.Vector3(), quat: new THREE.Quaternion() }, top = new THREE.Vector3(), from = new THREE.Vector3(), vel = new THREE.Vector3(), last = new THREE.Vector3(), rung = [], beats = new WeakSet();
  let turn = 0, tilt = 0, shut = 1, narrowed = false, level = null, body = null, own = null, s = 0, v = 0, bank = 0, lean = 0, dip = 0, yaw = 0, look = 0, lift = 0, side = 1, blink = 0, beat = 0, settled = false, rustle = null, wind = null, idle = 0, still = 0, tune = 0, chord = 0, lamps = 0, beatN = 0, since = 99, glance = 0, nod = -.15, hand = 0, nigh = 0, low = new THREE.Vector3(), high = new THREE.Vector3(), eased = 0;
  const wants = l => l?.spec.home === 'wing', calm = () => reducedMotion.matches || G.save.settings.reducedMotion, slow = () => G.pace.cruise, her = () => body || B0;
  const eye = { up: 15.5, back: 2, down: .15, light: 1.25 }; S.eye = eye;
  const place = o => { if (!body) return o.copy(B0.pos).setY(B0.pos.y + 7); return o.set(0, eye.up, -eye.back).applyQuaternion(body.quat).add(body.pos); };
  const find = () => { const w = G.wardens.current; if (!w) return null; if (w.body?.seat && w.body.pose) return w.body; for (const k in w) if (w[k]?.seat && w[k].pose && w[k].lean) return w[k]; if (w.K) { own ||= createBody(w.K); own?.load?.(level); return own; } return null; };
  const ground = (x, z, y = 70) => { const h = G.world.raycast(V.set(x, y, z), DOWN, 150, 0); return h < 0 ? 0 : y - h; };
  // is there room for her to stand: level wood below, open sky above
  function room(x, z) { const y = ground(x, z, 30); return y > -12 && Math.abs(ground(x + 12, z, 30) - y) < 6 && Math.abs(ground(x - 12, z, 30) - y) < 6 && G.world.raycast(V.set(x, y + 16, z), UP, 60, 0) < 0; }

  G.events.on('fall-start', () => { if (!wants(level) || G.level !== level) return; begin(); });
  function begin() {
    S.on = true; S.done = false; S.mode = 'wait'; S.t = S.all = 0; S.touched = S.answers = 0; S.hurry = false; s = v = bank = lean = dip = beat = blink = idle = still = tune = chord = lamps = look = beatN = eased = glance = tilt = turn = hand = nigh = 0; nod = -eye.down; settled = false; since = 99; rung.length = 0; touch.reset(); const P = G.player, w = G.wardens.current; body = find(); const b = her(); if (!body) b.pos.copy(w?.pos || P.pos);
    if (body) { body.show(true); body.shade?.(false); if (!(body.lantern?.lit > .5)) body.light?.(1, 2.5); if (!beats.has(body)) { beats.add(body); body.on?.('beat', () => { if (S.on && S.mode !== 'wait') flap(); }); } if (/^(|hill|rise)$/.test(body.is)) body.pose('fly'); }
    // she comes down where she is, if there is room, or else on the nearest place that has it
    top.copy(b.pos); if (!room(top.x, top.z)) { let bd = 1e9; for (const [x, z] of GROUND) { const d = Math.hypot(x - b.pos.x, z - b.pos.z); if (d < bd) { bd = d; top.set(x, 0, z); } } } top.y = ground(top.x, top.z, 30) + STAND; S.seat.copy(top).setY(top.y - 6);
    V.set(0, 0, 1).applyQuaternion(b.quat); yaw = Math.atan2(V.x, V.z); const q = level.wells?.find(o => o.pos[1] > 50) || null; peak.set(...(q ? q.pos : level.exit.pos)); peaked = !!q;
  }
  const peak = new THREE.Vector3(), loud = { gain: 0, pos: null }, air = { gain: 0 }; let hear = 0; let peaked = false;
  function flap() { beat = 0; G.audio.play('noct-beat', { pos: her().pos, gain: .42, rate: .8 }); if (S.mode === 'ride' && ++beatN % 3 === 2) body?.shed?.(2); /* a page or two goes with the wind */ }
  const heading = d => Math.atan2(d.x, d.z);

  // ---- she stands and waits
  function wait(dt) {
    const P = G.player, b = her(), gap = b.pos.distanceTo(top); if (gap > .4) { const sp = Math.min(30, 3 + gap * .9); W.subVectors(top, b.pos); const k = Math.min(1, sp * dt / gap); vel.copy(W).multiplyScalar(k / dt); b.pos.addScaledVector(W, k); } else vel.set(0, 0, 0);
    if (body) { if (gap < 7 && body.is !== 'gangway' && S.t > .6) { V.subVectors(P.pos, b.pos).applyQuaternion(Q.copy(b.quat).conjugate()); side = V.x > 0 ? 1 : -1; body.pose('gangway', { side }); G.audio.play('noct-fold', { pos: b.pos, gain: .7 }); } D3.set(0, 0, 1).applyQuaternion(b.quat).setY(0).normalize(); body.aim(D3, 0, dt, 1.6); body.update(dt); if (body.is === 'gangway' && body.t > 1.2) body.seat('wing', S.seat); }
    const ready = !body || body.is === 'gangway' && body.t > 2; const g = G.want; if (g && Math.abs(g.x) + Math.abs(g.y) + Math.abs(g.z) > .12 || g && Math.abs(g.yaw) + Math.abs(g.pitch) > 2e-4) hand = S.t; /* nobody at the stick: why wait */ const most = S.t - hand > ALONE - .5 ? ALONE : PATIENCE; if (!ready && S.t < PATIENCE + 6) return; const d = P.pos.distanceTo(S.seat); if (d > NEAR && S.t < most) return;
    // far off, or with a wall between: the eyes shut for a moment and it sits there
    if (d > 60 || !G.world.clear(P.pos, S.seat, .5)) { blink += dt / .4; G.gfx.post.fade = Math.max(G.gfx.post.fade, clamp(blink)); if (blink < 1.05) return; P.pos.copy(S.seat).y += 5; W.set(0, 0, 1).applyQuaternion(b.quat); P.place(P.pos.clone(), W); G.gfx.cut(); }
    if (G.rest?.on) G.rest.leave?.(); S.mode = 'board'; S.t = 0; from.copy(P.pos); last.copy(P.pos); G.audio.play('moth-land', { pos: S.seat, gain: 1 }); settled = false;
  }
  // so near her lantern the eye narrows, as it would
  function squint(dt, on = true) { const l = on && body?.lantern, d = l ? l.pos.distanceTo(G.player.pos) : 99, k = 1 - .45 * smooth(44, 14, d) * (l?.lit ?? 0); shut = damp(shut, k, 2.5, dt); if (shut < .995 || narrowed) { G.gfx.post.exposure = shut; narrowed = shut < .995; if (!narrowed) G.gfx.post.exposure = 1; } }
  // ---- the ship goes where she goes
  function carry(p, dt) {
    const P = G.player; P.vel.subVectors(p, last).multiplyScalar(1 / dt).clampLength(0, 60); last.copy(p); P.pos.copy(p); P.speed = P.vel.length(); const w = G.want; P.control = false;
    // the look is the pilot's. It turns with her as she turns, and when nobody has looked about for five seconds it goes over to where she is heading, and a little to what there is to see
    if (w && G.state === 'play') { if (Math.abs(w.yaw) + Math.abs(w.pitch) > 2e-4) since = eased = 0; P.quat.multiply(Q.setFromAxisAngle(UP, clamp(w.yaw, -.35, .35))).multiply(Q.setFromAxisAngle(RIGHT, clamp(w.pitch, -.35, .35))); }
    P.axes(); { const roll = Math.atan2(P.right.y, P.up.y); if (Math.abs(P.fwd.y) < .9) P.quat.multiply(Q.setFromAxisAngle(X.set(0, 0, 1), -roll * Math.min(1, dt * 2.5))); } P.quat.normalize(); P.axes();
    if ((since += dt) > 5) { V.set(0, 0, 1).applyQuaternion(her().quat); const h = Math.atan2(V.x, V.z); let to = 0, down = -eye.down; if (S.mode === 'ride' && !calm()) { const q = s / road.len * 960; let a = 0, b = down; for (let i = 0; i < SEE.length; i++) { const g = SEE[i]; if (q < g[0] || q > g[1]) continue; W.set(g[2], g[3], g[4]).sub(P.pos); a = Math.atan2(W.x, W.z) - h; a = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -.62, .62); b = clamp(Math.atan2(W.y, Math.hypot(W.x, W.z)), -.22, .30); } glance = damp(glance, a, .7, dt); nod = damp(nod, b, .7, dt); to = glance; down = nod; } let e = h + to - Math.atan2(P.fwd.x, P.fwd.z); e = Math.atan2(Math.sin(e), Math.cos(e)); eased = Math.min(1, eased + dt * .4); const k = 1 - Math.exp(-(S.mode === 'board' ? 1.1 : 1.6) * eased * dt); P.quat.premultiply(Q.setFromAxisAngle(UP, e * k)); P.axes(); P.quat.multiply(Q.setFromAxisAngle(RIGHT, (down - Math.asin(clamp(P.fwd.y, -1, 1))) * k)); P.quat.normalize(); P.axes(); }
    const most = calm() ? 8 * Math.PI / 180 : .30; V.set(0, 0, 1).applyQuaternion(her().quat); P.lean = tilt = damp(tilt, clamp(-bank * .75 * (V.x * P.fwd.x + V.z * P.fwd.z), -most, most), 3, dt); P.camera(1e-6);
  }
  const turnWith = dh => { if (Math.abs(dh) > 1e-6) { G.player.quat.premultiply(Q.setFromAxisAngle(UP, dh)); G.player.axes(); } };
  function board(dt) {
    const b = her(), P = G.player, t = S.t; P.heal(30 * dt); P.refuel(40 * dt); const up = smooth(1.7, BOARD, t); b.pos.y = top.y + 13 * up * up; if (body) { if (t > 1.7 && body.is !== 'carry') { body.pose('carry'); body.light?.(eye.light, 5); flap(); } D3.set(0, 0, 1).applyQuaternion(b.quat).setY(0).normalize(); body.aim(D3, 0, dt, 1.6); body.update(dt); body.seat('wing', V); place(W); } else { V.copy(S.seat); W.copy(b.pos); W.y += 7; }
    if (t >= 1.15 && !settled) { settled = true; G.audio.play('settle', { gain: .9 }); G.fx.dust?.(X.copy(P.pos).setY(P.pos.y - 1.6), UP, 1.4, 4, [.8, .74, .62]); } const k = smooth(1.75, 4.6, t); X.lerpVectors(V, W, k); X.y += 3.2 * Math.sin(Math.PI * k); const j = smooth(0, 1.15, t); if (j < 1) { X.lerpVectors(from, X, j); X.y += Math.min(9, from.distanceTo(S.seat) * .3) * Math.sin(Math.PI * j); } carry(X, dt);
    if (t > BOARD) { S.mode = 'ride'; S.t = 0; V.set(0, 0, 1).applyQuaternion(b.quat).setY(0).normalize(); road.lay(b.pos, V); s = 0; yaw = heading(road.dir(0, V)); rustle = G.audio.loop('noct-read', { gain: 0 }); wind = G.audio.loop('meadow-wind', { gain: 0 }); }
  }
  // ---- the round. v0 so that at full pace it is 45 s, start and end included
  function ride(dt) {
    const b = her(), w = G.want, P = G.player; if (!S.hurry && !G.demo && S.t > 1 && G.input.pressed('fire')) { S.hurry = true; body?.shed?.(8); G.audio.play('paper-tear', { pos: b.pos, gain: .35, rate: .8 }); } const L = road.len, v0 = L / (RIDE - 3.2) * (S.hurry ? HURRY : 1); v = damp(v, v0 * smooth(-1, 5, S.t), .8, dt); s = Math.min(L, s + v * dt); road.at(s, D3); const kb = road.bend(s + 8);
    const ask = w ? clamp((w.x || 0) - (w.roll || 0), -1, 1) : 0; lean = damp(lean, ask, 1.7, dt); bank = damp(bank, clamp(kb * v * v * .034, -.42, .42) + lean * .26, 1.5, dt); dip = damp(dip, lift, 1.1, dt); b.pos.copy(D3).addScaledVector(UP, dip + .5 * Math.sin(S.t * 1.1)); road.dir(s, W); vel.copy(W).multiplyScalar(v); if (body) { if (body.is !== 'carry') { body.pose('carry'); body.light?.(eye.light, 3); } body.aim(W, bank, dt, 3); body.lean(-lean); /* her side 1 is where +x points, to the left of whoever looks along her nose */ body.update(dt); place(X); } else { b.quat.setFromAxisAngle(UP, heading(W)); X.copy(b.pos); X.y += 7; }
    const h = heading(W); let dh = h - yaw; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); yaw = h; turnWith(dh); carry(X, dt);
    // the tips: hers, or where they would be. They reach for what is near
    if (body) { body.tip(lean > 0 ? -1 : 1, low); body.tip(lean > 0 ? 1 : -1, high); } else for (const [o, k] of [[low, 1], [high, -1]]) { V.crossVectors(W, UP).normalize().multiplyScalar((lean > 0 ? 1 : -1) * k * 55); o.copy(b.pos).add(V); o.y -= 22 * k * Math.abs(lean); }
    const n = touch.n, need = touch.step(low, high, Math.abs(lean), dt); S.touched = touch.n; if (touch.n > n && !calm()) P.trauma = Math.max(P.trauma, .10 * (G.save.settings.shake ?? 1)); let to = 0; if (need > 0) { const g = b.pos.y - ground(b.pos.x, b.pos.z, b.pos.y); to = -Math.min(need - Math.min(0, dip), 18, Math.max(0, g - 19 - dip)); } else if (need < 0) to = Math.min(12, -need + Math.max(0, dip)) * smooth(11, 18, G.world.sd(P.pos.x, P.pos.y, P.pos.z)); /* no nearer to the wood over the pilot's head */ lift = to * Math.min(1, Math.abs(lean) * 1.3); { const free = G.world.sd(b.pos.x, b.pos.y - 4, b.pos.z); if (free < 13 && lift < dip + 13 - free) lift = Math.min(dip + 13 - free, 8); }
    // under the strings they sound even if nobody asks them to: the lowest and the next
    if (tune < 2 && Math.abs(b.pos.x) < 26 - 18 * tune && b.pos.z > -30 && b.pos.z < 40 && s < 220) { if (Math.abs(lean) < .35) touch.ring(tune, .5); tune++; }
    sounds(dt, .55); warm(); far(dt);
    if (s >= L - .5) { S.mode = 'own'; S.t = 0; idle = hand ? 0 : 1.2; P.control = true; tune = 0; P.vel.copy(vel).multiplyScalar(.9); P.vel.y += 5; lift = 0; from.copy(b.pos); G.audio.play('cello-chord', { gain: .9 }); G.fx.dust?.(X.copy(P.pos).addScaledVector(UP, -2), UP, 1.2, 3, [.8, .74, .62]); }
  }
  // ---- light that comes up out of the hall by night, where she passes the holes
  function warm() { const p = G.player.pos, h = her().pos; for (let i = 0; i < LIT.length; i++) { const q = LIT[i], x = q[0], y = q[1], z = q[2], r = q[3], k = q[4], cold = q[5], d = Math.hypot(h.x - x, h.z - z); if (d < r + 70) G.gfx.addLight(V.set(x, y, z), cold ? COOL : LAMP, 1.6 * k * smooth(r + 70, r - 20, d), r); } if (S.mode === 'ride') { G.gfx.addLight(V.copy(h).addScaledVector(D3.set(0, 0, 1).applyQuaternion(her().quat), 34).setY(h.y - 14), LAMP, 900, 130); } for (let i = 0; i < HALL.length; i++) { const q = HALL[i], d = Math.hypot(p.x - q[0], p.z - q[2]); if (d < 170) G.gfx.addLight(V.set(q[0], q[1], q[2]), GOLD, 900 * smooth(170, 90, d), q[3]); } }
  function sounds(dt, k) { if ((hear -= dt) < 0) { hear = .1; loud.gain = k * (.5 + .4 * Math.abs(lean)); loud.pos = her().pos; rustle?.set?.(loud); air.gain = .30 + .30 * clamp(v / 30); wind?.set?.(air); } if (S.mode !== 'wait' && (beat += dt) > BEAT) flap(); }
  // ---- who answers
  const star = (p, r, c, k) => { const g = G.weapons.draw?.glow; if (!g) return; g.put(4, p, p, r, c, k * .55); g.put(3, p, p, r * 1.25, c, k, 0, .3); };
  const whose = (i, o) => { const id = SEVEN[i][0], p = SEVEN[i][1], h = G.places?.horizon; return id >= 0 && h?.at ? h.at(id, o) : o.set(p[0], p[1], p[2]); };
  function far(dt) {
    const kf = G.save.settings.reducedFlash ? .6 : 1; for (let i = 0; i < touch.n; i++) { const a = (i * 5 % ALL + .5) / ALL * Math.PI * 2, r = 780 + 60 * (i % 3), x = Math.cos(a) * r, z = Math.sin(a) * r; star(V.set(x, (G.open.land?.at?.(x, z) ?? -30) + 7, z), 7, LAMP, 1.1 * kf); }
    if (lamps <= 0) return; lamps += dt; for (let i = 0; i < S.answers; i++) { const a = rung[i]; if (a === undefined) continue; rung[i] += dt; const up = smooth(0, .5, a), k = up * (1 + 1.6 * Math.exp(-a * 1.1)) * (1 + .06 * Math.sin(G.time * 5 + i * 2)); star(whose(i, V), 30, i === 1 || i === 2 ? COOL : LAMP, 1.5 * k * kf); }
  }
  function answer() { if (S.answers >= 7) return; const i = S.answers++, [id, p, n] = SEVEN[i], h = G.places?.horizon; rung[i] = 0; lamps ||= .001; whose(i, V).sub(G.player.pos).normalize().multiplyScalar(60).add(G.player.pos); G.audio.play('orchestra-answer', { pos: V, gain: .9, rate: 2 ** (n / 12) }); if (id >= 0) h?.answer?.(id, 1); G.events.emit('wing-answer', { i }); if (S.answers === 7) G.places?.curl?.ring?.(1); }
  // ---- the last stretch
  function last230(dt) {
    const P = G.player, w = G.want, b = her(); P.lean = tilt = damp(tilt, 0, 1.6, dt); P.camera(1e-6); escort(dt); sounds(dt, .55 * smooth(12, 0, S.t)); const z0 = from.z, k = clamp((z0 - P.pos.z) / (z0 - peak.z)), d = P.pos.distanceTo(peak); warm(); far(dt); touch.step(low.set(0, 500, 0), high.set(0, 500, 0), 0, dt);
    while (chord < 4 && k > .10 + .17 * chord) { touch.ring(chord, .9); chord++; } // each string, and the answers after them: with the way one has made, or with time
    const due = Math.max(k > .16 ? 1 + Math.floor((k - .16) / .13) : 0, Math.floor((S.t - 5) / 2.6)); if (S.answers < Math.min(4, due) && S.t - tune > 1.05) { answer(); tune = S.t; }
    // nobody at the stick: a slow wind takes the ship there
    const go = w && Math.abs(w.x) + Math.abs(w.y) + Math.abs(w.z) > .12; idle = go ? 0 : idle + dt; if (idle > 1.6 && !G.rest?.on) { W.subVectors(peak, P.pos); const l = W.length(); W.multiplyScalar(Math.min(27, 1.5 + l * .75) / Math.max(l, .1)); if (l > 30) W.y += clamp((8 + peak.y - P.pos.y) * .4 + 3, 0, 9); P.vel.lerp(W, 1 - Math.exp(-9 * smooth(1.6, 5, idle) * dt)); }
    still = d < (peaked ? 14 : 11) && P.vel.lengthSq() < 9 ? still + dt : 0; if (d < 18) nigh += dt; /* whoever hovers about up there has arrived too */ if (G.rest?.on && d < 20 || still > 2 || nigh > 2 && d < 18 || !peaked && d < 11) { S.mode = 'sit'; S.t = 0; tune = 0; G.words?.say?.('last', { at: 2.5 }); }
  }
  // whoever only sits there is turned slowly round to those who answer; the first touch of the hand ends that
  function listen(dt) {
    const P = G.player, w = G.want; if (w && Math.abs(w.yaw) + Math.abs(w.pitch) > 2e-4) look = 2; if (look === 2 || calm() || S.t < .8 || S.answers < 3) return; whose(S.answers - 1, V).sub(P.pos); let e = Math.atan2(V.x, V.z) - Math.atan2(P.fwd.x, P.fwd.z); e = Math.atan2(Math.sin(e), Math.cos(e)); if (e > 1.6) e -= 2 * Math.PI; turn = damp(turn, clamp(e * .5, -.42, .42), 1.4, dt); turnWith(turn * dt); P.camera(1e-6);
  }
  // she goes ahead, and then round the scroll with her light
  function escort(dt) {
    if (!body) return; const b = body, cz = -286, r = 78, d = Math.hypot(b.pos.x, b.pos.z - cz), a = Math.atan2(b.pos.z - cz, b.pos.x), e = d > r + 14 ? a - .55 * smooth(230, 110, d) - .12 : a - .4; W.set(Math.cos(e) * r, 91 + 4 * Math.sin(S.t * .2), cz + Math.sin(e) * r).sub(b.pos).normalize();
    X.copy(vel).normalize(); if (X.lengthSq() < .5) X.copy(W); X.lerp(W, 1 - Math.exp(-.9 * dt)).normalize(); v = damp(v, 21 * slow(), .5, dt); const h = heading(vel); vel.copy(X).multiplyScalar(v); let dh = heading(vel) - h; dh = Math.atan2(Math.sin(dh), Math.cos(dh)); bank = damp(bank, clamp(-dh / dt * .8, -.4, .4), 1.2, dt); b.pos.addScaledVector(vel, dt); b.aim(X, bank, dt, 2.4); b.lean(0); b.update(dt);
  }
  S.load = l => { level = l; body = null; S.on = S.done = false; S.mode = ''; };
  S.update = dt => {
    const D = G.director, P = G.player; if (!S.on || dt <= 0) { if (dt > 0 && S.mode === 'sit' && D?.phase === 'done') { escort(dt); far(dt); } return; } /* she flies on while the picture goes */ if (D.phase !== 'fall') { over(); return; } if (!P.alive) return; P.invuln = Math.max(P.invuln, .4); S.t += dt; if (S.mode !== 'wait') S.all += dt; if (S.all > MOST / slow()) S.done = true;
    squint(dt, S.mode === 'wait' || S.mode === 'board'); if (S.mode === 'wait') wait(dt); else if (S.mode === 'board') board(dt); else if (S.mode === 'ride') ride(dt); else if (S.mode === 'own') last230(dt); else if (S.mode === 'sit') { P.lean = tilt = damp(tilt, 0, 1.6, dt); P.camera(1e-6); escort(dt); listen(dt); warm(); far(dt); if (S.answers < 7 && (tune += dt) > 1.8) { tune = 0; answer(); } if (!G.rest?.on) P.vel.multiplyScalar(Math.exp(-3 * dt)); if (S.t > SIT * G.pace.time || S.t > 3 && !G.demo && (G.input.pressed('fire') || G.input.pressed('alt'))) S.done = true; }
  };
  function hushed() { rustle?.stop?.(1); wind?.stop?.(1.5); rustle = wind = null; }
  function over() { if (!S.on) return; S.on = false; hushed(); G.player.control = true; G.player.lean = tilt = 0; if (narrowed) { G.gfx.post.exposure = 1; narrowed = false; shut = 1; } }
  S.text = () => S.mode === 'wait' ? 'Come and sit on her back' : S.mode === 'ride' || S.mode === 'board' ? 'She knows the way' : S.mode === 'own' ? 'The rest you fly yourself' : 'Look at it. There is time';
  S.goal = out => S.mode === 'wait' ? out.copy(S.seat) : S.mode === 'own' ? out.copy(peak) : null; // on her back there is nothing to steer for
  S.bot = () => { if (!S.on) return null; if (!S.goal(plan.goal)) plan.goal.copy(peak); plan.hold = S.mode === 'sit' || S.mode === 'own' && G.player.pos.distanceTo(peak) < 6; plan.gentle = S.mode === 'own'; return plan; };
  S.reset = () => { over(); hushed(); touch.reset(); if (own) own.reset?.(); body = null; S.on = S.done = false; S.mode = ''; level = null; };
  Object.defineProperties(S, { body: { get: () => body, enumerable: true, configurable: true }, road: { value: road, enumerable: true, configurable: true }, s: { get: () => s, enumerable: true, configurable: true }, lean: { get: () => lean, enumerable: true, configurable: true } }); return S;
}

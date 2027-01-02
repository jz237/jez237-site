// The Choir of 1.4, first half.
// The harker has no eyes: it goes by G.noise (noise.js) and charges the place where the noise was. The skein is one mind in seven paper birds. The swell cannot be hurt, only filled.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { FIRE } from './signs-say.js';
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = vec(), W = vec(), N = vec(), A = vec(), B = vec(), D = vec(), H = vec(), T0 = vec(), X = vec(), Y = vec(), Z = vec(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), UP = vec(0, 1, 0), TAU = Math.PI * 2;
const HOT = new THREE.Color(1, .42, .16), GOLD = new THREE.Color(1, .78, .40), WHITE = new THREE.Color(1, .95, .86);
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
const once = new Set(), teach = (C, id, text, sub) => { if (once.has(id) || C.G.demo || C.G.state !== 'play' || C.mute?.()) return; once.add(id); C.G.events.emit('toast', { text, sub, tone: 'info', time: 5 }); };
const lost = (C, o) => { o.alive = false; const i = C.G.targets.indexOf(o); if (i >= 0) C.G.targets.splice(i, 1); };
const calm = C => !!C.G.save.settings.reducedFlash, cruise = C => C.G.pace?.cruise ?? 1;

export const TYPES = {
  harker: { size: 1.12, r: 1.75, hp: 115, speed: 12, acc: 26, turn: 7, mass: 2.6, wake: 60, score: 300, cost: 2.8, token: 1.5, cool: 1.9, color: [1, .50, .16], cap: 10, pitch: .72, lamp: 5, heat: .4, spawn: raiseHarker, struck: hitHarker, patrol: strollHarker, pose: poseHarker, glow: glowHarker },
  skein: { size: 1, r: 1, hp: 18, speed: 24, acc: 46, turn: 6, mass: .7, wake: 96, score: 320, cost: 3.6, token: 1.6, cool: 3.2, color: [.66, .88, 1], cap: 35, pitch: 1.5, lamp: 3, heat: .05, small: true, spawn: foldSkein, struck: hitLead, kill: breakLead, patrol: glideSkein, pose: poseLead, glow: glowLead, drops(e, C) { for (const k of ['light', 'dart']) C.G.pickups.drop?.(k, e.pos.clone(), vec(C.rnd() - .5, C.rnd() * .6, C.rnd() - .5).multiplyScalar(7)); return false; } },
  swell: { size: 1.1, r: 1.45, hp: 110, speed: 7, acc: 9, turn: 1.6, mass: 1.2, wake: 70, score: 200, cost: 1.8, token: 1, cool: 2, color: [1, .36, .30], cap: 12, pitch: .8, lamp: 4, heat: .5, spawn: pleatSwell, struck: fillSwell, kill: () => false, patrol: driftSwell, pose: poseSwell, glow: glowSwell }
};

// ================================================================ the harker
const NOTICE = { hit: 1.5, carve: 1.2, blast: 1.25, heavy: 1, boost: 1, comet: 1.1, bump: .9, shot: .9 }, MEMORY = 2, STUCK = 3, REACH = 52, SPRINT = [35, 43, 50], LISTEN = .98, LEAD = [.25, .5, .72]; // LEAD: how well it hears which way a noisy ship is going. Whoever turns or falls silent once the place has stopped moving is never where it lands
let hE = null, hC = null; // whose ear is being read: one function for all of them, so that listening makes nothing
const heed = n => {
  const e = hE, d = n.pos.distanceTo(e.pos); if (d > n.r * (n.kind === 'blast' ? 1 : 1.1) || n.kind === 'hit' && d < e.r + 3) return; // a shot that rings on its own shell tells it nothing
  const s = (1 - d / (n.r * 1.25)) * (NOTICE[n.kind] ?? 1), old = e.ear.s * Math.exp(-(hC.time - e.ear.t) * 1.1); if (s < old * .92) return; const far = n.pos.distanceTo(e.ear.pos) > 5 || hC.time - e.ear.t > MEMORY; e.ear.pos.copy(n.pos); e.ear.s = s; e.ear.t = hC.time; if (far) e.ear.fresh = true;
};
function raiseHarker(e, C) { e.ear = { pos: e.pos.clone(), s: 0, t: -99, n: C.G.noise?.n ?? 0, fresh: false }; e.goal = e.pos.clone(); e.face = e.heading.clone(); e.tick = 0; e.floor = 99; e.floorT = 0; e.fold = 0; e.hitBy = []; e.model = new THREE.Matrix4(); e.scan = e.seed * 9; }
function listen(e, C) { const G = C.G, E = e.ear; E.fresh = false; if (e.friend) { if (C.P.alive) { E.pos.copy(C.P.pos); E.s = 1; E.t = C.time; } return; } if (!G.noise) return; hE = e; hC = C; E.n = G.noise.read(E.n, heed); }
// Its horn does not glide, it clicks round: a small step, a pause, another, quicker the further it has to go
function ratchet(e, C, dir, dt, quick = 1) {
  if ((e.tick -= dt * quick) > 0) return; const an = e.face.angleTo(dir); if (an < .035) return; e.tick = .085; const step = Math.min(an, clamp(an * .34, .10, .42)); N.crossVectors(e.face, dir); if (N.lengthSq() < 1e-5) N.copy(UP); e.face.applyAxisAngle(N.normalize(), step).normalize(); if (C.time > (e.tickS || 0) && e.d < 70) { e.tickS = C.time + .16; C.snd('harker-turn', e, .5, 1.1 + .25 * C.rnd()); } e.a.vx += .8;
}
// Over a floor it walks: the stilts reach down and hold it at their own height
function stand(e, C, dt) { const w = C.G.world; if ((e.floorT -= dt) <= 0) { e.floorT = .22; const h = w.raycast(e.pos, V.set(0, -1, 0), 15); e.floor = h < 0 ? 99 : h; } if (e.floor < 14) e.want.y += clamp((4.35 * e.scale - e.floor) * 2.2, -7, 7); }
function strollHarker(e, C, dt) {
  listen(e, C); if (e.ear.fresh && e.d < e.T.wake * 1.4) e.aware += .5; if (!e.awake && e.see && e.d > 12) e.aware = Math.min(e.aware, .5); /* it cannot see you: only noise wakes it, or a wing that brushes it */
  C.go(e, e.wp, e.T.speed * .34); stand(e, C, dt); e.scan += dt; if (Math.sin(e.scan * .7) > .2) { V.copy(e.vel); V.y = 0; if (V.lengthSq() < .3) V.copy(e.heading); } else { V.copy(e.heading).applyAxisAngle(UP, Math.sin(e.scan * 2.1) * 1.1); V.y = 0; } if (V.lengthSq() > .01) ratchet(e, C, V.normalize(), dt, .5); C.look(e, e.face, 1.4); return true;
}
function hitHarker(e, C, { face }) { const back = face < -.05; if (e.state === 'stuck') { if (back && !e.told2) { e.told2 = true; C.G.director.addScore?.(40, e.pos, 'Soft behind'); } return { mul: back ? 2.4 : 1.2 }; } if (e.state === 'act') return { mul: face > .5 ? .5 : 1, armour: face > .5 }; return { mul: back ? 1.35 : 1 }; }
function harkerMind(e, C, dt) {
  const G = C.G, w = G.world, P = C.P, E = e.ear, cr = cruise(C); listen(e, C); const old = C.time - E.t; if (e.state === 'cover') go(e, 'hunt');
  if (e.state === 'wind') { // folds flat, the horn shut to a thorn, and the place it means burns where the noise was
    const L = LISTEN * C.windK, k = clamp(e.t / L); e.fold = smooth(0, .8, k); e.charge = e.fold; e.want.copy(e.aim).multiplyScalar(-4 * (1 - k)); if (k < .76 && old < .25 && E.pos.distanceTo(e.goal) < 26) { W.copy(E.pos); if (E.pos.distanceTo(P.pos) < 7) { W.addScaledVector(P.vel, LEAD[C.diff] * Math.min(1.1, L * (1 - k) + E.pos.distanceTo(e.pos) / (SPRINT[C.diff] * cr))); if (!w.clear(E.pos, W, .6)) W.copy(E.pos); } e.goal.lerp(W, 1 - Math.exp(-9 * dt)); } e.aim.subVectors(e.goal, e.pos).normalize(); e.face.copy(e.aim); C.look(e, e.aim, 3); if (k >= 1) { go(e, 'act'); e.hitBy.length = 0; e.run = 0; e.far = e.goal.distanceTo(e.pos) + 20; e.vel.copy(e.aim).multiplyScalar(SPRINT[C.diff] * cr); e.flare = 1; C.snd('harker-charge', e, 1); G.gfx.wave?.(e.pos, e.col, { speed: 40, life: .5, strength: .5, wide: 2 }); } return; }
  if (e.state === 'act') {
    const sp = SPRINT[C.diff] * cr; e.fold = 1; e.charge = 1; e.boostAcc = 4; e.want.copy(e.aim).multiplyScalar(sp); C.look(e, e.aim, 4); e.run += e.vel.length() * dt; if (e.d < e.r + P.radius + .8) C.touch(e, 20, 20);
    for (const o of C.list) { if (o === e || o.ghost || e.hitBy.includes(o) || o.pos.distanceTo(e.pos) > o.r + e.r + .4) continue; e.hitBy.push(o); N.subVectors(o.pos, e.pos).normalize(); G.fx.impact(H.copy(o.pos).addScaledVector(N, -o.r), W.copy(N).negate(), 'metal', .8); C.snd('armor', e, 1, .7); if (o.hit(40 * e.dmg, H, D.copy(e.aim), 'harker') !== 'absorb' && !e.told) { e.told = true; G.director.addScore?.(80, o.pos, 'Wrong ear'); } if (o.alive) o.push?.(D.copy(e.aim).multiplyScalar(22)); if (!e.alive) return; break; }
    V.copy(e.aim).multiplyScalar(e.r + .9).add(e.pos); if (e.t > .12 && (e.bump > 6 || w.sd(V.x, V.y, V.z) < .1 || w.sd(e.pos.x, e.pos.y, e.pos.z) < e.r * .9 && e.vel.dot(e.aim) < sp * .6)) return stick(e, C);
    if (e.run > e.far || e.t > 2.6 || e.t > .5 && e.vel.dot(e.aim) < sp * .3) { C.rest(e); e.skid = .5; } return; }
  if (e.state === 'stuck') { // its thorn is in the rock. It heaves, and the leaves at its back stand open
    e.want.set(0, 0, 0); e.vel.multiplyScalar(Math.exp(-14 * dt)); e.fold = 1; e.charge = 1; e.open = smooth(0, .35, e.t) * (1 - smooth(STUCK - .3, STUCK, e.t)); C.look(e, e.aim, 4); if ((e.heave = (e.heave || 0) - dt) <= 0) { e.heave = .55; e.a.vx += 3; e.vel.addScaledVector(e.aim, -2.2); G.fx.dust?.(H.copy(e.pos).addScaledVector(e.aim, e.r + .8), N.copy(e.aim).negate(), 1.4, 1, 2); if (e.d < 60) C.snd('harker-stick', e, .35, 1.5); }
    if (e.t > STUCK) { e.vel.addScaledVector(e.aim, -13); C.rest(e); e.told2 = false; G.fx.debris(H.copy(e.pos).addScaledVector(e.aim, e.r), 5, 8, null, N.copy(e.aim).negate()); } return; }
  if (e.state === 'rest') { e.fold = damp(e.fold, 0, 5, dt); e.charge = e.fold; e.want.set(0, 0, 0); stand(e, C, dt); if (e.t > .7) go(e, 'hunt'); return; }
  // listening
  e.fold = damp(e.fold, 0, 6, dt); e.charge = e.fold > .02 ? e.fold : 0; if (E.fresh) { e.a.flash = Math.max(e.a.flash, calm(C) ? .12 : .25); e.scan = 0; }
  if (old < MEMORY) { // it has a place
    H.subVectors(E.pos, e.pos); const d = H.length(); H.divideScalar(Math.max(d, .1)); ratchet(e, C, H, dt, 1.5); const near = d < 17; if (near) e.want.copy(H).multiplyScalar(-e.T.speed * .7 * cr); else if (d > 34) C.go(e, E.pos, e.T.speed * cr, false); else e.want.set(0, 0, 0); stand(e, C, dt); C.look(e, e.face, 2.2);
    if (old < 1.1 && d > 7 && d < REACH && e.cool <= 0 && e.face.dot(H) > .93) {
      e.goal.copy(E.pos); /* the noise may have been in a wall: only the air before it must be free */ if (!w.clear(e.pos, W.copy(E.pos).addScaledVector(H, -3.2), .8)) { e.cool = .4; C.go(e, E.pos, e.T.speed * cr); return; } if (!C.mayStrike(e, true)) return; e.aim.copy(H); go(e, 'wind'); C.snd('harker-turn', e, 1, .55); C.snd('enemy-charge', e, .7, .62); if (e.d < 70) teach(C, 'harker', 'It hears you', 'It charges at the noise. Drift past it, or shoot a wall it can run into.');
    } return; }
  // nothing to hear: it stands still, and the horn asks round the room
  e.scan += dt; e.want.set(0, 0, 0); if (old > 7) C.go(e, P.pos, e.T.speed * .35 * cr); stand(e, C, dt); if (e.scan > .55) { e.scan = 0; e.sweep = V.copy(e.face).setY(0).normalize().applyAxisAngle(UP, (C.rnd() < .5 ? -1 : 1) * (.7 + C.rnd() * 1.3)).clone(); } if (e.sweep) ratchet(e, C, e.sweep, dt, .8); C.look(e, e.face, 2);
}
function stick(e, C) { const G = C.G; C.release(e); e.cool = e.T.cool; go(e, 'stuck'); e.heave = .5; e.vel.multiplyScalar(.05); H.copy(e.pos).addScaledVector(e.aim, e.r + .6); G.fx.impact(H, N.copy(e.aim).negate(), 'rock', 1.1); G.fx.debris(H, 9, 12, null, N); G.fx.dust?.(H, N, 2.6, 1, 4); C.snd('harker-stick', e, 1); C.carve(H, 1.5, { heat: .2 }); if (e.d < 34) C.P.shake((1 - e.d / 34) * .4); }
function poseHarker(e, C, dt) { const a = e.a, pushed = Math.hypot(e.vel.x, e.vel.z); a.spin += dt * (.3 + pushed * .42) - dt * (.5 + a.charge * 1.5); a.vx += (-a.swx * 260 - a.vx * 15) * dt; a.swx = clamp(a.swx + a.vx * dt, -.2, .2); /* the click of the ratchet runs through the whole body */ e.sunk = damp(e.sunk || 0, e.state === 'stuck' ? 1.05 : 0, 16, dt); e.model.makeRotationX(a.swx * .5); e.model.elements[14] = e.sunk; if (e.state === 'stuck') e.model.multiply(M4.makeRotationZ(.10 * Math.sin(C.time * 21) * Math.exp(-(.55 - Math.max(0, e.heave)) * 7))); }
function glowHarker(e, C, dt, far) {
  const G = C.G, art = C.art, a = e.a; if (e.state === 'wind' || e.state === 'act') { // where it is going is plain: a line, and a ring that closes on the very place
    const k = e.state === 'act' ? 1 : clamp(e.t / (LISTEN * C.windK)), gl = G.weapons.draw.glow; C.mouth(e, 3.2, W); if (e.state === 'wind') { art.thread(W, e.goal, .10 + .05 * k, HOT, 1.2 + 2 * k, 1, LINE); art.glint(W, 2 * e.scale, e.col, .8 * k, 2, k, .4, e.seed); } const q = e.state === 'act' ? 1 - smooth(0, .4, e.t) : 1; if (q > .02) { gl.put(7, e.goal, e.goal, lerp(6, 2.2, k) * 1.13, HOT, (18 + 30 * k) * q, .92); gl.put(4, e.goal, e.goal, 3.4, HOT, .5 * k * q); G.gfx.addLight(e.goal, HOT, 50 * k * q, 15); } if (e.state === 'act') { V.copy(e.pos).addScaledVector(e.vel, -.16); art.thread(V, W, .5, e.col, 1.1, 2, LINE); } }
  if (e.state === 'stuck') { C.mouth(e, -1.7, W); W.addScaledVector(e.fwd, e.sunk * e.scale); art.glint(W, 3.6 * e.scale, GOLD, 1.3 * a.open, 0, 0, 1, e.seed); G.gfx.addLight(W, e.col, 90 * a.open, 17); }
  else if (C.time - e.ear.t < MEMORY && e.awake) { const k = 1 - (C.time - e.ear.t) / MEMORY; C.mouth(e, 2.1, W); art.glint(W, 2.4 * e.scale, e.col, .55 * k, 0, 0, .8, e.seed); } return false;
}
const LINE = { seed: .7 };

// ================================================================ the skein
// s = e.sk: birds[0..5] are followers (the machine itself is always the bird in front). trail: where the leader was, so that the V flows round a bend like a ribbon
const BIRDS = 6, BHP = 18, SWEEP = [28, 33, 38], TUMBLE = 4, TR = 96, N1 = 40, WIND = 1.2;
const bird = (e, i) => ({ type: 'skein', col: e.col, scale: e.scale * .94, seed: (e.seed * 5 + i * .37) % 1, elite: e.elite, pos: e.pos.clone(), quat: e.quat.clone(), vel: vec(), pop: 1, a: { open: 0, charge: 0, spin: e.seed * 6, clock: i * 3.1, flash: 0, crack: 0, swx: 0, swz: 0, vx: 0, vz: 0, apart: 0, form: e.a.form, dim: 0 } });
function foldSkein(e, C) {
  const s = e.sk = { e, birds: [], tp: new Float32Array(TR * 3), tr: new Float32Array(TR * 3), tt: new Float32Array(TR).fill(-1e3), ti: 0, beat: e.seed * 6, rate: 7, turn: e.seed < .5 ? -1 : 1, wide: 1, wideT: 0, path: new Float32Array(N1 * 3), len: 0, s: 0, ready: false, off: vec(), hitT: 0, held: false, feel: 0, first: 0, veerT: 0, veer: vec(), side: vec(1, 0, 0), up: vec(0, 1, 0), lastV: vec() };
  for (let i = 0; i < BIRDS; i++) { const b = bird(e, i), q = { i, b, rank: 1 + (i >> 1), side: i % 2 ? 1 : -1, hp: e.hpMax, tum: 0, ax: vec(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize(), was: vec(), lit: 0, put: false }; b.pos.addScaledVector(e.heading, -2.4 * q.rank); q.t = { pos: b.pos, vel: b.vel, radius: 1.05 * e.scale, alive: true, kind: 'skein-bird', name: 'skein', says: FIRE, owner: e, hit: (n, pt, dir, kind) => hitBird(q, s, C, n, pt, dir, kind), push: v => b.vel.addScaledVector(v, .9) }; C.G.targets.push(q.t); q.on = true; s.birds.push(q); }
  (C.skeins ||= []).push(s);
}
const tumbling = e => e.state === 'tumble';
function hitLead(e, C, { kind }) { return { mul: tumbling(e) ? 2 : 1 }; }
function hitBird(q, s, C, n, pt, dir, kind) {
  const e = s.e, b = q.b; if (!q.t.alive || !(n > 0)) return 'absorb'; C.wake(e, true); q.hp -= n * (tumbling(e) ? 2 : 1); b.a.flash = calm(C) ? .3 : 1; b.a.crack = clamp(1 - q.hp / e.hpMax); if (dir) b.vel.addScaledVector(V.copy(dir).normalize(), 5); if (q.hp > 0) return 'hurt';
  tear(b, C); lost(C, q.t); s.birds.splice(s.birds.indexOf(q), 1); regroup(s); C.G.director.addScore?.(20, b.pos, ''); return 'dead';
}
function tear(b, C) { const G = C.G; G.fx.shards(b.pos, 9, WHITE, 11); G.fx.burst(b.pos, b.col, 10, 8, { life: .7 }); G.fx.flash(b.pos, b.col, 40, 12, .2); C.snd('skein-break', b, .8, 1.15 + .3 * C.rnd()); }
// Whoever is left closes up, so the V never has a gap
const regroup = s => s.birds.forEach((q, i) => { q.rank = 1 + (i >> 1); q.side = i % 2 ? 1 : -1; });
// The bright one goes: the rest have nobody to follow. The nearest of them will light next
function breakLead(e, C) {
  const s = e.sk; if (!s || !s.birds.length) return; let k = 0; for (let i = 1; i < s.birds.length; i++) if (s.birds[i].b.pos.distanceToSquared(e.pos) < s.birds[k].b.pos.distanceToSquared(e.pos)) k = i; const q = s.birds.splice(k, 1)[0], G = C.G; tear(e, C); G.fx.ring(e.pos, null, WHITE, 7, .45); G.fx.explode(e.pos, { size: 2.6, color: e.col, heat: .1, smoke: .1, debris: false, light: .8, shock: .4, shake: false }); C.snd('skein-break', e, 1, .9); G.director.addScore?.(50, e.pos, s.birds.length ? 'Leader down' : 'One left');
  lost(C, q.t); e.pos.copy(q.b.pos); e.vel.copy(q.b.vel); e.quat.copy(q.b.quat); e.fwd.set(0, 0, 1).applyQuaternion(e.quat); e.heading.copy(e.fwd); e.hp = q.hp; e.a.spin = q.b.a.spin; e.a.crack = q.b.a.crack; e.a.flash = 0; e.a.charge = 0; regroup(s); C.release(e); go(e, 'tumble'); e.cool = Math.max(e.cool, 1.5); s.ready = false; s.off.set(0, 0, 0); for (const o of s.birds) { o.tum = 1; o.put = false; } e.ax = q.ax; if (s.birds.length) teach(C, 'skein', 'The bright one leads', 'Without it the rest tumble. Shoot them before the next one lights.'); return false;
}
// Keeps a flier flying: always at speed, always turning
// and it feels ahead for what stands in the room (wheels, statues, engines), and goes over, under or round it
const WAYS = [vec(0, 1, 0), vec(0, -1, 0), vec(1, 0, 0), vec(-1, 0, 0)];
function fleet(e, C, sp) {
  const l = e.want.length(), s = e.sk; if (l < .5) e.want.copy(e.fwd).multiplyScalar(sp); else e.want.multiplyScalar(sp / l); if (C.time > s.feel) {
    s.feel = C.time + .2; D.copy(e.want).divideScalar(sp); if (C.G.weapons.kit.props(e.pos, D, 12, 1.3, 1.6).d >= 0) { X.crossVectors(D, UP).normalize(); let best = -1; for (let i = 0; i < 4; i++) { const u = WAYS[(i + s.first) % 4]; V.copy(D).multiplyScalar(.35).addScaledVector(X, u.x).addScaledVector(UP, u.y).normalize(); if (C.G.weapons.kit.props(e.pos, V, 9, 1.2, 1.6).d >= 0) continue; const r = C.G.world.raycast(e.pos, V, 12), q = r < 0 ? 12 : r; if (q > best) { best = q; s.veer.copy(V); } if (q > 9) { s.first = (i + s.first) % 4; break; } } if (best > 0) s.veerT = C.time + .55; } }
  if (C.time < s.veerT) e.want.lerp(V.copy(s.veer).multiplyScalar(sp), .85);
}
function circle(e, C, dt, R, sp) { // a ring round the ship, but never the same ring: the flock leads itself round by a point ahead of it
  const s = e.sk, w = C.G.world, c = e.awake ? C.P.pos : e.home, now = C.time; if (s.t !== now) { s.t = now; s.fast = damp(s.fast ?? sp, e.vel.length(), 5, dt); s.duck = Math.max(0, (s.duck || 0) - dt); if (s.fast < sp * .4 && s.duck <= 0) { s.duck = 1.5; s.fast = sp; s.turn *= -1; s.tip = C.rnd() < .5 ? -1 : 1; } } /* something is in the way: over it or under it, and round the other way */
  const at = Math.atan2(e.pos.z - c.z, e.pos.x - c.x), lead = clamp(11 / Math.max(R, 6), .3, .9); for (let i = 0; i < 6; i++) { const r = R * (1 - (i % 3) * .28) + 5 * Math.sin(now * .37 + e.seed * 9), a = at + s.turn * lead * (i > 2 ? -1 : 1); H.set(Math.cos(a) * r, Math.sin(now * .55 + e.seed * 20) * r * .30 + (e.awake ? 4 : 0) + (s.duck > 0 ? s.tip * 13 : 0), Math.sin(a) * r).add(c); if (w.sd(H.x, H.y, H.z) > 3) { if (i > 2) s.turn *= -1; break; } if (i === 5) H.copy(c); }
  C.go(e, H, sp); fleet(e, C, sp); C.look(e, e.vel, 2.2, 1.1);
}
function glideSkein(e, C, dt) { circle(e, C, dt, 17, 12); return true; }
function skeinMind(e, C, dt) {
  const s = e.sk, P = C.P, sp = e.T.speed * cruise(C), G = C.G; if (e.state === 'cover') go(e, 'hunt');
  if (tumbling(e)) { // paper with nobody to follow: it falls, turning over, and can do no harm
    e.want.set(Math.sin(C.time * 2.3 + e.seed * 20) * 4, -3.2, Math.cos(C.time * 1.9 + e.seed * 11) * 4); e.boostAcc = .5; if (e.t > TUMBLE - .55) { e.charge = smooth(TUMBLE - .55, TUMBLE, e.t); if (!s.woke) { s.woke = true; C.snd('skein-call', e, .8, 1.25); } } if (e.t > TUMBLE) { s.woke = false; go(e, 'hunt'); e.cool = Math.max(e.cool, 1.4); e.flare = 1; G.fx.ring(e.pos, null, e.col, 5, .4); } return; }
  if (e.state === 'wind') { // the call runs down the line from the front, and each one answers; then all dip together
    const L = WIND * C.windK, k = clamp(e.t / L); e.charge = .55 + .45 * k; circle(e, C, dt, 34, sp * lerp(.8, .5, k)); e.want.y += 5 * Math.sin(k * Math.PI * .8); C.look(e, V.copy(e.dir).lerp(X.copy(e.vel).normalize(), 1 - k * .8), 2, .6); const at = Math.floor(k * (s.birds.length + 2)); while (e.n < Math.min(at, s.birds.length + 1)) { const q = e.n ? s.birds[e.n - 1] : null; if (q) q.lit = 1; C.snd('skein-call', q ? q.b : e, q ? .55 : .9, 1 + .09 * e.n); e.n++; }
    if (!s.ready && k > .38) { if (!lay(e, C)) { C.rest(e); e.cool = 1; return; } s.ready = true; } if (k >= 1) { go(e, 'act'); s.s = 0; s.hitT = 0; s.off.set(e.pos.x - s.path[0], e.pos.y - s.path[1], e.pos.z - s.path[2]); e.flare = 1; C.snd('skein-pass', e, 1, 1); } return; }
  if (e.state === 'act') {
    const v = SWEEP[C.diff] * cruise(C) * lerp(.72, 1, smooth(0, .22, s.s / s.len)); s.s += v * dt; e.charge = 1; place(s, Math.min(s.s + v * .10, s.len), H); H.addScaledVector(s.off, 1 - smooth(0, .55, s.s / s.len)); e.want.subVectors(H, e.pos).multiplyScalar(9).clampLength(0, v * 1.35); e.boostAcc = 5; C.look(e, e.vel, 3, .9);
    if (s.s >= s.len || e.t > 5 || e.t > .8 && e.vel.lengthSq() < 16) { s.ready = false; C.rest(e); go(e, 'hunt'); V.subVectors(e.pos, P.pos); s.turn = V.x * e.vel.z - V.z * e.vel.x > 0 ? 1 : -1; } return; }
  if (e.state === 'rest') go(e, 'hunt'); e.charge = .34; s.ready = false; if (!e.see && e.lost > 2) { C.go(e, P.pos, sp); fleet(e, C, sp); C.look(e, e.vel, 2.2, 1.1); return; } circle(e, C, dt, 33, sp * .86);
  if (e.see && e.d > 14 && e.d < 58 && e.cool <= 0 && C.mayStrike(e)) go(e, 'wind');
}
// The long curve of the sweep: down, through where the ship will be, and up on the other side
const pts = [vec(), vec(), vec(), vec(), vec()], best = new Float32Array(N1 * 3);
function lay(e, C) {
  const s = e.sk, P = C.P, w = C.G.world, sp = SWEEP[C.diff], d0 = e.pos.distanceTo(P.pos); T0.copy(P.pos).addScaledVector(P.vel, Math.min(1.9, WIND * C.windK * .6 + d0 / sp) * [.35, .7, .9][C.diff]); if (!w.clear(P.pos, T0, .5)) T0.copy(P.pos); D.subVectors(T0, e.pos); const d = Math.max(6, D.length()); D.divideScalar(d); X.crossVectors(D, UP); if (X.lengthSq() < .03) X.set(1, 0, 0); X.normalize(); Y.crossVectors(X, D).normalize(); let least = 99; const s0 = C.rnd() * 1.2;
  for (let i = 0; i < 8 && least > 0; i++) { const a = -Math.PI / 2 + (i % 2 ? -1 : 1) * (s0 + (i >> 1) * .55), b = clamp(d * .34, 5, 13) * (i > 3 ? .5 : 1); N.copy(X).multiplyScalar(Math.cos(a)).addScaledVector(Y, Math.sin(a)); // the belly of the curve hangs below more often than not
    pts[0].copy(e.pos); pts[1].lerpVectors(e.pos, T0, .5).addScaledVector(N, b); pts[2].copy(T0); pts[3].copy(T0).addScaledVector(D, 13).addScaledVector(N, -b * .7); pts[4].copy(T0).addScaledVector(D, 23).addScaledVector(N, -b * 1.9); let bad = 0, len = 0;
    for (let k = 0; k < N1; k++) { const t = k / (N1 - 1) * 4, j = Math.min(3, Math.floor(t)), f = t - j, p0 = pts[Math.max(0, j - 1)], p1 = pts[j], p2 = pts[j + 1], p3 = pts[Math.min(4, j + 2)]; for (let o = 0; o < 3; o++) { const g = o === 0 ? 'x' : o === 1 ? 'y' : 'z'; s.path[k * 3 + o] = .5 * (2 * p1[g] + (p2[g] - p0[g]) * f + (2 * p0[g] - 5 * p1[g] + 4 * p2[g] - p3[g]) * f * f + (3 * p1[g] - p0[g] - 3 * p2[g] + p3[g]) * f * f * f); } const q = k * 3; if (k) len += Math.hypot(s.path[q] - s.path[q - 3], s.path[q + 1] - s.path[q - 2], s.path[q + 2] - s.path[q - 1]); if (k > 1 && w.sd(s.path[q], s.path[q + 1], s.path[q + 2]) < 1.2) bad += t < 2.1 ? 3 : .5; }
    if (bad < 6) for (let k = 0; k < 6; k++) { const q = Math.round(k / 6 * (N1 - 1)) * 3, r = Math.round((k + 1) / 6 * (N1 - 1)) * 3; A.set(s.path[q], s.path[q + 1], s.path[q + 2]); B.set(s.path[r], s.path[r + 1], s.path[r + 2]).sub(A); const L = B.length(); if (C.G.weapons.kit.props(A, B.divideScalar(L || 1), L, .9, 1.8).d >= 0) bad += k < 4 ? 4 : 1; }
    if (bad < least) { least = bad; best.set(s.path); s.len = len; } } s.path.set(best); return least < 9;
}
const place = (s, d, out) => { const x = clamp(d / s.len) * (N1 - 1), i = Math.min(N1 - 2, Math.floor(x)), f = x - i, a = s.path; return out.set(lerp(a[i * 3], a[i * 3 + 3], f), lerp(a[i * 3 + 1], a[i * 3 + 4], f), lerp(a[i * 3 + 2], a[i * 3 + 5], f)); };
// The trail: where the leader was `ago` seconds since, and which way its wings lay
function back(s, now, ago, p, r) { const t = now - ago; let i = s.ti; for (let k = 0; k < TR - 1; k++) { const j = (i - 1 + TR) % TR; if (s.tt[j] <= t) { const t0 = s.tt[j], t1 = s.tt[i], f = t0 < -900 ? 1 : clamp((t - t0) / Math.max(1e-4, t1 - t0)), a = j * 3, b = i * 3; p.set(lerp(s.tp[a], s.tp[b], f), lerp(s.tp[a + 1], s.tp[b + 1], f), lerp(s.tp[a + 2], s.tp[b + 2], f)); r.set(lerp(s.tr[a], s.tr[b], f), lerp(s.tr[a + 1], s.tr[b + 1], f), lerp(s.tr[a + 2], s.tr[b + 2], f)); return; } i = j; } const a = i * 3; p.set(s.tp[a], s.tp[a + 1], s.tp[a + 2]); r.set(s.tr[a], s.tr[a + 1], s.tr[a + 2]); }
function poseLead(e, C, dt) { const s = e.sk, a = e.a; a.spin = s.beat + (tumbling(e) ? e.t * 3 : 0); if (tumbling(e) && dt > 0) { e.quat.multiply(Q.setFromAxisAngle(e.ax || UP, 3.2 * dt)); } a.open = tumbling(e) ? 0 : .3 + .5 * a.charge; }
function glowLead(e, C, dt, far) { const G = C.G, a = e.a, k = a.charge * a.form; if (k > .05) { C.art.glint(e.pos, (2.6 + 1.6 * k) * e.scale * (1 + smooth(30, 90, far)), WHITE, .55 * k, 0, 0, .6, e.seed); G.gfx.addLight(e.pos, e.col, 26 + 60 * k, 17); } if (e.flare > .05) C.art.glint(e.pos, 5, e.col, 1.4 * e.flare, 0, 0, .7); return true; }
const flock = {
  load(C) { C.skeins ||= []; }, clear(C) { for (const s of C.skeins || []) for (const q of s.birds) lost(C, q.t); if (C.skeins) C.skeins.length = 0; },
  update(C, dt) {
    const G = C.G, w = G.world; for (let k = C.skeins.length - 1; k >= 0; k--) {
      const s = C.skeins[k]; if (!s) continue; const e = s.e; if (!e.alive) { for (const q of s.birds) { lost(C, q.t); tear(q.b, C); } C.skeins.splice(k, 1); continue; } if (!e.drawn && !e.awake) continue; const P = e.friend?.P || G.player, now = C.time, own = dt * (e.pace ?? 1), a = e.a, tum = tumbling(e), act = e.state === 'act';
      if (own > 0) { // write down where the leader is, and how hard the wings must work
        if (now - s.tt[s.ti] > .012) { s.ti = (s.ti + 1) % TR; const i = s.ti * 3; s.side.set(1, 0, 0).applyQuaternion(e.quat); s.tt[s.ti] = now; s.tp[i] = e.pos.x; s.tp[i + 1] = e.pos.y; s.tp[i + 2] = e.pos.z; s.tr[i] = s.side.x; s.tr[i + 1] = s.side.y; s.tr[i + 2] = s.side.z; }
        if ((s.wideT -= own) <= 0) { s.wideT = .15; s.room = w.sd(e.pos.x, e.pos.y, e.pos.z); } s.wide = damp(s.wide, clamp(((s.room ?? 6) - 1.2) / 6, .12, 1) * (act ? .8 : 1), 2.4, own); const climb = clamp(e.vel.y / 9, -1, 1), work = act ? .15 : clamp(.62 + climb * .8 + .5 * Math.sin(now * .8 + e.seed * 9), 0, 1.25); s.rate = damp(s.rate, act ? 0 : lerp(1.2, 9.5, work), 3, own); // it beats hard going up, and glides
        const set = act ? 5.6 : 0; if (act || work < .22) { const at = ((s.beat - set) % TAU + TAU * 1.5) % TAU - Math.PI; s.beat -= at * Math.min(1, own * 3); } s.beat += s.rate * own; }
      s.hitT -= own; for (const q of s.birds) {
        const b = q.b, c = b.a; c.clock += dt; c.flash *= Math.exp(-8 * dt); c.form = a.form; q.lit = damp(q.lit, 0, e.state === 'wind' ? .6 : 2, dt); c.charge = damp(c.charge, tum ? 0 : act ? .5 : .05 + .8 * q.lit, 9, dt); c.open = damp(c.open, tum ? 0 : .3 + .4 * c.charge, 5, dt); if (!!e.friend === q.on) { q.on = !e.friend; const i = G.targets.indexOf(q.t); if (q.on && i < 0) G.targets.push(q.t); else if (!q.on && i >= 0) G.targets.splice(i, 1); }
        if (own > 0) { q.was.copy(b.pos);
          if (tum) { const f = q.i * 1.7 + e.seed * 9; b.vel.x += (Math.sin(now * 2.1 + f) * 4.5 - b.vel.x) * Math.min(1, own * 1.6); b.vel.y += (-3 - 2 * Math.sin(now * 3.1 + f) - b.vel.y) * Math.min(1, own * 1.6); b.vel.z += (Math.cos(now * 1.7 + f) * 4.5 - b.vel.z) * Math.min(1, own * 1.6); b.pos.addScaledVector(b.vel, own); if (w.collide(b.pos, .8, N) > 0) b.vel.addScaledVector(N, -b.vel.dot(N) * 1.3); b.quat.multiply(Q.setFromAxisAngle(q.ax, own * (2.4 + q.i * .35))); c.spin += own * (3 + q.i * .3); q.put = false; }
          else { const v = Math.max(9, e.vel.length()), gap = q.rank * lerp(3.3, 2.1, s.wide) / v; back(s, now, gap + (act ? 0 : .02 * Math.sin(now * 1.3 + q.i)), A, B); const out = q.side * q.rank * 2.15 * s.wide; A.addScaledVector(B, out); A.y += .22 * Math.sin(now * 1.9 + q.i * 1.9) + q.rank * .16; const near = Math.min(1, own * (q.put ? 11 : 3.2)); if (!q.put && b.pos.distanceToSquared(A) < 2.2) q.put = true; H.copy(b.pos); b.pos.lerp(A, near); b.pos.addScaledVector(b.vel, own * 0); if (w.sd(b.pos.x, b.pos.y, b.pos.z) < 1) w.collide(b.pos, .8, N); V.subVectors(b.pos, H).divideScalar(own); W.subVectors(V, b.vel); b.vel.lerp(V, Math.min(1, own * 14));
            // nose along its own way, wings banked into its own turn
            Z.copy(b.vel); if (Z.lengthSq() < 1) Z.copy(e.fwd); Z.normalize(); Y.set(0, 1, 0).applyQuaternion(e.quat).lerp(UP, .25); if (Math.abs(Y.dot(Z)) > .98) Y.set(0, 1, 0).applyQuaternion(b.quat); X.crossVectors(Y, Z).normalize(); Y.crossVectors(Z, X); Q.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); b.quat.slerp(Q, 1 - Math.exp(-9 * own)); c.spin = s.beat - q.rank * .8 - (act ? 0 : q.side * .12); } }
        C.art.body(b); if (act && s.hitT <= 0) strikeShip(s, q.b, q.was, C, P); if (c.charge > .15) { C.art.glint(b.pos, 2.1, b.col, .5 * c.charge, 0, 0, .6, b.seed); }
      }
      if (act && s.hitT <= 0) strikeShip(s, e, s.lastV.copy(e.pos).addScaledVector(e.vel, -dt), C, P); if (tum && e.t < .1) for (const q of s.birds) q.b.a.charge = 0; foresee(s, C, P);
    }
  }
};
function strikeShip(s, b, was, C, P) { if (!P.alive || C.G.state !== 'play') return; D.subVectors(b.pos, was); const l = D.lengthSq(), t = l > 1e-6 ? clamp(V.subVectors(P.pos, was).dot(D) / l) : 0; if (V.copy(was).addScaledVector(D, t).distanceTo(P.pos) > P.radius + .95 * s.e.scale) return; s.hitT = .9; P.hurt(12 * s.e.dmg, b.pos, 'skein'); P.vel.addScaledVector(D.normalize(), 8); C.G.fx.shards(b.pos, 8, WHITE, 10); C.snd('skein-break', b, .7, 1.5); }
// The curve is there to be seen before they fly it: a fine line with light running along it, and a ring where it will come closest
function foresee(s, C, P) {
  const e = s.e; if (!s.ready || e.state !== 'wind' && e.state !== 'act') return; const wind = e.state === 'wind', k = wind ? smooth(.38, .75, e.t / (WIND * C.windK)) : 1, gone = wind ? 0 : s.s / s.len, glow = C.G.weapons.draw.glow, n = 16, run = (C.time * 2.4) % 1; place(s, 0, A); if (wind) V.copy(e.pos); else V.copy(e.pos);
  for (let i = 0; i < 9; i++) { const u0 = Math.max(gone, i / 9 * .92), u1 = Math.min(k * .92, (i + 1) / 9 * .92); if (u1 - u0 < .01) continue; place(s, u0 * s.len, V); place(s, u1 * s.len, W); if (V.distanceTo(P.pos) > 3) C.art.thread(V, W, .085, e.col, 1.9, 1, SOLID); }
  for (let i = 0; i < n; i++) { const u = (i + run) / n * .92; if (u < gone + .03 || u > k) continue; place(s, u * s.len, V); place(s, Math.min(1, u + .035) * s.len, W); const f = smooth(3, 12, V.distanceTo(P.pos)); if (f > .02) glow.put(0, V, W, .34 + V.distanceTo(P.pos) * .011, e.col, 2.1 * f, 0, 0); }
  let at = 0, bd = 1e9; for (let i = 2; i < N1; i++) { const q = i * 3, d = (s.path[q] - P.pos.x) ** 2 + (s.path[q + 1] - P.pos.y) ** 2 + (s.path[q + 2] - P.pos.z) ** 2; if (d < bd) { bd = d; at = i; } } const u = at / (N1 - 1); if (bd > 500 || !wind && gone > u) return; V.set(s.path[at * 3], s.path[at * 3 + 1], s.path[at * 3 + 2]); const left = wind ? 1 : clamp((u - gone) / Math.max(u, .1)); if (V.distanceTo(P.pos) > 2.2) glow.put(7, V, V, lerp(2.4, 7, left) * 1.13, bd < 16 ? HOT : e.col, 26 * k, .92);
}
const SOLID = { seed: .85 };

// ================================================================ the swell
const FULL = 110, HOLD = .42, BLAST = 11, SHUT = 14;
function pleatSwell(e) { e.fill = 0; e.quietT = 0; e.stepN = 0; e.model = new THREE.Matrix4(); e.size = .1; e.sizeV = 0; e.alone = 0; e.lean = 0; e.full = FULL * (e.elite ? 1.5 : 1); }
function fillSwell(e, C, { amount, dir }) { if (e.state === 'gone' || e.state === 'burst') return { absorb: true }; C.wake(e, true); blow(e, C, amount); if (dir) e.vel.addScaledVector(dir, Math.min(2.5, amount * .1)); return { mul: 0 }; }
// Its hull is what it can still take in: the bar falls as it fills, and is never empty before it bursts
const gauge = e => { e.hp = Math.max(1, e.hpMax * (1 - e.fill / e.full)); };
function blow(e, C, n) {
  e.fill += n; gauge(e); e.quietT = 0; e.alone = 0; e.sizeV += Math.min(3, n * .22); const k = Math.min(5, Math.floor(e.fill / e.full * 5)); if (k > e.stepN) { e.stepN = k; C.snd('swell-fill', e, .9, .62 * 2 ** (7 / 12 * (k - 1) * .72)); } /* up in fifths, near enough, and never out of hearing */ if (C.G.state === 'play' && e.d < 60) teach(C, 'swell', 'It fills with what you shoot', 'It bursts among its own kind. Let it be, and it shrinks.');
  if (e.fill >= e.full && e.state !== 'burst') { C.release(e); go(e, 'burst'); C.snd('swell-fill', e, 1, 2.6); }
}
function driftSwell(e, C) { C.go(e, e.wp, 2.6); V.copy(e.vel).setY(0); if (V.lengthSq() > .3) C.look(e, V, .5); settle(e, C); return true; }
// Air goes out of it when it is let be. The tone goes down as it does
function settle(e, C) { const dt = C.dt; e.quietT += dt; if (e.quietT > 1.5 && e.fill > 0 && e.state !== 'burst') { e.fill = Math.max(0, e.fill - 24 * dt); const k = Math.floor(e.fill / e.full * 5); if (k < e.stepN - 1) { e.stepN = k + 1; if (e.d < 60) C.snd('swell-fill', e, .3, .5 + .12 * k); } } }
function swellMind(e, C, dt) {
  const G = C.G, P = C.P, cr = cruise(C); if (e.state === 'cover' || e.state === 'wind' || e.state === 'act') go(e, 'hunt'); const f = e.fill / e.full;
  if (e.state === 'burst') { e.charge = 1; e.open = 1; e.want.set(0, 0, 0); if (e.t > HOLD) pop(e, C); return; }
  if (e.state === 'gone') { // it has nobody left to stand by: it lets go of all its air and is off
    e.fill = Math.max(0, e.fill - 80 * dt); e.boostAcc = 6; e.age2 = (e.age2 || 0) + dt; V.set(Math.sin(e.t * 9 + e.seed * 9), Math.cos(e.t * 7.3) * .8 + .5, Math.cos(e.t * 8.1 + e.seed)).normalize(); e.want.copy(V).multiplyScalar(26 * (1 - e.t / 2.2)); C.look(e, V, 4); if ((e.smokeT -= dt) <= 0) { e.smokeT = .06; G.fx.smoke(e.pos, V.multiplyScalar(-3), .8, .8, PUFF); } if (e.t > 1.7) { G.fx.shards(e.pos, 6, GOLD, 5); e.T.kill = null; C.kill(e, null, 'self', true); e.T.kill = never; } return; }
  settle(e, C); e.charge = f * .85; e.open = f;
  // it comes and stands among its own, between them and you, and drifts nearer
  let near = null, bd = 60 * 60, n = 0; for (const o of C.list) { if (o === e || o.type === 'swell' || o.type === 'gleaner' || !!o.friend !== !!e.friend) continue; const d = o.pos.distanceToSquared(e.pos); if (d < 70 * 70 && o.type !== 'bellwether') n++; if (d < bd) { bd = d; near = o; } }
  if (!n) { e.alone += dt; if (e.alone > SHUT && f < .5) { go(e, 'gone'); C.snd('gleaner-run', e, .6, 1.7); return; } } else e.alone = 0;
  if (near) H.copy(near.pos).lerp(P.pos, e.d > 30 ? .34 : .2); else H.copy(P.pos).addScaledVector(e.dir, -13); if (e.see && e.d < 11) H.copy(e.pos).addScaledVector(e.dir, -8); C.go(e, H, e.T.speed * cr * (e.friend ? 1.6 : 1) * (1 - .4 * f)); e.want.y += Math.sin(C.time * .9 + e.seed * 9) * .8; V.copy(e.dir).setY(0); if (V.lengthSq() > .01) C.look(e, V, .8, .2);
}
const PUFF = new THREE.Color(.40, .36, .33), never = () => false;
function pop(e, C) {
  const G = C.G, P = G.player, p = e.pos, R = BLAST * e.scale / 1.1, by = p.distanceTo(P.pos); e.T.kill = null; C.kill(e, null, 'burst', true); e.T.kill = never; G.noise?.make('blast', p, .35, 100); G.fx.explode(p, { size: 7.5, color: e.col, heat: .55, smoke: .6, debris: 4, light: 1.1, shock: 1.2 }); G.fx.shards(p, 22, WHITE, 19); G.fx.ring(p, null, GOLD, R * 1.4, .5); G.gfx.wave?.(p, e.col, { speed: 46, life: .7, strength: .9, wide: 2.5 }); C.snd('swell-burst', e, 1); C.snd('explode-s', e, .8, .8); let n = 0;
  if (P.alive && !e.friend && by < R + P.radius) { P.hurt(18 * e.dmg, p, 'swell'); P.vel.addScaledVector(V.subVectors(P.pos, p).normalize(), 18 * (1 - by / (R + 4))); }
  for (const o of [...C.list]) { if (!o.alive || o.ghost || o === e || e.friend && o.friend) continue; const d = o.pos.distanceTo(p) - o.r; if (d > R) continue; N.subVectors(o.pos, p).normalize(); if (o.fill !== undefined && o.type === 'swell') { blow(o, C, 60); n++; continue; } n++; o.hit(60 * (e.elite ? 1.4 : 1), B.copy(o.pos).addScaledVector(N, -o.r * .8), D.copy(N), 'swell'); if (o.alive) o.push?.(D.copy(N).multiplyScalar(18 * (1 - d / R * .6))); } if (n) G.director.addScore?.(40 * n, p, n > 1 ? 'Great breath' : '');
}
// Drawn out along its own X, fatter as it fills, and always breathing
function poseSwell(e, C, dt) { gauge(e); e.a.crack = 0; /* full is not broken */ const f = e.fill / e.full, br = .5 + .5 * Math.sin(e.a.clock * 1.5), to = e.state === 'burst' ? 1.22 + .10 * Math.sin(e.t * 60) * (calm(C) ? .3 : 1) : e.state === 'gone' ? .02 : .06 + .13 * br * (1 - f) + 1.0 * f; e.sizeV += ((to - e.size) * 90 - e.sizeV * 11) * dt; e.size = clamp(e.size + e.sizeV * dt, 0, 1.4); const k = e.size; e.lean = damp(e.lean, clamp(e.vel.dot(V.set(1, 0, 0).applyQuaternion(e.quat)) * .06, -.3, .3) + .07 * Math.sin(e.a.clock * .8), 3, dt); e.model.makeRotationZ(e.lean); e.model.multiply(M4.makeScale(.52 + .95 * k, .92 + .34 * k, .92 + .34 * k)); e.radius = e.r * (.85 + .5 * k); e.a.open = f; }
function glowSwell(e, C, dt, far) { const G = C.G, f = clamp(e.fill / e.full), hot = e.state === 'burst'; G.gfx.addLight(e.pos, e.col, (8 + 110 * f * f + (hot ? 160 * (calm(C) ? .4 : 1) : 0)) * e.a.form, 12 + 9 * f); C.art.glint(e.pos, (2.2 + 2.4 * f) * e.scale * (1 + .6 * smooth(30, 90, far)), e.col, (.2 + 1.1 * f) * e.a.form, 0, 0, 2.2, e.seed); if (f > .55 || hot) { const k = hot ? 1 : smooth(.55, 1, f), gl = G.weapons.draw.glow; gl.put(7, e.pos, e.pos, BLAST * e.scale / 1.1 * 1.13 * (hot ? lerp(1, .5, e.t / HOLD) : 1), hot ? WHITE : e.col, (6 + 34 * k) * (calm(C) ? .6 : 1), .92); } return true; }

export const MINDS = { harker: harkerMind, skein: skeinMind, swell: swellMind };
export const systems = [flock];

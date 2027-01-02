// The deeper choir: winder, sower, fulgur. Same rules as enemy-minds.js: announce, act, then leave something open.
// `systems` holds what outlives a single mind: wrecks that may be called back, seeds and what they grow into, the charge three rods share.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { BUD } from './signs-choir.js'; import { FIRE } from './signs-say.js';
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = vec(), W = vec(), N = vec(), A = vec(), B = vec(), D = vec(), H = vec(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), UP = vec(0, 1, 0), ZED = vec(0, 0, 1), TAU = Math.PI * 2;
const MINT = new THREE.Color(.26, 1, .66), GREEN = new THREE.Color(.42, 1, .30), ROSE = new THREE.Color(1, .30, .58), VOLT = new THREE.Color(1, .82, .22), DOWN = new THREE.Color(1, .82, .88), HARD = { nova: .5, singularity: .6, auger: .5, seedstone: .5 };
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
const once = new Set(), teach = (C, id, text, sub) => { if (once.has(id) || C.G.demo || C.G.state !== 'play') return; once.add(id); C.G.events.emit('toast', { text, sub, tone: 'info', time: 5 }); };
const lost = (C, o) => { o.alive = false; const i = C.G.targets.indexOf(o); if (i >= 0) C.G.targets.splice(i, 1); };
// Something drawn like a machine, but owned by one
const piece = (type, col, scale, seed, elite) => ({ type, col, scale, seed, elite, pos: vec(), quat: new THREE.Quaternion(), vel: vec(), pop: 1, a: { open: 0, charge: 0, spin: seed * 6, clock: seed * 30, flash: 0, crack: 0, swx: 0, swz: 0, apart: 0, form: 1, dim: 0 } });
// Turns a piece so that +Z runs along `dir`, leaning towards `up`
const face = (q, dir, up) => { N.crossVectors(up, dir); if (N.lengthSq() < 1e-5) N.set(1, 0, 0).cross(dir); if (N.lengthSq() < 1e-5) N.set(0, 0, 1).cross(dir); N.normalize(); B.crossVectors(dir, N).normalize(); return q.setFromRotationMatrix(M4.makeBasis(N, B, dir)); };
function orbit(e, C, near, far, speed, lift = 0) {
  const P = C.P; if (!e.see && e.lost > 1.2) { C.go(e, P.pos, speed); return; }
  e.turnT -= C.dt; if (e.turnT <= 0) { e.turnT = 1.8 + C.rnd() * 2.6; e.lat = C.rnd() < .5 ? -1 : 1; e.lift = lift + (C.rnd() - .5) * 1.1; }
  V.copy(e.dir).cross(UP); if (V.lengthSq() < .05) V.set(1, 0, 0); V.normalize().multiplyScalar(e.lat * .75); V.y += e.lift * .6; const k = clamp((e.d - (near + far) / 2) / (far - near) * 2, -1.3, 1.3); V.addScaledVector(e.dir, Math.abs(k) < .25 ? 0 : k); e.want.copy(V).clampLength(0, 1).multiplyScalar(speed);
}
// What has come loose tumbles, comes apart and is gone
const drop = (C, p, vel, sp = 4) => { p.vel.copy(vel); p.ax = vec(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize(); p.sp = sp * (C.rnd() < .5 ? -1 : 1); C.scraps.push(p); };

// size, r, hp, ... as in enemy-minds.js
export const TYPES = {
  winder: { size: 1.2, r: 1.3, hp: 52, speed: 17, acc: 26, turn: 4, mass: 1.7, wake: 90, score: 240, cost: 2.4, token: .75, cool: 2.6, color: [.26, 1, .66], cap: 12, pitch: 1.25, lamp: 4.5, heat: .25, struck: hitWinder, pose: poseWinder, glow: glowWinder, kill: endWinder },
  'winder-key': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [.26, 1, .66], cap: 18 }, 'winder-dial': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [.26, 1, .66], cap: 8 },
  sower: { size: 1.3, r: 1.75, hp: 48, speed: 17, acc: 24, turn: 2, mass: 1.1, wake: 84, score: 280, cost: 2.6, token: 0, cool: 3.4, color: [1, .30, .58], cap: 12, pitch: 1.6, lamp: 6, heat: 0,
    struck: hitSower, burst: endSower, drops(e, C) { for (let i = 0; i < 2; i++) C.G.pickups.drop?.('light', e.pos.clone(), vec(C.rnd() - .5, C.rnd() * .6, C.rnd() - .5).multiplyScalar(8)); } },
  'sower-seed': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .30, .58], cap: 14 }, 'sower-pod': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [.42, 1, .30], cap: 16 }, 'sower-bell': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .30, .58], cap: 16 },
  fulgur: { size: .95, r: 1.65, hp: 34, speed: 25, acc: 46, turn: 3, mass: 1, wake: 95, score: 150, cost: 3.6, token: 1.25, cool: 2.3, color: [1, .80, .17], cap: 26, pitch: 1.45, lamp: 5, heat: .1, spawn: rodUp, struck: hitRod, patrol: driftRod, pose: poseRod, burst: endRod }
};

// ================================================================ the winder
// Whom it can call back: whole machines only. Nothing small, nothing rooted, nothing that travels in company, and nothing twice
const GONE = new Set(['winder', 'mote', 'tick', 'canticle', 'stalk', 'twin', 'reliquary', 'fulgur']), HOURS = 2.5, REACH = 48;
const mayReturn = (e, kind) => !!e && !GONE.has(e.type) && !e.rewound && !e.mini && !e.boss && !e.T?.small && kind !== 'self' && kind !== 'brood';
const winds = {
  load(C) { C.fallen ||= []; C.scraps ||= []; if (!C.mourns) { C.mourns = true; C.G.events.on('enemy-dead', ev => { const e = ev.enemy; if (!mayReturn(e, ev.kind)) return; C.fallen.push({ e, t: C.time, taken: false }); if (C.fallen.length > 14) C.fallen.shift(); for (const o of C.list) if (o.type === 'winder' && !o.awake && o.pos.distanceTo(e.pos) < REACH) C.wake(o); }); } },
  clear(C) { if (C.fallen) C.fallen.length = 0; if (C.scraps) C.scraps.length = 0; },
  update(C, dt) {
    const L = C.scraps; for (let i = C.fallen.length - 1; i >= 0; i--) if (C.time - C.fallen[i].t > 9) C.fallen.splice(i, 1);
    for (let i = L.length - 1; i >= 0; i--) { const p = L[i], a = p.a; p.vel.y -= 11 * dt; p.vel.multiplyScalar(Math.exp(-.5 * dt)); p.pos.addScaledVector(p.vel, dt); p.quat.premultiply(Q.setFromAxisAngle(p.ax, p.sp * dt)); a.clock += dt; a.flash *= Math.exp(-7 * dt); a.apart = Math.min(1, a.apart + dt * 1.25); a.dim = Math.min(1, a.dim + dt * 1.4); if (a.apart >= 1) { L.splice(i, 1); continue; } if (dt > 0) C.G.world.collide(p.pos, .5, N); C.art.body(p); }
  }
};
function startWinding(e, C, m) {
  const o = m.e, w = C.G.world, g = piece(o.type, o.T.col, o.scale / (o.elite ? 1.28 : 1), o.seed, false); m.taken = true; g.pos.copy(o.pos); g.from = o.pos.clone(); g.to = o.pos.clone(); if (w.sd(g.to.x, g.to.y, g.to.z) < o.T.r * g.scale + 1.2) C.makeRoom(g.to, o.T.r * g.scale + 1.2); g.quat.copy(o.quat); g.end = new THREE.Quaternion(); g.start = o.quat.clone(); face(g.end, V.subVectors(C.P.pos, g.to).setY(0).normalize(), UP); if (o.type === 'cantor') g.end.setFromUnitVectors(ZED, V.set(0, -1, 0));
  g.a.apart = 1; g.a.crack = 1; g.a.dim = 1; e.ghostOf = o; e.call = g; e.hour = 0; e.dial ||= piece('winder-dial', MINT, 1, e.seed, false); go(e, 'wind'); C.snd('winder-wind', e, 1, 1); C.snd('chime-wake', { pos: g.pos }, .35, .6);
  const key = e.keyT = { pos: vec().copy(e.key.pos), radius: 1.35 * e.scale, alive: true, kind: 'winder-key', name: 'winder-key', says: FIRE, weak: true, hp: 21 * (e.elite ? 1.7 : 1), hit: (n, pt, dir) => hitKey(e, C, n, pt, dir), push: v => e.push?.(v) }; C.G.targets.push(key); teach(C, 'rewind', 'It is winding time back', 'Shoot the turning key before the hand comes round, and what fell stays fallen.');
}
// The wreck falls a second time, and for good
function letFall(e, C) { if (e.keyT) { lost(C, e.keyT); e.keyT = null; } const g = e.call; e.call = null; e.ghostOf = null; if (!g) return; C.release(e); g.a.apart = Math.max(.12, Math.min(.8, g.a.apart)); drop(C, g, V.set(0, 1, 0)); C.G.fx.ring(g.pos, V.subVectors(C.P.pos, g.pos).normalize(), MINT, 6, .5); C.G.fx.shards(g.pos, 12, MINT, 9); }
function hitKey(e, C, n, pt, dir) {
  const k = e.keyT, G = C.G; if (!k?.alive || !e.alive || !(n > 0)) return 'absorb'; k.hp -= n; e.key.a.flash = 1; e.key.a.crack = clamp(1 - k.hp / 21); if (C.time > e.hitSnd) { e.hitSnd = C.time + .07; C.snd('armor', k, .8, 1.5); G.fx.sparks(pt || k.pos, V.set(0, 1, 0), 9, { color: MINT, speed: 15, spread: 1, life: .5, size: .06 }); } if (k.hp > 0) return 'hurt';
  letFall(e, C); e.keyless = true; V.copy(e.fwd).multiplyScalar(-9); if (dir?.lengthSq?.() > .01) V.addScaledVector(W.copy(dir).normalize(), 9); V.y += 6; const b = e.key; e.key = piece('winder-key', MINT, e.scale, e.seed, e.elite); b.a.apart = .02; drop(C, b, V, 14); G.fx.explode(k.pos, { size: 3.4, color: MINT, heat: .1, smoke: .2, debris: false, light: .8, shock: .7, shake: false }); G.fx.sparks(k.pos, W.copy(e.fwd).negate(), 40, { color: VOLT, speed: 24, spread: .8, life: .9, size: .06 }); C.snd('shatter', k, 1, .8); C.snd('esc-break', k, .8, 1.3); G.director.addScore?.(120, k.pos, 'Undone'); go(e, 'spent'); e.whirl = 26; return 'dead';
}
function hitWinder(e, C, { kind }) { if (e.state === 'spent') return { mul: 1.6 }; if (e.state === 'wind') return { mul: Math.max(.3, HARD[kind] || 0), armour: true }; e.vexed = 1; return { mul: 1.15 }; }
function endWinder(e, C) { letFall(e, C); if (!e.keyless && e.key) { V.set(C.rnd() - .5, .5, C.rnd() - .5).multiplyScalar(9).add(e.vel); const b = e.key; e.key = piece('winder-key', MINT, e.scale, e.seed, e.elite); drop(C, b, V, 8); } e.keyless = false; }
function giveBack(e, C) {
  const g = e.call, o = e.ghostOf, G = C.G; lost(C, e.keyT); e.keyT = null; e.call = null; e.ghostOf = null; const n = C.spawn(o.type, g.to, { awake: true, home: o.home }); if (!n) { drop(C, g, V.set(0, 1, 0)); return; } const T = n.T;
  // Half its strength, a quarter of its worth, and a pale light on it that says it will not come back a second time
  n.T = Object.assign(Object.create(T), { score: T.score * .25, drops: () => false, glow(q, C, dt, far) { if (!q.ghost) C.art.glint(q.pos, q.r * 1.9, MINT, .42 + .12 * Math.sin(C.time * 5 + q.seed * 9), 0, 0, q.r * .5); return T.glow?.(q, C, dt, far); } });
  n.pos.copy(g.to); n.wp.copy(g.to); n.quat.copy(g.quat); n.fwd.set(0, 0, 1).applyQuaternion(n.quat); if (n.tail) for (const t of n.tail) t.copy(g.to); n.rewound = true; if (o.type === 'burr') n.mini = true; n.hp = n.hpMax * .5; n.a.form = 1; n.a.crack = .6; n.a.flash = 1; n.seed = g.seed; n.pop = 1.3; n.t = -.7; n.cool = 1.8 + C.rnd(); n.vel.set(0, 1, 0);
  C.snd('winder-rewind', n, 1, 1); C.snd('echo-right', n, .7, .75); G.fx.ring(g.pos, V.subVectors(C.P.pos, g.pos).normalize(), MINT, 13, .6); G.fx.flash(g.pos, MINT, 260, 30, .45); G.fx.burst(g.pos, MINT, 34, 14, { life: .9 }); G.gfx.wave?.(g.pos, MINT, { speed: 46, life: 1.3, strength: .8, wide: 3 }); G.gfx.shock?.(g.pos, 13, .035, .5);
}
function winderMind(e, C, dt) {
  const P = C.P, w = C.G.world, sp = e.T.speed; if (e.state === 'cover') go(e, 'hunt'); if (e.call && e.state !== 'wind') letFall(e, C); // something broke its concentration
  if (e.state === 'spent') { // the spring lets go of everything at once
    e.whirl *= Math.exp(-.9 * dt); e.want.set(0, 0, 0); e.open = 1; e.charge = .8; C.look(e, V.set(Math.cos(e.t * 9), Math.sin(e.t * 13) * .6, Math.sin(e.t * 9)), 4); e.vel.x += (C.rnd() - .5) * 60 * dt; e.vel.y += (C.rnd() - .4) * 60 * dt; e.vel.z += (C.rnd() - .5) * 60 * dt; if (C.rnd() < dt * 40) C.G.fx.sparks(e.pos, A.copy(e.fwd).negate(), 4, { color: VOLT, speed: 17, spread: .8, life: .6, size: .05 }); if (e.t > 1.15) { C.kill(e, null, 'key', true); e.keyless = !e.alive; } return; }
  if (e.state === 'wind') {
    const g = e.call, L = HOURS * [1.2, 1, .9][C.diff]; if (!g || !e.keyT) { C.rest(e); return; } const k = clamp(e.t / L); e.charge = .25 + .75 * k; e.open = 0; e.want.subVectors(e.pos, P.pos); e.want.multiplyScalar(2.5 / Math.max(1, e.want.length()));
    // it turns its side to you, tail a little towards you: the key can always be seen, and reached
    A.subVectors(g.pos, e.pos).normalize(); A.addScaledVector(e.dir, -A.dot(e.dir)); if (A.lengthSq() < .04) A.crossVectors(e.dir, UP); A.normalize().addScaledVector(e.dir, .42); C.look(e, A, 1.6); return callBack(e, C, dt, g, k); }
  if (e.state === 'answer') { // it never begins it, but it will not be struck for nothing
    const L = .8 * C.windK, k = clamp(e.t / L); C.look(e, e.dir, 2.4); e.want.multiplyScalar(0); e.charge = k; C.mouth(e, 3.5, W); C.art.glint(W, 2.8, e.col, 1.5 * k, 2, k, .5, e.seed); if (e.t < L) return; C.aim(e, 27, A, .25); D.crossVectors(A, e.up).normalize(); for (let i = -1; i <= 1; i++) C.shoot(e, W, V.copy(A).addScaledVector(D, i * .2).normalize(), { speed: 27, damage: 6, size: .55, life: 3.2, kind: 'ring', homing: 0, knock: i ? 0 : 7 }); C.snd('enemy-shot', e, .8, 1.3); e.flare = 1; e.vexed = 0; C.rest(e); return; }
  if (e.state === 'rest') { e.open = 1; e.want.set(0, 0, 0); C.look(e, e.dir, .8); if (e.t > 1.2) go(e, 'hunt'); return; }
  // Keeps behind the others, waiting. With no one left to wait on it comes to look at you
  e.open = .75 + .25 * Math.sin(C.time * 1.3 + e.seed * 9); let m = null, bd = REACH; for (const f of C.fallen) if (!f.taken) { const d = f.e.pos.distanceTo(e.pos); if (d < bd) { bd = d; m = f; } }
  if (m && e.cool <= 0 && e.a.form >= 1 && C.list.length < 58) { if ((e.eyeT = (e.eyeT || 0) - dt) <= 0) { e.eyeT = .2; if (bd < 9 || w.clear(e.pos, m.e.pos, .1)) { startWinding(e, C, m); return; } } C.go(e, m.e.pos, sp * 1.3); C.look(e, e.want, 1); return; }
  if (e.vexed && e.see && e.d < 60 && C.mayStrike(e, true)) { go(e, 'answer'); C.snd('enemy-charge', e, .7, 1.5); return; }
  if ((e.palT = (e.palT || 0) - dt) <= 0) { e.palT = 1.4; e.pal = null; let b = 60; for (const o of C.list) if (o !== e && o.awake && !o.ghost && o.type !== 'winder' && o.type !== 'sower') { const d = o.pos.distanceTo(e.pos); if (d < b) { b = d; e.pal = o; } } }
  if (e.pal?.alive && e.d > 20) { A.subVectors(e.pal.pos, P.pos); const d = A.length() || 1; H.copy(e.pal.pos).addScaledVector(A, 13 / d); H.y += 3; if (w.sd(H.x, H.y, H.z) < 2) H.copy(e.pal.pos); C.go(e, H, sp); if (e.pos.distanceToSquared(H) < 60) e.want.multiplyScalar(.3); } else orbit(e, C, 27, 42, sp * .8, .2);
  C.look(e, e.dir, .9, .2);
}
// The wreck, falling back together
function callBack(e, C, dt, g, k) {
  const G = C.G, a = g.a, q = smooth(0, 1, k), lift = Math.min(1, k * 2.2); g.pos.lerpVectors(g.from, g.to, smooth(0, 1, lift)); g.pos.y += Math.sin(k * Math.PI) * .6; g.quat.slerpQuaternions(g.start, g.end, q); a.apart = Math.pow(1 - k, 1.35) * .96; a.dim = .75 * (1 - q); a.crack = 1 - .4 * q; a.open = .7 * (1 - q); a.charge = .3 + .7 * k; a.clock -= dt * 2; a.spin -= dt * 5; a.flash = .22 * (1 - q) + .5 * smooth(.9, 1, k) + .06 * Math.sin(e.t * 40); a.form = 1; C.art.body(g);
  const R = Math.max(2.6, TYPES_R(e) * g.scale * 1.75), born = smooth(0, .12, k), d = e.dial, cam = G.gfx.camera; d.pos.copy(g.pos); V.subVectors(cam.position, g.pos).normalize(); A.set(0, 1, 0).applyQuaternion(cam.quaternion); face(d.quat, V, A); d.scale = R * born * (1 + .06 * Math.max(0, 1 - (e.t * 4.8 % 1) * 5)); d.a.spin = k * TAU; d.a.charge = .15 + .5 * k; d.a.clock += dt; C.art.body(d);
  const hour = Math.floor(k * 12); if (hour > e.hour) { e.hour = hour; C.snd('gear-tick', g, .7, .8 + k * .7); }
  C.art.thread(e.key.pos, g.pos, .13 + .1 * k, MINT, 1.1 + 2 * k, 0, { seed: e.seed, sway: .5 * (1 - k * .6) }); C.art.glint(g.pos, R * 1.25, MINT, .5 + .6 * k, 2, k, .4, e.seed); C.art.glint(e.key.pos, 3.4 * e.scale, MINT, .5 + .7 * k + .5 * e.key.a.flash, 0, 0, .8); G.gfx.addLight(g.pos, MINT, 24 + 70 * k, 20); G.gfx.addLight(V.copy(e.key.pos).addScaledVector(e.fwd, -3.4 * e.scale), MINT, 9 + 13 * k, 11);
  if (k >= 1) { giveBack(e, C); C.rest(e); e.cool = Math.max(e.cool, 2.6); }
}
const TYPES_R = e => e.ghostOf?.T?.r || 1.6;
function poseWinder(e, C, dt) {
  const a = e.a; e.key ||= piece('winder-key', MINT, e.scale, e.seed, e.elite); const p = e.key, on = e.state === 'wind', rate = e.state === 'spent' ? -(e.whirl || 0) : on ? 2.2 + 9 * a.charge * a.charge : .45; e.turn2 = damp(e.turn2 ?? .4, rate, 5, dt); e.ang = (e.ang ?? e.seed * 6) + e.turn2 * dt; a.spin = e.ang; p.scale = e.scale * 1.22; p.quat.copy(e.quat).multiply(Q.setFromAxisAngle(ZED, e.ang)); p.pos.copy(e.pos).addScaledVector(e.fwd, -1.2 * e.scale); p.a.form = a.form; p.a.clock = a.clock; p.a.dim = a.dim; p.a.flash = Math.max(a.flash * .7, p.a.flash * Math.exp(-9 * dt)); p.a.crack = e.keyT ? p.a.crack : a.crack; p.a.charge = a.charge; p.pop = e.pop; p.elite = e.elite;
  if (e.keyT) e.keyT.pos.copy(e.pos).addScaledVector(e.fwd, -2.35 * e.scale); if (!e.keyless && e.d < 230) C.art.body(p);
}
function glowWinder(e, C) { if (e.awake && e.state !== 'wind' && !e.keyless && e.d < 100) C.art.glint(V.copy(e.pos).addScaledVector(e.fwd, -2.4 * e.scale), 1.7, MINT, .35 + .4 * Math.max(0, Math.sin(C.time * 2.2 + e.seed * 9)), 0, 0, .5); return false; }

// ================================================================ the sower
const BEDS = 9, NECK = 2.4; // how many can grow at once; how far the bud stands from its wall
// Finds bare rock with room before it, near where the ship is or is going
function findBed(e, C, out, norm) {
  const w = C.G.world, P = C.P, Lq = C.G.level.liquid; let best = -1e9; for (let i = 0; i < 15; i++) {
    V.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize(); if (i % 2) V.addScaledVector(e.dir, .5).normalize(); const h = w.raycast(e.pos, V, 44); if (h < 3) continue; W.copy(e.pos).addScaledVector(V, h); if (Lq && W.y < Lq.y + 2.5) continue; w.normal(W, N); B.copy(W).addScaledVector(N, 5.5); if (w.sd(B.x, B.y, B.z) < 2.2) continue; const d = W.distanceTo(P.pos); if (d < 13) continue;
    let q = -Math.abs(d - 27) + C.rnd() * 9; for (const p of C.beds) if (p.root.distanceToSquared(W) < 110) q -= 50; if (q > best && q > -45) { best = q; out.copy(W); norm.copy(N); } }
  return best > -1e9;
}
function plant(C, owner, root, norm) {
  const s = .92 + C.rnd() * .25, p = { state: 'bud', t: 0, grow: .02, lit: 0, eyeT: C.rnd() * .3, see: false, lampOn: false, n: 0, cool: 1.2, root: root.clone().addScaledVector(norm, -.1), norm: norm.clone(), lean: norm.clone(), pos: vec(), vel: vec(), radius: 1, r: 1, scale: s, seed: C.rnd(), col: ROSE, dmg: owner?.dmg || 1, owner, alive: true, kind: 'pod', name: 'pod', says: () => p.state === 'bud' ? BUD : FIRE, hp: 9, open: 0, charge: 0, fuse: 0, T: { mass: 9 }, dir: vec(), d: 99, hitSnd: 0 };
  p.bud = piece('sower-pod', GREEN, s, p.seed, false); p.bud.a.form = 0; p.bell = piece('sower-bell', ROSE, s, p.seed, false); face(p.bud.quat, p.norm, Math.abs(p.norm.y) > .9 ? ZED : UP); p.bell.quat.copy(p.bud.quat); p.hit = (n, pt) => hitPod(C, p, n, pt); p.push = () => {}; p.pos.copy(p.root).addScaledVector(p.norm, NECK * s); C.beds.push(p); C.G.targets.push(p); C.snd('sower-seed', p, .7, 1); C.G.fx.dust?.(p.root, p.norm, 1.2, 1); return p;
}
function hitPod(C, p, n, pt) {
  if (!p.alive || !(n > 0)) return 'absorb'; const G = C.G; if (p.state === 'bud') { p.hp -= n; p.bud.a.flash = 1; if (p.hp > 0) return 'hurt'; burstPod(C, p); return 'dead'; }
  p.hp -= n * (p.open > .5 ? 1.4 : .7); p.bell.a.flash = Math.min(1, p.bell.a.flash + .5); p.bell.a.crack = clamp(1 - p.hp / 34); if (C.time > p.hitSnd) { p.hitSnd = C.time + .07; G.fx.shards(pt || p.pos, 3, ROSE, 9); } if (p.hp > 0) return 'hurt';
  wilt(C, p, 7); G.fx.explode(p.pos, { size: 3.4, color: ROSE, heat: .05, smoke: .25, debris: false, light: .7, shock: .5, shake: false }); G.fx.shards(p.pos, 16, ROSE, 15); C.snd('shatter', p, .8, 1.25); G.director.addScore?.(60, p.pos, 'Bell broken'); if (C.rnd() < .35) G.pickups.drop?.('light', p.pos.clone(), p.norm.clone().multiplyScalar(6)); return 'dead';
}
// A bud broken while it is shut lets go of all the light it has drunk. The ship is made of light; the choir is not
function burstPod(C, p) {
  const G = C.G, k = p.grow, R = 8 + 6 * k; lost(C, p); C.beds.splice(C.beds.indexOf(p), 1); G.fx.explode(p.pos, { size: 5 + 5 * k, color: GREEN, heat: .05, smoke: .25, debris: false, light: 1, shock: 1, shake: false }); G.fx.shards(p.pos, 26, GREEN, 20); G.fx.ring(p.pos, V.subVectors(C.P.pos, p.pos).normalize(), GREEN, R * 1.5, .5); G.fx.burst(p.pos, GREEN, 40, 19, { life: 1 }); G.gfx.wave?.(p.pos, GREEN, { speed: 40, life: 1, strength: .7, wide: 3 }); C.snd('sower-burst', p, 1, 1); C.snd('shatter', p, .9, .8); p.bud.a.apart = .25; drop(C, p.bud, V.copy(p.norm).multiplyScalar(6));
  let n = 0; for (const o of [...C.list]) { if (!o.alive || o.ghost) continue; const d = o.pos.distanceTo(p.pos) - o.r; if (d > R) continue; n++; if (n < 5) G.fx.arc(p.pos, o.pos, GREEN, .14, .25, false); C.struck(o, (30 + 40 * k) * (1 - .45 * Math.max(0, d) / R), o.pos.clone(), V.subVectors(o.pos, p.pos).normalize().clone(), 'pod'); } for (const q of C.beds) if (q.state === 'bud' && !q.fuse && q.pos.distanceTo(p.pos) < R) q.fuse = .16; if (n) G.director.addScore?.(40 * n, p.pos, 'Seed burst');
}
function wilt(C, p, fling = 1) { lost(C, p); const i = C.beds.indexOf(p); if (i >= 0) C.beds.splice(i, 1); const b = p.state === 'bud' ? p.bud : p.bell; b.a.apart = .03; drop(C, b, V.copy(p.norm).multiplyScalar(fling), 2); }
// Is the lantern, or a lamp thrown on the rock, shining on it?
function drink(C, p) { const G = C.G, L = G.gfx.lamp, w = G.world; p.lampOn = false; if (L.on > .1) { V.subVectors(p.pos, L.pos); const d = V.length(); if (d < 70 && V.dot(L.dir) / Math.max(d, .1) > Math.max(.9, L.cone) && w.clear(p.pos, L.pos, .1)) p.lampOn = true; } p.near = false; for (const l of G.weapons.lamps || []) if (l && l.on !== false && (l.pos || l).distanceToSquared?.(p.pos) < 18 * 18) { p.near = true; break; } }
const beds = {
  load(C) { C.beds ||= []; C.seeds ||= []; C.thornT = 0; }, clear(C) { for (const p of [...(C.beds || [])]) lost(C, p); if (C.beds) C.beds.length = 0; if (C.seeds) C.seeds.length = 0; },
  update(C, dt0) {
    const G = C.G, P = C.P, w = G.world; C.thornT -= dt0;
    for (let i = C.seeds.length - 1; i >= 0; i--) { // seeds on the wing
      const s = C.seeds[i], p = s.p; s.t += dt0; const k = clamp(s.t / s.life), u = 1 - k; W.copy(p.pos); p.pos.set(s.a.x * u * u + s.m.x * 2 * u * k + s.b.x * k * k, s.a.y * u * u + s.m.y * 2 * u * k + s.b.y * k * k, s.a.z * u * u + s.m.z * 2 * u * k + s.b.z * k * k); V.subVectors(p.pos, W); if (V.lengthSq() > 1e-6) { face(p.quat, V.normalize(), UP); } p.a.spin += dt0 * 5; p.a.clock += dt0; p.a.charge = .4 + .4 * k; C.art.body(p); C.art.glint(p.pos, 1.5, ROSE, .9, 0, 0, .4); G.gfx.addLight(p.pos, ROSE, 14, 10);
      if (k >= 1) { C.seeds.splice(i, 1); if (C.beds.length < BEDS && Math.abs(w.sd(s.b.x, s.b.y, s.b.z)) < 1.2) plant(C, s.owner, s.b, s.n); } }
    for (let i = C.beds.length - 1; i >= 0; i--) {
      const p = C.beds[i]; if (!p) continue; const dt = dt0 * (p.pace ?? 1); p.t += dt; p.dir.subVectors(P.pos, p.pos); p.d = p.dir.length(); p.dir.multiplyScalar(1 / Math.max(p.d, .1)); if ((p.eyeT -= dt0) <= 0) { p.eyeT = .28 + C.rnd() * .1; if (w.sd(p.root.x, p.root.y, p.root.z) > .8) { wilt(C, p, 2); continue; } p.see = p.d < 60 && P.alive && w.clear(p.pos, P.pos, .1); if (p.state === 'bud') drink(C, p); if (p.d > 150 || p.state !== 'bud' && p.t > 50) { wilt(C, p); continue; } }
      if (p.owner && !p.owner.alive && !p.orphan) p.orphan = p.t + (p.state === 'bud' ? .5 + C.rnd() * .9 : 3 + C.rnd() * 2); if (p.orphan && p.t > p.orphan) { wilt(C, p); continue; } // the garden does not outlive its gardener
      p.state === 'bud' ? growBud(C, p, dt) : tendBell(C, p, dt); if (p.alive === false) continue;
    }
  }
};
function growBud(C, p, dt) {
  const G = C.G, b = p.bud, a = b.a; if (p.fuse > 0 && (p.fuse -= dt) <= 0) { burstPod(C, p); return; } p.lit = damp(p.lit, (p.lampOn ? 1 : 0) + (p.near ? .6 : 0), 5, dt); p.grow = Math.min(1, p.grow + dt * (.052 + .19 * Math.min(1.2, p.lit)) * [.8, 1, 1.2][C.diff]); const g = p.grow, ripe = smooth(.78, 1, g);
  a.form = Math.min(1, a.form + dt * 1.4); a.clock += dt; a.flash *= Math.exp(-9 * dt); a.open = .25 * ripe; a.charge = damp(a.charge, .10 + .35 * g + .3 * Math.min(1, p.lit) + ripe * .35 * (.5 + .5 * Math.sin(p.t * 15)), 9, dt); b.scale = p.scale * (.34 + .72 * smooth(0, 1, g)) * (1 + ripe * .04 * Math.sin(p.t * 15)); b.pos.copy(p.root); p.pos.copy(p.root).addScaledVector(p.norm, NECK * b.scale); p.radius = p.r = 1.25 * b.scale; C.art.body(b);
  G.gfx.addLight(p.pos, GREEN, 5 + 20 * g + 14 * p.lit, 9 + 5 * g); if (p.d > 12) C.art.glint(p.pos, 1.8 + g, GREEN, .25 + .3 * g, 0, 0, .8); if (p.lit > .4) { if (C.rnd() < dt * 14) { V.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).multiplyScalar(3).add(p.pos); G.fx.burst(V, GREEN, 1, 1.2, { life: 1 }); } if (p.see && p.d < 45) teach(C, 'bud', 'The bud drinks your light', 'Shoot it while it is shut and it bursts among them. Left alone, it opens and bites.'); }
  if (ripe > .4) C.art.glint(p.pos, 3.2 * b.scale, ROSE, ripe, 2, ripe, .8, p.seed); if (g < 1) return; p.state = 'bell'; p.t = 0; p.hp = 34; p.cool = 1.1; p.mode = 'idle'; p.m = 0; p.bell.a.form = 1; p.bell.a.flash = 1; p.bell.pop = 1.3; a.apart = .1; drop(C, b, V.copy(p.norm).multiplyScalar(9), 5); C.snd('sower-bloom', p, 1, 1); G.fx.ring(p.pos, p.norm, ROSE, 6, .5); G.fx.flash(p.pos, ROSE, 150, 20, .35); G.fx.burst(p.pos, ROSE, 26, 11, { life: .9 });
}
function tendBell(C, p, dt) {
  const G = C.G, P = C.P, b = p.bell, a = b.a, ahead = p.norm.dot(p.dir) > -.15, sees = p.see && ahead && P.alive; p.m += dt; p.cool -= dt; let to = .55 + .1 * Math.sin(p.t * 1.7 + p.seed * 9), rate = 6, chg = .15;
  if (p.mode === 'idle') { if (sees && p.d < 7.5 && p.cool < .4) { p.mode = 'gape'; p.m = 0; C.snd('enemy-charge', p, .8, 1.8); } else if (sees && p.d < 46 && p.cool <= 0 && C.thornT <= 0 && !(P.invuln > 0) && G.state === 'play') { p.mode = 'draw'; p.m = 0; C.thornT = [1.6, .9, .55][C.diff]; C.snd('enemy-charge', p, .6, 1.6); } }
  else if (p.mode === 'draw') { const L = .85 * C.windK, k = clamp(p.m / L); to = .55 - .4 * k; chg = k; V.copy(p.root).addScaledVector(p.lean, 3.7 * p.scale); C.art.glint(V, 2.4, ROSE, 1.5 * k, 2, k, .5, p.seed); if (p.m > L) { p.mode = 'spit'; p.m = 0; p.n = 0; } }
  else if (p.mode === 'spit') { to = 1; rate = 22; chg = 1; const shots = C.diff > 1 ? 4 : 3; if (p.n < shots && p.m > p.n * .13) { p.n++; V.copy(p.root).addScaledVector(p.lean, 3.6 * p.scale); C.aim(p, 40, A, .3); C.shoot(p, V, A, { speed: 40, damage: 6, size: .34, life: 2.2, kind: 'bolt', homing: 0 }); G.fx.sparks(V, A, 6, { color: ROSE, speed: 14, spread: .3, life: .35, size: .05 }); C.snd('enemy-shot', p, .55, 1.5); b.pop = 1.1; } if (p.m > .75) { p.mode = 'tired'; p.m = 0; } }
  else if (p.mode === 'gape') { to = 1.15; rate = 14; chg = clamp(p.m / .4); if (p.m > .42 * C.windK) { p.mode = 'snap'; p.m = 0; C.snd('gard-snip', p, 1, .8); C.snd('hit', p, .8, .6); if (p.d < 6.2 && P.alive) { P.hurt(13 * p.dmg, p.pos, 'bell'); P.vel.addScaledVector(p.dir, 18); } } }
  else if (p.mode === 'snap') { to = 0; rate = 34; if (p.m > .7) { p.mode = 'tired'; p.m = 0; } }
  else { to = .8; rate = 3; if (p.m > 1.5) { p.mode = 'idle'; p.m = 0; p.cool = [2.4, 1.6, 1.1][C.diff] * (.8 + C.rnd() * .5); } }
  p.open = a.open += (to - a.open) * (1 - Math.exp(-rate * dt)); a.charge += (chg - a.charge) * (1 - Math.exp(-12 * dt)); a.flash *= Math.exp(-10 * dt); a.clock += dt; b.pop = damp(b.pop, 1, 7, dt); A.copy(p.norm); if (sees) A.addScaledVector(p.dir, .55); p.lean.lerp(A.normalize(), 1 - Math.exp(-3.5 * dt)).normalize(); face(b.quat, p.lean, Math.abs(p.norm.y) > .9 ? ZED : UP); b.scale = p.scale * (1 + .16 * smooth(0, .5, p.t)); b.pos.copy(p.root); p.pos.copy(p.root).addScaledVector(p.lean, 2.3 * b.scale); p.radius = p.r = 1.45 * b.scale; C.art.body(b); G.gfx.addLight(V.copy(p.root).addScaledVector(p.lean, 3.2), ROSE, 9 + 30 * a.charge + 14 * a.flash, 13); if (p.d > 14) C.art.glint(p.pos, 2.4, ROSE, .3 + .6 * a.charge, 0, 0, 1.2);
}
function hitSower(e, C) { if (C.time > (e.fluffT || 0)) { e.fluffT = C.time + .12; C.G.fx.burst(e.pos, DOWN, 9, 6, { life: 1.6 }); } e.turnT = Math.min(e.turnT, .1); return null; }
function endSower(e, C) { const G = C.G; for (let i = 0; i < 4; i++) { V.set(C.rnd() - .5, C.rnd() - .3, C.rnd() - .5).multiplyScalar(e.r * 2).add(e.pos); G.fx.burst(V, DOWN, 12, 7, { life: 2.4 }); } let n = 0; for (const p of C.beds) if (p.owner === e) n++; if (n) { G.fx.ring(e.pos, UP, ROSE, 14, .7); G.director.addScore?.(50 * n, e.pos, 'Garden withered'); } }
function sowerMind(e, C, dt) {
  const P = C.P, w = C.G.world, near = e.d < 34, T = e.T; if (e.state === 'cover') go(e, 'hunt');
  // Drifts off as the ship comes on, looking for the far side of the room
  if (!e.see && e.lost > 3 && e.d > 58) C.go(e, P.pos, T.speed * .8); else {
    e.turnT -= dt; if (e.turnT <= 0 || near && e.turnT > 1.3) { e.turnT = near ? .9 : 2.4 + C.rnd() * 2; let best = -1e9; for (let i = 0; i < 7; i++) { V.set(C.rnd() - .5, (C.rnd() - .5) * .8, C.rnd() - .5).normalize(); const h = w.raycast(e.pos, V, 36, 1.6), L = (h < 0 ? 36 : h) * (.55 + C.rnd() * .45); B.copy(e.pos).addScaledVector(V, L); const q = -Math.abs(B.distanceTo(P.pos) - 48) * (near ? 1.5 : 1) + w.sd(B.x, B.y, B.z) * .7 - (L < 5 ? 22 : 0) - (near ? Math.max(0, -V.dot(e.dir)) * -8 : 0); if (q > best) { best = q; e.wp.copy(B); } } }
    C.go(e, e.wp, T.speed * (near ? 1.15 : .7), 1); } e.want.y += Math.sin(C.time * 1.1 + e.seed * 9) * 2.2; V.copy(e.vel); V.y *= .3; if (V.lengthSq() > 1) C.look(e, V, .6, .25); if (C.rnd() < dt * (near ? 5 : 1.5) && e.d < 80) { V.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).multiplyScalar(e.r * 2).add(e.pos); C.G.fx.burst(V, DOWN, 1, .8, { life: 2.6 }); }
  if (e.d < 120) C.art.glint(e.pos, 2.3 * e.scale, e.col, .75 + .25 * Math.sin(C.time * 2.4 + e.seed * 9), 0, 0, .7);
  let mine = 0; for (const p of C.beds) if (p.owner === e) mine++; for (const s of C.seeds) if (s.owner === e) mine++;
  e.charge = .3; if (e.state === 'hunt') { e.open = .2 + .15 * Math.sin(C.time * 1.6 + e.seed * 7); if (e.cool <= 0 && mine < (e.elite ? 5 : 3) && C.beds.length + C.seeds.length < BEDS && e.d < 85 && e.a.form >= 1) { e.cool = .7; if (findBed(e, C, H, D)) { e.bed = (e.bed || vec()).copy(H); e.bedN = (e.bedN || vec()).copy(D); go(e, 'wind'); C.snd('enemy-charge', e, .45, 1.9); } } }
  else if (e.state === 'wind') { const L = .75 * C.windK, k = clamp(e.t / L); e.open = k; e.charge = .3 + .7 * k; C.art.glint(e.pos, 4.4, e.col, 1.1 * k, 2, k, .4, e.seed); e.want.multiplyScalar(.5); if (e.t > L) { const p = piece('sower-seed', ROSE, 1.15, C.rnd(), false); p.pos.copy(e.pos); const a = e.pos.clone(), b = e.bed.clone(), m = a.clone().lerp(b, .5); m.y += 2 + a.distanceTo(b) * .12; if (w.sd(m.x, m.y, m.z) < 1) m.lerpVectors(a, b, .5); C.seeds.push({ p, a, b, m, n: e.bedN.clone(), t: 0, life: .5 + a.distanceTo(b) / 26, owner: e }); C.G.fx.burst(e.pos, DOWN, 16, 9, { life: 1.4 }); C.snd('sower-seed', e, 1, 1.2); e.pop = 1.12; C.rest(e); } }
  else { e.open = 0; if (e.t > .8) go(e, 'hunt'); }
}

// ================================================================ the fulgur
const THIRD = TAU / 3; let nest = null;
function rodUp(e, C) {
  e.model = new THREE.Matrix4(); e.lean = 0; e.kick = 0; if (nest) { e.grp = nest; nest.rods.push(e); return; }
  const g = e.grp = nest = { rods: [e], at: e.pos.clone(), u: vec(1, 0, 0), v: vec(0, 1, 0), n: vec(0, 0, 1), ang: e.seed * 6, R: 8, q: 0, state: 'drift', t: 0, cool: 1.6, links: [], cut: 0, cutT: 0, jump: 0, hop: 0, was: 1, dmg: e.dmg, seed: e.seed, arcT: 0 };
  for (let i = 1; i < 3; i++) { V.set(Math.cos(i * THIRD), Math.sin(i * THIRD), 0).multiplyScalar(6).add(e.pos); if (C.G.world.sd(V.x, V.y, V.z) < 1.6) V.copy(e.pos).addScaledVector(UP, i * 2 - 3); const o = C.spawn('fulgur', V, { awake: e.awake, home: e.home }); if (!o) break; if (o.pos.distanceTo(e.pos) > 16) o.pos.copy(e.pos).addScaledVector(UP, i * 2 - 3); } nest = null; g.was = g.rods.length; C.trios.push(g);
}
function driftRod(e, C) { const g = e.grp, i = g.rods.indexOf(e); if (i <= 0) return false; const o = g.rods[0]; V.set(Math.cos(i * THIRD + g.ang), Math.sin(i * THIRD + g.ang) * .5, Math.sin(i * THIRD + g.ang)).multiplyScalar(6).add(o.pos); e.want.subVectors(V, e.pos).multiplyScalar(1.5).clampLength(0, e.T.speed * .7); C.look(e, o.fwd, .5); return true; }
function hitRod(e, C) { e.kick = 1; const g = e.grp; return g.state === 'rest' || e.state === 'rest' ? { mul: 1.4 } : null; }
function endRod(e, C) { const G = C.G; for (const o of e.grp?.rods || []) if (o !== e && o.alive) { G.fx.arc(e.pos, o.pos, VOLT, .3, .4); o.a.flash = 1; } }
// Leaves the charge where it is and lets them all hang, dark, for a while
function spill(C, g, fizz) { for (const o of g.rods) C.rest(o); g.state = 'rest'; g.t = 0; g.q *= fizz ? .5 : 0; if (fizz) { C.snd('arc', g.rods[0], .7, .6); for (const o of g.rods) C.G.fx.sparks(o.pos, UP, 12, { color: VOLT, speed: 12, spread: 1, life: .6, size: .06 }); } }
// Between two, or close to two: the sum of the ways to both is hardly longer than the way from one to the other
const caught = (C, a, b, d) => a.d + b.d < d * 1.1 + [9.5, 10.5, 11][C.diff];
const trios = {
  load(C) { C.trios ||= []; C.trios.length = 0; }, clear(C) { if (C.trios) C.trios.length = 0; nest = null; },
  update(C, dt0) {
    const G = C.G, P = C.P, w = G.world, art = C.art; for (let i = C.trios.length - 1; i >= 0; i--) {
      const g = C.trios[i], R = g.rods; for (let k = R.length - 1; k >= 0; k--) if (!R[k].alive) R.splice(k, 1); if (!R.length) { C.trios.splice(i, 1); continue; } let pace = 1; for (const o of R) pace = Math.min(pace, o.pace ?? 1); const dt = dt0 * pace, n = R.length;
      if (n < g.was) { g.was = n; g.anger = 3 - n; if (g.state !== 'rest') { for (const o of R) C.release(o); g.state = 'drift'; g.t = 0; for (const o of R) if (o.state === 'wind' || o.state === 'act') go(o, 'hunt'); } g.cool = Math.min(g.cool, 1.1); for (const o of R) { o.a.flash = 1; o.pop = 1.25; } C.snd('fulgur-charge', R[0], .9, 1.4); } if (R.some(o => o.awake)) for (const o of R) if (!o.awake) C.wake(o, true);
      if (!R.some(o => o.drawn)) continue; g.t += dt; g.cool -= dt; const lone = n < 2, busy = g.state === 'charge', gap = lone ? 0 : 1;
      if (!lone) stepTrio(C, g, dt, n); if (R.length < 2 && !lone) continue;
      // the links, and what runs along them
      if (gap) { if ((g.cutT -= dt0) <= 0) { g.cutT = .09; const k = g.cut = (g.cut + 1) % (n > 2 ? 3 : 1), a = R[k], b = R[(k + 1) % n], d = a.pos.distanceTo(b.pos); (g.links[k] ||= { ok: false }).ok = d < 38 && w.clear(a.pos, b.pos, .1); } g.hop += dt * (1.5 + 9 * g.q); if (g.hop >= 1) { g.hop -= 1; g.jump = (g.jump + 1) % n; if (busy) { C.snd('arc', R[g.jump], .22 + .3 * g.q, 1.2 + g.q); G.fx.flash(R[g.jump].pos, VOLT, 30 + 60 * g.q, 12, .12); } }
        const awake = R[0].awake ? 1 : .35, heavy = n > 2 ? 1 : .6; for (let k = 0; k < (n > 2 ? 3 : 1); k++) { const L = g.links[k]; if (!L?.ok) continue; const a = R[k], b = R[(k + 1) % n]; art.thread(a.pos, b.pos, .10 + .34 * g.q * heavy, VOLT, awake * (.35 + 2.6 * g.q * heavy), g.q > .12 ? 2 : 0, { seed: g.seed + k * .3, sway: .12 + 1.1 * g.q }); if (busy && dt0 > 0 && C.rnd() < dt0 * (5 + 30 * g.q)) G.fx.arc(a.pos, b.pos, VOLT, .05 + .12 * g.q * heavy, .09, false); V.lerpVectors(a.pos, b.pos, .5); G.gfx.addLight(V, VOLT, 60 * g.q * heavy, 18); }
        const a = R[g.jump % n], b = R[(g.jump + 1) % n]; V.lerpVectors(a.pos, b.pos, smooth(0, 1, g.hop)); art.glint(V, 1.3 + 2.2 * g.q, VOLT, awake * (.8 + 2 * g.q), g.q > .3 ? 3 : 0, 0, .4); }
      for (const o of R) o.a.charge = Math.max(o.a.charge, g.q * (.75 + .25 * Math.sin(C.time * 30 + o.seed * 9)));
    }
  }
};
function stepTrio(C, g, dt, n) {
  const G = C.G, P = C.P, w = G.world, R = g.rods, angry = n < 3; let near = 1e9, sees = 0, ready = true; for (const o of R) { near = Math.min(near, o.d); if (o.see) sees++; if (o.state === 'patrol' || o.state === 'notice') ready = false; }
  // the middle of them goes after you, slower than you can fly
  let R0 = 9, pull = 11, gapTo = 21; if (g.state === 'charge') { R0 = angry ? 8 : 9.5; pull = 13 + 3 * C.diff + (angry ? 4 : 0); gapTo = 8; } else if (g.state === 'rest') { R0 = 7; pull = 5; gapTo = 26; }
  if (R[0].awake) { V.subVectors(g.at, P.pos); const d = V.length() || 1; A.copy(P.pos).addScaledVector(V, gapTo / d); A.sub(g.at); const L = A.length(), sp = Math.min(pull, L * 2); if (L > .1) g.at.addScaledVector(A, sp * dt / L); if (d > 2) { V.multiplyScalar(1 / d); g.n.lerp(V, 1 - Math.exp(-(g.state === 'charge' ? .8 : 2.5) * dt)).normalize(); } const s = w.sd(g.at.x, g.at.y, g.at.z); if (s < 4) { w.normal(g.at, N); g.at.addScaledVector(N, Math.min(4 - s, 20 * dt)); }
    H.set(0, 0, 0); for (const o of R) H.add(o.pos); H.multiplyScalar(1 / n); if (H.distanceToSquared(g.at) > 26 * 26) g.at.copy(H); } else { g.at.copy(R[0].pos); }
  g.R = damp(g.R, R0, 2.2, dt); g.u.crossVectors(Math.abs(g.n.y) < .9 ? UP : ZED, g.n).normalize(); g.v.crossVectors(g.n, g.u); g.ang += dt * (.55 + 1.5 * g.q + (angry ? .5 : 0));
  if (g.state === 'drift') { g.q = damp(g.q, .06, 2, dt); if (ready && g.cool <= 0 && near < 40 && sees && R.every(o => o.a.form >= 1) && !R.some(o => o.state === 'rest')) { const o = R[0]; o.cool = Math.min(o.cool, 0); if (C.mayStrike(o, true)) { g.state = 'charge'; g.t = 0; for (const q of R) go(q, 'wind'); C.snd('fulgur-charge', o, 1, angry ? 1.2 : 1); C.snd('enemy-charge', o, .6, .7); } else g.cool = .3; } return; }
  if (g.state === 'rest') { g.q = damp(g.q, 0, 5, dt); if (g.t > (angry ? .8 : 1.5)) { g.state = 'drift'; g.t = 0; g.cool = TYPES.fulgur.cool * [1.4, 1, .8][C.diff] * (angry ? .55 : 1); for (const o of R) if (o.state !== 'patrol' && o.state !== 'notice') go(o, 'hunt'); } return; }
  if (R.some(o => o.state !== 'wind')) { spill(C, g, true); return; } // a heavy blow, or a tether, on any one of them loses it for all
  const L = (angry ? 1.35 : 2) * C.windK, k = clamp(g.t / L); g.q = Math.max(g.q, k * k * .3 + k * .7); let best = null, bs = 1e9; for (let i = 0; i < (n > 2 ? 3 : 1); i++) { const l = g.links[i], a = R[i], b = R[(i + 1) % n]; if (!l?.ok) continue; const d = a.pos.distanceTo(b.pos), s = a.d + b.d - d; if (caught(C, a, b, d) && s < bs) { bs = s; best = i; } }
  // while you stand where it will strike, both rods say so, and the cabin fills with their light
  if (best !== null && k > .15) G.gfx.addLight(V.copy(P.pos).addScaledVector(P.fwd, 2), VOLT, 16 * k * k, 9); if (best !== null && k > .15) for (const o of [R[best], R[(best + 1) % n]]) if (o.see) { V.copy(P.pos).addScaledVector(P.fwd, 2.5).addScaledVector(P.up, -.8); C.art.thread(o.pos, V, .08 + .08 * k, VOLT, .8 + 1.8 * k, 1, { seed: k }); }
  if (g.t < L) return; for (let i = 0; i < (n > 2 ? 3 : 1); i++) if (g.links[i]?.ok) { const a = R[i], b = R[(i + 1) % n]; for (let j = 0; j < 2; j++) G.fx.arc(a.pos, b.pos, VOLT, n > 2 ? .34 : .2, .28 + j * .12, !j); }
  if (best !== null) { const a = R[best], b = R[(best + 1) % n]; if (a.see && b.see && P.alive) { for (const o of [a, b]) { W.subVectors(o.pos, P.pos); const l = W.length() || 1; W.multiplyScalar(Math.min(3, l * .5) / l).add(P.pos); G.fx.arc(o.pos, W, VOLT, n > 2 ? .26 : .16, .32); G.fx.arc(o.pos, W, VOLT, .1, .4, false); } P.hurt((n > 2 ? 23 : 13) * g.dmg, V.copy(a.pos).lerp(b.pos, .5), 'fulgur'); P.vel.multiplyScalar(.55); P.shake?.(n > 2 ? .6 : .35); G.fx.sparks(P.pos, UP, 26, { color: VOLT, speed: 20, spread: 1, life: .6, size: .06 }); }
    else for (const o of [a, b]) if (!o.see) { V.subVectors(P.pos, o.pos).normalize(); const h = w.raycast(o.pos, V, 40); if (h > 0) { W.copy(o.pos).addScaledVector(V, h); G.fx.arc(o.pos, W, VOLT, .4, .3); w.normal(W, N); G.fx.impact(W, N, 'rock', .7); } } } // the rock takes it instead
  C.snd('fulgur-arc', R[0], 1, n > 2 ? 1 : 1.25); C.snd('arc', R[0], .9, .7); for (const o of R) { o.flare = 1; o.pop = 1.12; G.fx.flash(o.pos, VOLT, 90, 20, .25); } spill(C, g, false);
}
function fulgurMind(e, C, dt) {
  const g = e.grp, P = C.P, n = g.rods.length, i = g.rods.indexOf(e); if (e.state === 'cover') go(e, 'hunt'); if (n < 2) return loneRod(e, C, dt); e.open = 0; e.charge = g.q; C.look(e, e.dir, .8);
  if (!e.see && !g.rods.some(o => o.see) && e.lost > 1.5) { C.go(e, P.pos, e.T.speed * .8); if (i) { V.subVectors(g.rods[0].pos, e.pos); const d = V.length(); if (d > 9) e.want.addScaledVector(V, 6 / d); } return; }
  const a = g.ang + i * TAU / n; H.copy(g.at).addScaledVector(g.u, Math.cos(a) * g.R).addScaledVector(g.v, Math.sin(a) * g.R); e.want.subVectors(H, e.pos); const d = e.want.length(); if (d > 15) C.go(e, H, e.T.speed); else e.want.multiplyScalar(2.6).clampLength(0, e.T.speed); if (e.state === 'rest') { e.want.multiplyScalar(.35); e.open = .5; if (g.state !== 'rest' && e.t > .8) go(e, 'hunt'); }
}
// The last of them has no one to pass the charge to. It carries it to you itself
function loneRod(e, C, dt) {
  const g = e.grp, G = C.G, P = C.P, art = C.art; g.q = damp(g.q, e.state === 'wind' || e.state === 'act' ? 1 : .15, 4, dt); C.look(e, e.dir, 2);
  if (e.state === 'wind') { const L = .95 * C.windK, k = clamp(e.t / L); e.charge = k; e.want.copy(e.dir).multiplyScalar(-5 * (1 - k)); if (k < .8) C.aim(e, 52, e.aim, 0); C.look(e, e.aim, 4); art.thread(W.copy(e.pos).addScaledVector(e.aim, 3), V.copy(e.pos).addScaledVector(e.aim, Math.min(60, e.d + 14)), .12, VOLT, 1 + 2 * k, 1, { seed: k }); art.glint(e.pos, 4, VOLT, 1.4 * k, 2, k, 1, e.seed); if (e.t > L) { go(e, 'act'); e.vel.copy(e.aim).multiplyScalar(46); e.flare = 1; C.snd('fulgur-arc', e, .8, 1.4); } }
  else if (e.state === 'act') { e.charge = 1; e.boostAcc = 3; e.want.copy(e.aim).multiplyScalar(50); C.look(e, e.aim, 4); if (dt > 0 && C.rnd() < dt * 45) { V.copy(e.pos).addScaledVector(e.aim, -4 - C.rnd() * 5); V.x += C.rnd() - .5; V.y += C.rnd() - .5; G.fx.arc(e.pos, V, VOLT, .12, .16, false); } if (e.d < e.r + P.radius + .5 && C.touch(e, 11, 20)) { G.fx.flash(e.pos, VOLT, 120, 20, .2); C.rest(e); return; } if (e.bump > 9 && e.t > .12) { C.kill(e, null, 'crash', true); return; } if (e.t > 1.05) C.rest(e); }
  else if (e.state === 'rest') { e.want.set(0, 0, 0); e.open = .5; if (e.t > 1.3) go(e, 'hunt'); }
  else { if (e.state !== 'hunt') go(e, 'hunt'); orbit(e, C, 18, 30, e.T.speed * .85, .1); if (e.see && e.d < 52 && C.mayStrike(e, true)) { go(e, 'wind'); C.snd('fulgur-charge', e, .9, 1.5); } }
}
// Stands on its end, leans as it is carried, and lies down along its flight when it throws itself
function poseRod(e, C, dt) {
  const down = e.grp?.rods.length < 2 && (e.state === 'wind' || e.state === 'act') ? 1 : 0; e.lean = damp(e.lean, down, 7, dt); e.kick *= Math.exp(-5 * dt); V.copy(e.vel).applyQuaternion(Q.copy(e.quat).invert()); const rest = e.state === 'rest' ? .22 * Math.sin(e.t * 9) * Math.exp(-e.t * 1.5) : 0, x = lerp(clamp(V.z * .018, -.5, .5) + rest + e.kick * .25 * Math.sin(C.time * 38), Math.PI / 2, e.lean), z = clamp(-V.x * .02, -.5, .5) * (1 - e.lean) + Math.sin(C.time * .9 + e.seed * 9) * .07; e.model.makeRotationX(x).multiply(M5.makeRotationZ(z)); e.a.spin += dt * (1 + 13 * (e.grp?.q || 0));
}

export const MINDS = { winder: winderMind, sower: sowerMind, fulgur: fulgurMind };
export const systems = [winds, beds, trios];

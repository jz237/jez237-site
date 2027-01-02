// The third choir: toller, stalk, canticle, twin. Same rules as enemy-minds.js: announce, act, then leave something open.
// `systems` holds what outlives a single mind: marks on the air, the mark on the ship, trains of bells, what the twin has overheard.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { bellSign, insteadOf } from './signs-choir.js';
import { Veils } from './enemy-models-c.js';
import { elites } from './enemy-elites.js';
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = vec(), W = vec(), N = vec(), A = vec(), B = vec(), D = vec(), S1 = vec(), S2 = vec(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), UP = vec(0, 1, 0), WHITE = new THREE.Color(1, .96, .9), GOLD = new THREE.Color(1, .68, .26), FIRE = new THREE.Color(1, .36, .06), RED = new THREE.Color(1, .10, .04), TINT = new THREE.Color(), HARD = { nova: .5, singularity: .6, auger: .35, 'seedstone': .5 };
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
const once = new Set(), teach = (C, id, text, sub) => { if (once.has(id) || C.G.demo || C.G.state !== 'play') return; once.add(id); C.G.events.emit('toast', { text, sub, tone: 'info', time: 5 }); };
function orbit(e, C, near, far, speed, lift = 0) {
  const P = C.P; if (!e.see && e.lost > 1.2) { C.go(e, P.pos, speed); return; }
  e.turnT -= C.dt; if (e.turnT <= 0) { e.turnT = 1.8 + C.rnd() * 2.6; e.lat = C.rnd() < .5 ? -1 : 1; e.lift = lift + (C.rnd() - .5) * 1.1; }
  V.copy(e.dir).cross(UP); if (V.lengthSq() < .05) V.set(1, 0, 0); V.normalize().multiplyScalar(e.lat * .75); V.y += e.lift * .6; const mid = (near + far) / 2, k = clamp((e.d - mid) / (far - near) * 2, -1.3, 1.3); V.addScaledVector(e.dir, Math.abs(k) < .25 ? 0 : k); e.want.copy(V).clampLength(0, 1).multiplyScalar(speed);
}

// ---------------------------------------------------------------- pieces: drawn like a machine, but owned by one
const piece = (type, col, scale, seed, elite) => ({ type, col, scale, seed, elite, pos: vec(), quat: new THREE.Quaternion(), vel: vec(), pop: 1, a: { open: 0, charge: 0, spin: seed * 6, clock: seed * 30, flash: 0, crack: 0, swx: 0, swz: 0, apart: 0, form: 1, dim: 0 } });
// Turns a piece (or anything with quat) so that +Z runs along `dir`, leaning towards `up`
const face = (q, dir, up) => { N.crossVectors(up, dir); if (N.lengthSq() < 1e-5) N.set(1, 0, 0).cross(dir); if (N.lengthSq() < 1e-5) N.set(0, 0, 1).cross(dir); N.normalize(); B.crossVectors(dir, N).normalize(); return q.setFromRotationMatrix(M4.makeBasis(N, B, dir)); };
// Broken-off pieces: they tumble, come apart, and are gone
const shed = (C, p, vel, wait = 0, pop = 0) => { p.vel.copy(vel); p.w = { t: -wait, pop, ax: vec(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize(), sp: (C.rnd() - .5) * 12 }; C.shedList.push(p); };
function stepShed(C, dt) {
  const L = C.shedList, G = C.G; for (let i = L.length - 1; i >= 0; i--) {
    const p = L[i], w = p.w, a = p.a, was = w.t; w.t += dt; a.clock += dt; a.flash *= Math.exp(-8 * dt); if (w.t < 0) { a.charge = Math.min(1, a.charge + dt * 6); a.crack = Math.min(1, a.crack + dt * 3); } else {
      if (was < 0 || (was === 0 && dt > 0)) { a.flash = .8; if (w.pop) { G.fx.explode(p.pos, { size: w.pop, color: p.col, heat: .15, smoke: .2, debris: false, light: .5, shock: .4, shake: false }); G.fx.shards(p.pos, 7, p.col, 14); if (w.note) G.audio.play('echo-right', { pos: p.pos, gain: .5, rate: w.note }); G.audio.play('shatter', { pos: p.pos, gain: .5, rate: 1.2 }); } }
      p.vel.y -= 12 * dt; p.vel.multiplyScalar(Math.exp(-.5 * dt)); p.quat.premultiply(Q.setFromAxisAngle(w.ax, w.sp * dt)); a.apart = Math.min(1, w.t / .8); a.dim = clamp(w.t * 1.5); a.charge *= Math.exp(-3 * dt); if (a.apart >= 1) { L.splice(i, 1); continue; } }
    p.pos.addScaledVector(p.vel, dt); G.world.collide(p.pos, .5, N); C.art.body(p);
  }
}

// size, r, hp, ... as in enemy-minds.js
export const TYPES = {
  toller: { size: 1.35, r: 2.35, hp: 95, speed: 9, acc: 16, turn: 2.2, mass: 2.6, wake: 105, score: 300, cost: 3.2, token: 1, cool: 4.2, color: [1, .56, .13], cap: 12, pitch: .5, lamp: 5.5, heat: .7,
    struck(e, C) { return e.d < 26 ? { mul: 1.4 } : null; } }, // up close it can only shuffle backwards
  stalk: { size: 1.15, r: 1.55, hp: 45, speed: 0, acc: 0, turn: 3.4, mass: 9, wake: 0, score: 180, cost: 2, token: 0, cool: 0, color: [.80, 1, .16], cap: 14, pitch: 1.5, lamp: 3, heat: .1, still: true,
    spawn: rootStalk, struck: hitStalk, patrol(e, C, dt) { watch(e, C, dt, false); return true; }, pose: poseStalk, kill: killStalk, glow: glowStalk },
  'stalk-stem': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [.80, 1, .16], cap: 90 }, 'stalk-root': { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [.80, 1, .16], cap: 14 },
  canticle: { size: 1.3, r: 1.65, hp: 92, speed: 20, acc: 34, turn: 4.5, mass: 3, wake: 84, score: 600, cost: 5, token: 1.25, cool: 3.6, color: [.62, .20, 1], cap: 8, pitch: .8, lamp: 5, heat: .1, still: true,
    spawn: train, struck: hitHead, patrol(e, C, dt) { swim(e, C, dt, .55); return true; }, pose: poseTrain, kill: endTrain, rise(e, C) { while (e.segs.length < 5) addBell(e, C); } },
  verse: { size: 1, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [.62, .20, 1], cap: 64 },
  twin: { size: 1.5, r: 1.75, hp: 135, speed: 24, acc: 52, turn: 5.5, mass: 1.5, wake: 92, score: 500, cost: 4.5, token: 1.25, cool: 1.9, color: [.36, .72, 1], cap: 14, pitch: 1.1, lamp: 6, heat: 0,
    struck: hitTwin, pose: poseTwin, burst: endTwin, drops(e, C) { for (let i = 0; i < 3; i++) C.G.pickups.drop?.('light', e.pos.clone(), vec(C.rnd() - .5, C.rnd() * .6, C.rnd() - .5).multiplyScalar(9)); } }
};

// ================================================================ the toller
const FALL = .5, REACH = 7.5; // seconds a tongue takes to come down; how far it burns
// Marks the n-th place: where the ship is, where it will be, and somewhere it might think of going
function mark(C, e, n, wait) {
  const P = C.P, w = C.G.world, m = C.marks.find(q => !q.on); if (!m) return; const v = P.vel.length(), k = [.12, .92, .5, .75, .3][n % 5]; B.copy(P.vel).multiplyScalar(wait * k).clampLength(0, 46); if (n > 1 || v < 7 && n) { V.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize(); if (v > 1) V.addScaledVector(D.copy(P.vel).divideScalar(v), -V.dot(D) * .8).normalize(); B.addScaledVector(V, v < 7 ? 10 : 12); }
  const L = B.length(); if (L > .5) { V.copy(B).divideScalar(L); const h = w.raycast(P.pos, V, L, 1); if (h >= 0) B.copy(V).multiplyScalar(Math.max(0, h - .5)); } m.on = true; m.pos.copy(P.pos).add(B); m.t = 0; m.wait = wait; m.r = REACH * (e.elite ? 1.15 : 1); m.dmg = 21 * e.dmg; m.from = e.pos.clone(); m.seed = C.rnd(); m.sung = m.fell = false; m.owner = e;
  // it falls from the roof, or from the side if the roof is low
  V.set((C.rnd() - .5) * .5, 1, (C.rnd() - .5) * .5).normalize(); let h = w.raycast(m.pos, V, 38, .2); if (h >= 0 && h < 7) { A.subVectors(e.pos, m.pos).normalize(); const h2 = w.raycast(m.pos, A, 38, .2); if (h2 < 0 || h2 > h) { V.copy(A); h = h2; } } m.top.copy(m.pos).addScaledVector(V, h < 0 ? 38 : Math.max(2, h)); C.snd('toller-mark', { pos: m.pos }, .9, .9 + n * .12);
}
function land(C, m) {
  const G = C.G, P = C.P, near = G.world.sd(m.pos.x, m.pos.y, m.pos.z); G.fx.explode(m.pos, { size: m.r * 1.15, color: TYPES.toller.col, heat: .95, smoke: .45, debris: near < 5 ? 8 : false, light: .9, shock: .8 }); G.fx.ring?.(m.pos, UP, TYPES.toller.col, m.r * 1.5, .45); if (near < 3.2) C.carve(m.pos, 2.8, { heat: 1 }); G.audio.play('explode-m', { pos: m.pos, gain: .8, rate: 1.15 });
  const d = Math.max(0, m.pos.distanceTo(P.pos) - P.radius); if (d < m.r && P.alive) { P.hurt(m.dmg * (1 - .55 * d / m.r), m.pos, 'toll'); P.vel.addScaledVector(V.subVectors(P.pos, m.pos).normalize(), 10); }
  // fire does not ask whose side anyone is on
  for (const o of [...C.list]) if (o.alive && o.type !== 'toller' && o.pos.distanceTo(m.pos) - o.r < m.r * .8) C.struck(o, 45, o.pos, V.subVectors(o.pos, m.pos).normalize().clone(), 'toll');
}
const tolls = {
  load(C) { C.marks ||= Array.from({ length: 14 }, () => ({ on: false, pos: vec(), top: vec(), at: vec() })); }, clear(C) { for (const m of C.marks || []) { m.on = false; m.owner = null; } },
  update(C, dt) {
    const G = C.G, col = TYPES.toller.col; for (const m of C.marks) {
      if (!m.on) continue; m.t += dt; const t = clamp(m.t / m.wait), left = m.wait - m.t, born = smooth(0, .22, m.t); C.veils.dome(m.pos, m.r * (.55 + .45 * born), t > .8 ? FIRE : col, 0, t, born * (.85 + .4 * t), m.seed); G.gfx.addLight(m.pos, col, 10 + 34 * t * t, 17); C.art.glint(m.pos, 1.1 + 1.2 * t, col, .5 + t, 0, 0, .3);
      if (left < FALL) { // the tongue itself
        const k = clamp(1 - left / FALL); if (!m.sung) { m.sung = true; C.snd('toller-fall', { pos: m.pos }, 1, .95 + C.rnd() * .12); } m.at.lerpVectors(m.top, m.pos, k * k * (.35 + .65 * k)); V.subVectors(m.top, m.pos); const L = V.length(); V.divideScalar(L || 1); B.copy(m.at).addScaledVector(V, Math.min(L * k, 5 + 9 * k)); C.art.thread(m.at, B, .75, FIRE, 5, 2, { seed: m.seed, sway: .25 }); C.art.glint(m.at, 3.4, col, 2.2, 0, 0, .4); G.gfx.addLight(m.at, FIRE, 130, 24); if (C.rnd() < dt * 40) G.fx.burst(m.at, FIRE, 3, 5, { life: .7 });
      } else if (left < FALL + .5) C.art.thread(m.top, V.lerpVectors(m.top, m.pos, .16 * (1 - (left - FALL) * 2)), .5, FIRE, 2, 2, { seed: m.seed }); // a drip of fire gathers overhead
      if (m.t >= m.wait) { m.on = false; land(C, m); }
    }
  }
};
function tollerMind(e, C, dt) {
  const P = C.P, T = e.T, w = C.G.world, close = e.d < 26; A.copy(e.dir); A.y += close ? .1 : .42; C.look(e, A.normalize(), close ? .7 : 1); e.pump = 0;
  // keeps to the far end of the room, and shuffles off when found there
  if (!e.see && e.lost > 2.5 && e.d > 62) C.go(e, P.pos, T.speed); else {
    e.turnT -= dt; if (e.turnT <= 0 || close && e.turnT > 1.4) { e.turnT = close ? 1.2 : 3 + C.rnd() * 2; let best = -1e9; for (let i = 0; i < 7; i++) { V.set(C.rnd() - .5, (C.rnd() - .4) * .8, C.rnd() - .5).normalize(); const h = w.raycast(e.pos, V, 34, 1.5), L = (h < 0 ? 34 : h) * (.5 + C.rnd() * .5); B.copy(e.pos).addScaledVector(V, L); const q = -Math.abs(B.distanceTo(P.pos) - 58) + w.sd(B.x, B.y, B.z) * .8 - (L < 4 ? 20 : 0); if (q > best) { best = q; e.wp.copy(B); } } }
    C.go(e, e.wp, T.speed * (close ? 1.5 : 1), 1); }
  if (e.state === 'hunt') { e.open = close ? 0 : .15; if (!close && e.d < 105 && (e.see || e.lost < 3.5) && C.mayStrike(e, true)) { go(e, 'wind'); C.snd('enemy-charge', e, 1, .5); } }
  else if (e.state === 'wind') { const L = .95 * C.windK, k = clamp(e.t / L); e.charge = k; e.open = k; e.want.multiplyScalar(.2); C.mouth(e, 2.6, W); C.art.glint(W, 4, e.col, 1.5 * k, 2, k, .6, e.seed); if (close) { C.rest(e); return; } if (e.t > L) { go(e, 'act'); e.flare = 1; C.mouth(e, 2.4, W); C.G.fx.ring(W, e.fwd, e.col, 5, .5); } }
  else if (e.state === 'act') { const shots = e.elite ? 5 : 3; e.charge = 1; e.open = 1; e.want.multiplyScalar(.2); if (e.t > e.n * .3 && e.n < shots) { mark(C, e, e.n, 1.65 * C.windK); C.mouth(e, 2.8, W); A.copy(e.fwd); C.G.fx.sparks(W, A, 16, { color: FIRE, speed: 26, spread: .35, life: .7, size: .07 }); C.G.fx.flash(W, e.col, 130, 18, .18); e.vel.addScaledVector(e.fwd, -5); e.flare = 1; e.pop = 1.09; e.n++; } if (e.n >= shots && e.t > shots * .3 + .1) C.rest(e); }
  else { e.open = e.t < 1.4 ? .6 : 0; e.charge = Math.max(0, .5 - e.t * .5); if (e.t > 1.5) go(e, 'hunt'); }
}

// ================================================================ the stalk
const HALF = .185, SIGHT = 52, BEADS = 6; // half angle of its sight, how far it reaches
// Grows from the wall that sees the most of the room
function rootStalk(e, C) {
  const w = C.G.world, p = e.pos, Lq = C.G.level.liquid; let best = -1e9; e.root = p.clone(); e.norm = vec(0, 1, 0); e.len = 5.2 * e.scale;
  for (let i = 0; i < 30; i++) { const y = 1 - (i + .5) / 15, a = i * 2.39996 + e.seed * 6; V.set(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)); const h = w.raycast(p, V, 60); if (h < 0) continue; W.copy(p).addScaledVector(V, h); w.normal(W, N); if (Lq && W.y < Lq.y + 3) continue; B.copy(W).addScaledVector(N, e.len + 1.5); const room = w.sd(B.x, B.y, B.z); if (room < 2.2) continue; const v = w.raycast(B, N, 60), see = v < 0 ? 60 : v; let q = see + room * 2 - h * .25 + C.rnd() * 8; for (const o of C.list) if (o.type === 'stalk' && o.root.distanceToSquared(W) < 400) q -= 60; if (q > best) { best = q; e.root.copy(W); e.norm.copy(N); } }
  e.root.addScaledVector(e.norm, -.25); e.base = vec().copy(e.home).sub(e.root).normalize().multiplyScalar(.7).add(e.norm).normalize(); e.ext = 0; e.extTo = 1; e.spot = 0; e.ph = e.seed * 9; e.tip = vec(); e.swayV = vec(); e.sway = vec(); e.gaze = vec().copy(e.base); e.heading.copy(e.base); e.hot = 0; e.checkT = 0;
  e.stem = Array.from({ length: BEADS }, (_, i) => piece('stalk-stem', e.T.col, e.scale * (1.02 - i * .055), (e.seed + i * .13) % 1, e.elite)); e.foot = piece('stalk-root', e.T.col, e.scale * 1.15, e.seed, e.elite); e.foot.pos.copy(e.root); face(e.foot.quat, e.norm, UP); e.pos.copy(e.root).addScaledVector(e.norm, 1.2);
}
const inSight = (e, C) => { const P = C.P; if (!P.alive || e.d > SIGHT + 2 || !e.see || e.ext < .6) return false; return Math.acos(clamp(e.fwd.dot(e.dir), -1, 1)) < HALF + Math.atan(P.radius / Math.max(2, e.d)); };
// Looks about; warms to what it finds
function watch(e, C, dt, keen) {
  const P = C.P; e.extTo = 1; e.want.set(0, 0, 0); const seen = inSight(e, C); if (seen && !e.spot) C.snd('stalk-scan', e, 1, 1.25);
  e.spot = clamp(e.spot + (seen ? dt / (.8 * C.windK) : -dt * .7)); if (e.spot > 0) { C.look(e, e.dir, .22 + .1 * C.diff); if (e.spot >= 1) alarm(e, C); return; }
  e.ph += dt * (keen ? .85 : .5); if ((e.lookT || 0) > 0) { e.lookT -= dt; C.look(e, e.dir, .5); return; }
  A.crossVectors(Math.abs(e.base.y) < .9 ? UP : V.set(1, 0, 0), e.base).normalize(); B.crossVectors(e.base, A); V.copy(e.base); if (keen && e.lost < 9) V.addScaledVector(e.dir, .9).normalize(); V.addScaledVector(A, Math.sin(e.ph) * .95).addScaledVector(B, Math.sin(e.ph * .63 + e.seed * 6) * .5); C.look(e, V, .45);
}
function alarm(e, C) {
  const G = C.G, P = C.P; e.spot = 0; go(e, 'shut'); e.shutFor = 5.5 + C.rnd() * 2; e.sang = true; C.snd('stalk-alarm', e, 1, 1); C.marked = 9; C.markCol = e.col; e.awake = true; e.aware = 1; C.alarm(P.pos, 85, 2.2); for (const o of C.list) if (o.awake && o !== e && o.d < 90) { o.cool = Math.min(o.cool, .6 + C.rnd()); o.lost = Math.min(o.lost, 1); }
  C.art.glint(e.pos, 5, e.col, 3, 1, .1, 1); G.fx.ring(e.pos, e.fwd, e.col, 16, .7); G.fx.flash(e.pos, e.col, 260, 34, .5); G.gfx.wave(e.pos, e.col, { speed: 60, life: 1.8, strength: 1.1, wide: 4 }); teach(C, 'marked', 'Marked', 'The stalk has shown them where you are. Their aim is truer until its light on you fades.');
}
function hitStalk(e, C, { face, kind }) {
  e.quiet = false; const inBeam = e.spot > 0 || inSight(e, C); if (e.ext < .3) return { mul: Math.max(.12, HARD[kind] || 0), armour: true };
  if (!inBeam && face < .55) { e.quiet = !e.sang; e.lookT = 1.4; return { mul: e.awake ? 2.4 : 1.8 }; } if (face > .3) e.flinch = .3; return { mul: .75 }; // seen coming: it is already closing
}
function stalkMind(e, C, dt) {
  if (e.state === 'shut') { e.extTo = 0; e.spot = 0; C.look(e, e.norm, 1); if (e.t > (e.shutFor || 3.5)) { go(e, 'peek'); C.snd('stalk-scan', e, .5, 1.7); } }
  else if (e.state === 'peek') { e.extTo = .5; C.look(e, e.dir, .7); if (e.t > 1) go(e, 'hunt'); } else { if (e.state !== 'hunt') e.state = 'hunt'; watch(e, C, dt, true); }
}
function poseStalk(e, C, dt) {
  const w = C.G.world, a = e.a, f = r => 1 - Math.exp(-r * dt); if (e.flinch > 0 && (e.flinch -= dt) <= 0) { go(e, 'shut'); e.shutFor = 2.8 + C.rnd(); } // the shove of a blow bends the stem
  e.swayV.addScaledVector(e.vel, .5).addScaledVector(e.sway, -38 * dt).multiplyScalar(Math.exp(-3 * dt)); e.sway.addScaledVector(e.swayV, dt).clampLength(0, 2.4); e.vel.set(0, 0, 0); e.ext = damp(e.ext, e.extTo ?? 1, e.extTo < .1 ? 9 : 2.6, dt); const k = e.ext, t = C.time; W.crossVectors(e.norm, e.fwd); e.tip.copy(e.root).addScaledVector(e.norm, .7 + e.len * k).addScaledVector(e.fwd, 1.1 * k).addScaledVector(e.sway, k); e.tip.x += Math.sin(t * .9 + e.seed * 9) * .35 * k; e.tip.y += Math.sin(t * .7 + e.seed * 5) * .3 * k; if (w.sd(e.tip.x, e.tip.y, e.tip.z) < e.r * .7 && k > .4) w.collide(e.tip, e.r * .7, N); e.pos.copy(e.tip);
  a.open += (smooth(.35, .9, k) - a.open) * f(9); a.charge = damp(a.charge, e.spot, 9, dt); e.hot = damp(e.hot, e.spot, 8, dt);
  // the stem hangs between the root and the back of the eye
  const F = e.foot; F.pos.copy(e.root); F.a.open = damp(F.a.open, smooth(.05, .5, k), 7, dt); F.a.clock = a.clock; F.a.flash = a.flash * .6; F.a.form = a.form; F.a.crack = a.crack; F.a.charge = a.charge; S1.copy(e.root).addScaledVector(e.norm, .4); S2.copy(e.tip).addScaledVector(e.fwd, -1.5 * e.scale); A.copy(S1).lerp(S2, .5).addScaledVector(e.norm, 1.6 * k).addScaledVector(e.fwd, -1.2 * k); const at = (q, out) => { const u = 1 - q; return out.set(S1.x * u * u + A.x * 2 * u * q + S2.x * q * q, S1.y * u * u + A.y * 2 * u * q + S2.y * q * q, S1.z * u * u + A.z * 2 * u * q + S2.z * q * q); };
  for (let i = 0; i < BEADS; i++) { const p = e.stem[i], q = (i + .5) / BEADS; at(q, p.pos); at(Math.min(1, q + .08), V); at(Math.max(0, q - .08), D); V.sub(D); const L = V.length(); if (L > .01) { face(p.quat, V.divideScalar(L), e.norm.dot(V) > .9 ? S1.set(e.norm.z, e.norm.x, e.norm.y) : e.norm); S1.copy(e.root).addScaledVector(e.norm, .4); } p.a.flash = a.flash * .7; p.a.form = a.form; p.a.crack = a.crack; p.a.clock = a.clock; p.a.charge = a.charge * (.4 + .6 * Math.sin(t * 14 - i * 1.3)); }
  C.art.body(F); if (k > .12) for (const p of e.stem) C.art.body(p);
  // blast the rock it grows from and it comes away whole
  if ((e.checkT -= dt) <= 0) { e.checkT = .25; if (w.sd(e.root.x, e.root.y, e.root.z) > 1.3 && e.alive) { e.uprooted = true; C.kill(e, e.norm, 'uproot'); } }
}
function glowStalk(e, C, dt, far) {
  const G = C.G, a = e.a, k = smooth(.45, .95, e.ext) * a.form * a.open; if (far < 120) G.gfx.addLight(W.copy(e.pos).addScaledVector(e.fwd, 1.4), e.col, (3 + 30 * e.hot + 40 * e.flare + 10 * a.flash) * a.form, 9 + 6 * e.hot); if (k < .02) return true;
  TINT.copy(e.col).lerp(RED, e.hot * e.hot * .9); W.copy(e.pos).addScaledVector(e.fwd, .4 * e.scale); if ((e.rayT = (e.rayT || 0) - dt) <= 0) { e.rayT = .09; const h = G.world.raycast(W, e.fwd, SIGHT); e.reach = h < 0 ? SIGHT : h; } const L = Math.min(SIGHT, e.reach * 1.08 + 3); e.show = damp(e.show || L, L, 14, dt); if (far < 170) C.veils.cone(W, e.fwd, e.show, Math.tan(HALF), TINT, k * (.55 + 1.1 * e.hot), e.hot);
  if (far < 130) { B.copy(W).addScaledVector(e.fwd, Math.max(1, e.reach - 2.5)); G.gfx.addLight(B, TINT, k * (34 + 90 * e.hot), Math.max(9, e.reach * .3 + 6)); } if (e.spot > 0) C.art.glint(W, 2 + e.spot, TINT, 1.6 * e.spot, 2, e.spot, .8, e.seed); C.art.glint(W, e.r * 1.4, TINT, .5 * k * smooth(6, 30, far) + e.hot, 0, 0, e.r * .8); return true;
}
function killStalk(e, C, dir, kind) {
  const G = C.G; for (let i = 0; i < BEADS; i++) { const p = e.stem[i]; if (e.ext > .12) shed(C, p, V.copy(e.norm).multiplyScalar(2 + i).addScaledVector(dir || UP, 4), .03 * (BEADS - i)); } shed(C, e.foot, V.set(0, 0, 0), .25); if (e.quiet && kind !== 'self') { G.director.addScore?.(120, e.pos, 'Unseen'); if (!once.has('unseen')) { once.add('unseen'); G.events.emit('toast', { text: 'Unseen', sub: 'Nothing heard it break.', tone: 'good' }); } } if (e.uprooted) { G.fx.debris(e.root, 8, 9); G.director.addScore?.(80, e.pos, 'Uprooted'); }
}
// A marked ship: three motes of the stalk's colour wheel round it, and nobody misses by as much
const marks = {
  load(C) { C.marked = 0; if (!C.trueAim) { C.trueAim = C.aim; C.aim = (e, speed, out, spread) => C.trueAim.call(C, e, speed, out, spread * (C.marked > 0 ? .3 : 1)); } }, clear(C) { C.marked = 0; },
  update(C, dt) { if (!(C.marked > 0)) return; const P = C.P; if (!P.alive) { C.marked = 0; return; } C.marked -= dt; const k = smooth(0, 1.2, C.marked), t = C.time * 2.4; for (let i = 0; i < 3; i++) { const a = t + i * 2.0944; W.copy(P.pos).addScaledVector(P.fwd, 6.5).addScaledVector(P.right, Math.cos(a) * 4.6).addScaledVector(P.up, Math.sin(a) * 2.7); C.art.glint(W, .55, C.markCol, 1.3 * k * (.75 + .25 * Math.sin(t * 5)), 0, 0, 0); C.art.glint(W, .3, C.markCol, .8 * k, 3, 0, 0); } C.G.gfx.addLight(V.copy(P.pos).addScaledVector(P.fwd, 3), C.markCol, 9 * k, 15); }
};

// ================================================================ the canticle
const GAP = .6, NT = 80, VERSES = 9, DULL = .12; // spacing of the remembered path, how much of it is kept
const bellSize = i => .98 - i * .042, SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27, 29]; // a rising phrase, in semitones
function addBell(e, C) {
  const i = e.segs.length, s = e.scale * bellSize(i), p = piece('verse', e.T.col, s, (e.seed + i * .137) % 1, e.elite), q = { piece: p, pos: p.pos, radius: 1.12 * s, alive: true, kind: 'canticle', armor: true, hp: 42 * (e.elite ? 1.5 : 1), max: 42 * (e.elite ? 1.5 : 1), owner: e, vel: p.vel, snd: 0 };
  q.hit = (n, pt, dir, kind) => hitBell(e, C, q, n, pt, dir, kind); q.push = v => { if (e.alive) e.vel.addScaledVector(v, .12); }; q.says = () => bellSign(e, q, bright(e, e.segs.indexOf(q))); Object.defineProperties(q, { weak: { get: () => !q.loose }, instead: { get: () => q.loose ? null : insteadOf(e) || (e.segs[e.light] ?? e) } }); e.segs.push(q); C.G.targets.push(q); if (e.trail) follow(e, C, 0); return q;
}
// The path is laid behind it through open air before it ever moves
function train(e, C) {
  const w = C.G.world; e.trail = Array.from({ length: NT }, vec); e.ti = 0; A.copy(e.heading).negate(); W.copy(e.pos); B.set(e.seed - .5, .3, .6 - e.seed).normalize(); for (let i = 0; i < NT; i++) { e.trail[i].copy(W); A.applyAxisAngle(B, .10); H2(w, W, A); W.addScaledVector(A, GAP); w.collide(W, 1.6, N); }
  e.segs = []; e.litAt = i => bright(e, i); e.light = 0; e.lightT = .6; e.hold = 0; e.wave = e.seed * 9; const n = VERSES + (e.elite ? 3 : 0); for (let i = 0; i < n; i++) addBell(e, C); follow(e, C, 0); C.trains.add(e);
}
const H2 = (w, p, dir) => { S1.copy(p).addScaledVector(dir, 4); if (w.sd(S1.x, S1.y, S1.z) < 3) { w.normal(S1, N); dir.addScaledVector(N, .5).normalize(); } };
// Position on the remembered path s metres behind the head
function trailAt(e, s, out) { const r = e.pos.distanceTo(e.trail[e.ti]); if (s <= r) return out.lerpVectors(e.pos, e.trail[e.ti], r > .01 ? s / r : 0); const q = Math.min(NT - 1.01, (s - r) / GAP), i = Math.floor(q); return out.lerpVectors(e.trail[(e.ti + i) % NT], e.trail[(e.ti + i + 1) % NT], q - i); }
function follow(e, C, dt) {
  if (e.pos.distanceToSquared(e.trail[e.ti]) > 64) { D.subVectors(e.pos, e.trail[e.ti]); for (const t of e.trail) t.add(D); } // pushed a long way at once: the train comes too
  for (let k = 0; k < 8 && e.pos.distanceTo(e.trail[e.ti]) >= GAP; k++) { V.copy(e.trail[e.ti]); const L = e.pos.distanceTo(V); e.ti = (e.ti + NT - 1) % NT; e.trail[e.ti].copy(V).addScaledVector(D.subVectors(e.pos, V), GAP / L); }
  let s = 2.0 * e.scale; for (const q of e.segs) { const p = q.piece, L = 2.42 * p.scale; s += L * .5; S1.copy(p.pos); trailAt(e, s, p.pos); trailAt(e, Math.max(0, s - .9), V); trailAt(e, s + .9, W); V.sub(W); if (V.lengthSq() > 1e-4) { V.normalize(); Q.copy(p.quat); face(p.quat, V, UP); if (dt > 0) p.quat.slerpQuaternions(Q, p.quat, 1 - Math.exp(-16 * dt)); } if (dt > 0) p.vel.subVectors(p.pos, S1).divideScalar(dt).clampLength(0, 45); s += L * .5; }
}
const bright = (e, i) => e.state === 'wind' && e.awake ? i >= e.light : e.state === 'act' && e.awake || i === e.light; // i = -1 is the head
function hitBell(e, C, q, n, pt, dir, kind) {
  if (!q.alive || !(n > 0)) return 'absorb'; const G = C.G; if (q.loose) { q.hp -= n; q.piece.a.flash = 1; q.vel.addScaledVector(dir || UP, 4); if (q.hp <= 0) { G.director.addScore?.(30, q.pos, 'Loose bell'); burstLoose(C, q); return 'dead'; } return 'hurt'; }
  if (e.ward > 0) return C.struck(e, n, pt || q.pos, dir, kind); C.wake(e, true); const i = e.segs.indexOf(q), lit = bright(e, i), m = n * (lit ? 1.25 : Math.max(DULL, (HARD[kind] || 0) * .6)); q.hp -= m; q.piece.a.flash = Math.min(1, q.piece.a.flash + (lit ? .5 : .2)); if (lit) e.hold = Math.min(1.1, e.hold + .09);
  if (!lit && (C.dulls = (C.dulls || 0) + 1) > 5) teach(C, 'canticle', 'Shoot the lit bell', 'The dark ones are iron. Break a lit one and the train is cut there.');
  if (C.time > q.snd) { q.snd = C.time + .08; if (lit) G.fx.shards(pt || q.pos, 3, e.col, 10); else G.fx.sparks(pt || q.pos, N.copy(dir || UP).negate(), 5, { color: e.col, speed: 12, spread: .6, life: .35, size: .05 }); }
  if (q.hp <= 0) { cut(e, C, i, dir); return 'dead'; } return lit ? 'hurt' : 'armor';
}
// The train parts here: this bell bursts, and everything behind it has nobody to follow
function cut(e, C, i, dir) {
  const G = C.G, q = e.segs[i], tail = e.segs.splice(i); drop(C, q); G.fx.explode(q.pos, { size: 4.6, color: e.col, heat: .15, smoke: .2, debris: false, light: .8, shock: .9, shake: false }); G.fx.shards(q.pos, 22, e.col, 19); G.audio.play('canticle-break', { pos: q.pos, gain: 1, rate: 1 }); G.audio.play('shatter', { pos: q.pos, gain: .8 }); G.director.addScore?.(60, q.pos, 'Cut');
  for (let k = 1; k < tail.length; k++) { const t = tail[k]; t.loose = true; t.armor = false; t.hp = 12; t.t = 0; t.life = 2.4 + C.rnd() * 1.3 + k * .12; t.ang = C.rnd() * 6; t.ax = vec(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize(); t.vel.addScaledVector(V.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize(), 15); t.ring = 0; C.loose.push(t); }
  if (e.light >= e.segs.length) { e.light = e.segs.length - 1; e.lightT = .5; } if (e.alive) { e.a.flash = 1; if (e.state === 'wind' || e.state === 'act') { C.rest(e); e.stun = 1.6; } else { e.stun = Math.max(e.stun || 0, .7); e.cool = Math.max(e.cool, 1); } if (dir) e.vel.addScaledVector(dir, 5); }
}
const drop = (C, q) => { q.alive = false; const j = C.G.targets.indexOf(q); if (j >= 0) C.G.targets.splice(j, 1); };
function burstLoose(C, q) { drop(C, q); const i = C.loose.indexOf(q), P = C.P, d = q.pos.distanceTo(P.pos); if (i >= 0) C.loose.splice(i, 1); q.piece.w = null; shed(C, q.piece, q.vel, 0, 3.2); if (d < 5 && P.alive) P.hurt(6, q.pos, 'canticle'); }
function stepLoose(C, dt) {
  const G = C.G, P = C.P; for (let i = C.loose.length - 1; i >= 0; i--) { const q = C.loose[i]; if (!q) continue; /* a bell that bursts at the ship may take others with it (Stormcoat, Second wind) */ const p = q.piece, a = p.a; q.t += dt; const k = q.t / q.life; D.subVectors(P.pos, q.pos); const d = D.length(); D.divideScalar(d || 1); q.ax.applyAxisAngle(UP, dt * 2.1); V.copy(q.vel).applyAxisAngle(q.ax, 5.2 * dt); q.vel.copy(V).addScaledVector(D, 20 * dt).clampLength(9, 25); q.pos.addScaledVector(q.vel, dt); if (G.world.collide(q.pos, q.radius * .8, N) > 0) { const into = q.vel.dot(N); if (into < 0) q.vel.addScaledVector(N, -1.8 * into); G.fx.sparks(q.pos, N, 5, { color: p.col, speed: 9, spread: .8, life: .4, size: .05 }); } G.solid(q.pos, q.radius, q.vel);
    V.copy(q.vel).normalize(); Q.copy(p.quat); face(p.quat, V, q.ax); p.quat.slerpQuaternions(Q, p.quat, 1 - Math.exp(-10 * dt)); a.open = damp(a.open, 1, 9, dt); a.charge = .55 + .45 * Math.sin(q.t * (14 + 30 * k)); a.spin += dt * 16; a.clock += dt; a.flash *= Math.exp(-10 * dt); a.crack = damp(a.crack, .7, 3, dt); G.gfx.addLight(q.pos, p.col, 13 * a.charge + 6, 11); C.art.glint(q.pos, 1.9, p.col, .6 * a.charge, 0, 0, .8); if ((q.ring -= dt) <= 0) { q.ring = .35 + C.rnd() * .4; G.audio.play('echo-right', { pos: q.pos, gain: .22, rate: 1.4 + C.rnd() * 1.8 }); }
    if (q.t > q.life || d < q.radius + P.radius + .3) burstLoose(C, q); else C.art.body(p); }
}
function hitHead(e, C, { kind }) { const lit = !e.segs.length || bright(e, -1); if (lit) e.hold = Math.min(1.1, e.hold + .09); return lit ? { mul: 1.1 } : { mul: .3, armour: true }; }
// Long curves with a slow roll through them
function swim(e, C, dt, pace) {
  const T = e.T, w = C.G.world; e.wave += dt * (1.5 + pace); if (e.wp && (e.state === 'patrol')) C.go(e, e.wp, T.speed * pace); const v = e.want.length(); if (v < T.speed * pace * .6) { V.copy(e.fwd); H2(w, e.pos, V); e.want.copy(V).multiplyScalar(T.speed * pace); }
  V.copy(e.want).normalize(); A.crossVectors(UP, V); if (A.lengthSq() < .04) A.set(1, 0, 0); A.normalize(); B.crossVectors(V, A); e.want.addScaledVector(A, Math.sin(e.wave) * T.speed * pace * .55).addScaledVector(B, Math.cos(e.wave * .7) * T.speed * pace * .4); C.look(e, e.vel.lengthSq() > 4 ? e.vel : e.want, 1, .04);
}
function canticleMind(e, C, dt) {
  const P = C.P, T = e.T, w = C.G.world; if (e.stun > 0) { e.stun -= dt; e.want.copy(e.vel).multiplyScalar(.5); e.want.y += Math.sin(C.time * 17) * 7; C.look(e, V.copy(e.fwd).addScaledVector(P.right, Math.sin(C.time * 21) * .5), 2); if (e.state !== 'hunt') go(e, 'hunt'); e.open = .8; return; }
  if (e.state === 'hunt' || e.state === 'rest') {
    e.turnT -= dt; if (e.turnT <= 0 || e.pos.distanceToSquared(e.wp) < 60) { e.turnT = 1.9 + C.rnd() * 1.4; e.lat = -e.lat; for (let i = 0; i < 6; i++) { e.wp.copy(P.pos).addScaledVector(P.right, e.lat * (13 + C.rnd() * 17)).addScaledVector(P.up, (C.rnd() - .45) * 24).addScaledVector(P.fwd, 10 + C.rnd() * 26); if (w.sd(e.wp.x, e.wp.y, e.wp.z) > 4) break; } }
    if (!e.see && e.lost > 1) C.go(e, P.pos, T.speed); else C.go(e, e.wp, T.speed, 1); const s = Math.max(e.want.length(), T.speed * .8); if (e.want.lengthSq() < 1) e.want.copy(e.fwd); e.want.setLength(s); swim(e, C, dt, 1); if (e.d < 9) e.want.addScaledVector(e.dir, -(9 - e.d) * 3); e.open = .12 + .1 * Math.sin(e.wave * 2);
    if (e.state === 'rest') { if (e.t > 1.6) go(e, 'hunt'); } else if (e.see && e.d > 17 && e.d < 75 && C.mayStrike(e)) { go(e, 'wind'); e.light = e.segs.length; e.lightT = 0; C.snd('enemy-charge', e, .8, .7); }
  } else if (e.state === 'wind') { // the phrase climbs its body from the tail; when the head has it, it comes
    const steps = e.segs.length + 1, step = Math.max(.085, 1.15 / steps) * C.windK; e.want.copy(e.vel).setLength(7).addScaledVector(e.dir, e.d < 26 ? -7 : 3); C.look(e, e.dir, 1.2); e.lightT -= dt; e.charge = clamp(1 - (e.light + 1) / steps); e.open = e.charge; if (e.lightT <= 0) { e.light--; e.lightT = step; const i = steps - 2 - e.light; if (e.light >= -1) { const at = e.light < 0 ? e.pos : e.segs[Math.min(e.light, e.segs.length - 1)].pos; C.G.audio.play('echo-right', { pos: at, gain: .55, rate: Math.pow(2, (SCALE[clamp(i, 0, 12)] - 12) / 12) }); C.art.glint(at, 3, e.col, 2, 1, .2, 1); } } C.mouth(e, 1.8, W); C.art.glint(W, 3.6, e.col, 1.4 * e.charge, 2, e.charge, .6, e.seed);
    if (e.light < -1 || e.t > 3) { e.light = -1; C.aim(e, 40, e.aim, .3); go(e, 'act'); C.snd('canticle-pass', e, 1, 1); e.flare = 1; C.G.fx.ring(e.pos, e.aim, e.col, 7, .5); }
  } else if (e.state === 'act') { // through the room, through you, and out the other side
    e.charge = 1; e.open = 1; e.boostAcc = 5; if (e.t < .8) { V.copy(P.pos).addScaledVector(P.vel, Math.min(.8, e.d / 60)).sub(e.pos).normalize(); if (V.dot(e.aim) > .3) e.aim.lerp(V, Math.min(1, dt * 2.4)).normalize(); } e.want.copy(e.aim).multiplyScalar(39); C.look(e, e.aim, 3); if (e.d < e.r + P.radius + .7 && C.touch(e, 17, 13)) e.flare = 1; if (e.t > 1.7 || e.bump > 8) { C.rest(e); e.light = e.segs.length - 1; e.lightT = .9; }
  }
}
function poseTrain(e, C, dt) {
  const a = e.a, G = C.G, P = C.P, hot = e.awake && (e.state === 'wind' || e.state === 'act'); follow(e, C, dt); e.hold = Math.max(0, e.hold - dt); e.light = Math.min(e.light, e.segs.length);
  if (!hot) { e.lightT -= dt * (e.hold > 0 ? .3 : 1); if (e.lightT <= 0) { e.lightT = e.awake ? .72 : .5; e.light = e.light <= -1 ? e.segs.length - 1 : e.light - 1; } } // it runs from tail to head and round again; being hurt makes it linger
  const headLit = bright(e, -1) || !e.segs.length; if (headLit && !hot) { a.charge = Math.max(a.charge, damp(a.charge, .9, 14, dt)); C.art.glint(C.mouth(e, .6, W), 2.6, e.col, .8, 0, 0, 1.4); G.gfx.addLight(W, e.col, 40, 16); }
  let lights = 0; e.segs.forEach((q, i) => { const p = q.piece, b = p.a, lit = bright(e, i); q.armor = !lit; b.open = damp(b.open, lit ? 1 : 0, lit ? 14 : 7, dt); b.charge = damp(b.charge, lit ? 1 : 0, lit ? 16 : 6, dt); b.flash *= Math.exp(-11 * dt); b.crack = damp(b.crack, clamp(1 - q.hp / q.max) * .95, 9, dt); b.clock += dt; b.spin += dt * (1.5 + e.vel.length() * .22); b.form = a.form; p.pop = damp(p.pop, lit ? 1.1 : 1, 10, dt); C.art.body(p);
    if (b.charge > .15) { if (lights++ < 5 || i % 3 === 0) G.gfx.addLight(q.pos, e.col, (hot ? 26 : 60) * b.charge, 16); C.art.glint(q.pos, 3.4 * p.scale, e.col, 1.7 * b.charge * (hot ? .55 : 1), 0, 0, 1.4); }
    if (e.awake && P.alive && e.touchT <= 0 && q.pos.distanceToSquared(P.pos) < (q.radius + P.radius) ** 2) { e.touchT = .8; const n = e.state === 'act' ? 9 : 5; P.hurt(n * e.dmg, q.pos, 'canticle'); P.vel.addScaledVector(V.subVectors(P.pos, q.pos).normalize(), 11); G.fx.impact(W.copy(P.pos).addScaledVector(V, -2), V, 'metal', .3); } });
}
// The head is gone: the rest rings itself to pieces, one after another, up the scale
function endTrain(e, C) { C.trains.delete(e); let n = 0; for (const q of e.segs) { drop(C, q); shed(C, q.piece, V.copy(q.vel).multiplyScalar(.4), .1 + .085 * n, 3.4); q.piece.w.note = Math.pow(2, (SCALE[Math.min(12, n)] - 5) / 12); n++; } e.segs.length = 0; }
const serpents = {
  load(C) { C.shedList ||= []; C.loose ||= []; C.trains ||= new Set(); }, clear(C) { for (const q of C.loose || []) drop(C, q); for (const e of C.trains || []) for (const q of e.segs) drop(C, q); C.trains?.clear(); if (C.loose) C.loose.length = C.shedList.length = 0; },
  update(C, dt) { stepLoose(C, dt); stepShed(C, dt); }
};

// ================================================================ the twin
// What it answers with: three voices for the many weapons
const VOICE = { pulse: 'volley', kindle: 'volley', arc: 'volley', prism: 'lance', tidebow: 'lance', chorus: 'lance', auger: 'rings', halo: 'rings' }, SLOW = { halo: 60, kindle: 55, nova: 42, singularity: 34, vesper: 45, seedstone: 45, tether: 60 };
const ear = {
  load(C) { C.ear = { id: 'pulse', eta: 0, ammo: [], was: false, held: 0 }; }, clear(C) { if (C.ear) C.ear.eta = 0; },
  update(C, dt) { // overhears the trigger, and anything slow leaving the tube
    const E = C.ear, W2 = C.G.weapons, cur = W2.list?.[W2.primary]; if (E.eta > 0) E.eta -= dt; if (W2.firing && cur) { E.id = cur.id; if (SLOW[cur.id] && (!E.was || (E.held -= dt) <= 0)) { E.held = .9; heard(C, SLOW[cur.id]); } } E.was = W2.firing; (W2.alts || []).forEach((q, i) => { if (q.id !== 'lamp' && q.id !== 'darts' && q.ammo < (E.ammo[i] ?? q.ammo) && SLOW[q.id]) heard(C, SLOW[q.id]); E.ammo[i] = q.ammo; });
  }
};
function heard(C, speed) { const P = C.P; for (const e of C.list) if (e.type === 'twin' && e.awake && e.see && !(e.duck > 0) && P.fwd.dot(V.copy(e.dir).negate()) > Math.cos(.06 + 5 / Math.max(8, e.d))) { e.duck = Math.max(.02, e.d / speed - .32); } }
function slip(e, C) {
  const w = C.G.world; A.copy(e.dir).cross(UP); if (A.lengthSq() < .05) A.set(1, 0, 0); A.normalize(); let best = -1; for (const s of [1, -1]) for (const u of [0, .8, -.8]) { V.copy(A).multiplyScalar(s).addScaledVector(UP, u).normalize(); const h = w.raycast(e.pos, V, 16, e.r * .8), q = (h < 0 ? 16 : h) + C.rnd() * 3; if (q > best) { best = q; e.slipDir.copy(V); } } if (best < 5) return; e.slipT = .34; e.slipCool = 2.1; e.after = .5; C.snd('slip', e, .9, .8); C.snd('boost', e, .5, 1.5);
}
function twinMind(e, C, dt) {
  const P = C.P, T = e.T; if (!e.slipDir) { e.slipDir = vec(); e.slipT = 0; e.slipCool = 1; e.lag = [vec(), vec(), vec()]; } e.slipCool -= dt; e.sting = Math.max(0, (e.sting || 0) - 16 * dt); C.look(e, e.dir, 1.2, .05);
  if (e.duck > 0 && (e.duck -= dt) <= 0 && e.slipCool <= 0 && e.state !== 'mend') slip(e, C);
  // it moves as a reflection moves: you go left, it goes left with you, and a little of its own mind besides
  const duel = pace => { orbit(e, C, 20, 33, T.speed * pace); if (e.see) { V.copy(P.vel).addScaledVector(e.dir, -P.vel.dot(e.dir)).clampLength(0, T.speed); e.want.multiplyScalar(.6).addScaledVector(V, .75 * pace).clampLength(0, T.speed * 1.15); } };
  if (e.hp < e.hpMax * .4 && !e.mended && e.state !== 'act' && !(e.slipT > 0)) { e.mended = true; C.release(e); C.findCover(e) || e.wp.copy(e.pos).addScaledVector(e.dir, -26); go(e, 'flee'); e.slipCool = 0; slip(e, C); C.snd('twin-voice', e, 1, .7); }
  if (e.state === 'flee') { C.go(e, e.wp, T.speed * 1.5); e.boostAcc = 2; C.look(e, e.t < 2 ? e.vel : e.dir, 1.4); if (e.pos.distanceToSquared(e.wp) < 16 && e.t > .5 || e.t > 3.2) { go(e, 'mend'); e.bruise = 0; C.snd('enemy-charge', e, .8, .6); } }
  else if (e.state === 'mend') { e.want.set(0, 0, 0); e.open = 1; e.charge = .6 + .3 * Math.sin(C.time * 9); e.hp = Math.min(e.hpMax * .8, e.hp + e.hpMax * .125 * dt); C.art.glint(e.pos, 5, WHITE, 1.1, 2, (C.time * .7) % 1, 1, e.seed); C.art.glint(e.pos, 3.4, e.col, 1.2, 0, 0, 1); C.G.gfx.addLight(e.pos, e.col, 60, 20); if (e.t > 3.4 || e.bruise > e.hpMax * .16) { const hurt = e.bruise > e.hpMax * .16; C.rest(e); if (hurt) { e.a.flash = 1; e.vel.addScaledVector(e.dir, -12); C.G.fx.shards(e.pos, 12, e.col, 12); } } }
  else if (e.state === 'hunt') { duel(1); if (e.see && e.d < 85 && C.mayStrike(e)) { e.voice = VOICE[C.ear.id] || 'volley'; const cur = C.G.weapons.list?.find(w => w.id === C.ear.id); e.tint = (e.tint || new THREE.Color()).copy(cur?.color || e.col).lerp(e.col, .35); go(e, 'wind'); C.aim(e, 160, e.aim, .4); C.snd('twin-voice', e, 1, { volley: 1.1, lance: 1.35, rings: .85 }[e.voice]); } }
  else if (e.state === 'wind') {
    const v = e.voice, L = { volley: .75, lance: 1.25, rings: .95 }[v] * C.windK, k = clamp(e.t / L); e.charge = k; duel(v === 'lance' ? .3 : .6); C.mouth(e, 2.1, W);
    if (v === 'lance') { const lock = L - .36, locked = e.t > lock; if (!locked) { V.subVectors(P.pos, W).normalize(); e.aim.lerp(V, 1 - Math.exp(-dt * lerp(4.5, 8, C.diff / 2))).normalize(); } else if (!e.n) { e.n = 1; C.snd('lock', e, .7, .9); } C.look(e, e.aim, 3); const far = C.reach(W, e.aim); B.copy(W).addScaledVector(e.aim, far); const q = clamp(e.t / lock); C.art.thread(W, B, locked ? .2 : .06 + .06 * q, locked ? WHITE : e.col, locked ? 4 : .8 + 2 * q, 1, { seed: locked ? 1 : q * .6 }); C.art.glint(W, locked ? 2.4 : 1.8, e.tint, locked ? 2 : q, locked ? 3 : 2, q, .6, e.seed); if (e.t > L) { S1.copy(B); C.lance(e, W.clone(), S1, far); } }
    else { for (const s of v === 'volley' ? [1, -1] : [0]) { gun(e, s, W); C.art.glint(W, v === 'volley' ? 1.7 : 4, e.tint, 1.4 * k, 2, k, .5, e.seed + s * .1); } if (e.t > L) go(e, 'act'); }
  } else if (e.state === 'act') {
    e.charge = 1; duel(.7);
    if (e.voice === 'rings') { const shots = e.elite ? 4 : 3; if (e.t > e.n * .42 && e.n < shots) { C.aim(e, 30, A, .5); gun(e, 0, W); C.shoot(e, W, A, { speed: 30, damage: 12, size: 1.1, homing: 0, life: 5, kind: 'ring', grow: 5.5, knock: 4 }); C.snd('enemy-lance', e, .5, 1.5 - e.n * .15); e.flare = 1; e.n++; } if (e.n >= shots) C.rest(e); }
    else { const shots = e.elite ? 7 : 5; if (e.t > e.n * .14 && e.n < shots) { for (const s of [1, -1]) { C.aim(e, 64, A, .8); gun(e, s, W); C.shoot(e, W, A, { speed: 62, damage: 5.5, size: .36, homing: 0, life: 3, kind: 'bolt', knock: .5 }); } C.snd('enemy-shot', e, .7, 1.5 + e.n * .05); e.flare = .8; e.n++; } if (e.n >= shots) C.rest(e); }
  } else { duel(.9); if (e.t > .9) go(e, 'hunt'); }
  if (e.slipT > 0) { e.slipT -= dt; e.boostAcc = 7; e.want.copy(e.slipDir).multiplyScalar(46); }
}
const gun = (e, s, out) => out.set(.7 * s, s ? -.58 : 0, 2.0).multiplyScalar(e.scale).applyQuaternion(e.quat).add(e.pos);
function hitTwin(e, C, { amount, face, kind }) { // a run of hits stings it into slipping aside, so keep your eye on it
  e.sting = (e.sting || 0) + amount; if (e.sting > e.hpMax * .26 && e.slipCool <= 0 && !(e.duck > 0) && e.state !== 'mend') { e.sting = 0; e.duck = .05; } if (e.state === 'mend') e.bruise = (e.bruise || 0) + 9; if (VOICE[kind]) C.ear.id = kind; return e.state === 'mend' ? { mul: 1.3 } : e.state === 'flee' ? { mul: .5 } : face < -.3 ? { mul: 1.25 } : null; }
function poseTwin(e, C, dt) { // it leaves itself behind for a moment when it slips
  if (!e.lag) return; e.after = Math.max(0, (e.after || 0) - dt); for (let i = 0; i < 3; i++) e.lag[i].lerp(i ? e.lag[i - 1] : e.pos, 1 - Math.exp(-(e.after > 0 ? 13 - i * 2 : 40) * dt)); if (e.after > 0) { const p = e.pos, f = e.a.form, c = e.a.charge; e.a.charge = .7; for (let i = 0; i < 3; i++) { if (e.lag[i].distanceToSquared(p) < 2) continue; e.a.form = Math.max(.12, e.after * 1.3 - i * .12); e.pos = e.lag[i]; C.art.body(e); } e.pos = p; e.a.form = f; e.a.charge = c; }
}
function endTwin(e, C) { // the light it was made of is yours, and goes back to you
  const G = C.G, P = C.P, d = e.pos.distanceTo(P.pos); C.snd('twin-die', e, 1, 1); G.fx.explode(e.pos, { size: 11, color: GOLD, heat: .35, smoke: 0, debris: false, light: 1.6, shock: 1.3 }); G.fx.ring(e.pos, V.subVectors(P.pos, e.pos).normalize(), GOLD, 26, .9); G.gfx.wave(e.pos, GOLD, { speed: 38, life: 3.2, strength: 2.2, wide: 6 }); G.fx.shards(e.pos, 30, GOLD, 20); if (P.alive && d < 90) { P.refuel(25); G.fx.arc?.(e.pos, V.copy(P.pos).addScaledVector(P.fwd, 4).addScaledVector(P.up, -1.5), GOLD, .2, .35); }
}

export const MINDS = { toller: tollerMind, stalk: stalkMind, canticle: canticleMind, twin: twinMind };
// The veils are shown last, after everything has asked for them
const veils = { load(C) { C.veils ||= new Veils(C.G); }, clear(C) { if (C.veils) { C.veils.nd = C.veils.nc = 0; C.veils.flush(); } }, update(C) { C.veils.flush(); } };
export const systems = [tolls, marks, serpents, ear, elites, veils];

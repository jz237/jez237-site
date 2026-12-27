// How each of the Choir thinks: when to close in, how an attack is announced, and what it leaves open afterwards.
// Every attack runs wind (announced) -> act -> rest (open to punishment). C is the choir (enemies.js); e one machine.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), WHITE = new THREE.Color(1, .96, .9);
// size: how big the model is drawn, r: hit sphere before that, acc: how hard it can steer, turn: how fast it can look round, wake: how far it sees
export const TYPES = {
  mote: { size: 1.5, r: .95, hp: 8, speed: 21, acc: 62, turn: 9, mass: .35, wake: 60, score: 40, cost: .5, token: .5, cool: 2.2, color: [1, .44, .07], cap: 64, pitch: 1.9, lamp: 3, heat: 0.6 },
  cantor: { size: 1.45, r: 2.3, hp: 56, speed: 9.5, acc: 17, turn: 3.2, mass: 1.6, wake: 74, score: 150, cost: 1.5, token: 1, cool: 3.2, color: [1, .13, .42], cap: 20, pitch: .85, lamp: 5, heat: 0.2 },
  shrike: { size: 1.8, r: 1.65, hp: 40, speed: 28, acc: 58, turn: 6, mass: .9, wake: 88, score: 160, cost: 1.5, token: 1, cool: 2.4, color: [1, .11, .06], cap: 20, pitch: 1.35, lamp: 4, heat: 0.4 },
  thurible: { size: 1.35, r: 2.5, hp: 76, speed: 11, acc: 18, turn: 2.2, mass: 2, wake: 66, score: 200, cost: 2, token: 1, cool: 2.8, color: [.34, 1, .09], cap: 16, pitch: .62, lamp: 5, heat: 0.6 },
  lithic: { size: 1.35, r: 3.0, hp: 155, speed: 10, acc: 22, turn: 2.6, mass: 5, wake: 70, score: 350, cost: 3.5, token: 1.5, cool: 2.6, color: [1, .34, .04], cap: 12, pitch: .42, lamp: 6.5, heat: 0.85 },
  mirror: { size: 1.45, r: 2.7, hp: 80, speed: 12, acc: 24, turn: 1.75, mass: 1.7, wake: 82, score: 220, cost: 2, token: 1, cool: 2.7, color: [.17, .45, 1], cap: 16, pitch: 1.1, lamp: 5, heat: 0.05 },
  weaver: { size: 1.4, r: 2.3, hp: 76, speed: 13, acc: 26, turn: 4, mass: 1.6, wake: 72, score: 240, cost: 2.25, token: .75, cool: 4.2, color: [.06, .92, .86], cap: 16, pitch: .95, lamp: 5.5, heat: 0.1 },
  hush: { size: 1.4, r: 2.9, hp: 96, speed: 13, acc: 20, turn: 2.6, mass: 2, wake: 58, score: 320, cost: 2.5, token: 1, cool: 3.6, color: [.52, .56, 1], cap: 10, pitch: .5, lamp: 0, heat: 0 }
};
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
// Circle the player inside a band of distances
function orbit(e, C, near, far, speed, lift = 0) {
  const P = C.P; if (!e.see && e.lost > 1.2) { C.go(e, P.pos, speed); return; }
  e.turnT -= C.dt; if (e.turnT <= 0) { e.turnT = 1.8 + C.rnd() * 2.6; e.lat = C.rnd() < .5 ? -1 : 1; e.lift = lift + (C.rnd() - .5) * 1.1; }
  V.copy(e.dir).cross(UP); if (V.lengthSq() < .05) V.set(1, 0, 0); V.normalize().multiplyScalar(e.lat * .75); V.y += e.lift * .6; const mid = (near + far) / 2, k = clamp((e.d - mid) / (far - near) * 2, -1.3, 1.3); V.addScaledVector(e.dir, Math.abs(k) < .25 ? 0 : k); e.want.copy(V).clampLength(0, 1).multiplyScalar(speed);
}
const toCover = (e, C) => { if (C.findCover(e)) { go(e, 'cover'); return true; } return false; };
function cover(e, C, speed) { C.go(e, e.wp, speed); C.look(e, e.dir, 1); if (e.pos.distanceToSquared(e.wp) < 9) e.want.multiplyScalar(.2); if (e.t > 3.4 || (e.t > 1.4 && e.see)) go(e, 'hunt'); }

export const MINDS = {
  mote(e, C, dt) {
    const P = C.P, T = e.T;
    if (e.state === 'hunt') {
      if (!e.see && e.lost > 1) { C.go(e, P.pos, T.speed); C.flock(e, .7); C.look(e, e.vel, 1); return; }
      // a wheeling cloud a little ahead of the ship
      const a = e.seed * 6.283 + C.time * (1.15 + e.seed * .5) * (e.seed > .5 ? 1 : -1), r = 12 + 5 * Math.sin(e.seed * 40 + C.time * .7); W.copy(P.pos).addScaledVector(P.fwd, 9).addScaledVector(P.right, Math.cos(a) * r).addScaledVector(P.up, Math.sin(a) * r * .75); e.want.subVectors(W, e.pos).multiplyScalar(2.2).clampLength(0, T.speed); if (e.d < 9) e.want.addScaledVector(e.dir, -(9 - e.d) * 4); C.flock(e, 1); C.look(e, V.copy(e.vel).addScaledVector(e.dir, 6), 1);
      if (e.see && e.d < 34 && C.mayStrike(e)) { go(e, 'wind'); C.snd('enemy-charge', e, .45, 1.9); }
    } else if (e.state === 'wind') { e.want.copy(e.dir).multiplyScalar(-4); e.charge = 1; C.look(e, e.dir, 2.5); C.art.glint(e.pos, 1.9, e.col, 1.6, 2, clamp(e.t / (.55 * C.windK)), 1.2, e.seed); if (e.t > .55 * C.windK) { C.aim(e, 42, e.aim, .5); go(e, 'act'); C.snd('enemy-shot', e, .4, 1.7); } }
    else if (e.state === 'act') { e.charge = 1; V.subVectors(P.pos, e.pos).normalize(); if (V.dot(e.aim) > .5) e.aim.lerp(V, Math.min(1, dt * 1.3)).normalize(); e.want.copy(e.aim).multiplyScalar(40); e.boostAcc = 4; C.look(e, e.aim, 3); if (e.d < e.r + P.radius + .5) { if (C.touch(e, 7, 5)) { C.kill(e, e.aim, 'self'); return; } } if (e.t > 1.15 || e.bump > 6) { C.rest(e); } }
    else if (e.state === 'rest') { orbit(e, C, 14, 26, T.speed * .8); C.look(e, e.vel, 1); if (e.t > .9) go(e, 'hunt'); }
  },
  cantor(e, C) {
    const P = C.P, T = e.T; e.want.set(0, 0, 0);
    if (e.state === 'cover') { cover(e, C, T.speed * 1.25); C.hang(e); return; }
    if (e.state === 'hunt') { orbit(e, C, 16, 29, T.speed, .25); C.hang(e); if (e.see && e.d < 62 && C.mayStrike(e)) { go(e, 'wind'); C.snd('enemy-charge', e, .8, .8); } }
    else if (e.state === 'wind') { const L = 1.05 * C.windK, k = clamp(e.t / L); e.open = smooth(0, .75, k); e.charge = k * .9; orbit(e, C, 16, 29, 3); C.look(e, C.aim(e, 26, A, 0), 1.4); C.mouth(e, 1.9, W); C.art.glint(W, 3.4, e.col, 1.3 * k, 2, k, .5, e.seed); if (e.t > L) go(e, 'act'); }
    else if (e.state === 'act') {
      const shots = e.elite ? 5 : 3; e.open = 1; e.charge = .8; C.look(e, C.aim(e, 26, A, 0), 1.6); orbit(e, C, 16, 29, 3);
      if (e.t > .30 * e.n + .02 && e.n < shots) { const s = e.n - (shots - 1) / 2; C.aim(e, 21, A, .6); W.copy(P.right).multiplyScalar(s * .10).addScaledVector(P.up, Math.sin(e.n * 2.1) * .05); A.add(W).normalize(); C.mouth(e, 2.4, W); C.shoot(e, W, A, { speed: 20 + e.n * 1.5, damage: 11, size: .95, homing: .55, life: 7, kind: 'orb', knock: 3 }); C.snd('enemy-shot', e, .8, .75 + e.n * .13); e.flare = 1; e.n++; }
      if (e.n >= shots) C.rest(e);
    } else { e.open = e.t < .9 ? 1 : 0; orbit(e, C, 18, 31, T.speed * .7); e.t < .9 ? C.look(e, e.dir, .8) : C.hang(e); if (e.t > 1.3 && !(C.rnd() < .4 && toCover(e, C))) go(e, 'hunt'); }
  },
  shrike(e, C, dt) {
    const P = C.P, T = e.T, L = 1.25 * C.windK, lock = L - .34;
    if (e.state === 'cover') { C.go(e, e.wp, T.speed); C.look(e, e.vel, 1.2, .05); if (e.t > 1.8) go(e, 'hunt'); return; }
    if (e.state === 'hunt' || e.state === 'rest') {
      // long banking passes across the view
      e.turnT -= dt; if (e.turnT <= 0 || e.pos.distanceToSquared(e.wp) < 30) { e.turnT = 1.3 + C.rnd() * 1.2; e.lat = -e.lat; for (let i = 0; i < 5; i++) { e.wp.copy(P.pos).addScaledVector(P.right, e.lat * (10 + C.rnd() * 17)).addScaledVector(P.up, (C.rnd() - .4) * 18).addScaledVector(e.dir, -(14 + C.rnd() * 16)); if (C.G.world.sd(e.wp.x, e.wp.y, e.wp.z) > 3.5) break; } }
      if (!e.see && e.lost > .8) C.go(e, P.pos, T.speed); else C.go(e, e.wp, T.speed, 1); C.look(e, V.copy(e.vel).addScaledVector(e.dir, 5), 1.2, .05);
      if (e.state === 'rest') { if (e.t > .8) go(e, 'hunt'); } else if (e.see && e.d > 9 && e.d < 85 && C.mayStrike(e)) { go(e, 'wind'); C.aim(e, 160, e.aim, .4); C.snd('enemy-charge', e, .8, 1.35); }
    } else if (e.state === 'wind') {
      e.want.copy(e.dir).multiplyScalar(e.d < 22 ? -7 : 1.5); e.charge = clamp(e.t / lock); C.mouth(e, 3.6, W); const locked = e.t > lock;
      if (!locked) { V.subVectors(P.pos, W).normalize(); e.aim.lerp(V, 1 - Math.exp(-dt * lerp(4.5, 8.5, C.diff / 2))).normalize(); if (!e.see && e.lost > .5) { C.rest(e); return; } } else if (!e.n) { e.n = 1; C.snd('lock', e, .7, 1.2); }
      C.look(e, e.aim, 3); let far = C.G.world.raycast(W, e.aim, 170, 0); if (far < 0) far = 170; B.copy(W).addScaledVector(e.aim, far); const k = clamp(e.t / lock); C.art.thread(W, B, locked ? .2 : .07 + .06 * k, locked ? WHITE : e.col, locked ? 4 : .8 + 2.2 * k, 1, { seed: locked ? 1 : k * .6 }); C.art.glint(W, locked ? 2.4 : 1.4 + .6 * k, e.col, locked ? 2 : .9 * k, locked ? 3 : 2, k, .6, e.seed); C.art.glint(B, .6 + .3 * k, e.col, .7 * k + (locked ? 1 : 0), 0, 0, .4);
      if (e.t > L) C.lance(e, W, B, far);
    }
  },
  thurible(e, C, dt) {
    const P = C.P, T = e.T; V.copy(e.dir); V.y *= .15; C.look(e, V, 1);
    if (e.d < 95 && (e.smokeT -= dt) <= 0) { e.smokeT = .17; C.censer(e, W); A.copy(e.vel).multiplyScalar(.15); A.y += 1.1; C.G.fx.smoke(W, A, 1.5 + C.rnd(), 2.4, C.SMOKE); }
    if (e.state === 'cover') { cover(e, C, T.speed); return; }
    // likes to pass overhead
    if (!e.see && e.lost > 1.2) C.go(e, P.pos, T.speed); else { orbit(e, C, 15, 27, T.speed, .5); if (e.pos.y < P.pos.y + 4) e.want.y += 4; }
    if (e.state === 'hunt') { if (e.see && e.d < 46 && C.mayStrike(e)) { go(e, 'wind'); C.snd('enemy-charge', e, .8, .6); } }
    else if (e.state === 'wind') { const L = .95 * C.windK, k = clamp(e.t / L); e.open = k; e.charge = k; e.pump = 1; C.censer(e, W); C.art.glint(W, 3, e.col, 1.4 * k, 2, k, 1.6, e.seed); if (e.t > L) go(e, 'act'); }
    else if (e.state === 'act') { const shots = e.elite ? 4 : 2; e.open = 1; e.charge = .7; if (e.t > e.n * .42 && e.n < shots) { C.censer(e, W); A.copy(P.pos).addScaledVector(P.vel, .7).addScaledVector(P.right, (e.n - (shots - 1) / 2) * 9).sub(W); const d = A.length(); A.normalize(); A.y += .25; C.shoot(e, W, A.normalize(), { speed: clamp(d * 1.3, 12, 46), damage: 17, size: 1.25, homing: 0, life: 11, kind: 'mine', knock: 0 }); C.snd('enemy-mine', e, .9, .9 + e.n * .1); e.flare = 1; e.n++; } if (e.n >= shots && e.t > shots * .42) C.rest(e); }
    else { e.open = e.t < .6 ? 1 : 0; if (e.t > 1.2) go(e, 'hunt'); }
  },
  lithic(e, C, dt) {
    const P = C.P, T = e.T, G = C.G;
    if (e.state === 'hunt') {
      orbit(e, C, 16, 30, T.speed * .8); C.look(e, e.dir, 1); e.drill = 2;
      if (C.mayStrike(e, true)) { if (e.d > 9 && C.planBurrow(e)) { go(e, 'dive'); C.snd('burrow', e, 1, 1); } else if (e.see && e.d < 40) { go(e, 'wind'); C.snd('enemy-charge', e, 1, .45); } else C.release(e); }
    } else if (e.state === 'dive' || e.state === 'under') C.burrow(e, dt);
    else if (e.state === 'wind') { const L = 1.0 * C.windK, k = clamp(e.t / L); e.charge = k; e.drill = 6 + 22 * k; e.want.copy(e.dir).multiplyScalar(-6); C.look(e, e.dir, 1.8); C.mouth(e, 3.4, W); C.art.glint(W, 3.6, e.col, 1.3 * k, 2, k, 1, e.seed); if (e.t > L) { C.aim(e, 34, e.aim, .5); go(e, 'act'); C.snd('enemy-lance', e, .8, .5); } }
    else if (e.state === 'act') { // the charge: straight, hot, and it goes through walls
      e.charge = 1; e.drill = 30; e.boostAcc = 6; e.want.copy(e.aim).multiplyScalar(34); C.look(e, e.aim, 3); C.mouth(e, 3.2, W); if (G.world.sd(W.x, W.y, W.z) < .6 && C.carve(W, 3.2, { heat: .8 })) { G.fx.debris(W, 5, 9); }
      if (e.d < e.r + P.radius + 1.2) C.touch(e, 22, 26); if (e.t > .95) { C.rest(e); C.snd('armor', e, .7, .5); }
    } else { // winded: the plates stand up and the heart shows
      e.open = smooth(0, .3, e.t) * smooth(3.0, 2.5, e.t); e.drill = lerp(12, .6, clamp(e.t)); e.want.copy(e.vel).multiplyScalar(.2); e.heading.applyAxisAngle(UP, dt * .9 * e.lat); C.look(e, e.heading, .8); if (e.t > 3.0) go(e, 'hunt');
    }
  },
  mirror(e, C) {
    const P = C.P, T = e.T; if (e.state === 'cover') { cover(e, C, T.speed); return; } C.look(e, e.dir, 1);
    if (e.state === 'hunt') { orbit(e, C, 15, 27, T.speed); if (e.see && e.d < 66 && e.fwd.dot(e.dir) > .9 && C.mayStrike(e)) { go(e, 'wind'); C.snd('enemy-charge', e, .8, 1.1); } }
    else if (e.state === 'wind') { const L = .9 * C.windK, k = clamp(e.t / L); orbit(e, C, 15, 27, 4); e.open = smooth(.1, .8, k); e.charge = k; C.mouth(e, .7, W); C.art.glint(W, 3.1, e.col, 1.5 * k, 2, k, .4, e.seed); if (e.t > L) go(e, 'act'); }
    else if (e.state === 'act') { const shots = e.elite ? 6 : 4; e.open = 1; e.charge = 1; orbit(e, C, 15, 27, 4); if (e.t > e.n * .15 && e.n < shots) { C.aim(e, 52, A, .9); const s = (e.n - (shots - 1) / 2) * .045; A.addScaledVector(P.right, s * e.lat).normalize(); C.mouth(e, 1.1, W); C.shoot(e, W, A, { speed: 52, damage: 7.5, size: .42, homing: 0, life: 3.5, kind: 'bolt', knock: 2 }); C.snd('enemy-shot', e, .7, 1.25 + e.n * .08); e.flare = 1; e.n++; } if (e.n >= shots) C.rest(e); }
    else { e.open = e.t < 1.0 ? 1 : 0; orbit(e, C, 15, 27, T.speed * .6); if (e.t > 1.5 && !(C.rnd() < .3 && toCover(e, C))) go(e, 'hunt'); }
  },
  weaver(e, C, dt) {
    const P = C.P, T = e.T; orbit(e, C, 15, 28, T.speed); C.cling(e, dt); C.look(e, e.dir, 1);
    if (e.state === 'hunt') { if (e.d < 60 && (e.see || e.lost < 2) && C.mayStrike(e)) { if (C.planThread(e)) { go(e, 'wind'); C.snd('enemy-charge', e, .7, 1.5); } else { C.release(e); e.cool = .7; } } }
    else if (e.state === 'wind') { const L = .85 * C.windK, k = clamp(e.t / L); e.want.multiplyScalar(.25); e.open = -k * .9; e.charge = k; C.mouth(e, 0, W); C.art.glint(W, 2.4, e.col, 1.3 * k, 2, k, 1.6, e.seed); C.art.glint(e.ta, 1.4 * k, e.col, k, 0, 0, .5); C.art.glint(e.tb, 1.4 * k, e.col, k, 0, 0, .5); if (e.t > L) { go(e, 'act'); C.weave(e, e.ta, e.tb); C.snd('enemy-lance', e, .5, 1.8); if (e.elite && C.planThread(e)) C.weave(e, e.ta, e.tb); } }
    else if (e.state === 'act') { e.open = .7; e.charge = .6; if (e.t > .5) C.rest(e); } else if (e.t > 1.1) go(e, 'hunt');
  },
  hush(e, C) {
    const P = C.P, T = e.T; e.hums = 1; const fear = C.fear(e, V); // light it did not swallow sends it away
    if (fear > 0) { if (e.state === 'wind') C.rest(e); if (e.state !== 'act') { e.want.copy(V).multiplyScalar(T.speed * 1.7); C.look(e, e.vel, 1); e.shrink = fear; return; } }
    if (e.state === 'hunt') { // comes round from the side the ship is not looking at
      const inSight = -e.dir.dot(P.fwd); W.copy(P.pos).addScaledVector(P.fwd, e.d > 26 ? -12 : 2).addScaledVector(P.right, e.lat * (inSight > .7 ? 14 : 5)); if (!e.see) C.go(e, P.pos, T.speed); else e.want.subVectors(W, e.pos).clampLength(0, T.speed * (e.d < 22 ? .62 : 1)); V.copy(e.vel).addScaledVector(e.dir, 8); C.look(e, V, 1); e.open = smooth(26, 13, e.d) * .35;
      if (e.see && e.d < 15 && C.mayStrike(e)) { go(e, 'wind'); C.snd('enemy-alert', e, .9, .4); }
    } else if (e.state === 'wind') { const L = .95 * C.windK, k = clamp(e.t / L); e.open = .35 + .65 * k; e.charge = k; e.want.copy(e.dir).multiplyScalar(-2); C.look(e, e.dir, 2.4); if (e.t > L) { C.aim(e, 34, e.aim, .4); go(e, 'act'); C.snd('enemy-lance', e, .8, .55); } }
    else if (e.state === 'act') { e.charge = 1; e.open = e.t < .28 ? 1 : 0; e.boostAcc = 6; e.want.copy(e.aim).multiplyScalar(33); C.look(e, e.aim, 3); if (e.d < e.r + P.radius + .4 && C.touch(e, 15, 9)) { P.light = Math.max(0, P.light - 20); e.open = 0; C.rest(e); } if (e.t > .7) C.rest(e); }
    else { e.want.copy(e.dir).multiplyScalar(-T.speed * 1.4); if (!e.see || e.d > 44) e.want.multiplyScalar(.2); C.look(e, e.vel, 1); if (e.t > 3.2) { e.lat = -e.lat; go(e, 'hunt'); } }
  }
};

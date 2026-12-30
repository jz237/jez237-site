// The way home on a moth's back (spec.home 'wing'). WORKING STAND-IN without a moth: package B4 owns this file.
// What the others rely on: G.wing.on, G.wing.done (the director ends the flight when it is true), bot(), and D.calm while it lasts. There is no clock.
//   wait: the ship is asked to come and sit (within 14 m of `seat`, or after 20 s). ride: it is carried along the director's way home (D.fallAt) for at most 45 s, to 230 m before the end or half way, whichever is later. own: the pilot flies the rest. sit: 10 s at the exit, or a press of fire. After 100 s in all it ends by itself.
import * as THREE from '../../vendor/three.module.min.js';
import { smooth } from '../core/noise.js';
const V = new THREE.Vector3(), W = new THREE.Vector3();
export function createWing(G) {
  const S = { on: false, done: false, mode: '', seat: new THREE.Vector3(), t: 0, all: 0 }, plan = { goal: new THREE.Vector3(), only: true, peace: true }; let level = null, from = 0, to = 0, s0 = 0;
  const wants = l => l?.spec.home === 'wing', exit = () => V.set(...level.exit.pos);
  G.events.on('fall-start', () => { if (!wants(level) || G.level !== level) return; const D = G.director; S.on = true; S.done = false; S.mode = 'wait'; S.t = S.all = 0; S.seat.copy(D.fallAt(Math.min(10, D.fallLen))); from = 0; to = D.fallLen > 460 ? D.fallLen - 230 : D.fallLen * .5; });
  S.load = l => { level = l; S.on = S.done = false; S.mode = ''; };
  S.update = dt => {
    if (!S.on || dt <= 0) return; const D = G.director, P = G.player; if (D.phase !== 'fall') { S.on = false; return; } P.invuln = Math.max(P.invuln, .4); S.t += dt; S.all += dt; if (S.all > 100) S.done = true;
    if (S.mode === 'wait') { if (P.pos.distanceTo(S.seat) < 14 || S.t > 20) { S.mode = 'ride'; S.t = 0; s0 = from = D.fallAlong(P.pos); W.copy(P.pos); } }
    else if (S.mode === 'ride') { const T = Math.min(45, Math.max(4, (to - s0) / 14)), k = smooth(0, 1, S.t / T); from = s0 + (Math.max(to, s0) - s0) * k; D.fallAt(from, V); const v = P.vel; v.subVectors(V.lerp(W, Math.max(0, 1 - S.t)), P.pos).multiplyScalar(3); v.clampLength(0, 60); if (S.t >= T) { S.mode = 'own'; S.t = 0; } }
    else if (S.mode === 'own') { if (P.pos.distanceTo(exit()) < 11) { S.mode = 'sit'; S.t = 0; } }
    else if (S.mode === 'sit') { P.vel.multiplyScalar(Math.exp(-3 * dt)); if (S.t > 10 || S.t > 1 && !G.demo && G.input.pressed('fire')) S.done = true; }
  };
  S.text = () => S.mode === 'wait' ? 'Come and sit on her back' : S.mode === 'ride' ? 'She knows the way' : S.mode === 'own' ? 'The rest you fly yourself' : 'Look at it. There is time';
  S.goal = out => S.mode === 'wait' ? out.copy(S.seat) : out.set(...level.exit.pos);
  S.bot = () => { if (!S.on) return null; S.goal(plan.goal); return plan; };
  S.reset = () => { S.on = S.done = false; S.mode = ''; level = null; };
  return S;
}

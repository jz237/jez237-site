// The Choir of 1.6, first half: the Heliotrope (a mirror that burns) and the Fermata (a held note between you and the sun).
// WORKING STAND-INS with the numbers of the design, plain to look at. Package B5 replaces them and owns this file.
// Every mind outside asks two things of the day (game/twists/daylight.js): C.hidden(e) is asked for it by enemies.js, so e.see is already false when the ship is in the shade. C.truce(e) is true while it may only look: ask C.mayStrike(e, true) before a blow, and C.truce(e) each frame while harm goes on.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp } from '../core/noise.js';
const v3 = () => new THREE.Vector3(), V = v3(), W = v3(), N = v3(), UP = new THREE.Vector3(0, 1, 0), HOT = new THREE.Color(1, .86, .58), go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
const none = (e, C, dt) => { e.want.set(0, 0, 0); e.vel.multiplyScalar(Math.exp(-3 * dt)); return true; }, soft = (e, C, { point, dir }) => { const near = !point || point.distanceTo(e.pos) < e.r + 1.2; void dir; return near && e.a.open > .3 ? { mul: 1.6 } : near ? { mul: 1 } : { mul: .2, armour: true }; };
export const TYPES = {
  // open: metres within which it is awake, sees and is drawn (enemies.js). stands: it never leaves its place
  heliotrope: { size: 1, r: 1.3, hp: 160, speed: 0, acc: 60, turn: 1.6, mass: 60, wake: 260, open: 260, stands: true, score: 500, cost: 3, token: 1, cool: 2, color: [1, .72, .34], cap: 6, pitch: .8, lamp: 5, heat: .6, spawn(e) { e.spot = v3(); e.fired = 0; }, struck: soft, patrol: none },
  fermata: { size: 1, r: 1.4, hp: 90, speed: 18, acc: 30, turn: 1.2, mass: 8, wake: 260, open: 260, score: 450, cost: 3, token: 1, cool: 3, color: [1, .30, .16], cap: 6, pitch: .5, lamp: 5, heat: .4, spawn(e) { e.missed = 0; e.bead = { on: false, pos: v3(), v: v3(), t: 0, soft: true }; }, struck: soft, patrol: none }
};
export const MINDS = {
  // Sees you for 1.2 s, burns 2.2 s at 4 hull a second, shuts for 3 s. The patch follows more slowly than a ship flies
  heliotrope(e, C, dt) {
    const G = C.G, P = C.P; none(e, C, dt); C.look(e, e.dir, 1);
    if (e.state === 'hunt') { if (e.see && C.mayStrike(e, true)) { go(e, 'wind'); C.snd('enemy-charge', e, .6, 1.4); } }
    else if (e.state === 'wind') { e.charge = clamp(e.t / 1.2); e.open = e.charge; if (!e.see || C.truce?.(e)) { C.rest(e); return; } W.copy(P.pos).addScaledVector(P.right, 9); if (e.t < .1) e.spot.copy(W); if (e.t > 1.2) go(e, 'act'); }
    else if (e.state === 'act') {
      e.open = 1; e.charge = 1; const d = e.spot.distanceTo(P.pos), v = Math.min(14, .10 * e.d); if (e.see) e.spot.addScaledVector(V.subVectors(P.pos, e.spot).normalize(), Math.min(d, v * dt)); V.subVectors(e.spot, e.pos).normalize(); const far = G.world.raycast(e.pos, V, 320, 0), end = far < 0 ? 320 : far; N.copy(e.pos).addScaledVector(V, end);
      C.art.thread(e.pos, N, .5, HOT, 1.6, 2, { seed: e.seed }); G.gfx.addLight(N, HOT, 120, 18); const t = clamp(W.subVectors(P.pos, e.pos).dot(V), 0, end), off = W.copy(e.pos).addScaledVector(V, t).distanceTo(P.pos); if (off < 6 && t < end - .5 && P.alive && !C.truce?.(e)) P.hurt(4 * [.7, 1, 1.2][C.diff] * dt, e.pos, 'heliotrope', true); e.fired += dt; if (e.t > 2.2 || !e.see && e.t > .5) { C.rest(e); e.cool = 3; }
    } else if (e.t > 1) go(e, 'hunt');
  },
  // Wants to stand 70 m up the line to the sun. Then its shadow lies on you for 2 s, and the bead falls
  fermata(e, C, dt) {
    const G = C.G, P = C.P, s = G.open?.sun || UP; e.want.set(0, 0, 0); C.look(e, V.subVectors(P.pos, e.pos), .8); const hold = [2.4, 2, 1.6][C.diff];
    if (e.state === 'hunt') { W.copy(P.pos).addScaledVector(s, 70); if (W.y > 98) W.y = 98; if (e.see || e.lost < 6) C.go(e, W, e.T.speed, true); N.subVectors(P.pos, e.pos); const on = N.length() > 20 && N.normalize().dot(s) < -.985; if (on && e.see && C.mayStrike(e, true)) go(e, 'wind'); }
    else if (e.state === 'wind') { e.charge = clamp(e.t / hold); W.copy(P.pos).addScaledVector(s, 70); if (W.y > 98) W.y = 98; C.go(e, W, e.T.speed, true); G.open?.dash && (G.open.dash.dim = Math.max(G.open.dash.dim || 0, e.charge)); if (!e.see || C.truce?.(e)) { C.rest(e); return; } if (e.t > hold + (P.speed < 6 ? 1 : 0)) { const b = e.bead; b.on = true; b.t = 0; b.pos.copy(e.pos); W.copy(P.pos); if (!C.fermataSeen) { C.fermataSeen = true; W.addScaledVector(P.fwd, 12); b.safe = true; } else b.safe = false; b.v.subVectors(W, e.pos).normalize().multiplyScalar(55); C.snd('enemy-shot', e, 1, .5); go(e, 'act'); } }
    else if (e.state === 'act') { e.open = 1; const long = e.missed > 2 ? 5 : 3.4; if (e.t > long) C.rest(e); }
    else if (e.t > 1.5) go(e, 'hunt');
  }
};
export const systems = [{
  load(C) { C.fermataSeen = false; }, clear() { },
  update(C, dt) { for (const e of C.list) { const b = e.bead; if (!b?.on) continue; b.t += dt; b.pos.addScaledVector(b.v, dt); C.art.glint(b.pos, 2.4, e.col, 1.6, 0, 0, 1); C.G.gfx.addLight(b.pos, e.col, 60, 16); const P = C.G.player, d = b.pos.distanceTo(P.pos); if (d < 5 || C.G.world.sd(b.pos.x, b.pos.y, b.pos.z) < 0 || b.t > 4) { b.on = false; if (d < 5 && !b.safe) P.hurt(16, b.pos, 'fermata'); else e.missed++; C.G.fx.explode?.(b.pos, { size: 3, color: e.col, heat: .5, light: .6, debris: 0 }); } } }
}];
void damp;

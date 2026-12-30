// The Choir of 1.6, second half: the Cutpurse, a shadow with nobody above it. It does no harm: it holds your shadow, and you hang on that as on a cord.
// WORKING STAND-IN with the numbers of the design, plain to look at. Package B5 replaces it and owns this file.
// e.pos is the hand on the ground. Where the shadow of the ship lies: C.G.shadows.of(pos, out) -> metres along the ray, or -1 (open-shadows.js).
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/noise.js';
const v3 = () => new THREE.Vector3(), V = v3(), W = v3(), H = v3(), INK = new THREE.Color(.55, .10, .20), go = (e, s) => { e.state = s; e.t = 0; e.n = 0; }, CORD = 30;
const lie = (e, C, dt) => { const w = C.G.world, h = w.raycast(H.copy(e.pos).setY(e.pos.y + 6), V.set(0, -1, 0), 60, 0); if (h >= 0) e.want.y += clamp((H.y - h + 1.1 - e.pos.y) * 5, -30, 30); void dt; };
export const TYPES = { cutpurse: { size: 1, r: 1.1, hp: 45, speed: 16, acc: 60, turn: 3, mass: 1, wake: 260, open: 260, score: 400, cost: 2.5, token: .5, cool: 2, color: [.8, .16, .24], cap: 6, pitch: 1.2, lamp: 0, heat: 0, small: true, spawn(e) { e.at = v3(); e.hold = 0; }, patrol(e, C, dt) { e.want.set(0, 0, 0); lie(e, C, dt); return true; } } };
export const MINDS = {
  cutpurse(e, C, dt) {
    const G = C.G, P = C.P, S = G.shadows, far = S?.of?.(P.pos, W) ?? -1, sp = [14, 16, 18][C.diff]; e.want.set(0, 0, 0);
    if (e.state === 'hunt') { if (far >= 0 && e.see) { e.want.subVectors(W, e.pos); const d = e.want.length(); e.want.multiplyScalar(Math.min(sp, d * 2) / Math.max(d, .01)); C.look(e, e.want, 1); if (d < 2.2 && far < CORD + 24 && C.mayStrike(e, true)) { go(e, 'act'); e.at.copy(W); e.cord = Math.max(12, far); C.snd('string-close', e, 1); } } }
    else if (e.state === 'act') {
      e.open = 1; const d = P.pos.distanceTo(e.pos), over = d - Math.max(CORD, e.cord); if (over > 0) P.vel.addScaledVector(V.subVectors(e.pos, P.pos).normalize(), Math.min(60, over * 7) * dt * 3); C.art.thread(e.pos, P.pos, .10, INK, 1.4, 1, { seed: 1 });
      if (far < 0 || G.slip?.active || W.distanceTo(e.at) > 27 || d > Math.max(CORD, e.cord) + 14 || e.t > 6 || C.truce?.(e)) { C.snd('string-cut', e, .8); C.rest(e); e.cool = 6; }
    } else if (e.t > 2) go(e, 'hunt');
    lie(e, C, dt);
  }
};
export const systems = [{ load() { }, clear() { }, update(C) { const S = C.G.shadows; if (S) for (const e of C.list) if (e.type === 'cutpurse') S.lay('hand', e.pos, 4.5, Math.atan2(e.fwd.x, e.fwd.z), .95, e.a.open); } }];

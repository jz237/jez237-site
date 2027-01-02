// One thin ring of pale gold on the soft place of the six machines that have a wrong side: of the one looked at and two more near by, never of them all. No light of its own, and what stands before it hides it.
import * as THREE from '../../vendor/three.module.min.js';
import { damp, smooth } from '../core/noise.js'; import { remember, rememberMine, mineSign } from './signs-choir.js';
const GOLD = new THREE.Color(1, .76, .38), V = new THREE.Vector3(), NEAR = 45, MOST = 3, best = [null, null, null], score = [0, 0, 0];
const back = (e, m) => e.soft.copy(e.pos).addScaledVector(e.fwd, -m * e.scale);
// Writes where it is into e.soft; gives the radius of the ring, or 0 when there is nothing to show just now
const SOFT = {
  lithic: e => (back(e, 2.2), 1.62), mirror: e => (back(e, 1.5), 1.05), gong: e => (back(e, 1.6), 2.6),
  harker: e => { if (e.state !== 'stuck') return 0; back(e, 2.1 - (e.sunk || 0)); return 1.05; },
  heliotrope: e => (e.soft.copy(e.pos), 1.5),
  reliquary: e => { if (e.a.open < .35) return 0; back(e, -1.9); return .95; }
};
export const systems = [{
  update(C, dt) {
    const G = C.G, P = G.player; best[0] = best[1] = best[2] = null;
    for (const e of C.list) { const d = V.subVectors(e.pos, P.pos).length() || 1; remember(e, -V.dot(e.fwd) / d, d); } for (const t of G.targets) if (t.kind === 'mine') { t.says ||= mineSign; rememberMine(t, t.pos.distanceTo(P.pos)); } // on which side of its edge each sign stands (signs-choir.js)
    for (const e of C.list) {
      const f = SOFT[e.type]; if (!f) continue; e.soft ||= new THREE.Vector3(); const R = e.friend || e.ghost || e.covered || e.a.form < 1 ? 0 : f(e); e.softR = R; let s = 9; if (R) { const d = V.subVectors(e.pos, P.pos).length(); if (d < NEAR) s = 1 - V.dot(P.fwd) / Math.max(d, .1) + d * .004; }
      e.ringK = damp(e.ringK || 0, e.ringOn ? 1 : 0, 6, dt); e.ringOn = false; for (let i = 0; i < MOST && s < 9; i++) if (!best[i] || s < score[i]) { for (let k = MOST - 1; k > i; k--) { best[k] = best[k - 1]; score[k] = score[k - 1]; } best[i] = e; score[i] = s; break; }
    }
    for (const e of best) if (e) e.ringOn = true;
    for (const e of C.list) if (e.softR && e.ringK > .02 && e.drawn) { const d = e.soft.distanceTo(P.pos); G.weapons.draw.glow.put(7, e.soft, e.soft, e.softR * e.scale * 1.22, GOLD, (e.softR > 2 ? 19 : 26) * (1 + .1 * Math.sin(C.time * 2.1 + e.seed * 9)) * e.ringK * smooth(3, 7, d) * smooth(NEAR + 4, NEAR - 6, d), .8); }
  }
}];

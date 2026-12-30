// Whoever arrives and only looks is left in peace. From the moment a hollow opens (or a relight puts the ship back to where it came in) nothing notices the ship, no patrol and no captain sets out, and nothing hurts it.
// It ends for good when the pilot has flown 12 m from there, or has used a weapon or one of the great powers. A turn of the head does not end it, nor does wind, a knock or a slow drift. Then GRACE seconds in which machines may already see the ship but not strike, and after that all is as ever.
// It is no way to get anything done: whatever would do harm ends it, the clock of the flight stands meanwhile, and once over it does not come back before the next arrival.
// waiting: the pilot has done nothing yet. on: that, or the grace after it. stir(): the pilot has done something. begin(): an arrival, counted from where the ship is in the next frame.
import * as THREE from '../../vendor/three.module.min.js';
const FAR = 12, GRACE = 2.5;
export function createArrive(G) {
  const at = new THREE.Vector3(); let state = 'over', fresh = false, thrust = false, t = 0;
  const A = {
    get waiting() { return state === 'waiting'; }, get on() { return state !== 'over'; }, at,
    begin() { state = 'waiting'; fresh = true; thrust = false; },
    stir() { if (state === 'waiting') { state = 'grace'; t = GRACE; } },
    load(level) { if (level.spec.slices) A.reset(); else A.begin(); },
    update(dt) {
      if (state === 'over' || dt <= 0) return; const P = G.player, w = G.want; if (fresh) { fresh = false; at.copy(P.pos); }
      if (state === 'waiting') { if (w && P.control && w.x * w.x + w.y * w.y + w.z * w.z > 1e-4 || G.slip?.active) thrust = true; if (thrust && P.pos.distanceToSquared(at) > FAR * FAR) A.stir(); }
      else if ((t -= dt) <= 0 || G.director.phase !== 'chimes' || G.director.chimes.some(c => c.state !== 'asleep' || c.site?.busy)) state = 'over'; // a trouble that has begun is a fight like any other
    },
    reset() { state = 'over'; fresh = thrust = false; }
  };
  for (const k of ['comet', 'daybreak']) G.events.on(k, () => A.stir()); return A;
}

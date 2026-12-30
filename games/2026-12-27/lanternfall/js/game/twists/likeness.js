// The twist of the Hollow on the Table: a small hollow stands in the great one, and what is done to the one is done to the other. This is the switchboard the others ask; the parts are likeness-look, likeness-play and likeness-lid. G.likeness is there only while such a hollow is.
import * as THREE from '../../../vendor/three.module.min.js';
import { createLook } from './likeness-look.js'; import { createPlay } from './likeness-play.js'; import { createLid } from './likeness-lid.js';
export function createLikeness(G) {
  const S = 1 / 7, C = new THREE.Vector3(0, -46, 0);
  // on: it runs | pos, scale: where the small hollow stands, small = pos + scale * great | spark: the small ship, or null | strike: a blow on a small room, true if it was one | hold: who has the small ship on strings, null to let go | room(id): the small room
  const L = { on: false, pos: C, scale: S, spark: null, holder: null, toSmall: (p, out = new THREE.Vector3()) => out.copy(p).multiplyScalar(S).add(C), toGreat: (p, out = new THREE.Vector3()) => out.copy(p).sub(C).divideScalar(S), strike: () => false, hold(by = null) { L.holder = by; }, room: id => L.rooms?.find(r => r.id === id) || null };
  const parts = [createLook, createPlay, createLid].map(f => f(G, L));
  return { parts, load(level) { G.likeness = L; L.on = true; return Promise.all(parts.map(p => p.load(level))); /* the small hollow is cut in slices: whoever waits for this sees it whole from the first frame */ }, update(dt) { for (const p of parts) p.update(dt); }, reset() { L.on = false; G.likeness = undefined; L.spark = L.holder = null; for (const p of parts) p.reset(); } };
}

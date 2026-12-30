// Every hollow has its own kind of chime, gate and well. A spec may name them (chimeBody, gateBody, wellBody); otherwise its id does, and a hollow nobody has built for gets the old brass.
// Only what the open hollow needs is built, once; it is kept for the next time.
import * as THREE from '../../../vendor/three.module.min.js';
import { Batch } from '../props-batch.js'; import { coarsely } from '../props-geo.js'; import { chimeMaterial, filmMaterial } from './matter.js';
import geode from './geode.js'; import nave from './nave.js'; import kiln from './kiln.js'; import rime from './rime.js'; import heart from './heart.js'; import orrery from './orrery.js'; import garden from './garden.js'; import shatter from './shatter.js'; import stair from './stair.js'; import firstbell from './firstbell.js'; import almanac from './almanac.js'; import nightline from './nightline.js'; import covered from './covered.js'; import table from './table.js'; import string from './string.js';
export const FAMILIES = { geode, nave, kiln, rime, heart, orrery, garden, shatter, stair, firstbell }; for (const [id, f] of Object.entries({ almanac, nightline, covered, table, string })) if (f) FAMILIES[id] = f; // null: not built yet
export const bodyOf = (spec, key) => { const id = spec?.[key]; return id === 'none' ? 'brass' /* not built for this hollow: whoever sets things up leaves it out (props-set.js) */ : id === 'brass' || FAMILIES[id] ? id : FAMILIES[spec?.id] ? spec.id : 'brass'; };
const disc = () => { const g = new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2); g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); return g; };
const kits = new Map();
export function kitOf(gfx, id) {
  const low = gfx.quality === 'low', key = id + (low ? '~' : ''); if (kits.has(key)) return kits.get(key); const F = FAMILIES[id], /* on low even the near ones are cut from fewer facets */ sc = gfx.gScene, memo = {}, once = (k, f) => memo[k] ||= f();
  const trim = () => once('trim', () => chimeMaterial(gfx, { name: id, matters: F.matters, move: F.gate?.move })), whole = f => f().build(), geo = low ? f => coarsely(.62, () => whole(f)) : whole, far = f => coarsely(low ? .38 : .5, () => whole(f));
  const K = {
    F, id,
    chime: () => once('chime', () => ({ body: new Batch(sc, geo(F.body), chimeMaterial(gfx, { name: id, matters: F.matters, move: F.bodyMove, body: true, gauge: F.gauge }), 3, 260, far(F.body)), ring: new Batch(sc, geo(F.ring), trim(), 9, 260, far(F.ring)), heart: new Batch(sc, geo(F.heart), trim(), 3, 260), mote: new Batch(sc, geo(F.mote), trim(), 27, 200) })),
    gate: () => once('gate', () => { const film = new Batch(gfx.fScene, F.gate.film ? geo(F.gate.film) : disc(), filmMaterial(gfx, { name: id, look: F.gate.look, move: F.gate.filmMove }), 2, 260); film.mesh.renderOrder = -5; return { wall: new Batch(sc, geo(F.gate.shape), trim(), 2, 260, far(F.gate.shape)), film }; }),
    basin: () => once('basin', () => new Batch(sc, geo(F.basin), trim(), 5, 200, far(F.basin)))
  }; kits.set(key, K); return K;
}

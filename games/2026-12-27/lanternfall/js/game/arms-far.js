// The far arms of 1.4: Drawstring, Parasol and Couplet. STUBS: they are known to the ship by name and number but do nothing yet.
// `stub: true` keeps one locked everywhere (gifts, Fathoms, saves) and out of pips and rack. Take the flag away when the weapon is built.
import * as THREE from '../../vendor/three.module.min.js';
const col = (r, g, b) => new THREE.Color(r, g, b);
// Same shapes as in arms-primary.js and arms-alt.js. They stand ninth and tenth in their lists, so they are the third on their number keys
export const lamps = [
  { id: 'drawstring', name: 'Drawstring', short: 'DRW', color: col(1, .42, .46), cost: 5, stub: true }, { id: 'parasol', name: 'Parasol', short: 'PSL', color: col(1, .80, .62), cost: 6, stub: true }];
export const heavies = [{ id: 'couplet', name: 'Couplet', short: 'CPL', color: col(.40, .95, .95), start: 4, max: 8, wait: .3, stub: true }];
export const relics = {}; // shapes as they lie in their caches: id -> () => geometry, see pickups.js
export function create(kit) {
  // The core counts a shot, and G.noise hears one, for every tick a lamp is held. A lamp that throws nothing while it is held calls still(ticked) in fire(); count(n) when something really flies
  const G = kit.G, still = ticked => { const s = G.director.stats; if (s && ticked) s.shots--; }, count = n => { const s = G.director.stats; if (s) s.shots += n; };
  return {
    // lamp: fire(dt, ticked, first) each frame the trigger is held, release(dt), cancel(), step(dt), clear(); reticle(pen) draws on the reticle (hud.js)
    drawstring: { fire(dt, ticked) { still(ticked); }, release() { }, cancel() { }, step() { }, clear() { } }, parasol: { fire(dt, ticked) { still(ticked); }, release() { }, cancel() { }, step() { }, clear() { } },
    // heavy: fire() with the charge already taken; false gives it back
    couplet: { ready: () => true, fire: () => false, step() { }, clear() { } }
  };
}

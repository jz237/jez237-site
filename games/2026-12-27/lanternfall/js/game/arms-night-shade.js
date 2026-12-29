// SILHOUETTE (heavy, key 8): nail its shadow to the wall, and strike the shadow.
// Groundwork only: what it is called, when the autopilot takes it and its relic stand. Until the shadow is made it throws a plain bolt.
import * as THREE from '../../vendor/three.module.min.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
const V = new THREE.Vector3(), H = Math.PI / 2;

// A wall within 40 m behind it, seen from the ship
const walled = (t, P) => { const w = P.G.world; V.subVectors(t.pos, P.pos).normalize(); const h = w.raycast(t.pos, V, 40, 0); return h > 0; };
export const heavies = [{ id: 'silhouette', name: 'Silhouette', short: 'SHD', color: new THREE.Color(.80, .82, 1), start: 3, max: 6, wait: .5, bot: (t, d, near, P) => d < 60 && !/^(chime|crystal|mine)$/.test(t.kind || '') && (t.boss || t.hp > 30) && walled(t, P) ? 1 : 0 }];
export const relics = {
  // a black nail through a pale disc
  silhouette: () => build([[new THREE.CylinderGeometry(.62, .62, .05, 30), MIX.glow, [0, 0, 0], [H, 0, 0]], [new THREE.TorusGeometry(.64, .05, 6, 34), MIX.dark], [new THREE.CylinderGeometry(.055, .075, 1.5, 8), MIX.dark, [0, 0, .20], [H, 0, 0]], [flat(new THREE.ConeGeometry(.075, .34, 8)), MIX.steel, [0, 0, -.72], [-H, 0, 0]], [new THREE.CylinderGeometry(.20, .20, .09, 10), MIX.steel, [0, 0, .98], [H, 0, 0]], [new THREE.TorusGeometry(.20, .022, 5, 20), MIX.brass, [0, 0, 1.02]]])
};
export function create(kit) {
  const { G } = kit; kit.hint('silhouette', 'Silhouette', 'Shoot a machine with a wall behind it. Then hit the shadow.');
  return { silhouette: { fire() { const s = G.director.stats; if (s) s.shots++; kit.bolt('silhouette', 12, 140, .6); return true; }, step() { }, clear() { } } };
}

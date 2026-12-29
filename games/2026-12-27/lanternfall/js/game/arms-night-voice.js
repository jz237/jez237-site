// ELSEWHERE (lamp, key 4): hold it, and the choir hunts a voice where you look.
// Groundwork only: what it is called, when the autopilot takes it and its relic stand. Until the voice is made it throws a plain bolt.
// What fools them is in enemies.js: G.enemies.lure = e => a stand-in (standIn() in friend.js) or null, asked for each machine and each frame. While it gives one the machine is `lured`:
// its shots strike its own kind, three times as hard, and lean to the nearest.
import * as THREE from '../../vendor/three.module.min.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
const TAU = Math.PI * 2, H = Math.PI / 2;

export const lamps = [{ id: 'elsewhere', name: 'Elsewhere', short: 'ELS', color: new THREE.Color(.62, 1, .72), cost: 9, bot: (t, d, near, P) => P.light > 40 && !t.boss && near >= 3 ? 4 : 0 }];
export const relics = {
  // a lantern made of lines, and the rings its voice sends out
  elsewhere: () => build([[flat(new THREE.OctahedronGeometry(.20, 1)), MIX.glow], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * TAU / 6; return [new THREE.CylinderGeometry(.020, .020, .86, 5), MIX.brass, [Math.cos(a) * .34, 0, Math.sin(a) * .34]]; }), ...[-.43, .43].map(y => [new THREE.TorusGeometry(.34, .035, 6, 6), MIX.brass, [0, y, 0], [H, 0, 0]]), [flat(new THREE.ConeGeometry(.38, .30, 6)), MIX.steel, [0, .60, 0]], [new THREE.TorusGeometry(.10, .022, 5, 14), MIX.brass, [0, .84, 0]], ...[.62, .82, 1.02].map((r, i) => [new THREE.TorusGeometry(r, .014, 5, 40, 2.1), i === 1 ? MIX.glint : MIX.glow, [0, 0, 0], [0, 0, i * 2.2]])])
};
export function create(kit) {
  let n = 0; kit.hint('elsewhere', 'Elsewhere', 'Hold it, and they hunt a voice where you look.');
  return { elsewhere: {
    fire(dt, ticked) { if (ticked && n++ % 3 === 0) kit.bolt('elsewhere', 12); }, release() { n = 0; }, cancel() { n = 0; }, step() { }, clear() { n = 0; }
  } };
}

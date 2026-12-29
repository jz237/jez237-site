// HANDFUL (heavy, key 7): tear a piece out of the place you are in, and throw it. Every place throws differently (handful-table.js).
// Groundwork only: what it is called, how it comes back (regrow, weapons.js), when the autopilot takes it and its relic stand. Until the hands are made it throws a plain bolt.
import * as THREE from '../../vendor/three.module.min.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
import { HANDFUL } from './handful-table.js';
const TAU = Math.PI * 2;

export const heavies = [{ id: 'handful', name: 'Handful', short: 'HND', color: new THREE.Color(1, .72, .42), start: 3, max: 3, wait: .45, regrow: 10, bot: (t, d, near) => d > 12 && d < 45 && (near > 1 || t.boss) ? 1 : 0 }];
export const relics = {
  // a stone, and five brass fingers round it
  handful: () => build([[flat(new THREE.DodecahedronGeometry(.46, 0)), MIX.dark, [0, .12, 0], [.4, .3, 0], [1.1, .9, 1]], [flat(new THREE.TetrahedronGeometry(.16, 0)), MIX.glow, [.30, .42, .20], [.5, .2, 0]], ...[0, 1, 2, 3, 4].flatMap(i => { const a = (i - 2) * .62 + (i ? 0 : -.5), s = Math.sin(a), c = Math.cos(a), m = (y, r, w, h, t) => [new THREE.CylinderGeometry(w * .8, w, h, 7), MIX.brass, [s * r, y, c * r], [t * c, 0, -t * s]]; return [m(-.40, .40, .075, .42, .75), m(-.05, .60, .062, .44, .10), m(.30, .52, .050, .34, -.62)]; }), [new THREE.CylinderGeometry(.30, .20, .30, 9), MIX.steel, [0, -.66, 0]], [new THREE.TorusGeometry(.24, .04, 6, 22), MIX.glow, [0, -.84, 0], [TAU / 4, 0, 0]]])
};
export function create(kit) {
  const { G } = kit; let piece = HANDFUL.geode; kit.hint('handful', 'Handful', 'Press to tear a piece from the rock. Press again to throw it.');
  return { handful: {
    fire() { const s = G.director.stats; if (s) s.shots++; kit.bolt('handful', 40, 95, .8); return true; }, step() { }, clear() { piece = HANDFUL[G.level?.id] || HANDFUL.geode; },
    get tell() { return { piece: piece.name }; }
  } };
}

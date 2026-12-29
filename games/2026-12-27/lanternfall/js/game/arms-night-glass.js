// BURNING GLASS (lamp, key 3): hang a lens in the air. It burns on the side away from the light, and goes on when you have gone.
// Groundwork only: what it is called, when the autopilot takes it and its relic stand. Until the lens is made it throws a plain bolt, without a sound in G.noise.
import * as THREE from '../../vendor/three.module.min.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
const TAU = Math.PI * 2, H = Math.PI / 2;

export const lamps = [{ id: 'burningglass', name: 'Burning glass', short: 'LNS', color: new THREE.Color(1, .86, .52), cost: 6, bot: (t, d, near, P) => P.light > 50 && d < 40 && t.kind !== 'mote' ? (t.armor || t.boss ? 3 : 2) : 0 }];
export const relics = {
  // a round lens in a brass hoop, with the white point it makes a little way behind it
  burningglass: () => build([[new THREE.SphereGeometry(.62, 22, 12), MIX.glass, [0, 0, 0], [0, 0, 0], [1, 1, .22]], [new THREE.TorusGeometry(.66, .06, 7, 36), MIX.brass], [new THREE.TorusGeometry(.76, .018, 5, 40), MIX.glint], [flat(new THREE.IcosahedronGeometry(.11, 1)), MIX.glow, [0, 0, -.85]], ...[0, 1, 2].map(i => { const a = i * TAU / 3 + .5; return [new THREE.CylinderGeometry(.014, .014, 1.02, 5), MIX.glow, [Math.cos(a) * .30, Math.sin(a) * .30, -.42], [H - Math.sin(a) * .62, 0, Math.cos(a) * .62 * 0]]; }), [new THREE.CylinderGeometry(.05, .07, .5, 7), MIX.steel, [0, -.92, 0]]])
};
export function create(kit) {
  const { G } = kit; let n = 0; kit.hint('burningglass', 'Burning glass', 'Hold to send a lens out, let go to hang it. Then shoot through it.');
  return { burningglass: {
    fire(dt, ticked) { if (!ticked) return; const s = G.director.stats; if (s) s.shots--; /* silent: what the core counted is taken back */ if (n++ % 3 === 0) kit.bolt('burningglass', 12); }, release() { n = 0; }, cancel() { n = 0; }, step() { }, clear() { n = 0; }
  } };
}

// The road of the way home on the moth's back: one curve over the whole instrument, laid once and then only read. Used by wing.js.
// It is hers (the middle of her breast), the ship sits seven metres above it. road(start, forward) lays it from where she stands; at(s, out) a place on it, dir(s, out) which way it goes there, bend(s) how sharply it turns (1/m, right is above 0), len its length
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/noise.js';
// under the ends of the strings, over the firs, along the canyon, round over the cup, over the crack and the tail with the page on the right, up over the bridge, and down on the strings
export const STOPS = [[52, 31, -58], [27, 27, -22], [-4, 29, 5], [-44, 40, -2], [-88, 46, -10], [-136, 48, 10], [-190, 52, 46], [-216, 34, 92], [-207, 18, 142], [-172, 16, 184], [-130, 27, 192], [-88, 39, 178], [-52, 50, 169], [-16, 66, 160], [24, 74, 145], [56, 82, 122], [64, 94, 92], [48, 104, 62], [22, 106, 38], [5, 102, 12], [0, 94, -18], [0, 86, -52]];
// What there is to see, and from where on the road to where: [from, to, x, y, z]. Whoever does not look about has the look led there a little
export const SEE = [[70, 128, 0, 78, 40], [150, 236, -60, 14, -40], [262, 330, -224, -20, 40], [336, 430, -170, -46, 206], [470, 560, -40, 4, 200], [566, 650, 0, 46, 70], [668, 742, 94, 30, 168], [760, 822, 0, 60, 60], [846, 960, 0, 40, -240]];
// What her light finds as she passes: [x, y, z, reach, strength, cold 0 or 1]
export const LIT = [[2, 30, 34, 78, 2000, 0], [-34, 34, 120, 84, 1700, 0], [30, 44, 118, 80, 1500, 0], [-62, 40, -34, 74, 1300, 0], [-222, -26, 40, 76, 1700, 1], [-212, -30, 112, 72, 1500, 1], [-186, -28, 178, 80, 1700, 1], [-190, 12, 24, 60, 700, 0], [-86, 16, 222, 44, 500, 1], [80, 36, 142, 66, 1100, 0], [0, 78, 22, 60, 700, 0], [0, 74, -70, 90, 900, 0], [0, 64, -170, 90, 900, 0], [0, 74, -262, 80, 1100, 0]];
const STEP = 4;
export function createRoad() {
  let P = new Float32Array(0), n = 0; const R = { len: 0, at: null, dir: null, bend: null, lay: null }, V = new THREE.Vector3(), W = new THREE.Vector3();
  R.lay = (start, ahead) => { const L = [start.clone()], a = start.clone().addScaledVector(ahead, 16); a.y += 7; if (Math.hypot(STOPS[0][0] - a.x, STOPS[0][2] - a.z) > 24) L.push(a); for (const s of STOPS) L.push(new THREE.Vector3(...s)); const c = new THREE.CatmullRomCurve3(L, false, 'centripetal'); c.arcLengthDivisions = 900; R.len = c.getLength(); n = Math.ceil(R.len / STEP) + 1; P = new Float32Array(n * 3); const q = c.getSpacedPoints(n - 1); q.forEach((p, i) => p.toArray(P, i * 3)); /* once more round every corner */ for (let k = 0; k < 14; k++) for (let i = 1; i < n - 1; i++) for (let j = 0; j < 3; j++) P[i * 3 + j] = P[i * 3 + j] * .5 + (P[i * 3 - 3 + j] + P[i * 3 + 3 + j]) * .25; return R; };
  R.at = (s, o) => { const f = clamp(s / R.len) * (n - 1), i = Math.min(n - 2, Math.floor(f)), t = f - i, a = i * 3; return o.set(P[a] + (P[a + 3] - P[a]) * t, P[a + 1] + (P[a + 4] - P[a + 1]) * t, P[a + 2] + (P[a + 5] - P[a + 2]) * t); };
  R.dir = (s, o) => { R.at(Math.min(R.len, s + 9), o); R.at(Math.max(0, s - 9), W); return o.sub(W).normalize(); };
  R.bend = s => { R.dir(s - 10, V); const a = Math.atan2(V.x, -V.z); R.dir(s + 10, V); let d = Math.atan2(V.x, -V.z) - a; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d / 20; };
  return R;
}

// How much of a bell stands in the sun: twenty places round its body, two of them asked in each frame, by the same rule that shades the picture. For the two troubles that want light on it: the mended side and the caught cloud.
import * as THREE from '../../../vendor/three.module.min.js';
const A = new THREE.Vector3(), N = 20, SPOTS = Array.from({ length: N }, (_, k) => { const y = -3.2 + 6.2 * ((k * .618) % 1); return [y, y < -2 ? 3.1 : y < 1 ? 2.1 : 2.4, ((k * .382) % 1 - .5) * 2.4]; }); // height, metres from its middle, how far round from the sun's side
const FROST = new THREE.Color(.55, .72, 1), SUN = new THREE.Color(1, .74, .36);
export function bellSun(G, c) {
  const seen = new Float32Array(N); let turn = 0, drip = 0;
  const at = (k, out, more = 0) => { const q = SPOTS[k], s = G.open.sun, a = Math.atan2(s.x, s.z) + q[2]; return out.set(c.pos.x + Math.sin(a) * (q[1] + more), c.pos.y + q[0], c.pos.z + Math.cos(a) * (q[1] + more)); };
  const S = {
    part: 0,
    update() { for (let j = 0; j < 2; j++) { const k = turn++ % N; seen[k] = G.open.sunAt(at(k, A)) > .5 ? 1 : 0; } let m = 0; for (let k = 0; k < N; k++) m += seen[k]; return S.part = m / N; },
    // where the light lies the frost comes off in sparks, blue at first and then gold. warm: how far it is, 0..1
    thaw(dt, warm) { if ((drip -= dt) > 0) return; drip = .16; for (let j = 0; j < 4; j++) { const k = (turn * 7 + j * 5) % N; if (!seen[k]) continue; G.fx.burst?.(at(k, A, .25), warm < .45 ? FROST : SUN, 5, 2.2, { life: 1.5, grav: .15 }); return; } }
  };
  return S;
}

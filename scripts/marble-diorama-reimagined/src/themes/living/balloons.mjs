// The Upside-Down Sweetshop: balloons. They have floated up to the ceiling, which here is the floor, so they stand on
// their crowns with their ribbons in the air. When a marble comes home a whole bunch comes sailing up, that is, down.
import { THREE, U, quality } from '../../view/kit.mjs'; import { CEILING } from '../sweetshop/room.mjs'; import { pick, inner } from '../sweetshop/palette.mjs';
import { float, vec2, vec3, sin, cos, hash, instanceIndex, positionLocal, positionGeometry, color, smoothstep, length, mix } from 'three/tsl'; import { rng } from '../../sim/math.mjs'; import { Many, TAU, ease } from './parts.mjs';
const COLOURS = [0xff2f6e, 0xffb21a, 0x12b8c9, 0x8a4dff, 0xff7a2f, 0xf4408f, 0x3f8cff];
export function balloons(course, kit, S) {
  const G = new THREE.Group(), R = rng('balloons' + course.id), { min: lo, max: hi } = course.bounds, floor = course.baseY === 0 ? CEILING : lo[1] - 4, resting = [], q = course.goal.box, gx = q.x + q.w / 2, gz = q.z + q.d / 2;
  // bunches on the bare plaster: outside the cake board, on the sides a marble's camera looks towards
  const [cx, , cz] = S.c, X = S.hx, Z = S.hz, bunches = [[X + 17, -Z + 2], [X + 25, -Z + 21], [X + 13, -Z - 15], [X - 18, -Z - 19], [-6, -Z - 22], [-X - 20, 6], [-X - 23, Z - 12], [X + 36, -4], [X + 33, -Z - 12], [-X + 2, -Z - 25]];
  bunches.forEach(([x, z], j) => { const n = 3 + (j * 7) % 4; for (let k = 0; k < n; k++) { const a = (k / n) * TAU + j, d = k ? 2.5 + R() * 1.2 : 0; resting.push({ x: cx + x + Math.cos(a) * d * 1.5, z: cz + z + Math.sin(a) * d * 1.5, s: 0.85 + R() * 0.4, ph: R() * 9, tilt: 0.1 + R() * 0.16, a }); } });
  const some = [16, 24, 32, 40][quality.level], party = Array.from({ length: some }, (_, k) => { const a = -Math.PI * 0.75 + (R() - 0.5) * 3.9, r = 9.5 + R() * 7.5; /* behind and beside the cake, never before it */ return { x: gx + Math.cos(a) * r, z: gz + Math.sin(a) * r, y: k % 3 < 2 ? q.y + 9 + R() * 13 : q.y + 32 + R() * 26 /* late to the party */, v: 8 + R() * 3.5, s: 0.55 + R() * 0.35, ph: R() * 9, a: R() * TAU }; });
  // the balloon, crown down: a pear with a little rolled knot
  const shape = (K, seg) => { const pear = [[0.001, 0]]; for (let k = 1; k <= K; k++) { const t = k / (K + 1), a = t * Math.PI, r = Math.sin(a) * (1 - 0.16 * t * t) * 2.15; pear.push([Math.max(0.12, r), (1 - Math.cos(a)) * 2.5 + t ** 6 * 0.5]); } pear.push([0.1, 5.5], [0.3, 5.75], [0.36, 5.9], [0.2, 5.86], [0.001, 5.7]); return new THREE.LatheGeometry(pear.map((p) => new THREE.Vector2(...p)), seg); };
  const g = quality.level > 1 ? shape(18, 24) : shape(11, 16), n = resting.length + some, id = hash(instanceIndex.add(5)), c = pick(id, COLOURS), high = smoothstep(3.4, 5.4, positionGeometry.y);
  const skin = kit.mat({ color: mix(c, c.mul(0.55), high.mul(0.7)), rough: 0.16, coat: 1, coatRough: 0.05, emissive: inner(c, 1.1).add(c.mul(0.08)), xray: false }), all = new Many(kit, g, skin, n, { shade: shape(7, 10) });
  const rg = new THREE.CylinderGeometry(0.055, 0.055, 9, 5, 18).translate(0, 4.5, 0), h = positionGeometry.y, w = U.time.mul(1.25).add(id.mul(20)), sway = h.mul(h).mul(0.012), ribbon = kit.mat({ color: mix(color(0xffffff), c, 0.35), rough: 0.5, emissive: c.mul(0.1), xray: false });
  ribbon.positionNode = positionLocal.add(vec3(sin(w.sub(h.mul(0.62))).mul(sway), 0, cos(w.mul(0.83).sub(h.mul(0.55))).mul(sway))); const strings = new Many(kit, rg, ribbon, n, { cast: quality.level > 1 }); G.add(all.object, strings.object);
  const V = new THREE.Vector3(), E = new THREE.Euler(), put = (i, x, y, z, rx, rz, s) => { all.put(i, x, y, z, 0, rz, rx, s); V.set(0, 5.6 * s, 0).applyEuler(E.set(rx, 0, rz, 'YZX')); strings.put(i, x + V.x, y + V.y, z + V.z, 0, rz * 0.4, rx * 0.4, s); };
  let wheel = 0; return { object: G, finish() { wheel = 0; }, update(dt, { time, info, stage }, t, grown) {
    const m = info[0]; for (let i = 0; i < resting.length; i++) { const b = resting[i], d = Math.hypot(m.pos[0] - b.x, m.pos[2] - b.z), stir = Math.max(0, 1 - d / 34) * Math.min(1, (m.speed || 0) / 6); b.up = (b.up || 0) + (stir - (b.up || 0)) * (1 - Math.exp(-1.5 * dt)); // the draught of a marble going by lifts them off the plaster
      const y = floor + (0.5 + 0.5 * Math.sin(time * 1.7 + b.ph)) * (0.12 + b.up * 2.6), k = b.tilt + b.up * 0.12 * Math.sin(time * 2.1 + b.ph); put(i, b.x, y, b.z, Math.sin(b.a) * k + Math.sin(time * 0.7 + b.ph) * 0.05, -Math.cos(b.a) * k, b.s * grown); }
    const on = t >= 0; for (const M of [all, strings]) M.only(on ? n : resting.length); for (let j = 0; on && j < some; j++) { const b = party[j], i = resting.length + j, y = Math.max(floor, b.y - b.v * Math.max(0, t)), a = time * 1.3 + b.ph, calm = y > floor ? 1 : 0.25; put(i, b.x + Math.sin(a) * 0.8 * calm, y, b.z + Math.cos(a * 0.8) * 0.8 * calm, Math.sin(a * 1.1) * 0.16 * calm + 0.05, Math.cos(a) * 0.16 * calm, on ? b.s * ease(t * 5) : 0); }
    // a wheel of sugar strands thrown from the rim of the cake
    if (on && t < 2.2) { const F = stage.fx, r = Math.max(q.w, q.d) / 2 + 2.6; while (wheel < t * 26) { const a = wheel * 0.41; for (const s of [0, Math.PI]) F?.confetti([gx + Math.cos(a + s) * r, q.y + 0.2, gz + Math.sin(a + s) * r], 7, 13, { spread: 0.1, size: 0.3, ground: q.y - 0.36 }); wheel++; } }
    all.done(); strings.done();
  } };
}

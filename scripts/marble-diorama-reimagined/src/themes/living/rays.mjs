// Starglass: rays of dark glass glide through the space under the course, starlight running along the edges of their wings.
// When a marble comes home they spiral up round the star, and falling stars come down behind it.
import { THREE, U, quality } from '../../view/kit.mjs'; import { KIND } from '../../view/fx/particles.mjs'; import { rng } from '../../sim/math.mjs';
import { attribute, abs, color, dot, float, floor, fract, hash, instanceIndex, length, max, mix, normalView, positionGeometry, positionLocal, positionViewDirection, sin, smoothstep, vec2, vec3 } from 'three/tsl'; import { Many, TAU, finishOf, flight } from './parts.mjs';
const SPAN = 2.7;
/** Nose along +x, wings along z. aEdge: 0 in the middle of the back, 1 along the rim; aEdge.y: 1 on the tail. */
function rayGeometry() {
  const A = 14, B = 36, pos = [], edge = [], idx = [], front = (k) => 1.25 - k * 0.75 - k ** 2.4 * 1.15 + 0.35 * Math.exp(-(((k - 0.16) / 0.07) ** 2)) * 1.1, rear = (k) => -1.15 + k * 0.62 - k ** 3 * 0.55 - 0.12 * Math.sin(k * Math.PI * 2);
  for (const top of [1, -1]) { const o = pos.length / 3; for (let b = 0; b <= B; b++) { const v = (b / B) * 2 - 1, k = Math.abs(v), x0 = rear(k), x1 = Math.max(x0 + 0.02, front(k)); for (let a = 0; a <= A; a++) { const u = a / A, x = x0 + (x1 - x0) * u, thick = Math.sin(Math.PI * u ** 0.75) ** 0.8 * (0.36 * (1 - k) ** 1.3 + 0.05) * (k > 0.995 ? 0 : 1); pos.push(x, thick * (top > 0 ? 1 : -0.6), v * SPAN); edge.push(Math.max(Math.abs(u * 2 - 1) ** 3, k ** 5), 0); } }
    for (let b = 0; b < B; b++) for (let a = 0; a < A; a++) { const p = o + b * (A + 1) + a, q = p + A + 1; top > 0 ? idx.push(p, q, p + 1, p + 1, q, q + 1) : idx.push(p, p + 1, q, p + 1, q + 1, q); } }
  const o = pos.length / 3, T = 14; for (let t = 0; t <= T; t++) for (let k = 0; k <= 5; k++) { const a = (k / 5) * TAU, r = 0.075 * (1 - t / T) + 0.008; pos.push(-1.05 - (t / T) * 3.1, Math.sin(a) * r + 0.02, Math.cos(a) * r); edge.push(0.55, t / T); } for (let t = 0; t < T; t++) for (let k = 0; k < 5; k++) { const p = o + t * 6 + k, q = p + 6; idx.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aEdge', new THREE.Float32BufferAttribute(edge, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function raySkin(kit) {
  const p = positionGeometry, e = attribute('aEdge', 'vec2'), who = hash(instanceIndex), k = abs(p.z).div(SPAN), tint = mix(color(0x45d8ff), color(0xb48bff), who), beat = U.time.mul(who.mul(0.5).add(1.7)).add(who.mul(TAU));
  const cell = vec2(p.x, p.z).mul(3.4), at = floor(cell), seed = hash(at.x.add(40).mul(97).add(at.y.add(60))), star = smoothstep(0.3, 0.06, length(fract(cell).sub(0.5))).mul(smoothstep(0.62, 0.7, seed)).mul(sin(U.time.mul(2.2).add(seed.mul(90))).mul(0.4).add(0.7)), vein = smoothstep(0.93, 1, sin(k.mul(26).sub(U.time.mul(3)))).mul(smoothstep(0.9, 0.2, k)).mul(0.5);
  const rim = float(1).sub(abs(dot(normalView, positionViewDirection))).pow(2.6), m = kit.mat({ color: mix(color(0x0c1440), color(0x1d2f86), rim), rough: 0.08, metal: 0.1, coat: 1, coatRough: 0.03, xray: false, side: THREE.DoubleSide, emissive: tint.mul(smoothstep(0.45, 1, e.x).mul(1.5).add(rim.mul(0.55)).add(vein)).add(color(0xe8f4ff).mul(star).mul(e.x.oneMinus()).mul(1.6)) });
  m.positionNode = positionLocal.add(vec3(0, sin(beat.sub(k.mul(1.5))).mul(k.pow(1.5)).mul(0.95).add(sin(beat.sub(e.y.mul(3))).mul(e.y).mul(0.3)), 0)); return m; // positionLocal is already in the world here: wings beat straight up and down
}
export function rays(course, kit, S) {
  const G = new THREE.Group(), R = rng('rays' + course.id), g = finishOf(course, S), N = [5, 7, 9, 9][quality.level], M = new Many(kit, rayGeometry(), raySkin(kit), N, { cast: false }), HALF = 24; G.add(M.object); M.object.visible = false;
  const B = Array.from({ length: N }, (_, i) => ({ back: Math.ceil(i / 2) * 3.4 + R() * 1.2, side: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.9 + (R() - 0.5), up: (R() - 0.5) * 1.6, ph: R() * TAU, s: i ? 0.62 + R() * 0.35 : 1.15 })), LONG = Math.max(...B.map((b) => b.back)), w = { on: false, d: 0, wait: 1, x: 0, y: 0, z: 0, dx: 1, dz: 0 }; let fell = 0;
  const falling = (F, k) => { const side = F.r(-15, 15), away = F.r(2, 13), o = F.s(KIND.streak, [g.x - away + side * 0.7 + 3, g.y + F.r(7, 11) - away * 0.3, g.z - away - side * 0.7 - 3], F.r(0.12, 0.24), F.r(0.8, 1.3), k % 3 ? 0xcfeaff : 0xffe2a8, 2.6, 0); o.vx = -F.r(5, 8); o.vz = F.r(5, 8); o.vy = -F.r(7, 11); o.stretch = 0.2; o.grav = 0; o.drag = 0; F.sprites.add(); };
  return { object: G, w, finish() { w.on = false; fell = 0; }, update(dt, { time, info, stage }, t, grown) {
    const F = stage.fx;
    if (t >= 0) { // round the star and up, lower in front than behind so that they never come between it and the eye
      M.object.visible = t < 9; const out = t > 5 ? (t - 5) ** 2 * 1.6 : 0; for (let i = 0; i < N; i++) { const b = B[i], a = (i / N) * TAU + 0.6 - t * 1.05, r = g.r + 4.6 + (i % 3) * 1.2 + out, front = (Math.cos(a) + Math.sin(a)) * 0.7071; M.put(i, g.x + Math.cos(a) * r, g.y - 7 + Math.min(1, t / 2.4) ** 0.7 * 8 - front * 3.4 + b.up + out * 0.5 + Math.sin(time + b.ph) * 0.3, g.z + Math.sin(a) * r, Math.PI / 2 - a, 0.16, -0.42, b.s * 0.92 * Math.min(1, t * 2.5)); } M.done();
      if (F && dt > 0 && t < 3.6) while (fell < F.n(34) * Math.min(1, t / 3.2)) falling(F, fell++); return;
    }
    if (!w.on) { M.object.visible = false; if ((w.wait -= dt) > 0 || grown < 1) return; w.wait = 0.8; if (!flight(S, R, w, info[0].pos, course.bounds.min[1] - 22, { from: 38, to: 24, h0: 7, h1: 20, wide: 4 })) return; w.on = true; w.d = -HALF; }
    w.d += dt * 5.2; if (w.d > HALF + LONG + 6) { w.on = false; w.wait = 1 + R() * 2; return; } M.object.visible = true; const yaw = Math.atan2(-w.dz, w.dx);
    for (let i = 0; i < N; i++) { const b = B[i], d = w.d - b.back, side = b.side + Math.sin(d * 0.14) * 2 + Math.sin(time * 0.5 + b.ph) * 0.5, turn = Math.cos(d * 0.14) * 0.28; M.put(i, w.x + w.dx * d - w.dz * side, w.y + b.up + Math.sin(d * 0.2 + b.ph) * 0.5, w.z + w.dz * d + w.dx * side, yaw - turn, Math.cos(d * 0.2 + b.ph) * 0.1, Math.sin(d * 0.14) * 0.3, b.s); } M.done();
  } };
}

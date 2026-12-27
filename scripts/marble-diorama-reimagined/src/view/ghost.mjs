// The other marble in a race: a run rolled before, seen as a ball of tinted glass that is there and yet is not. It has to be found
// at a glance on white tiles and on black lacquer, and must never be taken for the player's own: hence a coloured body, a dark edge,
// a pale band that shows the roll, a ring where it touches the floor and a few beads of light where it was a moment ago. Close to the
// player's marble it melts away. makeGhostMarble(kit) -> { object, ball, look(kind, course id), cut(), update(dt, distance, ground) }.
import { THREE, quality } from './kit.mjs';
import { Fn, uniform, float, vec3, vec4, attribute, uv, positionGeometry, cameraWorldMatrix, mix, smoothstep, max, abs, dot, length, normalize, screenCoordinate, interleavedGradientNoise } from 'three/tsl';
import { BallMaterial } from './marble/optics.mjs';
/** Whose run it is: the colour of the glass and of its band. The toymaker's medals, the toymaker himself, one's own best, and one that came in a link or from a board. */
export const KINDS = { own: [0x2f62b0, 0xeaf3ff], bronze: [0x6b2606, 0xffe2c0], silver: [0x36435c, 0xffffff], gold: [0xc98406, 0x2b1503], master: [0x0b7458, 0xffe08a], sent: [0xb8141f, 0xffe3d6] };
/** The same in the two worlds that are dark: there a dark ball would be lost. */
const NIGHT = { own: [0x6fa8f0, 0xf4f9ff], bronze: [0xd46a24, 0xffe8d0], silver: [0xd8e2ee, 0x27313f], gold: [0xf6b41c, 0x3a1d05], master: [0x1cc894, 0xfff0b0], sent: [0xee343c, 0xffeee4] }, DARK = ['ultimate', 'express'];
/** And where a floor has the very color of a medal: old gold on amber oak, gunmetal on gray-green tiles between dark pits. */
const ODD = { 'gold beginner': [0x5a3c05, 0xffe58a], 'silver classic-intermediate': [0x141c2b, 0xffffff] };
const SIZE = 0.47, BEADS = 12, TRAIL = 0.5 /* seconds */, NEAR = 1.3, FAR = 3;

export function makeGhostMarble(kit) {
  const tint = uniform(new THREE.Color()), pale = uniform(new THREE.Color()), veil = uniform(0), power = uniform(0), own = uniform(0), dark = uniform(0), object = new THREE.Group(); object.name = 'ghost'; object.visible = false;
  // ---------- the glass ----------
  const spec = { key: 'ghost', veil, interior(s) {
    const n = s.p0, band = smoothstep(0.125, 0.1, abs(n.y)), thread = smoothstep(0.03, 0.012, abs(abs(n.y).sub(0.235))), cap = smoothstep(0.3, 0.27, length(n.xz)).mul(smoothstep(0.17, 0.2, length(n.xz))), mark = max(band, max(thread, cap)), wrap = dot(n, s.key).mul(0.5).add(0.5);
    const light = s.sun.mul(wrap.mul(wrap).mul(0.5).add(0.1)).add(s.amb.mul(0.7)).add(own), body = mix(tint, pale, mark).mul(light), edge = smoothstep(0.62, 0.05, s.face), seen = s.leave(1.5).min(1.2).mul(mix(vec3(1), tint, 0.8));
    return mix(seen, body, mix(float(0.7), 0.94, max(mark, edge))).mul(mix(float(1), 0.3, edge.mul(edge)));
  } };
  const glass = new BallMaterial(spec), shape = new THREE.SphereGeometry(SIZE, 48, 32), ball = kit.mesh(shape, glass, { cast: false, receive: false }); glass.name = 'marble-ghost'; glass.colorNode = vec3(0); glass.metalnessNode = float(0); glass.roughnessNode = float(0.07); glass.fog = false; ball.renderOrder = 18; ball.userData.seeThrough = true;
  glass.maskNode = Fn(() => (quality.level >= 1 ? float(1).greaterThan(0) : interleavedGradientNoise(screenCoordinate.xy).lessThan(veil)))(); // the simplest picture has no look at what lies behind the ball: there it thins out in dots
  // ---------- where it touches the floor ----------
  const light = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false }, ringMat = new THREE.MeshBasicNodeMaterial({ ...light, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), r = length(uv().sub(0.5)).mul(2);
  { const line = smoothstep(0.62, 0.72, r).mul(smoothstep(0.86, 0.76, r)), core = smoothstep(0.72, 0.1, r).mul(dark), a = line.mul(0.8).add(core.mul(0.62)).mul(power); ringMat.colorNode = vec4(tint.mul(line).mul(0.95).mul(power), a.min(1)); }
  const plane = new THREE.PlaneGeometry(1.75, 1.75), ring = new THREE.Mesh(plane, ringMat); ring.renderOrder = 17; ring.userData.seeThrough = true;
  // ---------- where it was ----------
  const quad = new THREE.PlaneGeometry(1, 1), many = new THREE.InstancedBufferGeometry(); many.index = quad.index; for (const k of ['position', 'uv']) many.setAttribute(k, quad.attributes[k]); const at = new THREE.InstancedBufferAttribute(new Float32Array(BEADS * 4), 4).setUsage(THREE.DynamicDrawUsage); many.setAttribute('aBead', at); many.instanceCount = BEADS;
  const beadMat = new THREE.MeshBasicNodeMaterial(light), bead = attribute('aBead', 'vec4'); { const k = bead.w, q = positionGeometry.xy.mul(k.mul(0.26).add(0.14)).mul(smoothstep(0, 0.02, k)); beadMat.positionNode = bead.xyz.add(cameraWorldMatrix.element(0).xyz.mul(q.x)).add(cameraWorldMatrix.element(1).xyz.mul(q.y)); const d = length(uv().sub(0.5)).mul(2), a = smoothstep(1, 0.55, d).mul(smoothstep(0, 0.5, k).mul(0.8)).mul(power); beadMat.colorNode = vec4(mix(tint, pale, smoothstep(0.6, 0, d).mul(0.35)).mul(a).mul(0.9), a); }
  const beads = new THREE.Mesh(many, beadMat); beads.frustumCulled = false; beads.renderOrder = 39; beads.userData.seeThrough = true;
  object.add(ball, ring, beads); kit.disposables.push(glass, shape, ringMat, plane, beadMat, quad, many);

  const last = new Float32Array(BEADS * 3), age = new Float32Array(BEADS).fill(9), up = new THREE.Vector3(0, 0, 1), n = new THREE.Vector3(), was = new THREE.Vector3(); let head = 0, wait = 0, here = 0, fresh = true, rest = 0;
  const api = { object, ball, key: null,
    /** kind as in KINDS, id of the course. Says whether anything has changed. */
    look(kind, id) { const key = kind + ' ' + id; if (api.key === key) return false; api.key = key; const night = DARK.includes(id), c = ODD[key] || (night ? NIGHT : KINDS)[kind]; own.value = night ? 0.34 : 0.12; tint.value.set(c[0]); pale.value.set(c[1]); api.cut(); return true; },
    /** Not here a moment ago: nothing to trail behind, and it comes up out of the air. */
    cut() { fresh = true; here = 0; age.fill(9); },
    /** After ball has been put in its place. distance: to the player's marble; ground: the record of Ground.below() under it, or null. */
    update(dt, distance, ground) {
      const p = ball.position, B = at.array; if (fresh || Math.hypot(p.x - was.x, p.y - was.y, p.z - was.z) > 2.5) { api.cut(); was.copy(p); fresh = false; wait = 0; }
      here = Math.min(1, here + dt / 0.3); const close = Math.min(1, Math.max(0, (distance - NEAR) / (FAR - NEAR))), v = close * close * (3 - 2 * close) * here; veil.value = v; ball.visible = v > 0.004;
      // On the floor, on something that carries it (level there, as far as anybody can see), or in the air with the floor somewhere below
      const drop = ground ? p.y - SIZE - 0.03 - ground.y : 9, fall = dt > 0 ? Math.abs(p.y - was.y) / dt : 0; rest = drop > 0.35 && fall < 0.6 ? Math.min(1, rest + dt * 6) : Math.max(0, rest - dt * 8); const flat = drop < 0.35 || rest < 0.5, high = flat ? Math.max(0, drop) : 0, k = high < 4 ? (1 - high / 4) ** 2 : 0;
      if (flat && ground) { n.set(ground.nx, ground.ny, ground.nz); ring.position.set(p.x, ground.y, p.z).addScaledVector(n, 0.025); } else { n.set(0, 1, 0); ring.position.set(p.x, p.y - 0.475, p.z); } ring.quaternion.setFromUnitVectors(up, n); ring.scale.setScalar(1 + high * 0.25); power.value = v; dark.value = k; glass.spec.floorY.value = ground && drop < 4 ? Math.min(ground.y, p.y - SIZE) : p.y - SIZE; ring.visible = v * k > 0.01;
      // A bead is left behind every now and then and fades where it lies
      for (let i = 0; i < BEADS; i++) age[i] += dt; wait -= dt; if (wait <= 0 && Math.hypot(p.x - was.x, p.y - was.y, p.z - was.z) > 0.004) { wait = Math.max(0, wait + TRAIL / (BEADS - 1)); head = (head + 1) % BEADS; last[head * 3] = p.x; last[head * 3 + 1] = p.y; last[head * 3 + 2] = p.z; age[head] = 0; }
      for (let i = 0; i < BEADS; i++) { const o = i * 4, j = i * 3, u = Math.max(0, 1 - age[i] / TRAIL); B[o] = last[j]; B[o + 1] = last[j + 1]; B[o + 2] = last[j + 2]; B[o + 3] = u; } at.needsUpdate = true; beads.visible = v > 0.01; was.copy(p);
    } };
  api.look('own'); return api;
}

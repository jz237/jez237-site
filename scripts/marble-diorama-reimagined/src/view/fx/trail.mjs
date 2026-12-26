// Ribbon of light behind a fast marble: a camera-facing strip through its recent positions.
import { THREE, U } from '../kit.mjs'; import { attribute, float, vec3, vec4, uv, abs, smoothstep, mix, uniform, positionGeometry, mx_noise_float, varying, exp } from 'three/tsl';
const N = 44;
export class Trail {
  constructor(tint) {
    const g = (this.g = new THREE.BufferGeometry()), I = []; this.p = new Float32Array(N * 6); this.a = new Float32Array(N * 6); this.h = new Float32Array(N * 4); this.n = 0; this.head = 0; this.power = 0; this.run = 0; this.last = new THREE.Vector3(); this.color = uniform(new THREE.Color(tint)); this.e = new THREE.Vector3(); this.d = new THREE.Vector3(); this.s = new THREE.Vector3();
    for (let k = 0; k < N - 1; k++) { const i = k * 2; I.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } g.setIndex(I); this.bp = new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage); this.ba = new THREE.BufferAttribute(this.a, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.bp); g.setAttribute('aTrail', this.ba);
    const m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false }), t = attribute('aTrail', 'vec3'), across = t.x, along = t.y, k = t.z; // across -1..1, metres travelled, strength
    const fil = mx_noise_float(vec3(across.mul(5.5), along.mul(0.35), 2)).mul(0.5).add(0.5), edge = smoothstep(1, 0.25, abs(across)), core = exp(across.mul(across).mul(-14)), a = edge.mul(fil.mul(0.8).add(0.2)).add(core.mul(0.5)).mul(k); m.colorNode = vec4(mix(this.color, vec3(1), core.mul(k).mul(0.4)).mul(a).mul(1.5), a.mul(0.85).min(1)); this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 40; this.warm = 0; this.at = (i, o) => this.h[((this.head + Math.min(i, Math.max(0, this.n - 1))) % N) * 4 + o];
  }
  boost(v) { this.power = Math.max(this.power, v); }
  cut() { this.n = 0; }
  update(dt, pos, speed, alive, cam) {
    this.power *= Math.exp(-1.6 * dt); const want = alive ? Math.min(1, Math.max(0, (speed - 6.8) / 5) + this.power) : 0; this.k = (this.k || 0) + (want - (this.k || 0)) * (1 - Math.exp(-6 * dt)); const h = this.h, dx = pos[0] - this.last.x, dy = pos[1] - this.last.y, dz = pos[2] - this.last.z, step = Math.hypot(dx, dy, dz); if (step > 2.5) this.n = 0;
    if ((step > 0.11 || !this.n) && alive) { this.head = (this.head + N - 1) % N; const q = this.head * 4; h[q] = pos[0]; h[q + 1] = pos[1]; h[q + 2] = pos[2]; this.run += step; h[q + 3] = this.run; this.n = Math.min(N, this.n + 1); this.last.set(pos[0], pos[1], pos[2]); this.idle = 0; } else this.idle = (this.idle || 0) + dt; if (this.idle > 0.05 && this.n > 0) { this.n--; }
    this.mesh.visible = (this.k > 0.01 && this.n > 2) || ++this.warm < 4; if (!this.mesh.visible) return; const P = this.p, A = this.a, C = cam.position, at = this.at;
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1), x = i ? at(i, 0) : pos[0], y = i ? at(i, 1) : pos[1], z = i ? at(i, 2) : pos[2]; this.d.set(at(Math.max(0, i - 1), 0) - at(i + 1, 0), at(Math.max(0, i - 1), 1) - at(i + 1, 1), at(Math.max(0, i - 1), 2) - at(i + 1, 2)); this.e.set(C.x - x, C.y - y, C.z - z); this.s.crossVectors(this.d, this.e); const l = this.s.length() || 1, w = (0.43 * (1 - u) ** 0.7 + 0.02) / l, live = i < this.n ? 1 : 0, s = this.k * (1 - u) ** 1.1 * live * 1.35, q = i * 6;
      P[q] = x + this.s.x * w; P[q + 1] = y + this.s.y * w; P[q + 2] = z + this.s.z * w; P[q + 3] = x - this.s.x * w; P[q + 4] = y - this.s.y * w; P[q + 5] = z - this.s.z * w; const r = at(i, 3); A[q] = 1; A[q + 1] = r; A[q + 2] = s; A[q + 3] = -1; A[q + 4] = r; A[q + 5] = s;
    }
    this.bp.needsUpdate = true; this.ba.needsUpdate = true;
  }
  dispose() { this.g.dispose(); this.mesh.material.dispose(); }
}

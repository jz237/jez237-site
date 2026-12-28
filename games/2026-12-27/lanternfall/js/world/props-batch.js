// One instanced draw per shape: keeps every copy in plain arrays and sends the card only the ones the camera can see.
import * as THREE from '../../vendor/three.module.min.js';
let sight = null; const F = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere();
export class Batch {
  constructor(scene, geo, mat, cap = 64, far = 170) {
    this.scene = scene; this.src = geo; this.mat = mat; this.far = far; this.items = []; this.cap = 0; this.grow(cap);
  }
  grow(cap) {
    if (this.mesh) { this.scene.remove(this.mesh); this.mesh.dispose(); this.geo.dispose(); }
    const g = this.geo = new THREE.BufferGeometry(); for (const k in this.src.attributes) g.setAttribute(k, this.src.attributes[k]); if (this.src.index) g.setIndex(this.src.index);
    this.cap = cap; this.inst = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); this.inst.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aI', this.inst);
    const m = this.mesh = new THREE.InstancedMesh(g, this.mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; m.visible = false; this.scene.add(m);
  }
  // it: {m: Matrix4, x,y,z,rad (bounding sphere), i:[damage, glow, hue, spare], hide}
  add(it) { this.items.push(it); return it; }
  clear() { this.items.length = 0; this.mesh.count = 0; this.mesh.visible = false; }
  cull(eye) {
    const L = this.items; if (!L.length) return; if (L.length > this.cap) this.grow(L.length + 16); const A = this.mesh.instanceMatrix.array, I = this.inst.array; let n = 0;
    for (let k = 0; k < L.length; k++) { const t = L[k]; if (t.hide) continue; const dx = t.x - eye.x, dy = t.y - eye.y, dz = t.z - eye.z, q = this.far + t.rad; if (dx * dx + dy * dy + dz * dz > q * q) continue; S.center.set(t.x, t.y, t.z); S.radius = t.rad; if (!F.intersectsSphere(S) || sight && !sight.sees(t.x, t.y, t.z, t.rad)) continue; const e = t.m.elements; for (let j = 0, o = n * 16; j < 16; j++) A[o + j] = e[j]; const i = t.i, o = n * 4; I[o] = i[0]; I[o + 1] = i[1]; I[o + 2] = i[2]; I[o + 3] = i[3]; n++; }
    const m = this.mesh; m.count = n; m.visible = n > 0; if (n) { const a = m.instanceMatrix, b = this.inst; a.clearUpdateRanges(); a.addUpdateRange(0, n * 16); a.needsUpdate = true; b.clearUpdateRanges(); b.addUpdateRange(0, n * 4); b.needsUpdate = true; }
  }
  static view(cam, see = null) { sight = see; M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.setFromProjectionMatrix(M); }
}
export const inView = (p, r) => { S.center.copy(p); S.radius = r; return F.intersectsSphere(S) && (!sight || sight.sees(p.x, p.y, p.z, r)); };

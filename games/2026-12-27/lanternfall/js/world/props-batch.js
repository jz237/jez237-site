// One instanced draw per shape: keeps every copy in plain arrays and sends the card only the ones the camera can see.
import * as THREE from '../../vendor/three.module.min.js';
let sight = null, small = .09, zoom = 1.2; const F = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere(); // small: the share of half the picture's height under which a copy wears its coarse shape
export class Batch {
  // low: the same shape with fewer facets, for copies that are small in the picture (see coarsely() in props-geo.js); may be null
  constructor(scene, geo, mat, cap = 64, far = 170, low = null) {
    this.scene = scene; this.src = geo; this.low = low; this.mat = mat; this.far = far; this.items = []; this.cap = 0; this.grow(cap);
  }
  lot(src, cap, old) {
    if (old) { this.scene.remove(old.mesh); old.mesh.dispose(); old.geo.dispose(); }
    const g = new THREE.BufferGeometry(); for (const k in src.attributes) g.setAttribute(k, src.attributes[k]); if (src.index) g.setIndex(src.index);
    const inst = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); inst.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aI', inst);
    const m = new THREE.InstancedMesh(g, this.mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; m.visible = false; if (old) m.renderOrder = old.mesh.renderOrder; this.scene.add(m); return { mesh: m, geo: g, inst, n: 0 };
  }
  grow(cap) { this.cap = cap; this.near = this.lot(this.src, cap, this.near); this.mesh = this.near.mesh; if (this.low) this.away = this.lot(this.low, cap, this.away); }
  // it: {m: Matrix4, x,y,z,rad (bounding sphere), i:[damage, glow, hue, spare], hide}
  add(it) { this.items.push(it); return it; }
  clear() { this.items.length = 0; for (const o of [this.near, this.away]) if (o) { o.mesh.count = 0; o.mesh.visible = false; } }
  cull(eye) {
    const L = this.items; if (!L.length) return; if (L.length > this.cap) this.grow(L.length + 16); const N = this.near, W = this.away; N.n = 0; if (W) W.n = 0;
    for (let k = 0; k < L.length; k++) { const t = L[k]; if (t.hide) continue; const dx = t.x - eye.x, dy = t.y - eye.y, dz = t.z - eye.z, q = this.far + t.rad, d2 = dx * dx + dy * dy + dz * dz; if (d2 > q * q) continue; S.center.set(t.x, t.y, t.z); S.radius = t.rad; if (!F.intersectsSphere(S) || sight && !sight.seen(t)) continue; const R = W && t.rad * t.rad * zoom < d2 ? W : N, A = R.mesh.instanceMatrix.array, I = R.inst.array, n = R.n++, e = t.m.elements; for (let j = 0, o = n * 16; j < 16; j++) A[o + j] = e[j]; const i = t.i, o = n * 4; I[o] = i[0]; I[o + 1] = i[1]; I[o + 2] = i[2]; I[o + 3] = i[3]; }
    this.send(N); if (W) this.send(W);
  }
  send(R) {
    const m = R.mesh, n = R.n; m.count = n; m.visible = n > 0; if (n) { const a = m.instanceMatrix, b = R.inst, [ra, rb] = R.ranges ||= [{ start: 0, count: 0 }, { start: 0, count: 0 }]; ra.count = n * 16; rb.count = n * 4; a.updateRanges[0] = ra; b.updateRanges[0] = rb; a.updateRanges.length = b.updateRanges.length = 1; a.needsUpdate = b.needsUpdate = true; }
  }
  static view(cam, see = null, fine = small) { sight = see; small = fine; zoom = (cam.projectionMatrix.elements[5] / small) ** 2; M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); F.setFromProjectionMatrix(M); }
}
export const isSmall = (r, d2) => r * r * zoom < d2; // would a ball this far off (squared) be drawn coarse?
export const inView = (p, r) => { S.center.copy(p); S.radius = r; return F.intersectsSphere(S) && (!sight || sight.seen(p, r)); };

// Many copies of one part of a landmark (K.many): before each drawn frame only the ones the camera could see are sent to the card, and ones that are small in the picture may wear a coarser shape.
import * as THREE from '../../vendor/three.module.min.js';
import { inView, isSmall } from './props-batch.js'; import { shorter } from './coarse.js';
const P = new THREE.Vector3(), M = new THREE.Matrix4(), E = new THREE.Vector3();
export class Thin {
  // low: a second, coarser geometry with the same attributes, or null
  constructor(mesh, low) { this.mesh = mesh; this.low = null; this.ready = false; this.off = false; if (low) this.second(low); }
  second(low) { const m = this.low = new THREE.InstancedMesh(low, this.mesh.material, this.mesh.count); m.count = 0; m.frustumCulled = false; m.userData.keep = true; this.mesh.add(m); }
  get can() { const m = this.mesh, g = m.geometry; return m.count > 2 && (g.index ? g.index.count : g.attributes.position.count) / 3 * m.count >= 4000 && !m.instanceColor && !Object.values(g.attributes).some(a => a.isInstancedBufferAttribute) && !/gl_InstanceID/.test(m.material.vertexShader + m.material.fragmentShader); }
  // Nobody gave it a coarse shape: makes one of its own points
  shorten() { const g = this.mesh.geometry; if (this.low || this.mesh.userData.keep || !this.can || (g.index ? g.index.count : g.attributes.position.count) < 420) return; if (!g.boundingSphere) g.computeBoundingSphere(); const q = shorter(g, g.boundingSphere.radius * .09); if (q) this.second(q); }
  // Colours and other facts of single copies are not carried along, and a shader that counts copies must get them all
  start() {
    const m = this.mesh, g = m.geometry, n = this.n = m.count; this.ready = true; if (!this.can) { this.off = true; return; }
    if (!g.boundingSphere) g.computeBoundingSphere(); this.c = g.boundingSphere.center; this.r = g.boundingSphere.radius; this.all = m.instanceMatrix.array.slice(); this.ball = new Float32Array(n * 4); for (let i = 0; i < n; i++) this.round(i); m.frustumCulled = false; this.sent = -1;
    m.setMatrixAt = (i, a) => { a.toArray(this.all, i * 16); this.round(i); this.sent = -1; }; m.getMatrixAt = (i, a) => a.fromArray(this.all, i * 16); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }
  round(i) { const B = this.ball, o = i * 4; M.fromArray(this.all, i * 16); P.copy(this.c).applyMatrix4(M); B[o] = P.x; B[o + 1] = P.y; B[o + 2] = P.z; B[o + 3] = this.r * M.getMaxScaleOnAxis(); }
  cull(cam, plain = false) { // plain: low quality, where only what fills the picture is drawn fine
    if (!this.ready) this.start(); if (this.off) return; const m = this.mesh, A = m.instanceMatrix.array, W = this.low?.instanceMatrix.array, B = this.ball, S = this.all; m.updateWorldMatrix(true, false); const w = m.matrixWorld, s = w.getMaxScaleOnAxis(), far = E.copy(cam.position); let a = 0, b = 0;
    for (let i = 0, o = 0; i < this.n; i++, o += 4) {
      if (!B[o + 3]) continue; P.set(B[o], B[o + 1], B[o + 2]).applyMatrix4(w); const d2 = P.distanceToSquared(far), r = B[o + 3] * s; if (!inView(P, r * 1.1 + (d2 < 400 ? 5 : 2.2))) continue; // what sways, or makes way for the ship, reaches a little further
      const small = W && isSmall(plain ? r * .4 : r, d2), D = small ? W : A; let q = (small ? b++ : a++) * 16; for (let j = i * 16, e = j + 16; j < e; j++) D[q++] = S[j];
    }
    m.count = a; if (a && !(a === this.n && this.sent === a)) { const t = m.instanceMatrix; t.clearUpdateRanges(); t.addUpdateRange(0, a * 16); t.needsUpdate = true; } this.sent = a; if (W) { const L = this.low; L.count = b; L.visible = b > 0; if (b) { const t = L.instanceMatrix; t.clearUpdateRanges(); t.addUpdateRange(0, b * 16); t.needsUpdate = true; } }
  }
}

// A pool of short-lived effects drawn in one instanced call. Each record is a few vec4s written once at birth; the shader does the rest from the clock.
import * as THREE from '../../vendor/three.module.min.js';
export class Pool {
  // geometry: base mesh of one effect. vec4s: how many vec4 attributes (a0, a1, ...) a record has.
  constructor(gfx, geometry, material, max, vec4s, order) {
    this.max = max; this.stride = vec4s * 4; this.data = new Float32Array(max * this.stride); this.end = new Float64Array(max).fill(-1); this.used = 0; this.warm = 0;
    const g = this.geo = new THREE.InstancedBufferGeometry(); g.setIndex(geometry.index); for (const k in geometry.attributes) g.setAttribute(k, geometry.attributes[k]); g.instanceCount = 0;
    this.buf = new THREE.InstancedInterleavedBuffer(this.data, this.stride, 1); this.buf.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < vec4s; i++) g.setAttribute('a' + i, new THREE.InterleavedBufferAttribute(this.buf, 4, i * 4));
    const m = this.mesh = new THREE.Mesh(g, material); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = order; m.visible = false; gfx.fScene.add(m);
  }
  // Returns the offset in `data` of a free record (or the one closest to its end)
  take(now, until) { let best = 0, e = 1e12; for (let i = 0; i < this.max; i++) { if (this.end[i] <= now) { best = i; break; } if (this.end[i] < e) { e = this.end[i]; best = i; } } this.end[best] = until; if (best >= this.used) this.used = best + 1; this.buf.needsUpdate = true; return best * this.stride; }
  update(now) { while (this.used && this.end[this.used - 1] <= now) this.used--; const w = this.warm > 0; if (w) this.warm--; this.geo.instanceCount = w ? Math.max(1, this.used) : this.used; this.mesh.visible = w || this.used > 0; }
  clear() { this.end.fill(-1); this.data.fill(0); this.used = 0; this.geo.instanceCount = 0; this.mesh.visible = false; this.buf.needsUpdate = true; }
}
export const strip = n => { // a ribbon of n+1 pairs; position.x = side -1..1, position.y = 0..1 along
  const p = new Float32Array((n + 1) * 6), ix = []; for (let i = 0; i <= n; i++) { p.set([-1, i / n, 0, 1, i / n, 0], i * 6); if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); return g;
};
export const quad = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]), 3)); g.setIndex([0, 1, 2, 2, 1, 3]); return g; };

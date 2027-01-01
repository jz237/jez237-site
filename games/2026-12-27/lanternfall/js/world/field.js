// The cave is one distance field: metres to the nearest rock, positive in open air, negative inside rock.
// The page (collision) and the worker (meshing) hold a copy each and apply the same edits.
import { noise, hash3 } from '../core/noise.js';
export class Field {
  constructor(n, vox, origin, data, cut) {
    this.n = n; this.vox = vox; this.o = origin; [this.nx, this.ny, this.nz] = n;
    this.d = data || new Float32Array(this.nx * this.ny * this.nz).fill(-1e3);
    this.cut = cut || null; this.protect = [];
  }
  idx(x, y, z) { return x + this.nx * (y + this.ny * z); }
  sample(x, y, z) {
    const v = this.vox, nx = this.nx, ny = this.ny, nz = this.nz, d = this.d;
    x = (x - this.o[0]) / v; y = (y - this.o[1]) / v; z = (z - this.o[2]) / v;
    x = x < 0 ? 0 : x > nx - 1.001 ? nx - 1.001 : x; y = y < 0 ? 0 : y > ny - 1.001 ? ny - 1.001 : y; z = z < 0 ? 0 : z > nz - 1.001 ? nz - 1.001 : z;
    const i = x | 0, j = y | 0, k = z | 0; x -= i; y -= j; z -= k;
    const a = i + nx * (j + ny * k), b = a + nx, c = a + nx * ny, e = c + nx;
    const p = d[a] + (d[a + 1] - d[a]) * x, q = d[b] + (d[b + 1] - d[b]) * x, r = d[c] + (d[c + 1] - d[c]) * x, s = d[e] + (d[e + 1] - d[e]) * x;
    const t = p + (q - p) * y, u = r + (s - r) * y; return t + (u - t) * z;
  }
  // Applies a carve (opens a hole) or a fill (grows rock). Returns the changed voxel box, or null, and the volume moved.
  // Grows a six-sided crystal spire from a to b, r thick at the root
  spire(op) {
    const { a, b, r } = op, v = this.vox, lo = [0, 0, 0], hi = [0, 0, 0], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1, u = [0, 1, 2].map(i => (b[i] - a[i]) / L), R = r + v * 2;
    for (let i = 0; i < 3; i++) { lo[i] = Math.max(3, Math.floor((Math.min(a[i], b[i]) - R - this.o[i]) / v)); hi[i] = Math.min(this.n[i] - 4, Math.ceil((Math.max(a[i], b[i]) + R - this.o[i]) / v)); if (lo[i] > hi[i]) return null; }
    const h = Math.abs(u[1]) < .8 ? [0, 1, 0] : [1, 0, 0], e = [u[1] * h[2] - u[2] * h[1], u[2] * h[0] - u[0] * h[2], u[0] * h[1] - u[1] * h[0]], el = Math.hypot(...e); for (let i = 0; i < 3; i++) e[i] /= el; const f = [u[1] * e[2] - u[2] * e[1], u[2] * e[0] - u[0] * e[2], u[0] * e[1] - u[1] * e[0]];
    let volume = 0, touched = false; for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) for (let i = lo[0]; i <= hi[0]; i++) {
      const px = this.o[0] + i * v, py = this.o[1] + j * v, pz = this.o[2] + k * v, qx = px - a[0], qy = py - a[1], qz = pz - a[2], t = qx * u[0] + qy * u[1] + qz * u[2], x = qx * e[0] + qy * e[1] + qz * e[2], y = qx * f[0] + qy * f[1] + qz * f[2];
      const hex = Math.max(Math.abs(x), Math.abs(x * .5 + y * .866), Math.abs(x * .5 - y * .866)), s = t / L, w = r * (s < .7 ? 1 - s * .35 : .755 * (1 - s) / .3), D = Math.max((hex - w) * .85, t - L, -r - t); if (D > v * 3) continue;
      let guarded = false; for (const g of this.protect) { const dx = px - g.x, dy = py - g.y, dz = pz - g.z; if (dx * dx + dy * dy + dz * dz < g.r * g.r) { guarded = true; break; } } if (guarded) continue;
      const q = this.idx(i, j, k), was = this.d[q]; if (D < was) { this.d[q] = D; if (Math.abs(D) < v * 2.5 && this.cut) this.cut[q] = 128; touched = true; if (was >= 0 && D < 0) volume++; }
    }
    return touched ? { lo, hi, volume: volume * v * v * v } : null;
  }
  edit(op) {
    if (op.a) return this.spire(op);
    const { x, y, z, r } = op, fill = !!op.fill, rough = op.rough ?? .18, v = this.vox, R = r * (1 + rough) + v * 2;
    const lo = [0, 0, 0], hi = [0, 0, 0], c = [x, y, z];
    for (let a = 0; a < 3; a++) { lo[a] = Math.max(3, Math.floor((c[a] - R - this.o[a]) / v)); hi[a] = Math.min(this.n[a] - 4, Math.ceil((c[a] + R - this.o[a]) / v)); if (lo[a] > hi[a]) return null; }
    // Most of the box lies where nothing can change (the open air of a cave, the rock beyond the blast): that is told from the distance alone, for `most` is more than the roughness can ever be, and only the rest is asked for its noise
    let volume = 0, touched = false; const d = this.d, o = this.o, nx = this.nx, most = rough * r * 1.3 + 1e-3, half = (hi[0] - lo[0] + hi[1] - lo[1] + hi[2] - lo[2]) * v, guards = op.bare ? [] : this.protect.filter(g => Math.hypot(g.x - x, g.y - y, g.z - z) < g.r + half);
    for (let k = lo[2]; k <= hi[2]; k++) for (let j = lo[1]; j <= hi[1]; j++) {
      const py = o[1] + j * v, pz = o[2] + k * v, ey = py - y, ez = pz - z, e = ey * ey + ez * ez; for (let i = lo[0], q = this.idx(i, j, k); i <= hi[0]; i++, q++) {
        const px = o[0] + i * v, ex = px - x, was = d[q], s = Math.sqrt(ex * ex + e); if (fill ? s - r - most >= was : r + most - s <= was) continue;
        let guarded = false; for (const g of guards) { const dx = px - g.x, dy = py - g.y, dz = pz - g.z; if (dx * dx + dy * dy + dz * dz < g.r * g.r) { guarded = true; break; } } if (guarded) continue;
        const D = Math.hypot(ex, ey, ez), w = rough ? rough * r * (noise(px * .23, py * .23, pz * .23) * .7 + (hash3(i, j, k) - .5) * .35) : 0; let now = fill ? Math.min(was, D - r - w) : Math.max(was, r + w - D); if (!fill && this.core && now > was) now = Math.max(was, Math.min(now, this.core(px, py, pz, op.bare)));
        if (now !== was) { d[q] = now; if (Math.abs(now) < v * 2.5 && this.cut) this.cut[q] = op.cut ?? (fill ? 128 : 255); if (Math.abs(now) < 6 || was < 0 !== now < 0) touched = true; if (was < 0 && now >= 0) volume++; if (fill && was >= 0 && now < 0) volume++; }
      }
    }
    return touched ? { lo, hi, volume: volume * v * v * v } : null;
  }
}

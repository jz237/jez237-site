// Where is the ground? A small spatial index over the fixed course, for effects only: ground height under a point
// (dust, shards, shadows of falling marbles) and whether a point is in direct sunlight (caustics).
const CELL = 2, key = (x, z) => (x + 4096) * 8192 + (z + 4096);
export class Ground {
  constructor(course) {
    this.cells = new Map(); const T = []; this.top = -1e9; this.hit = { y: 0, nx: 0, ny: 1, nz: 0, mat: 'floor' }; this.mats = [];
    for (const s of course.statics) {
      if (s.kind === 'ghost') continue; const P = s.positions, I = s.indices, m = this.mats.push(s.mat) - 1, walk = s.kind === 'top' ? 1 : 0;
      for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, id = T.length / 11; T.push(P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2], walk, m); const x0 = Math.floor(Math.min(P[a], P[b], P[c]) / CELL), x1 = Math.floor(Math.max(P[a], P[b], P[c]) / CELL), z0 = Math.floor(Math.min(P[a + 2], P[b + 2], P[c + 2]) / CELL), z1 = Math.floor(Math.max(P[a + 2], P[b + 2], P[c + 2]) / CELL); this.top = Math.max(this.top, P[a + 1], P[b + 1], P[c + 1]); for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) { const q = key(x, z); let l = this.cells.get(q); if (!l) this.cells.set(q, (l = [])); l.push(id); } }
    }
    this.T = new Float32Array(T);
  }
  /** Highest walkable surface at x,z that is not above y. Returns a shared record or null. */
  below(x, y, z) {
    const l = this.cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))), T = this.T, H = this.hit; if (!l) return null; let best = -1e9;
    for (let i = 0; i < l.length; i++) {
      const k = l[i] * 11; if (!T[k + 9]) continue; const ax = T[k], az = T[k + 2], bx = T[k + 3] - ax, bz = T[k + 5] - az, cx = T[k + 6] - ax, cz = T[k + 8] - az, d = bx * cz - bz * cx; if (Math.abs(d) < 1e-9) continue; const px = x - ax, pz = z - az, u = (px * cz - pz * cx) / d, v = (bx * pz - bz * px) / d; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
      const by = T[k + 4] - T[k + 1], cy = T[k + 7] - T[k + 1], h = T[k + 1] + u * by + v * cy; if (h > y || h <= best) continue; best = h; let nx = by * cz - bz * cy, ny = bz * cx - bx * cz, nz = bx * cy - by * cx; const s = (ny < 0 ? -1 : 1) / (Math.hypot(nx, ny, nz) || 1); H.y = h; H.nx = nx * s; H.ny = ny * s; H.nz = nz * s; H.mat = this.mats[T[k + 10]];
    }
    return best > -1e8 ? H : null;
  }
  /** Can the point see along dir (towards the sun) without the course in the way? */
  lit(px, py, pz, dir) {
    const h = Math.hypot(dir.x, dir.z), T = this.T; if (dir.y < 0.05) return true; const far = (this.top - py) / dir.y; if (far <= 0) return true; const n = Math.ceil((far * h) / (CELL * 0.7)) + 1; let last = NaN;
    for (let s = 0; s <= n; s++) {
      const t = Math.min(far, s * CELL * 0.7 / Math.max(h, 1e-3)), q = key(Math.floor((px + dir.x * t) / CELL), Math.floor((pz + dir.z * t) / CELL)); if (q === last) continue; last = q; const l = this.cells.get(q); if (!l) continue;
      for (let i = 0; i < l.length; i++) { // Möller-Trumbore
        const k = l[i] * 11, e1x = T[k + 3] - T[k], e1y = T[k + 4] - T[k + 1], e1z = T[k + 5] - T[k + 2], e2x = T[k + 6] - T[k], e2y = T[k + 7] - T[k + 1], e2z = T[k + 8] - T[k + 2], hx = dir.y * e2z - dir.z * e2y, hy = dir.z * e2x - dir.x * e2z, hz = dir.x * e2y - dir.y * e2x, a = e1x * hx + e1y * hy + e1z * hz; if (Math.abs(a) < 1e-8) continue;
        const f = 1 / a, sx = px - T[k], sy = py - T[k + 1], sz = pz - T[k + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (dir.x * qx + dir.y * qy + dir.z * qz); if (v < 0 || u + v > 1) continue; if (f * (e2x * qx + e2y * qy + e2z * qz) > 0.05) return false;
      }
    }
    return true;
  }
}

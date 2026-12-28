// What the camera could possibly see past the rock. Sight spreads outward from the eye through a coarse grid of the cave's air, each cell taking its share from the ones
// nearer the eye, so whole rooms behind rock are never sent to the card. It errs towards seeing: the faintest share still counts, things get a cell of margin all round, the open cells next to the eye count as the eye (it may be peering round an edge), and everything is drawn when the eye itself is in rock.
// Tried against 1.2 million rays through the eight hollows: at .03 nothing in plain view was left out, at .06 a few points were.
const STEP = 4, FAINT = .015; // voxels to a cell; the least share of sight that still counts
export class Sight {
  constructor(field) {
    const f = this.f = field, n = this.n = [f.nx, f.ny, f.nz].map(v => Math.ceil(v / STEP)); this.s = f.vox * STEP; this.o = f.o; this.air = new Uint8Array(n[0] * n[1] * n[2]); this.v = new Float32Array(this.air.length); this.at = -1; this.all = true; this.count = 0;
    this.mips = []; for (let l = 0, m = n; l < 5; l++) { this.mips.push({ n: m, d: new Uint8Array(m[0] * m[1] * m[2]), s: this.s * 2 ** l }); m = m.map(v => Math.ceil(v / 2)); }
    this.open([0, 0, 0], [f.nx - 1, f.ny - 1, f.nz - 1]);
  }
  // Looks again at which cells hold any air, inside a box of voxels
  open(lo, hi) {
    const { f, n, air } = this, d = f.d, X = f.nx, XY = f.nx * f.ny, a = lo.map(v => Math.max(0, Math.floor(v / STEP))), b = hi.map((v, i) => Math.min(n[i] - 1, Math.floor(v / STEP)));
    for (let z = a[2]; z <= b[2]; z++) for (let y = a[1]; y <= b[1]; y++) for (let x = a[0]; x <= b[0]; x++) {
      const x0 = x * STEP, y0 = y * STEP, z0 = z * STEP, x1 = Math.min(f.nx - 1, x0 + STEP), y1 = Math.min(f.ny - 1, y0 + STEP), z1 = Math.min(f.nz - 1, z0 + STEP); let any = 0;
      const far = d[Math.min(f.nx - 1, x0 + 2) + X * Math.min(f.ny - 1, y0 + 2) + XY * Math.min(f.nz - 1, z0 + 2)]; if (far > 0) any = 1; else if (far > -this.s * 1.6) for (let k = z0; k <= z1 && !any; k++) for (let j = y0; j <= y1 && !any; j++) for (let i = x0, q = x0 + X * j + XY * k; i <= x1; i++, q++) if (d[q] > 0) { any = 1; break; }
      air[x + n[0] * (y + n[1] * z)] = any;
    } this.at = -1;
  }
  look(eye) {
    const { n, o, s, air, v } = this, ex = Math.floor((eye.x - o[0]) / s), ey = Math.floor((eye.y - o[1]) / s), ez = Math.floor((eye.z - o[2]) / s), X = n[0], XY = n[0] * n[1]; if (ex < 0 || ey < 0 || ez < 0 || ex >= n[0] || ey >= n[1] || ez >= n[2]) { this.all = true; this.at = -1; return; }
    const at = ex + X * (ey + n[1] * ez); if (at === this.at) return; this.at = at; if (this.all = !air[at]) return; v.fill(0); v[at] = 1; const m0 = this.mips[0], D = m0.d; D.fill(0); (this.own ||= new Uint8Array(this.mips[3].d.length)).fill(0); let count = 0;
    for (let sz = 1; sz >= -1; sz -= 2) for (let sy = 1; sy >= -1; sy -= 2) for (let sx = 1; sx >= -1; sx -= 2)
      for (let z = sz > 0 ? ez : ez - 1, dz = Math.abs(z - ez); z >= 0 && z < n[2]; z += sz, dz++) for (let y = sy > 0 ? ey : ey - 1, dy = Math.abs(y - ey); y >= 0 && y < n[1]; y += sy, dy++) { let q = X * y + XY * z + (sx > 0 ? ex : ex - 1); for (let x = sx > 0 ? ex : ex - 1, dx = Math.abs(x - ex); x >= 0 && x < X; x += sx, dx++, q += sx) {
        if (!air[q]) continue; const t = dx + dy + dz; let w = 1; if (dx < 2 && dy < 2 && dz < 2) v[q] = 1; else { w = 0; if (dx) w += dx * v[q - sx]; if (dy) w += dy * v[q - sy * X]; if (dz) w += dz * v[q - sz * XY]; if (w <= 0) continue; v[q] = w /= t; } if (w < FAINT) continue; count++; { const c = this.own, m = this.mips[3].n; c[(x >> 3) + m[0] * ((y >> 3) + m[1] * (z >> 3))] = 1; }
        for (let k = z > 0 ? -1 : 0; k < 2 && z + k < n[2]; k++) for (let j = y > 0 ? -1 : 0; j < 2 && y + j < n[1]; j++) { const c = q + j * X + k * XY; if (x > 0) D[c - 1] = 1; D[c] = 1; if (x < X - 1) D[c + 1] = 1; }
      } }
    this.count = count; for (let l = 1; l < this.mips.length; l++) { const a = this.mips[l - 1], b = this.mips[l]; b.d.fill(0); let q = 0; for (let z = 0; z < a.n[2]; z++) for (let y = 0; y < a.n[1]; y++) for (let x = 0; x < a.n[0]; x++, q++) if (a.d[q]) b.d[(x >> 1) + b.n[0] * ((y >> 1) + b.n[1] * (z >> 1))] = 1; }
  }
  // Could any of a ball be in view?
  sees(x, y, z, r) {
    if (this.all) return true; let l = 0; while (l < 4 && this.mips[l].s < r) l++; const m = this.mips[l], s = m.s, n = m.n, o = this.o, A = (c, i) => { const v = Math.floor((c - o[i]) / s); return v < 0 ? 0 : v >= n[i] ? n[i] - 1 : v; };
    const x0 = A(x - r, 0), x1 = A(x + r, 0), y0 = A(y - r, 1), y1 = A(y + r, 1), z0 = A(z - r, 2), z1 = A(z + r, 2); for (let k = z0; k <= z1; k++) for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (m.d[i + n[0] * (j + n[1] * k)]) return true; return false;
  }
  chunk(x, y, z) { if (this.all) return true; const m = this.mips[3]; return !!this.own[x + m.n[0] * (y + m.n[1] * z)]; }
}

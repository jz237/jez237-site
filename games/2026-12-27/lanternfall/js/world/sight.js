// What the camera could possibly see past the rock. Sight spreads outward from the eye through a coarse grid of the cave's air, each cell taking its share from the ones
// nearer the eye, so whole rooms behind rock are never sent to the card. It errs towards seeing: the faintest share still counts, things get a cell of margin all round, the open cells next to the eye count as the eye (it may be peering round an edge), and everything is drawn when the eye itself is in rock.
// Tried against 1.2 million rays through the eight hollows: at .03 nothing in plain view was left out, at .06 a few points were.
const P = { x: .1, y: .1, z: .1 }, STEP = 4, FAINT = .015; // voxels to a cell; the least share of sight that still counts
export class Sight {
  constructor(field) {
    const f = this.f = field, n = this.n = [f.nx, f.ny, f.nz].map(v => Math.ceil(v / STEP)); this.s = f.vox * STEP; this.o = f.o; this.air = new Uint8Array(n[0] * n[1] * n[2]); this.v = new Float32Array(this.air.length); this.at = -1; this.all = true; this.count = 0;
    this.mips = []; for (let l = 0, m = n; l < 5; l++) { this.mips.push({ n: m, d: new Uint8Array(m[0] * m[1] * m[2]), s: this.s * 2 ** l }); m = m.map(v => Math.ceil(v / 2)); }
    this.open([0, 0, 0], [f.nx - 1, f.ny - 1, f.nz - 1]);
  }
  // Looks again at which cells hold any air, inside a box of voxels
  open(lo, hi) {
    const { f, n, air } = this, d = f.d, X = f.nx, XY = f.nx * f.ny, a = lo.map(v => Math.max(0, Math.floor(v / STEP))), b = hi.map((v, i) => Math.min(n[i] - 1, Math.floor(v / STEP))); let new_ = false;
    for (let z = a[2]; z <= b[2]; z++) for (let y = a[1]; y <= b[1]; y++) for (let x = a[0]; x <= b[0]; x++) {
      const x0 = x * STEP, y0 = y * STEP, z0 = z * STEP, x1 = Math.min(f.nx - 1, x0 + STEP), y1 = Math.min(f.ny - 1, y0 + STEP), z1 = Math.min(f.nz - 1, z0 + STEP); let any = 0;
      const far = d[Math.min(f.nx - 1, x0 + 2) + X * Math.min(f.ny - 1, y0 + 2) + XY * Math.min(f.nz - 1, z0 + 2)]; if (far > 0) any = 1; else if (far > -this.s * 1.6) for (let k = z0; k <= z1 && !any; k++) for (let j = y0; j <= y1 && !any; j++) for (let i = x0, q = x0 + X * j + XY * k; i <= x1; i++, q++) if (d[q] > 0) { any = 1; break; }
      const q = x + n[0] * (y + n[1] * z); if (air[q] !== any) { air[q] = any; new_ = true; }
    } if (new_) this.at = -1; /* most blasts open no new cell, and then nothing more can be seen than before */
  }
  look(eye) {
    const { n, o, s, air, v } = this, ex = Math.floor((eye.x - o[0]) / s), ey = Math.floor((eye.y - o[1]) / s), ez = Math.floor((eye.z - o[2]) / s), X = n[0], XY = n[0] * n[1]; if (ex < 0 || ey < 0 || ez < 0 || ex >= n[0] || ey >= n[1] || ez >= n[2]) { this.all = true; this.at = -1; return; }
    const at = ex + X * (ey + n[1] * ez); if (at === this.at) return; this.at = at; if (this.all = !air[at]) return; // Sight is a share for each cell, taken cell by cell away from the eye. Rows of cells whose two neighbours nearer the eye see nothing are passed over, and what is seen is kept as one bit a cell: a cell of margin all round is then a few words shifted and joined, not 27 writes for each
    v.fill(0); v[at] = 1; const Y = n[1], Z = n[2], w32 = (X + 31) >> 5, B = this.bits ||= new Uint32Array(w32 * Y * Z), B2 = this.bits2 ||= new Uint32Array(B.length), live = this.live ||= new Uint8Array(Y * Z), own = this.own ||= new Uint8Array(this.mips[3].d.length), om = this.mips[3].n, end = X & 31 ? (1 << (X & 31)) - 1 : -1, round = Math.fround; B.fill(0); live.fill(0); own.fill(0); live[ey + Y * ez] = 1; let count = 0;
    for (let sz = 1; sz >= -1; sz -= 2) for (let sy = 1; sy >= -1; sy -= 2) for (let sx = 1; sx >= -1; sx -= 2) { const x0 = sx > 0 ? ex : ex - 1, x1 = sx > 0 ? X : -1;
      for (let z = sz > 0 ? ez : ez - 1, dz = Math.abs(z - ez); z >= 0 && z < Z; z += sz, dz++) for (let y = sy > 0 ? ey : ey - 1, dy = Math.abs(y - ey); y >= 0 && y < Y; y += sy, dy++) {
        const r = y + Y * z, near = dy < 2 && dz < 2; if (!near && !(dy && live[r - sy]) && !(dz && live[r - sz * Y])) continue; const row = X * r, ay = dy ? sy * X : 0, az = dz ? sz * XY : 0, bw = w32 * r, or = om[0] * ((y >> 3) + om[1] * (z >> 3)), st = dy + dz; let last = x0 === ex ? 0 : v[row + ex], any = 0;
        for (let x = x0, dx = x0 === ex ? 0 : 1, q = row + x0; x !== x1; x += sx, dx++, q += sx) {
          if (!air[q]) { last = 0; continue; } let w; if (near && dx < 2) w = last = v[q] = 1; else { w = dx * last + dy * v[q - ay] + dz * v[q - az]; if (w <= 0) { last = 0; continue; } last = v[q] = round(w /= dx + st); } any = 1; if (w < FAINT) continue; count++; B[bw + (x >> 5)] |= 1 << (x & 31); own[(x >> 3) + or] = 1;
        } if (any) live[r] = 1;
      } }
    this.count = count; const D = this.mips[0].d, m1 = this.mips[1], D1 = m1.d, X1 = m1.n[0]; D.fill(0); D1.fill(0);
    for (let r = 0, q = 0; r < Y * Z; r++) for (let i = 0; i < w32; i++, q++) { const b = B[q]; B2[q] = (b | b << 1 | b >>> 1 | (i ? B[q - 1] >>> 31 : 0) | (i < w32 - 1 ? B[q + 1] << 31 : 0)) & (i < w32 - 1 ? -1 : end); }
    for (let z = 0; z < Z; z++) for (let y = 0; y < Y; y++) for (let i = 0, q = w32 * (y + Y * z); i < w32; i++, q++) B[q] = B2[q] | (y ? B2[q - w32] : 0) | (y < Y - 1 ? B2[q + w32] : 0);
    for (let z = 0, W = w32 * Y; z < Z; z++) for (let y = 0; y < Y; y++) { const row = X * (y + Y * z), up = X1 * ((y >> 1) + m1.n[1] * (z >> 1)); for (let i = 0, q = w32 * (y + Y * z); i < w32; i++, q++) {
      let b = B[q] | (z ? B[q - W] : 0) | (z < Z - 1 ? B[q + W] : 0); if (!b) continue; const c = row + i * 32, u = up + i * 16; if (b === -1) { D.fill(1, c, c + 32); D1.fill(1, u, u + 16); continue; } while (b) { const k = 31 - Math.clz32(b & -b); D[c + k] = 1; D1[u + (k >> 1)] = 1; b &= b - 1; }
    } }
    for (let l = 2; l < this.mips.length; l++) { const a = this.mips[l - 1], b = this.mips[l]; b.d.fill(0); let q = 0; for (let z = 0; z < a.n[2]; z++) for (let y = 0; y < a.n[1]; y++) for (let x = 0; x < a.n[0]; x++, q++) if (a.d[q]) b.d[(x >> 1) + b.n[0] * ((y >> 1) + b.n[1] * (z >> 1))] = 1; }
  }
  // Could any of a ball be in view?
  sees(x, y, z, r) { if (this.all) return true; P.x = x; P.y = y; P.z = z; return this.seen(P, r); }
  // The same for a thing with a place. Asked hundreds of times in a frame, so it hands no loose numbers on and makes nothing
  seen(p, r = p.rad) {
    if (this.all) return true; let l = 0; while (l < 4 && this.mips[l].s < r) l++; const m = this.mips[l], s = m.s, n = m.n, o = this.o, X = n[0] - 1, Y = n[1] - 1, Z = n[2] - 1;
    let x0 = Math.floor((p.x - r - o[0]) / s), x1 = Math.floor((p.x + r - o[0]) / s), y0 = Math.floor((p.y - r - o[1]) / s), y1 = Math.floor((p.y + r - o[1]) / s), z0 = Math.floor((p.z - r - o[2]) / s), z1 = Math.floor((p.z + r - o[2]) / s);
    if (x0 < 0) x0 = 0; else if (x0 > X) x0 = X; if (x1 < 0) x1 = 0; else if (x1 > X) x1 = X; if (y0 < 0) y0 = 0; else if (y0 > Y) y0 = Y; if (y1 < 0) y1 = 0; else if (y1 > Y) y1 = Y; if (z0 < 0) z0 = 0; else if (z0 > Z) z0 = Z; if (z1 < 0) z1 = 0; else if (z1 > Z) z1 = Z;
    for (let k = z0; k <= z1; k++) for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (m.d[i + n[0] * (j + n[1] * k)]) return true; return false;
  }
  chunk(x, y, z) { if (this.all) return true; const m = this.mips[3]; return !!this.own[x + m.n[0] * (y + m.n[1] * z)]; }
}

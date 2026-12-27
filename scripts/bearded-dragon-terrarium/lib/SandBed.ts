type Spot = {x: number; z: number};
type Disc = {x: number; z: number; r: number};
export type CellRect = {i0: number; j0: number; i1: number; j1: number};

/** Bounds of the dug surface, relative to the undisturbed sand. */
export const DEEPEST = -.0065, HIGHEST = .0035;
/** Loose dry sand slumps; a gentle limit also keeps a hollow walkable. */
const STEEPEST = .32;
/** One full stroke of a paw: half-axes along and across the stroke, and depth. */
const PAW = {along: .024, across: .018, depth: .002}, HEAP = {along: .034, across: .028};
const REACH = .056;
/** An old hollow is level again after about ten minutes: 300 s decay plus a slow creep. */
const SETTLE = 300, CREEP = .0065 / 6.39, TICK = 2;
const smooth = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);

/** Sand the animal has moved: a height offset on the surface's own grid. */
export class SandBed {
  readonly offset: Float32Array;
  /** 0 packed .. 1 freshly turned; only the picture uses it. */
  readonly loose: Float32Array;
  /** Rises with every change; `dirty` covers the cells changed since the renderer's last `clean()`. */
  version = 0;
  dirty: CellRect | null = null;
  /** Everything that is not level, so an untouched bed costs one comparison. */
  private active: CellRect | null = null;
  /** 0 on fixed ground, rising to 1 a few cells away: stone keeps the sand at its foot. */
  private give: Float32Array;
  private room: Float32Array;
  private next: Float32Array;
  private waited = 0;

  constructor(readonly nx: number, readonly nz: number, readonly x0: number, readonly z0: number, readonly cell: number,
    diggable: (k: number) => boolean, private changed: (rect: CellRect) => void = () => {}) {
    const n = nx * nz, far = this.give = new Float32Array(n);
    this.offset = new Float32Array(n); this.loose = new Float32Array(n);
    this.room = new Float32Array(n); this.next = new Float32Array(n);
    // Distance in cells to fixed ground or the glass, in two sweeps.
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++)
      far[j * nx + i] = diggable(j * nx + i) ? Math.min(i, j, nx - 1 - i, nz - 1 - j) : 0;
    this.sweep(far, {i0: 0, j0: 0, i1: nx - 1, j1: nz - 1}, -1, 1);
    for (let k = 0; k < n; k++) far[k] = smooth((far[k] - 1) * cell / .018);
  }

  /** Signed height of the moved sand: negative in a hollow, positive on spoil. */
  offsetAt(x: number, z: number) {
    const a = this.active;
    if (!a) return 0;
    const fx = Math.min(this.nx - 1.001, Math.max(0, (x - this.x0) / this.cell));
    const fz = Math.min(this.nz - 1.001, Math.max(0, (z - this.z0) / this.cell));
    if (fx <= a.i0 - 1 || fx >= a.i1 + 1 || fz <= a.j0 - 1 || fz >= a.j1 + 1) return 0;
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * this.nx + i, h = this.offset;
    const p = h[k], q = h[k + 1], r = h[k + this.nx], s = h[k + this.nx + 1];
    return p + (q - p) * u + (r - p) * v + (p - q - r + s) * u * v;
  }
  /** Depth below the undisturbed sand: positive in a hollow, negative on spoil. */
  depthAt(x: number, z: number) {return -this.offsetAt(x, z) + 0;}
  /** Goes up whenever a height may have changed. */
  changes = 0;
  /** The renderer has shown everything up to here. */
  clean() {this.dirty = null;}

  /** Roots hold the sand around a plant's foot: nothing within `r` can be dug. */
  pin({x, z, r}: Disc) {this.each({i0: 0, j0: 0, i1: this.nx - 1, j1: this.nz - 1}, (k, px, pz) => {this.give[k] *= this.outside(px, pz, {x, z, r}, .018);});}

  /**
   * One stroke, or the `amount` of it made this tick: takes a shallow oval of
   * sand from `at` and lays the same volume `reach` away along `dir` as a low
   * heap. Nothing under a `keepClear` disc moves. Returns the volume moved (m³).
   */
  scoop(at: Spot, dir: Spot, amount: number, keepClear: readonly Disc[] = [], reach = REACH) {
    const length = Math.hypot(dir.x, dir.z);
    if (!(amount > 0) || !(length > 1e-9)) return 0;
    const dx = dir.x / length, dz = dir.z / length, {nx, offset, next, room} = this;
    amount = Math.min(1, amount); reach = Math.max(.05, reach);
    const heap = {x: at.x + dx * reach, z: at.z + dz * reach}, wide = HEAP.along * 1.9;
    const box = this.rect(Math.min(at.x - PAW.along, heap.x - wide), Math.min(at.z - PAW.along, heap.z - wide),
      Math.max(at.x + PAW.along, heap.x + wide), Math.max(at.z + PAW.along, heap.z + wide));
    if (!box) return 0;
    this.each(box, (k, x, z) => {
      let free = this.give[k];
      for (const d of keepClear) if (free) free *= this.outside(x, z, d, .014);
      room[k] = free; next[k] = offset[k];
    });
    const oval = (c: Spot, x: number, z: number, along: number, across: number) => {
      const a = ((x - c.x) * dx + (z - c.z) * dz) / along, b = ((z - c.z) * dx - (x - c.x) * dz) / across, r = a * a + b * b;
      return r < 1 ? (1 - r) ** 2 : 0;
    };
    // Harder going as the hollow nears the packed layer underneath.
    this.each(box, (k, x, z) => {
      const w = room[k] && oval(at, x, z, PAW.along, PAW.across);
      if (w) next[k] = Math.max(DEEPEST, offset[k] - PAW.depth * amount * w * room[k] * Math.min(1, 1 - offset[k] / DEEPEST));
    });
    this.sweep(next, box, 1, STEEPEST * this.cell, room);
    const taken = -this.settle(box, 1);
    // Sand that finds no room on the first heap (a foot, a full crest) spreads wider.
    let left = taken;
    for (let spread = 1; spread < 2 && left > taken * .02; spread += .3) {
      const weight = (k: number, x: number, z: number) => room[k]
        && oval(heap, x, z, HEAP.along * spread, HEAP.across * spread) * room[k] * Math.min(1, Math.max(0, 1 - offset[k] / HIGHEST));
      let sum = 0;
      this.each(box, (k, x, z) => {sum += weight(k, x, z);});
      if (sum < 1e-6) continue;
      this.each(box, (k, x, z) => {
        const w = weight(k, x, z);
        next[k] = w ? Math.max(offset[k], Math.min(HIGHEST, offset[k] + left * w / sum)) : offset[k];
      });
      this.sweep(next, box, -1, STEEPEST * this.cell, room);
      left -= this.settle(box, -1);
    }
    if (taken) this.touch(box);
    return taken * this.cell ** 2;
  }

  /** Old hollows slump level over about ten minutes, but never under the animal. */
  relax(dt: number, clearOf?: Disc) {
    if (!this.active) {this.waited = 0; return;}
    // Far too slow to see: a step every two seconds is enough.
    this.waited += dt;
    if (this.waited < TICK) return;
    const keep = Math.exp(-this.waited / SETTLE), {offset, loose, nx} = this;
    this.waited = 0;
    const box = this.active, moved = {i0: Infinity, j0: Infinity, i1: -1, j1: -1}, rest = {...moved};
    const grow = (r: CellRect, k: number) => {
      const i = k % nx, j = (k - i) / nx;
      r.i0 = Math.min(r.i0, i); r.i1 = Math.max(r.i1, i); r.j0 = Math.min(r.j0, j); r.j1 = Math.max(r.j1, j);
    };
    this.each(box, (k, x, z) => {
      const o = offset[k], l = loose[k];
      if (!o && !l) return;
      const free = clearOf ? this.outside(x, z, clearOf, .04) : 1;
      if (free) {
        const size = Math.abs(o), left = Math.max(0, (size + CREEP) * keep - CREEP);
        const now = size + (left - size) * free;
        offset[k] = now < 2e-6 ? 0 : Math.sign(o) * now;
        loose[k] = l < .02 ? 0 : l * (1 + (keep * keep - 1) * free);
        grow(moved, k);
      }
      if (offset[k] || loose[k]) grow(rest, k);
    });
    this.active = rest.i1 < 0 ? null : rest; this.changes++;
    if (moved.i1 >= 0) this.mark(moved);
  }

  /** 0 inside the disc and for every cell that a query inside it could read. */
  private outside(x: number, z: number, d: Disc, fade: number) {
    return smooth((Math.hypot(x - d.x, z - d.z) - d.r - this.cell * 1.5) / fade);
  }
  private rect(x0: number, z0: number, x1: number, z1: number): CellRect | null {
    const cells = (v: number, from: number, n: number, up: boolean) =>
      Math.min(n - 1, Math.max(0, up ? Math.ceil((v - from) / this.cell) + 1 : Math.floor((v - from) / this.cell) - 1));
    const r = {i0: cells(x0, this.x0, this.nx, false), j0: cells(z0, this.z0, this.nz, false),
      i1: cells(x1, this.x0, this.nx, true), j1: cells(z1, this.z0, this.nz, true)};
    return r.i1 > r.i0 && r.j1 > r.j0 ? r : null;
  }
  private each(r: CellRect, visit: (k: number, x: number, z: number) => void) {
    for (let j = r.j0; j <= r.j1; j++) for (let i = r.i0; i <= r.i1; i++) visit(j * this.nx + i, this.x0 + i * this.cell, this.z0 + j * this.cell);
  }

  /**
   * Limits the slope to `step` per cell. `sign` 1 fills cells lying too far
   * below a neighbour (fresh digging slumps in); -1 lowers those too far above
   * one. Cells without `room` hold still and shape their neighbours.
   */
  private sweep(h: Float32Array, r: CellRect, sign: number, step: number, room?: Float32Array) {
    const n = this.nx, diagonal = step * Math.SQRT2;
    for (const way of [1, -1]) for (let b = 0; b <= r.j1 - r.j0; b++) for (let a = 0; a <= r.i1 - r.i0; a++) {
      const i = way > 0 ? r.i0 + a : r.i1 - a, j = way > 0 ? r.j0 + b : r.j1 - b, k = j * n + i;
      if (room && !room[k]) continue;
      const before = way > 0 ? i > r.i0 : i < r.i1, after = way > 0 ? i < r.i1 : i > r.i0, up = b > 0, row = k - way * n;
      let v = sign * h[k];
      if (before) v = Math.max(v, sign * h[k - way] - step);
      if (up) v = Math.max(v, sign * h[row] - step);
      if (up && before) v = Math.max(v, sign * h[row - way] - diagonal);
      if (up && after) v = Math.max(v, sign * h[row + way] - diagonal);
      h[k] = sign * v;
    }
  }

  /** Accepts the proposed heights where they really dig (sign 1) or fill (-1); returns the change in cell heights. */
  private settle(r: CellRect, sign: number) {
    const {offset, next, loose} = this;
    let change = 0; this.changes++;
    this.each(r, k => {
      const d = next[k] - offset[k];
      if (d * sign >= 0) return;
      change += d; offset[k] = next[k];
      loose[k] = Math.min(1, loose[k] + Math.abs(d) / .0012);
    });
    return change;
  }

  private touch(r: CellRect) {this.active = union(this.active, r); this.mark(r);}
  private mark(r: CellRect) {
    this.version++;
    this.dirty = union(this.dirty, r);
    this.changed(r);
  }
}

function union(a: CellRect | null, b: CellRect): CellRect {
  return a ? {i0: Math.min(a.i0, b.i0), j0: Math.min(a.j0, b.j0), i1: Math.max(a.i1, b.i1), j1: Math.max(a.j1, b.j1)} : {...b};
}

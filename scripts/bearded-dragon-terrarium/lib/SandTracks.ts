import * as THREE from 'three';
import {tileFbm, tileNoise} from './Textures';

/** Heights are in millimetres here; positions stay in metres. */
const MM = 1000;
/** Side of an update tile. Its five halvings are the mip levels, so a tile owns whole texels in each. */
const TILE = 32, LEVELS = 6;
/** Seconds: a palm keeps three quarters of its depth after five minutes, and each tile is aged once a round. */
const KEEP = 1200, ROUND = 14;
/** Creep that rounds off edges and claw marks before the print itself is gone (mm²/s). */
const CREEP = .0006;
/** The floor of a print and the crest of its rim, whatever is pressed on top of what (mm). */
export const DEEPEST_PRINT = -2.6, HIGHEST_RIM = 1.7;

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
/** Math.hypot guards against overflow and takes several times as long. */
const long = (a: number, b: number) => Math.sqrt(a * a + b * b);
const smooth = (t: number) => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
/** Half floats of -4..4 in steps of a thousandth: looking them up is several times faster than converting. */
const HALVES = Uint16Array.from({length: 8193}, (_, i) => THREE.DataUtils.toHalfFloat((i - 4096) / 1024));

export interface Toe {bx: number; bz: number; tx: number; tz: number; /** Half the width at the base (m). */ r: number}
/** One paw set down on sand, as the skeleton really stands. */
export interface Footfall {
  front: boolean; side: number;
  /** Centre of the palm, and where the fingers point: 0 = +X, positive toward -Z. */
  x: number; z: number; heading: number;
  /** Half-axes of the palm (m). */
  along: number; across: number;
  toes: Toe[];
  /** 1 for a walking step; more for a run or a landing. */
  load: number;
  /** 0..1: how hard the paw drives the sand back, and which way that is. */
  push: number; back: number;
}

export interface Plot {x0: number; z0: number; w: number; d: number}

/** The finest grid worth having (m), or the one that keeps the whole floor within `budget` texels. */
export function trackTexel(plot: {w: number; d: number}, budget: number) {
  return Math.max(.0012, Math.sqrt(plot.w * plot.d / budget));
}

/**
 * The top millimetres of the sand as a picture: wind ripples, unevenness, and
 * the prints, tail grooves and flattened patches the animals leave. A height
 * map over the whole floor from which the ground's shader takes its slopes. It
 * never feeds back into the surface that carries the feet.
 *
 * Red is the height (mm), green how firmly the sand has been pressed. Both are
 * half floats: eight bits would show steps in a slope this gentle.
 */
export class SandTracks {
  readonly nx: number; readonly nz: number;
  readonly texture: THREE.DataTexture;
  /** Metres covered by the texture; a little more than the floor. */
  readonly width: number; readonly depth: number;
  /** The undisturbed relief in micrometres, and what is there now in millimetres. */
  private rest: Int16Array;
  private now: Float32Array;
  private worn: Float32Array;
  private levels: {data: Uint16Array<ArrayBuffer>; width: number; height: number}[] = [];
  /** Same memory as the levels, never given to the renderer, so a region can be copied out of it. */
  private staging: THREE.DataTexture[];
  private tx: number; private tz: number;
  private marked: Uint8Array;
  private dirty: Uint8Array;
  private aged: Float32Array;
  private clock = 0;
  private cursor = 0;
  private owed = 0;
  private waiting = false;
  private scratch = new Float32Array(TILE * TILE * 2);
  /** Texels sent to the graphics processor so far, for measurements. */
  uploaded = 0;

  /** `loose` says where there is sand to mark; `calm` (0..1) where the wind leaves no ripples. */
  constructor(readonly plot: Plot, readonly texel: number, private loose: (x: number, z: number) => boolean = () => true, calm: (x: number, z: number) => number = () => 0) {
    this.tx = Math.ceil(plot.w / texel / TILE); this.tz = Math.ceil(plot.d / texel / TILE);
    this.nx = this.tx * TILE; this.nz = this.tz * TILE;
    this.width = this.nx * texel; this.depth = this.nz * texel;
    const n = this.nx * this.nz, tiles = this.tx * this.tz;
    this.rest = new Int16Array(n); this.now = new Float32Array(n); this.worn = new Float32Array(n);
    this.marked = new Uint8Array(tiles); this.dirty = new Uint8Array(tiles); this.aged = new Float32Array(tiles);
    this.settle(calm);
    for (let l = 0; l < LEVELS; l++) this.levels.push({data: new Uint16Array((n >> 2 * l) * 2), width: this.nx >> l, height: this.nz >> l});
    for (let t = 0; t < tiles; t++) this.encode(t);
    const texture = (data: Uint16Array<ArrayBuffer>, w: number, h: number) => new THREE.DataTexture(data, w, h, THREE.RGFormat, THREE.HalfFloatType);
    this.texture = texture(this.levels[0].data, this.nx, this.nz);
    this.texture.mipmaps = this.levels;
    this.texture.magFilter = THREE.LinearFilter; this.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.texture.anisotropy = 8; this.texture.needsUpdate = true;
    this.staging = this.levels.map(l => texture(l.data, l.width, l.height));
  }

  /** Wind ripples in open patches, and the slight lumpiness of sand that has been lived on. */
  private settle(calm: (x: number, z: number) => number) {
    const {nx, nz, texel, plot} = this, step = 2, w = nx / step + 1, h = nz / step + 1, coarse = new Float32Array(w * h);
    const P = 4096, wide = 8, ww = Math.ceil(w / wide) + 1, wh = Math.ceil(h / wide) + 1, broad = new Float32Array(ww * wh * 2);
    for (let j = 0; j < wh; j++) for (let i = 0; i < ww; i++) {
      const x = plot.x0 + i * step * wide * texel, z = plot.z0 + j * step * wide * texel, k = (j * ww + i) * 2;
      broad[k] = (tileFbm(x * 7 + 90, z * 7 + 90, P, 3, 61) - .5) * 3.4;
      broad[k + 1] = smooth((tileFbm(x * 4.2 + 50, z * 4.2 + 50, P, 2, 67) - .36) / .3) * (1 - clamp(calm(x, z), 0, 1));
    }
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = plot.x0 + i * step * texel, z = plot.z0 + j * step * texel;
      const a = i / wide, b = j / wide, i0 = Math.floor(a), j0 = Math.floor(b), u = a - i0, v = b - j0, k = (j0 * ww + i0) * 2;
      const at = (c: number) => (broad[k + c] * (1 - u) + broad[k + 2 + c] * u) * (1 - v) + (broad[k + ww * 2 + c] * (1 - u) + broad[k + ww * 2 + 2 + c] * u) * v;
      // Ripples lie across the slope of the light; the lee side is the steeper one.
      const phase = (x * .86 + z * .51) / .030 + at(0), s = phase - Math.floor(phase), crest = s < .64 ? smooth(s / .64) : smooth((1 - s) / .36);
      const lumps = tileNoise(x * 42 + 90, z * 42 + 90, P, 71) - .5 + (tileNoise(x * 105 + 90, z * 105 + 90, P, 73) - .5) * .42;
      coarse[j * w + i] = (crest - .5) * 1.7 * at(1) + lumps * 1.25;
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = i / step, b = j / step, i0 = Math.floor(a), j0 = Math.floor(b), u = a - i0, v = b - j0, k = j0 * w + i0;
      const y = (coarse[k] * (1 - u) + coarse[k + 1] * u) * (1 - v) + (coarse[k + w] * (1 - u) + coarse[k + w + 1] * u) * v;
      const n = j * nx + i;
      this.rest[n] = Math.round(y * MM); this.now[n] = this.rest[n] / MM;
    }
  }

  /** Height of the marked sand above its mean level (m), and how firmly it is pressed; for tests and measurements. */
  heightAt(x: number, z: number) {return this.sample(this.now, x, z) / MM;}
  wornAt(x: number, z: number) {return this.sample(this.worn, x, z);}
  /** The same place as the wind left it. */
  restAt(x: number, z: number) {return this.sample(this.rest, x, z) / MM / MM;}
  get markedTiles() {return this.marked.reduce((n, m) => n + m, 0);}
  private sample(a: ArrayLike<number>, x: number, z: number) {
    const fx = clamp((x - this.plot.x0) / this.texel - .5, 0, this.nx - 1.001), fz = clamp((z - this.plot.z0) / this.texel - .5, 0, this.nz - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * this.nx + i;
    return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + this.nx] * (1 - u) + a[k + this.nx + 1] * u) * v;
  }

  /** A paw's print: palm, five toes and their claws, with the displaced sand as a low rim. */
  print(f: Footfall) {
    const depth = (f.front ? 1.3 : 1.65) * f.load, c = Math.cos(f.heading), s = -Math.sin(f.heading);
    const bx = Math.cos(f.back), bz = -Math.sin(f.back), edge = Math.max(.0011, this.texel * 1.1), slip = f.push * .0022;
    const toes = f.toes.map(t => {
      const dx = t.tx - t.bx, dz = t.tz - t.bz, length = Math.hypot(dx, dz) || 1e-6;
      return {...t, dx: dx / length, dz: dz / length, length, mx: (t.tx + t.bx) / 2, mz: (t.tz + t.bz) / 2, half: length / 2 + .0024 + t.r + .0004};
    });
    const reach = Math.max(f.along + slip, f.across, ...toes.map(t => Math.max(Math.hypot(t.tx - f.x, t.tz - f.z) + .003, Math.hypot(t.bx - f.x, t.bz - f.z)))) + .006;
    this.each(f.x - reach, f.z - reach, f.x + reach, f.z + reach, (k, x, z) => {
      const px = x - f.x, pz = z - f.z;
      // The palm slides back a little as it drives, so its print is longer behind.
      let along = px * c + pz * s; const across = pz * c - px * s;
      along += clamp(-along, 0, slip);
      const q = long(along / f.along, across / f.across);
      // Sand has no clean outline: the edge crumbles by a grain or two.
      const rough = (this.crumb(k) - .5) * .0007;
      let near = (q - 1) * Math.min(f.along, f.across) + rough, press = smooth(.5 - near / edge) * (.80 + .16 * Math.min(1, q));
      // A toe matters only where it is the nearest thing, and within the rim's reach (most of the time goes into this).
      const matters = Math.min(Math.max(near, edge * .5), .0078 + edge * .3);
      for (const t of toes) {
        const ex = x - t.mx, ez = z - t.mz, far = matters + t.half;
        if (far < 0 || ex * ex + ez * ez > far * far) continue;
        const ax = x - t.bx, az = z - t.bz, l = clamp(ax * t.dx + az * t.dz, 0, t.length + .0024), u = l / t.length;
        // Broad at the pad, narrow at the tip, then the claw's own point.
        const claw = Math.max(0, l - t.length), r = claw ? Math.max(.0002, t.r * .5 - claw * .28) : t.r * (1 - .32 * u * u);
        const d = long(ax - t.dx * l, az - t.dz * l) - r + rough;
        near = Math.min(near, d);
        press = Math.max(press, smooth(.5 - d / edge) * (claw ? 1.12 : .72 + .34 * u * u));
      }
      const cover = Math.min(1, press * 1.7);
      // Whatever was here is squeezed flat beneath the paw; beside it, the loose sand gives.
      let y = this.now[k] * (1 - cover * .82) - press * depth;
      const out = Math.max(0, near - edge * .3) / .0013;
      if (out < 6) {
        const far = long(px, pz) || 1, behind = Math.max(0, (px * bx + pz * bz) / far);
        const swell = out * Math.exp(1 - out) * depth * (.24 + .62 * f.push * behind * behind);
        y += swell * (.7 + .6 * this.crumb(k)) * (1 - cover);
      }
      this.set(k, y, Math.max(this.worn[k] * (1 - cover), cover * .85));
    });
  }

  /** A tail or a belly's edge dragged from `a` to `b`: a shallow rounded groove of half-width `r` with low shoulders. */
  drag(ax: number, az: number, bx: number, bz: number, r: number, depth: number) {
    const dx = bx - ax, dz = bz - az, length = Math.hypot(dx, dz), ux = length ? dx / length : 0, uz = length ? dz / length : 0, out = r * 1.9 + this.texel;
    const wide = Math.max(r, this.texel * .9);
    this.each(Math.min(ax, bx) - out, Math.min(az, bz) - out, Math.max(ax, bx) + out, Math.max(az, bz) + out, (k, x, z) => {
      const reach = (x - ax) * ux + (z - az) * uz, l = clamp(reach, 0, length), q = Math.hypot(x - ax - ux * l, z - az - uz * l) / wide;
      if (q < 1) {
        const goal = -depth * (1 - q * q) + this.rest[k] / MM * .6, give = .75 * smooth((1 - q) * 3);
        this.set(k, this.now[k] + (goal - this.now[k]) * give, Math.max(this.worn[k] * (1 - give), .5 * (1 - q * q)));
      } else if (q < 1.9 && l === reach) {
        // Pushed aside, not back over the groove behind the tip.
        const shoulder = this.rest[k] / MM * .8 + depth * .26 * Math.sin((q - 1) / .9 * Math.PI) * (.6 + .8 * this.crumb(k));
        if (shoulder > this.now[k]) this.set(k, this.now[k] + (shoulder - this.now[k]) * .5, this.worn[k]);
      }
    });
  }

  /** The smooth hollow where a belly lies; `amount` of it is pressed in now. */
  flatten(x: number, z: number, heading: number, along: number, across: number, depth: number, amount: number) {
    const c = Math.cos(heading), s = -Math.sin(heading), reach = Math.max(along, across) * 1.25;
    this.each(x - reach, z - reach, x + reach, z + reach, (k, px, pz) => {
      const a = (px - x) * c + (pz - z) * s, b = (pz - z) * c - (px - x) * s, q = Math.hypot(a / along, b / across);
      if (q < 1.05) {
        const give = amount * smooth((1.05 - q) / .3), goal = -depth * (1 - .5 * q * q) + this.rest[k] / MM * .12;
        if (give) this.set(k, this.now[k] + (goal - this.now[k]) * give, this.worn[k] + (.6 - this.worn[k]) * give);
      } else if (q < 1.25) {
        const shoulder = this.rest[k] / MM * .8 + depth * .3 * Math.sin((q - 1.05) / .2 * Math.PI) * (.6 + .8 * this.crumb(k));
        if (shoulder > this.now[k]) this.set(k, this.now[k] + (shoulder - this.now[k]) * amount * .5, this.worn[k]);
      }
    });
  }

  /** A cricket's foot, or a grain that fell: a speck. */
  speck(x: number, z: number, r: number, depth: number) {
    const reach = r + this.texel;
    this.each(x - reach, z - reach, x + reach, z + reach, (k, px, pz) => {
      const w = 1 - Math.hypot(px - x, pz - z) / reach;
      if (w > 0) this.set(k, Math.min(this.now[k], this.now[k] - depth * w), this.worn[k]);
    });
  }

  /** Dug or thrown sand: old marks are gone and loose crumbs lie there instead. `share` gives 0..1 at a point. */
  turnOver(x0: number, z0: number, x1: number, z1: number, share: (x: number, z: number) => number) {
    this.each(x0, z0, x1, z1, (k, x, z) => {
      const give = clamp(share(x, z), 0, 1);
      if (give > .01) this.set(k, this.now[k] + ((this.crumb(k) - .5) * 1.1 - this.now[k]) * give, this.worn[k] * (1 - give));
    });
  }

  /** Time softens every mark: the depth goes slowly, the edges a little sooner. */
  relax(dt: number) {
    this.clock += dt;
    const tiles = this.marked.length;
    this.owed = Math.min(tiles, this.owed + tiles * dt / ROUND);
    for (; this.owed >= 1; this.owed--) {
      const t = this.cursor; this.cursor = (t + 1) % tiles;
      if (this.marked[t]) this.age(t);
    }
  }

  /** So many seconds go by at once: what `relax` does to every mark in that time, in a few coarse rounds. */
  pass(seconds: number) {
    const rounds = Math.max(1, Math.ceil(4 * CREEP * seconds / (this.texel * MM) ** 2 / .8));
    for (let r = 0; r < rounds; r++) {
      this.clock += seconds / rounds;
      for (let t = 0; t < this.marked.length; t++) if (this.marked[t]) this.age(t, .8);
    }
  }

  private age(t: number, cap = .2) {
    const {nx, nz, now, rest, worn} = this, elapsed = this.clock - this.aged[t], keep = Math.exp(-elapsed / KEEP);
    const creep = Math.min(cap, 4 * CREEP * elapsed / (this.texel * MM) ** 2), i0 = t % this.tx * TILE, j0 = Math.floor(t / this.tx) * TILE;
    this.aged[t] = this.clock;
    let most = 0;
    for (let j = j0; j < j0 + TILE; j++) for (let i = i0; i < i0 + TILE; i++) {
      const k = j * nx + i, y = rest[k] / MM, d = now[k] - y;
      const l = i ? k - 1 : k, r = i < nx - 1 ? k + 1 : k, u = j ? k - nx : k, v = j < nz - 1 ? k + nx : k;
      const mean = (now[l] - rest[l] / MM + now[r] - rest[r] / MM + now[u] - rest[u] / MM + now[v] - rest[v] / MM) / 4;
      const left = (d + (mean - d) * creep) * keep;
      now[k] = y + left; worn[k] *= keep;
      most = Math.max(most, Math.abs(left), worn[k] * .5);
    }
    if (most < .02) {
      for (let j = j0; j < j0 + TILE; j++) for (let i = i0; i < i0 + TILE; i++) {const k = j * nx + i; now[k] = rest[k] / MM; worn[k] = 0;}
      this.marked[t] = 0;
    }
    this.dirty[t] = 1; this.waiting = true;
  }

  /** Repeatable unevenness of single crumbs, 0..1. */
  private crumb(k: number) {
    const h = Math.imul(k ^ (k >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  private each(x0: number, z0: number, x1: number, z1: number, visit: (k: number, x: number, z: number) => void) {
    const {texel, plot, nx, nz} = this;
    const i0 = Math.max(0, Math.floor((x0 - plot.x0) / texel - .5)), i1 = Math.min(nx - 1, Math.ceil((x1 - plot.x0) / texel - .5));
    const j0 = Math.max(0, Math.floor((z0 - plot.z0) / texel - .5)), j1 = Math.min(nz - 1, Math.ceil((z1 - plot.z0) / texel - .5));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = plot.x0 + (i + .5) * texel, z = plot.z0 + (j + .5) * texel;
      if (this.loose(x, z)) visit(j * nx + i, x, z);
    }
  }

  private set(k: number, height: number, worn: number) {
    height = clamp(height, DEEPEST_PRINT, HIGHEST_RIM);
    if (Math.abs(height - this.now[k]) < .004 && Math.abs(worn - this.worn[k]) < .01) return;
    this.now[k] = height; this.worn[k] = worn;
    const i = k % this.nx, t = Math.floor((k - i) / this.nx / TILE) * this.tx + Math.floor(i / TILE);
    if (!this.marked[t]) {this.marked[t] = 1; this.aged[t] = this.clock;}
    this.dirty[t] = 1; this.waiting = true;
  }

  /** Half floats of one tile, with its own part of every smaller level. */
  private encode(t: number) {
    const {now, worn, nx, scratch: s} = this, half = (v: number) => HALVES[Math.round(v * 1024) + 4096], i0 = t % this.tx * TILE, j0 = Math.floor(t / this.tx) * TILE;
    for (let j = 0, n = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) {const k = (j0 + j) * nx + i0 + i; s[n++] = now[k]; s[n++] = worn[k];}
    for (let l = 0, size = TILE; l < LEVELS; l++, size >>= 1) {
      const {data, width} = this.levels[l];
      for (let j = 0, n = 0; j < size; j++) for (let i = 0, o = (((j0 >> l) + j) * width + (i0 >> l)) * 2; i < size; i++) {data[o++] = half(s[n++]); data[o++] = half(s[n++]);}
      for (let j = 0, n = 0; j < size; j += 2) for (let i = 0; i < size; i += 2) for (let c = 0; c < 2; c++) {
        const k = (j * size + i) * 2 + c;
        s[n++] = (s[k] + s[k + 2] + s[k + size * 2] + s[k + size * 2 + 2]) / 4;
      }
    }
  }

  /** Changed regions since the last call, as few rectangles of whole tiles. */
  takeDirty() {
    const {tx, tz, dirty} = this, runs: {i0: number; i1: number; j0: number; j1: number}[] = [];
    if (!this.waiting) return runs;
    this.waiting = false;
    for (let j = 0; j < tz; j++) for (let i = 0; i < tx; i++) {
      if (!dirty[j * tx + i]) continue;
      const i0 = i;
      for (; i < tx && dirty[j * tx + i]; i++) {dirty[j * tx + i] = 0; this.encode(j * tx + i);}
      const above = runs.find(r => r.j1 === j && r.i0 === i0 && r.i1 === i);
      if (above) above.j1++;
      else runs.push({i0, i1: i, j0: j, j1: j + 1});
    }
    return runs;
  }

  /** Sends only what changed. A lost context needs no help: the whole texture is uploaded from the same memory. */
  upload(renderer: Pick<THREE.WebGLRenderer, 'copyTextureToTexture'>) {
    const from = new THREE.Box2(), to = new THREE.Vector2();
    for (const r of this.takeDirty()) for (let l = 0; l < LEVELS; l++) {
      const size = TILE >> l;
      from.min.set(r.i0 * size, r.j0 * size); from.max.set(r.i1 * size, r.j1 * size);
      renderer.copyTextureToTexture(this.staging[l], this.texture, from, to.copy(from.min), 0, l);
      this.uploaded += (r.i1 - r.i0) * (r.j1 - r.j0) * size * size;
    }
  }
}

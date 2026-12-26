import * as THREE from 'three';
import type {Surface} from './Surface';
import {SurfaceKind} from './Surface';
import {TANK} from './Case';

const CELL = .0125, W = Math.floor((TANK.w - .024) / CELL), D = Math.floor((TANK.d - .024) / CELL);
const X0 = -W * CELL / 2, Z0 = -D * CELL / 2;
/** What a roach finds at a place on the sand: room to run, no way through, a roof above it, or one that nearly rests on its back. */
const OPEN = 1, SHUT = 2, COVER = 3, NOOK = 4; // (0: not yet looked at)
const p = new THREE.Vector3(), maps = new WeakMap<Surface, Crannies>();

/**
 * Where something 8 mm high can go, on the sand and beneath wood and stone,
 * and where it finds a roof. Looked at a few places per step, so that nothing
 * halts, and looked at again as long as a roach is about: things are put into the
 * case and taken out.
 */
export class Crannies {
  private grid = new Uint8Array(W * D);
  private next = 0;
  /** Everything has been looked at once. */
  ready = false;
  static of(surface: Surface) {let m = maps.get(surface); if (!m) maps.set(surface, m = new Crannies(surface)); return m;}
  private constructor(private surface: Surface) {}

  look(dt: number) {
    for (let n = Math.ceil((this.ready ? 1500 : 33000) * dt); n > 0; n--) {
      this.grid[this.next] = this.judge(this.next); if (++this.next === W * D) {this.next = 0; this.ready = true;}
    }
  }
  private judge(i: number) {
    const {surface} = this, x = this.x(i), z = this.z(i), solids = surface.tailContacts, g = surface.groundAt(x, z);
    if (surface.kindAt(x, z) === SurfaceKind.Water || solids.overlapsSolid(p.set(x, g + .0095, z), .0085)) return SHUT;
    if (solids.overlapsSolid(p.set(x, g + .0195, z), .009)) return NOOK;
    for (const h of [.03, .045, .06]) if (solids.overlapsSolid(p.set(x, g + h, z), .009)) return COVER;
    return OPEN;
  }
  private x(i: number) {return X0 + (i % W + .5) * CELL;}
  private z(i: number) {return Z0 + (Math.floor(i / W) + .5) * CELL;}
  private index(x: number, z: number) {const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL); return i < 0 || j < 0 || i >= W || j >= D ? -1 : j * W + i;}
  private at(x: number, z: number) {const i = this.index(x, z); return i < 0 ? SHUT : this.grid[i] || (this.grid[i] = this.judge(i));}
  passable(x: number, z: number) {return this.at(x, z) !== SHUT;}
  covered(x: number, z: number) {return this.at(x, z) >= COVER;}
  /** How good a place is to hide in, 0 to 1: best where the roof is low and goes on all round, so that nothing of a roach looks out. */
  shelter(x: number, z: number) {
    const here = this.at(x, z); if (here < COVER) return 0;
    for (let k = 0; k < 12; k++) if (this.at(x + Math.cos(k * Math.PI / 6) * .023, z + Math.sin(k * Math.PI / 6) * .023) === OPEN) return .2;
    return here === NOOK ? 1 : .6;
  }

  /**
   * The way to the nearest place that `wanted` accepts (0: not at all; else the
   * smaller the better, as metres added to the way), keeping to walls and stones
   * and away from `foe`. Null if there is none, or not all has been looked at.
   */
  route(x: number, z: number, wanted: (x: number, z: number, covered: boolean) => number, foe: THREE.Vector3 | null): THREE.Vector2[] | null {
    if (!this.ready) return null;
    const {grid} = this, start = this.nearest(x, z); if (start < 0) return null;
    const cost = new Float32Array(W * D).fill(Infinity), from = new Int32Array(W * D).fill(-1), done = new Uint8Array(W * D), rows: number[][] = [], step = .2;
    const put = (i: number, c: number) => {(rows[Math.floor(c / step)] ??= []).push(i);};
    let best = -1, least = Infinity; cost[start] = 0; put(start, 0);
    // (Costs are in cells; rows of like cost are taken in turn.)
    for (let r = 0; r < rows.length && r * step < least; r++) for (let k = 0; k < (rows[r]?.length ?? 0); k++) {
      const i = rows[r][k]; if (done[i]) continue; done[i] = 1;
      const cx = i % W, cz = Math.floor(i / W), extra = wanted(this.x(i), this.z(i), grid[i] >= COVER);
      if (extra > 0 && cost[i] + extra / CELL < least) {least = cost[i] + extra / CELL; best = i;}
      for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
        const nx = cx + dx, nz = cz + dz, n = nz * W + nx; if (!dx && !dz || nx < 0 || nz < 0 || nx >= W || nz >= D || done[n] || grid[n] === SHUT) continue;
        if (dx && dz && (grid[cz * W + nx] === SHUT || grid[nz * W + cx] === SHUT)) continue;
        const edge = nx < 2 || nz < 2 || nx > W - 3 || nz > D - 3 || grid[n - 1] === SHUT || grid[n + 1] === SHUT || grid[n - W] === SHUT || grid[n + W] === SHUT;
        let c = Math.hypot(dx, dz) * (edge || grid[n] >= COVER ? 1 : 1.5);
        if (foe) {const f = Math.hypot(this.x(n) - foe.x, this.z(n) - foe.z); if (f < .16) c *= 1 + (.16 - f) * 60;}
        c += cost[i]; if (c < cost[n]) {cost[n] = c; from[n] = i; put(n, c);}
      }
    }
    if (best < 0) return null;
    const way: THREE.Vector2[] = []; for (let i = best; i >= 0; i = from[i]) way.push(new THREE.Vector2(this.x(i), this.z(i)));
    return way.reverse();
  }
  private nearest(x: number, z: number) {
    const i = this.index(x, z); if (i >= 0 && this.grid[i] !== SHUT) return i;
    for (let r = 1; r < 6; r++) for (let k = 0; k < r * 8; k++) {const a = k / (r * 8) * Math.PI * 2, n = this.index(x + Math.cos(a) * r * CELL, z + Math.sin(a) * r * CELL); if (n >= 0 && this.grid[n] !== SHUT) return n;}
    return -1;
  }
}

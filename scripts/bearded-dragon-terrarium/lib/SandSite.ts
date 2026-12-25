import * as THREE from 'three';
import {TANK} from './Case';
import {groundHeight, poolDistance, POOL} from './Ground';
import {tileFbm} from './Textures';
import type {Surface} from './Surface';

const CELL = .008;
/** Sand drifts against anything that stands in it: this far out, and this high (m). */
const DRIFT = .020, BANK = .0042;

/** Something that is only seen and never touched, but stands in the sand like the stones: an upright oval. */
export interface Stand {x: number; z: number; rx: number; rz: number}

/** What the place does to the sand: how near stone, wood or glass stands, where the water keeps it damp, and its natural patches. */
export class SandSite {
  readonly nx = Math.ceil(TANK.w / CELL); readonly nz = Math.ceil(TANK.d / CELL);
  readonly texture: THREE.DataTexture;
  /** Metres to the nearest thing standing in the sand. */
  private away: Float32Array;

  constructor(surface: Surface, stands: readonly Stand[] = []) {
    const {nx, nz} = this, away = this.away = new Float32Array(nx * nz).fill(1), p = new THREE.Vector3();
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const [x, z] = this.at(i, j);
      // Only where something stands or hangs over the sand can it also stand in it.
      if (surface.topAt(x, z) > groundHeight(x, z) + .0015 && surface.tailContacts.overlapsSolid(p.set(x, groundHeight(x, z) + .003, z), .0035)) away[j * nx + i] = 0;
    }
    for (const s of stands) for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const [x, z] = this.at(i, j), q = Math.hypot((x - s.x) / s.rx, (z - s.z) / s.rz);
      away[j * nx + i] = Math.min(away[j * nx + i], Math.max(0, q - 1) * Math.min(s.rx, s.rz));
    }
    // Chamfer distances, there and back.
    for (const way of [1, -1]) for (let b = 0; b < nz; b++) for (let a = 0; a < nx; a++) {
      const i = way > 0 ? a : nx - 1 - a, j = way > 0 ? b : nz - 1 - b, k = j * nx + i;
      for (const [di, dj, d] of [[-1, 0, 1], [0, -1, 1], [-1, -1, Math.SQRT2], [1, -1, Math.SQRT2]]) {
        const u = i + di * way, v = j + dj * way;
        if (u >= 0 && v >= 0 && u < nx && v < nz) away[k] = Math.min(away[k], away[v * nx + u] + d * CELL);
      }
    }
    const data = new Uint8Array(nx * nz * 4), byte = (v: number) => Math.round(THREE.MathUtils.clamp(v, 0, 1) * 255);
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const [x, z] = this.at(i, j), k = j * nx + i, edge = tileFbm(x * 40 + 90, z * 40 + 90, 4096, 2, 83) - .5;
      // Capillary damp from splashes and drinking; its margin is ragged and clears the bowl's overhanging rim.
      const wet = poolDistance(x, z) * Math.min(POOL.rx, POOL.rz);
      data[k * 4] = byte(1 - THREE.MathUtils.smoothstep(wet + edge * .05, .022, .066));
      data[k * 4 + 1] = byte(1 - away[k] / .03);
      data[k * 4 + 2] = byte((tileFbm(x * 5 + 90, z * 5 + 90, 4096, 4, 41) - .5) * 2.1 + .5);
      data[k * 4 + 3] = byte((tileFbm(x * 8 + 90, z * 8 + 90, 4096, 3, 47) - .5) * 2.1 + .5);
    }
    this.texture = new THREE.DataTexture(data, nx, nz);
    this.texture.magFilter = this.texture.minFilter = THREE.LinearFilter; this.texture.needsUpdate = true;
  }

  private at(i: number, j: number) {return [(i + .5) * CELL - TANK.w / 2, (j + .5) * CELL - TANK.d / 2] as const;}
  get width() {return this.nx * CELL;}
  get depth() {return this.nz * CELL;}

  /** Metres to the nearest stone or wood standing in the sand. */
  distance(x: number, z: number) {
    const {nx, nz, away: a} = this, fx = THREE.MathUtils.clamp((x + TANK.w / 2) / CELL - .5, 0, nx - 1.001), fz = THREE.MathUtils.clamp((z + TANK.d / 2) / CELL - .5, 0, nz - 1.001);
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, k = j * nx + i;
    return (a[k] * (1 - u) + a[k + 1] * u) * (1 - v) + (a[k + nx] * (1 - u) + a[k + nx + 1] * u) * v;
  }
  /** Height of the drift there (m). */
  bank(x: number, z: number) {return drift(this.distance(x, z));}
}

/** Height of the sand gathered `distance` metres from something it has blown against. */
export function drift(distance: number) {
  const t = 1 - Math.min(1, Math.max(0, distance / DRIFT));
  return BANK * t * t;
}

import * as THREE from 'three';
import {computeBoundsTree, acceleratedRaycast, type MeshBVH} from 'three-mesh-bvh';
import {TANK} from './Case';
import {poolDistance, groundHeight, MAX_GROUND_HEIGHT, CAVE} from './Ground';
import {TailContacts} from './TailContacts';
import {MeshQueries} from './MeshQueries';
import {SandBed, HIGHEST, type CellRect} from './SandBed';

declare module 'three' {
  interface BufferGeometry {computeBoundsTree: typeof computeBoundsTree}
}
THREE.BufferGeometry.prototype.computeBoundsTree = computeBoundsTree;
THREE.Mesh.prototype.raycast = acceleratedRaycast;

const UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0);
/** Remembered answers of `below`: so many sets (a power of two) of four, and the numbers in each. */
const SETS = 1 << 13, WAYS = 4, ANSWER = 9;
/** Cells of the plan a solid is looked up in (m). */
const PLAN = .004;

/** Hardscape as `cast` sees it: vertical rays in the mesh's own frame. */
class Hardscape {
  private queries: MeshQueries;
  private inverse: THREE.Matrix4;
  private normalMatrix: THREE.Matrix3;
  private up: THREE.Vector3;
  private down: THREE.Vector3;
  private stretch: number;
  private cull: boolean;
  private origin = new THREE.Vector3();
  /** Its faces by where they lie as seen from above: a vertical ray can only meet those of one cell. Made when the first ray is cast. */
  private plan?: {start: Int32Array; list: Int32Array; nx: number; nz: number};
  constructor(private mesh: THREE.Mesh, readonly box: THREE.Box3) {
    this.queries = new MeshQueries(mesh.geometry.boundsTree as MeshBVH, mesh.geometry);
    this.inverse = mesh.matrixWorld.clone().invert();
    this.normalMatrix = new THREE.Matrix3().getNormalMatrix(mesh.matrixWorld);
    this.up = UP.clone().transformDirection(this.inverse); this.down = DOWN.clone().transformDirection(this.inverse);
    this.stretch = this.down.clone().multiply(new THREE.Vector3().setFromMatrixScale(mesh.matrixWorld)).length();
    this.cull = (mesh.material as THREE.Material).side === THREE.FrontSide;
  }
  /** Height where a vertical ray from (x, y, z) first meets the mesh, with the outward normal there; -Infinity for a miss. */
  hit(x: number, y: number, z: number, upward: boolean, far: number, normal: THREE.Vector3) {
    const q = this.queries, {min, max} = this.box, plan = this.plan ??= (() => {
      const nx = Math.ceil((max.x - min.x) / PLAN) + 1, nz = Math.ceil((max.z - min.z) / PLAN) + 1;
      return {...q.plan(this.mesh.matrixWorld, min.x, min.z, nx, nz, PLAN), nx, nz};
    })();
    if (x < min.x || x > max.x || z < min.z || z > max.z) return -Infinity;
    const at = Math.min(plan.nx - 1, Math.floor((x - min.x) / PLAN)) + plan.nx * Math.min(plan.nz - 1, Math.floor((z - min.z) / PLAN)), from = plan.start[at], to = plan.start[at + 1];
    if (from === to || !q.raycastAmong(plan.list, from, to, this.origin.set(x, y, z).applyMatrix4(this.inverse), upward ? this.up : this.down, far / this.stretch, this.cull)) return -Infinity;
    q.normal(normal).applyNormalMatrix(this.normalMatrix);
    return this.origin.set(q.x, q.y, q.z).applyMatrix4(this.mesh.matrixWorld).y;
  }
}

export const enum SurfaceKind {Ground = 0, Rock = 1, Wood = 2, Water = 3, Cave = 4}

/** What a solid covers where it stands: its place on the grid, and per cell its height and the normal there. */
interface Fitting {box: THREE.Box3; own: Hardscape; tail: ReturnType<TailContacts['fit']>; cells: Map<number, [number, number, number, number]>; i0: number; j0: number; i1: number; j1: number}

/** That, while it is being worked out. */
export class Fit {
  private done?: Fitting;
  constructor(private work: Generator<void, Fitting>) {}
  /** Goes on with it for `n` small pieces. */
  go(n: number) {for (let i = 0; i < n && !this.done; i++) {const s = this.work.next(); if (s.done) this.done = s.value;}}
  all() {while (!this.done) this.go(1); return this.done;}
}

/**
 * The surfaces inside the case, sampled on a grid by casting rays onto the
 * ground and hardscape. `height` is the floor something can stand on (under a
 * rock roof, the cave floor); `top` is what the sky sees (rain, clouds, the
 * camera). Used for planting, by the lizard's feet and by the weather.
 */
export class Surface {
  readonly tailContacts: TailContacts;
  /** Sand the animal has dug or piled up; heights and normals below follow it. */
  readonly sand: SandBed;
  readonly nx: number;
  readonly nz: number;
  readonly height: Float32Array;
  readonly top: Float32Array;
  /** 1 under a roof of rock (the cave), else 0. */
  readonly roof: Uint8Array;
  readonly normal: Float32Array;
  readonly kind: Uint8Array;
  readonly x0 = -TANK.w / 2 + 0.002;
  readonly z0 = -TANK.d / 2 + 0.002;
  readonly cell: number;
  private baseHeight: Float32Array;
  private baseNormal: Float32Array;
  private ray = new THREE.Raycaster();
  private sight = new THREE.Raycaster();
  private meshes: {mesh: THREE.Mesh; kind: SurfaceKind; box: THREE.Box3}[];
  private hardscape: Hardscape[];
  /** Per remembered answer of `below`: the question (x, z, fromY), the bare ground there, the ground at the time, then height and normal. */
  private answers = new Float64Array(SETS * WAYS * ANSWER).fill(NaN);
  private turn = 0;
  private question = new Float64Array(3);
  private questionBits = new Int32Array(this.question.buffer);
  private groundThere = 0;
  private hardNormal = new THREE.Vector3();
  private hitNormal = new THREE.Vector3();

  constructor(ground: THREE.Mesh, hard: {mesh: THREE.Mesh; kind: SurfaceKind}[], cell = 0.004) {
    this.cell = cell;
    this.nx = Math.floor((TANK.w - 0.004) / cell) + 1;
    this.nz = Math.floor((TANK.d - 0.004) / cell) + 1;
    this.height = new Float32Array(this.nx * this.nz);
    this.top = new Float32Array(this.nx * this.nz);
    this.roof = new Uint8Array(this.nx * this.nz);
    this.normal = new Float32Array(this.nx * this.nz * 3);
    this.kind = new Uint8Array(this.nx * this.nz);
    for (const h of hard) {
      h.mesh.updateMatrixWorld(true);
      if (!h.mesh.geometry.boundsTree) h.mesh.geometry.computeBoundsTree();
    }
    this.meshes = hard.map(h=>({...h,box:new THREE.Box3().setFromObject(h.mesh)}));
    this.hardscape = this.meshes.map(h => new Hardscape(h.mesh, h.box));
    (this.ray as any).firstHitOnly = true;
    const boxes = hard.map((h) => new THREE.Box3().setFromObject(h.mesh));
    const o = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
    const nm = new THREE.Matrix3();
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) {
      const x = this.x0 + i * cell, z = this.z0 + j * cell;
      const k = j * this.nx + i;
      let y = groundHeight(x, z);
      let kind = poolDistance(x, z) < 0 ? SurfaceKind.Water : SurfaceKind.Ground;
      const e = 0.002;
      let n = new THREE.Vector3(groundHeight(x - e, z) - groundHeight(x + e, z), 2 * e, groundHeight(x, z - e) - groundHeight(x, z + e)).normalize();
      for (let m = 0; m < hard.length; m++) {
        const b = boxes[m];
        if (x < b.min.x || x > b.max.x || z < b.min.z || z > b.max.z || b.max.y < y) continue;
        o.set(x, b.max.y + 0.01, z);
        this.ray.set(o, down);
        const hit = this.ray.intersectObject(hard[m].mesh, false)[0];
        if (hit && hit.point.y > y) {
          y = hit.point.y;
          kind = hard[m].kind;
          nm.getNormalMatrix(hard[m].mesh.matrixWorld);
          n = hit.face!.normal.clone().applyMatrix3(nm).normalize();
          if (n.y < 0) n.negate();
        }
      }
      this.height[k] = y;
      this.top[k] = y;
      this.normal.set([n.x, n.y, n.z], k * 3);
      this.kind[k] = kind;
    }
    this.findCave();
    this.baseHeight = this.height.slice(); this.baseNormal = this.normal.slice();
    this.sand = new SandBed(this.nx, this.nz, this.x0, this.z0, cell, k => this.kind[k] === SurfaceKind.Ground, r => this.followSand(r));
    this.tailContacts = new TailContacts(hard.map(h => h.mesh), (x, z) => this.groundAt(x, z), MAX_GROUND_HEIGHT + HIGHEST);
    void ground;
  }

  /**
   * Under the cave's roof a ray from above meets the rock, not the floor. Where
   * a ray cast up from just above the ground meets a ceiling with room beneath
   * it, the floor is the ground and the cell is sheltered.
   */
  private findCave() {
    const up = new THREE.Vector3(0, 1, 0), o = new THREE.Vector3();
    const x0 = CAVE.x - CAVE.rx - 0.03, x1 = CAVE.x + CAVE.rx + 0.03;
    const z0 = CAVE.z - CAVE.rz - 0.03, z1 = CAVE.mouth.z + CAVE.mouth.rz + 0.03;
    const e = 0.002;
    for (let j = 0; j < this.nz; j++) for (let i = 0; i < this.nx; i++) {
      const x = this.x0 + i * this.cell, z = this.z0 + j * this.cell;
      // Keep the warm ledge as a top surface; only the cool hide is entered below.
      if (x < x0 || x > x1 || z < z0 || z > z1) continue;
      const g = groundHeight(x, z);
      o.set(x, g + 0.004, z);
      this.ray.set(o, up);
      this.ray.far = 0.19;
      let ceiling = Infinity;
      for (const h of this.meshes) {
        // only rock makes a cave roof: the log's end overhangs the ground nearby,
        // but nothing can walk under it
        if (h.kind === SurfaceKind.Wood) continue;
        const hit = this.ray.intersectObject(h.mesh, false)[0];
        if (hit && hit.point.y < ceiling) ceiling = hit.point.y;
      }
      this.ray.far = Infinity;
      if (!Number.isFinite(ceiling)) continue;
      const k = j * this.nx + i;
      this.roof[k] = 1;
      // too low to crawl under: leave it as rock
      if (ceiling - g < 0.026) continue;
      this.height[k] = g;
      this.kind[k] = SurfaceKind.Cave;
      const n = new THREE.Vector3(groundHeight(x - e, z) - groundHeight(x + e, z), 2 * e, groundHeight(x, z - e) - groundHeight(x, z + e)).normalize();
      this.normal.set([n.x, n.y, n.z], k * 3);
    }
  }

  /** Exact sand level, dug or not, ignoring any stone or wood above it. */
  groundAt(x: number, z: number) {return groundHeight(x, z) + this.sand.offsetAt(x, z);}

  private followSand(r: CellRect) {
    const {nx, nz, cell, height, normal, baseNormal: b, sand: {offset}} = this;
    for (let j = Math.max(1, r.j0 - 1); j <= Math.min(nz - 2, r.j1 + 1); j++) for (let i = Math.max(1, r.i0 - 1); i <= Math.min(nx - 2, r.i1 + 1); i++) {
      const k = j * nx + i, n = k * 3;
      if (this.kind[k] !== SurfaceKind.Ground) continue;
      height[k] = this.top[k] = this.baseHeight[k] + offset[k];
      // The slopes of the bed and of the ground beneath it add up.
      const sx = (offset[k - 1] - offset[k + 1]) / (2 * cell), sz = (offset[k - nx] - offset[k + nx]) / (2 * cell);
      if (!sx && !sz) {normal[n] = b[n]; normal[n + 1] = b[n + 1]; normal[n + 2] = b[n + 2]; continue;}
      const x = b[n] / b[n + 1] + sx, z = b[n + 2] / b[n + 1] + sz, l = Math.hypot(x, 1, z);
      normal[n] = x / l; normal[n + 1] = 1 / l; normal[n + 2] = z / l;
    }
  }

  /** What a solid will cover where it stands now (`matrixWorld`), for `place`: worked out a little at a time, or all at once when it is needed. */
  fitting(mesh: THREE.Mesh) {return new Fit(this.fit(mesh));}

  private changes = 0;
  /** The same number: nothing a foot can stand on or run into has changed since. */
  get version() {return this.tailContacts.sunk ? undefined : this.changes * 1e6 + this.sand.changes;}

  /** Things put in for a while: the cells each one covers, with its height and normal there. */
  private visiting = new Map<THREE.Mesh, Fitting & {kind: SurfaceKind}>();
  /** The ground as it is without any of them, for every cell that one of them covers: height, top, bare height, kind and the two normals. */
  private bare = new Map<number, number[]>();

  private *fit(mesh: THREE.Mesh): Generator<void, Fitting> {
    mesh.updateMatrixWorld(true);
    if (!mesh.geometry.boundsTree) {mesh.geometry.computeBoundsTree(); yield;}
    const box = new THREE.Box3().setFromObject(mesh), {nx, nz, cell} = this, n = new THREE.Vector3();
    const own = new Hardscape(mesh, box); yield;
    const tail = this.tailContacts.fit(mesh, true), cells = new Map<number, [number, number, number, number]>(); yield;
    const i0 = Math.max(0, Math.floor((box.min.x - this.x0) / cell)), i1 = Math.min(nx - 1, Math.ceil((box.max.x - this.x0) / cell));
    const j0 = Math.max(0, Math.floor((box.min.z - this.z0) / cell)), j1 = Math.min(nz - 1, Math.ceil((box.max.z - this.z0) / cell));
    for (let j = j0; j <= j1; j++) {
      for (let i = i0; i <= i1; i++) {
        const y = own.hit(this.x0 + i * cell, box.max.y + .01, this.z0 + j * cell, false, box.max.y - box.min.y + .02, n);
        if (y === -Infinity) continue;
        if (n.y < 0) n.negate();
        n.normalize(); cells.set(j * nx + i, [y, n.x, n.y, n.z]);
      }
      yield;
    }
    return {box, own, tail, cells, i0, j0, i1, j1};
  }

  /**
   * Puts something solid into the case for a while: feet, tail, sight and the
   * height map treat it like the stones. Its place is final (`matrixWorld`) and
   * it must not move until `remove`. `fit`: from `fitting`, if that was begun
   * beforehand. (Only one such thing is meant to be in at a time, see Stage; but
   * whatever overlaps, and whichever goes first, nothing of it stays behind.)
   */
  place(mesh: THREE.Mesh, kind: SurfaceKind = SurfaceKind.Rock, fit = this.fitting(mesh)) {
    if (this.visiting.has(mesh)) return;
    const fitting = fit.all();
    this.visiting.set(mesh, {...fitting, kind});
    for (const k of fitting.cells.keys()) this.rebuild(k);
    this.meshes.push({mesh, kind, box: fitting.box}); this.hardscape.push(fitting.own); this.tailContacts.place(fitting.tail);
    this.answers.fill(NaN); this.changes++;
  }

  /** Takes it out again; the sand is as it was, but for what was dug there meanwhile. */
  remove(mesh: THREE.Mesh) {
    const was = this.visiting.get(mesh);
    if (!was) return;
    this.visiting.delete(mesh);
    for (const k of was.cells.keys()) this.rebuild(k);
    const at = this.meshes.findIndex(m => m.mesh === mesh);
    this.meshes.splice(at, 1); this.hardscape.splice(at, 1); this.tailContacts.remove(mesh);
    this.answers.fill(NaN); this.changes++; this.followSand(was);
  }

  /** One cell anew: the ground, and on it whichever of the things standing there now is the highest. */
  private rebuild(k: number) {
    let bare = this.bare.get(k), best: [number, number, number, number] | undefined, kind = SurfaceKind.Ground;
    let y = !bare ? this.height[k] : bare[3] === SurfaceKind.Ground ? bare[2] + this.sand.offset[k] : bare[0];
    for (const v of this.visiting.values()) {const c = v.cells.get(k); if (c && c[0] > y) {best = c; y = c[0]; kind = v.kind;}}
    if (best) {
      if (!bare) this.bare.set(k, bare = [this.height[k], this.top[k], this.baseHeight[k], this.kind[k], ...this.normal.subarray(k * 3, k * 3 + 3), ...this.baseNormal.subarray(k * 3, k * 3 + 3)]);
      this.height[k] = this.top[k] = this.baseHeight[k] = y; this.kind[k] = kind;
      for (let i = 0; i < 3; i++) this.normal[k * 3 + i] = this.baseNormal[k * 3 + i] = best[i + 1];
    } else if (bare) {
      [this.height[k], this.top[k], this.baseHeight[k], this.kind[k]] = bare;
      this.normal.set(bare.slice(4, 7), k * 3); this.baseNormal.set(bare.slice(7, 10), k * 3); this.bare.delete(k);
    }
  }

  private idx(x: number, z: number) {
    const i = Math.min(this.nx - 1, Math.max(0, Math.round((x - this.x0) / this.cell)));
    const j = Math.min(this.nz - 1, Math.max(0, Math.round((z - this.z0) / this.cell)));
    return j * this.nx + i;
  }

  private bilinear(h: Float32Array, x: number, z: number) {
    const fx = Math.min(this.nx - 1.001, Math.max(0, (x - this.x0) / this.cell));
    const fz = Math.min(this.nz - 1.001, Math.max(0, (z - this.z0) / this.cell));
    const i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
    const n = this.nx;
    const a = h[j * n + i], b = h[j * n + i + 1], c = h[(j + 1) * n + i], d = h[(j + 1) * n + i + 1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  /** Bilinear floor height (what feet stand on). */
  heightAt(x: number, z: number) {return this.bilinear(this.height, x, z);}
  /** Support below the animal: overhead branches are ceilings, not a floor. */
  heightBelow(x: number, z: number, ceiling: number) {
    const floor=this.heightAt(x,z);
    if(floor<=ceiling || this.kindAt(x,z)===SurfaceKind.Cave)return floor;
    return this.cast(x,z,ceiling,{y:0,normal:new THREE.Vector3()}).y;
  }
  /** Bilinear height of the uppermost surface (what rain lands on). */
  topAt(x: number, z: number) {return this.bilinear(this.top, x, z);}
  /** True under the cave's roof. */
  roofed(x: number, z: number) {return this.roof[this.idx(x, z)] === 1;}
  normalAt(x: number, z: number, out = new THREE.Vector3()) {
    const k = this.idx(x, z) * 3;
    return out.set(this.normal[k], this.normal[k + 1], this.normal[k + 2]);
  }
  kindAt(x: number, z: number): SurfaceKind {return this.kind[this.idx(x, z)];}

  /** Actual foothold below the rig's reach, without height-grid interpolation. */
  supportAt(x: number, z: number, fromY: number, out: {y: number; normal: THREE.Vector3}) {
    return this.cast(x, z, fromY, out);
  }

  /** Precise downward ray against everything (for feet). */
  cast(x: number, z: number, fromY: number, out: {y: number; normal: THREE.Vector3}) {
    const hard = this.below(x, z, fromY), ground = this.groundThere;
    if (hard > ground) {out.y = hard; out.normal.copy(this.hardNormal); return out;}
    const e = 0.0015;
    out.normal.set(this.groundAt(x - e, z) - this.groundAt(x + e, z), 2 * e, this.groundAt(x, z - e) - this.groundAt(x, z + e)).normalize();
    out.y = ground;
    return out;
  }

  /**
   * Top of the stone or wood below a point, if it stands above the ground
   * there (left in `groundThere`); its normal is left in `hardNormal`. A paw
   * looking for a foothold, and above all a resting animal that looks again for
   * one it could not find, asks about the same thousands of points over and over,
   * so recent answers are kept. The hardscape never moves, and the ground's
   * present height is compared: a remembered answer is always the current one.
   */
  private below(x: number, z: number, fromY: number) {
    const {question: q, questionBits: b, answers} = this;
    q[0] = x; q[1] = z; q[2] = fromY;
    let hash = 0;
    for (let i = 0; i < 6; i++) hash = Math.imul(hash ^ b[i] ^ (hash >>> 15), 0x9e3779b1);
    const set = ((hash ^ (hash >>> 13)) & (SETS - 1)) * WAYS * ANSWER;
    let k = -1; for (let i = 0; i < WAYS * ANSWER; i += ANSWER) if (answers[set + i] === x && answers[set + i + 1] === z && answers[set + i + 2] === fromY) {k = set + i; break;}
    const bare = k < 0 ? groundHeight(x, z) : answers[k + 3], ground = this.groundThere = bare + this.sand.offsetAt(x, z);
    if (k >= 0 && answers[k + 4] === ground) {this.hardNormal.fromArray(answers, k + 6); return answers[k + 5];}
    if (k < 0) k = set + (this.turn++ & (WAYS - 1)) * ANSWER;
    const best = this.hardBelow(x, z, fromY, ground);
    answers[k] = x; answers[k + 1] = z; answers[k + 2] = fromY; answers[k + 3] = bare; answers[k + 4] = ground; answers[k + 5] = best; this.hardNormal.toArray(answers, k + 6);
    return best;
  }

  private hardBelow(x: number, z: number, fromY: number, ground: number) {
    let best = ground;
    for (const h of this.hardscape) {
      if(x<h.box.min.x || x>h.box.max.x || z<h.box.min.z || z>h.box.max.z || h.box.max.y<best)continue;
      let y = h.hit(x, fromY, z, false, fromY - ground + 0.001, this.hitNormal);
      // Back faces are the underside of a branch, not a surface a foot can stand
      // on. If the query starts inside a solid, return its actual upper face so
      // the reach/clearance checks reject the overlapping pose.
      if(y > -Infinity && this.hitNormal.y <= .05) {
        y = h.hit(x, fromY, z, true, Infinity, this.hitNormal);
        if(this.hitNormal.y <= .05)continue;
      }
      if (y > best) {best = y; this.hardNormal.copy(this.hitNormal).normalize();}
    }
    return best;
  }

  /** Slope steepness (0 flat … 1 vertical) from the normal. */
  slopeAt(x: number, z: number) {return 1 - this.normalAt(x, z).y;}

  /** Sight uses the same visible stone/wood meshes as contact, not navigation cells. */
  visibleFrom(eye:THREE.Vector3,target:THREE.Vector3) {
    const delta=target.clone().sub(eye),distance=delta.length();
    if(distance<.006)return true;
    this.sight.set(eye,delta.divideScalar(distance));this.sight.near=.002;this.sight.far=distance-.003;
    return !this.meshes.some(h=>this.sight.ray.intersectsBox(h.box)&&this.sight.intersectObject(h.mesh,false).length>0);
  }
}

import * as THREE from 'three';
import {TANK} from './Case';
import type {Surface} from './Surface';

/** Side of a cell (m); the space looked after is the inside of the case. */
const CELL = .010;
const NX = Math.ceil(TANK.w / CELL) + 2, NY = Math.ceil(TANK.h / CELL) + 2, NZ = Math.ceil(TANK.d / CELL) + 2;
const X0 = -NX * CELL / 2, Z0 = -NZ * CELL / 2;

/** The skeleton of what must not be walked through: a line between two points, and how thick the animal is there. */
export interface Limb {a: THREE.Vector3; b: THREE.Vector3; r: number}

/** How near the line from `a` to `b` comes to the segment `p`-`q`. */
function apart(a: THREE.Vector3, b: THREE.Vector3, p: THREE.Vector3, q: THREE.Vector3) {
  const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = q.x - p.x, vy = q.y - p.y, vz = q.z - p.z, wx = a.x - p.x, wy = a.y - p.y, wz = a.z - p.z;
  const uu = ux * ux + uy * uy + uz * uz, uv = ux * vx + uy * vy + uz * vz, vv = vx * vx + vy * vy + vz * vz, uw = ux * wx + uy * wy + uz * wz, vw = vx * wx + vy * wy + vz * wz;
  const clamp = (x: number) => Math.min(1, Math.max(0, x)), d = uu * vv - uv * uv;
  let s = d > 1e-14 ? clamp((uv * vw - vv * uw) / d) : 0;
  const t = vv > 1e-14 ? clamp((uv * s + vw) / vv) : 0;
  s = uu > 1e-14 ? clamp((uv * t - uw) / uu) : 0;
  return Math.hypot(wx + s * ux - t * vx, wy + s * uy - t * vy, wz + s * uz - t * vz);
}

/**
 * Where a camera may stand and what it can see from there. Stone and wood are
 * asked of the Surface; plants, lamps and whatever visitors have put in are not
 * part of that, so the cells they fill are kept here.
 */
export class Sightlines {
  private fixed = new Uint8Array(NX * NY * NZ);
  private passing = new Set<number>();
  private a = new THREE.Vector3(); private b = new THREE.Vector3(); private c = new THREE.Vector3(); private p = new THREE.Vector3();
  private m = new THREE.Matrix4();

  /** What reaches in from the room and must not be stood in either. */
  outside: ((p: THREE.Vector3) => boolean) | null = null;

  constructor(private surface: Surface) {}

  private cell(x: number, y: number, z: number) {
    const i = Math.floor((x - X0) / CELL), j = Math.floor(y / CELL), k = Math.floor((z - Z0) / CELL);
    return i < 0 || j < 0 || k < 0 || i >= NX || j >= NY || k >= NZ ? -1 : (k * NY + j) * NX + i;
  }
  private taken(x: number, y: number, z: number) {const c = this.cell(x, y, z); return c >= 0 && (this.fixed[c] === 1 || this.passing.has(c));}

  /** Fills the cells of something that stands there for good. */
  add(part: THREE.Object3D) {this.fill(part, c => {this.fixed[c] = 1;});}
  /** What stands there only for now, instead of what stood there before. */
  visit(parts: Iterable<THREE.Object3D>) {this.passing.clear(); for (const part of parts) this.fill(part, c => this.passing.add(c));}

  private fill(part: THREE.Object3D, mark: (cell: number) => void) {
    part.updateWorldMatrix(true, true);
    part.traverseVisible(o => {
      if (!(o instanceof THREE.Mesh)) return;
      const {position, index} = {position: o.geometry.attributes.position, index: o.geometry.index};
      if (!position) return;
      const corners = index ? index.count : position.count, copies = o instanceof THREE.InstancedMesh ? o.count : 1;
      // Something with very many small faces is as well described by some of them.
      const every = Math.max(1, Math.floor(corners * copies / 3 / 60000)) * 3, put = (v: THREE.Vector3) => {const c = this.cell(v.x, v.y, v.z); if (c >= 0) mark(c);};
      for (let n = 0; n < copies; n++) {
        if (o instanceof THREE.InstancedMesh) {o.getMatrixAt(n, this.m); this.m.premultiply(o.matrixWorld);} else this.m.copy(o.matrixWorld);
        for (let i = 0; i + 2 < corners; i += every) {
          const at = (k: number, v: THREE.Vector3) => o.getVertexPosition(index ? index.getX(i + k) : i + k, v).applyMatrix4(this.m);
          const {a, b, c, p} = this; at(0, a); at(1, b); at(2, c);
          const parts = Math.min(60, Math.ceil(Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / (CELL * .8)));
          if (parts <= 1) {put(a); continue;}
          for (let u = 0; u <= parts; u++) for (let v = 0; u + v <= parts; v++)
            put(p.copy(a).multiplyScalar(1 - (u + v) / parts).addScaledVector(b, u / parts).addScaledVector(c, v / parts));
        }
      }
    });
  }

  /** Room for a camera: `r` clear of sand, stone, wood, plants and the animal, inside the case or in front of its glass. */
  clear(p: THREE.Vector3, r: number, body: readonly Limb[] = []) {
    const front = TANK.d / 2;
    if (p.z > front + .03) return p.y > .03 && !this.outside?.(p);
    if (Math.abs(p.x) > TANK.w / 2 - .022 || p.z > front - .022 || p.z < -front + .03 || p.y > TANK.h - .05) return false;
    if (p.y < this.surface.groundAt(p.x, p.z) + Math.min(r, .012)) return false;
    for (const {a, b, r: thick} of body) if (apart(p, p, a, b) < thick + r) return false;
    const n = Math.ceil(r / CELL);
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++)
      if (Math.hypot(i, j, k) * CELL < r + CELL * .8 && this.taken(p.x + i * CELL, p.y + j * CELL, p.z + k * CELL)) return false;
    return !this.surface.tailContacts.overlapsSolid(p, r);
  }

  /** Nothing stands between the two points. The parts of the body named here count as well, except right at the target. */
  sees(from: THREE.Vector3, to: THREE.Vector3, body: readonly Limb[] = []) {
    const {p} = this, far = from.distanceTo(to), front = TANK.d / 2 - .01;
    if (from.z > front && to.z < front) {
      // Through the front pane, not through its frame.
      const y = from.y + (to.y - from.y) * (from.z - front) / (from.z - to.z);
      if (y < .062 || y > TANK.h - .045) return false;
    }
    const short = Math.max(0, 1 - .012 / Math.max(far, 1e-6));
    if (body.length) {this.b.copy(to).sub(from).multiplyScalar(short).add(from); for (const l of body) if (apart(from, this.b, l.a, l.b) < l.r) return false;}
    for (let s = .012; s < far - .012; s += CELL * .7) {
      p.copy(to).sub(from).multiplyScalar(s / far).add(from);
      if (p.y < TANK.h && p.z < front && (p.y < this.surface.groundAt(p.x, p.z) || this.taken(p.x, p.y, p.z))) return false;
    }
    return this.surface.visibleFrom(from, to);
  }

  /** A camera can be moved straight from one point to the other. */
  way(from: THREE.Vector3, to: THREE.Vector3, r: number, body: readonly Limb[] = []) {
    const n = Math.max(1, Math.ceil(from.distanceTo(to) / Math.max(r, .012))), at = new THREE.Vector3();
    if ((from.z > TANK.d / 2) !== (to.z > TANK.d / 2)) return false;
    for (let i = 0; i <= n; i++) if (!this.clear(at.lerpVectors(from, to, i / n), r, body)) return false;
    return true;
  }
}

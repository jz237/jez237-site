import * as THREE from 'three';
import {MeshBVH} from 'three-mesh-bvh';

/** Words per tree node, and the mark of a leaf, in three-mesh-bvh's packed trees. */
const NODE = 8, LEAF = 0xffff;
/** Do three coordinates all lie outside a range, on the same side? */
const apart = (a: number, b: number, c: number, min: number, max: number) =>
  a < min - 1e-9 && b < min - 1e-9 && c < min - 1e-9 || a > max + 1e-9 && b > max + 1e-9 && c > max + 1e-9;
type Root = {bounds: Float32Array; words: Uint32Array; halves: Uint16Array};

/**
 * Nearest-surface and first-hit queries against one static mesh. They visit
 * three-mesh-bvh's own tree in the same order and with the same arithmetic as
 * the library, so every answer is identical to the last bit, ties included.
 * What differs is the cost: a step asks thousands of these questions, and here
 * they run on flat arrays without closures or allocations.
 *
 * Answers are left in `x`, `y`, `z`, `distance` and `face` until the next query.
 */
export class MeshQueries {
  x = 0; y = 0; z = 0; distance = 0; face = 0;
  private roots: Root[];
  /** Per face: corner a, corner b, corner c. */
  private corners: Float64Array;
  /** Per face: b - a, c - a and their cross product. */
  private edges: Float64Array;
  /** Per face: the unit normal (zero for a sliver without area). */
  private normals: Float64Array;
  // The query under way.
  private ox = 0; private oy = 0; private oz = 0;
  private dx = 0; private dy = 0; private dz = 0;
  private ix = 0; private iy = 0; private iz = 0;
  private near = 0; private far = 0; private cull = false;
  private nearest = 0; private limit = 0;
  private faces: number[] = [];

  constructor(tree: MeshBVH, geometry: THREE.BufferGeometry) {
    this.roots = MeshBVH.serialize(tree, {cloneBuffers: false}).roots.map(buffer =>
      ({bounds: new Float32Array(buffer), words: new Uint32Array(buffer), halves: new Uint16Array(buffer)}));
    const p = geometry.attributes.position, index = geometry.index, faces = (index ? index.count : p.count) / 3;
    this.corners = new Float64Array(faces * 9); this.edges = new Float64Array(faces * 9); this.normals = new Float64Array(faces * 3);
    const {corners: q, edges: e, normals: m} = this;
    for (let f = 0; f < faces; f++) {
      const k = f * 9;
      for (let i = 0; i < 3; i++) {const v = index ? index.getX(f * 3 + i) : f * 3 + i; q[k + i * 3] = p.getX(v); q[k + i * 3 + 1] = p.getY(v); q[k + i * 3 + 2] = p.getZ(v);}
      // (As THREE.Triangle.getNormal has it: from b, not from a.)
      const cx = q[k + 6] - q[k + 3], cy = q[k + 7] - q[k + 4], cz = q[k + 8] - q[k + 5], ax = q[k] - q[k + 3], ay = q[k + 1] - q[k + 4], az = q[k + 2] - q[k + 5];
      const nx = cy * az - cz * ay, ny = cz * ax - cx * az, nz = cx * ay - cy * ax, l = nx * nx + ny * ny + nz * nz;
      if (l > 0) {const by = 1 / Math.sqrt(l); m[f * 3] = nx * by; m[f * 3 + 1] = ny * by; m[f * 3 + 2] = nz * by;}
      for (let i = 0; i < 3; i++) {e[k + i] = q[k + 3 + i] - q[k + i]; e[k + 3 + i] = q[k + 6 + i] - q[k + i];}
      e[k + 6] = e[k + 1] * e[k + 5] - e[k + 2] * e[k + 4]; e[k + 7] = e[k + 2] * e[k + 3] - e[k] * e[k + 5]; e[k + 8] = e[k] * e[k + 4] - e[k + 1] * e[k + 3];
    }
  }

  /** The unit normal of the face last answered. */
  normal(out: THREE.Vector3) {return out.fromArray(this.normals, this.face * 3);}
  /** That normal's component along a direction. */
  normalAlong(d: THREE.Vector3) {
    const n = this.normals, k = this.face * 3;
    return n[k] * d.x + n[k + 1] * d.y + n[k + 2] * d.z;
  }

  /** First hit along a ray (unit direction) between two distances. `cull` ignores faces seen from behind. */
  raycastFirst(o: THREE.Vector3, d: THREE.Vector3, near = 0, far = Infinity, cull = false) {
    this.ox = o.x; this.oy = o.y; this.oz = o.z; this.dx = d.x; this.dy = d.y; this.dz = d.z;
    this.ix = 1 / d.x; this.iy = 1 / d.y; this.iz = 1 / d.z;
    this.near = near; this.far = far; this.cull = cull;
    let found = false, x = 0, y = 0, z = 0, distance = 0, face = 0;
    for (const root of this.roots) if (this.castNode(root, 0) && (!found || this.distance < distance)) {
      found = true; x = this.x; y = this.y; z = this.z; distance = this.distance; face = this.face;
    }
    if (found) {this.x = x; this.y = y; this.z = z; this.distance = distance; this.face = face;}
    return found;
  }

  private castNode(root: Root, node: number): boolean {
    const {bounds, words, halves} = root;
    if (halves[node * 2 + 15] === LEAF) return this.castFaces(words[node + 6], halves[node * 2 + 14]);
    const axis = words[node + 7], left = node + NODE, right = node + words[node + 6] * NODE;
    const forward = (axis === 0 ? this.dx : axis === 1 ? this.dy : this.dz) >= 0;
    const first = forward ? left : right, second = forward ? right : left;
    const hit = this.entersNode(bounds, first) && this.castNode(root, first);
    if (!hit) return this.entersNode(bounds, second) && this.castNode(root, second);
    const {x, y, z, distance, face} = this, along = axis === 0 ? x : axis === 1 ? y : z;
    if (forward ? along <= bounds[second + axis] : along >= bounds[second + axis + 3]) return true;
    if (this.entersNode(bounds, second) && this.castNode(root, second) && !(distance <= this.distance)) return true;
    this.x = x; this.y = y; this.z = z; this.distance = distance; this.face = face;
    return true;
  }

  private entersNode(b: Float32Array, k: number) {
    const {ix, iy, iz, ox, oy, oz} = this;
    let min = (b[ix >= 0 ? k : k + 3] - ox) * ix, max = (b[ix >= 0 ? k + 3 : k] - ox) * ix;
    const y0 = (b[iy >= 0 ? k + 1 : k + 4] - oy) * iy, y1 = (b[iy >= 0 ? k + 4 : k + 1] - oy) * iy;
    if (min > y1 || y0 > max) return false;
    if (y0 > min || min !== min) min = y0;
    if (y1 < max || max !== max) max = y1;
    const z0 = (b[iz >= 0 ? k + 2 : k + 5] - oz) * iz, z1 = (b[iz >= 0 ? k + 5 : k + 2] - oz) * iz;
    if (min > z1 || z0 > max) return false;
    if (z0 > min || min !== min) min = z0;
    if (z1 < max || max !== max) max = z1;
    return min <= this.far && max >= this.near;
  }

  private castFaces(offset: number, count: number) {
    const {corners: c, edges: e, ox, oy, oz, dx, dy, dz} = this;
    let best = Infinity;
    for (let f = offset; f < offset + count; f++) {
      const k = f * 9, nx = e[k + 6], ny = e[k + 7], nz = e[k + 8];
      let facing = dx * nx + dy * ny + dz * nz, sign = 1;
      if (facing > 0) {if (this.cull) continue;}
      else if (facing < 0) {sign = -1; facing = -facing;}
      else continue;
      const ax = e[k], ay = e[k + 1], az = e[k + 2], bx = e[k + 3], by = e[k + 4], bz = e[k + 5];
      const qx = ox - c[k], qy = oy - c[k + 1], qz = oz - c[k + 2];
      const u = sign * (dx * (qy * bz - qz * by) + dy * (qz * bx - qx * bz) + dz * (qx * by - qy * bx));
      if (u < 0) continue;
      const v = sign * (dx * (ay * qz - az * qy) + dy * (az * qx - ax * qz) + dz * (ax * qy - ay * qx));
      if (v < 0 || u + v > facing) continue;
      const height = -sign * (qx * nx + qy * ny + qz * nz);
      if (height < 0) continue;
      const t = height / facing, x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
      const rx = ox - x, ry = oy - y, rz = oz - z, distance = Math.sqrt(rx * rx + ry * ry + rz * rz);
      if (distance < this.near || distance > this.far || !(distance < best)) continue;
      best = distance; this.x = x; this.y = y; this.z = z; this.distance = distance; this.face = f;
    }
    return best < Infinity;
  }

  /** Nearest point of the surface, searched for within `limit`; an answer may lie a little beyond it. */
  closestPoint(p: THREE.Vector3, limit: number) {
    this.ox = p.x; this.oy = p.y; this.oz = p.z;
    this.nearest = Infinity; this.limit = limit * limit;
    for (const root of this.roots) this.nearNode(root, 0);
    if (this.nearest === Infinity) return false;
    this.distance = Math.sqrt(this.nearest);
    return true;
  }

  private nodeDistance(b: Float32Array, k: number) {
    const {ox, oy, oz} = this;
    const x = Math.max(b[k], Math.min(b[k + 3], ox)) - ox, y = Math.max(b[k + 1], Math.min(b[k + 4], oy)) - oy, z = Math.max(b[k + 2], Math.min(b[k + 5], oz)) - oz;
    return x * x + y * y + z * z;
  }

  private nearNode(root: Root, node: number) {
    const {bounds, words, halves} = root;
    if (halves[node * 2 + 15] === LEAF) {this.nearFaces(words[node + 6], halves[node * 2 + 14]); return;}
    let first = node + NODE, second = node + words[node + 6] * NODE;
    let near = this.nodeDistance(bounds, first), far = this.nodeDistance(bounds, second);
    if (far < near) {const n = first, s = near; first = second; second = n; near = far; far = s;}
    if (near < this.nearest && near < this.limit) this.nearNode(root, first);
    if (far < this.nearest && far < this.limit) this.nearNode(root, second);
  }

  /** Closest point of each face by its Voronoi regions (Ericson, Real-Time Collision Detection, 5.1.5), as in three.js. */
  private nearFaces(offset: number, count: number) {
    const {corners: c, edges: e, normals: n, ox, oy, oz} = this;
    for (let f = offset; f < offset + count; f++) {
      const k = f * 9, ax = c[k], ay = c[k + 1], az = c[k + 2];
      const px = ox - ax, py = oy - ay, pz = oz - az;
      // No point of a face is nearer than its plane. (The margin covers rounding.)
      const above = px * n[f * 3] + py * n[f * 3 + 1] + pz * n[f * 3 + 2];
      if (above * above > this.nearest * 1.000001 + 1e-16) continue;
      const bx = e[k], by = e[k + 1], bz = e[k + 2], cx = e[k + 3], cy = e[k + 4], cz = e[k + 5];
      const d1 = bx * px + by * py + bz * pz, d2 = cx * px + cy * py + cz * pz;
      let x: number, y: number, z: number;
      if (d1 <= 0 && d2 <= 0) {x = ax; y = ay; z = az;}
      else {
        const Bx = c[k + 3], By = c[k + 4], Bz = c[k + 5], sx = ox - Bx, sy = oy - By, sz = oz - Bz;
        const d3 = bx * sx + by * sy + bz * sz, d4 = cx * sx + cy * sy + cz * sz;
        const vc = d1 * d4 - d3 * d2;
        if (d3 >= 0 && d4 <= d3) {x = Bx; y = By; z = Bz;}
        else if (vc <= 0 && d1 >= 0 && d3 <= 0) {
          const v = d1 / (d1 - d3);
          x = ax + bx * v; y = ay + by * v; z = az + bz * v;
        } else {
          const Cx = c[k + 6], Cy = c[k + 7], Cz = c[k + 8], tx = ox - Cx, ty = oy - Cy, tz = oz - Cz;
          const d5 = bx * tx + by * ty + bz * tz, d6 = cx * tx + cy * ty + cz * tz;
          const vb = d5 * d2 - d1 * d6, va = d3 * d6 - d5 * d4;
          if (d6 >= 0 && d5 <= d6) {x = Cx; y = Cy; z = Cz;}
          else if (vb <= 0 && d2 >= 0 && d6 <= 0) {
            const w = d2 / (d2 - d6);
            x = ax + cx * w; y = ay + cy * w; z = az + cz * w;
          } else if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) {
            const w = (d4 - d3) / ((d4 - d3) + (d5 - d6));
            x = Bx + (Cx - Bx) * w; y = By + (Cy - By) * w; z = Bz + (Cz - Bz) * w;
          } else {
            const denominator = 1 / (va + vb + vc), v = vb * denominator, w = vc * denominator;
            x = ax + bx * v + cx * w; y = ay + by * v + cy * w; z = az + bz * v + cz * w;
          }
        }
      }
      const rx = ox - x, ry = oy - y, rz = oz - z, squared = rx * rx + ry * ry + rz * rz;
      if (squared < this.nearest) {this.nearest = squared; this.x = x; this.y = y; this.z = z; this.face = f;}
    }
  }

  /** Closest distance of a point to one face, without a search. */
  faceDistance(p: THREE.Vector3, face: number) {
    this.ox = p.x; this.oy = p.y; this.oz = p.z; this.nearest = Infinity;
    this.nearFaces(face, 1);
    return Math.sqrt(this.nearest);
  }

  /** Fills `faces`, in the tree's order, with every face that could come within `reach` of the segment a-b, whose padded box is `box`. */
  facesNear(a: THREE.Vector3, b: THREE.Vector3, reach: number, box: THREE.Box3) {
    this.faces.length = 0;
    for (const root of this.roots) this.collect(root, 0, a, b, reach + 1e-9, box.min, box.max);
    return this.faces;
  }

  private collect(root: Root, node: number, a: THREE.Vector3, b: THREE.Vector3, reach: number, min: THREE.Vector3, max: THREE.Vector3) {
    const {bounds, words, halves} = root;
    if (halves[node * 2 + 15] !== LEAF) {
      for (let i = 0, k = node + NODE; i < 2; i++, k = node + words[node + 6] * NODE) if (!(bounds[k + 3] < min.x || bounds[k] > max.x
        || bounds[k + 4] < min.y || bounds[k + 1] > max.y || bounds[k + 5] < min.z || bounds[k + 2] > max.z)) this.collect(root, k, a, b, reach, min, max);
      return;
    }
    const {corners: c, normals: n} = this;
    for (let f = words[node + 6], end = f + halves[node * 2 + 14]; f < end; f++) {
      const k = f * 9, nx = n[f * 3], ny = n[f * 3 + 1], nz = n[f * 3 + 2];
      const da = (a.x - c[k]) * nx + (a.y - c[k + 1]) * ny + (a.z - c[k + 2]) * nz;
      const db = (b.x - c[k]) * nx + (b.y - c[k + 1]) * ny + (b.z - c[k + 2]) * nz;
      // Skip a face whose plane the whole segment passes on one side, out of reach,
      // or that lies wholly outside the padded box. (The margins cover rounding.)
      if (da > reach && db > reach || da < -reach && db < -reach) continue;
      if (apart(c[k], c[k + 3], c[k + 6], min.x, max.x) || apart(c[k + 1], c[k + 4], c[k + 7], min.y, max.y) || apart(c[k + 2], c[k + 5], c[k + 8], min.z, max.z)) continue;
      this.faces.push(f);
    }
  }

  triangle(face: number, out: THREE.Triangle) {
    out.a.fromArray(this.corners, face * 9); out.b.fromArray(this.corners, face * 9 + 3); out.c.fromArray(this.corners, face * 9 + 6);
    return out;
  }
  faceNormal(face: number, out: THREE.Vector3) {return out.fromArray(this.normals, face * 3);}
}

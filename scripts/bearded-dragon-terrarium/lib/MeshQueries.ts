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
  /** Per face: a ball that holds it (middle and radius). */
  private balls: Float32Array;
  /** The point of the segment that `segmentDistance` found nearest, and how far along it that is (0..1). */
  sx = 0; sy = 0; sz = 0; along = 0;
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
    this.corners = new Float64Array(faces * 9); this.edges = new Float64Array(faces * 9); this.normals = new Float64Array(faces * 3); this.balls = new Float32Array(faces * 4);
    const {corners: q, edges: e, normals: m, balls: o} = this;
    for (let f = 0; f < faces; f++) {
      const k = f * 9;
      for (let i = 0; i < 3; i++) {const v = index ? index.getX(f * 3 + i) : f * 3 + i; q[k + i * 3] = p.getX(v); q[k + i * 3 + 1] = p.getY(v); q[k + i * 3 + 2] = p.getZ(v);}
      // (As THREE.Triangle.getNormal has it: from b, not from a.)
      const cx = q[k + 6] - q[k + 3], cy = q[k + 7] - q[k + 4], cz = q[k + 8] - q[k + 5], ax = q[k] - q[k + 3], ay = q[k + 1] - q[k + 4], az = q[k + 2] - q[k + 5];
      const nx = cy * az - cz * ay, ny = cz * ax - cx * az, nz = cx * ay - cy * ax, l = nx * nx + ny * ny + nz * nz;
      if (l > 0) {const by = 1 / Math.sqrt(l); m[f * 3] = nx * by; m[f * 3 + 1] = ny * by; m[f * 3 + 2] = nz * by;}
      for (let i = 0; i < 3; i++) {e[k + i] = q[k + 3 + i] - q[k + i]; e[k + 3 + i] = q[k + 6 + i] - q[k + i];}
      e[k + 6] = e[k + 1] * e[k + 5] - e[k + 2] * e[k + 4]; e[k + 7] = e[k + 2] * e[k + 3] - e[k] * e[k + 5]; e[k + 8] = e[k] * e[k + 4] - e[k + 1] * e[k + 3];
      let r = 0; for (let i = 0; i < 3; i++) o[f * 4 + i] = (q[k + i] + q[k + 3 + i] + q[k + 6 + i]) / 3;
      for (let i = 0; i < 9; i += 3) r = Math.max(r, Math.hypot(q[k + i] - o[f * 4], q[k + i + 1] - o[f * 4 + 1], q[k + i + 2] - o[f * 4 + 2]));
      o[f * 4 + 3] = r + 1e-6;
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
    let best = Infinity;
    for (let f = offset; f < offset + count; f++) {const d = this.castFace(f, best); if (d < best) best = d;}
    return best < Infinity;
  }

  /** Distance to where the ray meets one face, if nearer than `best`; the answer is left in the fields. */
  private castFace(f: number, best: number) {
    const {corners: c, edges: e, ox, oy, oz, dx, dy, dz} = this;
    const k = f * 9, nx = e[k + 6], ny = e[k + 7], nz = e[k + 8];
    let facing = dx * nx + dy * ny + dz * nz, sign = 1;
    if (facing > 0) {if (this.cull) return Infinity;}
    else if (facing < 0) {sign = -1; facing = -facing;}
    else return Infinity;
    const ax = e[k], ay = e[k + 1], az = e[k + 2], bx = e[k + 3], by = e[k + 4], bz = e[k + 5];
    const qx = ox - c[k], qy = oy - c[k + 1], qz = oz - c[k + 2];
    const u = sign * (dx * (qy * bz - qz * by) + dy * (qz * bx - qx * bz) + dz * (qx * by - qy * bx));
    if (u < 0) return Infinity;
    const v = sign * (dx * (ay * qz - az * qy) + dy * (az * qx - ax * qz) + dz * (ax * qy - ay * qx));
    if (v < 0 || u + v > facing) return Infinity;
    const height = -sign * (qx * nx + qy * ny + qz * nz);
    if (height < 0) return Infinity;
    const t = height / facing, x = ox + dx * t, y = oy + dy * t, z = oz + dz * t;
    const rx = ox - x, ry = oy - y, rz = oz - z, distance = Math.sqrt(rx * rx + ry * ry + rz * rz);
    if (distance < this.near || distance > this.far) return Infinity;
    if (!(distance < best)) return distance;
    this.x = x; this.y = y; this.z = z; this.distance = distance; this.face = f;
    return distance;
  }

  /**
   * The same question as `raycastFirst`, put only to the faces list[from..to-1],
   * which must hold every one the ray can meet. Where two of them are met at
   * once, as on an edge, the order of the tree decides, so there it is asked.
   */
  raycastAmong(list: Int32Array, from: number, to: number, o: THREE.Vector3, d: THREE.Vector3, far: number, cull: boolean) {
    this.ox = o.x; this.oy = o.y; this.oz = o.z; this.dx = d.x; this.dy = d.y; this.dz = d.z; this.near = 0; this.far = far; this.cull = cull;
    let best = Infinity, second = Infinity;
    for (let i = from; i < to; i++) {
      const distance = this.castFace(list[i], best);
      if (distance < best) {second = best; best = distance;} else if (distance < second) second = distance;
    }
    return second - best < 1e-9 ? this.raycastFirst(o, d, 0, far, cull) : best < Infinity;
  }

  /** All faces by the cells of a grid seen from above, in the frame `matrix` leads to: those of cell c are list[start[c]..start[c + 1] - 1]. */
  plan(matrix: THREE.Matrix4, x0: number, z0: number, nx: number, nz: number, cell: number) {
    const {corners: c} = this, faces = c.length / 9, m = matrix.elements, spans = new Int32Array(faces * 4), start = new Int32Array(nx * nz + 1);
    const at = (v: number, most: number) => Math.max(0, Math.min(most - 1, Math.floor(v)));
    for (let f = 0; f < faces; f++) {
      let a = Infinity, b = -Infinity, p = Infinity, q = -Infinity;
      for (let k = f * 9; k < f * 9 + 9; k += 3) {
        const x = m[0] * c[k] + m[4] * c[k + 1] + m[8] * c[k + 2] + m[12], z = m[2] * c[k] + m[6] * c[k + 1] + m[10] * c[k + 2] + m[14];
        if (x < a) a = x; if (x > b) b = x; if (z < p) p = z; if (z > q) q = z;
      }
      const i0 = at((a - x0 - 1e-6) / cell, nx), i1 = at((b - x0 + 1e-6) / cell, nx), j0 = at((p - z0 - 1e-6) / cell, nz), j1 = at((q - z0 + 1e-6) / cell, nz);
      spans.set([i0, i1, j0, j1], f * 4);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) start[j * nx + i + 1]++;
    }
    for (let k = 0; k < nx * nz; k++) start[k + 1] += start[k];
    const list = new Int32Array(start[nx * nz]), next = start.slice();
    for (let f = 0; f < faces; f++) for (let j = spans[f * 4 + 2]; j <= spans[f * 4 + 3]; j++) for (let i = spans[f * 4]; i <= spans[f * 4 + 1]; i++) list[next[j * nx + i]++] = f;
    return {start, list};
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

  /** Which side of a face's plane a point lies on, and how far from it. */
  sideOf(face: number, p: THREE.Vector3) {
    const {corners: c, normals: n} = this, k = face * 9, m = face * 3;
    return (p.x - c[k]) * n[m] + (p.y - c[k + 1]) * n[m + 1] + (p.z - c[k + 2]) * n[m + 2];
  }

  /** Does the whole face lie farther than `reach` from the segment a-b? Told by a ball round it: false may mean that it does all the same. */
  beyond(face: number, a: THREE.Vector3, b: THREE.Vector3, reach: number) {
    const o = this.balls, k = face * 4, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, px = o[k] - a.x, py = o[k + 1] - a.y, pz = o[k + 2] - a.z;
    const l = dx * dx + dy * dy + dz * dz, t = l > 0 ? Math.max(0, Math.min(1, (px * dx + py * dy + pz * dz) / l)) : 0;
    const x = px - dx * t, y = py - dy * t, z = pz - dz * t, far = reach + o[k + 3] + 1e-7;
    return x * x + y * y + z * z > far * far;
  }

  /**
   * Is a face certainly no deeper than `least` in a link of the tail, `ra` thick
   * at `a` and `rb` at `b`, from the part `from` (0..1) of its length on? Told by
   * its plane and by the ball round it: false may mean that it is not all the same.
   */
  clearOf(face: number, a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, from: number, least: number) {
    const o = this.balls, c = this.corners, n = this.normals, k = face * 9, m = face * 3, i = face * 4, spare = least - 1e-7;
    const db = (b.x - c[k]) * n[m] + (b.y - c[k + 1]) * n[m + 1] + (b.z - c[k + 2]) * n[m + 2], da = (a.x - c[k]) * n[m] + (a.y - c[k + 1]) * n[m + 1] + (a.z - c[k + 2]) * n[m + 2];
    const df = da + (db - da) * from, rf = ra + (rb - ra) * from - spare, re = rb - spare;
    if (df > rf && db > re || df < -rf && db < -re) return true;
    // Where along the link the ball comes nearest to its skin, which is a cone: never outside `from`..1.
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, px = o[i] - a.x, py = o[i + 1] - a.y, pz = o[i + 2] - a.z, l = dx * dx + dy * dy + dz * dz;
    if (!(l > 0)) return false;
    const along = (px * dx + py * dy + pz * dz) / l, slope = (rb - ra) / Math.sqrt(l), off = Math.max(0, px * px + py * py + pz * pz - along * along * l);
    const t = Math.max(from, Math.min(1, slope > -.99 && slope < .99 ? along + slope * Math.sqrt(off / ((1 - slope * slope) * l)) : along));
    const x = px - dx * t, y = py - dy * t, z = pz - dz * t, far = Math.max(0, ra + (rb - ra) * t - spare + o[i + 3]);
    return slope > -.99 && slope < .99 && x * x + y * y + z * z > far * far;
  }

  /**
   * Distance from a face's edges and the segment's ends to one another, as
   * three-mesh-bvh's ExtendedTriangle.closestPointToSegment works it out, to the
   * last bit: the point of the face is left in `x`, `y`, `z`, that of the segment
   * in `sx`, `sy`, `sz`. The tail asks this thousands of times in a step.
   */
  segmentDistance(face: number, a: THREE.Vector3, b: THREE.Vector3) {
    const c = this.corners, k = face * 9, ax = a.x, ay = a.y, az = a.z, bx = b.x, by = b.y, bz = b.z;
    const vx = bx - ax, vy = by - ay, vz = bz - az, vv = vx * vx + vy * vy + vz * vz;
    let best = Infinity, X = 0, Y = 0, Z = 0, SX = 0, SY = 0, SZ = 0;
    for (let i = 0; i < 3; i++) {
      const p = k + i * 3, q = i === 2 ? k : p + 3, px = c[p], py = c[p + 1], pz = c[p + 2], qx = c[q], qy = c[q + 1], qz = c[q + 2];
      const ux = qx - px, uy = qy - py, uz = qz - pz, wx = px - ax, wy = py - ay, wz = pz - az;
      const wv = wx * vx + wy * vy + wz * vz, vu = vx * ux + vy * uy + vz * uz, wu = wx * ux + wy * uy + wz * uz, uu = ux * ux + uy * uy + uz * uz;
      const whole = uu * vv - vu * vu, d = whole !== 0 ? (wv * vu - wu * vv) / whole : 0, e = (wv + d * vu) / vv;
      let x: number, y: number, z: number, sx: number, sy: number, sz: number;
      if (d >= 0 && d <= 1) {
        const within = e >= 0 && e <= 1, t = within ? e : e < 0 ? 0 : 1;
        sx = vx * t + ax; sy = vy * t + ay; sz = vz * t + az;
        const s = within ? d : uu === 0 ? 0 : Math.max(0, Math.min(1, (ux * (sx - px) + uy * (sy - py) + uz * (sz - pz)) / uu));
        x = ux * s + px; y = uy * s + py; z = uz * s + pz;
      } else if (e >= 0 && e <= 1) {
        const s = d < 0 ? 0 : 1; x = ux * s + px; y = uy * s + py; z = uz * s + pz;
        const t = vv === 0 ? 0 : Math.max(0, Math.min(1, (vx * (x - ax) + vy * (y - ay) + vz * (z - az)) / vv));
        sx = vx * t + ax; sy = vy * t + ay; sz = vz * t + az;
      } else {
        // Beyond both: an end of one against the other, whichever way round is nearer.
        const ex = d < 0 ? px : qx, ey = d < 0 ? py : qy, ez = d < 0 ? pz : qz, gx = e < 0 ? ax : bx, gy = e < 0 ? ay : by, gz = e < 0 ? az : bz;
        const s = uu === 0 ? 0 : Math.max(0, Math.min(1, (ux * (gx - px) + uy * (gy - py) + uz * (gz - pz)) / uu)), t = vv === 0 ? 0 : Math.max(0, Math.min(1, (vx * (ex - ax) + vy * (ey - ay) + vz * (ez - az)) / vv));
        x = ux * s + px; y = uy * s + py; z = uz * s + pz; sx = vx * t + ax; sy = vy * t + ay; sz = vz * t + az;
        const m = (x - gx) * (x - gx) + (y - gy) * (y - gy) + (z - gz) * (z - gz), n = (sx - ex) * (sx - ex) + (sy - ey) * (sy - ey) + (sz - ez) * (sz - ez);
        if (m <= n) {sx = gx; sy = gy; sz = gz;} else {x = ex; y = ey; z = ez;}
      }
      const rx = x - sx, ry = y - sy, rz = z - sz, squared = rx * rx + ry * ry + rz * rz;
      if (squared < best) {best = squared; X = x; Y = y; Z = z; SX = sx; SY = sy; SZ = sz;}
    }
    for (const p of this.ends(a, b)) {
      this.ox = p.x; this.oy = p.y; this.oz = p.z; this.nearest = best;
      this.nearFaces(face, 1);
      if (this.nearest < best) {best = this.nearest; X = this.x; Y = this.y; Z = this.z; SX = p.x; SY = p.y; SZ = p.z;}
    }
    this.x = X; this.y = Y; this.z = Z; this.sx = SX; this.sy = SY; this.sz = SZ;
    // (As Line3.closestPointToPointParameter has it.)
    this.along = vv === 0 ? 0 : Math.max(0, Math.min(1, (vx * (SX - ax) + vy * (SY - ay) + vz * (SZ - az)) / vv));
    return this.distance = Math.sqrt(best);
  }
  private two: THREE.Vector3[] = [];
  private ends(a: THREE.Vector3, b: THREE.Vector3) {this.two[0] = a; this.two[1] = b; return this.two;}
  faceNormal(face: number, out: THREE.Vector3) {return out.fromArray(this.normals, face * 3);}
}

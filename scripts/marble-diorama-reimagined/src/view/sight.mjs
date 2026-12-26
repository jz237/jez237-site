// Can the camera see the marble? A small ray index over everything solid: the fixed course and still scenery in one
// tree, and one little tree for each moving piece, loose block and creature. All of it is triangles, so a test costs
// a few microseconds. Scenery registers itself; themes may add rough stand-ins (crowns of trees) as `occluders`.
import { THREE } from './kit.mjs'; import { shapeMesh } from '../sim/shapes.mjs';
const LEAF = 4, stack = new Int32Array(128);
/** Bounding volume tree over triangles. T: nine numbers per triangle. */
export class Tree {
  constructor(T) { const g = Tree.grow(T); let r; while (!(r = g.next()).done); Object.assign(this, r.value); }
  /** The making of one, in pieces: pauses every few thousand triangles. Returns the fields of the tree. */
  static *grow(T) {
    const n = T.length / 9 | 0, C = new Float32Array(n * 3), O = new Int32Array(n); let r2 = 0, busy = 0; for (let i = 0; i < n; i++) { O[i] = i; for (let k = 0; k < 3; k++) { const a = T[i * 9 + k], b = T[i * 9 + 3 + k], c = T[i * 9 + 6 + k]; C[i * 3 + k] = (Math.min(a, b, c) + Math.max(a, b, c)) / 2; } for (let k = 0; k < 9; k += 3) r2 = Math.max(r2, T[i * 9 + k] ** 2 + T[i * 9 + k + 1] ** 2 + T[i * 9 + k + 2] ** 2); }
    yield; const B = [], L = [], todo = n ? [0, n, -1] : [];
    while (todo.length) { // box, then either (first, count) or (-right child, 0); the left child follows its parent
      const mum = todo.pop(), to = todo.pop(), from = todo.pop(), id = L.length / 2, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], c0 = [Infinity, Infinity, Infinity], c1 = [-Infinity, -Infinity, -Infinity]; if (mum >= 0) { L[mum * 2] = -id; L[mum * 2 + 1] = 0; } if ((busy += to - from) > 4000) { busy = 0; yield; }
      for (let i = from; i < to; i++) { const t = O[i] * 9, q = O[i] * 3; for (let k = 0; k < 3; k++) { const a = T[t + k], b = T[t + 3 + k], c = T[t + 6 + k], m = C[q + k]; if (a < lo[k]) lo[k] = a; if (b < lo[k]) lo[k] = b; if (c < lo[k]) lo[k] = c; if (a > hi[k]) hi[k] = a; if (b > hi[k]) hi[k] = b; if (c > hi[k]) hi[k] = c; if (m < c0[k]) c0[k] = m; if (m > c1[k]) c1[k] = m; } }
      B.push(...lo, ...hi); L.push(from, to - from); if (to - from <= LEAF) continue; let ax = 0; for (let k = 1; k < 3; k++) if (c1[k] - c0[k] > c1[ax] - c0[ax]) ax = k; const cut = (c0[ax] + c1[ax]) / 2; let i = from, j = to - 1; while (i <= j) { if (C[O[i] * 3 + ax] < cut) i++; else { const s = O[i]; O[i] = O[j]; O[j--] = s; } }
      if (i === from || i === to) i = (from + to) >> 1; todo.push(i, to, id, from, i, -1);
    }
    const V = new Float32Array(n * 9); for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) V[i * 9 + k] = T[O[i] * 9 + k]; return { n, r2, B: new Float32Array(B), L: new Int32Array(L), T: V };
  }
  /** Does the segment o + d * t, t in 0..far, touch anything? */
  hit(ox, oy, oz, dx, dy, dz, far) {
    if (!this.n) return false; const { B, L, T } = this, ix = 1 / (dx || 1e-12), iy = 1 / (dy || 1e-12), iz = 1 / (dz || 1e-12); let top = 0; stack[top++] = 0;
    while (top) {
      const id = stack[--top], b = id * 6, x0 = (B[b] - ox) * ix, x1 = (B[b + 3] - ox) * ix, y0 = (B[b + 1] - oy) * iy, y1 = (B[b + 4] - oy) * iy, z0 = (B[b + 2] - oz) * iz, z1 = (B[b + 5] - oz) * iz; if (Math.max(Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1), 0) > Math.min(Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1), far)) continue; const from = L[id * 2], count = L[id * 2 + 1]; if (!count) { stack[top++] = -from; stack[top++] = id + 1; continue; }
      for (let k = from * 9, e = k + count * 9; k < e; k += 9) { // Moeller-Trumbore, both faces
        const ax = T[k + 3] - T[k], ay = T[k + 4] - T[k + 1], az = T[k + 5] - T[k + 2], bx = T[k + 6] - T[k], by = T[k + 7] - T[k + 1], bz = T[k + 8] - T[k + 2], hx = dy * bz - dz * by, hy = dz * bx - dx * bz, hz = dx * by - dy * bx, a = ax * hx + ay * hy + az * hz; if (a < 1e-9 && a > -1e-9) continue;
        const f = 1 / a, sx = ox - T[k], sy = oy - T[k + 1], sz = oz - T[k + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue; const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = f * (dx * qx + dy * qy + dz * qz); if (v < 0 || u + v > 1) continue; const t = f * (bx * qx + by * qy + bz * qz); if (t > 0 && t < far) return true;
      }
    }
    return false;
  }
}
const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), I = new THREE.Matrix4(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), D = new THREE.Vector3(), BOX = [[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [0, 2, 6], [0, 6, 4], [1, 5, 7], [1, 7, 3]];
const solid = (o) => { const m = o.material; return o.isMesh && m && !Array.isArray(m) && !m.transparent && m.maskNode && m.userData.window; }, count = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
function put(T, g, m, keep = null) { const p = g.attributes.position, ix = g.index, n = count(g) * 3, v = new Float32Array(p.count * 3), e = m.elements; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); v[i * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; v[i * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; v[i * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; } for (let i = 0; i < n; i += 3) { const a = (ix ? ix.getX(i) : i) * 3, b = (ix ? ix.getX(i + 1) : i + 1) * 3, c = (ix ? ix.getX(i + 2) : i + 2) * 3; if (keep && !keep((v[a] + v[b] + v[c]) / 3, Math.max(v[a + 1], v[b + 1], v[c + 1]), (v[a + 2] + v[b + 2] + v[c + 2]) / 3)) continue; T.push(v[a], v[a + 1], v[a + 2], v[b], v[b + 1], v[b + 2], v[c], v[c + 1], v[c + 2]); } }
const boxed = (g) => { if (!g.boundingBox) g.computeBoundingBox(); const { min, max } = g.boundingBox, b = new THREE.BufferGeometry(), v = []; for (let k = 0; k < 8; k++) v.push(k & 4 ? max.x : min.x, k & 2 ? max.y : min.y, k & 1 ? max.z : min.z); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.setIndex(BOX.flat()); return b; };

export class Sight {
  constructor(stage, course) { this.work = this.raise(stage, course); }
  /** Goes on with the making of it for so many milliseconds. True when it is ready to be asked. */
  step(ms = Infinity) { const end = performance.now() + ms; while (this.work) { if (this.work.next().done) this.work = null; else if (performance.now() > end) break; } return !this.work; }
  *raise(stage, course) {
    const T = []; this.stage = stage; for (const o of stage.statics.children) if (!o.material.transparent) put(T, o.geometry, I);
    // scenery below every line of sight to the route can never hide a marble: skip it
    const CELL = 3, seen = new Map(), low = (x, z) => { const i = Math.floor(x / CELL), j = Math.floor(z / CELL), k = i * 4096 + j; let y = seen.get(k); if (y === undefined) { y = Infinity; for (const { p } of course.path) y = Math.min(y, p[1] - 0.6 + Math.max(0, Math.hypot((i + 0.5) * CELL - p[0], (j + 0.5) * CELL - p[2]) - 6) * 0.2); seen.set(k, y); } return y; }, keep = (x, y, z) => y > low(x, z);
    const add = (o) => { const g = o.geometry, n = count(g); if (!o.isInstancedMesh) { if (n < 60000) put(T, g, o.matrixWorld, keep); return; } if (o.count > 1500) return; const q = n * o.count > 20000 && n > 12 ? boxed(g) : g; for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); M2.multiplyMatrices(o.matrixWorld, M); put(T, q, M2, keep); } };
    const D0 = stage.decor?.object; if (D0) { D0.updateMatrixWorld(true); const L = []; D0.traverseVisible((o) => { if (solid(o) && !o.userData.seeThrough) L.push(o); }); for (const o of L) { add(o); yield; } }
    for (const o of stage.decor?.occluders || []) { if (o.isObject3D) { o.updateWorldMatrix(true, false); add(o); continue; } const [x, y, z] = o.at, h = (o.h ?? o.r * 2) / 2; put(T, new THREE.CylinderGeometry(o.r * 0.8, o.r * 0.8, h * 2, 10), M.makeTranslation(x, y, z)); put(T, new THREE.CylinderGeometry(o.r, o.r, h, 10), M); }
    const goal = stage.pieces.goal.object; goal.updateMatrixWorld(true); goal.traverse((o) => { if (solid(o)) add(o); }); this.still = Object.assign(Object.create(Tree.prototype), yield* Tree.grow(T));
    const A = stage.pieces, defs = [...course.movers, ...course.props]; this.moving = []; for (const [i, { object: o }] of [...A.movers, ...A.props, ...A.actors].entries()) { const L = [], inv = new THREE.Matrix4(); o.updateMatrixWorld(true); inv.copy(o.matrixWorld).invert(); o.traverse((c) => { if (!solid(c) || c.isInstancedMesh) return; const n = count(c.geometry); put(L, n > 6000 ? boxed(c.geometry) : c.geometry, M.multiplyMatrices(inv, c.matrixWorld)); }); if (!L.length && defs[i]?.shape) { const { positions: p, indices: x } = shapeMesh(defs[i].shape); for (const k of x) L.push(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]); } // blocks drawn from a shared pool have no mesh of their own
      const tree = new Tree(L); if (tree.n) this.moving.push({ o, tree, r: Math.sqrt(tree.r2) }); yield; }
  }
  /** Is the straight line from a to b (THREE vectors) free? gap: distance left out at the far end. */
  clear(a, b, gap = 0.8) {
    D.subVectors(b, a); const l = D.length(), far = l - gap - 1; if (far <= 0) return true; const x = D.x / l, y = D.y / l, z = D.z / l, ox = b.x - x * gap, oy = b.y - y * gap, oz = b.z - z * gap; if (this.still.hit(ox, oy, oz, -x, -y, -z, far)) return false; // from the marble outwards: what hides it is usually close
    for (const m of this.moving) {
      const { o, tree } = m; if (!o.visible) continue; const s = o.scale.x, px = o.position.x - ox, py = o.position.y - oy, pz = o.position.z - oz, t = Math.min(far, Math.max(0, -(px * x + py * y + pz * z))), r = m.r * s; if ((px + x * t) ** 2 + (py + y * t) ** 2 + (pz + z * t) ** 2 > r * r || s < 0.05) continue;
      Q.copy(o.quaternion).invert(); P.set(-px, -py, -pz).applyQuaternion(Q).divideScalar(s); S.set(-x, -y, -z).applyQuaternion(Q); if (tree.hit(P.x, P.y, P.z, S.x, S.y, S.z, far / s)) return false;
    }
    return true;
  }
}

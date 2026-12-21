// Collision data comes from the same bevels, handrails, archivolts and
// hinge leaves used for drawing. A two-level hierarchy of contiguous index
// runs costs about 1.1 bytes / triangle. No second simplified museum to edit.
import * as T from 'three';
import { V } from './math.js';
const block = 24,
  batch = 18,
  inf = Number.POSITIVE_INFINITY;
const origin = V(),
  corner = V(),
  separation = V(),
  incoming = V(),
  delta = V();
const tri = new T.Triangle(),
  near = V(),
  inverse = new T.Matrix4();
const hit = { normal: V(), depth: 0, label: '' };
function boxes(positions, index) {
  const count = Math.ceil(index.length / (3 * block)),
    major = Math.ceil(count / batch);
  const fine = new Float32Array(6 * count),
    coarse = new Float32Array(6 * major);
  for (let i = 0; i < major; i++) {
    let x0 = inf,
      y0 = inf,
      z0 = inf,
      x1 = -inf,
      y1 = -inf,
      z1 = -inf;
    const end = Math.min((i + 1) * batch, count);
    for (let j = i * batch; j < end; j++) {
      let a = inf,
        b = inf,
        c = inf,
        d = -inf,
        e = -inf,
        f = -inf;
      const stop = Math.min((j + 1) * 3 * block, index.length);
      for (let k = j * 3 * block; k < stop; k++) {
        const p = index[k] * 3,
          x = positions[p],
          y = positions[p + 1],
          z = positions[p + 2];
        a = Math.min(a, x);
        b = Math.min(b, y);
        c = Math.min(c, z);
        d = Math.max(d, x);
        e = Math.max(e, y);
        f = Math.max(f, z);
      }
      const o = j * 6;
      fine[o] = a;
      fine[o + 1] = b;
      fine[o + 2] = c;
      fine[o + 3] = d;
      fine[o + 4] = e;
      fine[o + 5] = f;
      x0 = Math.min(x0, a);
      y0 = Math.min(y0, b);
      z0 = Math.min(z0, c);
      x1 = Math.max(x1, d);
      y1 = Math.max(y1, e);
      z1 = Math.max(z1, f);
    }
    const o = i * 6;
    coarse[o] = x0;
    coarse[o + 1] = y0;
    coarse[o + 2] = z0;
    coarse[o + 3] = x1;
    coarse[o + 4] = y1;
    coarse[o + 5] = z1;
  }
  return { fine, coarse, index, positions };
}
// Immutable indexed drawings can be reused when a plinth grows a moving
// part. Do not rebuild the court's entire contact hierarchy on each visit.
const contactCache = new WeakMap();
export function prepareContact(r) {
  if (r.shell) return r.shell;
  const shell = (r.shell = []);
  r.scene.traverse((m) => {
    if (!m.isMesh || !m.userData.stonework) return;
    const g = m.geometry;
    if (!g.index || !g.attributes.position) return;
    let data = contactCache.get(g);
    if (!data || data.index !== g.index.array || data.positions !== g.attributes.position.array) {
      data = boxes(g.userData.opening || g.attributes.position.array, g.index.array);
      if (g.userData.opening) data.positions = g.attributes.position.array;
      contactCache.set(g, data);
    }
    if (!g.boundingBox) g.computeBoundingBox();
    const rigid = m.matrixAutoUpdate && m.parent === r.scene && !m.userData.moving;
    shell.push({ ...data, m, rigid });
  });
  return shell;
}
const outside = (b, i, x, y, z, d) =>
  x + d < b[i] ||
  x - d > b[i + 3] ||
  y + d < b[i + 1] ||
  y - d > b[i + 4] ||
  z + d < b[i + 2] ||
  z - d > b[i + 5];
// Accept an initial overlap (a camera taken over inches above a surface)
// without ever popping it out. Only cancel motion into that surface.
export function contact(r, p, prev, radius, player = true) {
  const data = prepareContact(r);
  hit.depth = 0;
  const limit = radius * radius;
  let closest = limit;
  for (const obj of data) {
    const { m, index, positions, fine, coarse, rigid } = obj;
    if (!m.visible && !m.userData.range) continue;
    const slab = m.userData.interval;
    if (slab && (p.x < slab.x - radius || p.x >= slab.y + radius)) continue;
    let reach = radius;
    origin.copy(p);
    if (!rigid) {
      m.updateWorldMatrix(true, false);
      inverse.copy(m.matrixWorld).invert();
      origin.applyMatrix4(inverse);
      // A w-leaf isn't affine. Bound the inverse image using the corners
      // of an enclosing cube, and do the final distance test in world space.
      reach = 0;
      for (let j = 0; j < 8; j++) {
        corner
          .set(j & 1 ? radius : -radius, j & 2 ? radius : -radius, j & 4 ? radius : -radius)
          .add(p)
          .applyMatrix4(inverse)
          .sub(origin);
        reach = Math.max(reach, Math.abs(corner.x), Math.abs(corner.y), Math.abs(corner.z));
      }
    }
    if (m.geometry.boundingBox.distanceToPoint(origin) > reach * 1.734) continue;
    const { x, y, z } = origin;
    for (let i = 0; i < coarse.length; i += 6) {
      if (outside(coarse, i, x, y, z, reach)) continue;
      const end = Math.min((i + 6) * batch, fine.length);
      for (let j = i * batch; j < end; j += 6) {
        if (outside(fine, j, x, y, z, reach)) continue;
        const stop = Math.min(((j + 6) * block) / 2, index.length);
        for (let k = (j * block) / 2; k < stop; k += 3) {
          tri.a.fromArray(positions, index[k] * 3);
          tri.b.fromArray(positions, index[k + 1] * 3);
          tri.c.fromArray(positions, index[k + 2] * 3);
          if (!rigid) {
            tri.a.applyMatrix4(m.matrixWorld);
            tri.b.applyMatrix4(m.matrixWorld);
            tri.c.applyMatrix4(m.matrixWorld);
          }
          tri.closestPointToPoint(p, near);
          if (m.half && m.half.side(near) < -0.000012) continue;
          if (slab && (near.x < slab.x || near.x >= slab.y)) continue;
          separation.subVectors(p, near);
          const sq = separation.lengthSq();
          if (!(sq < closest)) continue;
          incoming.subVectors(prev, near);
          if (sq < 1e-16) separation.copy(incoming);
          if (separation.lengthSq() < 1e-16) continue;
          separation.normalize();
          if (separation.dot(incoming) < 0) separation.negate();
          const offset = delta.subVectors(prev, p).dot(separation);
          const depth = radius - Math.sqrt(sq);
          if (player && offset <= 1e-7) continue;
          const amount = player ? Math.min(depth, offset) : depth;
          if (amount <= hit.depth + 1e-7) continue;
          hit.normal.copy(separation);
          hit.depth = amount;
          hit.label = m.name;
          if (!player) closest = sq;
        }
      }
    }
  }
  return hit.depth > 0.000001 ? hit : null;
}
const lower = V(),
  past = V();
// Three Gauss-Seidel projections are enough for a floor and a corner.
// Pass a velocity for a ball; the walker's desired velocity is independent.
export function constrain(r, p, prev, radius, velocity = null, chest = null) {
  let impulse = 0;
  for (let i = 0; i < 3; i++) {
    const h = contact(r, p, prev, radius, !velocity);
    if (!h) break;
    p.addScaledVector(h.normal, h.depth);
    if (velocity) {
      const f = velocity.dot(h.normal);
      if (f < 0) {
        impulse = Math.max(impulse, -f);
        velocity.addScaledVector(h.normal, -f * (f < -0.49 ? 1.38 : 1));
      }
    }
  }
  if (chest) {
    const h = contact(r, lower.copy(p).sub(chest), past.copy(prev).sub(chest), 0.115, true);
    if (h) p.addScaledVector(h.normal, h.depth);
  }
  return impulse;
}

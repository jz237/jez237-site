// Vertical contact queries on the instanced rockwork. Raycasting the
// whole scene separately for each toe caused stalls when the flyers
// looked for a ledge. Bin the bounds once and project only blocks under
// a candidate. Nothing runs until the first actual search for a perch.
import { Box3, Matrix4, Vector3 } from 'three';

const tile = (x) => Math.floor(x * 5);
const id = (x, z) => x + 256 * z;
const v = new Vector3();

function triangles(block) {
  const { geometry: g, matrix } = block;
  const p = g.attributes.position;
  const xyz = new Float32Array(3 * p.count);
  for (let i = 0; i < p.count; i++)
    v.fromBufferAttribute(p, i)
      .applyMatrix4(matrix)
      .toArray(xyz, i * 3);
  const index = g.index?.array;
  const count = index?.length || p.count;
  const faces = new Float32Array(count * 3);
  // The cave is a continuous mesh with thousands of triangles. Split it
  // into the same small tiles used by the individual blocks.
  const split = p.count > 512;
  const bins = split ? new Map() : null;
  let n = 0;
  for (let j = 0; j < count; j += 3) {
    const a = (index ? index[j] : j) * 3,
      b = (index ? index[j + 1] : j + 1) * 3,
      c = (index ? index[j + 2] : j + 2) * 3;
    const x = xyz[a],
      y = xyz[a + 1],
      z = xyz[a + 2];
    const dx = xyz[b] - x,
      dz = xyz[b + 2] - z,
      ex = xyz[c] - x,
      ez = xyz[c + 2] - z;
    const det = dx * ez - ex * dz;
    if (det >= -1e-11) continue;
    if (split) {
      const endX = tile(Math.max(x, xyz[b], xyz[c])),
        endZ = tile(Math.max(z, xyz[b + 2], xyz[c + 2]));
      for (let ix = tile(Math.min(x, xyz[b], xyz[c])); ix <= endX; ix++)
        for (let iz = tile(Math.min(z, xyz[b + 2], xyz[c + 2])); iz <= endZ; iz++) {
          const key = id(ix, iz);
          if (!bins.has(key)) bins.set(key, []);
          bins.get(key).push(n);
        }
    }
    faces[n++] = x;
    faces[n++] = z;
    faces[n++] = y;
    faces[n++] = ez / det;
    faces[n++] = -ex / det;
    faces[n++] = -dz / det;
    faces[n++] = dx / det;
    faces[n++] = xyz[b + 1] - y;
    faces[n++] = xyz[c + 1] - y;
  }
  if (split) block.bins = bins;
  return (block.faces = faces.slice(0, n));
}

export function ledges(mod) {
  const cells = new Map();
  const box = new Box3();
  const instance = new Matrix4();
  function add(mesh, matrix) {
    const g = mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    box.copy(g.boundingBox).applyMatrix4(matrix);
    if (box.max.y < 0.21) return;
    const item = { geometry: g, matrix: matrix.clone(), bounds: box.clone(), faces: null };
    for (let i = tile(box.min.x); i <= tile(box.max.x); i++)
      for (let j = tile(box.min.z); j <= tile(box.max.z); j++) {
        const key = id(i, j);
        if (!cells.has(key)) cells.set(key, []);
        cells.get(key).push(item);
      }
  }
  for (const group of [mod.rocks?.group, mod.group.getObjectByName('den')]) {
    if (!group) continue;
    group.updateWorldMatrix(true, true);
    group.traverse((o) => {
      if (o.isInstancedMesh) {
        for (let i = 0; i < o.count; i++) {
          o.getMatrixAt(i, instance);
          add(o, instance.premultiply(o.matrixWorld));
        }
      } else if (o.isMesh) add(o, o.matrixWorld);
    });
  }
  for (const bucket of cells.values()) bucket.sort((a, b) => b.bounds.max.y - a.bounds.max.y);

  return (x, z) => {
    const key = id(tile(x), tile(z));
    const group = cells.get(key);
    if (!group) return -Infinity;
    let top = -Infinity;
    for (const rock of group) {
      const { min, max } = rock.bounds;
      if (max.y <= top) break;
      if (x < min.x || x > max.x || z < min.z || z > max.z) continue;
      const a = rock.faces || triangles(rock);
      const subset = rock.bins?.get(key);
      if (rock.bins && !subset) continue;
      const length = subset ? subset.length : a.length / 9;
      for (let k = 0; k < length; k++) {
        const i = subset ? subset[k] : 9 * k;
        const dx = x - a[i],
          dz = z - a[i + 1];
        const u = dx * a[i + 3] + dz * a[i + 4];
        if (u < 0 || u > 1) continue;
        const v = dx * a[i + 5] + dz * a[i + 6];
        if (v < 0 || v + u > 1) continue;
        top = Math.max(top, a[i + 2] + u * a[i + 7] + v * a[i + 8]);
      }
    }
    return top;
  };
}

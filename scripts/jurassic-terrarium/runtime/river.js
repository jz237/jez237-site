// Contact follows the stream mesh. The erosion mask is narrower than the
// water, and the lake also extends underneath the last stone step. Sample
// the topmost wet triangle, including the same blend into the lake.
import { groundY } from './soil.js';
import { MathUtils, Vector3 } from 'three';

const { smoothstep } = MathUtils;
const cell = (n) => Math.floor(n * 16);
const key = (x, z) => x + 512 * z;
const mix = (a, b, t) => a + (b - a) * t;

export function mapChannel(ctx) {
  const water = ctx.modules.water,
    ribbon = water?.river?.ribbon,
    g = ribbon?.geometry;
  if (!g?.attributes.aSide || !g.index) return;
  const { position, aFlow, aSide, aDir } = g.attributes,
    indices = g.index.array;
  const { uLipS, uPoolS } = ribbon.material.uniforms;
  const n = position.count;
  const X = new Float32Array(n),
    Z = new Float32Array(n),
    rise = new Float32Array(n);
  const cells = new Map();
  let minX = Infinity,
    maxX = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity,
    maxY = 0;
  const bary = new Float32Array((indices.length / 3) * 4);
  // Average over the little travelling waves. Every leg should enter the
  // mean surface once, not start another splash on every crest.
  for (let i = 0; i < n; i++) {
    const side = Math.abs(aFlow.getY(i));
    const drift = 0.02878 * (1 - smoothstep(side, 0.59, 1)) * smoothstep(aFlow.getZ(i), 0.23, 0.81);
    X[i] = position.getX(i) + aDir.getX(i) * drift;
    Z[i] = position.getZ(i) + aDir.getY(i) * drift;
    minX = Math.min(minX, X[i]);
    maxX = Math.max(maxX, X[i]);
    minZ = Math.min(minZ, Z[i]);
    maxZ = Math.max(maxZ, Z[i]);
    maxY = Math.max(maxY, position.getY(i));
    rise[i] = 0.012 * (1 - smoothstep(side, 0.6, 1));
  }
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2];
    const ax = X[a],
      az = Z[a],
      bx = X[b] - ax,
      bz = Z[b] - az,
      cx = X[c] - ax,
      cz = Z[c] - az;
    const det = bx * cz - cx * bz;
    if (det >= -1e-10) continue;
    const k = (i / 3) * 4;
    bary[k] = cz / det;
    bary[k + 1] = -cx / det;
    bary[k + 2] = -bz / det;
    bary[k + 3] = bx / det;
    const xmax = cell(Math.max(ax, X[b], X[c])),
      zmax = cell(Math.max(az, Z[b], Z[c]));
    for (let x = cell(Math.min(ax, X[b], X[c])); x <= xmax; x++)
      for (let z = cell(Math.min(az, Z[b], Z[c])); z <= zmax; z++) {
        const k = key(x, z);
        let list = cells.get(k);
        if (!list) cells.set(k, (list = []));
        list.push(i);
      }
  }
  const level = (i, flow, lake) => {
    const r = position.getY(i) + flow * rise[i],
      e = aSide.getY(i);
    return e < 1.5 ? Math.max(lake, mix(lake, r, smoothstep(e, 0.98, 1.35))) + 0.0015 : r;
  };
  // A small bucket of local triangles replaces a full spline search on
  // every probe. Return the current direction for wake transport as well.
  water.jtChannel = (x, z, out) => {
    const list = cells.get(key(cell(x), cell(z)));
    if (!list) return null;
    const lake = water.level,
      flow = (water.flow ?? 1) - 1;
    let top = -Infinity;
    for (const i of list) {
      const a = indices[i],
        k = (i / 3) * 4,
        dx = x - X[a],
        dz = z - Z[a];
      const u = dx * bary[k] + dz * bary[k + 1];
      if (u < -0.00001 || u > 1.00001) continue;
      const v = dx * bary[k + 2] + dz * bary[k + 3],
        w = 1 - u - v;
      if (v < -0.00001 || w < -0.00001) continue;
      const b = indices[i + 1],
        c = indices[i + 2];
      const edge = Math.abs(w * aFlow.getY(a) + u * aFlow.getY(b) + v * aFlow.getY(c));
      if (edge > 0.917) continue;
      const s = w * aSide.getZ(a) + u * aSide.getZ(b) + v * aSide.getZ(c);
      if (s < 0.028 || (s > uLipS.value - 0.017 && s < uPoolS.value - 0.001)) continue;
      const h = w * level(a, flow, lake) + u * level(b, flow, lake) + v * level(c, flow, lake);
      if (h <= lake + 0.007 || h <= top) continue;
      top = h;
      if (out) {
        out.x = w * aDir.getX(a) + u * aDir.getX(b) + v * aDir.getX(c);
        out.z = w * aDir.getY(a) + u * aDir.getY(b) + v * aDir.getY(c);
        out.grade = w * aFlow.getZ(a) + u * aFlow.getZ(b) + v * aFlow.getZ(c);
        out.edge = edge;
      }
    }
    return top > -Infinity && top > groundY(ctx, x, z) + 0.003 ? top : null;
  };
  // Pick the water in the ray's path, even at a shallow angle where
  // projecting a riverbed hit straight up can miss the stream entirely.
  // Walk projected grid cells front to back, then check the nearest bank.
  const A = new Vector3(),
    B = new Vector3(),
    C = new Vector3(),
    hit = new Vector3(),
    land = new Vector3();
  const vertex = (i, out) => out.set(X[i], level(i, (water.flow ?? 1) - 1, water.level), Z[i]);
  water.jtRay = (ray, out, limit = Infinity) => {
    const { origin: o, direction: d } = ray;
    let enter = 0,
      leave = limit;
    function slab(at, vel, lo, hi) {
      if (Math.abs(vel) < 1e-9) return at >= lo && at <= hi;
      const a = (lo - at) / vel,
        b = (hi - at) / vel;
      enter = Math.max(enter, Math.min(a, b));
      leave = Math.min(leave, Math.max(a, b));
      return enter <= leave;
    }
    if (!slab(o.x, d.x, minX, maxX) || !slab(o.z, d.z, minZ, maxZ) || !slab(o.y, d.y, water.level, maxY + 0.04))
      return null;
    let x = cell(o.x + d.x * enter),
      z = cell(o.z + d.z * enter);
    const sx = Math.sign(d.x),
      sz = Math.sign(d.z);
    const stepx = sx ? 1 / Math.abs(16 * d.x) : Infinity,
      stepz = sz ? 1 / Math.abs(16 * d.z) : Infinity;
    let tx = sx ? ((x + (sx > 0 ? 1 : 0)) / 16 - o.x) / d.x : Infinity;
    let tz = sz ? ((z + (sz > 0 ? 1 : 0)) / 16 - o.z) / d.z : Infinity;
    let nearest = Infinity;
    while (enter <= leave) {
      const list = cells.get(key(x, z));
      if (list)
        for (const i of list) {
          if (
            !ray.intersectTriangle(vertex(indices[i], A), vertex(indices[i + 1], B), vertex(indices[i + 2], C), true, hit)
          )
            continue;
          const distance = o.distanceTo(hit);
          if (distance > leave + 0.0001 || distance >= nearest) continue;
          const y = water.jtChannel(hit.x, hit.z);
          if (y != null && Math.abs(y - hit.y) < 0.004) nearest = distance;
        }
      if (nearest <= Math.min(tx, tz) || Math.min(tx, tz) > leave) break;
      if (tx < tz) {
        x += sx;
        enter = tx;
        tx += stepx;
      } else {
        z += sz;
        enter = tz;
        tz += stepz;
      }
    }
    if (!Number.isFinite(nearest)) return null;
    const obstruction = ctx.terrain.raycast(ray, land, nearest + 0.1);
    if (obstruction && obstruction.distanceTo(o) < nearest - 0.008) return null;
    if (out) ray.at(nearest, out);
    return nearest;
  };
}

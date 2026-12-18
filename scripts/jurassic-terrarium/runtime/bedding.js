import { groundY } from './soil.js';
import {
  BufferGeometry,
  Float32BufferAttribute,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  RepeatWrapping,
  LinearMipmapLinearFilter,
  LinearFilter,
  DataTexture,
  DoubleSide,
  Color,
} from 'three';
// The nesting scrape must be clear all the way to its rim. Groundcover
// and scenery are already placed by the time the guardian chooses a site.
export function clearSite(m, x, z) {
  if (!m) return true;
  const crowded = (p, extra) => (p.x - x) ** 2 + (p.z - z) ** 2 < ((p.r || 0) + extra) ** 2;
  if (m.flora.trunks.some((t) => crowded(t, 0.41))) return false;
  if (m.ctx.modules.vegetation?.trees?.some((t) => crowded(t, 0.36 + Math.min(0.23, t.radius || 0)))) return false;
  if (m.rocks?.stones?.some((t) => crowded(t, 0.338))) return false;
  if (m.ground?.obstacles.some((t) => crowded(t, 0.355))) return false;
  for (const l of m.ground?.logs || []) {
    const u = Math.max(-l.len * 0.5, Math.min(l.len * 0.5, (x - l.x) * l.dx + (z - l.z) * l.dz));
    if (Math.hypot(l.x + l.dx * u - x, l.z + l.dz * u - z) < 0.375 + l.width) return false;
  }
  return true;
}
export function seedFor(site) {
  let n = ((site.x * 73856093) ^ (site.z * 19349663)) >>> 0;
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}

export function clearGrowth(ctx, site) {
  const vegetation = ctx.modules.vegetation;
  // A cleared patch applies to both the dense grass and the flowers.
  // Compact the static instance buffers once, including their shadow pass.
  for (const mesh of [vegetation?.grass, vegetation?.flowers]) {
    const g = mesh?.geometry,
      root = g?.attributes.aRoot;
    if (!root?.isInstancedBufferAttribute) continue;
    const attrs = Object.values(g.attributes).filter((a) => a.isInstancedBufferAttribute);
    let front = 0;
    for (let i = 0; i < Math.min(root.count, g.instanceCount); i++) {
      const dx = root.getX(i) - site.x,
        dz = root.getZ(i) - site.z;
      if (dx * dx + dz * dz < (0.286 + 0.034 * root.getW(i)) ** 2) continue;
      if (front !== i) for (const a of attrs) a.copyAt(front, a, i);
      front++;
    }
    g.instanceCount = front;
    for (const a of attrs) a.needsUpdate = true;
  }
}

// One surface function serves the mesh, the shells and the feet. The rim
// leans with the hillside while the floor beneath the clutch stays shallow.
const { smoothstep, clamp } = MathUtils;
const tau = Math.PI * 2;
function outline(a) {
  return (
    1 + 0.049 * Math.sin(3 * a + 1.7) + 0.038 * Math.sin(5 * a - 0.3) + 0.026 * Math.sin(9 * a + 0.1) + 0.022 * Math.sin(15 * a + 0.45)
  );
}
export function nestLevel(dx, dz, site, soil) {
  const r = Math.hypot(dx, dz) / outline(Math.atan2(dz, dx));
  if (r > 0.338) return soil - 0.012;
  const n = Math.sin(dx * 76 + dz * 36) * Math.cos(dx * 32 - dz * 67);
  const inner = smoothstep(r, 0.075, 0.195),
    outer = 1 - smoothstep(r, 0.182, 0.315);
  const fold = (0.0105 + 0.0024 * n) * outer;
  const shoulder = inner * outer * (0.022 + 0.005 * n + 0.003 * Math.cos(dx * 49 + dz * 39));
  const depth = Math.max(-0.002, (site.y - soil) * 0.69) * (1 - smoothstep(r, 0.06, 0.201));
  return soil + depth + fold + shoulder - 0.009 * smoothstep(r, 0.267, 0.323);
}

// Mottled loam, crushed plant fibres, fine twigs and folded fronds, all
// batched into one static draw for both a wide view and a close approach.
export function nestBowl(n) {
  const { site, ctx } = n;
  const rng = seedFor(site);
  const simple = ctx.quality?.tier === 0;
  const pos = [],
    col = [],
    uv = [],
    ids = [];
  const level = (x, z) => nestLevel(x, z, site, groundY(ctx, x + site.x, z + site.z)) - site.y;
  const vertex = (x, y, z, c, f = 1) => {
    const i = pos.length / 3;
    pos.push(x, y, z);
    col.push(c.r * f, c.g * f, c.b * f);
    uv.push(x * 3.6 + 2 * y, z * 3.6 - 1.8 * y);
    return i;
  };
  const bark = new Color(0x805236),
    soil = new Color(0x654128),
    ochre = new Color(0xb18759),
    wet = new Color(0x4b3020);
  const moss = new Color(0x697537),
    fresh = new Color(0x90a342),
    c = new Color();
  const sides = simple ? 66 : 96,
    rings = simple ? 18 : 23;
  vertex(0, level(0, 0), 0, wet);
  for (let j = 1; j <= rings; j++) {
    const radius = (0.335 * j) / rings;
    for (let k = 0; k < sides; k++) {
      const a = ((k + (j % 2) * 0.27) * tau) / sides;
      const r = radius * outline(a),
        x = r * Math.cos(a),
        z = r * Math.sin(a);
      const root = smoothstep(radius, 0.196, 0.31);
      const patch = 0.5 + 0.22 * Math.sin(x * 71 + z * 11) + 0.18 * Math.cos(x * 43 - z * 72) + 0.1 * Math.cos(29 * z + 18 * x);
      const speck = 0.5 + (rng() - 0.5) * smoothstep(radius, 0.02, 0.088);
      c.copy(soil)
        .lerp(bark, patch)
        .lerp(ochre, speck * 0.31)
        .lerp(wet, (1 - smoothstep(radius, 0.06, 0.12)) * 0.34)
        .lerp(moss, root * (0.34 + patch * 0.65));
      for (const e of n.eggs) {
        const dist = Math.hypot(site.x + x - e.p.x, site.z + z - e.p.z);
        c.multiplyScalar(0.44 + 0.56 * smoothstep(dist, 0.009, 0.048));
      }
      const h = level(x, z) + 0.002 * (speck - 0.5) * smoothstep(radius, 0.083, 0.172);
      const i = vertex(x, h, z, c, (0.83 + 0.45 * speck) * (0.92 + root * 0.17));
      const next = k + 1 === sides ? i - sides + 1 : i + 1;
      if (j === 1) ids.push(0, next, i);
      else ids.push(i - sides, next - sides, i, i, next - sides, next);
    }
  }

  const palette = [0xb2844b, 0x805436, 0x96603a, 0xd3a860, 0x967638, 0xb07c50, 0x765232, 0x8b7843, 0x693e26];
  // A leaf has a curved midrib, taper, a tip that curls up near one
  // end and a shadowed fold. Stalks largely follow the ring.
  function blade(x, z, a, len, w, h, bend, tint, green = false, steps = 4) {
    const fx = Math.cos(a),
      fz = Math.sin(a),
      curl = rng() * 0.38 + 0.15;
    let prev;
    for (let j = 0; j <= steps; j++) {
      const t = j / steps,
        u = t - 0.5,
        s = Math.sin(t * Math.PI);
      const dx = x + fx * len * u - fz * bend * s,
        dz = z + fz * len * u + fx * bend * s;
      const spread = w * (0.019 + 0.99 * Math.pow(Math.max(0, s), 0.68)) * (1.2 - t * 0.43);
      const y = level(dx, dz) + h + w * (0.22 * s + 0.47 * t * t);
      const shade = 0.69 + 0.43 * t + 0.07 * s;
      const i = vertex(dx - fz * spread, y + w * (curl + 0.25 * t) * s, dz + fx * spread, tint, shade);
      vertex(dx, y + w * 0.087 * s, dz, tint, shade * (green ? 1.42 : 1.18));
      vertex(dx + fz * spread, y + w * (curl + 0.28 * (1 - t)) * s, dz - fx * spread, tint, shade * 0.82);
      if (j) ids.push(prev, prev + 1, i, i, prev + 1, i + 1, prev + 1, prev + 2, i + 1, i + 1, prev + 2, i + 2);
      prev = i;
    }
  }
  const leaf = new Color();
  for (let k = 0; k < (simple ? 238 : 395); k++) {
    const a = k * 2.399963,
      r = (0.076 + 0.2 * (rng() + rng()) * 0.5) * outline(a);
    const x = r * Math.cos(a),
      z = r * Math.sin(a),
      l = 0.032 + rng() * 0.093;
    const w = (k % 3 ? 0.0016 : 0.0048) * (0.57 + rng());
    const dir = a + 1.57 + (rng() - 0.5) * 1.19 + (k % 2 ? Math.PI : 0);
    leaf.setHex(palette[k % palette.length]);
    leaf.multiplyScalar((0.87 + 0.25 * rng()) * (0.68 + (0.38 * k) / (simple ? 238 : 395)));
    blade(x, z, dir, l, w, 0.0004 + 0.0039 * rng(), l * (rng() - 0.5) * 0.23, leaf, false, k % 3 ? 3 : 5);
  }
  for (let k = 0; k < (simple ? 55 : 89); k++) {
    const a = rng() * tau,
      r = Math.sqrt(rng()) * 0.128;
    const x = r * Math.cos(a),
      z = r * Math.sin(a);
    leaf.setHex(palette[k % palette.length]).multiplyScalar(0.62 + 0.45 * rng());
    blade(x, z, a + rng() * 3, 0.012 + rng() * 0.033, 0.0005 + 0.0006 * rng(), 0.0005, 0.0025, leaf, false, 2);
  }
  // Fallen pinnate fern tips. Every leaflet starts at the same rachis.
  for (let k = 0; k < 14; k++) {
    const angle = k * 2.39996,
      r = (0.165 + rng() * 0.12) * outline(angle);
    const dir = angle + 1.45 + (rng() - 0.5) * 1.33,
      dx = Math.cos(dir),
      dz = Math.sin(dir);
    const x = Math.cos(angle) * r,
      z = Math.sin(angle) * r;
    const len = 0.068 + rng() * 0.094;
    leaf.copy(moss).lerp(k % 3 ? fresh : ochre, rng() * 0.85);
    if (k % 3 === 0) leaf.lerp(bark, 0.46);
    const y = 0.002 + rng() * 0.003;
    blade(x, z, dir, len, 0.00125, y + 0.0008, 0, leaf, true, 7);
    const pairs = simple ? 6 : 9;
    for (let j = 0; j < pairs; j++) {
      const f = 0.11 + j * (0.79 / pairs),
        u = (f - 0.5) * len;
      for (const sign of [-1, 1]) {
        const a = dir + sign * (1.1 - 0.44 * f),
          l = len * (0.166 + 0.086 * Math.sin(Math.PI * f)) * (1.1 - 0.62 * f);
        const sx = x + dx * u + Math.cos(a) * l * 0.48,
          sz = z + dz * u + Math.sin(a) * l * 0.48;
        blade(sx, sz, a, l, len * 0.02, y, -sign * l * 0.055, leaf, true, 3);
      }
    }
  }
  // Tiny clods around the disturbed earth at the outer edge.
  for (let k = 0; k < (simple ? 128 : 260); k++) {
    const a = k * 2.39996,
      r = (0.103 + 0.212 * Math.pow(rng(), 0.54)) * outline(a);
    const x = r * Math.cos(a),
      z = r * Math.sin(a);
    const w = 0.003 + 0.01 * rng() ** 2;
    const y = Math.max(level(x, z), groundY(ctx, site.x + x, site.z + z) - site.y);
    leaf.copy(k % 3 ? soil : wet).lerp(r > 0.25 ? moss : ochre, rng() * 0.83);
    const top = vertex(x, y + w * 0.66, z, leaf, 1.1);
    for (let j = 0; j < 6; j++) {
      const b = a + (tau * j) / 6,
        rw = w * (0.64 + 0.53 * rng());
      vertex(x + rw * Math.cos(b), y - w * 0.29 + rng() * w * 0.43, z + rw * Math.sin(b) * 0.78, leaf, 0.5 + 0.33 * rng());
      ids.push(top, top + 1 + ((j + 1) % 6), top + 1 + j);
    }
  }
  const g = new BufferGeometry();
  n.debrisLevel = makeHeightMap(site, pos, ids);
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(ids);
  g.computeVertexNormals();
  const size = 192,
    data = new Uint8Array(size * size * 4);
  for (let i = 0; i < data.length; i += 4) {
    const v = clamp(221 + 59 * (rng() - 0.5) - 89 * rng() ** 8, 114, 255);
    data[i] = data[i + 1] = data[i + 2] = v;
    data[i + 3] = 255;
  }
  const map = new DataTexture(data, size, size);
  map.wrapS = map.wrapT = RepeatWrapping;
  map.generateMipmaps = true;
  map.magFilter = LinearFilter;
  map.minFilter = LinearMipmapLinearFilter;
  map.needsUpdate = true;
  const mound = new Mesh(g, new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, map, roughness: 1 }));
  mound.name = 'nest-bedding';
  mound.receiveShadow = true;
  mound.position.set(site.x, site.y, site.z);
  n.group.add(mound);
}

// Rasterise the upper surface once, including the ridges of individual
// leaves. Tiny pieces of the shell can then rest on a stem without a ray
// test against every triangle, even while shrinking into the litter.
function makeHeightMap(site, pos, tri) {
  const size = 180,
    mid = size / 2,
    scale = size / 0.72;
  const map = new Float32Array(size * size).fill(-Infinity);
  for (let i = 0; i < tri.length; i += 3) {
    const a = tri[i] * 3,
      b = tri[i + 1] * 3,
      c = tri[i + 2] * 3;
    const x = mid + pos[a] * scale,
      z = mid + pos[a + 2] * scale;
    const ux = (pos[b] - pos[a]) * scale,
      uz = (pos[b + 2] - pos[a + 2]) * scale;
    const vx = (pos[c] - pos[a]) * scale,
      vz = (pos[c + 2] - pos[a + 2]) * scale;
    const det = ux * vz - uz * vx;
    if (Math.abs(det) < 1e-7) continue;
    const minX = Math.max(0, Math.ceil(x + Math.min(0, ux, vx))),
      maxX = Math.min(size - 1, Math.floor(x + Math.max(0, ux, vx)));
    const minZ = Math.max(0, Math.ceil(z + Math.min(0, uz, vz))),
      maxZ = Math.min(size - 1, Math.floor(z + Math.max(0, uz, vz)));
    for (let j = minZ; j <= maxZ; j++)
      for (let k = minX; k <= maxX; k++) {
        const u = ((k - x) * vz - (j - z) * vx) / det,
          v = ((j - z) * ux - (k - x) * uz) / det;
        if (u >= 0 && v >= 0 && u + v <= 1) {
          const y = pos[a + 1] * (1 - u - v) + pos[b + 1] * u + pos[c + 1] * v;
          map[j * size + k] = Math.max(map[j * size + k], y + site.y);
        }
      }
  }
  return (x, z) => {
    const a = Math.floor((x - site.x) * scale + mid),
      b = Math.floor((z - site.z) * scale + mid);
    if (a < 0 || b < 0 || a >= size - 1 || b >= size - 1) return -Infinity;
    const i = b * size + a;
    return Math.max(map[i], map[i + 1], map[i + size], map[i + size + 1]);
  };
}

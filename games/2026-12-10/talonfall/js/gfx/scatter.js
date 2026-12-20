// Talonfall 2026 graphics: scenery library. Thirty-odd small original models (trees, rocks, huts, towers...)
// built from primitives once, then drawn thousands of times with GPU instancing.
// Per-vertex attribute aK = (kind, sway, spin): kind 0 = first instance colour, 1 = second, 2 = second + glowing, 3 = bark.
// spin is radians per second about the model's own upright axis, so one model can have a fixed base and a turning part.
import * as THREE from '../../vendor/three.module.min.js?v=20';
import { rng } from './util.js?v=20';
import { glowPatch, glowKey } from './glow.js?v=20';

const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S = new THREE.Vector3();
const part = (g, kind, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx, sway = 0) => ({ g, kind, x, y, z, rx, ry, rz, sx, sy, sz, sway });
const spin = (rate, ...ps) => { for (const p of ps) p.spin = rate; return ps; };
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const cyl = (rt, rb, h, seg = 8) => new THREE.CylinderGeometry(rt, rb, h, seg, 1);
const cone = (r, h, seg = 7) => new THREE.ConeGeometry(r, h, seg, 1);
const sph = (r, a = 10, b = 7) => new THREE.SphereGeometry(r, a, b);
const dome = (r, a = 12, b = 6) => new THREE.SphereGeometry(r, a, b, 0, Math.PI * 2, 0, Math.PI / 2);

// lumpy faceted blob
function lump(r, detail, seed, squashY = 1, amp = 0.28) {
  const g = new THREE.IcosahedronGeometry(r, detail);
  const rand = rng(seed);
  const p = g.attributes.position;
  const cache = new Map();
  for (let i = 0; i < p.count; i++) {
    const key = `${p.getX(i).toFixed(3)}_${p.getY(i).toFixed(3)}_${p.getZ(i).toFixed(3)}`;
    let k = cache.get(key);
    if (k === undefined) { k = 1 + (rand() - 0.5) * 2 * amp; cache.set(key, k); }
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * squashY, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return g;
}

function merge(parts) {
  let total = 0;
  const flat = parts.map((pt) => {
    const g = pt.g.index ? pt.g.toNonIndexed() : pt.g;
    E.set(pt.rx, pt.ry, pt.rz); Q.setFromEuler(E); P.set(pt.x, pt.y, pt.z); S.set(pt.sx, pt.sy, pt.sz);
    M4.compose(P, Q, S); g.applyMatrix4(M4);
    total += g.attributes.position.count;
    return g;
  });
  const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), ak = new Float32Array(total * 3);
  let o = 0, maxY = 0.001;
  flat.forEach((g, gi) => {
    pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
    const n = g.attributes.position.count;
    for (let i = 0; i < n; i++) { ak[(o + i) * 3] = parts[gi].kind; ak[(o + i) * 3 + 1] = parts[gi].sway; ak[(o + i) * 3 + 2] = parts[gi].spin || 0; maxY = Math.max(maxY, pos[(o + i) * 3 + 1]); }
    o += n;
  });
  for (let i = 0; i < total; i++) ak[i * 3 + 1] *= Math.max(0, pos[i * 3 + 1]) / maxY;
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('aK', new THREE.BufferAttribute(ak, 3));
  out.userData.h = maxY;
  return out;
}

const BUILD = {
  palm: () => {
    const ps = [part(cyl(0.05, 0.09, 2.2, 6), 3, 0.08, 1.1, 0, 0, 0, -0.07, 1, 1, 1, 0.5)];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ps.push(part(cone(0.2, 1.25, 4), i % 2, 0.16 + Math.cos(a) * 0.5, 2.1, Math.sin(a) * 0.5, 0, -a, -1.95, 1, 1, 0.3, 1));
    }
    return ps;
  },
  broadleaf: () => [
    part(cyl(0.08, 0.13, 0.9, 6), 3, 0, 0.45, 0),
    part(lump(0.8, 1, 11, 0.8), 0, 0, 1.45, 0, 0, 0, 0, 1, 1, 1, 0.8),
    part(lump(0.6, 1, 12, 0.8), 1, 0.5, 1.2, 0.25, 0, 0, 0, 1, 1, 1, 0.8),
    part(lump(0.55, 1, 13, 0.8), 0, -0.45, 1.15, -0.3, 0, 0, 0, 1, 1, 1, 0.8),
    part(lump(0.5, 1, 14, 0.8), 1, 0.05, 1.95, -0.05, 0, 0, 0, 1, 1, 1, 1),
  ],
  conifer: () => [
    part(cyl(0.07, 0.11, 0.6, 6), 3, 0, 0.3, 0),
    part(cone(0.78, 1.1, 8), 0, 0, 0.95, 0, 0, 0, 0, 1, 1, 1, 0.4),
    part(cone(0.6, 1.0, 8), 0, 0, 1.55, 0, 0, 0.4, 0, 1, 1, 1, 0.6),
    part(cone(0.42, 0.9, 8), 0, 0, 2.1, 0, 0, 0.8, 0, 1, 1, 1, 0.8),
    part(cone(0.26, 0.75, 8), 1, 0, 2.62, 0, 0, 0, 0, 1, 1, 1, 1),
  ],
  redwood: () => [
    part(cyl(0.16, 0.3, 3.4, 8), 1, 0, 1.7, 0),
    part(cone(0.95, 1.3, 8), 0, 0, 2.7, 0, 0, 0, 0, 1, 1, 1, 0.3),
    part(cone(0.8, 1.25, 8), 0, 0, 3.3, 0, 0, 0.5, 0, 1, 1, 1, 0.5),
    part(cone(0.6, 1.15, 8), 0, 0, 3.9, 0, 0, 1.0, 0, 1, 1, 1, 0.8),
    part(cone(0.36, 0.95, 8), 0, 0, 4.45, 0, 0, 0, 0, 1, 1, 1, 1),
  ],
  fern: () => { const ps = []; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ps.push(part(cone(0.16, 0.7, 4), i % 2, Math.cos(a) * 0.22, 0.26, Math.sin(a) * 0.22, 0, -a, -1.15, 1, 1, 0.35, 1)); } return ps; },
  scrub: () => [part(lump(0.38, 0, 21, 0.7), 0, 0, 0.22, 0, 0, 0, 0, 1, 1, 1, 0.6), part(lump(0.28, 0, 22, 0.7), 1, 0.3, 0.16, 0.1, 0, 0, 0, 1, 1, 1, 0.6), part(lump(0.24, 0, 23, 0.7), 0, -0.24, 0.14, -0.18, 0, 0, 0, 1, 1, 1, 0.6)],
  reeds: () => { const ps = []; const r = rng(31); for (let i = 0; i < 9; i++) ps.push(part(cone(0.03, 0.8 + r() * 0.5, 3), i % 2, (r() - 0.5) * 0.6, 0.42, (r() - 0.5) * 0.6, (r() - 0.5) * 0.3, 0, (r() - 0.5) * 0.3, 1, 1, 1, 1)); return ps; },
  mangrove: () => {
    const ps = [part(lump(0.95, 1, 41, 0.5), 0, 0, 1.25, 0, 0, 0, 0, 1, 1, 1, 0.7), part(lump(0.6, 1, 42, 0.55), 1, 0.55, 1.45, 0.2, 0, 0, 0, 1, 1, 1, 0.8)];
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ps.push(part(cyl(0.03, 0.04, 1.15, 4), 3, Math.cos(a) * 0.32, 0.5, Math.sin(a) * 0.32, Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5)); }
    return ps;
  },
  cactus: () => [
    part(cyl(0.13, 0.15, 1.5, 7), 0, 0, 0.75, 0), part(sph(0.13, 7, 4), 0, 0, 1.5, 0),
    part(cyl(0.08, 0.08, 0.45, 6), 0, 0.3, 0.8, 0, 0, 0, Math.PI / 2), part(cyl(0.08, 0.08, 0.5, 6), 1, 0.5, 1.05, 0),
    part(cyl(0.07, 0.07, 0.35, 6), 0, -0.25, 0.6, 0, 0, 0, Math.PI / 2), part(cyl(0.07, 0.07, 0.4, 6), 1, -0.4, 0.8, 0),
  ],
  rock: () => [part(lump(0.62, 1, 51, 0.62, 0.32), 0, 0, 0.18, 0), part(lump(0.36, 0, 52, 0.7, 0.3), 1, 0.52, 0.08, 0.3)],
  slag: () => [part(lump(0.7, 1, 61, 0.42, 0.3), 0, 0, 0.12, 0), part(lump(0.42, 0, 62, 0.5, 0.3), 1, 0.6, 0.06, -0.2), part(box(0.34, 0.24, 0.5), 0, -0.5, 0.1, 0.35, 0.2, 0.6, 0.1)],
  spire: () => [part(lump(0.7, 1, 71, 2.6, 0.22), 0, 0, 1.4, 0), part(lump(0.45, 1, 72, 2.2, 0.22), 1, 0.62, 0.75, 0.3), part(lump(0.36, 0, 73, 1.6, 0.25), 0, -0.5, 0.4, -0.35)],
  crystal: () => {
    const ps = []; const r = rng(81);
    for (let i = 0; i < 5; i++) {
      const h = 0.9 + r() * 1.5, rad = 0.12 + r() * 0.14, tx = (r() - 0.5) * 0.7, tz = (r() - 0.5) * 0.7, x = (r() - 0.5) * 0.7, z = (r() - 0.5) * 0.7;
      ps.push(part(cyl(rad, rad * 1.15, h, 6), 0, x, h / 2, z, tz, 0, -tx), part(cone(rad, rad * 2.2, 6), i < 2 ? 2 : 1, x + tx * h * 0.55, h + rad * 0.9, z + tz * h * 0.55, tz, 0, -tx));
    }
    return ps;
  },
  iceshard: () => {
    const ps = []; const r = rng(91);
    for (let i = 0; i < 5; i++) {
      const h = 0.8 + r() * 1.7, rad = 0.16 + r() * 0.2, tx = (r() - 0.5) * 0.8, tz = (r() - 0.5) * 0.8, x = (r() - 0.5) * 0.8, z = (r() - 0.5) * 0.8;
      ps.push(part(cone(rad, h, 5), i % 2, x, h / 2, z, tz, r() * 3, -tx));
    }
    return ps;
  },
  saltmound: () => [part(cone(0.85, 0.6, 10), 0, 0, 0.3, 0), part(cone(0.42, 0.34, 10), 1, 0, 0.5, 0)],
  coral: () => { const ps = []; const r = rng(101); for (let i = 0; i < 7; i++) ps.push(part(i % 3 === 0 ? cone(0.14, 0.5, 5) : lump(0.2, 0, 102 + i, 0.8), i % 2, (r() - 0.5) * 0.9, 0.16, (r() - 0.5) * 0.9)); return ps; },
  hut: () => [part(box(1.0, 0.6, 0.8), 0, 0, 0.3, 0), part(cone(0.82, 0.5, 4), 1, 0, 0.85, 0, 0, Math.PI / 4, 0, 1, 1, 0.82), part(box(0.16, 0.2, 0.02), 2, 0.2, 0.32, 0.41)],
  cabin: () => [part(box(1.3, 0.7, 1.0), 0, 0, 0.35, 0), part(cone(1.02, 0.6, 4), 1, 0, 1.0, 0, 0, Math.PI / 4, 0, 1, 1, 0.8), part(box(0.2, 0.5, 0.2), 0, 0.38, 1.1, 0.2), part(box(0.22, 0.22, 0.02), 2, -0.3, 0.38, 0.51), part(box(0.22, 0.22, 0.02), 2, 0.25, 0.38, 0.51)],
  stilt: () => { const ps = [part(box(1.2, 0.08, 1.0), 3, 0, 0.7, 0), part(box(0.9, 0.55, 0.75), 0, 0, 1.02, 0), part(cone(0.78, 0.45, 4), 1, 0, 1.5, 0, 0, Math.PI / 4, 0, 1, 1, 0.85)]; for (const [x, z] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) ps.push(part(cyl(0.04, 0.04, 0.75, 4), 3, x, 0.36, z)); return ps; },
  shed: () => [part(box(1.9, 0.75, 1.1), 0, 0, 0.38, 0), part(cyl(0.6, 0.6, 1.9, 3), 1, 0, 0.92, 0, 0, 0, Math.PI / 2, 0.55, 1, 1.02), part(box(0.5, 0.45, 0.03), 3, -0.4, 0.24, 0.56), part(box(0.16, 0.12, 0.03), 2, 0.5, 0.5, 0.56)],
  tank: () => [part(cyl(0.7, 0.7, 1.0, 14), 0, 0, 0.5, 0), part(dome(0.7, 14, 4), 1, 0, 1.0, 0, 0, 0, 0, 1, 0.35, 1), part(cyl(0.05, 0.05, 1.3, 5), 3, 0.78, 0.65, 0), part(box(0.5, 0.05, 0.05), 3, 0.5, 1.22, 0)],
  stack: () => [part(box(1.0, 0.6, 1.0), 0, 0, 0.3, 0), part(cyl(0.2, 0.32, 3.0, 10), 0, 0, 2.1, 0), part(cyl(0.24, 0.24, 0.12, 10), 3, 0, 2.6, 0), part(cyl(0.17, 0.17, 0.06, 10), 2, 0, 3.61, 0)],
  vent: () => [part(cone(0.9, 0.7, 9), 0, 0, 0.35, 0), part(cyl(0.34, 0.4, 0.2, 9), 0, 0, 0.72, 0), part(cyl(0.28, 0.28, 0.04, 9), 2, 0, 0.83, 0)],
  tower: () => {
    const ps = [part(box(1.2, 3.0, 1.2), 0, 0, 1.5, 0), part(box(0.8, 0.5, 0.7), 0, -0.15, 3.2, 0.1, 0, 0.3, 0.1), part(box(1.26, 0.06, 1.26), 3, 0, 1.0, 0), part(box(1.26, 0.06, 1.26), 3, 0, 2.0, 0)];
    const r = rng(111);
    for (let f = 0; f < 4; f++) for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
      if (r() < 0.6) continue;
      const lx = -0.36 + x * 0.36, ly = 0.35 + y * 0.52;
      const a = f * Math.PI / 2;
      ps.push(part(box(0.2, 0.26, 0.02), 2, Math.sin(a) * 0.61 + Math.cos(a) * lx, ly, Math.cos(a) * 0.61 - Math.sin(a) * lx, 0, a, 0));
    }
    return ps;
  },
  ruin: () => [part(box(1.4, 1.3, 0.22), 0, 0, 0.65, -0.5), part(box(0.22, 0.9, 1.1), 0, -0.6, 0.45, 0), part(box(0.6, 0.5, 0.22), 0, 0.5, 0.25, 0.45, 0, 0.2, 0), part(box(1.42, 0.1, 0.26), 1, 0, 1.33, -0.5), part(box(0.26, 0.1, 1.12), 1, -0.6, 0.92, 0), part(lump(0.3, 0, 121, 0.5), 1, 0.2, 0.1, 0)],
  pylon: () => { const ps = [part(cyl(0.05, 0.3, 3.0, 4), 0, 0, 1.5, 0), part(box(1.4, 0.06, 0.08), 0, 0, 2.5, 0), part(box(1.0, 0.06, 0.08), 0, 0, 2.9, 0)]; for (const x of [-0.65, 0.65]) ps.push(part(cyl(0.02, 0.02, 0.2, 4), 3, x, 2.4, 0)); return ps; },
  dish: () => [part(cyl(0.12, 0.2, 1.1, 8), 1, 0, 0.55, 0), ...spin(0.5, part(new THREE.SphereGeometry(0.95, 14, 6, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), 0, 0, 2.0, 0.2, 0.5, 0, 0), part(cyl(0.02, 0.02, 0.8, 4), 3, 0, 1.6, 0.42, 0.5, 0, 0), part(sph(0.07, 6, 4), 2, 0, 1.95, 0.62))],
  turbine: () => { const ps = [part(cyl(0.07, 0.14, 3.3, 8), 0, 0, 1.65, 0), part(box(0.22, 0.2, 0.5), 1, 0, 3.35, 0.05), part(sph(0.1, 8, 5), 2, 0, 3.35, 0.32)]; for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; ps.push(part(box(0.1, 1.3, 0.03), 0, Math.sin(a) * 0.65, 3.35 + Math.cos(a) * 0.65, 0.33, 0, 0, -a)); } return ps; },
  floodlight: () => [part(cyl(0.04, 0.07, 2.8, 5), 0, 0, 1.4, 0), part(box(0.7, 0.26, 0.12), 0, 0, 2.85, 0, 0.5, 0, 0), part(box(0.6, 0.18, 0.02), 2, 0, 2.82, 0.07, 0.5, 0, 0)],
  obelisk: () => [part(box(0.7, 0.25, 0.7), 1, 0, 0.12, 0), part(cyl(0.2, 0.32, 2.7, 4), 0, 0, 1.6, 0, 0, Math.PI / 4, 0), part(cone(0.28, 0.42, 4), 2, 0, 3.16, 0, 0, Math.PI / 4, 0)],
  colonnade: () => { const ps = [part(box(2.6, 0.16, 0.8), 1, 0, 0.08, 0), part(box(2.6, 0.2, 0.7), 0, 0, 1.6, 0), part(box(2.2, 0.22, 0.55), 1, 0, 1.8, 0)]; for (let i = 0; i < 5; i++) ps.push(part(cyl(0.1, 0.12, 1.35, 8), 0, -1.1 + i * 0.55, 0.83, 0)); return ps; },
  pipes: () => {
    const ps = [];
    for (const [z, r] of [[-0.42, 0.16], [0, 0.2], [0.42, 0.14]]) {
      ps.push(part(cyl(r, r, 3.4, 10), 0, 0, 0.62, z, 0, 0, Math.PI / 2));
      for (const x of [-1.1, 0, 1.1]) ps.push(part(cyl(r + 0.045, r + 0.045, 0.1, 10), 1, x, 0.62, z, 0, 0, Math.PI / 2));
    }
    for (const x of [-1.4, 1.4]) ps.push(part(box(0.16, 0.62, 1.3), 3, x, 0.31, 0));
    ps.push(part(box(0.3, 0.3, 0.3), 1, 0.5, 0.95, 0), part(box(0.12, 0.08, 0.12), 2, 0.5, 1.14, 0));
    return ps;
  },
  crates: () => {
    const ps = []; const r = rng(131);
    const cells = [[-0.75, 0, 0], [0.75, 0, 0.1], [-0.7, 0, 1.0], [0.1, 0.7, 0.05], [0.8, 0, -0.95], [-0.6, 0.7, 1.0]];
    cells.forEach(([x, y, z], i) => {
      ps.push(part(box(1.4, 0.66, 0.8), i % 2, x, 0.35 + y, z, 0, (r() - 0.5) * 0.2, 0));
      ps.push(part(box(0.33, 0.03, 0.18), 3, x, y + 0.69, z));
      ps.push(part(box(1.42, 0.06, 0.82), 3, x, 0.05 + y, z), part(box(0.095, 0.71, 0.84), 3, x + 0.35, 0.35 + y, z), part(box(0.095, 0.71, 0.84), 3, x - 0.35, 0.35 + y, z));
    });
    return ps;
  },
  reactor: () => {
    const ps = [part(cyl(1.0, 1.15, 0.3, 16), 3, 0, 0.15, 0), part(cyl(0.85, 0.9, 1.3, 16), 0, 0, 0.95, 0), part(cyl(0.88, 0.88, 0.14, 16), 2, 0, 0.95, 0), part(dome(0.85, 16, 6), 0, 0, 1.6, 0, 0, 0, 0, 1, 0.55, 1), part(cyl(0.2, 0.2, 0.16, 10), 2, 0, 2.1, 0)];
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78; ps.push(part(box(0.16, 1.5, 0.5), 1, Math.cos(a) * 1.0, 0.85, Math.sin(a) * 1.0, 0, -a, 0.18)); }
    return ps;
  },
  radiator: () => {
    const ps = [part(box(2.0, 0.2, 1.1), 3, 0, 0.1, 0)];
    for (let i = 0; i < 7; i++) ps.push(part(box(0.06, 1.1, 1.0), 0, -0.84 + i * 0.28, 0.75, 0, 0, 0, 0.12));
    ps.push(part(box(1.9, 0.08, 0.08), 2, 0, 1.32, 0.46), part(box(1.9, 0.1, 0.1), 1, 0, 0.3, -0.5), part(cyl(0.09, 0.09, 2.0, 8), 1, 0, 0.5, 0.52, 0, 0, Math.PI / 2));
    return ps;
  },
  antenna: () => {
    const ps = [part(box(0.7, 0.3, 0.7), 3, 0, 0.15, 0), part(cyl(0.05, 0.12, 3.2, 6), 0, 0, 1.9, 0), part(sph(0.09, 8, 6), 2, 0, 3.55, 0)];
    for (const [y, a] of [[2.2, 0.6], [2.8, 2.9]]) ps.push(part(new THREE.SphereGeometry(0.42, 12, 5, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38), 1, Math.sin(a) * 0.3, y + 0.35, Math.cos(a) * 0.3, 1.2, a, 0));
    for (const y of [1.2, 2.0]) ps.push(part(box(0.9, 0.04, 0.04), 0, 0, y, 0), part(box(0.04, 0.04, 0.9), 0, 0, y + 0.3, 0));
    return ps;
  },
  beacon: () => [part(cyl(0.22, 0.3, 0.2, 8), 3, 0, 0.1, 0), part(cyl(0.05, 0.07, 1.3, 6), 0, 0, 0.8, 0), part(cyl(0.16, 0.16, 0.14, 10), 2, 0, 1.5, 0), part(cone(0.2, 0.16, 10), 0, 0, 1.66, 0)],
  block: () => {
    const ps = [part(box(1.7, 1.5, 1.5), 0, 0, 0.75, 0), part(box(1.8, 0.1, 1.6), 3, 0, 1.55, 0), part(box(0.6, 0.35, 0.5), 1, -0.4, 1.78, 0.3), part(cyl(0.16, 0.16, 0.3, 8), 1, 0.5, 1.75, -0.35), part(box(0.9, 0.5, 0.7), 1, 0.3, 1.85, 0.1)];
    const r = rng(141);
    for (let f = 0; f < 4; f++) { const a = f * Math.PI / 2, half = f % 2 ? 0.86 : 0.76; for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { if (r() < 0.45) continue; const lx = -0.5 + x * 0.5; ps.push(part(box(0.3, 0.26, 0.02), 2, Math.sin(a) * half + Math.cos(a) * lx, 0.5 + y * 0.6, Math.cos(a) * half - Math.sin(a) * lx, 0, a, 0)); } }
    return ps;
  },
  // ---- working machinery (v2.4) ----
  // a big extractor fan for the floor of a shaft: fixed housing, turning rotor
  fan: () => {
    const ps = [part(cyl(2.5, 2.7, 0.5, 20), 3, 0, 0.25, 0), part(cyl(2.3, 2.3, 0.12, 20), 0, 0, 0.56, 0), part(cyl(2.36, 2.36, 0.08, 20), 2, 0, 0.36, 0)];
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.78; ps.push(part(box(0.5, 0.7, 0.5), 1, Math.cos(a) * 2.55, 0.35, Math.sin(a) * 2.55, 0, -a, 0)); }
    const rot = [part(cyl(0.46, 0.5, 0.5, 10), 1, 0, 0.75, 0), part(cyl(0.3, 0.3, 0.1, 10), 2, 0, 1.03, 0)];
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; rot.push(part(box(1.75, 0.07, 0.62), 0, Math.cos(a) * 1.25, 0.78, Math.sin(a) * 1.25, 0.34, -a, 0)); }
    return ps.concat(spin(2.6, ...rot));
  },
  // a slewing crane for the rim of a shaft: fixed mast, turning jib with its counterweight and hook
  crane: () => {
    const ps = [part(box(1.0, 0.3, 1.0), 3, 0, 0.15, 0), part(box(0.34, 2.5, 0.34), 0, 0, 1.5, 0), part(cyl(0.34, 0.34, 0.16, 10), 1, 0, 2.8, 0)];
    const jib = [part(box(4.6, 0.2, 0.26), 0, 1.5, 3.0, 0), part(box(0.9, 0.5, 0.6), 1, -1.0, 3.0, 0), part(box(0.5, 0.42, 0.5), 1, 0.15, 3.28, 0),
      part(box(0.03, 1.5, 0.03), 3, 3.5, 2.2, 0), part(box(0.34, 0.26, 0.34), 1, 3.5, 1.4, 0), part(box(0.16, 0.12, 0.16), 2, 3.72, 3.16, 0), part(box(0.16, 0.12, 0.16), 2, -1.4, 3.3, 0)];
    for (let i = 0; i < 5; i++) jib.push(part(box(0.05, 0.34, 0.05), 3, 0.3 + i * 0.75, 3.26, 0, 0, 0, (i % 2 ? 1 : -1) * 0.7));
    jib.push(part(box(3.3, 0.05, 0.05), 3, 1.8, 3.42, 0));
    return ps.concat(spin(0.22, ...jib));
  },
  // a pipe-and-truss span that crosses a shaft part-way down (model length runs along x)
  span: () => {
    const ps = [part(box(7.4, 0.2, 0.2), 0, 0, 0.5, -0.42), part(box(7.4, 0.2, 0.2), 0, 0, 0.5, 0.42), part(cyl(0.2, 0.2, 7.4, 8), 1, 0, 0.3, 0, 0, 0, Math.PI / 2), part(box(7.4, 0.05, 0.7), 3, 0, 0.62, 0)];
    for (let i = 0; i < 6; i++) ps.push(part(box(0.1, 0.12, 0.9), 0, -3.2 + i * 1.28, 0.5, 0));
    for (const x of [-2.6, 0, 2.6]) ps.push(part(box(0.3, 0.08, 0.12), 2, x, 0.68, 0.3));
    return ps;
  },
  // ---- stage structures (v3.5): the overhead parts of the enclosed stages. Each spans the corridor along x and is
  // modelled a little above its own origin, so the base shading does not darken it. ----
  // tunnel rib: twin beams with ties, hangers down to the wall, warning lamps on top
  rib: () => {
    const ps = [part(box(50, 0.5, 0.32), 0, 0, 2, -0.5), part(box(50, 0.5, 0.32), 0, 0, 2, 0.5)];
    for (let i = -12; i <= 12; i++) ps.push(part(box(0.2, 0.3, 1.0), 3, i * 2.0, 2, 0));
    for (const x of [-16, -8, 0, 8, 16]) ps.push(part(box(1.5, 0.14, 0.42), 2, x, 2.32, 0));
    for (const sx of [-1, 1]) ps.push(part(box(0.5, 7, 0.9), 0, sx * 23.2, -1.4, 0), part(box(0.7, 0.3, 1.2), 2, sx * 23.0, 2.4, 0));
    return ps;
  },
  // hall roof truss: two chords and a zig-zag of braces, with a lamp bar along the bottom chord
  truss: () => {
    const ps = [part(box(54, 0.34, 0.34), 0, 0, 4.4, 0), part(box(54, 0.26, 0.26), 0, 0, 2, 0), part(box(54, 0.1, 0.12), 2, 0, 1.8, 0.2)];
    for (let i = -13; i < 13; i++) ps.push(part(box(0.16, 3.2, 0.16), 3, i * 2.05 + 1.02, 3.2, 0, 0, 0, (i % 2 ? 1 : -1) * 0.7));
    for (const sx of [-1, 1]) ps.push(part(box(1.0, 5.5, 1.0), 0, sx * 26.4, 2.2, 0));
    return ps;
  },
  // cave arch: a natural bridge of boulders, thicker at the springings
  rockarch: () => {
    const ps = [];
    for (let i = 0; i <= 12; i++) {
      const u = i / 12, x = -25 + u * 50, y = 2 + Math.sin(u * Math.PI) * 4.2 - (i % 3 === 1 ? 0.5 : 0);
      const r = 2.5 - Math.sin(u * Math.PI) * 1.25;
      ps.push(part(lump(r * 0.85, 2, 300 + i, 0.7, 0.24), i % 2, x, y, (i % 3 - 1) * 0.5));
    }
    ps.push(part(cone(0.5, 2.6, 5), 0, -6, 4.2, 0.2, Math.PI, 0, 0), part(cone(0.4, 2.0, 5), 1, 5, 4.6, -0.3, Math.PI, 0, 0), part(cone(0.3, 1.5, 5), 0, 11, 4.0, 0.1, Math.PI, 0, 0));
    return ps;
  },
  // the frame where an enclosed stage opens or closes: a heavy lintel on two towers, lamps along both edges
  portal: () => {
    const ps = [part(box(52, 2.4, 2.6), 0, 0, 3, 0), part(box(52.4, 0.3, 3.0), 3, 0, 4.3, 0), part(box(52.4, 0.3, 3.0), 3, 0, 1.7, 0)];
    for (let i = -12; i <= 12; i++) ps.push(part(box(1.0, 0.12, 2.7), i % 2 ? 3 : 0, i * 2.05, 4.5, 0), part(box(0.5, 0.16, 0.24), 2, i * 2.05, 4.56, i % 2 ? 1.36 : -1.36));
    for (const sx of [-1, 1]) ps.push(part(box(3.4, 20, 3.4), 0, sx * 24.4, -6, 0), part(box(3.6, 0.5, 3.6), 3, sx * 24.4, 4.4, 0), part(box(1.2, 0.5, 1.2), 2, sx * 24.4, 4.9, 0));
    return ps;
  },
  gantry: () => {
    const ps = [];
    for (const x of [-1.5, 1.5]) for (const z of [-0.5, 0.5]) ps.push(part(box(0.14, 2.9, 0.14), 0, x, 1.45, z));
    for (const x of [-1.5, 1.5]) ps.push(part(box(0.3, 0.3, 1.5), 3, x, 0.15, 0), part(box(0.1, 0.1, 1.1), 0, x, 1.6, 0));
    ps.push(part(box(4.4, 0.3, 0.5), 0, 0.5, 3.0, 0), part(box(0.6, 0.45, 0.7), 1, 0.3, 2.65, 0), part(box(0.05, 1.2, 0.05), 3, 2.3, 2.3, 0), part(box(0.5, 0.2, 0.4), 1, 2.3, 1.65, 0), part(box(0.2, 0.2, 0.2), 2, -1.5, 3.25, 0.4), part(box(0.2, 0.2, 0.2), 2, 2.6, 3.25, 0));
    return ps;
  },
};

// densityK scales counts for small filler props; cluster > 0 groups props into clumps; sink buries the base a little
const META = {
  palm: { cluster: 0.35 }, broadleaf: { cluster: 0.42 }, conifer: { cluster: 0.4 }, redwood: { cluster: 0.3 },
  fern: { densityK: 1.4, cluster: 0.3 }, scrub: { densityK: 1.4 }, reeds: { densityK: 1.4, cluster: 0.3 }, mangrove: { cluster: 0.4 },
  cactus: {}, rock: { tilt: 0.5, sink: 0.12 }, slag: { tilt: 0.4, sink: 0.1 }, spire: { tilt: 0.25, sink: 0.3, cluster: 0.45 },
  crystal: { tilt: 0.3, sink: 0.1, cluster: 0.45 }, iceshard: { tilt: 0.3, sink: 0.1, cluster: 0.4 }, saltmound: { cluster: 0.5 }, coral: { densityK: 1.3, cluster: 0.4 },
  hut: { cluster: 0.55 }, cabin: { cluster: 0.5 }, stilt: { cluster: 0.5 }, shed: { cluster: 0.5 }, tank: { cluster: 0.55 }, stack: { cluster: 0.55 },
  vent: { cluster: 0.4 }, tower: { cluster: 0.4, sink: 0.4 }, ruin: { cluster: 0.35, sink: 0.1 }, pylon: {}, dish: { cluster: 0.5 }, turbine: {},
  floodlight: {}, obelisk: { cluster: 0.45 }, colonnade: { cluster: 0.5 },
  pipes: { cluster: 0.3, tilt: 0 }, crates: { cluster: 0.4, tilt: 0 }, reactor: { cluster: 0.45, tilt: 0 }, radiator: { cluster: 0.4, tilt: 0 }, antenna: { tilt: 0 },
  beacon: { densityK: 1.3, tilt: 0 }, block: { cluster: 0.35, tilt: 0 }, gantry: { cluster: 0.45, tilt: 0 },
  fan: { tilt: 0, sink: 0 }, crane: { tilt: 0, sink: 0 }, span: { tilt: 0, sink: 0 },
  rib: { tilt: 0, sink: 0 }, truss: { tilt: 0, sink: 0 }, rockarch: { tilt: 0, sink: 0 }, portal: { tilt: 0, sink: 0 },
};

export function createPropLibrary(U, tier) {
  U.uChase = { value: new THREE.Vector4() };
  U.uOver = { value: new THREE.Vector4() };    // overhead view: craft x, y, z and the radius kept clear above it
  const material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6, metalness: 0.3 });
  material.onBeforeCompile = (shader) => {
    U.uCraft = U.uCraft || { value: new THREE.Vector3() };   // prowler x, z and on/off: structures around it go see-through
    shader.uniforms.uTime = U.uTime;
    shader.uniforms.uCraft = U.uCraft;
    shader.uniforms.uChase = U.uChase;
    shader.uniforms.uOver = U.uOver;
    shader.uniforms.uDim = U.uDim = U.uDim || { value: 1 };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aK; attribute vec3 iC1; attribute vec3 iC2; uniform float uTime;
        varying vec3 vPC; varying float vPE; varying float vPY; varying vec3 vPW;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        float spC = 1.0, spS = 0.0;
        #ifdef USE_INSTANCING
          if (aK.z != 0.0) {
            float spA = aK.z * uTime + (instanceMatrix[3].x + instanceMatrix[3].z) * 1.7;
            spC = cos(spA); spS = sin(spA);
            objectNormal.xz = vec2(spC * objectNormal.x + spS * objectNormal.z, spC * objectNormal.z - spS * objectNormal.x);
          }
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        transformed.xz = vec2(spC * transformed.x + spS * transformed.z, spC * transformed.z - spS * transformed.x);
        vPC = aK.x > 2.5 ? vec3(0.13, 0.09, 0.06) : mix(iC1, iC2, clamp(aK.x, 0.0, 1.0));
        vPE = step(1.5, aK.x) * step(aK.x, 2.5); vPY = position.y;
        #ifdef USE_INSTANCING
          float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.9;
          transformed.x += sin(uTime * 1.7 + ph) * aK.y * 0.12;
          transformed.z += cos(uTime * 1.3 + ph * 1.3) * aK.y * 0.08;
          vPW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
        #else
          vPW = (modelMatrix * vec4(transformed, 1.0)).xyz;
        #endif`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPC; varying float vPE; varying float vPY; varying vec3 vPW; uniform vec3 uCraft; uniform vec4 uChase; uniform vec4 uOver; uniform float uDim;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (uCraft.z > 0.5 && vPY > 0.6) { float dC = distance(vPW.xz, uCraft.xy); if (dC < 2.4 || (dC < 3.8 && mod(gl_FragCoord.x + gl_FragCoord.y, 2.0) < 1.0)) discard; }\ndiffuseColor.rgb = vPC * mix(0.5, 1.0, smoothstep(0.0, 1.5, vPY));')
      // Clear scenery that passes between the lens and the player, including roof beams.
      .replace('#include <alphatest_fragment>', `#include <alphatest_fragment>
        if (uChase.w > 0.01) {
          vec3 arm = cameraPosition - uChase.xyz;
          float along = clamp(dot(vPW - uChase.xyz, arm) / max(dot(arm,arm), 0.01), 0.0, 1.0);
          float gap = distance(vPW, uChase.xyz + along * arm);
          float radius = uChase.w * mix(3.2, 1.5, along);
          if (gap < radius || (gap < radius * 1.25 && mod(gl_FragCoord.x + gl_FragCoord.y, 2.0) < 1.0)) discard;
        }
        // Overhead view: a roof beam, truss, arch or portal crossing above the craft is opened up around the sight line,
        // so the craft and the shots next to it are never hidden. Only parts above flying height are touched.
        if (uOver.w > 0.01 && vPW.y > max(uOver.y, 6.5) + 0.6) {
          vec3 armO = cameraPosition - uOver.xyz;
          float alongO = clamp(dot(vPW - uOver.xyz, armO) / max(dot(armO, armO), 0.01), 0.0, 1.0);
          float gapO = distance(vPW, uOver.xyz + alongO * armO);
          if (gapO < uOver.w || (gapO < uOver.w * 1.4 && mod(gl_FragCoord.x + gl_FragCoord.y, 2.0) < 1.0)) discard;
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vPC * vPE * 2.4;\ndiffuseColor.rgb *= uDim; totalEmissiveRadiance *= uDim * uDim;');
  };
  const propCompile = material.onBeforeCompile;
  material.onBeforeCompile = (shader) => { propCompile(shader); glowPatch(shader); };
  material.customProgramCacheKey = () => 'tf-prop3-' + glowKey();

  const types = {};
  let seed = 1;
  for (const name of Object.keys(BUILD)) {
    const geo = merge(BUILD[name]());
    types[name] = { geo, h: geo.userData.h, densityK: 1, cluster: 0, tilt: 0.12, sink: 0.04, seed: seed++ * 13, ...META[name] };
  }

  // built structures stand upright and square to the deck grid
  for (const n of ['hut', 'cabin', 'stilt', 'shed', 'tank', 'stack', 'tower', 'pylon', 'dish', 'turbine', 'floodlight', 'obelisk', 'colonnade', 'ruin', 'vent']) types[n].tilt = 0;

  function makeMesh(name, cap) {
    const def = types[name];
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', def.geo.attributes.position);
    g.setAttribute('normal', def.geo.attributes.normal);
    g.setAttribute('aK', def.geo.attributes.aK);
    g.setAttribute('iC1', new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3));
    g.setAttribute('iC2', new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3));
    const im = new THREE.InstancedMesh(g, material, cap);
    im.count = 0;
    return im;
  }

  return { types, makeMesh, material };
}

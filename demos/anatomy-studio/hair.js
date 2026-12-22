/**
 * Hair, eyebrows and eyelashes as strands.
 *
 * The model's hair is one sculpted shell, which reads as clay. It is kept as the dark volume underneath, and a couple of
 * thousand thin ribbons ("hair cards") are laid along its locks: each follows the surface in the direction the lock runs and
 * lifts away towards its tip. The ribbons carry a picture of strands with gaps between them. Brows and lashes are short single
 * hairs, and take the place of the solid strips. Everything hangs on the piece it belongs to, so it explodes, hides and turns
 * with it; it cannot be picked and is not counted as a piece.
 */
import * as THREE from './vendor/three.module.min.js';
import { enliven, layerOf, tagLayer } from './materials.js?v=d9d91e8fd4';

let seed = 91; const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Four tufts side by side, roots at the bottom: opaque there, breaking up into single hairs towards the tips. */
function strandTexture() {
  const s = 1024, canvas = document.createElement('canvas'); canvas.width = canvas.height = s; const c = canvas.getContext('2d'), col = s / 4; c.lineCap = 'round';
  for (let k = 0; k < 4; k++) for (let i = 0; i < 74; i++) {
    const x = col * (k + .12 + random() * .76), mid = col * (k + .5), end = mid + (x - mid) * (.3 + random() * .8), top = s * (random() ** 1.4 * .62), shade = 140 + Math.round(random() * 115);
    let px = x, py = s; for (let t = 1; t <= 10; t++) { const u = t / 10, qx = x + (end - x) * u * u, qy = s + (top - s) * u; c.strokeStyle = `rgb(${shade},${shade},${shade})`; c.lineWidth = 3.4 * (1 - u * .62); c.beginPath(); c.moveTo(px, py); c.lineTo(qx, qy); c.stroke(); px = qx; py = qy; }
  }
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
/** Points and normals of a piece in body space (metres), whatever its scale and place. */
function surface(part) {
  const g = part.loGeometry, p = g.attributes.position, n = g.attributes.normal, s = part.mesh.scale.x, P = [], N = [];
  for (let i = 0; i < p.count; i++) { P.push(V(p.getX(i), p.getY(i), p.getZ(i)).multiplyScalar(s).add(part.base)); N.push(V(n.getX(i), n.getY(i), n.getZ(i)).normalize()); }
  return { P, N, index: g.index.array };
}
/** Which way each point's lock runs: the direction in which the surface bends least, pointed the way the hair is combed. */
function combed(s, comb) {
  let D = locks(s, comb);
  for (let r = 0; r < 4; r++) { const E = D.map(d => d.clone()); for (let i = 0; i < s.index.length; i += 3) for (let k = 0; k < 3; k++) { const a = s.index[i + k], b = s.index[i + (k + 1) % 3]; E[a].addScaledVector(D[b], .4); E[b].addScaledVector(D[a], .4); } D = E.map((d, i) => d.addScaledVector(s.N[i], -d.dot(s.N[i])).normalize()); }
  return D;
}
function locks({ P, N, index }, comb) {
  let T = P.map(() => new Float64Array(6));
  const add = (a, b) => { const d = V().subVectors(P[b], P[a]), l = d.lengthSq(); if (l < 1e-12) return; const k = Math.abs(2 * d.dot(N[a]) / l); d.addScaledVector(N[a], -d.dot(N[a])).normalize(); const t = T[a]; t[0] += k * d.x * d.x; t[1] += k * d.x * d.y; t[2] += k * d.x * d.z; t[3] += k * d.y * d.y; t[4] += k * d.y * d.z; t[5] += k * d.z * d.z; };
  for (let i = 0; i < index.length; i += 3) for (let k = 0; k < 3; k++) { const a = index[i + k], b = index[i + (k + 1) % 3]; add(a, b); add(b, a); }
  for (let r = 0; r < 2; r++) { const U = T.map(t => Float64Array.from(t)); for (let i = 0; i < index.length; i += 3) for (let k = 0; k < 3; k++) { const a = index[i + k], b = index[i + (k + 1) % 3]; for (let c = 0; c < 6; c++) { U[a][c] += T[b][c] * .5; U[b][c] += T[a][c] * .5; } } T = U; }
  return P.map((p, i) => {
    const n = N[i], u = comb(p, n).addScaledVector(n, -comb(p, n).dot(n)); if (u.lengthSq() < 1e-9) u.crossVectors(n, V(1, 0, 0)); u.normalize(); const v = V().crossVectors(n, u), t = T[i];
    const q = (a, b) => t[0] * a.x * b.x + t[1] * (a.x * b.y + a.y * b.x) + t[2] * (a.x * b.z + a.z * b.x) + t[3] * a.y * b.y + t[4] * (a.y * b.z + a.z * b.y) + t[5] * a.z * b.z;
    const uu = q(u, u), vv = q(v, v), uv = q(u, v), angle = .5 * Math.atan2(2 * uv, uu - vv) + Math.PI / 2, d = u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v, Math.sin(angle)); if (d.dot(u) < 0) d.negate();
    return d.lerp(u, .45).normalize();
  });
}
class Ribbons {
  constructor() { this.p = []; this.n = []; this.uv = []; this.c = []; this.i = []; }
  /** One ribbon through `points`; `normals` face away from the head; `width(t)` is its half width. */
  add(points, normals, width, shade, column = -1) {
    const first = this.p.length / 3, last = points.length - 1;
    points.forEach((p, k) => { const along = V().subVectors(points[Math.min(last, k + 1)], points[Math.max(0, k - 1)]).normalize(), side = V().crossVectors(normals[k], along).normalize().multiplyScalar(width(k / last));
      for (const s of [-1, 1]) { this.p.push(p.x + side.x * s, p.y + side.y * s, p.z + side.z * s); const n = V().copy(normals[k]).addScaledVector(side, s * .25 / Math.max(side.length(), 1e-6)).normalize(); this.n.push(n.x, n.y, n.z); this.uv.push(column < 0 ? .5 : (column + (s + 1) / 2) / 4, k / last); this.c.push(shade, shade * .97, shade * .93); }
      if (k < last) { const a = first + k * 2; this.i.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
  }
  mesh(part, material) {
    const s = part.mesh.scale.x, g = new THREE.BufferGeometry(), p = new Float32Array(this.p.length); for (let i = 0; i < p.length; i++) p[i] = (this.p[i] - part.base.getComponent(i % 3)) / s;
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i);
    tagLayer(g, layerOf(part.piece)); const m = new THREE.Mesh(g, material); m.raycast = () => {}; m.castShadow = false; m.receiveShadow = true; m.name = 'strands'; part.mesh.add(m); return m;
  }
}
const pick = (index, P, count, keep) => {   // random points on the triangles that pass `keep`, by area
  const list = [], area = []; let sum = 0; for (let t = 0; t < index.length; t += 3) { if (!keep(index[t])) continue; const [a, b, c] = [P[index[t]], P[index[t + 1]], P[index[t + 2]]]; sum += V().subVectors(b, a).cross(V().subVectors(c, a)).length(); list.push(t); area.push(sum); }
  return Array.from({ length: list.length ? count : 0 }, () => { const x = random() * sum; let lo = 0, hi = area.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (area[m] < x) lo = m + 1; else hi = m; } const t = list[lo]; let u = random(), v = random(); if (u + v > 1) { u = 1 - u; v = 1 - v; } return { p: P[index[t]].clone().multiplyScalar(1 - u - v).addScaledVector(P[index[t + 1]], u).addScaledVector(P[index[t + 2]], v), i: index[t] }; });
};
function scalp(part) {
  const s = surface(part), { P, N, index } = s, crown = V(.012, 1.71, -.085), head = V(0, 1.6, -.03), CELL = .009, grid = new Map(), id = p => `${Math.floor(p.x / CELL)},${Math.floor(p.y / CELL)},${Math.floor(p.z / CELL)}`;
  const flow = combed(s, p => V().subVectors(p, crown).setY((p.y - crown.y) * .6 - .02)), out = i => N[i].dot(V().subVectors(P[i], head).normalize()) > .25;
  P.forEach((p, i) => { if (!out(i)) return; const k = id(p); (grid.get(k) || grid.set(k, []).get(k)).push(i); });
  const nearest = p => { let best = -1, d = .02 ** 2; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) for (const i of grid.get(id(V(p.x + a * CELL, p.y + b * CELL, p.z + c * CELL))) || []) { const q = P[i].distanceToSquared(p); if (q < d) { d = q; best = i; } } return best; };
  const r = new Ribbons();
  for (const { p, i } of pick(index, P, 5200, out)) {
    const steps = 6, length = .024 + random() * .022, points = [], normals = [], lift = .0006 + random() * .0022, stray = random() < .05 ? .003 : 0; let q = p.clone(), at = i, dir = flow[i].clone();
    for (let k = 0; k <= steps; k++) { const t = k / steps, near = nearest(q); if (near < 0) break; { at = near; dir.lerp(flow[at], .4).normalize(); q.addScaledVector(N[at], V().subVectors(P[at], q).dot(N[at])); } points.push(q.clone().addScaledVector(N[at], .0004 + lift * t * t * 1.6 + stray * t)); normals.push(N[at].clone()); q.addScaledVector(dir, length / steps); }
    if (points.length < 4) continue; const w = .0012 + random() * .0012; r.add(points, normals, t => w * (.75 + .5 * Math.sin(Math.PI * Math.min(1, t + .15))) * (1 - .55 * t * t), .72 + random() * .45, Math.floor(random() * 4));
  }
  return r;
}
function brows(part) {
  const s = surface(part), { P, N, index } = s, r = new Ribbons();
  for (const { p, i } of pick(index, P, 430, k => P[k].y > 1.594 && N[k].z > .1)) {
    const side = Math.sign(p.x) || 1, x = (Math.abs(p.x) - .013) / .041, length = .0055 + random() * .0035, dir = V(side * (.35 + x), .95 - 1.15 * x + (p.y < 1.604 ? .25 : -.25), .12).normalize(), n = N[i].clone().lerp(V(side * .3, 0, 1), .5).normalize(); dir.addScaledVector(n, -dir.dot(n) * .8).normalize(); dir.x += (random() - .5) * .3; dir.y += (random() - .5) * .3;
    const q = p.clone().addScaledVector(n, -.0006); r.add([0, .5, 1].map(t => q.clone().addScaledVector(dir, length * t).addScaledVector(n, .0011 * Math.sin(Math.PI * t * .8))), [n, n, n], t => .00021 * (1 - .8 * t), .7 + random() * .6);
  }
  return r;
}
/** The rim of each eye opening is an open edge of the face's skin: lashes stand along it. */
function lashes(part, faces) {
  const lower = part.side === 'R' ? 1 : -1, eye = V(.0305 * lower, 1.581, .047), r = new Ribbons();   // the source labels these strips by the other side
  const rim = []; for (const face of faces) { const { P, index } = surface(face), key = p => `${p.x.toFixed(5)},${p.y.toFixed(5)},${p.z.toFixed(5)}`, edges = new Map(); for (let t = 0; t < index.length; t += 3) for (let k = 0; k < 3; k++) { const a = P[index[t + k]], b = P[index[t + (k + 1) % 3]], e = [key(a), key(b)].sort().join('|'); edges.set(e, edges.has(e) ? null : [a, b]); } for (const e of edges.values()) if (e) for (const p of e) if (Math.hypot(p.x - eye.x, p.y - eye.y) < .0185 && p.z > .05) rim.push(p); }
  if (rim.length < 20) return r;
  const ring = [...new Map(rim.map(p => [`${p.x.toFixed(5)},${p.y.toFixed(5)}`, p])).values()].sort((a, b) => Math.atan2(a.y - eye.y, a.x - eye.x) - Math.atan2(b.y - eye.y, b.x - eye.x)); ring.push(ring[0]);
  r.lid = new Ribbons(); const lid = r.lid;   // the wet edge of the lids, from the skin back to the eyeball: without it the corners are black holes
  for (let i = 0; i < ring.length - 1; i++) { const first = lid.p.length / 3; for (const p of [ring[i], ring[i + 1]]) for (const t of [0, .5, 1]) { const q = p.clone(), back = V().subVectors(eye, p); q.addScaledVector(back, .30 * t); q.z -= .0022 * t; const n = V(-back.x * -.3, -back.y * -.3, 1); n.set(back.x, back.y, .012).normalize(); lid.p.push(q.x, q.y, q.z); lid.n.push(n.x, n.y, n.z); lid.uv.push(0, t); lid.c.push(1, 1 - .22 * t, 1 - .2 * t); } for (const k of [0, 1]) lid.i.push(first + k, first + k + 1, first + 3 + k, first + 3 + k, first + k + 1, first + 4 + k); }
  const outer = rim.reduce((a, b) => b.x * lower > a.x * lower ? b : a), inner = rim.reduce((a, b) => b.x * lower < a.x * lower ? b : a), line = p => inner.y + (outer.y - inner.y) * (p.x - inner.x) / (outer.x - inner.x || 1);
  for (const upper of [true, false]) {
    const lid = rim.filter(p => (p.y > line(p)) === upper).sort((a, b) => a.x - b.x); if (lid.length < 4) continue; const count = upper ? 105 : 48;
    for (let k = 0; k < count; k++) {
      const u = (k + random() * .8) / count * (lid.length - 1), a = lid[Math.floor(u)], b = lid[Math.min(lid.length - 1, Math.floor(u) + 1)], p = a.clone().lerp(b, u % 1), along = u / (lid.length - 1), across = (p.x - eye.x) / .0135, edge = Math.min(along, 1 - along); if (!upper && edge < .12) continue;
      const length = (upper ? .0064 : .0034) * (.72 + random() * .4) * (.62 + .38 * Math.min(1, edge * 4)), up = upper ? 1 : -1, out = V(across * .75, up * .10, 1).normalize(), curl = up * (upper ? .72 : .45), n = V(across * .3, up, .25).normalize();
      r.add([0, .33, .66, 1].map(t => p.clone().addScaledVector(out, length * (t - .12 * t * t)).add(V((random() - .5) * .0002 * t, curl * length * t * t, 0))), [n, n, n, n], t => .00019 * (1 - .86 * t), .5 + random() * .3);
    }
  }
  return r;
}
/** Give the hair and the two brow pieces their strands, once all three and the face are loaded. Returns the materials made. */
export function growHair(parts) {
  const hair = parts.filter(p => p.file === 'regions' && /^hairs?$/i.test(p.name)), faces = parts.filter(p => p.name === 'Regions of face'); if (!hair.length) return null;
  const material = extra => { const m = new THREE.MeshPhysicalMaterial({ color: '#62402c', vertexColors: true, roughness: .5, metalness: 0, side: THREE.DoubleSide, envMapIntensity: .55, specularIntensity: .55, ...extra }); m.userData.strands = true; enliven(m); return m; };
  const tuft = material({ map: strandTexture(), alphaTest: .35, alphaToCoverage: true, roughness: .42 }), single = material({ color: '#3b271c', roughness: .6 }), moist = material({ color: '#c68877', roughness: .28 }); tuft.map.repeat.set(1, 1); const meshes = [];
  for (const p of hair) { if (p.piece.side === 'R' || p.piece.side === 'L') { meshes.push(brows(p).mesh(p, single)); const l = lashes(p, faces); if (l.i.length) meshes.push(l.mesh(p, single)); if (l.lid) meshes.push(l.lid.mesh(p, moist)); p.strands = 'instead'; } else { meshes.push(scalp(p).mesh(p, tuft)); p.strands = 'over'; } }
  return { materials: [tuft, single, moist], show(on) { for (const m of meshes) m.visible = on; } };
}

/**
 * Hair, eyebrows and eyelashes as strands.
 *
 * The model's hair is one sculpted shell, which reads as clay. Where the finish is lifelike it is not drawn: its shape is
 * smoothed, and about forty thousand single hairs are combed over it (ten thousand on a phone). Brows and lashes are single
 * hairs as well. Everything hangs on the piece it belongs to, so it explodes, hides and turns with it; the piece itself is still
 * what the pointer picks, and what the other finishes show.
 */
import * as THREE from './vendor/three.module.min.js';
import { alsoCompile, enliven, layerOf, tagLayer } from './materials.js?v=100fb7db42';

let seed = 91; const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
/** Points and normals of a piece in body space (metres), whatever its scale and place. */
function surface(part) {
  const g = part.loGeometry, p = g.attributes.position, n = g.attributes.normal, s = part.mesh.scale.x, P = [], N = [];
  for (let i = 0; i < p.count; i++) { P.push(V(p.getX(i), p.getY(i), p.getZ(i)).multiplyScalar(s).add(part.base)); N.push(V(n.getX(i), n.getY(i), n.getZ(i)).normalize()); }
  return { P, N, index: g.index.array };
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
/** The sculpted hair with its steps and spikes smoothed away: the shape the hairs grow on, and the dark scalp seen between them. */
function smoothShell({ P, index }) {
  const ids = new Map(), w = new Uint32Array(P.length), Q = []; P.forEach((p, i) => { const k = `${p.x.toFixed(5)},${p.y.toFixed(5)},${p.z.toFixed(5)}`; let v = ids.get(k); if (v === undefined) { ids.set(k, v = Q.length); Q.push(p.clone()); } w[i] = v; });
  const I = Uint32Array.from(index, i => w[i]), sum = Q.map(() => V()), count = new Float32Array(Q.length);
  const pass = f => { for (const s of sum) s.set(0, 0, 0); count.fill(0); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const a = I[t + k], b = I[t + (k + 1) % 3]; sum[a].add(Q[b]); sum[b].add(Q[a]); count[a]++; count[b]++; } Q.forEach((q, i) => { if (count[i]) q.lerp(sum[i].divideScalar(count[i]), f); }); };
  for (let r = 0; r < 10; r++) pass(.5); for (let r = 0; r < 24; r++) { pass(.6); pass(-.55); }   // the first passes pull in the spikes, the rest smooth without shrinking (Taubin)
  const N = Q.map(() => V()), u = V(), v = V(); for (let t = 0; t < I.length; t += 3) { u.subVectors(Q[I[t + 1]], Q[I[t]]); v.subVectors(Q[I[t + 2]], Q[I[t]]); u.cross(v); for (let k = 0; k < 3; k++) N[I[t + k]].add(u); } N.forEach((n, i) => Q[i].addScaledVector(n.normalize(), .0034));   // back out by what the first passes took
  return { P: Q, N, index: I };
}
/** Smooth, repeatable noise over space, about -1 to 1: neighbouring hairs bend alike. */
const drift = (p, f, o) => (Math.sin(p.x * f + o) + Math.sin(p.y * f * 1.31 + o * 2.1 + p.x * f * .5) + Math.sin(p.z * f * .87 + o * 3.7 + p.y * f * .4)) / 3;
/**
 * Every hair of the head as one mesh. A few thousand guide hairs are walked over the smoothed shape, combed away from the crown;
 * each carries `each` single hairs beside it that keep its curve, spread at the root and gather towards the tip.
 * Attributes: `position` the middle of the hair; `side` across it and half its width; `along` its direction; `color` its shade.
 */
function scalp(part, guides, each, half) {
  const s = smoothShell(surface(part)), { P, N, index } = s, crown = V(.012, 1.71, -.075), head = V(0, 1.6, -.03), CELL = .008, grid = new Map(), id = (x, y, z) => (Math.floor(x / CELL) + 512) * 1048576 + (Math.floor(y / CELL) + 512) * 1024 + Math.floor(z / CELL) + 512, out = i => N[i].dot(V().subVectors(P[i], head).normalize()) > .2;
  P.forEach((p, i) => { if (!out(i)) return; const k = id(p.x, p.y, p.z); (grid.get(k) || grid.set(k, []).get(k)).push(i); });
  const nearest = p => { let best = -1, d = .016 ** 2; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const cell = grid.get(id(p.x + a * CELL, p.y + b * CELL, p.z + c * CELL)); if (cell) for (const i of cell) { const q = P[i].distanceToSquared(p); if (q < d) { d = q; best = i; } } } return best; };
  const comb = (p, n) => { const d = V().subVectors(p, crown); d.y = d.y * .7 - .018; d.normalize(); d.x += .55 * drift(p, 34, 1) + .25 * drift(p, 90, 4); d.z += .55 * drift(p, 31, 8) + .25 * drift(p, 84, 2) + (p.z > .02 ? .35 : 0); return d.addScaledVector(n, -d.dot(n)).normalize(); };   // swept back from the crown, forward over the brow, never quite straight
  const STEPS = 6, total = guides * each * (STEPS + 1) * 2, pos = new Float32Array(total * 3), side = new Int16Array(total * 4), along = new Int8Array(total * 4), normal = new Int8Array(total * 4), color = new Uint8Array(total * 4), order = new Uint32Array(guides * each * STEPS * 6); let v = 0, e = 0;
  const across = V(), way = V(), q = V(), WIDE = .0006;
  for (const { p, i } of pick(index, P, guides, out)) {
    const length = .026 + random() * .020, lift = .0010 + random() * .0022, points = [], normals = []; let at = i; const dir = comb(p, N[i]); q.copy(p);
    for (let k = 0; k <= STEPS; k++) { const near = nearest(q); if (near < 0) break; at = near; dir.lerp(comb(q, N[at]), .45).addScaledVector(N[at], -dir.dot(N[at])).normalize(); q.addScaledVector(N[at], V().subVectors(P[at], q).dot(N[at])); const t = k / STEPS; points.push(q.clone().addScaledVector(N[at], .0002 + lift * Math.sin(Math.PI * Math.min(.8, t) * .8))); normals.push(N[at]); q.addScaledVector(dir, length / STEPS); }
    const last = points.length - 1; if (last < 3) continue;
    for (let h = 0; h < each; h++) {
      const a = (random() - .5) * .0064, b = random() * .0014, slide = (random() - .5) * .008, gather = .35 + random() * .45, bend = (random() - .5) * .0022, w = half * (.75 + random() * .5), shade = .62 + random() * .38, grey = random() < .015 ? 1.5 : 1, first = v;
      for (let k = 0; k <= last; k++) {
        const t = k / last, n = normals[k]; way.subVectors(points[Math.min(last, k + 1)], points[Math.max(0, k - 1)]).normalize(); across.crossVectors(n, way).normalize(); const o = a * (1 - gather * t) + bend * Math.sin(t * 5 + a * 900), x = points[k].x + across.x * o + n.x * b * (1 - .4 * t) + way.x * slide, y = points[k].y + across.y * o + n.y * b * (1 - .4 * t) + way.y * slide, z = points[k].z + across.z * o + n.z * b * (1 - .4 * t) + way.z * slide, width = w * Math.min(1, (1 - t) * 2.2 + .12), deep = Math.min(1, (.42 + .4 * t + b * 240)) * shade * grey;
        for (const sgn of [-1, 1]) { pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z; side[v * 4] = across.x * sgn * 32767; side[v * 4 + 1] = across.y * sgn * 32767; side[v * 4 + 2] = across.z * sgn * 32767; side[v * 4 + 3] = width / WIDE * 32767; along[v * 4] = way.x * 127; along[v * 4 + 1] = way.y * 127; along[v * 4 + 2] = way.z * 127; normal[v * 4] = n.x * 127; normal[v * 4 + 1] = n.y * 127; normal[v * 4 + 2] = n.z * 127; color[v * 4] = Math.min(255, deep * 255); color[v * 4 + 1] = Math.min(255, deep * 247); color[v * 4 + 2] = Math.min(255, deep * 238); color[v * 4 + 3] = 255; v++; }
        if (k < last) { const c = first + k * 2; order[e++] = c; order[e++] = c + 1; order[e++] = c + 2; order[e++] = c + 2; order[e++] = c + 1; order[e++] = c + 3; }
      }
    }
  }
  const scale = part.mesh.scale.x, bx = part.base, g = new THREE.BufferGeometry(); for (let i = 0; i < v; i++) { pos[i * 3] = (pos[i * 3] - bx.x) / scale; pos[i * 3 + 1] = (pos[i * 3 + 1] - bx.y) / scale; pos[i * 3 + 2] = (pos[i * 3 + 2] - bx.z) / scale; }
  g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, v * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(normal.slice(0, v * 4), 4, true)); g.setAttribute('side', new THREE.BufferAttribute(side.slice(0, v * 4), 4, true)); g.setAttribute('along', new THREE.BufferAttribute(along.slice(0, v * 4), 4, true)); g.setAttribute('color', new THREE.BufferAttribute(color.slice(0, v * 4), 4, true)); g.setIndex(new THREE.BufferAttribute(order.slice(0, e), 1));
  const under = new Ribbons(); P.forEach((p, i) => { under.p.push(p.x - N[i].x * .0025, p.y - N[i].y * .0025, p.z - N[i].z * .0025); under.n.push(N[i].x, N[i].y, N[i].z); under.uv.push(0, 0); under.c.push(1, 1, 1); }); under.i = Array.from(index);
  return { hairs: g, under };
}
/** Light on a hair runs round it, so the bright band lies across the strands (Kajiya and Kay's model, with a second, tinted band). A hair never gets thinner than most of a pixel. */
function hairShader(shader) {
  shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 side; attribute vec4 along; varying vec3 vAlong;')
    .replace('#include <begin_vertex>', `#include <begin_vertex>
	{ float size = length( modelMatrix[ 0 ].xyz ), half_ = side.w * 0.0006, far = - ( modelViewMatrix * vec4( position, 1.0 ) ).z; transformed += side.xyz * clamp( far / projectionMatrix[ 1 ][ 1 ] * 0.00075, half_, half_ * 7.0 ) / size; }
	vAlong = normalize( mat3( modelViewMatrix ) * along.xyz );`);
  shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAlong;').replace('#include <normal_fragment_begin>', `#include <normal_fragment_begin>
	normal = normalize( vNormal ); // both sides of a hair face away from the head`).replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	{ vec3 T = normalize( vAlong ), V = normalize( vViewPosition ); reflectedLight.directSpecular = vec3( 0.0 ); reflectedLight.indirectSpecular *= 0.25; float lit = 0.25 + 0.75 * clamp( dot( reflectedLight.directDiffuse, vec3( 6.0 ) ) / ( dot( diffuseColor.rgb, vec3( 1.0 ) ) + 0.01 ), 0.0, 1.0 );
	#if NUM_DIR_LIGHTS > 0
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) { vec3 L = directionalLights[ i ].direction, H = normalize( L + V ); float open = smoothstep( -0.25, 0.7, dot( normal, L ) ) * lit;
		float a = dot( normalize( T + normal * 0.10 ), H ), b = dot( normalize( T - normal * 0.14 ), H );
		reflectedLight.directSpecular += directionalLights[ i ].color * open * ( 0.045 * pow( max( 0.0, 1.0 - a * a ), 70.0 ) + mix( diffuseColor.rgb, vec3( dot( diffuseColor.rgb, vec3( 0.333 ) ) ), 0.35 ) * 0.7 * pow( max( 0.0, 1.0 - b * b ), 16.0 ) ) * vColor.r; }
	#endif
	}`);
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
  const lock = material({ color: '#4b382c', roughness: .7 }), under = material({ color: '#1d120c', roughness: 1, specularIntensity: .1, envMapIntensity: .3 }), few = matchMedia('(max-width: 720px), (pointer: coarse)').matches, single = material({ color: '#3b271c', roughness: .6 }), moist = material({ color: '#c68877', roughness: .28 }); const meshes = []; alsoCompile(lock, 'hair', hairShader);
  for (const p of hair) { if (p.piece.side === 'R' || p.piece.side === 'L') { meshes.push(brows(p).mesh(p, single)); const l = lashes(p, faces); if (l.i.length) meshes.push(l.mesh(p, single)); if (l.lid) meshes.push(l.lid.mesh(p, moist)); p.strands = 'instead'; } else { const s = few ? scalp(p, 1600, 6, .00016) : scalp(p, 5200, 8, .000075), m = new Ribbons().mesh(p, lock); m.geometry.dispose(); m.geometry = s.hairs; tagLayer(m.geometry, layerOf(p.piece)); meshes.push(m, s.under.mesh(p, under)); p.strands = 'instead'; } }
  return { materials: [lock, under, single, moist], show(on) { for (const m of meshes) m.visible = on; } };
}

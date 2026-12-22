/**
 * Bake surface data into the packed models, and smooth the few meshes that are too coarse for a close look.
 *
 *   node bake.mjs            every file and detail tier in manifest.json
 *   node bake.mjs heart      only these files
 *
 * Run after pack.mjs, then run stamp.mjs. A file that already carries the data is left alone, so it is safe to run twice.
 *
 * What it adds, as one four-byte vertex attribute, _BAKE:
 *   x  ambient occlusion of the piece BY ITSELF (1 = open). It belongs to the piece, so grooves stay shaded when the body is
 *      pulled apart, and on phones, where the studio's screen-space occlusion is off. Skin is the exception: its pieces are
 *      one surface, so they shade each other and no seam shows.
 *   y  heart only. On the chambers: how much fat lies there (along the coronary vessels and the groove between atria and
 *      ventricles). On the great vessels: how close the vessel is to the heart, where its wall blends into the muscle.
 * What it changes: the great vessels of the heart were 12-sided tubes with gaps of 1-2 mm between neighbours. Their ends are
 * joined and they are subdivided on curved (PN) triangles; the face and hands of the skin's detail tier are subdivided too.
 * The skin's pieces are widened by a tenth of a millimetre at their edges, so no dark pinholes show between neighbours.
 */
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from '../../demos/anatomy-studio/vendor/three.module.min.js';
import { MeshBVH } from '../../demos/anatomy-studio/vendor/three-mesh-bvh.min.js';
import { repack } from './pack.mjs';

const RAYS = 48;
// ---------------------------------------------------------------- occlusion (worker threads)
const directions = Array.from({ length: RAYS }, (_, i) => { const u = (i + .5) / RAYS, a = i * 2.399963229728653, r = Math.sqrt(u); return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });   // cosine-weighted spiral
function occlusion({ P, N, occluder, index, reach }) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(occluder || P, 3)); g.setIndex(new THREE.BufferAttribute(index, 1));
  const bvh = new MeshBVH(g, { targetLeafSize: 6 }), ray = new THREE.Ray(), n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), out = new Uint8Array(P.length / 3);
  for (let i = 0; i < out.length; i++) {
    n.set(N[i * 3], N[i * 3 + 1], N[i * 3 + 2]).normalize(); if (!(n.lengthSq() > .5)) { out[i] = 255; continue; }
    t.set(Math.abs(n.x) < .8 ? 1 : 0, Math.abs(n.x) < .8 ? 0 : 1, 0).cross(n).normalize(); b.crossVectors(n, t);
    ray.origin.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).addScaledVector(n, reach * .008 + 2e-5);
    let blocked = 0;
    for (const d of directions) { ray.direction.set(0, 0, 0).addScaledVector(t, d[0]).addScaledVector(b, d[1]).addScaledVector(n, d[2]); const hit = bvh.raycastFirst(ray, THREE.DoubleSide, 0, reach); if (hit) blocked += (1 - hit.distance / reach) ** .5; }
    out[i] = Math.round(255 * Math.max(0, 1 - blocked / RAYS));
  }
  return out;
}
// ---------------------------------------------------------------- main thread
async function main() {
  const DEMO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../demos/anatomy-studio'), manifestPath = path.join(DEMO, 'manifest.json'), manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  await MeshoptEncoder.ready; await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
  const byId = new Map(manifest.pieces.map(p => [p.id, p])), only = process.argv.slice(2);
  const workers = Array.from({ length: Math.max(1, Math.min(16, availableParallelism() >> 1)) }, () => new Worker(new URL(import.meta.url)).on('error', e => { throw e; })), idle = [...workers], waiting = [];
  const run = job => new Promise((resolve, reject) => { waiting.push({ job, resolve, reject }); pump(); });
  function pump() { while (idle.length && waiting.length) { const w = idle.pop(), { job, resolve, reject } = waiting.shift(); w.once('message', m => { idle.push(w); resolve(m.ao); pump(); }); w.postMessage(job); } }

  for (const f of manifest.files) for (const entry of [f, f.hi].filter(Boolean)) {
    if (only.length && !only.includes(f.id)) continue;
    const file = path.join(DEMO, entry.path), doc = await io.readBinary(new Uint8Array(gunzipSync(readFileSync(file)))), root = doc.getRoot(), hi = entry !== f;
    const items = [];
    for (const node of root.listNodes()) { const mesh = node.getMesh(); if (!mesh) continue; for (const prim of mesh.listPrimitives()) items.push(read(node, prim)); }
    if (items.some(x => x.prim.getAttribute('_BAKE'))) { console.log(`${entry.path}: already baked`); continue; }
    let reshaped = [];
    if (f.id === 'heart') { joinVessels(items); reshaped = items.filter(x => VESSEL.test(x.id) && x.index.length / 3 < 1500); for (const x of reshaped) for (let n = x.index.length / 3 < 500 ? 2 : 1; n > 0; n--) subdivide(x); }
    if (f.id === 'regions' && hi) { reshaped = items.filter(x => /regions-of-(face|hand)-/.test(x.id)); const edges = sharedEdges(reshaped); for (const x of reshaped) subdivide(x, edges); }
    // skin occludes skin: one occluder for the whole surface (hair left out, it would darken the scalp to black)
    let shell = null;
    if (f.id === 'regions') { const parts = items.filter(x => !/hair/.test(x.id)), P = new Float32Array(parts.reduce((n, x) => n + x.P.length, 0)), I = new Uint32Array(parts.reduce((n, x) => n + x.index.length, 0)); let p = 0, i = 0; for (const x of parts) { P.set(x.P, p); for (const v of x.index) I[i++] = v + p / 3; p += x.P.length; } shell = { P, I }; }
    await Promise.all(items.map(async x => {
      const size = extent(x.P), reach = shell ? .05 : Math.min(.035, Math.max(.004, Math.hypot(...size) * .3)), skin = shell && !/hair/.test(x.id);
      x.ao = blur(await run({ id: x.id, P: x.P, N: x.N, occluder: skin ? shell.P : null, index: skin ? shell.I : x.index, reach }), x.index);
    }));
    if (shell) for (const x of items) if (!/hair/.test(x.id)) overlap(x);
    const mask = f.id === 'heart' ? heartMask(items) : () => null;
    for (const x of items) {
      const m = mask(x), count = x.P.length / 3, data = new Uint8Array(count * 4); for (let i = 0; i < count; i++) { data[i * 4] = x.ao[i]; if (m) data[i * 4 + 1] = m[i]; }
      if (x.changed) write(doc, x, f.id === 'regions');
      x.prim.setAttribute('_BAKE', doc.createAccessor().setType('VEC4').setNormalized(true).setArray(data).setBuffer(root.listBuffers()[0]));
      const piece = byId.get(x.id); if (reshaped.includes(x)) { const t = x.index.length / 3; if (!hi) piece.triangles = t; if (hi || !f.hi) piece.hiTriangles = t; }
    }
    doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
    const { glb } = repack(Buffer.from(await io.writeBinary(doc))), packed = gzipSync(glb, { level: 9 }); writeFileSync(file, packed);
    const was = entry.bytes; entry.bytes = packed.length; entry.triangles = items.reduce((n, x) => n + x.index.length / 3, 0);
    let darkest = 0, all = 0; for (const x of items) for (const v of x.ao) { all++; if (v < 128) darkest++; }
    console.log(`${entry.path}: ${was} -> ${packed.length} bytes, ${entry.triangles} triangles, ${(darkest / all * 100).toFixed(1)}% of vertices more than half shaded`);
  }
  for (const w of workers) w.terminate();
  manifest.stats.triangles = manifest.pieces.reduce((n, p) => n + p.triangles, 0); manifest.stats.hiTriangles = manifest.pieces.reduce((n, p) => n + (p.hiTriangles || p.triangles), 0);
  manifest.stats.bytes = manifest.files.reduce((n, f) => n + f.bytes + (f.hi?.bytes || 0), 0);
  writeFileSync(manifestPath, JSON.stringify(manifest));
}

const VESSEL = /aort|vena-cava|pulmonary-(trunk|artery|vein)|(left|right)-(superior|inferior)-pulmonary-vein|bifurcation|coronary-sinus|left-coronary-artery/;
const CORONARY = /coronary|circumflex|interventricular-artery|septal-branches|cardiac-vein|vein-of-left-ventricle/;
const CHAMBER = /^heart\/(left|right)-(atrium|ventricle)$/;
/** One primitive in body space (metres), as plain arrays. */
function read(node, prim) {
  const m = node.getWorldMatrix(), pos = prim.getAttribute('POSITION'), nor = prim.getAttribute('NORMAL'), n = pos.getCount(), P = new Float32Array(n * 3), N = new Float32Array(n * 3), e = [0, 0, 0];
  for (let i = 0; i < n; i++) { pos.getElement(i, e); for (let c = 0; c < 3; c++) P[i * 3 + c] = m[c] * e[0] + m[4 + c] * e[1] + m[8 + c] * e[2] + m[12 + c]; nor.getElement(i, e); const l = Math.hypot(...e) || 1; for (let c = 0; c < 3; c++) N[i * 3 + c] = e[c] / l; }
  return { id: node.getExtras().id || node.getName(), node, prim, P, N, index: Uint32Array.from(prim.getIndices().getArray()), changed: false };
}
function extent(P) { const a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < P.length; i++) { const c = i % 3; if (P[i] < a[c]) a[c] = P[i]; if (P[i] > b[c]) b[c] = P[i]; } return b.map((v, c) => v - a[c]); }
/** Put a changed primitive back: same grid for the skin (its pieces must stay coincident), a fresh one for anything else. */
function write(doc, x, keepGrid) {
  const { node, prim, P, N } = x, buffer = doc.getRoot().listBuffers()[0], n = P.length / 3; let s = node.getScale()[0], t = node.getTranslation();
  if (!keepGrid) { const a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < P.length; i++) { a[i % 3] = Math.min(a[i % 3], P[i]); b[i % 3] = Math.max(b[i % 3], P[i]); } t = a.map((v, c) => (v + b[c]) / 2); s = Math.max(...a.map((v, c) => (b[c] - v) / 2)); node.setTranslation(t).setScale([s, s, s]); }
  const clamp = v => Math.max(-32767, Math.min(32767, Math.round(v * 32767)));
  const p3 = new Int16Array(n * 3), q3 = new Int16Array(n * 3); for (let i = 0; i < n * 3; i++) { p3[i] = clamp((P[i] - t[i % 3]) / s); q3[i] = clamp(N[i]); }
  const accessor = (type, array) => doc.createAccessor().setType(type).setNormalized(type === 'VEC3').setArray(array).setBuffer(buffer);
  prim.setAttribute('POSITION', accessor('VEC3', p3)).setAttribute('NORMAL', accessor('VEC3', q3)).setIndices(doc.createAccessor().setType('SCALAR').setArray(n < 65535 ? Uint16Array.from(x.index) : x.index).setBuffer(buffer));
}
const key = (P, i) => `${Math.round(P[i * 3] * 1e6)},${Math.round(P[i * 3 + 1] * 1e6)},${Math.round(P[i * 3 + 2] * 1e6)}`;
/** Vertices that share a place share a number, whatever their normals. */
function weld(x) { const ids = new Map(), n = x.P.length / 3, w = new Uint32Array(n); for (let i = 0; i < n; i++) { const k = key(x.P, i); let v = ids.get(k); if (v === undefined) ids.set(k, v = ids.size); w[i] = v; } return { w, count: ids.size }; }
/** Edges with a triangle on one side only, as [vertex, vertex]. */
function openEdges(x) { const { w } = weld(x), m = new Map(); for (let t = 0; t < x.index.length; t += 3) for (let k = 0; k < 3; k++) { const a = x.index[t + k], b = x.index[t + (k + 1) % 3], e = w[a] < w[b] ? `${w[a]}_${w[b]}` : `${w[b]}_${w[a]}`; m.set(e, m.has(e) ? null : [a, b]); } return [...m.values()].filter(Boolean); }
/** Open edges that two of these pieces have in common: both sides may curve, because both curve alike. */
function sharedEdges(items) { const seen = new Map(), out = new Set(); for (const x of items) for (const [a, b] of openEdges(x)) { const k = [key(x.P, a), key(x.P, b)].sort().join('|'); if (seen.has(k) && seen.get(k) !== x) out.add(k); else seen.set(k, x); } return out; }

/**
 * Split every triangle in four, with the new points on the curve its corner normals describe (PN triangles, Vlachos 2001).
 * An open edge stays straight unless `shared` names it, so a neighbour that is not subdivided still meets it exactly.
 */
function subdivide(x, shared = null) {
  const { w, count } = weld(x), n = x.P.length / 3, mean = new Float64Array(count * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) mean[w[i] * 3 + c] += x.N[i * 3 + c];
  for (let i = 0; i < count; i++) { const l = Math.hypot(mean[i * 3], mean[i * 3 + 1], mean[i * 3 + 2]) || 1; for (let c = 0; c < 3; c++) mean[i * 3 + c] /= l; }
  const straight = new Set(); if (shared) for (const [a, b] of openEdges(x)) if (!shared.has([key(x.P, a), key(x.P, b)].sort().join('|'))) straight.add(w[a] < w[b] ? `${w[a]}_${w[b]}` : `${w[b]}_${w[a]}`);
  const P = Array.from(x.P), N = Array.from(x.N), mids = new Map(), index = [];
  const mid = (a, b) => {
    const k = a < b ? a * n + b : b * n + a; let v = mids.get(k); if (v !== undefined) return v; if (a > b) [a, b] = [b, a];
    const pa = [0, 1, 2].map(c => x.P[a * 3 + c]), pb = [0, 1, 2].map(c => x.P[b * 3 + c]), d = pb.map((q, c) => q - pa[c]), na = [0, 1, 2].map(c => mean[w[a] * 3 + c]), nb = [0, 1, 2].map(c => mean[w[b] * 3 + c]);
    const flat = straight.has(w[a] < w[b] ? `${w[a]}_${w[b]}` : `${w[b]}_${w[a]}`), wa = d.reduce((s, q, c) => s + q * na[c], 0), wb = -d.reduce((s, q, c) => s + q * nb[c], 0);
    for (let c = 0; c < 3; c++) P.push((pa[c] + pb[c]) / 2 - (flat ? 0 : (wa * na[c] + wb * nb[c]) / 8));
    const sum = [0, 1, 2].map(c => x.N[a * 3 + c] + x.N[b * 3 + c]), bend = 2 * d.reduce((s, q, c) => s + q * sum[c], 0) / (d.reduce((s, q) => s + q * q, 0) || 1), h = sum.map((q, c) => q - (flat ? 0 : bend * d[c])), l = Math.hypot(...h) || 1; N.push(h[0] / l, h[1] / l, h[2] / l);
    mids.set(k, v = P.length / 3 - 1); return v;
  };
  for (let t = 0; t < x.index.length; t += 3) { const [a, b, c] = [x.index[t], x.index[t + 1], x.index[t + 2]], ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); index.push(a, ab, ca, ab, b, bc, ca, bc, c, ab, bc, ca); }
  x.P = Float32Array.from(P); x.N = Float32Array.from(N); x.index = Uint32Array.from(index); x.changed = true;
}
/** Move the open edges of a piece of skin outward, along the surface, so that neighbours overlap instead of just touching. */
function overlap(x, by = .00012) {
  const { w, count } = weld(x), out = new Float64Array(count * 3), v = i => new THREE.Vector3().fromArray(x.P, i * 3), third = new Map(), id = (a, b) => w[a] < w[b] ? `${w[a]}_${w[b]}` : `${w[b]}_${w[a]}`;
  for (let t = 0; t < x.index.length; t += 3) for (let k = 0; k < 3; k++) third.set(id(x.index[t + k], x.index[t + (k + 1) % 3]), x.index[t + (k + 2) % 3]);
  for (const [a, b] of openEdges(x)) { const A = v(a), along = v(b).sub(A).normalize(), away = A.clone().sub(v(third.get(id(a, b)))); away.addScaledVector(along, -away.dot(along)).normalize(); for (const i of [w[a], w[b]]) for (let c = 0; c < 3; c++) out[i * 3 + c] += away.getComponent(c); }
  for (let i = 0; i < x.P.length / 3; i++) { const o = w[i] * 3, l = Math.hypot(out[o], out[o + 1], out[o + 2]); if (l > 1e-6) for (let c = 0; c < 3; c++) x.P[i * 3 + c] += out[o + c] / l * by; }
  if (x.changed) return;
  // nothing else about this piece changed: write only the points that moved, so the rest stays as small as it was
  const pos = x.prim.getAttribute('POSITION'), s = x.node.getScale(), t = x.node.getTranslation(); for (let i = 0; i < x.P.length / 3; i++) if (out[w[i] * 3] || out[w[i] * 3 + 1] || out[w[i] * 3 + 2]) pos.setElement(i, [0, 1, 2].map(c => Math.max(-1, Math.min(1, (x.P[i * 3 + c] - t[c]) / s[c]))));
}
/** Close the gaps between neighbouring great vessels: one open end is moved onto the other, and both take the same normals. */
function joinVessels(items) {
  const find = id => items.find(x => x.id === `heart/${id}`), GAP = .0032;
  for (const [a, b] of [['aortic-arch', 'ascending-aorta'], ['pulmonary-trunk', 'bifurcation-of-pulmonary-trunk'], ['left-pulmonary-artery', 'bifurcation-of-pulmonary-trunk'], ['right-pulmonary-artery', 'bifurcation-of-pulmonary-trunk']]) {
    const A = find(a), B = find(b); if (!A || !B) throw new Error(`heart vessels changed: ${a}, ${b}`);
    const ring = x => [...new Set(openEdges(x).flat())], ra = ring(A), edges = openEdges(B), near = [];
    for (const i of ra) { const p = new THREE.Vector3().fromArray(A.P, i * 3); let best = null; for (const [u, v] of edges) { const l = new THREE.Line3(new THREE.Vector3().fromArray(B.P, u * 3), new THREE.Vector3().fromArray(B.P, v * 3)), t = l.closestPointToPointParameter(p, true), q = l.at(t, new THREE.Vector3()), d = q.distanceTo(p); if (!best || d < best.d) best = { d, q, u, v, t }; } if (best.d < GAP) near.push({ i, ...best }); }
    const place = weld(A).w, placeB = weld(B).w, normal = (x, i) => new THREE.Vector3().fromArray(x.N, i * 3);
    for (const h of near) { const n = normal(B, h.u).lerp(normal(B, h.v), h.t).add(normal(A, h.i)).normalize(); for (let j = 0; j < place.length; j++) if (place[j] === place[h.i]) { h.q.toArray(A.P, j * 3); n.toArray(A.N, j * 3); } const k = h.t < .5 ? h.u : h.v; for (let j = 0; j < placeB.length; j++) if (placeB[j] === placeB[k]) n.toArray(B.N, j * 3); }
    A.changed = B.changed = true; console.log(`joined ${a} to ${b}: ${near.length} of ${ra.length} end points`);
  }
}
/** Distance fields between the parts of the heart, turned into the mask described at the top. */
function heartMask(items) {
  const CELL = .012, field = list => { const grid = new Map(), k = (x, y, z) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)},${Math.floor(z / CELL)}`; for (const x of list) for (let i = 0; i < x.P.length; i += 3) { const id = k(x.P[i], x.P[i + 1], x.P[i + 2]); (grid.get(id) || grid.set(id, []).get(id)).push(x.P[i], x.P[i + 1], x.P[i + 2]); }
    return (x, y, z) => { let best = CELL; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const cell = grid.get(k(x + a * CELL, y + b * CELL, z + c * CELL)); if (cell) for (let i = 0; i < cell.length; i += 3) { const d = Math.hypot(x - cell[i], y - cell[i + 1], z - cell[i + 2]); if (d < best) best = d; } } return best; }; };
  const step = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, chambers = items.filter(x => CHAMBER.test(x.id)), coronary = field(items.filter(x => CORONARY.test(x.id))), wall = field(chambers), atria = field(chambers.filter(x => /atrium/.test(x.id))), ventricles = field(chambers.filter(x => /ventricle/.test(x.id)));
  return x => {
    const n = x.P.length / 3, out = new Uint8Array(n); if (!CHAMBER.test(x.id) && !VESSEL.test(x.id)) return null;
    const other = /atrium/.test(x.id) ? ventricles : atria, mid = [0, 0, 0]; for (let i = 0; i < x.P.length; i++) mid[i % 3] += x.P[i] / n;
    for (let i = 0; i < n; i++) { const p = [x.P[i * 3], x.P[i * 3 + 1], x.P[i * 3 + 2]];
      if (!CHAMBER.test(x.id)) { out[i] = 255 * (1 - step(.001, .009, wall(...p))); continue; }
      const outward = (p[0] - mid[0]) * x.N[i * 3] + (p[1] - mid[1]) * x.N[i * 3 + 1] + (p[2] - mid[2]) * x.N[i * 3 + 2] > 0 ? 1 : 0;   // only the outside of the wall carries fat
      out[i] = 255 * outward * Math.max(1 - step(.0015, .0085, coronary(...p)), .85 * (1 - step(.001, .008, other(...p)))); }
    return blur(out, x.index);
  };
}
/** One pass of averaging along the edges: takes the grain out of the ray counts. */
function blur(v, index) { const n = v.length, sum = new Float32Array(n), c = new Uint16Array(n); for (let t = 0; t < index.length; t += 3) for (let k = 0; k < 3; k++) { const a = index[t + k], b = index[t + (k + 1) % 3]; sum[a] += v[b]; sum[b] += v[a]; c[a]++; c[b]++; } const out = new Uint8Array(n); for (let i = 0; i < n; i++) out[i] = c[i] ? Math.round((v[i] + sum[i] / c[i]) / 2) : v[i]; return out; }

if (!isMainThread) parentPort.on('message', job => { const ao = occlusion(job); parentPort.postMessage({ id: job.id, ao }, [ao.buffer]); });
else await main();

/** A piece's own axes and the run of a muscle's fibres: plain geometry, used by the page (tissue.js) and by its worker (fibre-worker.js). */
import * as THREE from './vendor/three.module.min.js';

/** Long, middle and thin axis of a piece about its middle, in metres, from its points' spread. Worked out once per piece. */
export function axes(mesh) {
  if (mesh.userData.axes) return mesh.userData.axes;
  const p = mesh.geometry.attributes.position, s = mesh.scale?.x || 1, step = Math.max(1, Math.floor(p.count / 1500)), c = [0, 0, 0], m = [0, 0, 0, 0, 0, 0]; let n = 0;
  for (let i = 0; i < p.count; i += step) { c[0] += p.getX(i); c[1] += p.getY(i); c[2] += p.getZ(i); n++; } for (let i = 0; i < 3; i++) c[i] /= n;
  for (let i = 0; i < p.count; i += step) { const x = p.getX(i) - c[0], y = p.getY(i) - c[1], z = p.getZ(i) - c[2]; m[0] += x * x; m[1] += x * y; m[2] += x * z; m[3] += y * y; m[4] += y * z; m[5] += z * z; }
  const times = v => new THREE.Vector3(m[0] * v.x + m[1] * v.y + m[2] * v.z, m[1] * v.x + m[3] * v.y + m[4] * v.z, m[2] * v.x + m[4] * v.y + m[5] * v.z);
  const long = new THREE.Vector3(.31, .9, .2); for (let i = 0; i < 40; i++) long.copy(times(long)).normalize(); if (!(long.lengthSq() > .5)) long.set(0, 1, 0);
  if (long.y < 0) long.negate();
  const mid = new THREE.Vector3(.8, .13, .55); for (let i = 0; i < 40; i++) { mid.addScaledVector(long, -mid.dot(long)); mid.copy(times(mid)).normalize(); } mid.addScaledVector(long, -mid.dot(long)).normalize(); if (!(mid.lengthSq() > .5)) mid.set(1, 0, 0).cross(long).normalize();
  return mesh.userData.axes = { middle: new THREE.Vector3(...c).multiplyScalar(s), long, mid, thin: new THREE.Vector3().crossVectors(long, mid) };
}

/**
 * The run of a muscle's fibres, as a vertex attribute `fibre`: distance across it on its broad and on its thin side (metres, both
 * scaled so that fibres gather where the muscle narrows), distance along it, and how much of the surface there is tendon.
 * Distance along is measured over the surface from one end to the other, so it follows a bend. One muscle takes 1-30 ms.
 */
export function fibreField(geometry, mesh, tendons = true) {
  const pos = geometry.attributes.position, index = geometry.index?.array, scale = mesh.scale?.x || 1; if (!index) return false;
  const { long, thin } = axes(mesh), n = pos.count, ids = new Map(), w = new Uint32Array(n), first = [];
  for (let i = 0; i < n; i++) { const k = `${pos.getX(i).toFixed(5)},${pos.getY(i).toFixed(5)},${pos.getZ(i).toFixed(5)}`; let v = ids.get(k); if (v === undefined) { ids.set(k, v = first.length); first.push(i); } w[i] = v; }
  const m = first.length, P = new Float32Array(m * 3); for (let i = 0; i < m; i++) { P[i * 3] = pos.getX(first[i]) * scale; P[i * 3 + 1] = pos.getY(first[i]) * scale; P[i * 3 + 2] = pos.getZ(first[i]) * scale; }
  // neighbours, packed
  const start = new Uint32Array(m + 1); for (let t = 0; t < index.length; t++) start[w[index[t]] + 1] += 2; for (let i = 0; i < m; i++) start[i + 1] += start[i];
  const next = new Uint32Array(start[m]), fill = start.slice(0, m); for (let t = 0; t < index.length; t += 3) for (let k = 0; k < 3; k++) { const a = w[index[t + k]], b = w[index[t + (k + 1) % 3]], c = w[index[t + (k + 2) % 3]]; next[fill[a]++] = b; next[fill[a]++] = c; }
  const far = new Float64Array(m).fill(Infinity), heap = [], cost = [];
  const push = (v, d) => { let i = heap.length; heap.push(v); cost.push(d); while (i) { const u = (i - 1) >> 1; if (cost[u] <= d) break; heap[i] = heap[u]; cost[i] = cost[u]; i = u; } heap[i] = v; cost[i] = d; };
  const pop = () => { const v = heap[0], d = cost[0], lv = heap.pop(), ld = cost.pop(), size = heap.length; if (size) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= size) break; if (c + 1 < size && cost[c + 1] < cost[c]) c++; if (cost[c] >= ld) break; heap[i] = heap[c]; cost[i] = cost[c]; i = c; } heap[i] = lv; cost[i] = ld; } return [v, d]; };
  const spread = from => { const seen = []; far[from] = 0; push(from, 0); while (heap.length) { const [v, d] = pop(); if (d > far[v]) continue; seen.push(v); for (let e = start[v]; e < start[v + 1]; e++) { const u = next[e], l = d + Math.hypot(P[u * 3] - P[v * 3], P[u * 3 + 1] - P[v * 3 + 1], P[u * 3 + 2] - P[v * 3 + 2]); if (l < far[u]) { far[u] = l; push(u, l); } } } return seen; };
  const out = new Float32Array(m * 4), order = Array.from({ length: m }, (_, i) => i).sort((a, b) => (P[a * 3] - P[b * 3]) * long.x + (P[a * 3 + 1] - P[b * 3 + 1]) * long.y + (P[a * 3 + 2] - P[b * 3 + 2]) * long.z);
  for (const lowest of order) {   // one round per separate belly
    if (far[lowest] !== Infinity) continue;
    let belly = spread(lowest), end = belly[belly.length - 1]; for (const v of belly) far[v] = Infinity; belly = spread(end);
    for (let r = 0; r < 6; r++) { const smooth = belly.map(v => { let s = 0; for (let e = start[v]; e < start[v + 1]; e++) s += far[next[e]]; return start[v + 1] > start[v] ? (far[v] + s / (start[v + 1] - start[v])) / 2 : far[v]; }); belly.forEach((v, i) => { far[v] = smooth[i]; }); }
    const length = belly.reduce((l, v) => Math.max(l, far[v]), 1e-6), B = Math.max(3, Math.min(24, Math.round(belly.length / 24))), mids = Array.from({ length: B }, () => new THREE.Vector3()), count = new Float32Array(B), at = v => Math.min(B - 1, Math.floor(far[v] / length * B));
    for (const v of belly) { const b = at(v); mids[b].x += P[v * 3]; mids[b].y += P[v * 3 + 1]; mids[b].z += P[v * 3 + 2]; count[b]++; }
    let last = 0; for (let b = 0; b < B; b++) if (count[b]) { mids[b].divideScalar(count[b]); last = b; } else mids[b].copy(mids[last]);
    const frames = mids.map((_, b) => { const along = new THREE.Vector3().subVectors(mids[Math.min(B - 1, b + 1)], mids[Math.max(0, b - 1)]); if (along.length() < length / B * .3) along.copy(long); along.normalize(); const broad = new THREE.Vector3().crossVectors(thin, along); if (broad.length() < .2) broad.crossVectors(long, along); broad.normalize(); return { broad, deep: new THREE.Vector3().crossVectors(along, broad).normalize() }; });
    for (let b = 1; b < B; b++) if (frames[b].broad.dot(frames[b - 1].broad) < 0) { frames[b].broad.negate(); frames[b].deep.negate(); }
    const across = (v, b) => { const x = P[v * 3] - mids[b].x, y = P[v * 3 + 1] - mids[b].y, z = P[v * 3 + 2] - mids[b].z, f = frames[b]; return [x * f.broad.x + y * f.broad.y + z * f.broad.z, x * f.deep.x + y * f.deep.y + z * f.deep.z]; };
    let wide = new Float32Array(B).fill(5e-4), deep = new Float32Array(B).fill(5e-4); for (const v of belly) { const b = at(v), [x, y] = across(v, b); wide[b] = Math.max(wide[b], Math.abs(x)); deep[b] = Math.max(deep[b], Math.abs(y)); }
    const ease = a => a.map((v, b) => (a[Math.max(0, b - 1)] + 2 * v + a[Math.min(B - 1, b + 1)]) / 4); wide = ease(wide); deep = ease(deep);
    const typical = a => [...a].sort((p, q) => p - q)[Math.floor(B * .7)], W = typical(wide), D = typical(deep), girth = Math.max(...wide.map((v, b) => v * deep[b]));
    const lerp = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (const v of belly) {
      const g = Math.max(0, Math.min(B - 1, far[v] / length * B - .5)), b = Math.floor(g), c = Math.min(B - 1, b + 1), t = g - b, p = across(v, b), q = across(v, c), ww = lerp(wide[b], wide[c], t), dd = lerp(deep[b], deep[c], t), e = Math.min(far[v], length - far[v]) / length;
      out[v * 4] = lerp(p[0], q[0], t) * W / Math.max(ww, W / 3); out[v * 4 + 1] = lerp(p[1], q[1], t) * D / Math.max(dd, D / 3); out[v * 4 + 2] = far[v];
      out[v * 4 + 3] = tendons ? Math.max((1 - step(.08, .34, ww * dd / girth)) * (1 - step(.12, .34, e)), .85 * (1 - step(.005, .05, e))) : 0;
    }
  }
  const all = new Float32Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) all[i * 4 + c] = out[w[i] * 4 + c];
  geometry.setAttribute('fibre', new THREE.BufferAttribute(all, 4)); return true;
}

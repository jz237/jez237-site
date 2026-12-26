// The relief of a board as a small picture: where the ground lies lower than what is around it and where it stands higher. The older
// version of these courses was painted that way (blue hollows, gold ridges and edges), so the glaze follows the same measure: the height of a
// place against the mean of two places opposite each other, a tile and a half away. An even slope cancels out and stays plain.
import { THREE } from '../../view/kit.mjs';
import { boardCells, BOARDS } from '../../courses/classic/kit.mjs';
const N = 4, REACH = 1.6, SOFT = 3; // samples to a tile, how far to look, how far the paint runs
const seen = new Map();
/** {data, w, h, x, z}: two bytes to a sample: hollow 0 .. 128 .. 255 ridge, and how near a drop is. null for a course that is not one of the six. */
export function field(name) {
  if (!BOARDS[name]) return null; if (seen.has(name)) return seen.get(name);
  const C = boardCells(name), x0 = Math.min(...C.map((c) => c[0])) - 1, z0 = Math.min(...C.map((c) => c[1])) - 1, w = (Math.max(...C.map((c) => c[0])) + 2 - x0) * N, h = (Math.max(...C.map((c) => c[1])) + 2 - z0) * N, H = new Float32Array(w * h).fill(NaN);
  for (const [cx, cz, a, b, d, e] of C) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, v = (j + 0.5) / N; if ((u > v ? b : d) === null) continue; H[((cz - z0) * N + j) * w + (cx - x0) * N + i] = u > v ? a + (b - a) * u + (e - b) * v : a + (e - d) * u + (d - a) * v; }
  const at = (x, z) => (x < 0 || z < 0 || x >= w || z >= h ? NaN : H[z * w + x]), R = Math.round(REACH * N), D = Math.round((REACH * N) / Math.SQRT2), PAIRS = [[R, 0], [0, R], [D, D], [D, -D]], NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let F = new Float32Array(w * h), E = new Float32Array(w * h);
  for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) {
    const y = at(x, z); if (y !== y) continue; let s = 0, n = 0;
    for (const [dx, dz] of PAIRS) { const a = at(x + dx, z + dz), b = at(x - dx, z - dz); if (Math.abs(a - y) < 3.6 && Math.abs(b - y) < 3.6) { s += y - (a + b) / 2; n++; } }
    F[z * w + x] = n ? s / n : 0; for (const [dx, dz] of NEXT) { const q = at(x + dx, z + dz); if (!(y - q <= 0.9)) E[z * w + x] = 1; } // NaN counts as a drop
  }
  const soft = (A, dx, dz) => { const B = new Float32Array(w * h); for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) { const y = at(x, z); if (y !== y) continue; let s = 0, n = 0; for (let k = -SOFT; k <= SOFT; k++) { const q = at(x + dx * k, z + dz * k); if (!(Math.abs(q - y) <= 0.75)) continue; const g = SOFT + 1 - Math.abs(k); s += A[(z + dz * k) * w + x + dx * k] * g; n += g; } B[z * w + x] = s / n; } return B; }; // never across a step
  F = soft(soft(F, 1, 0), 0, 1); E = soft(soft(E, 1, 0), 0, 1);
  // the paint goes on a little past every drop, so that no pixel on the brink fetches the colour of nothing
  const data = new Uint8Array(w * h * 4); for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) { let k = z * w + x; if (H[k] !== H[k]) for (const [dx, dz] of [...NEXT, [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const q = at(x + dx, z + dz); if (q === q) { k = (z + dz) * w + x + dx; break; } } const o = (z * w + x) * 4; data[o] = Math.round(Math.max(0, Math.min(1, 0.5 + F[k] * 0.5)) * 255); data[o + 1] = Math.round(Math.min(1, E[k]) * 255); data[o + 3] = 255; }
  const out = { data, w, h, x: x0, z: z0 }; seen.set(name, out); return out;
}
/** The same for a shader: {map, size: [tiles, tiles], from: [x, z]}. */
export function relief(kit, name) {
  const f = field(name); if (!f) return null; const map = new THREE.DataTexture(f.data, f.w, f.h, THREE.RGBAFormat); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true; kit.disposables.push(map); return { map, size: [f.w / N, f.h / N], from: [f.x, f.z] };
}

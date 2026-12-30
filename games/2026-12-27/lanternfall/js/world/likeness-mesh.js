// likenessOf(field, level, step, rest) -> geometry: the whole hollow as a small thing, cut open. field: G.world.field, step: every how many voxels, rest: await rest() between two slices of work, true when nobody wants it any more (then null).
// Places are in great metres. What lies over the cut is a second geometry on the same points: geometry.userData.roof. userData.rooms: the ids in the order of the room numbers.
import * as THREE from '../../vendor/three.module.min.js';
import { outside } from './zones.js';
// The colours of the small rooms. The great ones are painted the same, all but the Table's own, which has to be dark or its table drowns in it
export const PAINT = { start: [.46, .33, .20], plan: [.045, .15, .42], table: [.040, .105, .115], a: [.60, .24, .12], b: [.62, .36, .36], c: [.12, .36, .34], w1: [.34, .20, .46], cache: [.36, .40, .45], cache2: [.62, .60, .54], warden: [.045, .25, .16], exit: [.62, .34, .18] };
const CARD = [.42, .31, .19], RIM = 1.25, smooth = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
// Where the knife goes through a room, in great metres
export const cutOf = n => n.pos[1] + n.rad[1] * (n.id === 'table' ? -.35 : .30);
// The knife over any place: a room at one height, a passage a little over its line, and ten metres of slope between the two. Fills o: cut, room, w (how much it is the room)
export function knife(level) {
  const L = level.nodeList, seg = [], zs = L.map(n => level.zones?.find(z => z.id === n.id) || { pos: n.pos, rad: n.rad, r: n.r });
  for (const e of level.edges) for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; seg.push({ a, d, l: d[0] * d[0] + d[1] * d[1] + d[2] * d[2] || 1e-6, r: e.r, A: L.findIndex(n => n.id === e.a), B: L.findIndex(n => n.id === e.b) }); }
  return (x, y, z, o) => {
    let best = 1e9, at = null, h = 0; for (const s of seg) { const p = x - s.a[0], q = y - s.a[1], r = z - s.a[2]; let t = (p * s.d[0] + q * s.d[1] + r * s.d[2]) / s.l; t = t < 0 ? 0 : t > 1 ? 1 : t; const u = p - s.d[0] * t, v = q - s.d[1] * t, w = r - s.d[2] * t, D = Math.sqrt(u * u + v * v + w * w) - s.r; if (D < best) { best = D; at = s; h = s.a[1] + s.d[1] * t; } }
    let R = -1, d = 1e9; for (let i = 0; i < zs.length; i++) { const q = outside(zs[i], x, y, z); if (q < d) { d = q; R = i; } }
    if (at && R !== at.A && R !== at.B && d > Math.min(best, 3)) { const a = outside(zs[at.A], x, y, z), b = outside(zs[at.B], x, y, z); R = a < b ? at.A : at.B; d = Math.min(a, b); }
    const k = at ? 1 - smooth(3, 13, d) : 1; o.cut = cutOf(L[R]) * k + (h + 1.5) * (1 - k); o.room = R; o.w = 1 - smooth(4, 9, d); return o;
  };
}
export async function likenessOf(field, level, step = 3, rest = async () => false) {
  const F = field, v = F.vox * step, n = F.n.map(q => Math.floor((q - 1) / step) + 1), X = n[0], XY = n[0] * n[1], o = F.o, d = new Float32Array(X * n[1] * n[2]); let t0 = performance.now(), q = 0;
  const tired = async () => { if (performance.now() - t0 < 4) return false; const gone = await rest(); t0 = performance.now(); return gone; };
  for (let z = 0; z < n[2]; z++) { for (let y = 0; y < n[1]; y++) for (let x = 0; x < X; x++) d[q++] = F.d[F.idx(x * step, y * step, z * step)]; if (await tired()) return null; }
  // ---- one point in every cell the wall goes through
  const g = new Int32Array(d.length).fill(-1), P = [], N = [], a = new Float32Array(8), E = [[0, 1, 0, 0, 0, 0], [2, 3, 0, 1, 0, 0], [4, 5, 0, 0, 1, 0], [6, 7, 0, 1, 1, 0], [0, 2, 0, 0, 0, 1], [1, 3, 1, 0, 0, 1], [4, 6, 0, 0, 1, 1], [5, 7, 1, 0, 1, 1], [0, 4, 0, 0, 0, 2], [1, 5, 1, 0, 0, 2], [2, 6, 0, 1, 0, 2], [3, 7, 1, 1, 0, 2]];
  for (let z = 0; z < n[2] - 1; z++) {
    for (let y = 0; y < n[1] - 1; y++) for (let x = 0; x < X - 1; x++) {
      const c = x + X * y + XY * z; a[0] = d[c]; a[1] = d[c + 1]; a[2] = d[c + X]; a[3] = d[c + X + 1]; a[4] = d[c + XY]; a[5] = d[c + XY + 1]; a[6] = d[c + XY + X]; a[7] = d[c + XY + X + 1]; let s = 0; for (let i = 0; i < 8; i++) if (a[i] < 0) s++; if (!s || s === 8) continue;
      let sx = 0, sy = 0, sz = 0, k = 0; for (let i = 0; i < 12; i++) { const e = E[i], p = a[e[0]], r = a[e[1]]; if (p < 0 === r < 0) continue; const t = p / (p - r); sx += e[2] + (e[5] === 0 ? t : 0); sy += e[3] + (e[5] === 1 ? t : 0); sz += e[4] + (e[5] === 2 ? t : 0); k++; }
      const wx = o[0] + (x + sx / k) * v, wy = o[1] + (y + sy / k) * v, wz = o[2] + (z + sz / k) * v, h = v * .6, gx = F.sample(wx + h, wy, wz) - F.sample(wx - h, wy, wz), gy = F.sample(wx, wy + h, wz) - F.sample(wx, wy - h, wz), gz = F.sample(wx, wy, wz + h) - F.sample(wx, wy, wz - h), l = Math.hypot(gx, gy, gz) || 1; g[c] = P.length / 3; P.push(wx, wy, wz); N.push(gx / l, gy / l, gz / l);
    }
    if (await tired()) return null;
  }
  // ---- the skin, wound to face the air
  const I = [], quad = (a, b, c, e, f) => { if (a < 0 || b < 0 || c < 0 || e < 0) return; if (f) I.push(a, c, b, b, c, e); else I.push(a, b, c, b, e, c); };
  for (let z = 1; z < n[2] - 1; z++) { for (let y = 1; y < n[1] - 1; y++) for (let x = 1; x < X - 1; x++) { const c = x + X * y + XY * z, s = d[c] < 0; if (d[c + 1] < 0 !== s) quad(g[c - X - XY], g[c - XY], g[c - X], g[c], !s); if (d[c + X] < 0 !== s) quad(g[c - 1 - XY], g[c - XY], g[c - 1], g[c], s); if (d[c + XY] < 0 !== s) quad(g[c - 1 - X], g[c - X], g[c - 1], g[c], !s); } if (await tired()) return null; }
  // ---- the knife
  const at = knife(level), K = { cut: 0, room: 0, w: 0 }, cut = [], room = [], w = [], lip = [], C = [];
  for (let i = 0; i < P.length; i += 3) { at(P[i], P[i + 1], P[i + 2], K); cut.push(K.cut); room.push(K.room); w.push(K.w); lip.push(0); if (i % 192 === 0 && await tired()) return null; }
  const low = [], roof = [], split = new Map(), rims = [];
  // a new point where the side between two others meets the knife: one for both triangles that share the side, so the rim has no steps
  const meet = (a, b) => { const key = a < b ? a * 1e6 + b : b * 1e6 + a; let i = split.get(key); if (i !== undefined) return i; const p = P[a * 3 + 1] - cut[a], r = P[b * 3 + 1] - cut[b], t = p / (p - r), m = (A, k) => A[a * k] + (A[b * k] - A[a * k]) * t; i = P.length / 3; for (let k = 0; k < 3; k++) P.push(P[a * 3 + k] + (P[b * 3 + k] - P[a * 3 + k]) * t); const nx = N[a * 3] + (N[b * 3] - N[a * 3]) * t, ny = N[a * 3 + 1] + (N[b * 3 + 1] - N[a * 3 + 1]) * t, nz = N[a * 3 + 2] + (N[b * 3 + 2] - N[a * 3 + 2]) * t, l = Math.hypot(nx, ny, nz) || 1; N.push(nx / l, ny / l, nz / l); cut.push(m(cut, 1)); room.push(w[a] > w[b] ? room[a] : room[b]); w.push(room[a] === room[b] ? m(w, 1) : 0); lip.push(0); split.set(key, i); return i; };
  for (let i = 0; i < I.length; i += 3) {
    const T = [I[i], I[i + 1], I[i + 2]], up = T.map(k => P[k * 3 + 1] > cut[k]), m = up[0] + up[1] + up[2]; if (m === 0) { low.push(...T); continue; } if (m === 3) { roof.push(...T); continue; }
    const lone = m === 1 ? up.indexOf(true) : up.indexOf(false), a = T[lone], b = T[(lone + 1) % 3], c = T[(lone + 2) % 3], p = meet(a, b), r = meet(a, c), [one, two] = m === 1 ? [roof, low] : [low, roof]; one.push(a, p, r); two.push(p, b, c, p, c, r); if (m === 1) rims.push(r, p); else rims.push(p, r);
    if (i % 768 === 0 && await tired()) return null;
  }
  // ---- crumbs: a scrap of passage that hangs on nothing is swept off the table, but never a room
  { const up = new Int32Array(P.length / 3); for (let i = 0; i < up.length; i++) up[i] = i; const top = i => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; }; for (let i = 0; i < low.length; i += 3) { const a = top(low[i]), b = top(low[i + 1]), c = top(low[i + 2]); up[b] = a; up[top(c)] = a; } const n = new Map(); for (let i = 0; i < low.length; i += 3) { const a = top(low[i]); n.set(a, (n.get(a) || 0) + (w[low[i]] > .9 ? 24 : 1)); } /* what belongs to a room weighs more: the far room behind the secret way hangs on nothing either */ let k = 0; for (let i = 0; i < low.length; i += 3) if (n.get(top(low[i])) > 260) { low[k++] = low[i]; low[k++] = low[i + 1]; low[k++] = low[i + 2]; } low.length = k; k = 0; for (let i = 0; i < rims.length; i += 2) if (n.get(top(rims[i])) > 260) { rims[k++] = rims[i]; rims[k++] = rims[i + 1]; } rims.length = k; }
  // ---- the thickness of the card: a flat edge on top and a fold down the outside. rims holds pairs of points, seen with the rest of the wall under them
  const edge = new Map(), rim = [], side = i => { let e = edge.get(i); if (e !== undefined) return e; let x = -N[i * 3], z = -N[i * 3 + 2], l = Math.hypot(x, z); if (l < .15) { x = z = 0; } else { x /= l; z /= l; } e = P.length / 3; const px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2], put = (a, b, c, u, v, s, k) => { P.push(a, b, c); N.push(u, v, s); cut.push(cut[i]); room.push(room[i]); w.push(w[i]); lip.push(k); };
    put(px, py, pz, 0, 1, 0, 1); put(px + x * RIM, py, pz + z * RIM, 0, 1, 0, 1); put(px + x * RIM, py, pz + z * RIM, x, 0, z, .6); { /* the fold lies along the wall, or it would come through where the room is a bowl */ let a = N[i * 3] * N[i * 3 + 1], b = N[i * 3 + 1] ** 2 - 1, c = N[i * 3 + 2] * N[i * 3 + 1]; const m = Math.hypot(a, b, c) || 1; a /= m; b /= m; c /= m; put(px + a * 3.2 + x * .35, py + b * 3.2, pz + c * 3.2 + z * .35, x, 0, z, .3); } edge.set(i, e); return e; };
  for (let i = 0; i < rims.length; i += 2) { const a = side(rims[i]), b = side(rims[i + 1]); rim.push(a, b, a + 1, b, b + 1, a + 1, a + 2, b + 2, a + 3, b + 2, b + 3, a + 3); if (i % 512 === 0 && await tired()) return null; }
  const ids = level.nodeList.map(q => q.id), k = new Float32Array(P.length); for (let i = 0; i < room.length; i++) { const p = PAINT[ids[room[i]]] || CARD, m = w[i]; for (let j = 0; j < 3; j++) k[i * 3 + j] = CARD[j] + (p[j] - CARD[j]) * m; }
  const geo = new THREE.BufferGeometry(), top = new THREE.BufferGeometry(), aCut = new Float32Array(room.length * 4); for (let i = 0; i < room.length; i++) { aCut[i * 4] = cut[i]; aCut[i * 4 + 1] = room[i]; aCut[i * 4 + 2] = w[i]; aCut[i * 4 + 3] = lip[i]; }
  for (const [name, arr, size] of [['position', new Float32Array(P), 3], ['normal', new Float32Array(N), 3], ['uv', new Float32Array(room.length * 2), 2], ['color', k, 3], ['aCut', aCut, 4]]) { const t = new THREE.BufferAttribute(arr, size); geo.setAttribute(name, t); top.setAttribute(name, t); }
  geo.setIndex(low.concat(rim)); top.setIndex(roof); geo.boundingSphere = top.boundingSphere = new THREE.Sphere(new THREE.Vector3(...o).add(new THREE.Vector3(...F.n).multiplyScalar(F.vox / 2)), Math.hypot(...F.n) * F.vox / 2); geo.userData = { roof: top, rooms: ids, tris: [low.length / 3, rim.length / 3, roof.length / 3] }; return geo;
}

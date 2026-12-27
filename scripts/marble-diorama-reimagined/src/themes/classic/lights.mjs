// What the lights of the museum share: where everything lies along the way, and the few numbers that a finish turns up and down.
// living/museum.mjs moves the numbers; the enamel, the tiles, the table and the cases read them. At rest they are all zero.
import { THREE } from '../../view/kit.mjs'; import { uniform, uniformArray, texture, vec2, vec3, float, positionWorld, smoothstep, length, color } from 'three/tsl';
export const FAR = 25.5, EDGE = 7, KINDS = 5, TURNS = 3; // how far `far` reaches, the table past the board, boards in the cases, and how often each stands in the round
export function lights(kit, course) {
  if (kit.museum) return kit.museum; const g = course.goal.box, ground = survey(course, kit);
  const L = (kit.museum = { ...ground, pool: uniform(0), wide: uniform(1), band: uniform(2), run: uniform(0), stay: uniform(0), tide: uniform(0), lamp: uniformArray(new Array(KINDS).fill(0), 'float'), goal: new THREE.Vector3(g.x + g.w / 2, g.y, g.z + g.d / 2), cases: [] });
  /** The light over the goal at this place: 1 in the middle. */
  L.over = () => { const d = length(positionWorld.sub(vec3(L.goal.x, L.goal.y, L.goal.z)).mul(vec3(1, 0.45, 1))); return smoothstep(L.wide, L.wide.mul(0.25), d).mul(L.pool); };
  /** The gold on the table takes fire in a ring that opens from the goal. */
  L.kindled = () => { const d = length(positionWorld.xz.sub(vec2(L.goal.x, L.goal.z))), at = L.tide.mul(150); return smoothstep(at, at.sub(26).max(0), d).mul(smoothstep(0, 0.05, L.tide)); };
  /** The band that runs back up the walls (x), and what it leaves behind (y). */
  L.along = () => { const s = L.way(positionWorld.xz).sub(L.band), crest = smoothstep(-0.035, 0, s).mul(smoothstep(0.075, 0, s)); return vec2(crest.mul(L.run), smoothstep(-0.02, 0.06, s).mul(L.stay)); };
  return L;
}
/** The ground seen from above, one sample to a unit: how far from the nearest wall of the board (the lamp gathers round it), and how far along the way, 0 at the start and 1 at the goal. */
function survey(course, kit) {
  const { min: lo, max: hi } = course.bounds, x0 = Math.floor(lo[0]) - EDGE - 1, z0 = Math.floor(lo[2]) - EDGE - 1, w = Math.ceil(hi[0]) + EDGE + 1 - x0, h = Math.ceil(hi[2]) + EDGE + 1 - z0, D = new Float32Array(w * h).fill(99);
  for (const s of course.statics) { if (s.kind === 'ghost') continue; const P = s.positions, I = s.indices; for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, X = [P[a], P[b], P[c]], Z = [P[a + 2], P[b + 2], P[c + 2]]; for (let z = Math.floor(Math.min(...Z) + 0.02); z < Math.max(...Z) - 0.02; z++) for (let x = Math.floor(Math.min(...X) + 0.02); x < Math.max(...X) - 0.02; x++) D[(z - z0) * w + x - x0] = 0; } }
  const pass = (z, x, L) => { let d = D[z * w + x]; for (const [i, j, c] of L) { const X = x + i, Z = z + j; if (X >= 0 && Z >= 0 && X < w && Z < h) d = Math.min(d, D[Z * w + X] + c); } D[z * w + x] = d; }, q = Math.SQRT2; for (let z = 0; z < h; z++) for (let x = 0; x < w; x++) pass(z, x, [[-1, 0, 1], [0, -1, 1], [-1, -1, q], [1, -1, q]]); for (let z = h - 1; z >= 0; z--) for (let x = w - 1; x >= 0; x--) pass(z, x, [[1, 0, 1], [0, 1, 1], [1, 1, q], [-1, 1, q]]);
  // the way is measured along the waypoints; every place belongs to the piece of it that is nearest
  const P = course.path.map((q) => q.p), at = [0]; for (let k = 1; k < P.length; k++) at.push(at[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][2] - P[k - 1][2])); const all = at[at.length - 1] || 1;
  const way = (x, z) => { let best = 1e9, s = 0; for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], dx = b[0] - a[0], dz = b[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1))), d = (a[0] + dx * t - x) ** 2 + (a[2] + dz * t - z) ** 2; if (d < best) { best = d; s = at[k - 1] + (at[k] - at[k - 1]) * t; } } return s / all; };
  const data = new Uint8Array(w * h * 4); for (let k = 0; k < w * h; k++) { data[k * 4] = Math.min(255, D[k] * 255 / FAR); data[k * 4 + 1] = Math.round(way((k % w) + x0 + 0.5, Math.floor(k / w) + z0 + 0.5) * 255); data[k * 4 + 3] = 255; }
  const map = new THREE.DataTexture(data, w, h, THREE.RGBAFormat); map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true; kit.disposables.push(map); const look = (p) => texture(map, p.sub(vec2(x0, z0)).div(vec2(w, h))); return { far: (p) => look(p).r.mul(FAR), way: (p) => look(p).g };
}

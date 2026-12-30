// What the Parlour, the Bath and the Nursery have in common: how their cloths are read, the lining that carries paper, floor and ceiling of a room, and where a thing may stand without being in anybody's way.
import { THREE, Toy, V, TAU, clamp, lerp, smooth, hash, place, toy, live, strike, clothGeo, linen, stirred } from './covered-near-kit.js';
import { shell } from './firstbell-shell.js';
export { THREE, Toy, V, TAU, clamp, lerp, smooth, hash, place, toy, live, strike, clothGeo, linen, stirred };
const read = new Map();
// a cloth as it came to rest (see the -cloths files): { n, m, w, h, p }, which is what clothGeo() asks for
export function fallen(L) { if (read.has(L)) return read.get(L); const [n, m, w, h, x, y, z, text] = L, raw = atob(text), q = w / (n - 1) / 36, p = new Float32Array(n * m * 3), at = (i, j, a) => p[(j * n + i) * 3 + a], from = [x, y, z]; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) { const o = (j * n + i) * 3 + a, d = (raw.charCodeAt(o) << 24 >> 24) * q; p[o] = d + (i > 1 ? 2 * at(i - 1, j, a) - at(i - 2, j, a) : i > 0 ? j > 0 ? at(i - 1, j, a) + at(i, j - 1, a) - at(i - 1, j - 1, a) : at(i - 1, j, a) : j > 1 ? 2 * at(i, j - 1, a) - at(i, j - 2, a) : j > 0 ? at(i, j - 1, a) : from[a]); } const c = { n, m, w, h, p }; read.set(L, c); return c; }
// ---- the lining of a room ---- side < 4 wall (U along it, H over the floor), 4 floor, 5 ceiling. uBox: lowest and highest place, half the width along x and z. LN(d, w): a drawn line, IN(d): inside of an outline
export const HEAD = /* glsl */`
#define LN(d,w) smoothstep((w)+px,(w)-px*.6,abs(d))
#define IN(d) smoothstep(px,-px,d)
`;
export function papered(K, key, { wall, floor, roof, uniforms = {}, uniformsGLSL = '', head = '', inset = .4 }) {
  const uBox = { value: new THREE.Vector4() }, m = shell(K, 'house-' + key, { box: true, inset, rag: .12, deep: 12, head: HEAD + head, uniforms: { uBox, ...uniforms }, uniformsGLSL: 'uniform vec4 uBox;' + uniformsGLSL, surface: /* glsl */`
float px=vDepth*.0014,U=q.x,H=P.y-uBox.x,T=uBox.y-uBox.x,fine=smoothstep(70.,20.,vDepth); vec3 t=vec3(.5); vec2 F=P.xz; float R=.86;
if(side<4){ ${wall} } else if(side==4){ ${floor} } else { ${roof} }
s.albedo=t*(.95+.10*vnoise(P*.17)); s.rough=R; s.normal=n;` }), { lo, hi } = m.size; m.mat.uniforms.uBox.value.set(lo[1], hi[1], Math.min(-lo[0], hi[0]), Math.min(-lo[2], hi[2])); return { mesh: m, mat: m.mat, lo, hi, floor: lo[1], roof: hi[1], x0: lo[0], x1: hi[0], z0: lo[2], z1: hi[2] };
}
// how far a thing (a post from its foot up, r thick) stays from every flight line
export const clearOf = (K, x, y0, y1, z, r = 0) => { let m = 99; for (let i = 0; i <= 5; i++) m = Math.min(m, K.lane(x, lerp(y0, y1, i / 5), z)); return m - r; };
// solid only where nobody flies
export const hard = (K, a, b, r, r2 = r) => { let m = 99; for (let i = 0; i <= 5; i++) { const f = i / 5; m = Math.min(m, K.lane(lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)) - lerp(r, r2, f)); } if (m > 7) K.post(a, b, r, r2); return m; };
// a piece under its cloth: the wood of it, and the sheet. s: how many times larger than life in the cloth's measure
export function covered(K, { cloth, make, mat, sheet, at, yaw = 0, s = 1, slim = .955, fine = 1, away = [9, 0, 0] }) { const low = K.gfx.quality === 'low', put = m => { m.position.set(...at); m.rotation.y = yaw; m.scale.setScalar(s); return m; }; if (make) { const t = new Toy(); make(t); t.warp(p => { p.x *= slim; p.z *= slim; p.y *= 1 - (1 - slim) * .7; }); put(K.mesh(t.build(), mat)); } sheet.away.set(...away); return put(K.mesh(clothGeo(fallen(cloth), low ? fine * .55 : fine), sheet.m, { moves: true, keep: true })); }

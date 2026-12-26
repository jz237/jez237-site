// The model-maker's bench of this world: small shapes with a colour and a kind of surface, glued into a few large meshes
// that all share one material. A kind is a pattern drawn by the shader (brick, planks, slates, windows with a light behind).
import { THREE, quality, bump } from '../../view/kit.mjs';
import { attribute, uv, vec2, vec3, float, color, mix, smoothstep, step, clamp, abs, min, max, fract, floor, sin, hash, positionWorld, normalWorldGeometry, length, fwidth, select, dot, normalize, cameraPosition } from 'three/tsl';
import { nz, S, PAL, glitter } from './shared.mjs';
import { U } from '../../view/kit.mjs';
import { rng } from '../../sim/math.mjs';
export const TAU = Math.PI * 2, H = Math.PI / 2;
export const KIND = { plain: 0, brick: 1, plank: 2, slate: 3, stone: 4, window: 5, bulb: 6, ballast: 7, fur: 8 };
const E = new THREE.Euler(), Q = new THREE.Quaternion(), P0 = new THREE.Vector3(), S0 = new THREE.Vector3(), C = new THREE.Color(), V = new THREE.Vector3(), NM = new THREE.Matrix3();
export const at = (x = 0, y = 0, z = 0, { rx = 0, ry = 0, rz = 0, s = 1, order = 'YXZ' } = {}) => new THREE.Matrix4().compose(P0.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, order)), Array.isArray(s) ? S0.set(...s) : S0.setScalar(s));

// ---------- shapes ----------
/** Box with its edges taken off: they are what catches the light. */
export function box(w, h, d, b = 0.05) {
  b = Math.min(b, w * 0.45, h * 0.45, d * 0.45); if (quality.level < 1 || b < [0, 0.035, 0.022, 0.012][quality.level]) return new THREE.BoxGeometry(w, h, d); const x = w / 2, y = h / 2, z = d / 2, P = [], N = [], poly = (pts) => { const [a, c, e] = pts, n = V.set((c[1] - a[1]) * (e[2] - a[2]) - (c[2] - a[2]) * (e[1] - a[1]), (c[2] - a[2]) * (e[0] - a[0]) - (c[0] - a[0]) * (e[2] - a[2]), (c[0] - a[0]) * (e[1] - a[1]) - (c[1] - a[1]) * (e[0] - a[0])).normalize(); if (n.x * a[0] + n.y * a[1] + n.z * a[2] < 0) { pts.reverse(); n.negate(); } for (let k = 1; k < pts.length - 1; k++) for (const p of [pts[0], pts[k], pts[k + 1]]) { P.push(...p); N.push(n.x, n.y, n.z); } };
  for (const s of [-1, 1]) { poly([[s * x, y - b, z - b], [s * x, -y + b, z - b], [s * x, -y + b, -z + b], [s * x, y - b, -z + b]]); poly([[x - b, s * y, z - b], [-x + b, s * y, z - b], [-x + b, s * y, -z + b], [x - b, s * y, -z + b]]); poly([[x - b, y - b, s * z], [-x + b, y - b, s * z], [-x + b, -y + b, s * z], [x - b, -y + b, s * z]]); for (const t of [-1, 1]) { poly([[s * x, t * (y - b), z - b], [s * x, t * (y - b), -z + b], [s * (x - b), t * y, -z + b], [s * (x - b), t * y, z - b]]); poly([[s * x, y - b, t * (z - b)], [s * x, -y + b, t * (z - b)], [s * (x - b), -y + b, t * z], [s * (x - b), y - b, t * z]]); poly([[x - b, s * y, t * (z - b)], [-x + b, s * y, t * (z - b)], [-x + b, s * (y - b), t * z], [x - b, s * (y - b), t * z]]); for (const r of [-1, 1]) poly([[s * x, t * (y - b), r * (z - b)], [s * (x - b), t * y, r * (z - b)], [s * (x - b), t * (y - b), r * z]]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}
const sides = (r, seg) => seg ?? Math.max(5, Math.round((6 + 13 * Math.sqrt(r)) * [0.6, 0.75, 1, 1.25][quality.level]));
export const cyl = (r, h, seg, r2 = r, open = false) => new THREE.CylinderGeometry(r2, r, h, sides(Math.max(r, r2), seg), 1, open);
export const ball = (r, seg) => { const n = sides(r, seg); return new THREE.SphereGeometry(r, n, Math.max(4, Math.round(n * 0.65))); };
export const cone = (r, h, seg) => new THREE.ConeGeometry(r, h, sides(r, seg));
export const ring = (r, t, seg, arc = TAU) => new THREE.TorusGeometry(r, t, 6, seg ?? sides(r) * 2, arc);
export const lathe = (pts, seg) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), sides(Math.max(...pts.map((p) => p[0])), seg));
export const tube = (pts, r = 0.05, seg = 16, n = 6, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), seg, r, n, closed);
/** Outline in x, y pushed out to a thickness along z, centred. */
export const plate = (pts, t, b = 0.03, holes = []) => { const s = pts instanceof THREE.Shape ? pts : new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))); for (const h of holes) s.holes.push(h instanceof THREE.Path ? h : new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y)))); return new THREE.ExtrudeGeometry(s, { depth: t - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 10 }).translate(0, 0, -t / 2 + b); };
/** Snow lying on something flat, w by d, thick in the middle and rolling over the edge. seed varies the lumps. */
export function pillow(w, d, t = 0.22, seed = 1, over = 0.06) {
  const nx = Math.max(3, Math.min(12, Math.round(w * [1.2, 2, 2.6, 3][quality.level]))), nz_ = Math.max(3, Math.min(12, Math.round(d * [1.2, 2, 2.6, 3][quality.level]))), P = [], I = [], U_ = (k, n) => { const s = (k / n) * 2 - 1; return Math.sign(s) * Math.abs(s) ** 0.75; };
  for (let j = 0; j <= nz_; j++) for (let i = 0; i <= nx; i++) { const u = U_(i, nx), v = U_(j, nz_), e = Math.max(Math.abs(u), Math.abs(v)), rim = Math.sqrt(Math.max(0, 1 - e ** 6)), n = Math.sin(u * 3.1 + seed * 5.7 + v * 1.7) * Math.sin(v * 2.7 - seed * 2.3 + u), q = 1 + 0.05 * Math.sin(seed * 9 + (u + v * 1.3) * 7) * e; P.push(u * (w / 2 + over) * q, e > 0.999 ? -0.05 - 0.05 * (Math.sin(seed * 3 + u * 9 + v * 11) + 1) : rim * t * (0.86 + 0.22 * n), v * (d / 2 + over) * q); }
  for (let j = 0; j < nz_; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, c = a + nx + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
/** Icicles under an edge of length l along x, hanging down from y = 0. */
export function icicles(l, seed = 1, long = 0.4) { const R = rng('ice' + seed), L = [], n = Math.round(l * [1.2, 2, 3.2, 4][quality.level]); for (let k = 0; k < n; k++) { const h = long * (0.25 + R() ** 2), r = 0.02 + h * 0.055; L.push(new THREE.ConeGeometry(r, h, 5, 1, true).rotateX(Math.PI).translate((R() - 0.5) * l, -h / 2, (R() - 0.5) * 0.03)); } return L; }

/** Snow by default lies on whatever looks up; snow: 0 keeps a thing clean. g: glow. k: kind. */
export const look = (c, r = 0.7, o = {}) => ({ c, r, m: 0, k: 0, s: 0.75, g: 0, ...o });
export const L = {
  snow: look(PAL.snow, 0.7, { s: 1 }), brick: look(PAL.brick, 0.85, { k: 1 }), pale: look(0xd8c8a4, 0.8, { k: 1 }), oak: look(0x7a4a24, 0.7, { k: 2 }), dark: look(0x2f1d12, 0.75, { k: 2 }), slate: look(0x34405e, 0.6, { k: 3 }), stone: look(PAL.stone, 0.85, { k: 4 }), cream: look(PAL.cream, 0.55), red: look(PAL.red, 0.35), green: look(0x17503f, 0.35), blue: look(0x1f4a8c, 0.35), black: look(0x0c0e14, 0.45), iron: look(0x262c3a, 0.45, { m: 0.6 }), steel: look(0xc4cede, 0.3, { m: 0.45, s: 0.2 }), brass: look(PAL.brass, 0.25, { m: 1, s: 0.15 }), copper: look(0xc96f3e, 0.3, { m: 0.95, s: 0.2 }), coal: look(0x0b0c10, 0.4, { s: 0.35 }), ice: look(0xbfe2f8, 0.08, { s: 0 }),
  window: look(0xffa544, 0.25, { k: 5, g: 1, s: 0 }), lamp: look(0xffc177, 0.3, { g: 2.6, s: 0 }), bulb: look(0xffb050, 0.3, { k: 6, g: 2.4, s: 0 }), glass: look(0x0d1626, 0.06, { s: 0 }), skin: look(0xe0a781, 0.6, { s: 0 }),
};
export class Make {
  constructor(cell = 0) { this.cell = cell; this.bins = new Map(); this.base = new THREE.Matrix4(); this.stack = []; }
  /** Build in the frame of M until out(). */
  in(M) { this.stack.push(this.base); this.base = this.base.clone().multiply(M); return this; }
  out() { this.base = this.stack.pop(); return this; }
  add(g, k, M = null) {
    const m = M ? this.base.clone().multiply(M) : this.base, p = g.attributes.position, n = g.attributes.normal, own = g.attributes.uv, q = p.count, pos = new Float32Array(q * 3), nor = new Float32Array(q * 3), t = new Float32Array(q * 2), flip = m.determinant() < 0; NM.getNormalMatrix(m); const keep = k.uv, sx = M ? V.setFromMatrixScale(M).clone() : null;
    for (let i = 0; i < q; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = n.getX(i), b = n.getY(i), c = n.getZ(i); if (keep) { t[i * 2] = own.getX(i) * keep[0]; t[i * 2 + 1] = own.getY(i) * keep[1]; } else { const X = sx ? x * sx.x : x, Y = sx ? y * sx.y : y, Z = sx ? z * sx.z : z; if (Math.abs(b) > 0.75) { t[i * 2] = X; t[i * 2 + 1] = Z; } else if (Math.abs(a) > Math.abs(c)) { t[i * 2] = Z; t[i * 2 + 1] = Y; } else { t[i * 2] = X; t[i * 2 + 1] = Y; } }
      V.set(x, y, z).applyMatrix4(m); pos[i * 3] = V.x; pos[i * 3 + 1] = V.y; pos[i * 3 + 2] = V.z; V.set(a, b, c).applyMatrix3(NM).normalize(); nor[i * 3] = V.x; nor[i * 3 + 1] = V.y; nor[i * 3 + 2] = V.z; }
    const I = g.index ? Array.from(g.index.array) : Array.from({ length: q }, (_, i) => i); if (flip) for (let i = 0; i < I.length; i += 3) { const a = I[i]; I[i] = I[i + 1]; I[i + 1] = a; }
    const key = this.cell ? Math.floor(pos[0] / this.cell) + ',' + Math.floor(pos[2] / this.cell) : 'all'; if (!this.bins.has(key)) this.bins.set(key, []); this.bins.get(key).push({ pos, nor, t, I, k }); return this;
  }
  all(list, k, M = null) { for (const g of list) this.add(g, k, M); return this; }
  geometries() {
    return [...this.bins.values()].map((B) => {
      let nv = 0, ni = 0; for (const b of B) { nv += b.pos.length / 3; ni += b.I.length; } const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), t = new Float32Array(nv * 2), col = new Float32Array(nv * 3), lk = new Float32Array(nv * 4), idx = new Uint32Array(ni); let v = 0, i = 0;
      for (const { pos: p, nor: n, t: u, I, k } of B) { pos.set(p, v * 3); nor.set(n, v * 3); t.set(u, v * 2); C.set(k.c); const q = p.length / 3; for (let j = 0; j < q; j++) { const o = v + j; col[o * 3] = C.r; col[o * 3 + 1] = C.g; col[o * 3 + 2] = C.b; lk[o * 4] = k.m; lk[o * 4 + 1] = k.r; lk[o * 4 + 2] = k.k + Math.min(0.95, k.s) * 0.9; lk[o * 4 + 3] = k.g; } for (let j = 0; j < I.length; j++) idx[i++] = I[j] + v; v += q; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(t, 2)); g.setAttribute('aCol', new THREE.BufferAttribute(col, 3)); g.setAttribute('aLook', new THREE.BufferAttribute(lk, 4)); g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g;
    });
  }
  geometry() { return this.geometries()[0]; }
  /** cells: one mesh for each square of the layout, so that what is out of the picture costs nothing. */
  mesh(kit, { material = made(kit), ...o } = {}) { const G = new THREE.Group(); for (const g of this.geometries()) { kit.disposables.push(g); G.add(kit.mesh(g, material, o)); } return G.children.length === 1 ? G.children[0] : G; }
}
/** The one material. still: false for things that move, whose snow and grain must not swim through the pattern. */
export function made(kit, { moving = false, solid = false } = {}) {
  const key = 'made' + (moving ? 'm' : '') + (solid ? 's' : ''); if (kit[key]) return kit[key];
  const c = attribute('aCol', 'vec3'), l = attribute('aLook', 'vec4'), kind = floor(l.z.add(0.001)), cover = l.z.sub(kind).div(0.9), is = (k) => step(abs(kind.sub(k)), 0.4), p = uv(), w = positionWorld, N = normalWorldGeometry, n1 = nz(p.add(kind.mul(0.37)), 0.23), n2 = nz(p, 0.9), aa = fwidth(p.x).add(fwidth(p.y)).mul(0.6), near = smoothstep(0.35, 0.1, aa);
  const joint = (size, wide, off = 0.5) => { const q = p.div(size), row = floor(q.y), x = q.x.add(fract(row.mul(off)).mul(1)), f = vec2(fract(x), fract(q.y)), e = min(min(f.x, f.x.oneMinus()).mul(size.x), min(f.y, f.y.oneMinus()).mul(size.y)); return { line: smoothstep(wide + 0.012, wide * 0.5, e).mul(near), id: hash(floor(x).add(row.mul(57)).add(9000)) }; };
  const brick = joint(vec2(0.42, 0.17), 0.018), slab = joint(vec2(0.95, 0.52), 0.03, 0.37), slate = joint(vec2(0.3, 0.26), 0.014), board = abs(fract(p.x.div(0.24)).sub(0.5)), seam = smoothstep(0.44, 0.49, board).mul(near), bid = hash(floor(p.x.div(0.24)).add(500)), stones = nz(p, 1.6), pebble = smoothstep(0.1, 0.8, stones.b);
  const line = is(1).mul(brick.line).add(is(2).mul(seam)).add(is(3).mul(slate.line)).add(is(4).mul(slab.line)).add(is(7).mul(pebble)), vary = is(1).mul(brick.id).add(is(2).mul(bid)).add(is(3).mul(slate.id)).add(is(4).mul(slab.id)).add(is(7).mul(stones.r)).add(is(8).mul(n2.g)), any = min(kind, 1).mul(is(5).add(is(6)).oneMinus());
  let col = c.mul(mix(float(1), vary.mul(0.55).add(0.68), any)).mul(n1.r.mul(0.24).add(0.88)); col = mix(col, mix(col.mul(0.34), color(0x9aa3b8), is(1).mul(0.45)), line);
  // windows: uv counts the panes; warm rooms behind, no two alike, a figure or a curtain here and there
  const f = fract(p), bar = max(smoothstep(0.42, 0.45, abs(f.x.sub(0.5))), smoothstep(0.43, 0.46, abs(f.y.sub(0.5)))), room = hash(floor(w.x.mul(0.31)).add(floor(w.z.mul(0.29)).mul(71)).add(floor(w.y.mul(0.3)).mul(131)).add(6000)), lit = nz(p.mul(0.21).add(room)).r.mul(0.7).add(0.45).mul(room.mul(0.5).add(0.65)), frost = smoothstep(0.25, 0.75, max(abs(f.x.sub(0.5)), abs(f.y.sub(0.5))).add(n2.r.sub(0.5).mul(0.5))), pane = mix(mix(c, vec3(1, 0.5, 0.16), room.mul(0.7)).mul(lit), vec3(0.75, 0.62, 0.6).mul(lit), frost.mul(0.3));
  const twinkle = sin(U.time.mul(1.7).add(w.x.mul(3.1)).add(w.z.mul(1.7))).mul(0.18).add(0.92), glow = l.w.mul(mix(float(1), bar.oneMinus(), is(5))).mul(mix(float(1), twinkle, is(6))).mul(S.lamps);
  col = mix(col, color(0x231a18), is(5).mul(bar)); const light = mix(c, pane.mul(1.9), is(5)).mul(glow);
  const up = moving ? N.y : N.y, fall = nz(w.xz, 0.31).r.sub(0.5).mul(moving ? 0 : 0.5).add(n1.a.sub(0.5).mul(moving ? 0.5 : 0.2)), white = smoothstep(1.12, 1.24, up.add(cover.mul(0.72)).add(fall.mul(0.5))), thin = smoothstep(0.86, 1.3, up.add(cover.mul(0.5)).add(n2.r.sub(0.5).mul(0.6))).mul(0.35), sn = max(white, thin.mul(step(0.01, cover))).mul(step(0.05, cover)), pure = step(0.93, cover);
  const snowy = mix(color(0xc6d7f8), color(0xf2f7ff), n1.r), all = max(sn, pure), shine = l.w.lessThan(0.01).select(float(1), float(0.3)), spark = moving ? float(0) : glitter(w, normalize(cameraPosition.sub(w))).mul(white.max(pure)).mul(2.2);
  const bent = line.mul(-0.03).add(vary.mul(any).mul(0.012)).add(n2.g.mul(0.006).mul(any)).add(white.mul(0.05)).add(all.mul(n1.a).mul(0.05)), m = kit.mat({ color: mix(col.mul(shine), snowy, all), metal: l.x.mul(all.oneMinus()), rough: mix(clamp(l.y.add(line.mul(0.2)).add(n1.a.sub(0.5).mul(0.12)), 0.05, 1), float(0.68), all), emissive: light.mul(all.oneMinus()).add(color(0x2b56b8).mul(all).mul(0.07)).add(vec3(0.85, 0.93, 1).mul(spark)), bumpHeight: bent, bumpStrength: 1, xray: !solid });
  return (kit[key] = m);
}

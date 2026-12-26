// Starglass: shared uniforms, noise and small geometry tools.
import { THREE, U } from '../../view/kit.mjs';
import { Fn, Loop, uniform, uniformArray, float, vec2, vec3, vec4, color, fract, floor, dot, sin, cos, exp, abs, mix, smoothstep, step, length, max, min, int, clamp } from 'three/tsl';

export const PAL = { ice: 0xa8ecff, violet: 0x8f6cff, rose: 0xff74c4, gold: 0xffc45e, mint: 0x86ffd2 };
// ---------- living state, written by scenery.update, read by the glass ----------
export const TRAIL = 14;
export const S = {
  trail: uniformArray(Array.from({ length: TRAIL }, () => new THREE.Vector4(0, 0, -999, -99))), // x, z, y, birth time of the last tiles touched
  hole: uniform(new THREE.Vector3(0, -999, 0)), // the big black hole
  star: uniform(0), // 0 asleep .. 1 marble is near .. 2+ ignited
  haze: uniform(0), // how much the deep below sinks into darkness
  depthTop: uniform(0),
};
export const objectValue = (key, start = 1) => uniform(start).onObjectUpdate(({ object }) => object.userData[key] ?? start);

// ---------- hashes and star fields ----------
export const hash22 = Fn(([p]) => { const q = fract(vec3(p.x, p.y, p.x).mul(vec3(0.1031, 0.103, 0.0973))).toVar(); q.addAssign(dot(q, q.yzx.add(33.33))); return fract(q.xx.add(q.yz).mul(q.zy)); });
export const hash33 = Fn(([p]) => { const q = fract(p.mul(vec3(0.1031, 0.103, 0.0973))).toVar(); q.addAssign(dot(q, q.yxz.add(33.33))); return fract(q.xxy.add(q.yxx).mul(q.zyx)); });
/** One layer of 2D stars; p in units, one candidate star per cell. */
export const stars2 = Fn(([p, amount, size]) => { const c = floor(p), h = hash22(c), g = hash22(c.add(71.7)), d = length(fract(p).sub(0.5).sub(h.sub(0.5).mul(0.76))); return step(g.x, amount).mul(exp(d.mul(d).negate().div(size.mul(size).mul(g.y.mul(1.2).add(0.4))))).mul(g.y.mul(0.8).add(0.3)); });
/** Cosine spectrum of a soap film. */
export const film = (t) => cos(vec3(0, 0.33, 0.67).add(t).mul(6.2832)).mul(0.5).add(0.5);
/** The colour a tile plays when the marble rolls over it. */
export const note = (h) => mix(mix(mix(color(PAL.ice), color(PAL.violet), smoothstep(0.2, 0.3, h)), mix(color(PAL.rose), color(PAL.gold), smoothstep(0.62, 0.72, h)), smoothstep(0.4, 0.5, h)), color(PAL.mint), smoothstep(0.84, 0.9, h));
/** Light left behind by the marble: x = glow of this tile, y = ripple running outward. p = xz of the tile centre, w = xz here, y = height. */
export const trailGlow = Fn(([p, w, y]) => {
  const sum = vec2(0).toVar();
  Loop({ start: int(0), end: int(TRAIL), type: 'int' }, ({ i }) => { const t = S.trail.element(i), age = U.time.sub(t.w).max(0), lvl = smoothstep(1.6, 0.8, abs(t.z.sub(y))), d = length(p.sub(t.xy)), r = length(w.sub(t.xy)).sub(age.mul(5)); sum.x.assign(max(sum.x, smoothstep(1.05, 0.35, d).mul(exp(age.mul(-1.7))).mul(lvl))); sum.y.addAssign(exp(r.mul(r).mul(-7)).mul(exp(age.mul(-2.2))).mul(lvl).mul(smoothstep(4.5, 1.5, abs(r.add(age.mul(5)))))); });
  return sum;
});

// ---------- geometry ----------
/** Solid of revolution with crisp edges from a profile [[r,y],...] (each segment keeps its own normal). uv = (angle 0..1, distance along profile). */
export function turned(profile, seg = 64, a0 = 0, a1 = Math.PI * 2) {
  const P = [], N = [], T = [], I = []; let run = 0;
  for (let k = 0; k < profile.length - 1; k++) {
    const [r0, y0] = profile[k], [r1, y1] = profile[k + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y1 - y0) / l, ny = -(r1 - r0) / l, b = P.length / 3;
    for (let s = 0; s <= seg; s++) { const a = a0 + (a1 - a0) * (s / seg), c = Math.cos(a), q = Math.sin(a); P.push(c * r0, y0, q * r0, c * r1, y1, q * r1); N.push(c * nr, ny, q * nr, c * nr, ny, q * nr); T.push(s / seg, run, s / seg, run + l); }
    for (let s = 0; s < seg; s++) { const i = b + s * 2; I.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); } run += l;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); g.setIndex(I); return g;
}
/** Profile listed bottom to top, outside: flat band ring with chamfers. */
export const band = (r, w, h, seg = 96, c = Math.min(w, h) * 0.18) => { const i = r - w / 2, o = r + w / 2, y = h / 2; return turned([[i + c, -y], [o - c, -y], [o, -y + c], [o, y - c], [o - c, y], [i + c, y], [i, y - c], [i, -y + c], [i + c, -y]], seg); };
/** Rounded turned profile helper: samples a list of [r,y] with a smooth curve between. */
export const curveProfile = (pts, n = 40) => { const c = new THREE.SplineCurve(pts.map((p) => new THREE.Vector2(...p))); return c.getPoints(n).map((p) => [Math.max(0, p.x), p.y]); };
export const tube = (pts, r, seg = 60, rs = 10) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rs);
export { THREE, U };

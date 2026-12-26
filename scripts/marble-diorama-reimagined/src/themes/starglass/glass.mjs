// Obsidian, faceted crystal, gold wire, wormhole glass and comet light.
import { THREE, U, S, PAL, hash22, stars2, film, note, trailGlow, objectValue } from './shared.mjs';
import { A, gridMask, checker, edgeDistance, fresnel, bump, noise, cells } from '../../view/kit.mjs';
import { Fn, If, float, vec2, vec3, vec4, color, uv, positionWorld, positionView, cameraPosition, normalize, refract, normalWorld, normalView, normalWorldGeometry, cross, transformNormalToView, mix, smoothstep, step, abs, fract, floor, length, max, min, sin, cos, atan, exp, clamp, select, mx_fractal_noise_float, mx_noise_float, mx_worley_noise_vec2, fwidth, sign, cameraViewMatrix, normalLocal, dot, varying } from 'three/tsl';

/** Everything that floats inside the glass: three layers of stars and a breath of nebula, seen through the polished top. */
const inside = Fn(([p, tint]) => {
  const v = normalize(positionWorld.sub(cameraPosition)), r = refract(v, normalWorldGeometry, float(0.64)), o = r.xz.div(r.y.negate().max(0.35)).toVar();
  const a = p.add(o.mul(0.5)), b = p.add(o.mul(1.3)), c = p.add(o.mul(2.6)), d = p.add(o.mul(4)).toVar();
  const st = stars2(a.mul(1.15), float(0.3), float(0.036)).mul(vec3(1.1, 1.25, 1.5)).add(stars2(b.mul(1.9).add(13.7), float(0.36), float(0.05)).mul(vec3(0.75, 0.6, 1.1)).mul(0.6)).add(stars2(c.mul(3).add(41.3), float(0.42), float(0.07)).mul(vec3(0.3, 0.5, 0.8)).mul(0.45));
  const n = mx_fractal_noise_float(vec3(d.mul(0.16), 3.3), 3).mul(0.5).add(0.5).toVar(), n2 = mx_noise_float(vec3(d.mul(0.09), 9.1)).mul(0.5).add(0.5);
  return st.mul(0.85).add(mix(vec3(0.008, 0.05, 0.085), vec3(0.075, 0.02, 0.1), smoothstep(0.3, 0.7, n2)).mul(smoothstep(0.35, 0.85, n)).mul(1.2).mul(tint));
});

/** The bevelled rim of every tile: polished, thin-film coloured. Returns vec4(colour, mask). */
const gem = Fn(([e, seed]) => { const w = 0.13, m = smoothstep(w, w - 0.03, e), t = fresnel(1.2).mul(1.1).add(seed.mul(0.13)).add(U.time.mul(0.02)); return vec4(mix(film(t), vec3(0.75, 0.93, 1), 0.42), m); });

/** kind: 'grid' | 'dial' | 'slope' | 'orbit' */
export function obsidian(kit, { kind = 'grid', course = true, offset = 0, solid = null, crack = null, tint = 1, line = PAL.ice } = {}) {
  const p = uv().add(offset), W = positionWorld, e = edgeDistance(), pol = kind === 'dial';
  const flow = kind === 'slope' ? smoothstep(0.62, 1, fract(W.y.mul(0.42).add(U.time.mul(0.55)))).mul(1.4) : float(0);
  const parts = Fn(() => { // emissive light of the top
    const out = inside(W.xz, float(tint)).toVar(), g = float(0).toVar(), cell = vec2(0).toVar(), centre = vec2(0).toVar();
    const grid = Fn(() => gridMask(p, float(0.05)));
    if (pol) { // concentric astrolabe engraving when the piece is round, plain grid otherwise
      const q = p.sub(A.build.xz), r = length(q), R = A.local.z.mul(0.5), a = atan(q.y, q.x).div(6.28318), round = step(abs(A.local.z.sub(A.local.w)), 0.01), n = select(r.lessThan(1), float(6), select(r.lessThan(3), float(12), float(24)));
      const ln = (v, w) => { const f = fwidth(v).mul(0.9).add(0.0005); return smoothstep(f.add(w), f.mul(-1).add(w).max(0), abs(fract(v.sub(0.5)).sub(0.5)).mul(1)); };
      const af = length(vec2(fwidth(q.x), fwidth(q.y))).div(r.max(0.2)).div(6.28318), s = (k, w) => { const v = fract(a.mul(k)).sub(0.5).abs().sub(0.5).abs().div(k).mul(r).mul(6.28318), f = af.mul(r).mul(6.28318).mul(0.7); return smoothstep(f.add(w), float(w).sub(f).max(0), v); };
      const rings = ln(r, 0.022).mul(step(0.5, r)), tick = s(float(120), 0.018).mul(smoothstep(0, 0.01, r.sub(R.sub(0.72)))).mul(smoothstep(0, 0.01, R.sub(0.42).sub(r))), band = smoothstep(0.03, 0.0, abs(r.sub(R.sub(0.4)))).add(smoothstep(0.03, 0.0, abs(r.sub(R.sub(0.74))))), spokes = s(n, 0.022).mul(step(1, r)).mul(step(r, R.sub(0.74)));
      const fold = (k, off) => { const v = abs(fract(a.mul(k).add(off)).sub(0.5)).div(k).mul(6.28318); return vec2(cos(v), sin(v)).mul(r); }, point = (off, tip, waist) => { const f = fold(4, off), A2 = vec2(tip, 0), wa = 0.7854, B = vec2(Math.cos(wa), Math.sin(wa)).mul(waist), t = B.sub(A2); return t.x.mul(f.y).sub(t.y.mul(f.x.sub(tip))).div(length(t)); };
      const s1 = point(0.5, R.mul(0.66), R.mul(0.13)), s2 = point(0, R.mul(0.46), R.mul(0.17)), sd = max(s1, s2).toVar(), shade = step(0.5, fract(a.mul(8))).mul(0.5).add(0.25), fw = fwidth(r).add(0.004), rose = smoothstep(fw.negate(), fw, sd), roseEdge = smoothstep(fw.add(0.022), 0.012, abs(sd));
      const dialMask = max(max(rings.mul(0.8), spokes.mul(0.7)), max(tick, band)); g.assign(mix(grid(), dialMask, round)); out.addAssign(color(PAL.gold).mul(max(roseEdge.mul(0.8), rose.mul(shade).mul(0.6)).add(max(tick, band).mul(0.55))).mul(round).mul(0.75));
      const ringC = floor(r).add(0.5), aC = floor(a.mul(n)).add(0.5).div(n).mul(6.28318); centre.assign(mix(W.xz, A.build.xz.add(vec2(cos(aC), sin(aC)).mul(ringC)), round)); cell.assign(mix(floor(p), vec2(ringC, floor(a.mul(n))), round));
    } else { g.assign(grid()); cell.assign(floor(p)); centre.assign(kind === 'orbit' ? W.xz : W.xz.add(cell.add(0.5).sub(p))); }
    if (kind === 'grid') { // constellation inlay: every few tiles, a handful of gold stars joined by hairlines
      const q = p.div(5), c = floor(q), f = p.sub(c.mul(5)).toVar(), w = fwidth(p.x).add(0.004).toVar(), h0 = hash22(c.add(3.7)), at = (k) => vec2(0.7 + (k % 3) * 1.5, 0).add(hash22(c.add(9.1 + k * 23.3)).mul(vec2(1.1, 3.6))).add(vec2(0, 0.7)), N = [0, 1, 2, 3, 4].map((k) => at(k).toVar()), ln = float(9).toVar(), dots = float(0).toVar();
      const seg = (u, v) => { const g1 = f.sub(u), g2 = v.sub(u), t = clamp(dot(g1, g2).div(dot(g2, g2)), 0.08, 0.92); return length(g1.sub(g2.mul(t))); }; for (const [i, j] of [[0, 1], [1, 2], [2, 4], [3, 4]]) ln.assign(min(ln, seg(N[i], N[j])));
      N.forEach((v, k) => { const d = length(f.sub(v)), s = 0.045 + (k % 2) * 0.03; dots.addAssign(exp(d.mul(d).div(-s * s)).mul(1.6).add(smoothstep(w.add(0.008), 0, abs(d.sub(s * 2.6))).mul(0.45))); }); out.addAssign(color(PAL.gold).mul(smoothstep(w.add(0.01), 0.003, ln).mul(0.4).add(dots.mul(0.75))).mul(step(h0.x, 0.62)));
    }
    const lit = trailGlow(centre, W.xz, W.y.add(0.5)).toVar(), nc = note(hash22(cell.add(17.3)).x), near = smoothstep(2.4, 0, length(W.sub(U.marble).sub(vec3(0, -0.5, 0)))), pulse = U.beat.x.mul(0.25);
    out.addAssign(color(line).mul(g).mul(float(0.36).add(flow).add(pulse).add(near.mul(0.9)).add(lit.y.mul(1.3)))); out.addAssign(nc.mul(lit.x).mul(g.mul(1.2).add(smoothstep(0.5, 0.05, length(fract(p).sub(0.5)).sub(0.05)).mul(0.55)).add(0.34)).mul(1.35));
    if (kind === 'orbit') { const v = W.sub(S.hole), r = length(v.xz), a = atan(v.z, v.x), str = mx_fractal_noise_float(vec3(r.mul(2.1), a.mul(2).sub(U.time.mul(1.1)).add(r.mul(0.35)).sin().mul(2), a.mul(2).sub(U.time.mul(1.1)).add(r.mul(0.35)).cos().mul(2)), 3).mul(0.5).add(0.5); out.addAssign(mix(vec3(1, 0.36, 0.12), vec3(0.55, 0.18, 0.85), smoothstep(4.5, 12, r)).mul(smoothstep(0.5, 0.95, str)).mul(smoothstep(13, 5, r)).mul(0.55)); out.addAssign(vec3(1, 0.42, 0.14).mul(smoothstep(0.5, 0, A.local.x)).mul(0.35)); }
    return out;
  })();
  const G = gem(e, W.x.add(W.z).add(W.y)), dark = checker(p).mul(0.5), top = mix(parts, G.rgb.mul(fresnel(1).mul(0.5).add(0.3)), G.a).toVar();
  let glow = top, base = mix(mix(color(0x04060c), color(0x0a0f1e), dark), color(0x9fb8d8), G.a.mul(0.5)), rough = mix(float(0.07).add(dark.mul(0.06)).add(noise(vec3(p.mul(2.3), 1)).mul(0.02)), float(0.1), G.a);
  const face = A.face.greaterThan(0.5);
  if (solid) { // tiles made of light: they crackle and dim before they go
    const warn = clamp(float(1).sub(solid).mul(2), 0, 1), k = mx_worley_noise_vec2(vec3(p.mul(1.25), 4)), c = smoothstep(warn.mul(0.1).add(0.004), 0, k.y.sub(k.x)).mul(warn), fl = sin(U.time.mul(38)).mul(0.5).add(0.5).mul(warn);
    glow = glow.mul(float(1).sub(warn.mul(0.6))).add(vec3(0.25, 0.85, 1.4).mul(c.mul(fl.mul(1.6).add(0.9)))).add(color(PAL.ice).mul(smoothstep(0.42, 0.0, e)).mul(mix(0.32, 0.1, warn)));
  }
  if (crack) { const k = mx_worley_noise_vec2(vec3(W.xz.mul(0.95), 7)), k2 = mx_worley_noise_vec2(vec3(W.xz.mul(2.3), 3)), c = smoothstep(crack.mul(0.13).add(0.035), 0.0, min(k.y.sub(k.x), k2.y.sub(k2.x).add(float(0.05).sub(crack.mul(0.05))))); glow = glow.add(mix(vec3(0.35, 0.5, 0.7).mul(0.6), vec3(1.9, 0.62, 0.2), crack).mul(c).mul(crack.mul(1.8).add(1.05))); }
  const sideG = facets(); // movers carry their own sides on the same mesh
  if (!course) { glow = select(face, sideG.glow, glow); base = select(face, sideG.base, base); rough = select(face, float(0.12), rough); }
  const m = kit.mat({ course, color: base, rough, metal: 0.25, emissive: glow, normal: course ? bump(min(e, 0.13), float(0.55)) : select(face, sideG.normal, bump(min(e, 0.13), float(0.55))) }); return m;
}

/** Brilliant-cut facets for vertical faces. Works from aLocal: x along, y down from the edge, zw size. */
export const facets = () => {
  const l = A.local, u = uv().x, w = float(0.92), k = u.div(w), t = abs(fract(k).sub(0.5)).mul(2), d = l.y.div(l.w.max(0.05)), up = step(d, t.mul(0.62).add(0.19)), half = sign(fract(k).sub(0.5)), id = hash22(vec2(floor(k.add(up.mul(0.5))), up.add(7)));
  const N = normalWorldGeometry, T = normalize(cross(vec3(0, 1, 0.0001), N)), under = A.face.greaterThan(1.5), uw = positionWorld.xz.mul(0.7), ui = hash22(floor(vec2(uw.x.add(uw.y), uw.x.sub(uw.y))));
  const n = normalize(N.add(T.mul(half.mul(0.42).add(id.x.sub(0.5).mul(0.3)))).add(vec3(0, 1, 0).mul(mix(-0.55, 0.5, up).add(id.y.sub(0.5).mul(0.25))))), nu = normalize(vec3(ui.x.sub(0.5), -1.2, ui.y.sub(0.5)));
  const nw = select(under, nu, n), ridge = smoothstep(0.045, 0.0, abs(d.sub(t.mul(0.62).add(0.19))).mul(l.w)).add(smoothstep(0.03, 0, abs(fract(k).sub(0.5)).mul(w)).mul(up)).add(smoothstep(0.03, 0, float(0.5).sub(abs(fract(k).sub(0.5))).mul(w)).mul(up.oneMinus())).clamp(0, 1);
  const V = normalize(cameraPosition.sub(positionWorld)), f = float(1).sub(clamp(dot(nw, V), 0, 1)), body = mix(vec3(0.015, 0.16, 0.32), vec3(0.15, 0.035, 0.36), smoothstep(0.1, 0.95, d.add(id.x.sub(0.5).mul(0.35))));
  const gl = body.mul(float(1).sub(d).mul(0.75).add(0.3)).mul(id.y.mul(0.7).add(0.55)).add(film(f.mul(1.4).add(id.x.mul(0.5))).mul(vec3(0.6, 0.85, 1.1)).mul(pow3(f)).mul(0.3)).add(vec3(0.55, 0.85, 1).mul(ridge).mul(0.3)).add(vec3(0.6, 0.92, 1.1).mul(smoothstep(0.09, 0.02, l.y)).mul(0.75));
  return { normal: cameraViewMatrix.mul(vec4(nw, 0)).xyz.normalize(), glow: select(under, body.mul(ui.x.mul(0.35).add(0.12)), gl), base: select(under, vec3(0.03, 0.04, 0.09), mix(vec3(0.05, 0.12, 0.2), vec3(0.12, 0.07, 0.24), d)) };
};
const pow3 = (x) => x.mul(x).mul(x);

export const brass = (kit, o = {}) => { const w = positionWorld, n = noise(w.mul(vec3(0.9, 2.1, 0.9))).mul(0.5).add(0.5), fine = noise(w.mul(vec3(14, 40, 14))).mul(0.5).add(0.5); return kit.mat({ color: mix(color(0x8a5522), color(0xf0bb62), smoothstep(0.1, 0.75, n.mul(0.35).add(fine.mul(0.35)).add(0.2))), metal: 1, rough: fine.mul(0.16).add(0.2), ...o }); };

export function makeMaterials(kit) {
  const side = facets(), gold = kit.mat({ course: true, color: mix(color(0xffc86a), color(0xfff0c8), fresnel(2)), metal: 1, rough: 0.16, emissive: color(0xffb347).mul(0.22) });
  const tube = Fn(() => { // wormhole: rings of light falling through curved glass
    const q = uv(), f = fresnel(1.6), t = U.time, v = q.y, a = q.x.div(1.5), ring = smoothstep(0.9, 1, sin(v.mul(1.9).sub(t.mul(5))).mul(0.5).add(0.5)), swirl = smoothstep(0.55, 1, sin(a.mul(3).add(v.mul(0.9)).sub(t.mul(2.4))).mul(0.5).add(0.5)), n = mx_fractal_noise_float(vec3(cos(a).mul(1.2), sin(a).mul(1.2), v.mul(0.5).sub(t.mul(1.3))), 3).mul(0.5).add(0.5);
    const near = smoothstep(3.2, 0.4, length(positionWorld.sub(U.marble))), c = mix(vec3(0.05, 0.42, 0.62), vec3(0.5, 0.16, 0.85), smoothstep(0, 26, v)).mul(f.mul(1.1).add(0.06)).add(film(v.mul(0.07).add(f)).mul(f).mul(0.4)).add(vec3(0.5, 0.95, 1.2).mul(ring).mul(0.35)).add(vec3(0.75, 0.4, 1.2).mul(swirl).mul(n).mul(0.42)).add(vec3(0.7, 0.95, 1.2).mul(near).mul(0.35));
    return vec4(c, clamp(f.mul(0.5).add(ring.mul(0.22)).add(swirl.mul(n).mul(0.22)).add(near.mul(0.08)).add(0.07), 0, 0.85));
  })();
  const comet = Fn(() => { // ice and light streaming away from the star
    const q = uv(), W = positionWorld, l = A.local, sx = l.x.div(l.z), v = l.y, streak = mx_fractal_noise_float(vec3(sx.mul(15), v.mul(0.12).add(U.time.mul(1.4)), 2), 4).mul(0.5).add(0.5), fine = mx_noise_float(vec3(sx.mul(46), v.mul(0.22).add(U.time.mul(2.4)), 5)).mul(0.5).add(0.5), edge = abs(sx.sub(0.5)).mul(2), g = gridMask(q, float(0.045)), lit = trailGlow(W.xz.add(floor(q).add(0.5).sub(q)), W.xz, W.y.add(0.5)), head = smoothstep(0, 38, v);
    const deep = mix(vec3(0.006, 0.018, 0.05), vec3(0.012, 0.09, 0.15), head), rib = smoothstep(0.5, 0.92, streak), c = deep.add(mix(vec3(0.10, 0.26, 0.75), vec3(0.45, 0.95, 1.15), head).mul(rib.mul(rib)).mul(1.15)).add(vec3(0.7, 0.95, 1.15).mul(smoothstep(0.76, 1, fine)).mul(0.5)).add(vec3(0.35, 0.85, 1.25).mul(smoothstep(0.88, 1, edge)).mul(1.5)).add(color(PAL.ice).mul(g).mul(0.26).mul(lit.y.add(1))).add(note(hash22(floor(q)).x).mul(lit.x).mul(0.8));
    return c.add(inside(W.xz, float(0.4)).mul(0.5));
  })();
  return {
    floor: obsidian(kit, {}), floor2: obsidian(kit, { kind: 'dial' }), ramp: obsidian(kit, { kind: 'slope', line: 0xb9b4ff, tint: 1.5 }), accent: obsidian(kit, { kind: 'orbit', line: 0xffb27a, tint: 0.6 }),
    side: kit.mat({ course: true, color: side.base, rough: 0.14, metal: 0.1, env: 0.75, emissive: side.glow, normal: side.normal }), channel: kit.mat({ course: true, color: 0x04090f, rough: 0.22, metal: 0, env: 0.35, emissive: comet, side: THREE.DoubleSide }),
    glass: kit.mat({ course: true, color: 0x05070c, rough: 0.05, emissive: tube.rgb, opacity: tube.a, side: THREE.DoubleSide }), rail: gold, wall: gold, metal: gold, ice: obsidian(kit, { line: 0xd8f6ff }), sticky: obsidian(kit, { line: 0x86ffd2 }), bouncy: obsidian(kit, { line: 0xff74c4 }),
  };
}

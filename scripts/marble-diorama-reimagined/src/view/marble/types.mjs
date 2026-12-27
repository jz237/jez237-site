// The six player marbles and the black rival. Every one is a solid object: patterns live in the ball's own space, so
// they roll with it. Coordinates inside `interior` are in ball radii; the ball's poles are on +-y.
import { THREE, U, bump } from '../kit.mjs';
import {
  uniform, float, vec2, vec3, vec4, color, positionLocal, mix, smoothstep, step, clamp, max, min, abs, dot, length, normalize, fract, floor, exp, cos, sin, atan, sign, luminance, If, Loop, int, fwidth, cross, mx_noise_float, mx_fractal_noise_float, transformNormalToView,
} from 'three/tsl';
import { BallMaterial, byLevel, hash3, facets, spectrum, dither, R } from './optics.mjs'; import { snow, gilt } from './keepsakes.mjs';

const C = (hex, dh = 0, s = 1, l = 1) => { const c = new THREE.Color(hex), q = {}; c.getHSL(q); return color(new THREE.Color().setHSL((q.h + dh + 1) % 1, Math.min(1, q.s * s), Math.min(0.97, q.l * l))); };
const isBlue = (hex) => { const q = {}; new THREE.Color(hex).getHSL(q); return q.h > 0.42 && q.h < 0.75; };
const noise = mx_noise_float, turnY = (p, a) => { const c = cos(a), s = sin(a); return vec3(p.x.mul(c).sub(p.z.mul(s)), p.y, p.x.mul(s).add(p.z.mul(c))); };
const pow24 = (x) => { const a = x.mul(x).mul(x), b = a.mul(a); return b.mul(b).mul(b).mul(b); };

// ---------- 1. cat's-eye: twisted ribbons of coloured glass in a clear ball ----------
function glass(tint, blue, { look } = {}) {
  const main = C(tint, 0, 1.2, 0.86), deep = C(tint, blue ? 0.02 : -0.02, 1.25, 0.34), second = !blue && look?.second ? look.second : color(blue ? 0x10b8c4 : 0xff9d12), stain = look?.stain || float(0.16), pale = color(0xfff0d6), body = color(blue ? 0xdcefff : 0xfff0e6);
  const bubbles = [[0.42, 0.5, 0.18, 0.045], [-0.3, -0.52, 0.4, 0.035], [0.12, -0.38, -0.62, 0.05], [-0.6, 0.28, -0.12, 0.03], [0.25, 0.1, 0.66, 0.026], [0.55, -0.3, -0.2, 0.02], [-0.15, 0.7, 0.3, 0.03], [-0.42, -0.1, -0.6, 0.022], [0.66, 0.12, 0.3, 0.018], [-0.2, -0.75, -0.1, 0.024]];
  return { rough: 0.02, caustic: 1, glow: 0.35, interior(s) {
    const N = byLevel(16, 24, 36, 48), T = vec3(1).toVar(), L = vec3(0).toVar(), dt = s.chord.div(N), TW = 1.75, twist = (p) => turnY(p, p.y.mul(TW).add(0.4));
    const sheets = [[0, 0.7, main, deep, 0.5], [Math.PI / 2, 0.62, second, pale, -0.55]]; // two crossing S-curved ribbons = four vanes
    const f = (p) => { const q = twist(p); return vec3(...sheets.map(([a, , , , k]) => { const w = q.z.mul(Math.cos(a)).sub(q.x.mul(Math.sin(a))); return q.x.mul(Math.cos(a)).add(q.z.mul(Math.sin(a))).sub(w.mul(abs(w)).mul(k)); }), 1); };
    const pp = s.p0.toVar(), fp = f(pp).toVar();
    Loop({ start: int(1), end: int(N), condition: '<=' }, ({ i }) => {
      const p = s.p0.add(s.d.mul(dt).mul(float(i))).toVar(), fc = f(p).toVar();
      const cx = fp.x.div(fp.x.sub(fc.x)).toVar(), cy = fp.y.div(fp.y.sub(fc.y)).toVar(), hx = fp.x.mul(fc.x).lessThan(0), hy = fp.y.mul(fc.y).lessThan(0), early = hx.and(hy).and(cy.lessThan(cx)).toVar();
      const pass = (j, when) => { const [a, wide, c0, c1, k] = sheets[j]; If(when, () => {
        const q = mix(pp, p, j ? cy : cx).toVar(), t = twist(q).toVar(), w = t.z.mul(Math.cos(a)).sub(t.x.mul(Math.sin(a))), W = float(1).sub(q.y.div(0.86).pow2()).max(0).pow(0.7).mul(wide), inside = W.sub(abs(w)), aw = abs(w).div(W.max(0.05));
        const wav = noise(vec3(q.y.mul(3), a, w.mul(2))).mul(0.12), cut = smoothstep(0, 0.018, inside), n0 = turnY(vec3(float(Math.cos(a)).add(w.mul(Math.sin(a) * k * 2)), 0.25, float(Math.sin(a)).sub(w.mul(Math.cos(a) * k * 2))).normalize(), q.y.mul(TW).add(0.4).negate());
        const nl = dot(n0, s.key), lam = abs(nl).pow(1.4).mul(0.95).add(0.12), grain = noise(vec3(w.mul(34), q.y.mul(1.3), a * 7)).mul(0.5).add(0.5), fine = noise(vec3(w.mul(90), q.y.mul(2), a * 3)).mul(0.5).add(0.5);
        const core = smoothstep(0.34, 0.22, aw.add(wav)), hem = smoothstep(0.8, 0.86, aw.add(wav)).mul(smoothstep(1.0, 0.95, aw)), focus = exp(length(cross(q, s.key)).pow2().mul(-8)).mul(smoothstep(0.15, -0.7, dot(q, s.key))), shade = smoothstep(0, 0.4, abs(w)).mul(0.55).add(0.45);
        const alb = mix(mix(c0, c1, core), pale, hem.mul(0.92)).mul(grain.mul(0.45).add(0.62)).mul(fine.mul(0.2).add(0.9)), gloss = pow24(abs(dot(n0, normalize(s.key.add(s.view)))));
        const lit = alb.mul(s.sun.mul(lam).mul(focus.mul(3.4).add(0.95)).add(s.amb.mul(1.05))).mul(shade).add(s.sun.mul(gloss).mul(0.28));
        L.addAssign(lit.mul(T).mul(cut)); T.mulAssign(mix(vec3(1), alb.mul(0.1), cut)); }); };
      pass(1, early); pass(0, hx); pass(1, hy.and(early.not()));
      pp.assign(p); fp.assign(fc);
    });
    // air bubbles: bright rim, clear middle
    for (const [x, y, z, r] of bubbles) { const c = vec3(x, y, z).sub(s.p0), along = dot(c, s.d), d = length(c.sub(s.d.mul(along))).div(r), hit = s.p0.add(s.d.mul(along)).sub(vec3(x, y, z)).div(r), side = dot(hit, s.key).mul(0.5).add(0.5), rim = smoothstep(0.2, 0.95, d).pow(3).mul(smoothstep(1.02, 0.93, d)); L.addAssign(s.amb.add(s.sun.mul(0.8)).mul(rim.mul(side.mul(side).mul(0.75).add(0.08)).add(smoothstep(0.35, 0.1, length(hit.sub(s.key.mul(0.55)))).mul(smoothstep(1, 0.9, d)))).mul(T.g.mul(0.85).add(0.15))); T.mulAssign(smoothstep(0.75, 0.95, d).mul(smoothstep(1.02, 0.95, d)).mul(-0.35).add(1)); }
    const exit = s.p0.add(s.d.mul(s.chord)), toSun = dot(exit, s.key.negate()), spot = smoothstep(0.9, 0.998, toSun), arc = smoothstep(0.62, 0.9, toSun); // sunlight gathered on the far wall
    const clear = mix(vec3(1), body, s.chord.mul(0.5)).mul(exp(vec3(1).sub(main).mul(s.chord).mul(stain).negate())); return L.add(T.mul(clear).mul(s.back())).add(mix(main, vec3(1), 0.6).mul(s.sun).mul(spot.mul(2.4).add(arc.mul(0.18))).mul(T));
  } };
}

// ---------- 2. ball bearing with an enamelled groove so the roll can be read ----------
function steel(tint, blue, o, at = positionLocal) {
  const p = at.div(R), n = normalize(p), enamel = C(tint, 0, 1.2, 0.85), aa = (d, w) => { const e = fwidth(d).add(0.004); return smoothstep(w.add(e), w.sub(e), d); };
  const a = abs(n.y), b = abs(n.x.mul(0.94).add(n.y.mul(0.34))), lane = aa(a, float(0.15)), groove = aa(abs(a.sub(0.19)), float(0.022)).max(aa(abs(b.sub(0.062)), float(0.012)).mul(a.greaterThan(0.21))), dots = aa(length(vec2(fract(atan(n.z, n.x).div(Math.PI * 2).mul(12)).sub(0.5).mul(0.52), n.y)), float(0.055));
  const cap = aa(length(n.xz), float(0.2)).mul(aa(length(n.xz), float(0.115)).oneMinus()), line = aa(abs(b), float(0.05)).mul(a.greaterThan(0.21)), paint = max(max(lane.mul(dots.oneMinus()), cap), line), cut = max(groove, 0);
  const brushed = noise(vec3(n.y.mul(120), atan(n.z, n.x).mul(1.5), 3)).mul(0.5).add(noise(vec3(n.y.mul(230), atan(n.z, n.x).mul(3), 8)).mul(0.5));
  const e = vec3(n.x.mul(n.y).negate(), float(1).sub(n.y.mul(n.y)), n.z.mul(n.y).negate()), bevel = clamp(a.sub(0.19).div(0.03), -1, 1).mul(smoothstep(0.03, 0.02, abs(a.sub(0.19)))).mul(sign(n.y)), tilt = transformNormalToView(normalize(n.add(e.mul(brushed.mul(0.011).sub(bevel.mul(0.5))))));
  return { color: mix(mix(color(0xdde3ea), enamel, paint), color(0x14161a), cut.mul(0.85)), metal: mix(float(1), 0.35, max(paint, cut)), rough: mix(float(0.1).add(brushed.mul(0.09)), 0.14, paint).add(cut.mul(0.4)), coat: 0.5, coatRough: 0.03, normal: tilt, caustic: 0, glow: 0.12 };
}

// ---------- 3. turned beech, waxed, with croquet-ball stripes ----------
function wood(tint, blue, o, at = positionLocal) {
  const p = at.div(R), n = normalize(p), paint = C(tint, 0, 1.05, 0.85), q = p.mul(0.5).add(vec3(0.13, 0.62, 0.21)), bent = noise(q.mul(vec3(1.4, 1.4, 0.7))).mul(0.12);
  const r = length(q.xy).add(bent), ring = fract(r.mul(13)), late = smoothstep(0.35, 0.95, ring).mul(smoothstep(1, 0.96, ring)), fibre = noise(vec3(p.x.mul(34), p.y.mul(34), p.z.mul(1.6))).mul(0.5).add(0.5);
  const fleckAt = vec3(p.x.mul(20), p.y.mul(20), p.z.mul(4.2)), id = hash3(floor(fleckAt)), fl = fract(fleckAt).sub(0.5), fleck = smoothstep(0.17, 0.08, length(fl.mul(vec3(1.6, 1.6, 0.62)))).mul(step(0.62, id.x)), pore = smoothstep(0.5, 0.8, noise(p.mul(vec3(46, 46, 6)))).mul(0.35);
  const base = mix(color(0xe6ab6a), color(0x9a5524), late.mul(0.8)).mul(fibre.mul(0.26).add(0.8)).mul(fleck.mul(-0.42).add(1)).mul(pore.mul(-0.6).add(1));
  const e = fwidth(n.x).add(0.004), stripe = smoothstep(float(0.25).add(e), float(0.25).sub(e), abs(n.x)), thin = smoothstep(float(0.065).add(e), float(0.065).sub(e), abs(abs(n.x).sub(0.47))), lac = max(stripe, thin), groove = smoothstep(0.02, 0.0, abs(abs(n.x).sub(0.264)));
  const endCap = smoothstep(float(0.47).add(e), float(0.47).sub(e), length(n.yz)).mul(smoothstep(float(0.16).sub(e), float(0.16).add(e), length(n.yz)));
  return { color: mix(mix(base, paint.mul(fibre.mul(0.16).add(0.88)), max(lac, endCap).mul(0.96)), base.mul(0.25), groove.mul(0.8)), rough: mix(float(0.46).add(fibre.mul(0.12)), 0.24, lac), metal: 0, coat: mix(float(0.55), 1, lac), coatRough: mix(float(0.26), 0.08, lac), normal: bump(fibre.mul(0.0022).add(late.mul(0.0025)).sub(fleck.mul(0.004)).sub(groove.mul(0.012)).add(lac.mul(0.004)), float(1)), caustic: 0, glow: 0.1, mirror: false };
}

// ---------- 4. super ball: marbled translucent rubber full of glitter ----------
function rubber(tint, blue) {
  const A = C(tint, 0, 1.25, 0.95), B = blue ? color(0x7be0ff) : color(0xffd23c), D = blue ? color(0x7a35e0) : color(0xff3d8b), W = color(0xfff4e2);
  const swirl = (p) => { const w = vec3(noise(p.mul(1.5).add(3)), noise(p.mul(1.5).add(17)), noise(p.mul(1.5).add(31))), q = p.add(w.mul(0.85)), v = sin(q.y.mul(5.2).add(q.x.mul(2.4)).add(w.z.mul(2.5))), u = sin(q.z.mul(4.4).sub(q.y.mul(2)).add(1.3)); return mix(mix(mix(A, B, smoothstep(0.52, 0.66, v)), D, smoothstep(0.72, 0.82, u).mul(0.95)), W, smoothstep(-0.86, -0.92, v).mul(0.95)); };
  return { rough: 0.17, caustic: 0.18, glow: 0.4, takes: 0.4, interior(s) {
    const L = vec3(0).toVar(), T = float(1).toVar(), N = byLevel(3, 4, 5, 7), dl = 0.3 / N, wrap = dot(s.p0, s.key).mul(0.62).add(0.38).max(0), through = smoothstep(0.2, 1, dot(s.rd, s.key)).mul(0.5);
    Loop(N, ({ i }) => { const z = float(i).add(byLevel(0, 0, 1, 1) ? dither() : 0.35).mul(dl), p = s.p0.add(s.d.mul(z)), a = float(1).sub(exp(-dl * 9)), c = swirl(p); L.addAssign(c.mul(s.sun.mul(wrap.mul(exp(z.mul(-2.2))).mul(1.15).add(through)).add(s.amb.mul(1.15))).mul(T).mul(a)); T.mulAssign(1 - (1 - Math.exp(-dl * 9))); });
    L.addAssign(A.mul(0.55).mul(s.amb.add(s.sun.mul(0.25))).mul(T));
    // glitter: tiny mirrors at two depths, each flashing at its own angle
    for (const [z, k, r] of [[0.03, 15, 0.2], [0.12, 11, 0.17]]) { const p = s.p0.add(s.d.mul(z)).mul(k), id = hash3(floor(p)), f = fract(p).sub(0.5).sub(id.sub(0.5).mul(0.5)), n = normalize(hash3(floor(p).add(9)).sub(0.5)), g = smoothstep(r, r * 0.55, length(f)).mul(step(0.45, id.y)), flash = abs(dot(n, normalize(s.key.add(s.view)))).pow(14); L.addAssign(mix(W, B, id.z).mul(g).mul(s.sun.mul(flash.mul(9)).add(s.amb.mul(0.7)))); }
    return L;
  } };
}

// ---------- 5. pocket galaxy ----------
function galaxy(tint, blue) {
  const arms = C(tint, blue ? 0 : -0.03, 1.3, 1.05), rim = blue ? color(0x9a5cff) : color(0xff3f9e), core = blue ? color(0xdff2ff) : color(0xffe7b8), dust = blue ? color(0x0a1a52) : color(0x4a0d22), axis = new THREE.Vector3(0.28, 1, 0.16).normalize(), ex = new THREE.Vector3(1, 0, 0).cross(axis).normalize(), ez = axis.clone().cross(ex), a = vec3(...axis), x = vec3(...ex), z = vec3(...ez);
  const stars = (p, k, big, seed) => { const q = p.mul(k), c = floor(q), h = hash3(c.add(seed)), l = length(fract(q).sub(h.mul(0.6).add(0.2))), w = max(fwidth(q.x).add(fwidth(q.y)).add(fwidth(q.z)).mul(0.35), float(big).mul(h.x.mul(0.8).add(0.35))), size = float(big).div(w).min(1).pow(1.4); return mix(vec3(0.65, 0.8, 1), vec3(1, 0.82, 0.6), h.z).mul(smoothstep(w, w.mul(0.15), l)).mul(step(0.35, h.y)).mul(h.z.mul(h.y).add(0.15)).mul(size).mul(sin(U.time.mul(h.x.mul(3).add(1)).add(h.z.mul(40))).mul(0.25).add(0.85)); };
  return { rough: 0.02, caustic: 0.35, glow: 1.1, specular: 0.6, interior(s) {
    const N = byLevel(10, 14, 22, 32), T = float(1).toVar(), L = vec3(0).toVar(), dt = s.chord.div(N), j = dither();
    Loop(N, ({ i }) => {
      const p = s.p0.add(s.d.mul(dt).mul(float(i).add(j))), h = dot(p, a), q = vec2(dot(p, x), dot(p, z)), r = length(q), th = atan(q.y, q.x), clump = noise(p.mul(7)).mul(0.6).add(noise(p.mul(17)).mul(0.4)).mul(0.62).add(0.5).clamp(0, 1.2), arm = cos(th.add(r.add(0.08).log().mul(3.6)).add(clump.mul(0.5)).sub(U.time.mul(0.18)).mul(2)).mul(0.5).add(0.5);
      const disc = exp(abs(h).mul(mix(float(13), 42, smoothstep(0, 0.45, r))).negate()).mul(smoothstep(0.98, 0.45, r)), body = disc.mul(arm.pow(4).mul(2.6).add(smoothstep(0.78, 1.05, clump).mul(arm).mul(5)).add(exp(r.mul(-7)).mul(1.5)).add(0.03)).mul(clump.mul(1.1).add(0.35)), heart = exp(dot(p, p).mul(-85));
      const lane = disc.mul(smoothstep(0.35, 0.05, arm)).mul(smoothstep(0.12, 0.3, r)).mul(clump);
      L.addAssign(mix(arms, rim, smoothstep(0.25, 0.8, r.add(clump.sub(0.5).mul(0.4)))).mul(body).mul(7).add(core.mul(heart).mul(15)).mul(T).mul(dt)); T.mulAssign(exp(lane.mul(4).add(body.mul(1.6)).mul(dt).negate()));
    });
    const exit = s.p0.add(s.d.mul(s.chord)), mid = s.p0.add(s.d.mul(s.chord.mul(0.5))), neb = mx_fractal_noise_float(exit.mul(1.7).add(noise(exit.mul(2.6)).mul(0.6)).add(5), byLevel(2, 2, 3, 4)).mul(0.9).add(0.42).clamp(0, 1);
    const sky = mix(vec3(0.003, 0.004, 0.014), dust, neb.pow(2.2).mul(1.2)).add(rim.mul(neb.pow(6)).mul(0.5)).add(arms.mul(neb.pow(9)).mul(0.6)).add(stars(exit, 6, 0.05, 1).mul(9)).add(stars(exit.mul(0.97), 11, 0.07, 7).mul(4)).add(stars(exit.mul(0.94), 19, 0.1, 23).mul(1.6)).add(stars(mid.mul(1.02).add(s.p0.mul(0.12)), 5, 0.04, 13).mul(8));
    const clear = smoothstep(0.75, 0.2, s.chord), spot = smoothstep(0.88, 1, dot(exit, s.key.negate())); return L.add(sky.mul(T)).add(s.back().mul(clear).mul(0.75)).add(arms.mul(s.sun).mul(spot).mul(0.35));
  } };
}

// ---------- 6. fire opal ----------
function opal(tint, blue) {
  const body = blue ? color(0x0a2a7a) : color(0xb81e06), milk = blue ? color(0x9fd0ff) : color(0xffb27a);
  return { rough: 0.05, caustic: 0.4, glow: 0.8, specular: 0.8, takes: 0.25, interior(s) {
    const wrap = dot(s.p0, s.key).mul(0.55).add(0.45).max(0), H = normalize(s.key.add(s.view.mul(1.4))), cloud = noise(s.p0.mul(2.2)).mul(0.5).add(0.5), edge = float(1).sub(s.face);
    const L = mix(body, milk, cloud.mul(0.12).add(edge.mul(0.3))).mul(s.sun.mul(wrap.mul(0.4)).add(s.amb.mul(0.5))).toVar(), exit = s.p0.add(s.d.mul(s.chord)), lens = smoothstep(0.55, 1, dot(exit, s.key.negate())); L.addAssign(milk.mul(body.add(0.1)).mul(s.sun).mul(lens).mul(1.4));
    for (const [z, k, gain, seed] of [[0.05, 3.9, 0.85, 0], [0.2, 3.1, 0.95, 19], [0.45, 2.4, 0.8, 43]].slice(0, byLevel(1, 2, 3, 3))) {
      const p = s.p0.add(s.d.mul(z)), warp = vec3(noise(p.mul(3)), noise(p.mul(3).add(9)), noise(p.mul(3).add(21))).mul(0.16), v = facets(p.add(warp).mul(k).add(seed)), ax = normalize(v.xyz.sub(0.5)), facing = dot(ax, H), on = smoothstep(0.34, 0.85, abs(facing)).mul(step(0.3, v.y)), hue = blue ? facing.mul(0.24).add(v.x.mul(0.2)).add(0.5) : facing.mul(0.17).add(v.x.mul(0.16)).add(v.z.greaterThan(0.86).select(float(0.24), 0)).sub(0.05);
      const streak = noise(vec3(dot(p, ax.yzx).mul(26), dot(p, ax).mul(3), seed)).mul(0.55).add(0.8), c = spectrum(hue).mul(1.7).sub(0.5).max(0).mul(mix(vec3(1), blue ? vec3(0.3, 0.95, 1.3) : vec3(1.35, 0.8, 0.3), 0.85));
      L.addAssign(c.mul(on).mul(smoothstep(-0.02, 0.22, v.w)).mul(streak).mul(gain).mul(s.sun.mul(wrap.mul(0.8).add(0.16)).add(s.amb.mul(0.95))).mul(smoothstep(0.0, 0.35, s.face)));
    }
    return L;
  } };
}

// ---------- the rival: black glass with an ember burning in it ----------
export const rage = () => uniform(0);
function rival(tint, blue, { anger = float(0) } = {}) {
  return { rough: 0.05, caustic: 0, glow: 0, specular: 0.6, interior(s) {
    const q = s.p0.add(s.d.mul(0.08)), n = normalize(q), crack = abs(noise(n.mul(1.7)).add(noise(n.mul(5)).mul(0.3)).add(noise(n.mul(13)).mul(0.1))), vein = smoothstep(0.06, 0.0, crack).mul(smoothstep(-0.25, 0.25, noise(n.mul(2.3).add(9)))).add(smoothstep(0.3, 0, crack).mul(0.07)), hot = mix(float(0.35), 1, anger), pulse = sin(U.time.mul(mix(float(2), 9, anger)).add(n.y.mul(4))).mul(0.25).add(0.8);
    const iris = length(n.xz), eye = smoothstep(0.42, 0.36, iris).mul(smoothstep(0.2, 0.27, iris)).mul(step(0, n.y)), slit = smoothstep(0.07, 0.02, abs(n.x)).mul(smoothstep(0.24, 0.2, iris)).mul(step(0, n.y));
    return color(0x07080b).mul(s.amb.add(s.sun.mul(0.3))).add(mix(color(0xff1804), color(0xff7a1c), vein.mul(vein).mul(0.8)).mul(vein.mul(0.8).add(eye.mul(1.9)).add(slit.mul(2.4))).mul(hot).mul(pulse).mul(2.2));
  } };
}
/** Plain look of the material of a ball for its broken pieces: p = position in the whole ball, cut = 1 on fracture faces. */
export function solidLook(type, tint, p, cut) {
  const blue = isBlue(tint), main = C(tint, 0, 1.15, 0.95), v = noise(p.mul(9)), band = smoothstep(-0.05, 0.05, v);
  if (type === 'steel') { const s = steel(tint, blue, {}, p); return { color: mix(s.color, color(0x8d949c), cut), rough: mix(float(0.16), 0.55, cut), metal: 0.9, coat: 0 }; }
  if (type === 'wood') { const s = wood(tint, blue, {}, p); return { color: mix(s.color, color(0xf0c892).mul(noise(vec3(p.x.mul(90), p.y.mul(90), p.z.mul(6))).mul(0.3).add(0.9)), cut), rough: 0.6, coat: cut.oneMinus().mul(0.5) }; }
  if (type === 'snow') return { color: mix(color(0xbfd6ea), color(0xf6f9ff), band), rough: mix(float(0.03), 0.7, band), coat: band.oneMinus(), clear: band.oneMinus().mul(0.85), stain: vec3(0.86, 0.94, 1) };
  if (type === 'gilt') { const s = gilt(tint, blue, {}, p); return { color: mix(s.color, color(0x1b2a5e), cut), rough: 0.25, metal: cut.oneMinus().mul(0.4), coat: 0.6 }; }
  if (type === 'rubber') return { color: mix(main, blue ? color(0x7be0ff) : color(0xffd23c), band), rough: 0.3, coat: 0.3 };
  const q = turnY(p.div(R), p.y.div(R).mul(1.75).add(0.4)), near = (x, w) => smoothstep(w, w * 0.6, abs(x)), a = near(q.x.sub(q.z.mul(abs(q.z)).mul(0.5)), 0.13), b = near(q.z.add(q.x.mul(abs(q.x)).mul(0.55)), 0.11), inner = cut.mul(0.9).add(0.1);
  if (type === 'galaxy') return { color: mix(color(0x05040c), main, smoothstep(0.1, 0.5, v)), rough: 0.05, coat: 1, clear: smoothstep(0.0, 0.5, v).mul(0.25).add(0.2), stain: blue ? color(0x7a8cff) : color(0xff5fa8) };
  if (type === 'opal') return { color: mix(main, spectrum(v.mul(0.6).add(blue ? 0.58 : 0.04)), 0.6).mul(0.8), rough: 0.08, coat: 1, clear: float(0.35), stain: blue ? color(0x54c8ff) : color(0xff8a3c) };
  return { color: mix(main, blue ? color(0x10b8c4) : color(0xff9d12), b), rough: 0.03, coat: 1, clear: max(a, b).mul(inner).oneMinus(), stain: mix(C(tint, 0, 0.9, 1.5), vec3(1), 0.22) };
}
export const TYPES = { glass, steel, wood, rubber, galaxy, opal, snow, gilt, rival };

/** Build the material for a type. A theme may ask for a ball that stands out from its floor: ball: { rim (key light caught in the edge), lift (light
 *  inside the glass), floor (how strongly it colors the floor),
 *  stain (how deep the color of clear glass is), second (the other ribbon of the red cat's-eye) }.
 *  Without a theme (portraits, the black rival) the plain look. Returns {material, spec}; spec.caustic and spec.glow tell the floor light how to behave. */
export function ballMaterial(kit, type, tint = 0xd8432b, opt = {}) {
  const make = TYPES[type] || glass, want = opt.theme && { rim: 0, lift: 1, floor: 1, stain: 0.16, second: 0xff9d12, ...opt.theme.ball }, look = want && { rim: uniform(want.rim), lift: uniform(want.lift), stain: uniform(want.stain), second: uniform(new THREE.Color(want.second)) }, spec = make(tint, isBlue(tint), { ...opt, look }); if (want) { spec.ball = look; look.lift.value = 1 + (want.lift - 1) * (spec.takes ?? 1); /* full bodies are bright already and take less of it */ spec.caustic *= want.floor; spec.glow *= want.floor; } const m = new BallMaterial(spec), appear = uniform(1), n = (v) => (v?.isNode ? v : float(v)); m.name = 'marble-' + type;
  m.colorNode = spec.color || vec3(0); m.metalnessNode = n(spec.metal ?? 0); m.roughnessNode = n(spec.rough); if (spec.specular) m.specularIntensityNode = float(spec.specular); if (spec.coat !== undefined) { m.clearcoatNode = n(spec.coat); m.clearcoatRoughnessNode = n(spec.coatRough ?? 0.05); }
  if (spec.normal) m.normalNode = spec.normal;
  // Materialise: the ball knits itself together from its own pattern with a bright seam. appear 1 = whole.
  const seam = noise(positionLocal.mul(7)).mul(0.5).add(0.5).mul(0.7).add(positionLocal.y.div(R).mul(0.15).add(0.15)), gone = seam.sub(appear.mul(1.15)); m.maskNode = gone.lessThan(0); m.maskShadowNode = appear.greaterThan(0.5);
  m.emissiveNode = C(tint, 0, 1, 1.35).mul(smoothstep(-0.13, 0, gone)).mul(step(appear, 0.995)).mul(5);
  kit.disposables.push(m); return { material: m, spec, appear };
}

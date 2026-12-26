// Materials for the Clockwork Orchard: engine-turned brass, walnut parquet, blued steel, ruby and copper.
import { THREE, U, A, gridMask, checker, edgeDistance, wood, noise, fbm, cells, bump, fresnel } from '../../view/kit.mjs';
import { Fn, uv, vec2, vec3, float, color, mix, smoothstep, step, clamp, sin, cos, abs, fract, floor, length, atan, max, min, fwidth, positionLocal, positionWorld, positionGeometry, normalGeometry, normalLocal, normalWorld, hash, dot, select, attribute, texture, normalize, normalWorldGeometry, cameraPosition } from 'three/tsl';

export const PAL = { brass: 0xd9a955, pale: 0xf0d49a, gold: 0xe8b04e, rose: 0xd98d5f, copper: 0xc8683a, bronze: 0x5d3a1e, dark: 0x1d130c, blue: 0x1c3f9e, ruby: 0xb3092f, enamel: 0xf4ead2, moss: 0x5d7a2a, walnut: 0x4a2814 };
/** A fine engraved line pattern that melts into its average before it can shimmer. */
export const engrave = (x) => sin(x).mul(clamp(float(1.15).sub(fwidth(x).mul(0.55)), 0, 1));
const band = (d, a, b, w = 0.012) => smoothstep(a - w, a + w, d).mul(smoothstep(b + w, b - w, d));
const h2 = (c) => fract(sin(dot(c, vec2(12.9898, 78.233))).mul(43758.5453));

export const SUN = [-0.6, 0.6, 0.44];
/** The bow-tie sheen of turned and brushed metal: a highlight that lies across the tool marks. T = world direction of the marks. */
export const sheen = Fn(([T, power]) => { const N = normalWorldGeometry, t = normalize(T.sub(N.mul(dot(T, N)))), v = normalize(cameraPosition.sub(positionWorld)), one = (l) => { const q = dot(t, normalize(v.add(l))); return max(float(1).sub(q.mul(q)), 0).pow(power).mul(smoothstep(-0.05, 0.5, dot(N, l))); }; return one(vec3(...SUN).normalize()).add(one(vec3(0.5, 0.55, -0.67)).mul(0.6)); });
/** Shiny metal hides real shadows, so the marbles also darken what they stand on: a soft sun shadow plus a contact spot. */
const under = (m) => { const d = positionWorld.sub(m), L = vec3(...SUN).normalize(), t = dot(d, L), side = length(d.sub(L.mul(t))), long = smoothstep(0.6, 0.34, side).mul(smoothstep(0, -0.3, t)).mul(smoothstep(-9, -2, t)), spot = smoothstep(0.62, 0.05, length(d.xz)).mul(smoothstep(-1.1, -0.5, d.y)).mul(step(d.y, 0)); return max(long.mul(0.62), spot.mul(0.8)); };
export const contact = Fn(() => max(under(U.marble), under(U.marble2)).oneMinus());
/** Marks that run in circles round a centre: q = offset from it in the ground plane. */
export const turned = (q) => vec3(q.y.negate(), 0, q.x).add(vec3(1e-4, 0, 0));

export function materials(kit) {
  const C = color, gridP = () => uv();
  // ---------- engine-turned brass: snailed tiles and straight-grained tiles, like the bridges of a fine movement ----------
  const trim = (e) => ({ edge: smoothstep(0.17, 0.13, e), line: band(e, 0.17, 0.225), inlay: band(e, 0.3, 0.345) });
  const brassFloor = (light, deep, lineC, hi, gloss = 1) => {
    const p = gridP(), ck = checker(p), f = fract(p).sub(0.5), q = length(f), e = edgeDistance(), t = trim(e), grid = gridMask(p, float(0.06)), wear = fbm(positionWorld, 0.35, 3).mul(0.5).add(0.5), scratch = noise(vec3(p.x.mul(1.2), p.y.mul(38), 0)).mul(0.5).add(0.5);
    const snail = engrave(q.mul(96)), hair = engrave(p.y.mul(120)), fine = mix(hair, snail, ck), shine = mix(sheen(vec3(1, 0, 0), 26).mul(scratch.mul(0.5).add(0.75)), sheen(turned(f), 14), ck), rosette = smoothstep(0.47, 0.44, q);
    let c = mix(C(light), C(deep), ck); c = c.mul(fine.mul(0.06).add(0.97)).mul(wear.mul(0.3).add(0.82)).mul(mix(scratch.mul(0.3).add(0.86), float(1), ck)); c = mix(c, c.mul(0.72), ck.mul(rosette.oneMinus()));
    c = mix(c, C(lineC), max(grid.mul(0.88), t.line.mul(0.9))); c = mix(c, C(PAL.pale), max(t.edge.mul(0.9), t.inlay.mul(0.6)));
    const clean = max(grid, t.line).oneMinus().mul(contact()); return kit.mat({ course: true, color: c.mul(contact()), metal: mix(float(0.66), float(0.92), t.edge), rough: mix(float(0.42).add(wear.mul(0.12)), float(0.18), t.edge).add(grid.mul(0.2)), emissive: C(hi).mul(shine).mul(clean).mul(ck.mul(0.12).add(0.42).mul(gloss)), bumpHeight: fine.mul(0.002).sub(max(grid, t.line).mul(0.03)).add(t.edge.mul(0.01)).sub(ck.mul(rosette.oneMinus()).mul(0.012)), bumpStrength: 0.8 });
  };
  const floorM = brassFloor(0xe2a436, 0x9c641c, 0x211004, 0xffc252), ramp = brassFloor(0xc8703f, 0x8a3d1e, 0x240b04, 0xffa577, 0.6);
  // ---------- walnut basket parquet, brass strung ----------
  const parquet = (() => {
    const p = gridP(), ck = checker(p), f = fract(p), e = edgeDistance(), t = trim(e), along = mix(p, p.yx, ck), strip = floor(along.y.mul(4)), sd = h2(vec2(strip, floor(along.x).mul(7.3))), gr = wood(vec3(along.x.mul(1.4).add(sd.mul(40)), along.y.mul(1.1), sd.mul(9)), sd);
    const seam = smoothstep(0.035, 0.012, abs(fract(along.y.mul(4).add(0.5)).sub(0.5)).div(4)), d = abs(f.sub(0.5)), q = float(0.5).sub(max(d.x, d.y)), w = fwidth(p.x).add(fwidth(p.y)).mul(0.5), line = smoothstep(w.add(0.032), float(0.026).sub(w).max(0), q), dia = smoothstep(0.15, 0.13, float(1).sub(d.x).sub(d.y)), brass = max(max(line, dia), max(t.edge, t.inlay));
    let c = mix(C(0x2f160a), C(0x8a5128), gr.x.mul(0.5).add(gr.y.mul(0.4)).add(sd.mul(0.22)).sub(0.08)); c = mix(c, c.mul(0.62), ck.mul(0.55)); c = c.mul(seam.mul(0.55).oneMinus()); c = mix(c, C(0x120804), t.line); c = mix(c, C(0xe6b660), brass).mul(contact());
    return kit.mat({ course: true, color: c, metal: brass.mul(0.85), rough: mix(float(0.42).add(gr.x.mul(0.15)), float(0.25), brass), coat: brass.oneMinus().mul(0.55), coatRough: 0.16, bumpHeight: gr.x.mul(0.004).sub(seam.mul(0.012)).add(brass.mul(0.006)) });
  })();
  // ---------- stacked clock plates ----------
  const side = (() => {
    const l = A.local, x = uv().x, y = uv().y, under = step(1.5, A.face), d = l.y, H = 1.7, t = fract(y.div(H)), k = floor(y.div(H)), sd = h2(vec2(k, k.mul(0.37))), aa = fwidth(y).mul(0.8).add(0.004);
    const lip = smoothstep(aa.add(0.42), float(0.42).sub(aa), d), knurl = engrave(x.mul(52)), groove = smoothstep(float(0.42).sub(aa), float(0.42).add(aa), d).mul(smoothstep(aa.add(0.56), float(0.56).sub(aa), d));
    const gap = smoothstep(aa.div(H).add(0.13), float(0.13).sub(aa.div(H)), t), rim = band(t, 0.13, 0.17, 0.008).add(band(t, 0.95, 1.01, 0.008)), n = noise(vec3(x.mul(0.25), y.mul(7), 3)), stripe = engrave(x.mul(3.3).add(y.mul(3.3))).mul(0.5).add(0.5);
    const kind = fract(sd.mul(7.1)), bronze = C(0x7a4a26).mul(n.mul(0.13).add(0.95)), geneva = mix(C(0x5a3c22), C(0xa87a44), stripe), nickel = mix(C(0x1f4a4a), C(0x5c9490), n.mul(0.35).add(0.4).add(noise(vec3(x, y, 1), 1.1).mul(0.3))); let c = select(kind.lessThan(0.45), bronze, select(kind.lessThan(0.8), geneva, nickel));
    const s = vec2(fract(x.div(3.4)).sub(0.5).mul(3.4), t.sub(0.56).mul(H)), rd = length(s), screw = smoothstep(0.17, 0.155, rd), slot = screw.mul(smoothstep(0.03, 0.02, abs(s.x.mul(cos(k.add(floor(x.div(3.4)).mul(2.1)))).add(s.y.mul(sin(k.add(floor(x.div(3.4)).mul(2.1)))))))), cup = band(rd, 0.17, 0.22, 0.01);
    c = mix(c, C(0xd8a552), rim.mul(0.85)); c = mix(c, C(0x2a55c8), screw); c = mix(c, C(0x05070d), max(slot, cup.mul(0.8))); c = mix(c, C(0x0d0805), gap); c = mix(c, C(0xdfae5e).mul(knurl.mul(0.2).add(0.86)), lip); c = mix(c, C(0x0a0603), groove);
    const fall = smoothstep(26, 0, d).mul(0.35).add(0.65); c = c.mul(fall); // darker toward the foot, like a deep model
    const ring = length(fract(uv().mul(1.4)).sub(0.5)); c = mix(c, mix(C(0x3a2514), C(0x5a3c20), smoothstep(0.1, 0.5, ring)), under);
    return kit.mat({ course: true, color: c, metal: mix(float(0.72), float(0.1), max(gap, groove)), rough: mix(float(0.44).add(n.mul(0.06)), float(0.27), max(lip, screw)).add(gap.mul(0.4)), bumpHeight: gap.add(groove).mul(-0.07).add(lip.mul(knurl).mul(0.014)).add(rim.mul(0.03)).add(screw.mul(0.035)).sub(slot.mul(0.03)).add(stripe.mul(0.006)).mul(under.oneMinus()), bumpStrength: 0.8 });
  })();
  const copperPipe = kit.mat({ course: true, color: mix(C(0xf08a55), C(0xb8552c), smoothstep(-0.3, 0.6, noise(positionWorld, 1.3))).mul(smoothstep(0.03, 0.05, abs(fract(uv().x.div(2)).sub(0.5))).mul(0.55).add(0.45)), metal: 0.9, rough: 0.2, bumpHeight: smoothstep(0.03, 0.05, abs(fract(uv().x.div(2)).sub(0.5))).mul(-0.03) });
  const blued = blueSteel(kit, { course: true }), ruby = rubyMat(kit, { course: true });
  const chute = kit.mat({ course: true, side: THREE.DoubleSide, color: mix(mix(C(0xf0a271), C(0xc06a3c), step(0.5, fract(uv().y.mul(0.5)))), C(0x40190b), smoothstep(0.05, 0.02, abs(fract(uv().y).sub(0.5)).mul(-1).add(0.5)).mul(0.8)), metal: 0.72, rough: 0.3 });
  const M = { floor: floorM, floor2: parquet, ramp, channel: chute, wall: ruby, rail: copperPipe, side, accent: blued, metal: kit.mat({ course: true, color: PAL.brass, metal: 0.9, rough: 0.28 }), glass: kit.mat({ course: true, color: 0xffe2b8, opacity: fresnel(2).mul(0.5).add(0.14), rough: 0.05, side: THREE.DoubleSide }), ice: kit.mat({ course: true, color: 0xeaf2f5, rough: 0.06, coat: 1 }), sticky: kit.mat({ course: true, color: PAL.moss, rough: 1 }), bouncy: ruby };
  return M;
}

// ---------- shared materials for models (no assembly animation unless the geometry carries aBuild) ----------
export const blueSteel = (kit, o = {}) => { const v = fresnel(1.6), n = fbm(positionWorld, 0.8, 2); return kit.mat({ color: mix(mix(color(0x1d44b8), color(0x5b2a9c), v.mul(0.75).add(n.mul(0.12))), color(0xc07a3a), smoothstep(0.72, 1, v).mul(0.5)), metal: 0.85, rough: 0.2, coat: 0.7, coatRough: 0.08, ...o }); };
export const rubyMat = (kit, o = {}) => kit.mat({ color: mix(color(0xc4021f), color(0x4a000c), fresnel(1.4)), emissive: color(0xff0a26).mul(fresnel(0.8).oneMinus().mul(0.16)), rough: 0.14, coat: 0.55, coatRough: 0.04, ...o });
export function models(kit) {
  const C = color, brushed = engrave(positionGeometry.y.mul(90)).mul(0.03).add(1), G = (o) => kit.mat(o);
  const M = {
    brass: G({ color: C(0xdb982c).mul(noise(positionWorld, 0.7).mul(0.08).add(1)), metal: 0.88, rough: 0.27 }), pale: G({ color: 0xf2d393, metal: 0.85, rough: 0.24 }), dull: G({ color: C(0x8a5f30).mul(fbm(positionWorld, 0.5, 3).mul(0.25).add(0.95)), metal: 0.75, rough: 0.46 }),
    bronze: G({ color: C(0x5a3a20).mul(brushed), metal: 0.75, rough: 0.42 }), copper: G({ color: C(0xd8723f).mul(noise(positionWorld, 1.1).mul(0.12).add(1)), metal: 0.88, rough: 0.28 }), steel: G({ color: mix(C(0xb4b8c2), C(0xe6e8ee), engrave(positionGeometry.y.mul(24)).mul(0.5).add(0.5)), metal: 0.72, rough: 0.3 }), turned: G({ color: C(0xd8962a).mul(engrave(length(positionGeometry.xz).mul(30)).mul(0.05).add(0.97)), metal: 0.93, rough: 0.33, emissive: C(0xffb83e).mul(sheen(turned(positionGeometry.xz), 30)).mul(step(0.7, normalGeometry.y)).mul(1.1) }), rosy: G({ color: C(0xc26a3a).mul(engrave(length(positionGeometry.xz).mul(30)).mul(0.05).add(0.97)), metal: 0.93, rough: 0.33, emissive: C(0xff8246).mul(sheen(turned(positionGeometry.xz), 30)).mul(step(0.7, normalGeometry.y)).mul(0.9) }), black: G({ color: 0x0b0806, rough: 0.8 }),
    blue: blueSteel(kit), ruby: rubyMat(kit), enamel: G({ color: 0xf6ecd6, rough: 0.16, coat: 1, coatRough: 0.05 }), wood: (() => { const g = wood(positionGeometry.mul(1.7), float(2)); return G({ color: mix(C(0x35190b), C(0x8f5529), g.x.mul(0.5).add(g.y.mul(0.5))), rough: 0.45, coat: 0.4, coatRough: 0.2 }); })(),
  };
  // the same finishes for pieces that assemble together with the course (geometry needs an aBuild attribute)
  M.on = { brass: G({ course: true, color: 0xdb982c, metal: 0.88, rough: 0.28 }), pale: G({ course: true, color: 0xf2d393, metal: 0.85, rough: 0.24 }), bronze: G({ course: true, color: 0x6a4526, metal: 0.78, rough: 0.38 }), copper: G({ course: true, color: 0xd8723f, metal: 0.88, rough: 0.28 }), blue: blueSteel(kit, { course: true }), ruby: rubyMat(kit, { course: true }), black: G({ course: true, color: 0x0d0906, rough: 0.7, metal: 0.2 }), steel: G({ course: true, color: 0xb9bcc4, metal: 0.95, rough: 0.2 }), wood: G({ course: true, color: 0x5a3018, rough: 0.5, coat: 0.4 }), enamel: G({ course: true, color: 0xf6ecd6, rough: 0.16, coat: 1 }), moss: G({ course: true, color: mix(C(0x2f4a12), C(0x9ab33a), smoothstep(-0.3, 0.9, normalWorld.y).mul(noise(positionWorld, 2.2).mul(0.3).add(0.75))), rough: 1, sheen: 0.6, sheenColor: 0xd8f07a }) };
  return M;
}

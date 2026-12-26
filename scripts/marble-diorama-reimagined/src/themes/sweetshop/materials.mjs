// Course surfaces made of sugar.
import { THREE, U, A, gridMask, checker, edgeDistance, bump, cells, noise, fresnel } from '../../view/kit.mjs';
import { flavour, rand, rand2, pick, inner, drips, sugar } from './palette.mjs';
import { Fn, uv, float, vec2, vec3, vec4, color, mix, step, smoothstep, fract, sin, floor, min, max, clamp, abs, length, fwidth, positionWorld, cameraPosition, sqrt, select, atan } from 'three/tsl';

const bandHeight = (e) => sqrt(clamp(float(1).sub(e.sub(0.13).div(0.14).pow(2)), 0, 1)).mul(0.1); // piped icing along an edge
const pillow = (p, soft = 0.1) => { const d = abs(fract(p).sub(0.5)), m = float(0.5).sub(max(d.x, d.y)); return smoothstep(0, soft, m); };

// ---------- the walls: a cut through an impossibly tall layer cake ----------
// name, thickness, colours for even and odd pieces, kind: 0 sponge 1 cream 2 jam 3 wafer 4 nougat 5 chocolate
const LAYERS = [
  [1.75, 0x5b2a16, 0x6d3a1c, 0], [0.42, 0xfff4e2, 0xfff4e2, 1], [1.55, 0xff8fae, 0x9fdcae, 0], [0.3, 0xc4103c, 0x5a1f9c, 2], [1.6, 0xffd98a, 0xffe7a6, 0],
  [0.42, 0xfff4e2, 0xffe3ec, 1], [1.35, 0xe2a054, 0xd89148, 3], [0.3, 0xb35a12, 0x3a160a, 2], [1.45, 0xfff0dc, 0xffe2ea, 4], [0.46, 0x3a160a, 0x3a160a, 5],
];
const NOUGAT = LAYERS.slice(0, 8).reduce((s, l) => s + l[0], 0);
export function cakeSide(kit, { course = true } = {}) {
  const total = LAYERS.reduce((s, l) => s + l[0], 0);
  const run = uv().x, y = uv().y, depth = A.local.y, k = floor(A.build.w.mul(97).add(0.5)), alt = step(0.5, rand(k)), q = vec2(run, y);
  const wob = sin(run.mul(0.83).add(k)).mul(0.05).add(sin(run.mul(2.1).add(y)).mul(0.03)), t = fract(y.add(wob).div(total)).mul(total).toVar(), aa = fwidth(y).mul(0.7).add(0.012);
  const w = [0, 0, 0, 0, 0, 0].map(() => float(0)); let col = vec3(0), bulge = float(0), b0 = 0;
  for (const [h, c1, c2, kind] of LAYERS) { const m = smoothstep(float(b0).sub(aa), float(b0).add(aa), t).mul(smoothstep(float(b0 + h).add(aa), float(b0 + h).sub(aa), t)).toVar(); col = col.add(mix(color(c1), color(c2), alt).mul(m)); w[kind] = w[kind].add(m); const s = clamp(t.sub(b0).div(h), 0, 1); bulge = bulge.add(sqrt(max(s.mul(s.oneMinus()).mul(4), 0)).mul(m).mul([0.05, 0.13, 0.03, 0.04, 0.05, 0.1][kind])); b0 += h; }
  const near = clamp(float(1).sub(fwidth(run).mul(5)), 0, 1);
  const pores = smoothstep(0.02, 0.26, cells(q, 3.1)).mul(smoothstep(0.02, 0.2, cells(q.add(7.3), 7))), crumb = noise(q, 5).mul(0.5).add(0.5);
  const dg = vec2(q.x.add(q.y), q.x.sub(q.y)).mul(1.15), waf = gridMask(dg, float(0.16)), fy = clamp(t.sub(NOUGAT).div(1.45), 0, 1).sub(0.5).mul(1.45), fu = fract(run.div(1.42)).sub(0.5).mul(1.42), fj = rand(floor(run.div(1.42)).add(k)), // halved fruit pressed against the glass, as in a fraisier
    egg = length(vec2(fu.mul(fy.mul(0.42).add(1.12)), fy.add(0.02))).sub(fj.mul(0.07).add(0.52)), kiwi = length(vec2(fu, fy)).sub(0.56), fd = mix(egg, kiwi, alt).toVar(), fa = fwidth(run).mul(0.8).add(0.008), nutIn = smoothstep(fa, fa.negate(), fd).toVar(), heart = smoothstep(-0.2, -0.42, fd), spoke = sin(atan(fu, fy).mul(18)).mul(0.5).add(0.5),
    berry = mix(mix(color(0xd3112e), color(0xff6a5c), smoothstep(-0.05, -0.2, fd)), color(0xffe3d2), heart.mul(0.8)), kiwiC = mix(mix(color(0x5b8f1e), color(0x9ad62f), smoothstep(-0.04, -0.12, fd)), color(0xf3f7c4), smoothstep(-0.36, -0.44, fd)).mul(mix(float(1), float(0.25), smoothstep(0.75, 0.95, spoke).mul(smoothstep(0.12, 0.05, abs(fd.add(0.3)))))), nutCol = mix(berry, kiwiC, alt);
  let c = col.mul(mix(float(1), pores.mul(0.42).add(0.58).mul(crumb.mul(0.24).add(0.88)), w[0])).mul(mix(float(1), waf.mul(-0.45).add(1), w[3])); c = mix(c, nutCol, nutIn.mul(w[4]));
  const H = bulge.add(pores.mul(0.05).mul(w[0]).mul(near)).add(waf.mul(-0.05).mul(w[3])).add(nutIn.mul(0.06).mul(w[4]));
  const d = drips(run, depth, k, A.local.w).toVar(), da = fwidth(d).mul(0.8).add(0.004), ice = smoothstep(da, da.negate(), d).toVar(), side = step(0.5, A.face).mul(step(A.face, 1.5));
  const iceH = sqrt(clamp(d.negate().div(0.24), 0, 1)).mul(0.17), under = smoothstep(0.34, 0, d).mul(0.55);
  const foot = smoothstep(0, 2.6, y).mul(0.4).add(0.6), icing = flavour('icing');
  c = mix(c.mul(under.oneMinus()), icing, ice).mul(foot); c = mix(color(0x4a2010), c, side);
  const rough = mix(float(0.86).sub(w[1].mul(0.4)).sub(w[2].mul(0.66)).sub(w[5].mul(0.55)).sub(w[3].mul(0.2)).sub(w[4].mul(nutIn).mul(0.6)), float(0.16), ice);
  return kit.mat({ course, color: c, rough, coat: max(ice, w[2].mul(0.8)), coatRough: 0.06, bumpHeight: mix(H, iceH.add(0.12), ice), bumpStrength: 1, emissive: mix(col.mul(w[0].mul(0.02)).add(col.mul(w[2]).mul(0.12)), inner(icing, 0.8), ice).mul(side) });
}

export function materials(kit, course) {
  const e = edgeDistance(), band = smoothstep(0.285, 0.265, e), eye = cameraPosition, dust = noise(uv(), 0.55).mul(0.5).add(0.5), fine = noise(uv(), 13).mul(0.5).add(0.5);
  const icing = flavour('icing');
  // Anything walkable: a body, trimmed with a piped border in the colour of its storey.
  const trimmed = (o) => { const { color: c, rough = 0.5, height = float(0), glow = null, coat = 0, ...rest } = o; return kit.mat({ course: true, color: mix(c, icing, band), rough: mix(float(rough), float(0.17), band), coat: mix(float(coat), float(1), band), coatRough: 0.08, bumpHeight: mix(height, bandHeight(e).add(0.05), band), emissive: mix(glow || vec3(0), inner(icing, 0.7), band), ...rest }); };

  // Fondant tiles under a fall of icing sugar
  const p = uv(), ch = checker(p), groove = pillow(p, 0.09), tint = rand2(floor(p)).mul(0.08).add(0.95);
  const fond = mix(color(0xf7e6d8), flavour('tile'), ch).mul(tint), snow = smoothstep(0.52, 0.8, dust.mul(0.8).add(fine.mul(0.3)));
  const floorC = mix(mix(flavour('deep').mul(0.62), fond, groove.mul(0.75).add(0.25)), color(0xffffff), snow.mul(0.5).mul(groove));
  const floor1 = trimmed({ color: floorC, rough: 0.55, height: groove.mul(0.06).add(fine.mul(0.004)), glow: sugar(p, eye).mul(1.3).add(fond.mul(0.035)), coat: 0.25 });

  // Boiled sweets set edge to edge
  const id = floor(p), hue = pick(rand2(id.add(3.7)), [0xff5d7a, 0xffb327, 0x35c9b4, 0xff86b4, 0xffe15a, 0x7fd0ff]), sweet = pillow(p, 0.2), inset = max(abs(fract(p).sub(0.5)).x, abs(fract(p).sub(0.5)).y), core = smoothstep(0.5, 0.1, inset);
  const sweetC = mix(hue, mix(hue, color(0xffffff), 0.45), core.mul(0.6)), floor2 = trimmed({ color: mix(color(0xfff6ee), sweetC, smoothstep(0.02, 0.1, sweet)), rough: mix(float(0.6), float(0.12), sweet), height: sqrt(sweet).mul(0.09), coat: sweet.mul(0.9), glow: hue.mul(hue).mul(core.mul(0.1).add(0.07)).mul(sweet) });

  // Slopes: chevrons always point uphill, the way a marble falls here, and a gleam runs along them
  const s = uv(), arrow = (dir) => fract(s.y.mul(dir).sub(abs(s.x).mul(0.55)).div(2)), aw = fwidth(s.y).div(2).add(0.004), chev = (dir) => { const f = arrow(dir); return smoothstep(0, aw, f).mul(smoothstep(float(0.5).add(aw), 0.5, f)); };
  const gridL = gridMask(s, float(0.045)), gleam = (dir, sp) => smoothstep(0.86, 1, fract(s.y.mul(dir).sub(abs(s.x).mul(0.55)).div(8).sub(U.time.mul(sp))));
  const rampC = mix(mix(color(0xf9e9d8), flavour('icing'), chev(1).mul(0.9)), flavour('deep'), gridL.mul(0.35));
  // conveyors of liquorice wherever the course has a boost, racing uphill
  const belt = course.zones.filter((z) => z.kind === 'boost').reduce((m, { box: b }) => { const q = abs(positionWorld.xz.sub(vec2(b.x + b.w / 2, b.z + b.d / 2))).sub(vec2(b.w / 2 - 0.3, b.d / 2 + 0.15)), d = length(max(q, 0)).sub(0.3); return max(m, smoothstep(0.03, -0.03, d)); }, float(0)).toVar(), race = fract(s.y.sub(abs(s.x).mul(0.6)).div(1.15).sub(U.time.mul(2.2))), dart = smoothstep(0, 0.06, race).mul(smoothstep(0.42, 0.36, race)), tread = sin(s.y.mul(28)).mul(0.5).add(0.5);
  const ramp = trimmed({ color: mix(rampC, mix(color(0x150a10), color(0xffc02e), dart), belt), rough: mix(float(0.3), float(0.22), belt), coat: 0.7, height: mix(chev(1).mul(0.045).sub(gridL.mul(0.03)), tread.mul(0.03).add(dart.mul(0.05)).add(0.12), belt), glow: mix(rampC.mul(gleam(1, 0.35).mul(0.75).add(0.05)), color(0xff7a00).mul(dart).mul(1.1), belt) });
  // Common sense: cool mint glass, arrows pointing down
  const senseC = mix(mix(color(0x1f7fd8), color(0xd8f6ff), chev(-1).mul(0.92)), color(0x0c3f86), gridL.mul(0.45));
  const metal = trimmed({ color: senseC, rough: 0.12, coat: 1, height: chev(-1).mul(0.045), glow: senseC.mul(gleam(-1, 0.5).mul(0.9).add(0.12)) });

  // Swiss roll: browned sponge, jam showing at the shoulders, chocolate piped across every unit
  const across = abs(s.x).div(2.5), pore = smoothstep(0.02, 0.24, cells(s, 2.6)), brown = noise(s.mul(vec2(1, 0.5)), 0.9).mul(0.5).add(0.5), wave = s.y.add(sin(s.x.mul(2.6)).mul(0.22)), line = smoothstep(0.075, 0.045, abs(fract(wave).sub(0.5))), centre = smoothstep(0.16, 0.12, abs(s.x)), sugarTop = smoothstep(0.62, 0.05, across.add(brown.mul(0.25)));
  const rollC0 = mix(mix(color(0xe59a3c), color(0xb8621c), brown.mul(0.8)), color(0xc21840), smoothstep(0.86, 0.93, across)).mul(pore.mul(0.3).add(0.72)), rollC = mix(mix(rollC0, color(0xfff6ea), sugarTop.mul(0.55)), color(0x3b170b), max(line, centre));
  const channel = kit.mat({ course: true, side: THREE.DoubleSide, color: rollC, rough: mix(float(0.8), float(0.2), max(line, centre)), coat: max(line, centre), bumpHeight: pore.mul(0.03).add(max(line, centre).mul(0.09)), emissive: sugar(s, eye).mul(sugarTop) });

  // The helix: one long ribbon of rock candy that changes flavour as it climbs
  const hy = clamp(positionWorld.y.sub(17.2).div(12.8), 0, 1), rain = (t) => { const L = [0xffb01f, 0xff6a3a, 0xff3f7a, 0xd04dff, 0x5a7bff, 0x25c8e8, 0x46dc8c]; let c = color(L[0]); L.slice(1).forEach((x, i) => { c = mix(c, color(x), smoothstep(i / 6, (i + 1) / 6, t)); }); return c; };
  const top = step(A.face, 0.5), along = mix(A.local.x, s.y.add(s.x.mul(0.8)), top), twist = fract(along.div(3.2)), sw = fwidth(along).div(3.2).add(0.004), bar = smoothstep(0, sw, twist).mul(smoothstep(float(0.5).add(sw), 0.5, twist)), pin = smoothstep(0.035, 0.02, abs(twist.sub(0.75))), hue2 = rain(hy);
  const helixC = mix(color(0xfff5ee), hue2, max(bar, pin)), hgrid = gridMask(s, float(0.04)).mul(top), run2 = smoothstep(0.9, 1, fract(s.y.div(12).sub(U.time.mul(0.45)))).mul(top);
  const glass = kit.mat({ course: true, side: THREE.DoubleSide, color: mix(helixC, hue2.mul(0.45), hgrid.mul(0.55)), rough: 0.14, coat: 1, coatRough: 0.03, bumpHeight: max(bar, pin).mul(0.05).sub(hgrid.mul(0.025)), emissive: helixC.mul(helixC).mul(run2.mul(0.8).add(fresnel(2).mul(0.35)).add(0.09)) });

  // Biscuit and chocolate: the side routes
  const bx = s.x, dip = smoothstep(-0.02, 0.02, abs(s.y).sub(0.34).add(sin(bx.mul(3)).mul(0.05))), pip = cells(s, 1.7), dot1 = smoothstep(0.1, 0.07, length(fract(s.mul(vec2(1, 1)).add(vec2(0, 0.5))).sub(0.5))), bisc = mix(color(0xe7ad62), color(0xc67a30), noise(s, 2.2).mul(0.5).add(0.5)).mul(smoothstep(0, 0.2, pip).mul(0.2).add(0.8));
  const accent = kit.mat({ course: true, color: mix(mix(bisc, color(0x6b3412), dot1), color(0x34140a), dip.mul(step(A.face, 0.5))), rough: mix(float(0.75), float(0.2), dip), coat: dip, bumpHeight: dip.mul(0.06).sub(dot1.mul(0.05)) });

  // Rails: hand-pulled candy cane
  const cane = fract(uv().x.mul(0.62).add(uv().y.div(1.005))), cw = fwidth(uv().x).mul(0.62).add(0.01), cb = (a, b) => smoothstep(float(a).sub(cw), float(a).add(cw), cane).mul(smoothstep(float(b).add(cw), float(b).sub(cw), cane)), red = max(cb(0.06, 0.48), cb(0.62, 0.68)), caneC = mix(color(0xfff8f2), color(0xc80420), red);
  const rail = kit.mat({ course: true, color: caneC, rough: 0.12, coat: 1, coatRough: 0.03, bumpHeight: red.mul(-0.008), emissive: caneC.mul(caneC).mul(fresnel(2).mul(0.3).add(0.05)) });

  // Walls: pastilles dipped in sugar
  const g = uv().mul(vec2(0.8, 1)), wallHue = pick(rand(floor(g.x.add(0.5))), [0xff3d6e, 0xff9f1c, 0x3ec46d, 0x8a4dff, 0xffd43b]), frost = noise(positionWorld, 11).mul(0.5).add(0.5), wp = pillow(vec2(g.x.add(0.5), 0.5), 0.16);
  const wall = kit.mat({ course: true, color: mix(mix(wallHue.mul(0.55), wallHue, wp), color(0xffffff), smoothstep(0.55, 0.9, frost).mul(0.4)), rough: 0.5, bumpHeight: wp.mul(0.09).add(frost.mul(0.016)), emissive: wallHue.mul(wallHue).mul(fresnel(2).mul(0.4).add(0.1)).add(sugar(uv(), eye, 0.95, 11).mul(0.9)) });

  // Liquorice: ropes laid side by side, half melted
  const rope = fract(p.x.mul(2)), twistL = sin(p.y.mul(9).add(floor(p.x.mul(2)).mul(1.7)).add(rope.mul(3))), lh = sqrt(max(rope.mul(rope.oneMinus()).mul(4), 0)).mul(0.1).add(twistL.mul(0.012));
  const sticky = trimmed({ color: mix(color(0x140a10), color(0x3a1d2a), gridMask(p, float(0.06))), rough: 0.24, coat: 0.8, height: lh });
  // Jelly under the wobbling block that the scenery draws on top of it
  const bouncy = kit.mat({ course: true, color: mix(color(0xff2f62), color(0xffb3c6), gridMask(p, float(0.06)).mul(0.5)), rough: 0.1, coat: 1, emissive: color(0x6a0618) });
  const ice = trimmed({ color: mix(color(0xbfeaff), color(0xffffff), gridMask(p, float(0.05))), rough: 0.04, coat: 1, glow: color(0x123a4a) });
  return { floor: floor1, floor2, ramp, channel, wall, rail, side: cakeSide(kit), accent, metal, glass, ice, sticky, bouncy };
}

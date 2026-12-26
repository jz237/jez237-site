// Porcelain as a material: cobalt pigment under a thick, crackled, slightly uneven clear glaze; gold; biscuit clay.
import { THREE, U, A, gridMask, edgeDistance, bump } from '../../view/kit.mjs';
import { Fn, uv, vec2, vec3, vec4, float, int, color, mix, smoothstep, step, clamp, abs, fract, floor, sign, sin, cos, max, min, length, normalize, hash, texture, attribute, normalWorld, positionWorld, positionLocal, cameraViewMatrix, select, atan, mod } from 'three/tsl';
import { tileArray, tableau, plate, wrap, strips, glaze } from './paint.mjs';

let T = null; // painted once, shared by every load of this world
export const paints = () => (T ||= { tiles: tileArray(), tableaus: [0, 1, 2].map((k) => tableau(k)), plates: [0, 1, 2].map((k) => plate(k)), wraps: [0, 1, 2, 3].map((k) => wrap(k)), strips: strips(), glaze: glaze() });

/** Pigment density 0..1 to colour: bare glaze, pale wash, true cobalt, pooled near-black blue. */
export const cobalt = Fn(([d]) => mix(mix(mix(color(0xe9ecea), color(0x9fb9e0), smoothstep(0, 0.28, d)), color(0x2a54b4), smoothstep(0.2, 0.62, d)), color(0x0b1c5e), smoothstep(0.55, 0.98, d)));
const ink = (t, at) => float(1).sub(texture(t, at).r); // canvas darkness = pigment
export const pigment = ink;
const viewNormal = (n) => normalize(cameraViewMatrix.mul(vec4(n, 0)).xyz);

/** The shared glaze: d pigment, g surface coordinate in units, n optional world normal, gold/clay masks 0..1. */
export function glazed(kit, { d, g, n = null, gold = float(0), clay = float(0), grout = float(0), tone = float(1), tint = null, crackle = 0.5, ...o }) {
  const s = texture(paints().glaze, g.mul(0.31)), big = texture(paints().glaze, g.mul(0.045)), lines = s.r.mul(crackle).mul(smoothstep(0.35, 0.65, big.b)), soft = grout.max(clay);
  let c = cobalt(clamp(d.mul(big.b.mul(0.5).add(0.78)), 0, 1)); if (tint) c = c.mul(tint);
  c = c.mul(mix(vec3(0.985, 0.995, 1.01), vec3(1.0, 0.985, 0.95), big.g)).mul(tone); c = mix(c, c.mul(color(0xb59b7c)), lines); c = mix(c, color(0x8e9cab), grout); c = mix(c, color(0xc4a184), clay); c = mix(c, color(0xe0a63c), gold);
  const base = n || normalWorld, bent = normalize(base.add(vec3(s.g.sub(0.5), 0, s.b.sub(0.5)).mul(0.05)));
  return kit.mat({ color: c, rough: mix(mix(float(0.34), float(0.95), soft), float(0.24), gold), metal: gold, coat: float(1).sub(soft).mul(0.95), coatRough: s.g.mul(0.05).add(0.035), normal: viewNormal(bent), ...o });
}
// chipped edges: bare clay where the noise bites into a rim
const chips = (g, e, amount = 0.68) => { const s = texture(paints().glaze, g.mul(0.13)); return step(e, s.b.sub(amount).mul(1.1).add(texture(paints().glaze, g.mul(0.9)).g.sub(0.5).mul(0.12))); };

export function materials(kit) {
  const P = paints(), course = true, p = uv(), cell = floor(p), h = (k) => hash(cell.x.add(311).add(cell.y.add(173).mul(719)).add(k * 5309)), odd = fract(cell.x.add(cell.y).mul(0.5)).mul(2), e = edgeDistance(), top = step(A.face, 0.5);
  // every tile is set by hand: a slightly different tilt, tone and pillowed edge
  const q = fract(p).sub(0.5), pillow = sign(q).mul(smoothstep(0.4, 0.49, abs(q))).mul(0.3), tilt = vec2(h(1), h(2)).sub(0.5).mul(0.022), tileN = normalize(normalWorld.add(vec3(pillow.x.add(tilt.x), 0, pillow.y.add(tilt.y)).mul(top)));
  const grid = gridMask(p, float(0.055)), tone = h(3).mul(0.07).add(0.94), pic = (layer) => texture(P.tiles, p).depth(int(layer)).r;
  const band = smoothstep(0.07, 0.085, e).mul(smoothstep(0.17, 0.155, e)), rim = step(e, 0.05), chip = chips(p, e);
  const tiled = (d, o = {}) => { const edge = max(grid.mul(step(0.06, e)), 0); return glazed(kit, { d: max(d, band.mul(0.95)), g: p, n: tileN, grout: edge, gold: rim.mul(float(1).sub(chip)), clay: chip, tone, course, ...o }); };
  const picture = floor(h(4).mul(15.99)), quiet = floor(h(5).mul(3.99)).add(16);
  const floorM = tiled(pic(select(odd.greaterThan(0.5), picture, quiet)).mul(0.98)), floor2 = tiled(pic(select(odd.greaterThan(0.5), float(21), select(h(6).greaterThan(0.5), float(17), float(19)))));
  const ramp = tiled(pic(float(23)).mul(0.62)), local = A.local, pictureUv = vec2(local.x.div(local.z), float(1).sub(local.y.div(local.w)));
  const tab = (k) => glazed(kit, { d: ink(P.tableaus[k], pictureUv), g: p, n: tileN, grout: grid.mul(step(0.06, e)), gold: rim.mul(float(1).sub(chip)), clay: chip, tone, course });
  const groove = (x) => smoothstep(1.35, 0.5, abs(p.x.sub(x)).add(texture(P.glaze, p.mul(0.09)).b.sub(0.5).mul(1.6))).mul(smoothstep(38.7, 39.6, p.y)).mul(smoothstep(49.3, 48.4, p.y));
  const stain = max(groove(61.5), groove(57)), inkfloor = tiled(max(pic(select(odd.greaterThan(0.5), float(16), float(22))).mul(0.55), stain.mul(0.9)));
  // round pieces: the painted plate is laid out from polar coordinates of the disc
  const polar = (hole = 0) => { const r = local.x.div(local.z), a = local.y.div(local.w).mul(Math.PI * 2); return vec2(cos(a), sin(a)).mul(r).mul(0.5).add(0.5); }, rr = local.x.div(local.z);
  const round = (k, gridded) => glazed(kit, { d: max(ink(P.plates[k], polar()).mul(0.96), gridded ? gridMask(p, float(0.03)).mul(0.28) : 0), g: p, gold: smoothstep(0.975, 0.985, rr), course });
  const bowl = round(1, true), plateM = round(0, false);
  // slab edges: painted border strips with a gilt line, some of them chipped
  // a tall block is built up in tiers, one painted, one left almost white: a single strip pulled down over all of it looks like an office tower
  const tall = step(4.2, local.w), tier = floor(local.y.div(2.6)).mul(tall), quietly = mod(tier, 2), tf = fract(local.y.div(2.6)), depth = mix(local.y.div(max(local.w, 0.01)), tf, tall), row = floor(hash(A.build.w.mul(8191).add(tier.mul(31))).mul(3.99)), su = local.x.div(tall.mul(6.4).add(7.2)), joint = min(tf, tf.oneMinus()).mul(2.6), lines = max(smoothstep(0.05, 0.03, abs(joint.sub(0.3))), smoothstep(0.035, 0.02, abs(joint.sub(0.42))).mul(0.7)), sv = float(1).sub(row.add(clamp(depth, 0.02, 0.98)).div(4)), under = step(1.5, A.face), se = min(local.y, local.w.sub(local.y)), sg = vec2(p.x, p.y).add(row.mul(3.1)), sideChip = chips(sg, se, 0.66).mul(float(1).sub(under));
  const side = glazed(kit, { d: mix(mix(ink(P.strips, vec2(su, sv)), lines.mul(0.8), quietly), float(0.0), under), g: sg, gold: max(step(se, 0.045), step(joint, 0.05).mul(tall)).mul(float(1).sub(under)).mul(float(1).sub(sideChip)), clay: sideChip, course });
  // rope-twist rails: two strands, cobalt lying in the grooves
  const twist = sin(local.x.mul(9).add(p.y.div(0.16).mul(2))), rope = twist.mul(0.5).add(0.5), rail = kit.mat({ course, color: mix(color(0x2a54b4), color(0xeceeea), smoothstep(0.02, 0.3, rope)), rough: 0.3, coat: 1, coatRough: 0.05, bumpHeight: rope.mul(0.05), bumpStrength: 1 });
  const spoutUv = vec2(p.y.mul(0.5), p.x.mul(0.5).add(0.37)), channel = glazed(kit, { d: max(texture(P.tiles, spoutUv).depth(int(23)).r.mul(0.42), max(gridMask(vec2(0.5, p.y), float(0.09)), 0).mul(0.8)), g: p, course, side: THREE.DoubleSide });
  const wall = glazed(kit, { d: ink(P.strips, vec2(p.x.div(8), fract(p.y).mul(0.24))), g: p, course }), plain = (c, o = {}) => kit.mat({ course, color: c, rough: 0.3, coat: 1, ...o });
  const seabed = kit.mat({ color: 0x0b3f66, rough: 1, xray: false });
  return { floor: floorM, floor2, ramp, scales: ramp, channel, wall, rail, side, tableau: tab(0), tableau2: tab(1), tableau3: tab(2), inkfloor, bowl, plate: plateM, seabed, accent: plain(0x2a54b4), metal: plain(0xe0a63c, { metal: 1, coat: 0, rough: 0.25 }), glass: plain(0xcfe6f5, { opacity: 0.35, side: THREE.DoubleSide }), ice: plain(0xe4f2fa, { rough: 0.05 }), sticky: plain(0x3c6d8a), bouncy: plain(0xd9583b) };
}

/** Vase material for merged lathes: uv.x around, uv.y foot to lip, attribute aVase = [seed, circumference, height]. */
export function vaseMaterial(kit, kind) {
  const P = paints(), v = attribute('aVase', 'vec3'), p = uv(), g = vec2(p.x.mul(v.y), p.y.mul(v.z)).add(v.x.mul(7.7)), seam = texture(P.glaze, vec2(p.x, p.y.mul(v.z.div(v.y))).mul(0.55).add(v.x.mul(3.3))), mended = step(0.45, hash(v.x.mul(977))), gold = smoothstep(0.12, 0.4, seam.r).mul(smoothstep(0.5, 0.56, seam.b)).mul(mended);
  const lip = min(p.y, float(1).sub(p.y)).mul(v.z), chip = chips(g, lip, 0.66);
  return glazed(kit, { d: ink(P.wraps[kind], p), g, gold: max(gold, step(float(1).sub(p.y).mul(v.z), 0.07)).mul(float(1).sub(chip)), clay: chip, crackle: 0.55, side: THREE.DoubleSide });
}

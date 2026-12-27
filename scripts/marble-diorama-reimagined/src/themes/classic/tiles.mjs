// The board as a material: glazed mosaic, a fine grid, brass along every drop, enamelled brick below.
import { THREE, U, A, gridMask, edgeDistance, fresnel, fbm } from '../../view/kit.mjs';
import { PALETTES } from './palettes.mjs'; import { marks } from './practice-marks.mjs'; import { relief } from './relief.mjs'; import { lights } from './lights.mjs';
import { uv, vec2, vec3, vec4, float, color, mix, smoothstep, step, clamp, abs, fract, floor, max, min, normalize, hash, normalWorld, normalWorldGeometry, positionWorld, cameraViewMatrix, fwidth, sin, texture } from 'three/tsl';
const view = (n) => normalize(cameraViewMatrix.mul(vec4(n, 0)).xyz), odd = (c) => fract(c.x.add(c.y).mul(0.5)).mul(2), rnd = (c, k = 0) => hash(c.x.add(911).add(c.y.add(577).mul(1213)).add(k * 4703));
export const palette = (course) => PALETTES[course.palette] || PALETTES.practice;
/** How much of the finest pattern a pixel can still show (1 near, 0 far): patterns fade into their mean instead of shimmering. */
const fine = (p, a, b) => { const w = fwidth(p); return smoothstep(b, a, max(w.x, w.y)); };

export function materials(kit, course) {
  const C = palette(course), R = course.id?.startsWith('classic-') ? relief(kit, course.palette) : null, L = lights(kit, course), over = L.over(), along = L.along();
  /** Blue in the hollows, gold on the ridges and a breath of it along every drop: c, glazed by the lie of the land at p. Not under a bridge (its floor counts 99 tiles, see builder.cells). */
  const lie = (c, p) => { const q = texture(R.map, p.sub(vec2(...R.from)).div(vec2(...R.size))).rg, h = q.r.sub(128 / 255).mul(2), open = step(0.5, abs(A.local.z.sub(99))); return mix(mix(c, color(C.dip), smoothstep(0.02, C.rise ?? 0.26, h.negate()).mul(0.88).mul(open)), color(C.hump), max(smoothstep(0.02, C.rise ?? 0.28, h).mul(0.8), q.g.mul(0.3)).mul(open)); };
  /** Mosaic of 4 x 4 little tiles in every square of the grid. a, b: glaze of odd and even squares. */
  const mosaic = (o, { a = C.floor, b = C.floorB, slope = false, check = false, tone = 1, trim = true, line = C.line, gold = 0, inlay = null, land = false, ...rest } = {}) => {
    const p = uv(), cell = floor(p), t = p.mul(4), tess = floor(t), near = fine(t, 0.12, 0.42), n = normalWorldGeometry, e = trim ? edgeDistance() : float(9);
    let c = mix(color(a), color(b), check ? odd(cell) : odd(cell).mul(0.55).add(rnd(cell).mul(0.45)));
    if (slope) { const tilt = smoothstep(0.02, 0.4, float(1).sub(n.y).mul(4).sqrt().mul(0.5)); /* which way it leans is told by the glaze */ const lean = max(abs(n.x), abs(n.z)).add(1e-4), up = mix(color(C.floorB), color(C.line), 0.24), dir = mix(up, color(C.right), smoothstep(-0.25, 0.4, n.x.div(lean))), dz = mix(up, color(C.left), smoothstep(-0.25, 0.4, n.z.div(lean))); c = mix(c, mix(dz, dir, smoothstep(-0.2, 0.2, abs(n.x).sub(abs(n.z)))).mul(mix(float(1), rnd(cell).mul(0.08).add(0.95), near)), tilt.mul(0.4).add(0.6).mul(C.lean ?? 1)); }
    if (land && R) c = lie(c, p); if (inlay) c = inlay(c, p);
    const bit = rnd(tess, 3), grout = gridMask(t, float(0.1)).mul(near), grid = gridMask(p, float(0.045)), rim = trim ? smoothstep(0.075, 0.06, e) : float(0), dark = trim ? smoothstep(0.075, 0.085, e).mul(smoothstep(0.13, 0.115, e)) : float(0);
    c = c.mul(mix(float(1), bit.mul(0.26).add(0.86), near)).mul(tone); c = mix(c, c.mul(0.7), grout.mul(0.7)); c = mix(c, color(line), max(grid.mul(0.8), dark.mul(0.85))); c = mix(c, color(C.metal), rim);
    const tip = vec2(bit, rnd(tess, 7)).sub(0.5).mul(0.05).mul(near), nn = normalize(normalWorld.add(vec3(tip.x, 0, tip.y).mul(float(1).sub(rim)))), dull = max(grout, max(grid, dark));
    return kit.mat({ color: c, rough: mix(mix(bit.mul(0.12).add(0.3), float(0.75), dull), float(0.55), rim), metal: rim.mul(0.35).add(gold), coat: float(1).sub(max(dull, rim)).mul(0.4), coatRough: 0.16, emissive: c.mul(color(C.spot)).mul(over.mul(0.42)), normal: view(nn), ...o, ...rest });
  };
  /** Enamelled brick: courses of a quarter unit, darker the deeper they go, two colours for the two ways a wall can face. */
  const brick = (o) => {
    const p = uv(), n = normalWorldGeometry, l = A.local, row = floor(p.y.mul(4)), q = vec2(p.x.mul(2).add(fract(row.mul(0.5))), p.y.mul(4)), b = vec2(floor(q.x), row), near = fine(q, 0.1, 0.4), r = rnd(b, 11), d = abs(fract(q).sub(0.5)), joint = max(smoothstep(0.475, 0.49, d.x), smoothstep(0.44, 0.47, d.y)).mul(near), under = step(1.5, A.face);
    const faceX = smoothstep(0.35, 0.65, abs(n.x)), deep = smoothstep(0, 16, l.y), base = mix(color(C.sideZ), color(C.sideX), faceX), floorGlow = smoothstep(3.5, 0, positionWorld.y).mul(0.5);
    let c = base.mul(mix(float(1), r.mul(0.44).add(0.78), near)); c = mix(c, color(C.low), max(deep.mul(0.6), floorGlow)); c = mix(c, c.mul(0.32), joint);
    const lip = smoothstep(0.15, 0.135, l.y), shade = smoothstep(0.135, 0.15, l.y).mul(smoothstep(0.62, 0.15, l.y)); c = c.mul(shade.mul(-0.35).add(1)); c = mix(c, color(C.metal), lip.mul(float(1).sub(under)));
    const pil = vec3(0, sin(fract(q.y).mul(6.283)).mul(-0.05).mul(near), 0); // every brick bulges a little
    return kit.mat({ color: c, rough: mix(mix(r.mul(0.14).add(0.24), float(0.8), joint), float(0.55), lip), metal: lip.mul(0.35), coat: float(1).sub(max(joint, lip)).mul(0.6), coatRough: 0.08, emissive: c.mul(over.mul(0.5)).add(mix(base, color(C.spot), 0.35).mul(along.x).add(base.mul(along.y)).mul(joint.mul(-0.7).add(1))), normal: view(normalize(normalWorld.add(pil))), ...o });
  };
  const enamel = (c, o = {}) => kit.mat({ color: c, rough: 0.24, coat: 0.8, coatRough: 0.06, ...o }), metal = (o = {}) => kit.mat({ color: C.metal, metal: 1, rough: 0.3, ...o });
  const f = fresnel(2), glass = (c, o) => { return kit.mat({ color: mix(color(c), color(0xffffff), f.mul(0.35)), rough: 0.05, coat: 1, coatRough: 0.03, opacity: clamp(f.mul(0.62).add(0.24), 0, 0.92), emissive: color(c).mul(0.1), side: THREE.DoubleSide, env: 1.4, ...o }); };
  const s = { course: true }, cheq = { a: 0xf7f2e6, b: 0x16151b, check: true, line: 0x16151b }, m = {
    floor: mosaic(s, { land: true, ...(course.palette === 'practice' ? { inlay: marks(kit) } : {}) }), ramp: mosaic(s, { slope: true, land: true }), floor2: mosaic(s, { a: C.accent, b: C.accentB }), floor3: mosaic(s, { a: C.left, b: C.up }), check: mosaic(s, cheq), deep: mosaic(s, { a: 0x14131a, b: 0x1b1a24, line: 0x50452c }), side: brick(s),
    pipe: glass(C.pipe, s), glass: glass(0xdff2ff, s), funnel: enamel(C.pipe, { ...s, side: THREE.DoubleSide, color: mix(color(C.pipe), color(C.low), smoothstep(0.2, 2.2, uv().y).mul(0.75)) }), metal: metal(s), rail: C.rail ? enamel(C.rail, { ...s, rough: 0.16, coat: 1 }) : metal({ ...s, rough: 0.28, metal: 0.75 }), wall: enamel(C.sideZ, s), channel: enamel(C.floor, s), accent: enamel(C.accent, s), ice: mosaic(s, { a: 0xe6f6ff, b: 0xd2ecfa, line: 0x8fc4de }), sticky: enamel(0x6b4a2a, s), bouncy: enamel(0xd9483a, s),
  };
  // moving pieces do not take part in the assembly by themselves (pieces.mjs lowers them in), and are lifted a shade so that they stand out
  m.movers = { wave: waveTiles(kit, C), mallet: enamel(0xf07a22), hood: enamel(0xf4c022, { side: THREE.DoubleSide }), peg: metal(), paddle: enamel(0xd8322c), metal: metal({ metal: 0.75, rough: 0.28 }) };
  // a block of tiles has walls as well: its material looks at aFace
  for (const [k, a, b] of [['floor', C.floor, C.floorB], ['floor2', C.accent, C.accentB]]) m.movers[k] = blockTiles(kit, C, a, b); return m;
}
/** Tiles on top, brick on the sides: one material for a moving block. */
function blockTiles(kit, C, a, b) {
  const p = uv(), top = step(A.face, 0.5), cell = floor(p), t = p.mul(4), tess = floor(t), near = fine(t, 0.12, 0.42), e = edgeDistance(), bit = rnd(tess, 3), grid = gridMask(p, float(0.045)), grout = gridMask(t, float(0.1)).mul(near), rim = smoothstep(0.075, 0.06, e), n = normalWorldGeometry, l = A.local;
  let c = mix(color(a), color(b), odd(cell).mul(0.7).add(rnd(cell).mul(0.3))).mul(mix(float(1), bit.mul(0.26).add(0.86), near)); c = mix(c, c.mul(0.7), grout.mul(0.7)); c = mix(c, color(C.line), grid.mul(0.8)); c = mix(c, color(C.metal), rim);
  const row = floor(p.y.mul(4)), q = vec2(p.x.mul(2).add(fract(row.mul(0.5))), p.y.mul(4)), r = rnd(vec2(floor(q.x), row), 11), d = abs(fract(q).sub(0.5)), nb = fine(q, 0.1, 0.4), joint = max(smoothstep(0.475, 0.49, d.x), smoothstep(0.44, 0.47, d.y)).mul(nb), lip = smoothstep(0.15, 0.135, l.y);
  let w = mix(color(a), color(C.metal), 0.25).mul(mix(float(0.62), float(0.42), smoothstep(0.35, 0.65, abs(n.x)))).mul(r.mul(0.25).add(0.88)); w = mix(w, w.mul(0.35), joint); w = mix(w, color(C.metal), lip);
  const shiny = mix(max(joint, lip), max(grid, max(grout, rim)), top); return kit.mat({ color: mix(w, c, top), rough: mix(float(0.24), float(0.6), shiny), metal: mix(lip, rim, top).mul(0.45), coat: float(1).sub(shiny).mul(0.55), coatRough: 0.06 });
}
/** The travelling crest: glass-green tiles that pale toward the top like the lip of a breaker. */
function waveTiles(kit, C) {
  const p = uv(), h = smoothstep(0.3, 3.4, positionWorld.y.sub(8)), grid = gridMask(vec2(p.x, p.y), float(0.05)), foam = smoothstep(0.55, 0.95, h.add(fbm(vec3(positionWorld.x.mul(1.3), U.time.mul(0.7), positionWorld.z.mul(1.3)), 1, 2).mul(0.25)));
  const c = mix(mix(mix(color(C.sideX), color(C.sideZ), h), color(C.floor), foam), color(C.line), grid.mul(0.6)); return kit.mat({ color: mix(c, c.mul(0.6), step(0.5, A.face)), rough: 0.16, coat: 1, coatRough: 0.04 });
}

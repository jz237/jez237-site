// Colours and small shading helpers shared by everything in the sweetshop.
import { A, fresnel } from '../../view/kit.mjs';
import { Fn, float, vec2, vec3, color, mix, step, smoothstep, fract, sin, floor, min, max, clamp, length, abs, dot, fwidth, uniform } from 'three/tsl';

/** One flavour per storey of the course: strawberry, pistachio, apricot, blueberry. */
export const FLAVOURS = [
  { icing: 0xff4f8b, deep: 0xc9134f, pale: 0xffc9d8, tile: 0xffb3c9 },
  { icing: 0x55d6a0, deep: 0x148a62, pale: 0xcdf5e0, tile: 0xa6ecca },
  { icing: 0xffa62b, deep: 0xd65f08, pale: 0xffe6b8, tile: 0xffd58a },
  { icing: 0x8d6bff, deep: 0x4b28c4, pale: 0xded3ff, tile: 0xc3b2ff },
];
const LEVELS = [10, 14.4, 19]; // heights where the flavour changes
const steps = (y, list) => LEVELS.reduce((c, h, i) => mix(c, color(list[i + 1]), step(h, y)), color(list[0]));
/** Colour of the storey a piece of the course belongs to. key: icing | deep | pale | tile */
export const flavour = (key, y = A.build.y) => steps(y, FLAVOURS.map((f) => f[key]));

export const rand = (k) => fract(sin(k.mul(12.9898).add(4.1)).mul(43758.5453));
export const rand2 = (p) => fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453));
/** pick(x, [hex..]) with x = 0..1 */
export const pick = (x, list) => list.slice(1).reduce((c, h, i) => mix(c, color(h), step((i + 1) / list.length, x)), color(list[0]));
export const smin = (a, b, k) => { const h = clamp(b.sub(a).div(k).mul(0.5).add(0.5), 0, 1); return mix(b, a, h).sub(h.mul(h.oneMinus()).mul(k)); };
/** Light that has travelled through sugar: a soft self-glow, stronger where the shape turns away. */
export const inner = (c, amount = 1) => c.mul(c.mul(0.6).add(0.4)).mul(fresnel(2.2).mul(0.42).add(0.1)).mul(amount);
/** Icing running down a wall. Signed distance: below 0 is icing. run/depth in units, k = seed. */
export const drips = Fn(([run, depth, k, limit]) => {
  const w = float(0.92), c = floor(run.div(w)); let d = depth.sub(sin(run.mul(1.7).add(k)).mul(0.07).add(0.4).min(limit.mul(0.5)));
  for (const j of [-1, 0, 1]) { const i = c.add(j), h1 = rand(i.mul(7.13).add(k.mul(3.7))), h2 = rand(i.mul(3.31).add(k.mul(1.9)).add(5)), cx = i.add(0.5).add(h1.sub(0.5).mul(0.5)).mul(w), r = h2.mul(0.13).add(0.15), l = h1.mul(h1).mul(1.9).add(0.25).min(limit.mul(0.6)); d = smin(d, length(vec2(run.sub(cx), max(depth.sub(l), 0))).sub(r), float(0.3)); }
  return d;
});
/** Tiny glints of sugar that flash as the camera or the marble moves. p in units. */
export const sugar = (p, eye, density = 0.985, scale = 9) => { const q = p.mul(scale), c = floor(q), r = rand2(c), dotty = smoothstep(0.42, 0.1, length(fract(q).sub(0.5))), far = clamp(float(1).sub(max(fwidth(q.x), fwidth(q.y)).mul(1.1)), 0, 1); return step(density, r).mul(dotty).mul(far).mul(sin(r.mul(9000).add(dot(eye, vec3(1.7, 2.3, 1.1)))).mul(0.5).add(0.5).pow(3)); };

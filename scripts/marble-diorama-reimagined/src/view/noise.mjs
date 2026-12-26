// Everything of three/tsl, with its noise written another way. tools/bundle.mjs points every import of 'three/tsl' here.
// The numbers that come out are the same as three's, to the last bit but for rounding; what changes is how long a graphics
// driver thinks about them. three works out the eight corners of a noise cell one by one, and most drivers compile that
// eight times over for every call: noise was two thirds of all the time a world took to get ready. Here four corners go
// through one set of instructions side by side, and cell noise no longer works out what nobody asked for.
export * from 'three/tsl';
import { Fn, Loop, overloadingFn, mx_worley_noise_vec2 as cells2, float, int, uint, vec2, vec3, vec4, ivec3, ivec2, uvec2, uvec3, uvec4, floor, min, max, dot, sqrt, select, uv, nodeObject } from 'three/tsl';
const turn = (x, k) => x.shiftLeft(uvec4(k)).bitOr(x.shiftRight(uvec4(32 - k)));
/** The last three rounds of Bob Jenkins' hash, for four corners at once. */
const scramble = /*@__PURE__*/ Fn(([p, q, r]) => {
  const a = uvec4(p).toVar(), b = uvec4(q).toVar(), c = uvec4(r).toVar(); for (const [x, y, k] of [[c, b, 14], [a, c, 11], [b, a, 25], [c, b, 16], [a, c, 4], [b, a, 14], [c, b, 24]]) { x.assign(x.bitXor(y)); x.assign(x.sub(turn(y, k))); } return c;
}, { p: 'uvec4', q: 'uvec4', r: 'uvec4', return: 'uvec4' });
const even = uvec4(0, 1, 0, 1), high = uvec4(0, 0, 1, 1), fade = (f) => f.mul(f).mul(f).mul(f.mul(f.mul(6).sub(15)).add(10)), sign1 = (g) => vec4(1).sub(vec4(g.bitAnd(uvec4(1))).mul(2)), sign2 = (g) => vec4(1).sub(vec4(g.bitAnd(uvec4(2))));
/** How far the four corners of one side of the cell pull: hash, and the way from each corner to the point. */
const pull = /*@__PURE__*/ Fn(([h, x, y, z]) => {
  const g = h.bitAnd(uvec4(15)).toVar(), u = select(g.lessThan(uvec4(8)), x, y), v = select(g.lessThan(uvec4(4)), y, select(g.bitAnd(uvec4(13)).equal(uvec4(12)), x, vec4(z))); return u.mul(sign1(g)).add(v.mul(sign2(g)));
}, { h: 'uvec4', x: 'vec4', y: 'vec4', z: 'float', return: 'vec4' });
const START = 0xdeadbeef + 13; // and four for every number that goes into the hash
const perlin3 = /*@__PURE__*/ Fn(([p]) => {
  const i = ivec3(floor(p)).toVar(), f = p.sub(vec3(i)).toVar(), w = fade(f).toVar(), o = w.oneMinus().toVar(), k = uvec3(i).add(uvec3(START + 12)).toVar(), a = uvec4(k.x).add(even).toVar(), b = uvec4(k.y).add(high).toVar(), x = vec4(f.x).sub(vec4(0, 1, 0, 1)).toVar(), y = vec4(f.y).sub(vec4(0, 0, 1, 1)).toVar();
  const n = pull(scramble(a, b, uvec4(k.z)), x, y, f.z).toVar(), m = pull(scramble(a, b, uvec4(k.z.add(uint(1)))), x, y, f.z.sub(1)).toVar(), q = vec4(n.xz, m.xz).mul(o.x).add(vec4(n.yw, m.yw).mul(w.x)).toVar(), r = q.xz.mul(o.y).add(q.yw.mul(w.y)).toVar(); return r.x.mul(o.z).add(r.y.mul(w.z)).mul(0.982);
}, { p: 'vec3', return: 'float' });
const perlin2 = /*@__PURE__*/ Fn(([p]) => {
  const i = ivec2(floor(p)).toVar(), f = p.sub(vec2(i)).toVar(), w = fade(f).toVar(), o = w.oneMinus().toVar(), k = uvec2(i).add(uvec2(START + 8)).toVar(), x = vec4(f.x).sub(vec4(0, 1, 0, 1)).toVar(), y = vec4(f.y).sub(vec4(0, 0, 1, 1)).toVar();
  const g = scramble(uvec4(k.x).add(even), uvec4(k.y).add(high), uvec4(START + 8)).bitAnd(uvec4(7)).toVar(), s = g.lessThan(uvec4(4)), u = select(s, x, y), v = select(s, y, x).mul(2), n = u.mul(sign1(g)).add(v.mul(sign2(g))).toVar(), q = n.xz.mul(o.x).add(n.yw.mul(w.x)).toVar(); return q.x.mul(o.y).add(q.y.mul(w.y)).mul(0.6616);
}, { p: 'vec2', return: 'float' });
const perlin = /*@__PURE__*/ overloadingFn([perlin2, perlin3]);
export const mx_noise_float = (p = uv(), amplitude = 1, pivot = 0) => perlin(nodeObject(p).convert('vec2|vec3')).mul(amplitude).add(pivot);
const octaves3 = /*@__PURE__*/ Fn(([at, octaves, lacunarity, diminish]) => {
  const p = vec3(at).toVar(), sum = float(0).toVar(), a = float(1).toVar(); Loop(octaves, () => { sum.addAssign(a.mul(perlin3(p))); a.mulAssign(diminish); p.mulAssign(lacunarity); }); return sum;
}, { at: 'vec3', octaves: 'int', lacunarity: 'float', diminish: 'float', return: 'float' });
export const mx_fractal_noise_float = (p = uv(), octaves = 3, lacunarity = 2, diminish = 0.5, amplitude = 1) => octaves3(p, int(octaves), lacunarity, diminish).mul(amplitude);
/** Where the point of a cell lies inside it. */
const seed = /*@__PURE__*/ Fn(([cell]) => {
  const k = uvec3(cell).add(uvec3(START + 16)).toVar(), a = k.x.toVar(), b = k.y.toVar(), c = k.z.toVar(), roll = (x, n) => x.shiftLeft(uint(n)).bitOr(x.shiftRight(uint(32 - n)));
  for (const [x, y, z, n] of [[a, c, b, 4], [b, a, c, 6], [c, b, a, 8], [a, c, b, 16], [b, a, c, 19], [c, b, a, 4]]) { x.assign(x.sub(y)); x.assign(x.bitXor(roll(y, n))); y.assign(y.add(z)); }
  return vec3(scramble(uvec4(a).add(uvec4(0, 1, 2, 0)), uvec4(b), uvec4(c)).xyz).div(4294967295);
}, { cell: 'ivec3', return: 'vec3' });
/** Squared distances to the nearest and the second nearest point. */
const nearest = /*@__PURE__*/ Fn(([p, jitter]) => {
  const i = ivec3(floor(p)).toVar(), f = p.sub(vec3(i)).toVar(), best = vec2(1e6).toVar();
  Loop({ start: -1, end: int(1), name: 'x', condition: '<=' }, ({ x }) => { Loop({ start: -1, end: int(1), name: 'y', condition: '<=' }, ({ y }) => { Loop({ start: -1, end: int(1), name: 'z', condition: '<=' }, ({ z }) => { const o = ivec3(x, y, z).toVar(), d = vec3(o).add(seed(i.add(o)).sub(0.5).mul(jitter).add(0.5)).sub(f).toVar(), l = dot(d, d).toVar(); best.assign(vec2(min(best.x, l), min(best.y, max(best.x, l)))); }); }); });
  return best;
}, { p: 'vec3', jitter: 'float', return: 'vec2' });
const cells3 = /*@__PURE__*/ Fn(([p, jitter]) => {
  const i = ivec3(floor(p)).toVar(), f = p.sub(vec3(i)).toVar(), best = float(1e6).toVar();
  Loop({ start: -1, end: int(1), name: 'x', condition: '<=' }, ({ x }) => { Loop({ start: -1, end: int(1), name: 'y', condition: '<=' }, ({ y }) => { Loop({ start: -1, end: int(1), name: 'z', condition: '<=' }, ({ z }) => { const o = ivec3(x, y, z).toVar(), d = vec3(o).add(seed(i.add(o)).sub(0.5).mul(jitter).add(0.5)).sub(f).toVar(); best.assign(min(best, dot(d, d))); }); }); });
  return sqrt(best);
}, { p: 'vec3', jitter: 'float', return: 'float' });
export const mx_worley_noise_float = (p = uv(), jitter = 1) => cells3(vec3(nodeObject(p).convert('vec2|vec3')), jitter);
const cellsTwo = /*@__PURE__*/ overloadingFn([Fn(([p, jitter]) => cells2(p, jitter), { p: 'vec2', jitter: 'float', return: 'vec2' }), nearest]);
export const mx_worley_noise_vec2 = (p = uv(), jitter = 1) => cellsTwo(nodeObject(p).convert('vec2|vec3'), jitter);

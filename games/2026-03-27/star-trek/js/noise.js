// Shared noise: one small tiling 3D texture, generated once on the CPU, read by every procedural shader.
// Texture lookups are far cheaper than arithmetic noise, and identical on WebGPU and WebGL2.
//   r, g  two independent gradient noises, about -1..1
//   b     cellular F1 (distance to nearest seed), 0..1
//   a     cellular F2 - F1 (0 on cell walls), 0..1
import * as THREE from '../vendor/three-bellwether.min.js';
const { TSL } = THREE;
const { Fn, vec2, vec3, float, texture3D, fract, sin, cos, dot, floor, uint, mix, mat3 } = TSL;

export function seeded(seed) {
  let a = (typeof seed === 'string' ? [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261) : seed | 0) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SIZE = 64, PERIOD = 8;
let tex = null;

function build() {
  const rnd = seeded(20260327), P = PERIOD, P3 = P * P * P;
  const grads = [new Float32Array(P3 * 3), new Float32Array(P3 * 3)], cells = new Float32Array(P3 * 3);
  for (let i = 0; i < P3; i++) {
    for (const g of grads) {
      const z = rnd() * 2 - 1, a = rnd() * 6.283185, s = Math.sqrt(1 - z * z);
      g[i * 3] = Math.cos(a) * s; g[i * 3 + 1] = Math.sin(a) * s; g[i * 3 + 2] = z;
    }
    cells[i * 3] = rnd(); cells[i * 3 + 1] = rnd(); cells[i * 3 + 2] = rnd();
  }
  const idx = (x, y, z) => (((z + P) % P) * P + ((y + P) % P)) * P + ((x + P) % P);
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const perlin = (g, x, y, z) => {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), fx = x - X, fy = y - Y, fz = z - Z;
    const u = fade(fx), v = fade(fy), w = fade(fz);
    let r = 0;
    for (let c = 0; c < 8; c++) {
      const dx = c & 1, dy = (c >> 1) & 1, dz = c >> 2, i = idx(X + dx, Y + dy, Z + dz) * 3;
      r += (g[i] * (fx - dx) + g[i + 1] * (fy - dy) + g[i + 2] * (fz - dz)) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
    }
    return r * 1.5;
  };
  const out = new Uint16Array(SIZE ** 3 * 4), half = THREE.DataUtils.toHalfFloat;
  let o = 0;
  for (let k = 0; k < SIZE; k++) for (let j = 0; j < SIZE; j++) for (let i = 0; i < SIZE; i++) {
    const x = (i + .5) / SIZE * P, y = (j + .5) / SIZE * P, z = (k + .5) / SIZE * P;
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z);
    let f1 = 9, f2 = 9;
    for (let c = -1; c <= 1; c++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
      const q = idx(X + a, Y + b, Z + c) * 3;
      const dx = X + a + cells[q] - x, dy = Y + b + cells[q + 1] - y, dz = Z + c + cells[q + 2] - z;
      const d = dx * dx + dy * dy + dz * dz;
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    f1 = Math.sqrt(f1); f2 = Math.sqrt(f2);
    out[o++] = half(perlin(grads[0], x, y, z)); out[o++] = half(perlin(grads[1], x, y, z));
    out[o++] = half(Math.min(1, f1)); out[o++] = half(Math.min(1, f2 - f1));
  }
  const t = new THREE.Data3DTexture(out, SIZE, SIZE, SIZE);
  t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.unpackAlignment = 1;
  t.name = 'bellwether noise'; t.needsUpdate = true;
  return t;
}

export const noiseTexture = () => (tex ||= build());

/** All four channels at p (lattice units: one noise feature per unit, repeats every 8). */
export const noise4 = p => texture3D(noiseTexture(), vec3(p).div(PERIOD)).level(0);
export const noise = p => noise4(p).r;

// Each octave is rotated so the tiling of the texture never lines up with itself.
const ROT = [[0, .8, .6], [-.8, .36, -.48], [-.6, -.48, .64]];
export const turn = p => vec3(
  dot(p, vec3(ROT[0][0], ROT[1][0], ROT[2][0])), dot(p, vec3(ROT[0][1], ROT[1][1], ROT[2][1])), dot(p, vec3(ROT[0][2], ROT[1][2], ROT[2][2])));

/** Fractal sum, about -1..1. `octaves` is a plain number: the loop is unrolled. */
export function fbm(p, octaves = 4, gain = .5, lacunarity = 2.03, channel = 'r') {
  let q = vec3(p).toVar(), sum = float(0), a = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum = sum.add(noise4(q)[channel].mul(a)); norm += a * .62; a *= gain;
    if (i < octaves - 1) q = turn(q).mul(lacunarity).add(3.7 + i * 1.3).toVar();
  }
  return sum.div(norm).toVar();
}
/** Ridged fractal: thin bright creases, 0..1. */
export function ridged(p, octaves = 4, gain = .5, lacunarity = 2.07) {
  let q = vec3(p).toVar(), sum = float(0), a = 1, norm = 0;
  for (let i = 0; i < octaves; i++) {
    const n = noise4(q).g.abs().mul(1.7).oneMinus().max(0); sum = sum.add(n.mul(n).mul(a)); norm += a; a *= gain;
    if (i < octaves - 1) q = turn(q).mul(lacunarity).add(5.1 + i * 1.7).toVar();
  }
  return sum.div(norm).toVar();
}

/** Cheap hashes from an integer index (e.g. instanceIndex) or a vec2. */
export const hash11 = n => fract(sin(float(n).mul(12.9898).add(78.233)).mul(43758.5453));
export const hash21 = p => { const q = fract(vec3(p.xyx).mul(.1031)).toVar(); const d = dot(q, q.yzx.add(33.33)); return fract(q.x.add(q.y).add(d.mul(2)).mul(q.z.add(d))); };
/** Well mixed hash of an unsigned integer index, exact on every GPU. salt: plain integer. */
export const hashU = (i, salt = 0) => {
  const s = uint(i).mul(747796405).add(uint(2891336453 + salt * 277803737 >>> 0)).toVar();
  const w = s.shiftRight(s.shiftRight(28).add(4)).bitXor(s).mul(277803737).toVar();
  return float(w.shiftRight(22).bitXor(w).shiftRight(8)).div(16777216);
};

/** Anti-aliased line around the zeros of a repeating coordinate. width is in screen pixels. */
export const gridLine = (x, width = 1) => {
  const f = fract(x.sub(.5)).sub(.5).abs(), w = x.fwidth().max(1e-6);
  return f.div(w).sub(width * .5).clamp(0, 1).oneMinus().mul(w.mul(2.2).oneMinus().clamp(0, 1));
};

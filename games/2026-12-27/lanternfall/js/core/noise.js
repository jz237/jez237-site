// Deterministic random numbers and noise, shared by the page and the world worker.
export function rng(seed) {
  let a = seed >>> 0 || 1;
  const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  f.pick = list => list[Math.floor(f() * list.length)];
  f.sign = () => f() < .5 ? -1 : 1;
  f.dir = () => { const z = f() * 2 - 1, t = f() * Math.PI * 2, s = Math.sqrt(1 - z * z); return [s * Math.cos(t), z, s * Math.sin(t)]; };
  return f;
}
export function hash3(x, y, z) {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const P = new Uint8Array(512), GX = new Float32Array(256), GY = new Float32Array(256), GZ = new Float32Array(256);
export function seedNoise(seed) {
  const r = rng(seed); const p = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  for (let i = 0; i < 256; i++) { const d = r.dir(); GX[i] = d[0]; GY[i] = d[1]; GZ[i] = d[2]; }
}
seedNoise(1);
// Gradient noise, about -1..1
export function noise(x, y, z) {
  const xf = Math.floor(x), yf = Math.floor(y), zf = Math.floor(z);
  const X = xf & 255, Y = yf & 255, Z = zf & 255; x -= xf; y -= yf; z -= zf;
  const u = x * x * x * (x * (x * 6 - 15) + 10), v = y * y * y * (y * (y * 6 - 15) + 10), w = z * z * z * (z * (z * 6 - 15) + 10);
  const A = P[X] + Y, B = P[(X + 1) & 255] + Y;
  const AA = P[A & 255] + Z, AB = P[(A + 1) & 255] + Z, BA = P[B & 255] + Z, BB = P[(B + 1) & 255] + Z;
  const g = (i, a, b, c) => GX[i] * a + GY[i] * b + GZ[i] * c;
  const a0 = g(P[AA & 511], x, y, z), a1 = g(P[BA & 511], x - 1, y, z), a2 = g(P[AB & 511], x, y - 1, z), a3 = g(P[BB & 511], x - 1, y - 1, z);
  const b0 = g(P[(AA + 1) & 511], x, y, z - 1), b1 = g(P[(BA + 1) & 511], x - 1, y, z - 1), b2 = g(P[(AB + 1) & 511], x, y - 1, z - 1), b3 = g(P[(BB + 1) & 511], x - 1, y - 1, z - 1);
  const c0 = a0 + (a1 - a0) * u, c1 = a2 + (a3 - a2) * u, d0 = b0 + (b1 - b0) * u, d1 = b2 + (b3 - b2) * u;
  const e = c0 + (c1 - c0) * v, f = d0 + (d1 - d0) * v;
  return (e + (f - e) * w) * 1.6;
}
export function fbm(x, y, z, oct = 4) { let a = .5, s = 0; for (let i = 0; i < oct; i++) { s += a * noise(x, y, z); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; a *= .5; } return s; }
export function ridged(x, y, z, oct = 4) { let a = .5, s = 0; for (let i = 0; i < oct; i++) { s += a * (1 - Math.abs(noise(x, y, z)) * 1.6); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; a *= .5; } return s; }
// Nearest cell of a jittered grid: returns [distance to nearest, distance to 2nd, cell hash]
const W = [0, 0, 0];
export function worley(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let d1 = 9, d2 = 9, id = 0;
  for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const a = xi + i, b = yi + j, c = zi + k, h = hash3(a, b, c);
    const dx = a + h - x, dy = b + hash3(b, c, a) - y, dz = c + hash3(c, a, b) - z, d = dx * dx + dy * dy + dz * dz;
    if (d < d1) { d2 = d1; d1 = d; id = h; } else if (d < d2) d2 = d;
  }
  W[0] = Math.sqrt(d1); W[1] = Math.sqrt(d2); W[2] = id; return W;
}
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export const damp = (a, b, rate, dt) => lerp(a, b, 1 - Math.exp(-rate * dt));

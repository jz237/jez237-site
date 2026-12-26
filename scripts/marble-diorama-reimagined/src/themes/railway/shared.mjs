// Snowbound Junction: what its parts have in common. One baked noise, one light made of every lamp on the layout, one
// sheet that remembers where snow has been disturbed, and the uniforms the scenery writes and the materials read.
import { THREE, U } from '../../view/kit.mjs';
import { Fn, Loop, uniform, uniformArray, float, vec2, vec3, vec4, color, texture, texture3D, positionWorld, normalWorld, diffuseContribution, normalize, dot, length, smoothstep, max, abs, clamp, mix, fract, floor, sin, hash, step } from 'three/tsl';
import { rng, clamp as cl } from '../../sim/math.mjs';

/** The baseboard, in world units: everything stands inside it. */
export const LAND = { x0: -20, x1: 82, z0: -17, z1: 101, base: 0.6, round: 7 };
export const W = LAND.x1 - LAND.x0, D = LAND.z1 - LAND.z0;
export const MOON = [-0.44, 0.72, 0.54];
export const GLOWS = 8; // lights that move or change: four engines, two level crossings, the finish, one to spare
export const S = {
  glowAt: uniformArray(Array.from({ length: GLOWS }, () => new THREE.Vector4(0, -999, 0, 1)), 'vec4'), // place, reach
  glowOf: uniformArray(Array.from({ length: GLOWS }, () => new THREE.Vector3()), 'vec3'), // colour times strength
  ring: uniform(new THREE.Vector2()), // 0..1, how brightly the lamps of the upper and the lower crossing are burning red just now
  aurora: uniform(1), lamps: uniform(1),
};

// ---------- one tile of noise, baked once ----------
let N = null;
/** r: soft hills, g: fine grain, b: cracks (1 on the crack), a: a second set of hills. All 0..1 and seamless. */
export function noiseTexture() {
  if (N) return N; const n = 256, d = new Uint8Array(n * n * 4), R = rng('snow'), lattice = (k) => { const v = Float32Array.from({ length: k * k }, () => R()); return (x, y) => { const X = x * k, Y = y * k, i = Math.floor(X), j = Math.floor(Y), u = X - i, w = Y - j, a = u * u * (3 - 2 * u), b = w * w * (3 - 2 * w), i1 = (i + 1) % k, j1 = (j + 1) % k; const p = v[(j % k) * k + (i % k)], q = v[(j % k) * k + i1], r = v[j1 * k + (i % k)], s = v[j1 * k + i1]; return p + (q - p) * a + (r - p) * b + (p - q - r + s) * a * b; }; };
  const one = [4, 8, 16, 32, 64].map(lattice), two = [5, 10, 20, 40].map(lattice), fine = [64, 128].map(lattice), K = 12, pts = Array.from({ length: K * K }, () => [R(), R()]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n, y = j / n; let a = 0, b = 0, w = 0.5; for (const f of one) { a += f(x, y) * w; w /= 2; } w = 0.5; for (const f of two) { b += f(x, y) * w; w /= 2; }
    const cx = Math.floor(x * K), cy = Math.floor(y * K); let f1 = 9, f2 = 9; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const p = pts[((cy + v + K) % K) * K + ((cx + u + K) % K)], e = Math.hypot(cx + u + p[0] - x * K, cy + v + p[1] - y * K); if (e < f1) { f2 = f1; f1 = e; } else if (e < f2) f2 = e; }
    const k = (j * n + i) * 4; d[k] = cl((a / 0.97 - 0.5) * 1.7 + 0.5) * 255; d[k + 1] = (fine[0](x, y) * 0.5 + fine[1](x, y) * 0.5) * 255; d[k + 2] = cl(1 - (f2 - f1) * 7) * 255; d[k + 3] = cl((b / 0.94 - 0.5) * 1.7 + 0.5) * 255;
  }
  N = new THREE.DataTexture(d, n, n, THREE.RGBAFormat, THREE.UnsignedByteType); N.wrapS = N.wrapT = THREE.RepeatWrapping; N.minFilter = THREE.LinearMipmapLinearFilter; N.magFilter = THREE.LinearFilter; N.generateMipmaps = true; N.anisotropy = 4; N.needsUpdate = true; return N;
}
export const nz = (p, scale = 1) => texture(noiseTexture(), p.mul(scale));

// ---------- every lamp, window and lantern: a light you can sample anywhere ----------
/** Lamps that stand still are poured into a coarse grid of the whole layout: how much light, and from which side. The
 *  light below then costs two texture reads, however many hundred windows there are. */
export class Lamps {
  constructor() { this.list = []; }
  add(x, y, z, c = 0xffb765, power = 1, reach = 7) { const k = new THREE.Color(c); this.list.push([x, y, z, k.r * power, k.g * power, k.b * power, reach]); return this; }
  bake(kit) {
    const cell = 1.5, y0 = 0, nx = Math.ceil(W / cell) + 1, ny = 28, nz_ = Math.ceil(D / cell) + 1, L = new Float32Array(nx * ny * nz_ * 3), V = new Float32Array(nx * ny * nz_ * 3);
    for (const [x, y, z, r, g, b, R] of this.list) { const lim = (v, n) => Math.min(n - 1, Math.max(0, v)), a0 = lim(Math.floor((x - R - LAND.x0) / cell), nx), a1 = lim(Math.ceil((x + R - LAND.x0) / cell), nx), b0 = lim(Math.floor((y - R - y0) / cell), ny), b1 = lim(Math.ceil((y + R - y0) / cell), ny), c0 = lim(Math.floor((z - R - LAND.z0) / cell), nz_), c1 = lim(Math.ceil((z + R - LAND.z0) / cell), nz_), m = Math.max(r, g, b);
      for (let k = c0; k <= c1; k++) for (let j = b0; j <= b1; j++) for (let i = a0; i <= a1; i++) { const dx = x - (LAND.x0 + i * cell), dy = y - (y0 + j * cell), dz = z - (LAND.z0 + k * cell), q = (dx * dx + dy * dy + dz * dz) / (R * R); if (q >= 1) continue; const f = (1 - q) ** 2 / (1 + q * 7), o = ((k * ny + j) * nx + i) * 3, l = Math.sqrt(q) * R + 0.4; L[o] += r * f; L[o + 1] += g * f; L[o + 2] += b * f; V[o] += (dx / l) * f * m; V[o + 1] += (dy / l) * f * m; V[o + 2] += (dz / l) * f * m; } }
    const n = nx * ny * nz_, A = new Uint8Array(n * 4), B = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const a = i * 3, b = i * 4, l = Math.max(L[a], L[a + 1], L[a + 2], 1e-4); for (let c = 0; c < 3; c++) { A[b + c] = Math.sqrt(Math.min(1, L[a + c] / 4)) * 255; B[b + c] = cl(V[a + c] / l * 0.5 + 0.5) * 255; } A[b + 3] = B[b + 3] = 255; }
    const tex = (d) => { const t = new THREE.Data3DTexture(d, nx, ny, nz_); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.unpackAlignment = 1; t.needsUpdate = true; kit.disposables.push(t); return t; };
    const light = new LampLight(tex(A), tex(B), [cell * nx, cell * ny, cell * nz_], [LAND.x0 - cell / 2, y0 - cell / 2, LAND.z0 - cell / 2]); return light;
  }
}
/** A light in name only: it adds the lamps above, and the few that move, to everything that is lit at all. */
export class LampLight extends THREE.Light {
  constructor(light, side, size, from) { super(0xffffff, 1); this.isLampLight = true; this.type = 'LampLight'; this.light = light; this.side = side; this.size = size; this.from = from; this.castShadow = false; }
}
class LampLightNode extends THREE.AnalyticLightNode {
  static get type() { return 'LampLightNode'; }
  setup(builder) {
    const { reflectedLight } = builder.context; if (!reflectedLight) return; const L = this.light, P = positionWorld, n = normalWorld, at = P.add(n.mul(0.35)).sub(vec3(...L.from)).div(vec3(...L.size));
    const c = texture3D(L.light, at).rgb, v = texture3D(L.side, at).rgb.sub(0.5).mul(2), near = smoothstep(11, 2.5, length(P.sub(U.marble))).mul(0.45).add(1); // lamps burn up as the marble goes by
    const sum = c.mul(c).mul(4).mul(clamp(dot(n, v), 0, 1).mul(0.85).add(0.25)).mul(near).mul(S.lamps).toVar();
    Loop(GLOWS, ({ i }) => { const g = S.glowAt.element(i), d = g.xyz.sub(P), l = length(d), q = clamp(float(1).sub(l.div(g.w)), 0, 1); sum.addAssign(S.glowOf.element(i).mul(q.mul(q)).mul(clamp(dot(n, d.div(l.add(0.01))), 0, 1).mul(0.8).add(0.2))); });
    reflectedLight.directDiffuse.addAssign(sum.mul(diffuseContribution));
  }
}
LampLight.registerNode(LampLightNode);

// ---------- where the snow has been disturbed ----------
/** A plan of the whole layout, five dots to the unit. Whatever rolls or walks presses into it; floors and snow read it. */
class Tracks {
  constructor() { this.n = 512; this.m = 576; this.data = new Uint8Array(this.n * this.m); const t = (this.tex = new THREE.DataTexture(this.data, this.n, this.m, THREE.RedFormat, THREE.UnsignedByteType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; this.used = false; }
  clear() { if (!this.used) return; this.data.fill(0); this.used = false; this.tex.needsUpdate = true; }
  /** Press a round mark of radius r at x, z, as deep as `deep` (0..1). */
  press(x, z, r, deep = 1) {
    const kx = this.n / W, kz = this.m / D, u = (x - LAND.x0) * kx, v = (z - LAND.z0) * kz, a = r * kx, i0 = Math.max(0, Math.floor(u - a)), i1 = Math.min(this.n - 1, Math.ceil(u + a)), j0 = Math.max(0, Math.floor(v - a)), j1 = Math.min(this.m - 1, Math.ceil(v + a)); let hit = false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const q = Math.hypot(i + 0.5 - u, (j + 0.5 - v) * (kx / kz)) / a; if (q >= 1) continue; const s = Math.min(1, (1 - q) * 1.6) * 255 * deep, k = j * this.n + i; if (s > this.data[k]) { this.data[k] = s; hit = true; } } if (hit) { this.used = true; this.tex.needsUpdate = true; }
  }
}
let T = null; export const tracks = () => (T ||= new Tracks());
/** Every showing of the layout gets its own copies on the graphics card, freed with its kit. */
export function fresh(kit) { N = noiseTexture().clone(); N.needsUpdate = true; T = new Tracks(); kit.disposables.push(N, T.tex); }
export const pressed = (xz) => texture(tracks().tex, xz.sub(vec2(LAND.x0, LAND.z0)).div(vec2(W, D))).r;

// ---------- colours ----------
export const PAL = { snow: 0xe4eeff, slate: 0x202b45, slate2: 0x2c3a5a, green: 0x123f34, green2: 0x1c5545, cream: 0xf1dfb4, red: 0xb3182a, oak: 0x99602c, oak2: 0x774519, stone: 0x5d6883, brick: 0x8c3d2c, iron: 0x1d222d, brass: 0xe0a94a, amber: 0xffb15a, rock: 0x3b4560 };
/** Glitter: one crystal in some cells of the snow sends the moon straight back, another one when you move your head. */
export const glitter = Fn(([p, view]) => { const g = p.mul(7), c = floor(g), h = hash(c.x.add(c.y.mul(57)).add(c.z.mul(131)).add(40000)), h2 = hash(c.x.mul(3).add(c.y.mul(91)).add(c.z.mul(17)).add(19000)), spot = smoothstep(0.26, 0.1, length(fract(g).sub(0.5))), turn = fract(h2.add(dot(view, vec3(2.1, 3.7, 1.3)).mul(3))); return spot.mul(step(0.93, h)).mul(smoothstep(0.16, 0, abs(turn.sub(0.5)))); });

/** The night over the layout, by direction: stars and northern lights. Below the horizon it lies mirrored in the black table. */
export const night = Fn(([dir]) => {
  const d = normalize(vec3(dir.x, abs(dir.y).add(0.02), dir.z)), low = smoothstep(0.75, 0, d.y), q = d.xz.div(d.y.add(0.32)), t = U.time;
  let c = mix(color(0x02050f), color(0x0a1a38), low.mul(low));
  // two curtains of light: a sharp lower hem, long rays standing on it, fading upward from green through teal to violet
  const bend = nz(vec2(q.x.mul(0.1).add(t.mul(0.0011)), q.y.mul(0.1)), 1), w = q.y.mul(0.8).add(q.x.mul(0.35)).add(bend.r.sub(0.5).mul(2.6)), run = q.x.mul(0.8).sub(q.y.mul(0.35)), rays = nz(vec2(run.mul(0.55).add(bend.a.mul(0.35)), w.mul(0.02).add(t.mul(0.004))), 1), fine = nz(vec2(run.mul(1.9).add(bend.r.mul(0.6)), w.mul(0.03).sub(t.mul(0.007))), 1).r, ray = smoothstep(0.25, 0.85, rays.r.mul(0.65).add(fine.mul(0.4))), patch = smoothstep(0.35, 0.7, nz(vec2(run.mul(0.13).add(t.mul(0.002)), 0.37), 1).a);
  const curtain = (e, tall) => smoothstep(-0.05, 0.05, e).mul(e.max(0).div(tall.mul(ray.mul(0.7).add(0.3))).negate().exp()), e0 = w.add(0.95), e1 = w.sub(0.7);
  c = c.add(mix(color(0x22e08c), color(0x4a48b8), smoothstep(0.05, 0.95, e0)).mul(curtain(e0, float(0.62))).mul(ray.mul(0.75).add(0.12)).mul(patch.mul(0.8).add(0.2)).mul(0.5).add(mix(color(0x1fb8c8), color(0x3a3f9a), smoothstep(0.05, 0.8, e1)).mul(curtain(e1, float(0.5))).mul(ray).mul(patch.oneMinus().mul(0.7).add(0.3)).mul(0.2)).mul(S.aurora).mul(smoothstep(0.04, 0.34, d.y)));
  const stars = (k, dense, size) => { const g = d.mul(k), i = floor(g), h = hash(i.x.add(i.y.mul(113)).add(i.z.mul(1571)).add(120000)), off = vec3(hash(h.mul(9e4)), hash(h.mul(5e4).add(7)), hash(h.mul(3e4).add(3))).sub(0.5).mul(0.5); return smoothstep(size, size * 0.25, length(fract(g).sub(0.5).sub(off))).mul(step(dense, h)).mul(sin(t.mul(h.mul(3).add(0.6)).add(h.mul(900))).mul(0.25).add(0.75)); };
  return c.add(vec3(0.75, 0.86, 1).mul(stars(90, 0.965, 0.12).mul(0.8).add(stars(41, 0.975, 0.075).mul(2))));
});

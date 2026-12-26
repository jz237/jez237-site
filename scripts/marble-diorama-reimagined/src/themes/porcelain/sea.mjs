// The sea: Gerstner swell in the vertex shader; refraction to a painted sea floor, submerged flanks, koi, marched
// reflections of the islands, foam and falling-marble ripples in the fragment shader. Opaque on purpose, so it
// takes part in shadows, depth of field and temporal anti-aliasing, and works the same on WebGL.
import { THREE, U, quality } from '../../view/kit.mjs';
import { Fn, If, Loop, Break, vec2, vec3, vec4, float, int, color, mix, smoothstep, clamp, abs, sin, cos, exp, max, min, length, normalize, dot, reflect, refract, fract, step, texture, uniform, uniformArray, positionLocal, positionWorld, cameraPosition, cameraViewMatrix, attribute, varying, select } from 'three/tsl';
import { rng } from '../../sim/math.mjs';
import { paints, pigment, cobalt } from './glaze.mjs';
const TAU = Math.PI * 2;
export const RIPPLES = 6, KOI = 9;
// direction, wavelength, amplitude, steepness: one gentle swell with smaller waves crossing it
const WAVES = [[0.86, 0.5, 15, 0.17, 0.5], [0.35, 0.94, 9.3, 0.1, 0.5], [-0.55, 0.83, 6.1, 0.055, 0.45], [0.98, -0.2, 4.3, 0.035, 0.4], [-0.9, -0.43, 3.1, 0.02, 0.4]].map(([x, z, L, a, s]) => { const l = Math.hypot(x, z), k = TAU / L; return { x: x / l, z: z / l, k, a, s, w: Math.sqrt(9.8 * k) * 0.55 }; });
/** Height of the swell in plain numbers, for things that float. Returns [y, slopeX, slopeZ]. */
export function swell(x, z, t, out = [0, 0, 0]) { out[0] = out[1] = out[2] = 0; for (const w of WAVES) { const p = (x * w.x + z * w.z) * w.k - t * w.w, c = Math.cos(p) * w.a * w.k; out[0] += Math.sin(p) * w.a; out[1] += c * w.x; out[2] += c * w.z; } return out; }

function rippleTexture(n = 256) { // tileable small waves: rg = slope, b = height
  const r = rng(21), W = Array.from({ length: 40 }, () => { const m = 2 + r() * 13, a = r() * TAU; return [Math.round(Math.cos(a) * m), Math.round(Math.sin(a) * m), r() * TAU]; }), D = new Uint8Array(n * n * 4), T = W.map(([i, j, p]) => { const a = 1 / (Math.hypot(i, j) || 1), at = (f) => Float64Array.from({ length: n }, (_, k) => f(k / n * TAU + p) * a), sn = at(Math.sin), cs = at(Math.cos); return { i, j, sn, cx: cs.map((v) => v * i), cy: cs.map((v) => v * j), k: 0 }; }); // whole waves: each only ever takes n values
  for (let y = 0; y < n; y++) { for (const w of T) w.k = (((w.j * y) % n) + n) % n; for (let x = 0; x < n; x++) { let h = 0, dx = 0, dy = 0; for (let q = 0; q < T.length; q++) { const w = T[q], k = w.k; h += w.sn[k]; dx += w.cx[k]; dy += w.cy[k]; const e = k + w.i; w.k = e >= n ? e - n : e < 0 ? e + n : e; } const o = (y * n + x) * 4; D[o] = Math.max(0, Math.min(255, 127.5 + dx * 11)); D[o + 1] = Math.max(0, Math.min(255, 127.5 + dy * 11)); D[o + 2] = Math.max(0, Math.min(255, 127.5 + h * 60)); D[o + 3] = 255; } }
  const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
/** What stands in the water, as a map: r = distance to the waterline, g = top of the column here, b = floor overhead. */
function islandMap(course, solids, centre, half, n = 384) {
  const D = new Uint16Array(n * n * 4), F = THREE.DataUtils.toHalfFloat, slab = new Float32Array(n * n), S = (2 * half) / n;
  for (const s of course.statics) { if (s.kind !== 'top' || s.mat === 'seabed') continue; const P = s.positions, I = s.indices; for (let k = 0; k < I.length; k += 3) { const [a, b, c] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3], X = [P[a], P[b], P[c]].map((v) => (v - centre[0] + half) / S), Z = [P[a + 2], P[b + 2], P[c + 2]].map((v) => (v - centre[2] + half) / S), den = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]); if (Math.abs(den) < 1e-9) continue; for (let z = Math.max(0, Math.floor(Math.min(...Z))); z <= Math.min(n - 1, Math.ceil(Math.max(...Z))); z++) for (let x = Math.max(0, Math.floor(Math.min(...X))); x <= Math.min(n - 1, Math.ceil(Math.max(...X))); x++) { const u = ((Z[1] - Z[2]) * (x + 0.5 - X[2]) + (X[2] - X[1]) * (z + 0.5 - Z[2])) / den, v = ((Z[2] - Z[0]) * (x + 0.5 - X[2]) + (X[0] - X[2]) * (z + 0.5 - Z[2])) / den; if (u < -0.02 || v < -0.02 || u + v > 1.02) continue; const y = u * P[a + 1] + v * P[b + 1] + (1 - u - v) * P[c + 1], o = z * n + x; if (!slab[o] || y < slab[o]) slab[o] = y; } } }
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) { const wx = centre[0] - half + (x + 0.5) * S, wz = centre[2] - half + (z + 0.5) * S; let d = 40, top = 0; for (let k = 0; k < solids.length; k++) { const s = solids[k], X = wx - s.x, Z = wz - s.z, q = X * X + Z * Z, near = Math.max(d + s.r, s.body); if (q > near * near) continue; const l = Math.sqrt(q); if (l - s.r < d) d = l - s.r; if (l < s.body && s.top > top) top = s.top; } const o = (z * n + x) * 4; D[o] = F(d); D[o + 1] = top ? F(top) : 0; const roof = slab[z * n + x]; D[o + 2] = roof ? F(roof) : 0; D[o + 3] = 15360 /* 1 */; }
  const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
let small = null;
/** solids: [{x, z, r (radius at the waterline), body (radius above), top}] */
export function makeSea(kit, course, { centre, radius, y, solids }) {
  small ||= rippleTexture(); const P = paints(), half = radius + 4, map = islandMap(course, solids, centre, half); kit.disposables.push(map);
  const ripples = uniformArray(Array.from({ length: RIPPLES }, () => new THREE.Vector4(0, 0, -99, 0)), 'vec4'), koi = uniformArray(Array.from({ length: KOI }, () => new THREE.Vector4(0, 0, 0, 0)), 'vec4'), Q = uniform(3), C = vec2(centre[0], centre[2]), t = U.time;
  const rings = 120, seg = 220, pos = [], idx = []; for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) { const r = radius * (j / rings), a = (i / seg) * TAU; pos.push(centre[0] + Math.cos(a) * r, 0, centre[2] + Math.sin(a) * r); if (j < rings && i < seg) { const a0 = j * (seg + 1) + i, b0 = a0 + seg + 1; idx.push(a0, b0 + 1, b0, a0, a0 + 1, b0 + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, k) => (k % 3 === 1 ? 1 : 0)), 3)); g.setIndex(idx); kit.disposables.push(g);

  const at = varying(positionLocal.xz, 'vSeaXZ'), look = (p) => texture(map, p.sub(C).div(half * 2).add(0.5)).add(vec4(smoothstep(0.95, 0.6, U.build).mul(9), 0, 0, 0)), calm = (r) => smoothstep(radius, radius - 7, r).mul(0.75).add(0.25);
  const lift = Fn(([p]) => { let o = vec3(0); for (const w of WAVES) { const f = p.x.mul(w.x).add(p.y.mul(w.z)).mul(w.k).sub(t.mul(w.w)), c = cos(f).mul(w.a * w.s * 2.2); o = o.add(vec3(c.mul(w.x), sin(f).mul(w.a), c.mul(w.z))); } return o.mul(calm(length(p.sub(C)))); });
  const rippleAt = Fn(([p]) => { const o = vec3(0).toVar(); Loop(RIPPLES, ({ i }) => { const r = ripples.element(i), age = t.sub(r.z), d = p.sub(r.xy), l = max(length(d), 0.05), front = age.mul(3.4), env = exp(l.sub(front).abs().mul(-0.75)).mul(exp(age.mul(-0.75))).mul(step(0, age)).mul(smoothstep(0, 0.4, l)).mul(r.w), f = l.sub(front).mul(3.6); o.addAssign(vec3(d.div(l).mul(cos(f).mul(env).mul(0.85)), sin(f).mul(env).mul(0.22))); }); return o; });

  const surface = Fn(() => {
    const p = at, sdf = look(p).r, slope = vec2(0).toVar(), h = float(0).toVar(); for (const w of WAVES) { const f = p.x.mul(w.x).add(p.y.mul(w.z)).mul(w.k).sub(t.mul(w.w)); slope.addAssign(vec2(w.x, w.z).mul(cos(f).mul(w.a * w.k))); h.addAssign(sin(f).mul(w.a)); }
    const a = texture(small, p.mul(0.071).add(vec2(t.mul(0.011), t.mul(0.007)))), b = texture(small, p.mul(0.163).add(vec2(t.mul(-0.016), t.mul(0.013)))), r = rippleAt(p); slope.addAssign(a.rg.sub(0.498).mul(0.62)).addAssign(b.rg.sub(0.498).mul(0.5)); slope.addAssign(r.xy); h.addAssign(r.z);
    return vec4(slope, h, a.b.add(b.b).mul(0.5));
  });
  const S = surface().toVar('seaSurface'), N = normalize(vec3(S.x.negate(), 1, S.y.negate())), V = normalize(cameraPosition.sub(positionWorld));
  const foamAt = Fn(() => { const m = look(at).r, n = texture(small, at.mul(0.29).add(vec2(t.mul(0.02), t.mul(-0.015)))).b, n2 = texture(small, at.mul(0.83).sub(vec2(t.mul(0.01), 0))).b, breath = sin(t.mul(0.9).add(n.mul(5))).mul(0.12), lace = smoothstep(0.62, 0.36, abs(n.sub(0.5)).mul(5.5).add(n2.mul(0.35)));
    const lip = smoothstep(0.55, 0.12, m.add(n2.sub(0.5).mul(0.9)).add(breath)), wash = smoothstep(2.6, 0.2, m).mul(lace).mul(0.75), crest = smoothstep(0.24, 0.42, S.z.add(n.sub(0.5).mul(0.4))).mul(smoothstep(0.42, 0.62, n2)).mul(smoothstep(0.75, 1, lace)).mul(0.4); return clamp(max(lip, max(wash, crest)), 0, 1); });
  const foam = foamAt().toVar('seaFoam');
  const under = Fn(() => {
    const T = refract(V.negate(), N, float(1 / 1.33)), run = T.xz.div(max(T.y.negate(), 0.35)), rim = float(radius).sub(length(at.sub(C))), D = smoothstep(-1, 17, rim).mul(11).add(0.3), hit = float(1).toVar(), wall = float(0).toVar();
    // look for a submerged flank on the way down
    If(Q.greaterThan(0.5), () => { for (const k of [0.05, 0.13, 0.28, 0.5]) { const s = look(at.add(run.mul(D.mul(k)))).r; const inn = smoothstep(0.45, -0.45, s).mul(float(1).sub(wall)); hit.assign(mix(hit, float(k), inn)); wall.assign(max(wall, inn)); } });
    const q = at.add(run.mul(D.mul(hit))), path = D.mul(hit).mul(length(run).pow(2).add(1).sqrt()), c1 = texture(small, q.mul(0.085).add(t.mul(0.012))).b, c2 = texture(small, q.mul(0.094).add(vec2(0.3, t.mul(-0.014)))).b, caustic = smoothstep(0.16, 0, abs(c1.add(c2).sub(1))).pow(2);
    const paint = pigment(P.plates[2], q.sub(C).div(radius * 2).add(0.5)), bed = cobalt(paint.mul(0.95)).mul(caustic.mul(0.9).add(0.72)), flank = cobalt(smoothstep(0.1, 0.0, abs(fract(D.mul(hit).mul(1.3)).sub(0.5))).mul(0.8)).mul(0.85); const a2 = texture(small, at.mul(0.021).add(t.mul(0.003))).b; let c = mix(bed, flank, wall);
    const keep = exp(vec3(0.62, 0.2, 0.105).mul(path).negate()), body = mix(mix(color(0x03204c), color(0x06407c), a2), color(0x0f7898), smoothstep(5, 0.2, look(at).r).mul(0.8)); c = c.mul(keep).add(body.mul(vec3(1).sub(exp(path.mul(-0.33))))); c = c.add(color(0x2fa9bd).mul(smoothstep(-0.05, 0.42, S.z)).mul(0.2)).toVar();
    // koi glide just under the surface
    If(Q.greaterThan(0.5), () => { const kq = at.add(run.mul(0.45)); Loop(KOI, ({ i }) => { const k = koi.element(i), d = kq.sub(k.xy), cs = cos(k.z), sn = sin(k.z), lx = d.x.mul(cs).add(d.y.mul(sn)), wig = sin(lx.mul(2.2).sub(t.mul(6)).add(k.w.mul(9))).mul(smoothstep(0.7, -1.3, lx)).mul(0.16), lz = d.y.mul(cs).sub(d.x.mul(sn)).sub(wig), bodyW = smoothstep(1.05, 0.55, lx).mul(smoothstep(-1.15, 0.2, lx)).mul(0.3).add(0.02), tail = smoothstep(-0.95, -1.5, lx).mul(0.34).mul(step(-1.55, lx)), fin = smoothstep(0.22, 0.05, abs(lx.sub(0.28).add(abs(lz).mul(0.7)))).mul(step(abs(lz), 0.52)).mul(0.6), mask = max(smoothstep(0.06, -0.03, abs(lz).sub(max(bodyW, tail))).mul(step(-1.55, lx)).mul(step(lx, 1.05)), fin); const patchy = smoothstep(0.48, 0.55, texture(small, vec2(lx, lz).mul(0.09).add(k.w.mul(0.37))).b), koiC = mix(color(0xf2ece0), color(0xe2541d), patchy); c.assign(mix(c, koiC.mul(0.8), mask.mul(0.86))); }); });
    return c;
  });
  // reflections of vases and floors, marched through the island map
  const mirror = Fn(() => {
    const R = reflect(V.negate(), normalize(vec3(S.x.mul(-0.38), 1, S.y.mul(-0.38)))), out = vec4(0).toVar(), steps = 13;
    If(Q.greaterThan(1.5), () => { const d = float(0.5).toVar(), xz = normalize(R.xz.add(1e-4)), up = max(R.y, 0.05).div(max(length(R.xz), 0.05)); Loop(steps, () => { const p = at.add(xz.mul(d)), h = d.mul(up), m = look(p), col = step(h.add(y), m.g), slab = step(abs(h.add(y).add(0.45).sub(m.b)), max(up.mul(0.7), 0.6)).mul(step(2, m.b)); If(max(col, slab).greaterThan(0.5), () => { const v = h.div(max(m.g, 1)), bands = select(col.greaterThan(0.5), smoothstep(0.42, 0.5, sin(v.mul(34)).mul(0.5).add(texture(small, vec2(p.x.add(p.y).mul(0.09), v.mul(0.8))).b)), float(0.25)); out.assign(vec4(cobalt(bands.mul(0.85)).mul(select(col.greaterThan(0.5), float(0.62), float(0.3))), 1)); Break(); }); d.addAssign(max(d.mul(0.23), m.r.mul(0.7))); }); });
    return out;
  });
  const M = mirror().toVar('seaMirror'), F = float(0.02).add(float(0.98).mul(float(1).sub(max(dot(N, V), 0)).pow(5))), mat = new THREE.MeshPhysicalNodeMaterial();
  mat.positionNode = positionLocal.add(lift(positionLocal.xz)).add(vec3(0, rippleAt(positionLocal.xz).z, 0)); mat.colorNode = mix(under().mul(float(1).sub(F)), color(0xf2f7f7), foam.mul(0.92)); mat.roughnessNode = mix(float(0.07), float(0.85), foam); mat.metalnessNode = float(0); mat.normalNode = normalize(cameraViewMatrix.mul(vec4(N, 0)).xyz); mat.specularIntensityNode = float(1).sub(max(M.a, foam.mul(0.8))); // morning glitter: a second, sharper wavelet layer catching a low sun behind the islands; clouds lie faintly in the swell
  const g1 = texture(small, at.mul(0.41).add(vec2(t.mul(0.045), t.mul(-0.03)))).rg.add(texture(small, at.mul(0.57).sub(vec2(t.mul(0.03), t.mul(0.05)))).rg).sub(0.996).mul(0.75), NG = normalize(vec3(S.x.negate().sub(g1.x), 1, S.y.negate().sub(g1.y))), HG = normalize(V.add(normalize(vec3(-0.62, 0.62, -0.5)))), spark = max(dot(NG, HG), 0).pow(900).mul(7).mul(smoothstep(0.47, 0.68, texture(small, at.mul(0.027).add(t.mul(0.006))).b));
  const R = reflect(V.negate(), normalize(vec3(S.x.mul(-0.5), 1, S.y.mul(-0.5)))), sky = R.xz.div(max(R.y, 0.15)).mul(0.11), cloud = smoothstep(0.38, 0.85, texture(small, sky.mul(0.55).add(t.mul(0.002))).b.mul(0.7).add(texture(small, sky.mul(1.6)).b.mul(0.3)));
  mat.emissiveNode = M.rgb.mul(F.mul(1.7).add(0.07)).add(vec3(1, 0.97, 0.92).mul(cloud).mul(F.mul(0.8).add(0.012)).mul(float(1).sub(M.a))).add(vec3(1, 0.93, 0.78).mul(spark).mul(float(1).sub(M.a))).mul(float(1).sub(foam)); mat.ior = 1.33;
  kit.disposables.push(mat); const mesh = kit.mesh(g, mat, { cast: false }); mesh.position.y = y; mesh.frustumCulled = false;
  let next = 0; const fish = Array.from({ length: KOI }, () => ({}));
  return { mesh, ripple(x, z, s = 1) { ripples.array[next].set(x, z, U.time.value, s); next = (next + 1) % RIPPLES; }, koi: koi.array, update() { Q.value = quality.level; } };
}

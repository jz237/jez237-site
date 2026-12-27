// The planet, for the one eruption the island view cannot hold. Unit: planet radius.
// State texture (equirectangular): crust heat, destroyed 0..1, ash column, wildfire.
import { FULLVS } from './common.wgsl.js';

const PC = /* wgsl */`
fn duv(n: vec3f) -> vec2f { return vec2f(atan2(n.z, n.x) / (2.0 * PI) + 0.5, clamp(acos(clamp(n.y, -1.0, 1.0)) / PI, 0.002, 0.998)); }
fn uvd(uv: vec2f) -> vec3f { let a = (uv.x - 0.5) * 2.0 * PI; let t = uv.y * PI; return vec3f(cos(a) * sin(t), cos(t), sin(a) * sin(t)); }
fn sq(x: f32) -> f32 { return x * x; }
`;
// ragged edge: the front does not run in a perfect circle
const WARP = /* wgsl */`
fn warp(n: vec3f) -> f32 { let a = textureSampleLevel(tNo, sR, n * 0.31 + 0.13, 0.0); let b = textureSampleLevel(tNo, sR, n * 1.1 + 0.4, 0.0); return (a.w - 0.5) * 0.34 + (b.z - 0.5) * 0.13; }
fn arc(n: vec3f) -> f32 { return acos(clamp(dot(n, U.pl[1].xyz), -1.0, 1.0)); }
`;

// The long afterwards. U.aft.x runs 0..1 over a logarithmic clock, from nine hours to a million years; everything here is a function of it, so time can be dragged both ways
const AFTER = /* wgsl */`
struct Aft { y: f32, veil: f32, cold: f32, heat: f32, sea: f32, kill: f32, grow: f32, ash: f32, city: f32 };
fn after() -> Aft {
  var a: Aft; let x = U.aft.x; let y = x * 9.0 - 3.0; a.y = y; a.city = 1.0; a.heat = 1.0; a.ash = 1.0; if (x <= 0.0) { return a; }
  a.veil = smoothstep(-2.8, -1.8, y) * (1.0 - smoothstep(0.2, 1.3, y)); a.cold = smoothstep(-1.5, 0.3, y) * (1.0 - smoothstep(1.4, 3.1, y)); a.heat = 1.0 - smoothstep(-2.6, 1.0, y); a.ash = 1.0 - smoothstep(-2.4, -0.8, y);
  a.sea = smoothstep(1.0, 3.0, y); a.kill = smoothstep(-2.2, -0.2, y); a.grow = smoothstep(1.9, 5.7, y); a.city = mix(1.0, 0.03, smoothstep(-2.2, -0.2, y)) + 0.30 * smoothstep(1.8, 4.8, y); return a;
}
// at one place: x ice cover, y plant cover, z sea back in the burnt basin (deepest parts first)
fn heal(a: Aft, n: vec3f, h: f32, burn: f32, into: f32, k: vec2f) -> vec3f {
  let lat = abs(n.y) + (k.x - 0.5) * 0.24 + max(h, 0.0) * 1.0; let edge = mix(0.93, 0.24, a.cold); let ice = smoothstep(edge, edge + 0.07, lat) * smoothstep(0.0, 0.05, a.cold);
  let far = burn * (0.22 + 0.42 * max(into, 0.0)) + (k.y - 0.5) * 0.55 + 0.15; let green = max(1.0 - a.kill, smoothstep(0.0, 0.22, a.grow * 1.45 - far)) * (1.0 - ice); return vec3f(ice, green, smoothstep(0.0, 0.10, a.sea * 1.3 - 0.20 + clamp(-h, 0.0, 0.2) * step(0.001, a.sea)));
}
`;

// once: height, moisture, city density, weather clouds
export const PMAP = PC + /* wgsl */`
fn n3(p: vec3f) -> f32 {
  let i = vec3i(floor(p)); let r = fract(p); let u = r * r * r * (r * (r * 6.0 - 15.0) + 10.0); var c: array<f32, 8>;
  for (var k = 0; k < 8; k++) { let o = vec3i(k & 1, (k >> 1) & 1, k >> 2); c[k] = dot(h3(vec3u(i + o + 1024)) * 2.0 - 1.0, r - vec3f(o)); }
  return mix(mix(mix(c[0], c[1], u.x), mix(c[2], c[3], u.x), u.y), mix(mix(c[4], c[5], u.x), mix(c[6], c[7], u.x), u.y), u.z);
}
fn fbm(p0: vec3f, o: i32) -> f32 { var p = p0; var a = 0.5; var s = 0.0; for (var i = 0; i < o; i++) { s += a * n3(p); p = p.yzx * 2.03 + 11.7; a *= 0.52; } return s; }
fn ridge(p0: vec3f, o: i32) -> f32 { var p = p0; var a = 0.5; var s = 0.0; for (var i = 0; i < o; i++) { s += a * (1.0 - abs(n3(p)) * 2.2); p = p.zxy * 2.1 + 5.3; a *= 0.5; } return s; }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let px = id.xy + vec2u(0u, u32(U.probe.z) * 16u); let dim = vec2f(textureDimensions(o2)); let n = uvd((vec2f(px) + 0.5) / dim);
  let w = vec3f(fbm(n * 1.7 + 3.1, 4), fbm(n * 1.7 + 17.3, 4), fbm(n * 1.7 + 31.9, 4));
  let base = fbm(n * 1.55 + w * 1.5 + SEED, 7) + fbm(n * 6.0 + 40.0, 5) * 0.16; let mt = max(ridge(n * 5.0 + w * 2.0, 6) - 0.62, 0.0);
  // the island sits in open sea, with coasts close enough to matter
  let th = acos(clamp(dot(n, VENT), -1.0, 1.0)); var h = (base - 0.035) * 1.9; h = mix(h, -0.12, smoothstep(0.17, 0.09, th));
  h = max(h, mix(-1.0, 0.05, smoothstep(0.014, 0.004, th + n3(n * 90.0) * 0.004))); h += mt * smoothstep(0.0, 0.10, h) * 0.55;
  let moist = clamp(0.5 + fbm(n * 2.6 + 60.0, 5) * 1.5 - 0.42 * exp(-sq((abs(n.y) - 0.42) / 0.13)), 0.0, 1.0);
  // people live on coasts and rivers, away from ice and high ground
  let coast = smoothstep(0.0, 0.006, h) * smoothstep(0.13, 0.015, h); let cl = smoothstep(0.03, 0.26, fbm(n * 4.3 + 80.0, 3)) + smoothstep(0.10, 0.32, fbm(n * 13.0 + 90.0, 3));
  let city = coast * clamp(cl, 0.0, 1.0) * smoothstep(0.93, 0.72, abs(n.y)) * smoothstep(0.12, 0.35, moist);
  // weather: warped bands with cyclones curling out of the mid latitudes
  let s = vec3f(n.x, n.y * 2.3, n.z); let q = vec3f(fbm(s * 2.1 + 5.0, 5), fbm(s * 2.1 + 25.0, 5), fbm(s * 2.1 + 45.0, 5));
  let cloud = clamp(fbm(s * 2.6 + q * 2.6, 7) * 2.3 + 0.16 + 0.22 * cos(n.y * 9.0) * 0.5, 0.0, 1.0);
  textureStore(o2, px, vec4f(h, moist, city, cloud));
}`;

export const PSIM = PC + WARP + /* wgsl */`
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let dim = vec2f(textureDimensions(oS)); let p = uvd((vec2f(id.xy) + 0.5) / dim); let t = U.pl[0].y; if (t <= 0.0) { textureStore(oS, id.xy, vec4f(0.0)); return; }
  let V = U.pl[1].xyz; let dt = U.wind.z; let F = U.pl[0].z; let live = U.pl[2].x; let th = arc(p); let tw = th + warp(p) * smoothstep(0.0, 0.35, F);
  // jet streams, drifting eddies, and the outrush behind the blast
  let east = normalize(cross(vec3f(0.0, 1.0, 0.0), p) + vec3f(1e-5, 0.0, 0.0)); let north = cross(p, east); let c = textureSampleLevel(tNo, sR, p * 0.45 + vec3f(0.0, t * 0.0016, 0.0), 0.0); let c2 = textureSampleLevel(tNo, sR, p * 1.5 - vec3f(t * 0.003, 0.0, 0.0), 0.0);
  var v = east * (0.012 * cos(3.0 * asin(p.y)) + (c.z - 0.5) * 0.075 + (c2.z - 0.5) * 0.045) + north * ((c.w - 0.5) * 0.075 + (c2.w - 0.5) * 0.045);
  let c3 = textureSampleLevel(tNo, sR, p * 3.1 + vec3f(t * 0.004), 0.0); v = v * (1.0 + 0.9 * smoothstep(0.05, -0.1, tw - F)) + (east * (c3.z - 0.5) + north * (c3.w - 0.5)) * 0.07;
  let away = normalize(p * dot(p, V) - V + 1e-5); v += away * 0.055 * live * smoothstep(F + 0.05, F * 0.5, tw);
  let q = textureSampleLevel(tS, sR, duv(normalize(p - v * dt)), 0.0); let o = textureLoad(tS, vec2i(id.xy), 0);
  let hit = smoothstep(0.018, -0.018, tw - F); let b = max(o.y, hit);
  var heat = max(o.x, hit * mix(1.12, 0.66, sat(tw / 1.55)) * step(o.y, 0.985) * step(0.0001, live)); heat = max(heat, 1.1 * smoothstep(0.11, 0.03, th) * U.pl[1].w);
  heat = max(0.0, heat - dt * (0.0018 * smoothstep(0.40, 0.70, heat) + 0.0060 * heat * heat));
  let band = smoothstep(0.03, -0.05, tw - F) * smoothstep(-0.45, -0.10, tw - F); let lump = smoothstep(0.43, 0.59, c.w * 0.35 + c2.z * 0.45 + c3.w * 0.20); var ash = q.z + dt * (band * 0.30 * live * lump + 0.55 * exp(-sq(th / 0.20)) * U.pl[1].w); ash = min(ash, 1.25) * exp(-dt * (0.003 + b * mix(0.030, 0.008, live)));
  // debris falling back from space sets forests alight ahead of the front
  let spot = textureSampleLevel(tNo, sR, p * 2.7, 0.0).y * 0.6 + textureSampleLevel(tNo, sR, p * 7.0, 0.0).x * 0.4; let lit = smoothstep(0.40, 0.0, tw - F) * smoothstep(0.50, 0.64, spot) * live * smoothstep(0.2, 0.5, F);
  let fire = max(o.w - dt * 0.022, lit) * (1.0 - b);
  // half floats: per-frame losses are smaller than one step near 1, so round at random (1/1024 where values pass 1) and keep the average right
  let rn = h3(vec3u(id.xy, u32(t * 977.0) + 13u)); heat = floor(heat * 1024.0 + rn.x) / 1024.0; ash = floor(ash * 1024.0 + rn.y) / 1024.0;
  textureStore(oS, id.xy, vec4f(heat, b, ash, floor(fire * 2048.0 + rn.z) / 2048.0));
}`;

// area-weighted sums, scaled to integers
export const PSTATS = PC + WARP + AFTER + /* wgsl */`
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = vec2f(textureDimensions(tS)); let uv = (vec2f(id.xy) + 0.5) / n; if (uv.y > 1.0) { return; } let s = textureLoad(tS, vec2i(id.xy), 0); let m = textureSampleLevel(tM, sL, uv, 0.0); let w = sin(uv.y * PI) * 4096.0; let A = after();
  atomicAdd(&st[0], u32(w)); atomicAdd(&st[1], u32(w * smoothstep(0.4, 0.6, s.y))); atomicAdd(&st[2], u32(w * smoothstep(0.10, 0.25, s.z)));
  atomicAdd(&st[3], u32(w * m.z)); atomicAdd(&st[4], u32(w * m.z * (1.0 - s.y) * smoothstep(0.75, 0.35, s.z * A.ash) * A.city));
  let p = uvd(uv); let H = heal(A, p, m.x, s.y, U.pl[0].z - arc(p) - warp(p), vec2f(textureSampleLevel(tNo, sR, p * 1.3, 0.0).z, textureSampleLevel(tNo, sR, p * 4.0, 0.0).w)); let land = step(0.0, m.x); let polar = smoothstep(0.90, 0.95, abs(p.y));
  atomicAdd(&st[5], u32(w * max(H.x, polar))); atomicAdd(&st[6], u32(w * land * min(H.y, select(1.0 - s.y, 1.0, A.grow > 0.0)) * (1.0 - polar))); atomicAdd(&st[7], u32(w * land * (1.0 - polar)));
}`;

export const PDRAW = FULLVS + PC + WARP + AFTER + /* wgsl */`
override STEPS: i32 = 60; override TAPS: i32 = 2;
struct PO { @location(0) c: vec4f, @builtin(frag_depth) z: f32 };
fn sph(o: vec3f, d: vec3f, r: f32) -> vec2f { let b = dot(o, d); let h = b * b - dot(o, o) + r * r; if (h < 0.0) { return vec2f(1e9, -1e9); } let s = sqrt(h); return vec2f(-b - s, -b + s); }
fn N(p: vec3f) -> vec4f { return textureSampleLevel(tNo, sR, p, 0.0); }
const AT = 0.075; const HR = 0.013; // atmosphere top and scale height, exaggerated to read from orbit
const BETA = vec3f(5.8, 13.5, 33.1) * 0.62;

fn stars(d: vec3f) -> vec3f {
  let gp = d * 260.0; let h = h3(bitcast<vec3u>(vec3i(floor(gp)) + 4096)); let f = fract(gp) - 0.5 - (h - 0.5) * 0.6; let bx = dot(d, normalize(vec3f(0.35, 0.80, -0.48))) * 3.0; let band = exp(-bx * bx); let mw = N(d * 0.8); let m2 = N(d * 2.6 + 0.3);
  let br = step(0.90 - band * 0.18, h.x) * (pow(h.y, 9.0) * 2.0 + 0.09 * h.y * h.y);
  return mix(vec3f(1.0, 0.78, 0.6), vec3f(0.68, 0.8, 1.0), h.z) * br * smoothstep(0.26, 0.05, length(f)) + mix(vec3f(0.020, 0.017, 0.022), vec3f(0.034, 0.026, 0.020), mw.w) * band * smoothstep(0.38, 0.8, mw.z * 0.6 + m2.z * 0.4) * (0.35 + m2.x);
}
// what sunlight is left after a slanted path through the air, for a point at height h over a surface tilted mu to the sun
fn sunAt(mu: f32, h: f32) -> vec3f { let m = 1.0 / (max(mu, 0.0) + 0.12 * exp(-max(mu, 0.0) * 9.0) + 0.02); return exp(-BETA * HR * exp(-max(h, 0.0) / HR) * m * 1.15) * smoothstep(-0.09 - h * 1.2, 0.05, mu + sqrt(max(2.0 * h, 0.0)) * 0.7); }

// rising column and its umbrella: x inside measure (1 at the core, 0 at the skin), y distance estimate
fn plume(th: f32, h: f32) -> vec2f {
  let P = U.pl[2]; if (P.w <= 0.001) { return vec2f(-9.0, 9.0); } let hp = P.y; let wp = P.z; let x = th / (wp + 0.01); let rs = 0.052 + 0.13 * sq(sat(h / (hp + 0.001))) + 0.05 * exp(-h / 0.018);
  let sag = hp * (1.0 - 0.38 * sq(sat(x))); let ry = hp * 0.42 + 0.004; let l = length(vec2f(x, (h - sag) / ry)); let stem = 1.0 - th / rs - 9.0 * max(h - hp, 0.0) / (hp + 0.01);
  return vec2f(max((1.0 - l) * 1.5, stem * 2.4 * P.w) - 1.5 * (1.0 - P.w), min(max(max(l - 1.0, 0.0) * ry * 0.75, max(th - wp, max(h - hp - ry, hp * 0.62 - ry - h))), max(max(th - rs, h - hp), 0.0) * 0.9));
}
// ash at p: x density, y distance to anything interesting. Noise pushes the cloud tops in and out, so they catch light and cast shade.
fn ashAt(p: vec3f, fine: bool) -> vec2f {
  let r = length(p); let n = p / r; let h = r - 1.0; var s = textureSampleLevel(tS, sR, duv(n), 0.0); if (U.aft.x > 0.0) { s.z *= after().ash; } let th = arc(n); let F = U.pl[0].z; let live = U.pl[2].x; let tw = th + warp(n) * smoothstep(0.0, 0.35, F);
  let wall = 0.060 * exp(-sq((tw - F + 0.045) / 0.042)) * live * smoothstep(0.03, 0.2, F); let load = sat((s.z - 0.16) * 0.95 + wall * 14.0); let top = 0.006 + 0.036 * load + wall; let pl = plume(th, h);
  let gap = max(min(h - top, pl.y), 0.0); let a1 = 1.0 - h / top; if (a1 <= 0.0 && pl.x <= 0.0) { return vec2f(0.0, gap); }
  let dr = vec3f(U.pl[0].y * 0.0022, 0.0, U.pl[0].y * 0.0012); let inP = pl.x > 0.0 && pl.x > a1 * load * 0.7;
  // the column's billows grow with it, so sample them in its own expanding frame
  var q = p * 1.15 + dr; if (inP) { let V = U.pl[1].xyz; let w = normalize(n - V * dot(n, V) + 1e-5); q = w * (th / (U.pl[2].z + 0.02)) * 0.46 + V * (h / (U.pl[2].y + 0.01)) * 0.20 - V * U.pl[0].y * 0.008 + 0.3; }
  var f = N(q).x * 0.50 + N(q * 2.7 + 0.17).y * 0.28; if (fine) { f += N(q * 6.9 - dr).y * 0.15 + N(q * 16.0).x * 0.07; } else { f += 0.11; }
  let e = (1.0 - f) * 1.30 - 0.12; if (inP) { return vec2f(smoothstep(0.0, 0.16, pl.x - e * 0.85) * 1.25, max(gap, (e * 0.85 - pl.x) * 0.045)); }
  return vec2f(smoothstep(0.0, 0.16, a1 - e + load * 0.34 - 0.10) * load, gap);
}

struct Sf { c: vec3f, e: vec3f };
fn ground(n: vec3f, rd: vec3f, t: f32, S: vec3f) -> Sf {
  var o: Sf; let uv = duv(n); let m = textureSampleLevel(tM, sR, uv, 0.0); var s = textureSampleLevel(tS, sR, uv, 0.0); let A = after(); let dust = s.z; s.x *= A.heat; s.w *= 1.0 - smoothstep(-3.0, -2.2, A.y) * step(0.0001, U.aft.x); s.z *= A.ash; let e = 1.6 / vec2f(textureDimensions(tM)); let F = U.pl[0].z; let live = U.pl[2].x; let th = arc(n); let wr = warp(n) * smoothstep(0.0, 0.35, F); let tw = th + wr;
  let ex = normalize(cross(vec3f(0.0, 1.0, 0.0), n) + vec3f(1e-5, 0.0, 0.0)); let ny = cross(n, ex); let cl = max(sqrt(1.0 - n.y * n.y), 0.1);
  let hx = max(textureSampleLevel(tM, sR, uv + vec2f(e.x / cl, 0.0), 0.0).x, 0.0) - max(textureSampleLevel(tM, sR, uv - vec2f(e.x / cl, 0.0), 0.0).x, 0.0); let hy = max(textureSampleLevel(tM, sR, uv - vec2f(0.0, e.y), 0.0).x, 0.0) - max(textureSampleLevel(tM, sR, uv + vec2f(0.0, e.y), 0.0).x, 0.0);
  let a = N(n * 2.3); let d1 = N(n * 7.0 + 0.2); let d2 = N(n * 19.0); let d3 = N(n * 47.0 + 0.6);
  let land = smoothstep(-0.002, 0.004, m.x + (d2.z - 0.5) * 0.012 + (d3.w - 0.5) * 0.008); let fine = (d2.w - 0.5) * 0.55 + (d3.z - 0.5) * 0.45;
  // east-west step matches the texture's mirrored longitude
  var nn = normalize(n + (ex * hx - ny * hy) * 3.4 * land + (ex * (d2.x - 0.5) + ny * (d3.x - 0.5)) * 0.10 * land); let mu = dot(n, S); let sun = U.sunc.rgb * sunAt(mu, 0.0);
  // ground cover by latitude, height and rain
  let lat = abs(n.y) + (a.z - 0.5) * 0.16 + max(m.x, 0.0) * 0.9; let dry = smoothstep(0.50, 0.16, m.y + (d1.z - 0.5) * 0.07 + (d2.z - 0.5) * 0.05);
  var g = mix(vec3f(0.035, 0.075, 0.022), vec3f(0.34, 0.24, 0.13), dry); g = mix(g, vec3f(0.115, 0.115, 0.065), smoothstep(0.52, 0.78, lat) * (1.0 - dry)); g = mix(g, vec3f(0.20, 0.17, 0.14), smoothstep(0.10, 0.22, m.x)); g *= 0.72 + 0.62 * d2.x + fine * 0.5; g = mix(g, vec3f(0.78, 0.82, 0.88), smoothstep(0.86, 0.95, lat + fine * 0.06));
  let shelf = smoothstep(-0.045, 0.0, m.x); var sea = mix(vec3f(0.004, 0.014, 0.036), vec3f(0.012, 0.060, 0.068), shelf * shelf * shelf); let ice = smoothstep(0.90, 0.95, abs(n.y) + (d1.x - 0.5) * 0.16); sea = mix(sea, vec3f(0.62, 0.70, 0.78), ice);
  // weather, blown away at the front, and its shadow
  let cu = duv(normalize(n + S * 0.006)); let hl = heal(A, n, m.x, s.y, F - tw, vec2f(N(n * 1.3).z, N(n * 4.0).w)); let clr = max(1.0 - smoothstep(0.12, -0.02, tw - F), smoothstep(0.3, 0.9, A.sea)); let wc = N(n * 5.0 + 0.3); let cm = m.w + (wc.y - 0.5) * 0.30 + (d2.y - 0.5) * 0.16; let cloud = smoothstep(0.34, 0.78, cm) * clr; let csh = smoothstep(0.46, 0.9, textureSampleLevel(tM, sR, cu, 0.0).w + (wc.y - 0.5) * 0.3) * clr;
  let ashS = exp(-s.z * 1.3 * smoothstep(-0.05, 0.3, mu)); let lit = sun * (1.0 - csh * 0.62) * ashS * mix(1.0, 0.13, A.veil); var burn = s.y;
  // dead ground, then whatever has crept back over it; old lava stays dark longest
  let soil = mix(vec3f(0.115, 0.092, 0.070), vec3f(0.050, 0.046, 0.044), s.y) * (0.65 + 0.7 * d2.x + fine * 0.4); g = mix(soil, g, hl.y * (1.0 - 0.55 * s.y * smoothstep(0.42, 0.62, d1.w * 0.6 + d2.z * 0.4))); var alb = mix(sea, g, land); burn *= 1.0 - max(mix(hl.z, 0.0, land), land * smoothstep(0.0, 0.05, A.grow)); alb = mix(alb, vec3f(0.022, 0.018, 0.016) * (0.6 + d2.x), burn); alb = mix(alb, vec3f(0.17, 0.15, 0.135), sat((s.z + dust * (1.0 - A.ash) * (1.0 - A.sea)) * 0.55) * (1.0 - burn) * 0.6 * mix(1.0, land, 1.0 - A.ash)); alb = mix(alb, mix(vec3f(0.60, 0.66, 0.73), vec3f(0.76, 0.80, 0.85), land) * (0.80 + 0.30 * d2.x) * mix(1.0, 0.72, A.veil), hl.x * (1.0 - burn * 0.6 * A.heat)); burn = max(burn, hl.x); // ice hides the sun's glint too // ash fall greys what survives
  let amb = vec3f(0.055, 0.085, 0.15) * smoothstep(-0.12, 0.35, mu) + vec3f(0.0009, 0.0012, 0.0022); var c = alb * (lit * max(dot(nn, S), 0.0) + amb * U.sunc.w);
  // sun on water
  let wv = normalize(n + (d3.xyz - 0.5) * 0.045 + (d2.zxy - 0.5) * 0.03); let H = normalize(S - rd); let nh = max(dot(wv, H), 0.0); let fr = 0.02 + 0.98 * pow(1.0 - max(dot(n, -rd), 0.0), 5.0); c += lit * (1.0 - land) * (1.0 - ice) * (1.0 - burn) * (pow(nh, 260.0) * 2.4 + pow(nh, 34.0) * 0.10) * (0.25 + fr) * step(0.0, mu);
  // the wave outruns the fire across open sea
  let tz = tw - F - 0.075 - 0.05 * smoothstep(0.2, 1.4, F); let wave = (exp(-sq(tz / 0.007)) + 0.40 * exp(-sq((tz + 0.026) / 0.006)) + 0.22 * exp(-sq((tz + 0.048) / 0.006))) * smoothstep(0.03, 0.15, F) * live * (1.0 - burn); c = mix(c, vec3f(0.62, 0.72, 0.78) * (lit * max(mu, 0.0) * 0.5 + amb * 0.6 + 0.0008), sat(wave * (0.45 + d2.x)) * (1.0 - land)); c *= 1.0 - 0.5 * land * sat(wave);
  let cw = vec3f(0.80, 0.82, 0.86) * (sun * ashS * max(mu * 0.85 + 0.10, 0.0) * 0.55 + amb * 1.5); c = mix(c, cw, cloud * 0.92);
  // soot and dust shut the sky from pole to pole
  if (A.veil > 0.0) { let vs = N(vec3f(n.x, n.y * 2.2, n.z) * 1.1 + 0.4); let vt = N(vec3f(n.x, n.y * 1.8, n.z) * 3.1 + vs.xyz * 0.35); let vk = smoothstep(0.30, 0.62, vs.w * 0.6 + vt.z * 0.4); c = mix(c, vec3f(0.215, 0.172, 0.138) * (0.45 + 0.85 * vk) * (sun * max(mu * 0.8 + 0.12, 0.0) * 0.42 + amb * 0.7), A.veil * (0.62 + 0.33 * vk)); }
  // molten crust: plates darken first, the seams between them stay open
  let k1 = 1.0 - abs(d1.z * 2.0 - 1.0) * 2.4; let k2 = 1.0 - abs(d2.w * 2.0 - 1.0) * 2.2; let k3 = 1.0 - abs(N(n * 3.1 + d1.xyz * 0.05).w * 2.0 - 1.0) * 5.0; let crack = max(max(k1 * 0.85, k2 * 0.72), k3) + (d3.x - 0.5) * 0.35; let wet = 1.0 - 0.22 * (1.0 - land);
  let T = pow(max(s.x, 0.0), 0.6) * (0.28 + 1.0 * sat(crack)) * wet; var em = bb(min(T, 1.05)) * smoothstep(0.02, 0.25, s.x) * 0.75; let pit = smoothstep(0.075, 0.02, th + (d1.x - 0.5) * 0.03) * U.pl[1].w * smoothstep(0.0, 0.04, F); em += bb(0.55 + 0.45 * sat(crack)) * pit * 1.3;
  em += vec3f(1.0, 0.27, 0.045) * s.w * land * (smoothstep(0.50, 0.74, d3.y) * 2.0 + smoothstep(0.55, 0.85, d2.y) * 0.5) * 0.8;
  em += vec3f(1.0, 0.55, 0.22) * exp(-sq((tw - F) / 0.011)) * live * 3.2 * smoothstep(0.02, 0.1, F);
  // city lights
  let night = smoothstep(0.03, -0.12, mu); let gl = h3(vec3u(bitcast<vec3u>(vec3i(floor(n * 330.0))) + 7777u)); let pt = step(1.0 - m.z * 0.62, gl.x) * (0.35 + gl.y); em += vec3f(1.0, 0.66, 0.32) * (pt * 0.75 + m.z * m.z * 0.11) * night * (1.0 - burn) * smoothstep(0.75, 0.35, s.z) * (1.0 - cloud * 0.75) * land * step(gl.z, A.city * 1.01) * (1.0 - A.veil * 0.6) * (1.0 - s.y);
  o.c = c; o.e = em * mix(1.0, 0.30, cloud) * (1.0 - 0.72 * A.veil); return o;
}

@fragment fn fs(i: FV) -> PO {
  var o: PO; let ro = U.cam.xyz; let rd = raydir(i.uv); let S = U.sun.xyz; let gh = sph(ro, rd, 1.0); let hit = gh.x > 0.0 && gh.x < 1e8; let jt = ign(i.pos.xy, fract(U.wind.w * 0.618) * 64.0);
  var col = vec3f(0.0); var tmax = 1e8; o.z = 0.0;
  if (hit) { tmax = gh.x; let p = ro + rd * gh.x; let q = U.vp * vec4f(p, 1.0); o.z = q.z / q.w; let g = ground(normalize(p), rd, gh.x, S); col = g.c + g.e; }
  else { let sd = dot(rd, S); col = stars(rd) + U.sunc.rgb * (smoothstep(0.99988, 0.99994, sd) * 60.0 + 0.0016 * pow(sat(sd), 900.0) * 60.0); }

  // ash and ejecta
  let sh = sph(ro, rd, 1.0 + max(0.075, U.pl[2].y * 1.4 * step(0.001, U.pl[2].w)) ); var T = 1.0; var acc = vec3f(0.0);
  if (sh.y > 0.0 && U.pl[0].z > 0.0) {
    var t = max(sh.x, 0.0); let te = min(sh.y, tmax); let mn = 0.0026 * max(0.6, 84.0 / f32(STEPS)); t += jt * mn; let F = U.pl[0].z; let live = U.pl[2].x;
    for (var k = 0; k < STEPS; k++) {
      if (t > te || T < 0.012) { break; } let p = ro + rd * t; let a = ashAt(p, true); if (a.x <= 0.002) { t += clamp(a.y * 0.75, mn * (1.0 + 0.02 * f32(k)), 0.09) * (0.9 + 0.2 * jt); continue; }
      let r = length(p); let n = p / r; let h = r - 1.0; let mu = dot(n, S); let ds = mn * (1.0 + 0.7 * jt); var od = 0.0;
      for (var j = 0; j < TAPS; j++) { let l = 0.006 * f32(1 + j * 2 + j * j); od += ashAt(p + S * l, false).x * l * 1.2; }
      let s = textureSampleLevel(tS, sR, duv(n), 0.0); let th = arc(n); let tw = th + warp(n) * smoothstep(0.0, 0.35, F); let sv = exp(-od * 150.0) * 0.80 + exp(-od * 26.0) * 0.20;
      let c0 = dot(rd, S); let ph = 0.62 + 0.5 * hgp(c0, 0.55) * 4.0; let dust = mix(vec3f(0.105, 0.082, 0.068), vec3f(0.56, 0.51, 0.47), sat(h * 8.0 - 0.14)) * (0.55 + 0.95 * smoothstep(0.35, 0.65, N(n * 1.9 + 0.4).w * 0.6 + N(n * 6.0 + 0.1).z * 0.4));
      var L = U.sunc.rgb * sunAt(mu, h) * sv * ph * 0.36 + vec3f(0.06, 0.085, 0.14) * U.sunc.w * smoothstep(-0.15, 0.4, mu) * (0.4 + 6.0 * h) + 0.0012;
      // lit from beneath by whatever is burning
      let front = exp(-sq((tw - F + 0.012) / 0.030)) * live; let gl = bb(min(0.35 + s.x * 0.62, 1.0)) * sat(s.x * 1.5); L += gl * exp(-h / 0.0075) * 0.9 + vec3f(1.0, 0.34, 0.07) * front * exp(-h / 0.012) * 5.0;
      let core = exp(-sq(th / 0.055)) * exp(-h / (0.02 + U.pl[2].y * 0.24)) * U.pl[1].w; L += vec3f(1.0, 0.42, 0.10) * core * 7.0;
      // lightning, brief and local
      let cell = floor(n * 13.0); let tk = floor(U.cam.w * 7.0); let hz = h3(bitcast<vec3u>(vec3i(cell) + 512) + vec3u(u32(tk) * 131u)); if (hz.x > 0.985 && FLASHY > 0.5) { let cc = (cell + 0.5) / 13.0; L += vec3f(0.50, 0.62, 1.0) * sq(sq(sat(1.0 - length(n - cc) * 27.0))) * 26.0 * live * hz.y * smoothstep(0.03, -0.1, tw - F); }
      let tr = exp(-a.x * 150.0 * ds); acc += T * (1.0 - tr) * L * dust; T *= tr; t += ds;
    }
  }
  col = col * T + acc; let A = after();

  // air: single scattering through the shell, over the ash
  let as_ = sph(ro, rd, 1.0 + AT);
  if (as_.y > 0.0) {
    let t0 = max(as_.x, 0.0); let t1 = min(as_.y, tmax); let nS = 14; let ds = (t1 - t0) / f32(nS); var tr = vec3f(1.0); var sc = vec3f(0.0); let c0 = dot(rd, S); let ph = 0.0597 * (1.0 + c0 * c0); let mi = hgp(c0, 0.76);
    for (var k = 0; k < nS; k++) {
      let p = ro + rd * (t0 + (f32(k) + jt) * ds); let r = length(p); let n = p / r; let h = max(r - 1.0, 0.0); let de = exp(-h / HR); var s = textureSampleLevel(tS, sR, duv(n), 0.0); if (U.aft.x > 0.0) { s = vec4f(s.x * A.heat, s.y * (1.0 - max(A.sea, A.cold)), max(s.z * A.ash, A.veil * 1.1), s.w); } let haze = sat(s.z * 0.5) * exp(-h / 0.02) * 0.45;
      let BS = BETA * mix(vec3f(1.0), vec3f(0.42, 0.26, 0.17), sat(s.z * 0.9 + s.y * 0.92)); let ex_ = (BS * de + vec3f(1.1, 1.3, 1.5) * haze * 0.55) * ds; let sl = U.sunc.rgb * sunAt(dot(n, S), h) * mix(vec3f(1.0), vec3f(1.0, 0.62, 0.36), haze); sc += tr * ds * sl * (BS * de * ph + vec3f(0.62, 0.42, 0.27) * (haze * 0.40 + de * 0.30) * (mi * 0.7 + 0.03)) * 2.6;
      sc += tr * ds * bb(0.35 + 0.5 * s.x) * s.x * de * 0.35; tr *= exp(-ex_);
    }
    col = col * tr + sc;
    // pressure wave squeezing the upper air
    if (U.pl[2].x > 0.01) { let pm = normalize(ro + rd * min(max(-dot(ro, rd), t0), t1)); let tw = arc(pm) + warp(pm) * 0.4; col += vec3f(0.55, 0.72, 1.0) * exp(-sq((tw - U.pl[0].z - 0.12) / 0.026)) * 0.10 * U.pl[2].x * smoothstep(-0.2, 0.3, dot(pm, S)) * smoothstep(0.05, 0.2, U.pl[0].z); }
  }
  o.c = vec4f(max(col, vec3f(0.0)), 1.0); return o;
}`;

// chunks of crust on ballistic arcs: closed-form, so nothing to store
export const PDEBRIS = /* wgsl */`
struct DV { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) c: vec3f };
fn at(V: vec3f, W: vec3f, rg: f32, ap: f32, s: f32) -> vec3f { let a = rg * s; return (V * cos(a) + W * sin(a)) * (1.0 + 4.0 * ap * s * (1.0 - s)); }
@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> DV {
  var o: DV; o.pos = vec4f(0.0, 0.0, -1.0, 1.0); let r = h3(vec3u(k, 77u, 5u)); let q = h3(vec3u(k, 901u, 9u)); let rg = mix(0.10, 1.62, pow(r.x, 0.8)); let T = 3.5 + rg * 8.0; let t0 = pow(q.x, 1.6) * 15.0; let s = (U.pl[0].y - t0) / T; if (s < 0.0 || s > 1.10) { return o; }
  let V = U.pl[1].xyz; let X = normalize(cross(V, vec3f(0.31, 0.9, 0.2))); let Y = cross(V, X); let a = r.y * 2.0 * PI; let W = X * cos(a) + Y * sin(a); let ap = rg * mix(0.10, 0.30, r.z) + 0.02;
  let hd = min(s, 1.0); let p = at(V, W, rg, ap, hd); let p1 = at(V, W, rg, ap, max(hd - 0.022, 0.0)); let hc = U.vp * vec4f(p, 1.0); let h1 = U.vp * vec4f(p1, 1.0); if (hc.w < 0.05 || h1.w < 0.05) { return o; }
  let asp = U.res.xy * 0.5; let s0 = hc.xy / hc.w * asp; let s1 = h1.xy / h1.w * asp; var d = s0 - s1; let l = length(d); d = select(vec2f(1.0, 0.0), d / max(l, 1e-4), l > 0.01);
  let v = vec2f(select(-1.0, 1.0, i == 1u || i == 2u || i == 4u), select(-1.0, 1.0, i == 2u || i == 4u || i == 5u)); let boom = smoothstep(1.0, 1.02, s) * smoothstep(1.10, 1.02, s); let w = max(U.res.y * 0.0026 / hc.w * (0.5 + 1.8 * q.y * q.y * q.y), 0.8) * (1.0 + boom * 0.9); let hl = l * 0.5 * (1.0 - boom) + w; let c = (s0 + s1) * 0.5 * (1.0 - boom) + s0 * boom + d * v.x * hl + vec2f(-d.y, d.x) * v.y * w;
  let glow = 0.34 + 0.55 * exp(-s * 5.0) + 0.55 * smoothstep(0.84, 1.0, s) + boom * 0.3; o.c = bb(glow) * (0.35 + q.z) * mix(1.0, 0.8, boom) * smoothstep(0.0, 0.02, s);
  o.pos = vec4f(c / asp, hc.z / (hc.w - 0.02), 1.0); o.uv = v; return o;
}
@fragment fn fs(i: DV) -> @location(0) vec4f { let r = dot(i.uv, i.uv); let k = max(0.0, 1.0 - r); return vec4f(i.c * k * k * 1.5, 0.0); }`;

import { WORLDH, TERRAIN2 } from './worlds.wgsl.js';

// ===================== one-time bakes =====================
export const NOISE3 = /* wgsl */`
fn pn(p: vec3f, f: i32) -> f32 {
  let q = p * f32(f); let i = vec3i(floor(q)); let r = fract(q); let u = r * r * r * (r * (r * 6.0 - 15.0) + 10.0);
  var c: array<f32, 8>;
  for (var k = 0; k < 8; k++) {
    let o = vec3i(k & 1, (k >> 1) & 1, k >> 2);
    let g = h3(vec3u((i + o + f) % f) + vec3u(u32(f) * 37u)) * 2.0 - 1.0;
    c[k] = dot(g, r - vec3f(o));
  }
  return mix(mix(mix(c[0], c[1], u.x), mix(c[2], c[3], u.x), u.y), mix(mix(c[4], c[5], u.x), mix(c[6], c[7], u.x), u.y), u.z);
}
fn wo(p: vec3f, f: i32) -> f32 {
  let q = p * f32(f); let i = vec3i(floor(q)); let r = fract(q); var m = 9.0;
  for (var x = -1; x <= 1; x++) { for (var y = -1; y <= 1; y++) { for (var z = -1; z <= 1; z++) {
    let o = vec3i(x, y, z); let g = h3(vec3u((i + o + f) % f) + vec3u(u32(f) * 91u));
    let d = vec3f(o) + g - r; m = min(m, dot(d, d));
  } } }
  return 1.0 - sat(sqrt(m));
}
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let p = (vec3f(id) + 0.5) / vec3f(textureDimensions(o3));
  let w1 = wo(p, 4) * 0.55 + wo(p, 8) * 0.3 + wo(p, 16) * 0.15;
  let w2 = wo(p, 10) * 0.5 + wo(p, 20) * 0.32 + wo(p, 36) * 0.18;
  let f = pn(p, 4) * 0.5 + pn(p, 8) * 0.27 + pn(p, 16) * 0.14 + pn(p, 32) * 0.08;
  let f2 = pn(p + 0.37, 3) * 0.6 + pn(p, 6) * 0.3 + pn(p, 13) * 0.15;
  textureStore(o3, id, vec4f(sat(w1 * 1.25 - 0.1), sat(w2 * 1.25 - 0.1), sat(f * 1.1 + 0.5), sat(f2 * 1.1 + 0.5)));
}`;

// tileable rock detail: normal.xy, height, crack distance
export const DETAIL = /* wgsl */`
fn tn(p: vec2f, f: i32) -> f32 {
  let q = p * f32(f); let i = vec2i(floor(q)); let r = fract(q); let u = r * r * r * (r * (r * 6.0 - 15.0) + 10.0);
  var c: array<f32, 4>;
  for (var k = 0; k < 4; k++) { let o = vec2i(k & 1, k >> 1); let g = h3(vec3u(vec2u((i + o + f) % f), u32(f) * 13u)).xy * 2.0 - 1.0; c[k] = dot(g, r - vec2f(o)); }
  return mix(mix(c[0], c[1], u.x), mix(c[2], c[3], u.x), u.y);
}
fn vor(p: vec2f, f: i32) -> vec2f {
  let q = p * f32(f); let i = vec2i(floor(q)); let r = fract(q); var a = 9.0; var b = 9.0;
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) {
    let o = vec2i(x, y); let g = h3(vec3u(vec2u((i + o + f) % f), u32(f) * 5u)).xy; let d = length(vec2f(o) + g - r);
    if (d < a) { b = a; a = d; } else if (d < b) { b = d; }
  } }
  return vec2f(a, b - a);
}
fn hh(p: vec2f) -> f32 {
  let w = p + vec2f(tn(p, 5), tn(p + 0.31, 5)) * 0.05;
  var h = 0.0; var a = 0.5; var f = 4;
  for (var k = 0; k < 6; k++) { h += a * (1.0 - 2.2 * abs(tn(w, f))); a *= 0.52; f *= 2; }
  let v = vor(w, 14); let v2 = vor(w, 37);
  return h * 0.42 + sat(v.y * 2.2) * 0.16 + sat(v2.y * 2.0) * 0.08 - v2.x * 0.05;
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = f32(textureDimensions(o2).x); let p = (vec2f(id.xy) + 0.5) / n; let e = 1.0 / n;
  let h = hh(p); let g = vec2f(hh(p + vec2f(e, 0)) - h, hh(p + vec2f(0, e)) - h) / e * 0.045;
  let w = p + vec2f(tn(p, 7), tn(p + 0.17, 7)) * 0.07;
  let c1 = vor(w, 9).y; let c2 = vor(w + 0.13, 23).y;
  let crack = sat(min(c1 * 1.6, 0.25 + c2 * 1.5) + tn(p, 48) * 0.12);
  textureStore(o2, id.xy, vec4f(clamp(-g, vec2f(-1), vec2f(1)) * 0.5 + 0.5, sat(h), crack));
}`;

export const MIP = (fmt) => /* wgsl */`
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let d = vec2i(textureDimensions(src)); let p = vec2i(id.xy) * 2;
  let a = textureLoad(src, min(p, d - 1), 0) + textureLoad(src, min(p + vec2i(1, 0), d - 1), 0)
        + textureLoad(src, min(p + vec2i(0, 1), d - 1), 0) + textureLoad(src, min(p + vec2i(1, 1), d - 1), 0);
  textureStore(dst, id.xy, a * 0.25);
}`;

// ===================== the island =====================
export const TERRAIN = WORLDH + TERRAIN2 + /* wgsl */`
const TOWN = TOWNC;
fn pcone(p: vec2f, c: vec2f, r: f32, h: f32) -> f32 {
  let d = length(p - c) + gn(p * 5.0) * 0.05; return h * max(0.0, 1.0 - d / r) - h * 0.55 * smoothstep(r * 0.32, 0.0, d);
}
fn base(p: vec2f) -> f32 {
  let r0 = length(p);
  let w = vec2f(gn(p * 0.33 + 1.7), gn(p * 0.33 + 9.2)) * 1.1 * smoothstep(0.6, 3.0, r0)
        + vec2f(gn(p * 1.3 + 4.1), gn(p * 1.3 + 2.9)) * 0.16 * smoothstep(0.5, 1.5, r0);
  let r = length(p + w);
  var h = 2.9 * exp(-r / 2.0) - 0.2;
  h += gn(p * 0.5 + 3.3) * 0.34 * smoothstep(1.3, 3.6, r0);
  h += pcone(p, vec2f(-2.6, 1.7), 0.62, 0.34) + pcone(p, vec2f(1.9, -2.7), 0.7, 0.4) + pcone(p, vec2f(-1.5, 3.4), 0.42, 0.22);
  h -= smoothstep(4.4, 7.6, r0) * 1.1;
  return h;
}
fn ero(p: vec2f, dir: vec2f) -> vec3f {
  let ip = vec2i(floor(p)); let fp = fract(p); var va = vec3f(0.0); var wt = 0.0;
  for (var i = -2; i <= 1; i++) { for (var j = -2; j <= 1; j++) {
    let o = vec2i(i, j); let h = h2i(ip - o, 31u).xy * 0.5; let pp = fp + vec2f(o) - h;
    let w = exp(-dot(pp, pp) * 2.0); let m = dot(pp, dir) * 2.0 * PI; wt += w;
    va += vec3f(cos(m), -sin(m) * dir) * w;
  } }
  return va / wt;
}
fn height(p: vec2f) -> f32 {
  let e = 0.012; let b = base(p);
  let g = vec2f(base(p + vec2f(e, 0)) - b, base(p + vec2f(0, e)) - b) / e; let sl = length(g);
  let dir = vec2f(-g.y, g.x) / max(sl, 1e-3) * min(1.0, sl * 2.5);
  var h = vec3f(0.0); var a = 0.55; var f = 1.0;
  for (var k = 0; k < 6; k++) {
    let q = ero(p * f * 1.9 + f32(k) * 3.7, dir + vec2f(-h.z, h.y) * 0.55);
    h += q * vec3f(1.0, f, f) * a; a *= 0.5; f *= 1.9;
  }
  let r = length(p);
  let amp = 0.34 * smoothstep(0.02, 0.6, sl) * smoothstep(0.3, 1.0, r) * smoothstep(-0.25, 0.25, b);
  return b + (h.x - 0.25) * amp + gn(p * 9.0) * 0.012 + gn(p * 21.0) * 0.006;
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = vec2f(textureDimensions(oA)); let p = ((vec2f(id.xy) + 0.5) / n - 0.5) * L;
  if (WORLD > 0) { var g = vec2f(0.0); if (WORLD == 1) { g.x = seabed(p); } else if (WORLD == 2) { g = ioGround(p); } else { g = marsGround(p); } textureStore(oA, id.xy, vec4f(g.x, g.y, select(0.0, 1.05, g.y > 0.0), 0.0)); textureStore(oB, id.xy, vec4f(0.0)); textureStore(oO, id.xy, vec4f(g.x, 0.0, 0.0, 0.0)); return; }
  var h = height(p);
  let r = length(p); let an = p / max(r, 1e-4);
  let rc = 0.35 * (1.0 + gn(an * 1.6 + 5.0) * 0.3 + gn(p * 7.0) * 0.12);
  let rim = 2.24 + gn(an * 2.2 + 11.0) * 0.12;
  let notch = 0.24 * smoothstep(0.86, 0.99, dot(an, normalize(vec2f(0.42, 0.9)))) + 0.17 * smoothstep(0.9, 0.99, dot(an, normalize(vec2f(-0.75, 0.62))));
  let rimh = rim + 0.03 - notch * smoothstep(0.75, 0.3, r);
  let inside = rimh - 0.34 * (1.0 - pow(min(r / rc, 1.0), 2.6));
  h = mix(min(h, inside + smoothstep(rc, rc + 0.05, r) * 9.0), h, smoothstep(rc * 0.95, rc * 1.25, r));
  h -= notch * smoothstep(0.62, 0.34, r) * smoothstep(rc * 0.8, rc * 1.15, r) * 0.8;
  // harbour shelf for the town
  let td = length((p - TOWN) * vec2f(1.0, 1.15)) + gn(p * 2.0) * 0.18;
  // it falls gently to the water, so the streets look down on the harbour
  let ts = dot(p - TOWN, normalize(TOWN)); let shelf = 0.045 + max(0.0, -ts) * 0.09 - 0.083 * max(ts, 0.0) + gn(p * 4.0) * 0.012 * smoothstep(0.42, 0.15, ts);
  h = mix(h, shelf, smoothstep(0.85, 0.45, td));
  let lake = 2.055;
  let d = select(0.0, max(0.0, lake - h), r < rc * 1.02);
  textureStore(oA, id.xy, vec4f(h, d, select(0.0, 1.05, d > 0.0), 0.0));
  textureStore(oB, id.xy, vec4f(0.0)); textureStore(oO, id.xy, vec4f(h, 0.0, 0.0, 0.0));
}`;

// ===================== lava: viscous, cooling, terrain-building =====================
const LAVA_COMMON = /* wgsl */`
const NB = array<vec2i, 8>(vec2i(1,0), vec2i(-1,0), vec2i(0,1), vec2i(0,-1), vec2i(1,1), vec2i(-1,1), vec2i(1,-1), vec2i(-1,-1));
fn wt(k: i32) -> f32 { return select(0.55, 1.0, k < 4); }
fn mob(T: f32) -> f32 { let m = smoothstep(0.36, 0.98, T); return m * m; }
fn yl(T: f32) -> f32 { return mix(0.005, 0.0002, mob(T)); }
// solids settling out of the mud, km per second. m: depth, solids, velocity
fn settle(m: vec4f) -> f32 { return m.y * 0.10 * smoothstep(0.10, 0.012, length(m.zw)); }
`;
export const LAVA_K = LAVA_COMMON + /* wgsl */`
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec2i(id.xy); let n = vec2i(textureDimensions(tA)); let s = textureLoad(tA, c, 0);
  var k = 0.0;
  if (s.y > 1e-5) {
    var sum = 0.0; let y = yl(s.z);
    for (var i = 0; i < 8; i++) {
      let q = clamp(c + NB[i], vec2i(0), n - 1); let t = textureLoad(tA, q, 0);
      sum += max(0.0, s.x + s.y - t.x - t.y - y) * wt(i);
    }
    if (sum > 0.0) {
      let m = min(mob(s.z) * 0.13 * U.misc.x * U.wind.z * 60.0, 0.26) * (s.y / (s.y + 0.004));
      k = m * min(1.0, s.y * 0.62 / (sum * m + 1e-9));
    }
  }
  textureStore(oK, c, vec4f(k, 0.0, 0.0, 0.0));
}`;
export const LAVA_STEP = LAVA_COMMON + /* wgsl */`
fn plume(xz: vec2f) -> f32 { return textureSampleLevel(tLV, sL, vec3f(xz.x / BX + 0.5, 0.45, xz.y / BX + 0.5), 0.0).y; }
// ash that rain can carry off, per second: it goes from steep ground first
fn wash(slope: f32) -> f32 { return U.mouse.w * (0.010 + 0.13 * smoothstep(0.10, 0.55, slope)); }
fn q11(x: f32, r: f32) -> f32 { return min(floor(clamp(x, 0.0, 1.0) * 2048.0 + r) / 2048.0, 1.0); }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec2i(id.xy); let n = vec2i(textureDimensions(tA)); let s = textureLoad(tA, c, 0); let B = textureLoad(tB, c, 0);
  let p = ((vec2f(id.xy) + 0.5) / vec2f(n) - 0.5) * L; let dt = U.wind.z / U.mouse.z; let first = U.wind.w;
  let mud = textureSampleLevel(tW, sL, huv(p), 0.0); let k = textureLoad(tK, c, 0).x; let y = yl(s.z); let cell = L / f32(n.x); var slump = 0.0;
  var ou = 0.0; var inn = 0.0; var heat = 0.0; var flow = vec2f(0.0); var nearHot = 0.0; var nf = 0.0; var nt = -1.0;
  for (var i = 0; i < 8; i++) {
    let q = clamp(c + NB[i], vec2i(0), n - 1); let t = textureLoad(tA, q, 0); let kn = textureLoad(tK, q, 0).x;
    let dsurf = s.x + s.y - t.x - t.y; let dir = normalize(vec2f(NB[i]));
    let o = max(0.0, dsurf - y) * wt(i) * k; let a = max(0.0, -dsurf - yl(t.z)) * wt(i) * kn;
    ou += o; inn += a; heat += a * t.z; flow += dir * (o - a);
    nearHot = max(nearHot, step(0.002, t.y) * t.z); nf = max(nf, t.w); nt = max(nt, t.x + t.y);
    // while the summit falls in, rock steeper than it can stand slides to the lower cell. Both cells judge the pair at its midpoint, so none is lost
    if (U.bld.y > 0.0) { let m = p + vec2f(NB[i]) * cell * 0.5; let dh = s.x - t.x; let lim = cell * select(1.414, 1.0, i < 4) * (0.56 + 0.35 * gn(m * 4.0 + 7.0)); slump += sign(dh) * max(abs(dh) - lim, 0.0) * smoothstep(3.0, 2.6, length(m)) * min(0.05, dt * 5.0); }
    if (U.coll.x > 0.0) {
      let m = p + vec2f(NB[i]) * cell * 0.5; let rk = 1.0 - smoothstep(U.coll.y * 1.10, U.coll.y * 1.45, length(m)); let dh = s.x - t.x;
      if (rk > 0.0) { let lim = cell * select(1.414, 1.0, i < 4) * (0.70 + 1.1 * smoothstep(-0.05, 0.30, gn(m * 1.9 + 7.0))); slump += sign(dh) * max(abs(dh) - lim, 0.0) * rk * min(0.05, dt * 12.0); }
    }
  }
  var h = s.x - slump; var T = s.z; var fresh = s.w;
  let keep = max(s.y - ou, 0.0); var d = keep + inn;
  if (d > 1e-7) { T = (keep * s.z + heat) / d; }
  // magma supply
  for (var i = 0; i < 8; i++) {
    let v = U.vents[i];
    if (v.z > 0.0) { let e = length(p - v.xy) / v.w; let g = exp(-e * e) * v.z * dt; if (g > 1e-7) { T = (T * d + 1.12 * g) / (d + g); d += g; T = max(T, 1.02 * exp(-e * e * 0.7)); } }
  }
  // spatter landing from ballistic particles
  let sp = f32(atomicLoad(&acc[id.y * u32(n.x) + id.x])) * 1e-5;
  if (sp > 0.0 && U.brush.w >= 0.0) { atomicStore(&acc[id.y * u32(n.x) + id.x], 0u); T = (T * d + sp * 0.95) / (d + sp); d += sp; }
  // sculpting
  if (U.brush.y > 0.0 && U.brush.z > 0.0 && pick.w > 0.0) {
    let e = length(p - pick.xz) / U.brush.y; let g = exp(-e * e * 2.0) * U.brush.z * dt;
    if (U.brush.x < 0.5) { h += g; } else if (U.brush.x < 1.5) { h -= g; }
    else if (U.brush.x < 2.5) { T = (T * d + 1.12 * g) / (d + g); d += g; }
    else { T = max(0.0, T - g * 26.0); }
  }
  // caldera collapse
  if (U.coll.x > 0.0) {
    let r = length(p) * (1.0 + gn(normalize(p + 1e-4) * 1.7 + 3.0) * 0.45) + gn(p * 3.0) * 0.13 + gn(p * 9.0) * 0.04; let fault = smoothstep(U.coll.y, U.coll.y * 0.80, r);
    let floorh = 0.72 + gn(p * 2.3) * 0.16 + gn(p * 8.0) * 0.05 + 0.26 * smoothstep(0.72, 0.78, r) + 0.24 * smoothstep(0.92, 0.98, r); // two slumped terraces under the wall
    let drop = min(max(h - floorh, 0.0), U.coll.x * dt * (0.8 + 0.4 * gn(p * 5.0)) * fault);
    h -= drop; 
  }
  // tephra raining down round the vent builds a cone. It comes in bursts, now on this side and now on that
  var teph = 0.0;
  if (U.bld.x > 0.0) {
    let q = p - U.vent.xz; let r = length(q); let an = q / max(r, 1e-4); let rr = U.bld.y * (1.0 + gn(an * 1.3 + 5.0) * 0.30); let x = (r - rr) / (U.bld.y * 0.62);
    teph = exp(-x * x) * U.bld.x * dt * (0.75 + 0.9 * gn(an * 1.1 + vec2f(U.cam.w * 0.11, 3.0)) + 0.6 * gn(p * 5.0 + 2.0)) * (1.0 + 0.35 * dot(an, U.wind.xy)); teph = max(teph, 0.0); h += teph;
  }
  // cooling
  let sea = h + d < 0.004 && U.wld.x < 1.5;
  if (d > 1e-6) {
    T -= dt * U.misc.z * (0.064 * T * T * T * (0.012 / (d + 0.012)) + 0.0035 * 0.01 / (d + 0.01));
    if (sea) { T -= dt * 0.9; }
    if (U.mouse.w > 0.0) { T -= dt * 0.05 * U.mouse.w * 0.012 / (d + 0.012); }
    T -= dt * 0.5 * smoothstep(0.0004, 0.004, mud.x);
    if (T < 0.40) { let q = min(d, d * dt * 1.6 + 2e-6); h += q; d -= q; fresh = min(1.0, fresh + q * 420.0); }
    if (d > 0.0015 && T > 0.36) { fresh = 1.0; }
  } else { T = 0.0; h += d; d = 0.0; }
  // the sea shatters quenched lava into black sand (0.3 to 0.6 in this channel, solid new rock is 1) and works it along the beach
  if (U.wld.x < 1.5 && d < 1e-4 && h > -0.022 && h < 0.004 && nt > 0.0003) {
    let bs = min(nf, 0.60) - 0.0045 * 1024.0 / f32(n.x); if (bs > fresh) { fresh = min(bs, fresh + dt * 0.55); }
    if (h < 0.0018) { h += dt * 0.0011 * smoothstep(0.34, 0.56, fresh); }
  }
  // mud that slows down drops its load: fans at the valley mouths, streets buried in the town
  h += settle(mud) * dt * U.probe.w;
  fresh = max(0.0, fresh - dt * 0.0007);
  let nn = textureSampleLevel(tN, sL, huv(p), 0.0).xy; let slope = length(nn) / sqrt(max(1.0 - dot(nn, nn), 0.05));
  // misc.y above 1 lays an old ash blanket at once, for the set scenarios
  let ash = clamp(B.y + dt * (plume(p) * 0.055 * min(U.misc.y, 1.0) - 0.0011 + max(U.misc.y - 1.0, 0.0) * smoothstep(0.25, 0.6, h)) - dt * wash(slope) * min(1.0, B.y * 8.0), 0.0, 1.0);
  let sg = textureSampleLevel(tS, sL, huv(p), 0.0);
  let scorch = clamp(max(B.x, max(smoothstep(0.3, 0.9, nearHot * step(0.002, d + inn) + step(0.002, d)), smoothstep(0.015, 0.06, sg.x) * sg.y * 1.6)) + min(teph * 900.0, 1.0) - dt * 0.0012, 0.0, 1.0);
  // speed as drawn: the same whatever the frame rate, playback speed or grid
  let v = mix(B.zw, flow / (d + 0.0025) * f32(n.x) / 1024.0 / (60.0 * max(U.wind.z, 1e-4)), 0.12);
  textureStore(oA, c, vec4f(h, d, clamp(T, 0.0, 1.2), fresh));
  // small steps vanish in half floats, so round to 1/2048 at random
  let rq = h3(vec3u(id.xy, u32(U.wind.w))).xy;
  textureStore(oB, c, vec4f(q11(scorch, rq.x), q11(ash + smoothstep(0.01, 0.05, sg.x) * dt * 0.25, rq.y), v));
}`;

// ===================== mud: rain picks fresh ash off the slopes and the valleys gather it =====================
// flux through the four sides of each cell, driven by the surface slope and held back by drag that grows as the sheet thins
const MUD = LAVA_COMMON + /* wgsl */`
fn ld(c: vec2i) -> vec4f { return textureLoad(tM, clamp(c, vec2i(0), vec2i(textureDimensions(tM)) - 1), 0); }
`;
export const MUD_FLUX = MUD + /* wgsl */`
fn bed(c: vec2i) -> f32 {
  let n = vec2i(textureDimensions(tM)); let k = vec2i(textureDimensions(tA)) / n; let q = clamp(c, vec2i(0), n - 1) * k; var h = 0.0;
  for (var i = 0; i < 4; i++) { let s = textureLoad(tA, q + vec2i(i & 1, i >> 1u) * (k - 1), 0); h += max(s.x + s.y, -0.004); } return h * 0.25;
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec2i(id.xy); let m = ld(c); let dt = U.wind.z; let cell = L / f32(textureDimensions(tM).x); if (m.x < 1e-7) { textureStore(oF, c, vec4f(0.0)); return; }
  let h = bed(c) + m.x; let o = array<vec2i, 4>(vec2i(-1, 0), vec2i(1, 0), vec2i(0, -1), vec2i(0, 1)); let f0 = textureLoad(tF, c, 0); var f = vec4f(0.0);
  let drag = exp(-dt * (2.6 + 0.0035 / (m.x + 0.00008) + 1.5 * sat(m.y / m.x))); // thin sheets creep, deep mud runs
  for (var i = 0; i < 4; i++) { f[i] = max(0.0, f0[i] * drag + dt * 2.4 * m.x * clamp(h - bed(c + o[i]) - ld(c + o[i]).x, -0.05, 0.05) / (cell * cell)); }
  let s = (f.x + f.y + f.z + f.w) * dt; f *= min(1.0, m.x * 0.92 / max(s, 1e-12)); textureStore(oF, c, f);
}`;
export const MUD_STEP = MUD + /* wgsl */`
fn fl(c: vec2i) -> vec4f { let n = vec2i(textureDimensions(tM)); if (any(c < vec2i(0)) || any(c >= n)) { return vec4f(0.0); } return textureLoad(tF, c, 0); }
fn cn(c: vec2i) -> f32 { let m = ld(c); return sat(m.y / max(m.x, 1e-7)); }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec2i(id.xy); let nd = vec2f(textureDimensions(tM)); let uv = (vec2f(id.xy) + 0.5) / nd; let m = ld(c); let dt = U.wind.z; let cell = L / nd.x;
  let f = textureLoad(tF, c, 0); let l = c - vec2i(1, 0); let r = c + vec2i(1, 0); let b = c - vec2i(0, 1); let t = c + vec2i(0, 1); let i4 = vec4f(fl(l).y, fl(r).x, fl(b).w, fl(t).z); let ou = f.x + f.y + f.z + f.w;
  var d = max(m.x + dt * (i4.x + i4.y + i4.z + i4.w - ou), 0.0); var s = max(m.y + dt * (i4.x * cn(l) + i4.y * cn(r) + i4.z * cn(b) + i4.w * cn(t) - ou * cn(c)), 0.0);
  let v = vec2f(i4.x - f.x + f.y - i4.y, i4.z - f.z + f.w - i4.w) * 0.5 * cell / max(d, 2e-5); let vel = mix(m.zw, clamp(v, vec2f(-1.5), vec2f(1.5)), 0.35);
  let N = textureSampleLevel(tN, sL, uv, 0.0); let slope = length(N.xy) / sqrt(max(1.0 - dot(N.xy, N.xy), 0.05)); let ash = textureSampleLevel(tB, sL, uv, 0.0).y; let land = step(0.0005, N.w);
  // rain, and the ash it lifts; a metre of soaked ash makes a great deal of mud
  let wash = U.mouse.w * (0.010 + 0.13 * smoothstep(0.10, 0.55, slope)) * min(1.0, ash * 8.0) * dt * 0.0075 * land; d += U.mouse.w * dt * 3.0e-6 * land + wash * 1.35; s += wash;
  let dp = min(settle(vec4f(d, s, vel)) * dt, s); d -= dp; s -= dp;
  // the water soaks away or, at sea, mixes out to a stain
  d = s + max(d - s, 0.0) * exp(-dt * mix(0.35, 0.16, U.mouse.w)); if (land < 0.5) { let k = exp(-dt * 0.10); d *= k; s *= k; } if (d < 2e-7) { d = 0.0; s = 0.0; }
  let e = smoothstep(0.0, 0.03, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y))); d = min(d, 0.05) * e; s = min(s * e, d);
  textureStore(oM, c, vec4f(d, s, vel)); textureStore(oW, c, vec4f(d, s, vel));
}`;

// normals of the live surface + render-friendly lava texture + emission map
export const DERIVE = /* wgsl */`
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec2i(id.xy); let n = vec2i(textureDimensions(tA)); let e = L / f32(n.x);
  let s = textureLoad(tA, c, 0);
  let a = textureLoad(tA, max(c - vec2i(1, 0), vec2i(0)), 0); let b = textureLoad(tA, min(c + vec2i(1, 0), n - 1), 0);
  let d = textureLoad(tA, max(c - vec2i(0, 1), vec2i(0)), 0); let f = textureLoad(tA, min(c + vec2i(0, 1), n - 1), 0);
  let g = vec2f(b.x + b.y - a.x - a.y, f.x + f.y - d.x - d.y) / (2.0 * e);
  let nn = normalize(vec3f(-g.x, 1.0, -g.y));
  let lap = (a.x + a.y + b.x + b.y + d.x + d.y + f.x + f.y - 4.0 * (s.x + s.y)) / e;
  let B = textureLoad(tB, c, 0);
  textureStore(oN, c, vec4f(nn.x, nn.z, lap, s.x + s.y));
  textureStore(oL, c, vec4f(s.y, s.z, B.z, B.w));
}`;
export const GLOW = /* wgsl */`
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let r = vec2i(textureDimensions(tL)) / vec2i(textureDimensions(oG)); var e = vec4f(0.0);
  for (var y = 0; y < r.y; y++) { for (var x = 0; x < r.x; x++) {
    let q = vec2i(id.xy) * r + vec2i(x, y); let l = textureLoad(tL, q, 0); let h = textureLoad(tN, q, 0).w;
    let cov = smoothstep(0.0006, 0.004, l.x);
    e += vec4f(bb(l.y * 0.93) * cov, cov * smoothstep(0.42, 0.7, l.y) * smoothstep(0.03, 0.0, h));
  } }
  textureStore(oG, id.xy, e / f32(r.x * r.y));
}`;
// sun visibility + ambient occlusion over the heightfield, refreshed in interleaved tiles
export const SHADOW = /* wgsl */`
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u, @builtin(workgroup_id) wg: vec3u) {
  if (((wg.x + wg.y * 2u) & 3u) != (u32(U.wind.w) & 3u) && U.wind.w > 6.0) { return; }
  let n = f32(textureDimensions(oS).x); let uv = (vec2f(id.xy) + 0.5) / n; let h0 = textureSampleLevel(tN, sL, uv, 0.0).w + 0.006;
  var vis = 1.0; let d = U.sun.xyz; let hl = length(d.xz);
  var t = 0.03;
  for (var i = 0; i < 56; i++) {
    let q = uv + d.xz * t / L; let y = h0 + d.y * t;
    if (y > 2.8 || any(q < vec2f(0.0)) || any(q > vec2f(1.0))) { break; }
    vis = min(vis, 0.5 + 18.0 * (y - textureSampleLevel(tN, sL, q, 0.0).w) / t);
    if (vis <= 0.0) { break; }
    t *= 1.085; t += 0.006;
  }
  var ao = 0.0;
  for (var a = 0; a < 8; a++) {
    let an = f32(a) * PI / 4.0 + 0.3; let dr = vec2f(cos(an), sin(an)); var mx = 0.0;
    for (var s = 0; s < 4; s++) { let r = 0.03 * pow(2.6, f32(s)); mx = max(mx, (textureSampleLevel(tN, sL, uv + dr * r / L, 0.0).w - h0) / r); }
    ao += 1.0 - mx / sqrt(1.0 + mx * mx);
  }
  textureStore(oS, id.xy, vec4f(sat(vis), ao / 8.0, 0.0, 1.0));
}`;

// ===================== pyroclastic density current: a hot, heavy fluid that hugs the ground =====================
export const SURGE = /* wgsl */`
fn S(uv: vec2f) -> vec4f { return textureSampleLevel(tS, sL, uv, 0.0); }
fn H(uv: vec2f) -> f32 { return max(textureSampleLevel(tN, sL, uv, 0.0).w, 0.0); }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = f32(textureDimensions(oS).x); let uv = (vec2f(id.xy) + 0.5) / n; let dt = U.wind.z; let p = (uv - 0.5) * L; let e = 1.0 / n;
  // the front must push into empty ground: dry cells borrow the velocity of the deepest neighbours
  var vs = vec3f(S(uv).zw, 1.0) * (S(uv).x + 1e-6);
  if (S(uv).x < 0.02) { for (var y = -2; y <= 2; y++) { for (var x = -2; x <= 2; x++) { let m = S(uv + vec2f(f32(x), f32(y)) * e); vs += vec3f(m.zw, 1.0) * m.x; } } }
  let v0 = vs.xy / vs.z; var s = S(uv - v0 * dt / L);
  let l = S(uv - vec2f(e, 0)); let r = S(uv + vec2f(e, 0)); let b = S(uv - vec2f(0, e)); let t = S(uv + vec2f(0, e));
  let c = L * e * 2.0;
  let gh = vec2f(H(uv + vec2f(e, 0)) - H(uv - vec2f(e, 0)), H(uv + vec2f(0, e)) - H(uv - vec2f(0, e))) / c;
  let gq = vec2f(r.x - l.x, t.x - b.x) / c;
  var v = s.zw; var q = s.x;
  if (q > 0.0005) { v -= (clamp(gh, vec2f(-1.4), vec2f(1.4)) * 1.9 + gq * 1.5) * dt * smoothstep(0.0, 0.012, q); }
  let water = step(H(uv), 0.0005);
  v *= exp(-dt * (0.30 + water * 0.5 + 0.0025 / (q + 0.004)));
  let sp = length(v); v *= min(1.0, 2.4 / max(sp, 1e-4));
  let div = (r.z - l.z + t.w - b.w) / c;
  q *= clamp(1.0 - div * dt, 0.6, 1.35);
  q = max(0.0, q - dt * (0.0022 + q * 0.035 + water * q * 0.16 + U.misc.w * 0.05));
  // collapsing column feeds a ring round the vent
  let d = p - U.vent.xz; let rr = length(d);
  if (U.surge.x > 0.0) {
    let ang = atan2(d.y, d.x); let lobes = 0.55 + 0.45 * sin(ang * 2.0 - U.surge.w * 2.0 + 1.57) + 0.35 * gn(vec2f(ang * 2.0, U.cam.w * 0.4));
    let rx = (rr - U.surge.y) / 0.14; let g = exp(-rx * rx) * U.surge.x * dt * max(lobes, 0.05);
    q += g; v += normalize(d + 1e-4) * g * 4.0; s.y = mix(s.y, U.surge.z, sat(g * 20.0));
  }
  let edge = smoothstep(0.0, 0.05, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));
  textureStore(oS, id.xy, vec4f(min(q, 0.6) * edge, max(0.0, s.y - dt * 0.03), v));
}`;

// ===================== the sea: shallow water over the real sea floor. A blast shoves it outward, a hole opens and falls shut, and rings run out,
// slow down and pile up in the shallows, break, wash up the shore and drain back =====================
// state: height of the surface, flow through the right and the upper side of the cell, foam. Dry ground above the sea holds 0
export const SEA = /* wgsl */`
const G = 0.42; const WET = 0.0004;
fn n1() -> i32 { return i32(textureDimensions(tE).x); }
fn at(c: vec2f) -> vec2f { return (c / f32(n1()) - 0.5) * SL; }
fn cl(c: vec2i) -> vec2i { return clamp(c, vec2i(0), vec2i(n1() - 1)); }
// the floor is taken no deeper than this: over the true depth waves stretch until you cannot see them
const DEEP = -0.34;
fn bed(c: vec2i) -> f32 { let p = at(vec2f(c) + 0.5); let m = max(abs(p.x), abs(p.y)); if (m > L * 0.49) { return DEEP; } return max(DEEP, mix(textureSampleLevel(tN, sL, huv(p), 0.0).w, DEEP, smoothstep(L * 0.44, L * 0.49, m))); }
// how hard the ring pushes here: never the same all the way round
fn ring(p: vec2f) -> f32 { let q = p - U.vent.xz; let r = length(q); let d = q / max(r, 1e-4); let x = (r - U.sea.w) / U.se2.w; return U.sea.z * exp(-x * x) * max(0.0, 1.0 + dot(d, U.se2.xy)) * max(0.35, 1.0 + 0.85 * gn(d * 1.7 + vec2f(11.0, U.se2.w * 90.0))); }
// the new flow through the side between cells a and b. Both cells work out the same number, so no water is lost
fn side(u0: f32, a: vec2f, b: vec2f, p: vec2f, ax: vec2f) -> vec2f {
  let ha = max(a.x - a.y, 0.0); let hb = max(b.x - b.y, 0.0); let sa = max(a.x, a.y); let sb = max(b.x, b.y); let dt = U.sea.y; let dx = SL / f32(n1());
  if ((ha < WET && hb < WET) || (ha < WET && sa >= sb) || (hb < WET && sb >= sa)) { return vec2f(0.0); }
  var u = u0 - G * dt * clamp((sb - sa) / dx, -1.2, 1.2); let hm = max(ha, hb);
  if (min(ha, hb) > 0.004) {
    u += dot(normalize(p - U.vent.xz + 1e-5), ax) * ring(p) * 0.45 * dt;
    // an avalanche of hot ash that runs into the sea drives it along
    let s = textureSampleLevel(tS, sL, huv(p), 0.0); let k = smoothstep(0.004, 0.05, s.x) * select(0.0, 1.0, max(abs(p.x), abs(p.y)) < L * 0.47); u += (clamp(dot(s.zw, ax), -0.8, 0.8) - u) * min(1.0, k * dt * 1.6);
  }
  u *= exp(-dt * (U.se2.z + 0.0006 / (hm + 0.002))); u = clamp(u, -1.1, 1.1); return vec2f(u, u * select(hb, ha, u > 0.0));
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec2i(id.xy); let X = vec2i(1, 0); let Y = vec2i(0, 1); let dt = U.sea.y; let dx = SL / f32(n1()); let p = at(vec2f(c) + 0.5);
  let s = textureLoad(tE, c, 0); let l = textureLoad(tE, cl(c - X), 0); let r = textureLoad(tE, cl(c + X), 0); let d = textureLoad(tE, cl(c - Y), 0); let t = textureLoad(tE, cl(c + Y), 0);
  let b = bed(c); let S = vec2f(s.x, b); let L1 = vec2f(l.x, bed(c - X)); let R1 = vec2f(r.x, bed(c + X)); let D1 = vec2f(d.x, bed(c - Y)); let T1 = vec2f(t.x, bed(c + Y)); let o = vec2f(c) + 0.5;
  let fr = side(s.y, S, R1, at(o + vec2f(0.5, 0.0)), vec2f(1.0, 0.0)); let fl = side(l.y, L1, S, at(o - vec2f(0.5, 0.0)), vec2f(1.0, 0.0));
  let ft = side(s.z, S, T1, at(o + vec2f(0.0, 0.5)), vec2f(0.0, 1.0)); let fd = side(d.z, D1, S, at(o - vec2f(0.0, 0.5)), vec2f(0.0, 1.0));
  let h0 = max(s.x - b, 0.0); var h = max(h0 + dt / dx * (fl.y - fr.y + fd.y - ft.y), 0.0); var e = b + h; let vel = vec2f(fr.x + fl.x, ft.x + fd.x) * 0.5;
  // slopes, from the neighbours that hold water
  let wl = select(e, l.x, l.x - L1.y > WET); let wr = select(e, r.x, r.x - R1.y > WET); let wd = select(e, d.x, d.x - D1.y > WET); let wt = select(e, t.x, t.x - T1.y > WET);
  var g = vec2f(wr - wl, wt - wd) / (2.0 * dx); let st = length(g);
  if (h > WET) { e += ((wl + wr + wd + wt) * 0.25 - e) * min(0.2, dt * (0.35 + 9.0 * smoothstep(0.20, 0.50, st) + 9.0 * smoothstep(0.12, 0.26, e)));
    // nothing stands taller than this for long: it topples and spreads
    e -= max(e - max(b, 0.0) - 0.17, 0.0) * min(0.5, dt * 5.0); }
  // gas swelling under the water lifts it. Off Port Ember only well out at sea, so that the harbour empties first
  if (b < -0.01) { e += ring(p) * 0.24 * dt * select(1.0, smoothstep(U.sea.w - 0.25, U.sea.w + 0.15, length(p)), U.wld.x < 0.5); }
  let ed = length(p) / (SL * 0.5); let sp = smoothstep(0.80, 0.99, ed);
  if (b < 0.0) { e *= exp(-dt * (U.se2.z * 0.6 + sp * 4.0)); } else { e = b + (e - b) * exp(-dt * 0.25); }
  e = clamp(e, b, 0.6); h = e - b; let wet = h > WET; let keep = 1.0 - min(1.0, sp * dt * 4.0);
  // it breaks where the front is steep or the water runs thin and fast
  let front = smoothstep(0.0, 0.06, dot(vel, -g)); let brk = max(smoothstep(0.13, 0.30, st) * smoothstep(0.010, 0.035, e) * front, smoothstep(0.06, 0.01, h) * smoothstep(0.03, 0.12, length(vel)));
  var fo = select(0.0, max(s.w * exp(-dt * 0.55), min(1.0, s.w + brk * dt * 9.0) * step(0.01, brk)), wet);
  let top = select(select(b, 0.0, b > 0.0), e, wet); textureStore(oE, c, vec4f(top, fr.x * keep, ft.x * keep, fo));
  // a dry cell shows the level of the water beside it, or the shoreline would move the moment the waves start
  let by = vec4f(select(vec2f(0.0), vec2f(1.0), vec2f(l.x - L1.y, r.x - R1.y) > vec2f(WET)), select(vec2f(0.0), vec2f(1.0), vec2f(d.x - D1.y, t.x - T1.y) > vec2f(WET))); let nb = by.x + by.y + by.z + by.w;
  let dry = select(top - 0.006, min(dot(by, vec4f(wl, wr, wd, wt)) / max(nb, 1.0), b + 0.0003), nb > 0.0); textureStore(oV, c, vec4f(select(dry, e, wet), fo, g * select(0.0, 1.0, wet)));
  if (wet && b < 0.0) { atomicMax(&ws[0], u32(max(e, 0.0) * 1e5)); } // the highest wave
}`;
// how high the water stands above sea level: round the camera, and at the places in the town where you can go and stand
// (so that it is known before you get there). Runs every frame, so that it is right while paused too
export const SEAEYE = spots => /* wgsl */`
fn stands(at: vec2f, R: f32) -> u32 {
  var m = 0.0;
  for (var j = -3; j <= 3; j++) { for (var i = -3; i <= 3; i++) {
    let p = at + vec2f(f32(i), f32(j)) / 3.0 * R; if (length(p) > SL * 0.49) { continue; }
    let e = textureSampleLevel(tE, sL, suv(p), 0.0).x * seaIn(p); let b = select(-1.0, textureSampleLevel(tN, sL, huv(p), 0.0).w, max(abs(p.x), abs(p.y)) < L * 0.49); if (e - b > 0.0005) { m = max(m, e); }
  } }
  return u32(m * 1e5);
}
@compute @workgroup_size(1) fn main() {
  atomicStore(&ws[1], stands(U.cam.xz, select(0.15, 0.025, U.town.y > 0.5)));
  ${spots.map((s, i) => `atomicStore(&ws[${i + 2}], stands(vec2f(${s[0].toFixed(5)}, ${s[1].toFixed(5)}), 0.025));`).join(' ')}
}`;

// ===================== 3D air: velocity (xyz) + ash / heat / steam / incandescence =====================
const AIR = /* wgsl */`
fn dimsf() -> vec3f { return vec3f(textureDimensions(tV)); }
fn ground(p: vec3f) -> f32 { return max(textureSampleLevel(tN, sL, huv(p.xz), 0.0).w, 0.0); }
`;
export const CURL = /* wgsl */`
fn V(c: vec3i) -> vec3f { return textureLoad(tV, clamp(c, vec3i(0), vec3i(textureDimensions(tV)) - 1), 0).xyz; }
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec3i(id);
  let x = V(c + vec3i(1, 0, 0)) - V(c - vec3i(1, 0, 0)); let y = V(c + vec3i(0, 1, 0)) - V(c - vec3i(0, 1, 0)); let z = V(c + vec3i(0, 0, 1)) - V(c - vec3i(0, 0, 1));
  let w = 0.5 * vec3f(y.z - z.y, z.x - x.z, x.y - y.x);
  textureStore(o3, id, vec4f(w, length(w)));
}`;
export const AIR_VEL = AIR + /* wgsl */`
fn C(c: vec3i) -> f32 { return textureLoad(tC, clamp(c, vec3i(0), vec3i(textureDimensions(tC)) - 1), 0).w; }
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = dimsf(); let g = (vec3f(id) + 0.5) / n; let p = vec3f((g.x - 0.5) * BX, g.y * BY, (g.z - 0.5) * BX); let dt = U.wind.z;
  let box = vec3f(BX, BY, BX); let h = ground(p);
  if (p.y < h - BY / n.y * 0.5) { textureStore(o3, id, vec4f(0.0)); return; }
  let v0 = textureSampleLevel(tV, sL, g, 0.0).xyz;
  let mid = textureSampleLevel(tV, sL, g - v0 * dt * 0.5 / box, 0.0).xyz;
  var v = textureSampleLevel(tV, sL, g - mid * dt / box, 0.0).xyz;
  let q = textureSampleLevel(tD, sL, g, 0.0);
  // vorticity confinement
  let c = vec3i(id); let w = textureLoad(tC, c, 0);
  let eta = vec3f(C(c + vec3i(1, 0, 0)) - C(c - vec3i(1, 0, 0)), C(c + vec3i(0, 1, 0)) - C(c - vec3i(0, 1, 0)), C(c + vec3i(0, 0, 1)) - C(c - vec3i(0, 0, 1)));
  v += cross(eta / (length(eta) + 1e-4), w.xyz) * 0.55 * dt * 10.0 * sat(q.x + q.z);
  // buoyancy; ash loading pulls down, heat lifts
  v.y += dt * (q.y * 1.05 - q.x * 0.07) * mix(1.0, U.wld.y, 0.6);
  // unresolved eddies: shear feeds turbulence, which rolls the column into billows
  let nt = vec3f(0.0, -U.cam.w * 0.16, U.cam.w * 0.05); let e1 = textureSampleLevel(tNo, sR, p * 0.30 + nt, 0.0).zw - 0.5; let e2 = textureSampleLevel(tNo, sR, p.zxy * 0.30 + nt.yzx + 0.4, 0.0).zw - 0.5; let e3 = textureSampleLevel(tNo, sR, p * 0.85 + nt * 1.7, 0.0).zw - 0.5;
  v += (vec3f(e1.x, e1.y * 0.6, e2.x) * 3.4 + vec3f(e3.x, e3.y * 0.6, e2.y) * 2.6) * dt * (0.25 + length(v)) * 1.25 * smoothstep(0.01, 0.25, q.x + q.z);
  // wind, stronger aloft
  let wi = vec3f(U.wind.x, 0.0, U.wind.y) * (0.25 + 0.75 * smoothstep(1.0, 7.0, p.y));
  v += (wi - v) * dt * vec3f(0.22, 0.05, 0.22) * (1.0 + 2.0 * (1.0 - sat(q.x * 3.0)));
  let d = p - vec3f(U.vent.x, max(U.vent.y, ground(U.vent.xyz)), U.vent.z); let r = length(d.xz) / U.vent.w;
  // where a big column runs out of lift it spreads sideways as an umbrella
  let ul = (p.y - 7.9) / 0.8; let ud = length(d.xz) + 0.01; v += vec3f(d.x, 0.0, d.z) / ud * smoothstep(1.5, 2.2, U.er.z) * exp(-ul * ul) * smoothstep(0.04, 0.3, q.x) * smoothstep(0.1, 1.2, ud) * smoothstep(6.5, 3.5, ud) * dt * 1.6;
  // the vent jet
  if (U.er.x > 0.0 && abs(d.y - 0.18) < 0.34 && r < 1.8) {
    let t = U.cam.w; let puff = 0.62 + 0.75 * textureSampleLevel(tNo, sR, vec3f(p.xz * 0.9, t * 0.31), 0.0).z + 0.4 * sin(t * 2.7) * sin(t * 1.13 + 2.0);
    let k = exp(-r * r) ;
    v = mix(v, vec3f(d.x * 1.1 + sin(t * 1.9) * 0.10, U.er.x * puff, d.z * 1.1 + cos(t * 1.6) * 0.10), sat(k * 1.2) * 0.85);
  }
  // ballistic bombs drag the air
  for (var i = 0; i < 16; i++) { let b = U.bombs[i]; if (b.w > 0.0) { let e = p - b.xyz; let l = dot(e, e); if (l < 0.04) { v.y += dt * 2.0; } } }
  // surge couples to the air above it
  let near = p.y - h;
  if (near < 0.55) { let s = textureSampleLevel(tS, sL, huv(p.xz), 0.0); let k = smoothstep(0.002, 0.02, s.x) * smoothstep(0.12 + s.x * 3.0, 0.0, near); let tp = sat(near / (0.12 + s.x * 3.0)); let rl = textureSampleLevel(tNo, sR, p * 0.9 - vec3f(0.0, U.cam.w * 0.10, 0.0), 0.0).z - 0.5; v = mix(v, vec3f(s.z * (0.7 + 0.7 * tp), 0.10 + rl * 0.9 * tp, s.w * (0.7 + 0.7 * tp)), k * 0.5); }
  // sea water flashing to steam under a lava front throws it up in bursts
  if (U.lit.z > 0.0) { let e = p - vec3f(U.lit.x, 0.12, U.lit.y); let l = dot(e, e); let k = exp(-l * 26.0) * U.lit.z; v += (vec3f(0.0, 5.5, 0.0) + e * 9.0) * k * dt; }
  // blast wave shoves everything outward
  if (U.shock.y > 0.0) { let l = length(d); let sx = (l - U.shock.x) / 0.28; let k = exp(-sx * sx) * U.shock.y; v += normalize(d + 1e-4) * k * dt * 5.0; }
  let ed = min(min(g.x, 1.0 - g.x), min(g.z, 1.0 - g.z)); v *= mix(0.96, 1.0, smoothstep(0.0, 0.06, min(ed, (1.0 - g.y))));
  v = clamp(v, vec3f(-6.0), vec3f(7.0));
  textureStore(o3, id, vec4f(v, 0.0));
}`;
export const AIR_DIV = AIR + /* wgsl */`
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = vec3i(textureDimensions(tV)); let c = vec3i(id);
  let l = textureLoad(tV, max(c - vec3i(1, 0, 0), vec3i(0)), 0).x; let r = textureLoad(tV, min(c + vec3i(1, 0, 0), n - 1), 0).x;
  let b = textureLoad(tV, max(c - vec3i(0, 1, 0), vec3i(0)), 0).y; let t = textureLoad(tV, min(c + vec3i(0, 1, 0), n - 1), 0).y;
  let d = textureLoad(tV, max(c - vec3i(0, 0, 1), vec3i(0)), 0).z; let f = textureLoad(tV, min(c + vec3i(0, 0, 1), n - 1), 0).z;
  let g = (vec3f(id) + 0.5) / vec3f(n); let p = vec3f((g.x - 0.5) * BX, g.y * BY, (g.z - 0.5) * BX);
  let cell = BX / f32(n.x); let e = length(p - vec3f(U.vent.x, max(U.vent.y, ground(U.vent.xyz)) + 0.22, U.vent.z)) / (U.vent.w * 1.5);
  let burst = U.er.w * exp(-e * e) * cell;
  let solid = select(0.0, 1.0, p.y < ground(p) - BY / f32(n.y) * 0.5);
  textureStore(o3, id, vec4f(0.5 * (r - l + t - b + f - d) - burst, solid, 0.0, 0.0));
}`;
export const AIR_JAC = /* wgsl */`
fn P(c: vec3i, me: f32, n: vec3i) -> f32 {
  if (c.y < 0) { return me; }
  if (any(c < vec3i(0)) || any(c >= n)) { return 0.0; }
  if (textureLoad(tDv, c, 0).y > 0.5) { return me; }
  return textureLoad(tP, c, 0).x;
}
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec3i(id); let n = vec3i(textureDimensions(tP)); let dv = textureLoad(tDv, c, 0);
  if (dv.y > 0.5) { textureStore(o3, id, vec4f(0.0)); return; }
  let me = textureLoad(tP, c, 0).x;
  let s = P(c + vec3i(1, 0, 0), me, n) + P(c - vec3i(1, 0, 0), me, n) + P(c + vec3i(0, 1, 0), me, n) + P(c - vec3i(0, 1, 0), me, n) + P(c + vec3i(0, 0, 1), me, n) + P(c - vec3i(0, 0, 1), me, n);
  textureStore(o3, id, vec4f((s - dv.x) / 6.0, 0.0, 0.0, 0.0));
}`;
export const AIR_PROJ = /* wgsl */`
fn P(c: vec3i, me: f32, n: vec3i) -> f32 {
  if (c.y < 0) { return me; }
  if (any(c < vec3i(0)) || any(c >= n)) { return 0.0; }
  if (textureLoad(tDv, c, 0).y > 0.5) { return me; }
  return textureLoad(tP, c, 0).x;
}
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let c = vec3i(id); let n = vec3i(textureDimensions(tP));
  if (textureLoad(tDv, c, 0).y > 0.5) { textureStore(o3, id, vec4f(0.0)); return; }
  let me = textureLoad(tP, c, 0).x; let v = textureLoad(tV, c, 0).xyz;
  let g = vec3f(P(c + vec3i(1, 0, 0), me, n) - P(c - vec3i(1, 0, 0), me, n), P(c + vec3i(0, 1, 0), me, n) - P(c - vec3i(0, 1, 0), me, n), P(c + vec3i(0, 0, 1), me, n) - P(c - vec3i(0, 0, 1), me, n));
  textureStore(o3, id, vec4f(v - 0.5 * g, 0.0));
}`;
// MacCormack transport: forward guess, then correct + clamp
export const DYE_A = /* wgsl */`
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let g = (vec3f(id) + 0.5) / vec3f(textureDimensions(tV)); let v = textureSampleLevel(tV, sL, g, 0.0).xyz;
  textureStore(o3, id, textureSampleLevel(tD, sL, g - v * U.wind.z / vec3f(BX, BY, BX), 0.0));
}`;
export const DYE_B = AIR + /* wgsl */`
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = dimsf(); let g = (vec3f(id) + 0.5) / n; let p = vec3f((g.x - 0.5) * BX, g.y * BY, (g.z - 0.5) * BX); let dt = U.wind.z;
  let h = ground(p); if (p.y < h - BY / n.y * 0.6) { textureStore(o3, id, vec4f(0.0)); return; }
  let v = textureSampleLevel(tV, sL, g, 0.0).xyz; let s = v * dt / vec3f(BX, BY, BX); let bk = g - s;
  var q = textureLoad(tF, vec3i(id), 0) + 0.5 * (textureLoad(tD, vec3i(id), 0) - textureSampleLevel(tF, sL, g + s, 0.0));
  let b = vec3i(floor(bk * n - 0.5)); var mn = vec4f(1e9); var mx = vec4f(-1e9);
  for (var i = 0; i < 8; i++) { let t = textureLoad(tD, clamp(b + vec3i(i & 1, (i >> 1) & 1, i >> 2), vec3i(0), vec3i(n) - 1), 0); mn = min(mn, t); mx = max(mx, t); }
  q = clamp(q, mn, mx);
  // stratified atmosphere: rising parcels lose buoyancy, so the column tops out into an umbrella
  q.y -= dt * v.y * (0.225 * mix(0.45, 1.0, U.wld.z) + 0.55 * smoothstep(6.0, 8.0, p.y)) * smoothstep(0.02, 0.2, q.x + q.z + abs(q.y));
  q *= exp(-dt * (vec4f(0.012 + 0.03 * (1.0 - sat(q.x * 4.0)) + 0.17 * U.bld.z, 0.045 + 0.10 * U.bld.z, 0.16 + 0.55 * U.bld.z, 1.5) + U.misc.w * vec4f(1.0, 0.6, 1.0, 0.0)));
  // vent
  let d = p - vec3f(U.vent.x, max(U.vent.y, ground(U.vent.xyz)), U.vent.z); let r = length(d.xz) / U.vent.w;
  if (abs(d.y - 0.14) < 0.24 && r < 1.7) {
    let k = sat(exp(-r * r * 1.3) * 1.3) * sat(dt * 9.0) * smoothstep(0.0, 0.3, U.er.x) * mix(1.0, smoothstep(1.6, 0.4, r) * smoothstep(0.24, 0.04, abs(d.y - 0.14)), U.bld.z); let nz = 0.55 + 0.9 * textureSampleLevel(tNo, sR, vec3f(p.xz * 1.2, U.cam.w * 0.4), 0.0).x;
    q = vec4f(mix(q.x, U.er.y * nz, k), mix(q.y, U.er.z * nz, k), mix(q.z, mix(0.36, 0.12, smoothstep(0.12, 0.40, U.er.y)) + 0.26 * U.bld.z * nz, k), mix(q.w, min(1.0, U.er.x * 0.5) * nz * (1.0 - 0.95 * U.bld.z), k));
  }
  for (var i = 0; i < 16; i++) { let m = U.bombs[i]; if (m.w > 0.0) { let e = p - m.xyz; let l = dot(e, e); if (l < 0.05) { let k = exp(-l * mix(160.0, 95.0, U.bld.z)) * m.w * dt; q += vec4f(9.0 + 15.0 * U.bld.z, 0.7 - 0.45 * U.bld.z, 1.0 - 0.9 * U.bld.z, 14.0 * (1.0 - U.bld.z)) * k; } } }
  // steam blast where lava meets the sea: white, with a dark heart of shattered lava
  if (U.lit.z > 0.0) { let e = p - vec3f(U.lit.x, 0.10, U.lit.y); let k = exp(-dot(e, e) * 42.0) * U.lit.z * dt; q += vec4f(1.3, 0.75, 3.4, 0.0) * k; q.z = min(q.z, 2.2); }
  // lava fume, ocean-entry steam, surge clouds
  let near = p.y - h; let cell = BY / n.y;
  if (near < cell * 2.0) {
    let e = textureSampleLevel(tG, sL, huv(p.xz), 0.0);
    q.z += dt * (min(e.a * 4.0, 1.0) + e.r * 0.035); q.y += dt * (min(e.a, 0.3) * 3.0 + e.r * 0.05);
  }
  if (near < 0.7) {
    // the flat sheet becomes a ragged, rolling front: noise shifts its edge and height, and the nose tapers
    let rn = textureSampleLevel(tNo, sR, p * vec3f(0.8, 1.1, 0.8) - vec3f(U.cam.w * 0.05, U.cam.w * 0.12, 0.0), 0.0); let s2 = textureSampleLevel(tS, sL, huv(p.xz + (rn.zw - 0.5) * 0.45), 0.0);
    let top = (0.10 + s2.x * 3.4) * (0.35 + 1.3 * rn.y) * smoothstep(0.0, 0.06, s2.x) + max(0.02, cell * 0.7); let sp = length(s2.zw);
    let k = smoothstep(0.002, 0.018, s2.x) * smoothstep(top, top * 0.3, near) * smoothstep(0.01, 0.10, 0.5 - length(g.xz - 0.5)) * sat(dt * 5.0);
    q.x = mix(q.x, max(q.x, 0.65 + 0.8 * rn.x), k); q.y = mix(q.y, max(q.y, mix(0.30, 0.08, smoothstep(0.15, 0.7, sp))), k); q.w = max(q.w, k * s2.y * 0.35);
    if (h < 0.001) { q.z = mix(q.z, max(q.z, 0.8), k * 0.5 * smoothstep(max(0.12, cell * 1.2), 0.0, near)); }
  }
  let ed = 0.5 - length(g.xz - 0.5); q *= 1.0 - (1.0 - smoothstep(0.0, 0.07, min(ed, 1.0 - g.y))) * min(1.0, dt * 2.2);
  textureStore(o3, id, max(q, vec4f(0.0, -0.6, 0.0, 0.0)));
}`;
// per-voxel lighting: key light transmittance, overhead column, crater glow, occupancy
export const LIGHTVOL = /* wgsl */`
fn D(g: vec3f) -> f32 { let q = textureSampleLevel(tD, sL, g, 0.0); return q.x + q.z * 0.35; }
@compute @workgroup_size(4, 4, 4) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = vec3f(textureDimensions(o3)); let g = (vec3f(id) + 0.5) / n; let box = vec3f(BX, BY, BX); let j = h3(id).x;
  var a = 0.0; var t = 0.05; var st = 0.07;
  for (var i = 0; i < 18; i++) { let q = g + U.sun.xyz * (t + st * 0.5) / box; if (any(q < vec3f(0.0)) || any(q > vec3f(1.0))) { break; } a += D(q) * st; t += st; st *= 1.17; }
  var up = 0.0; t = 0.1; st = 0.16;
  for (var i = 0; i < 9; i++) { let q = g + vec3f(0.0, 1.0, 0.0) * t / box; if (q.y > 1.0) { break; } up += D(q) * st; t += st; st *= 1.35; }
  let vg = g3(U.vent.xyz + vec3f(0.0, 0.25, 0.0)); var cr = 0.0; let len = length((vg - g) * box);
  for (var i = 0; i < 8; i++) { cr += D(mix(g, vg, (f32(i) + 0.5) / 8.0 * 0.8)) * len / 8.0; }
  var oc = 0.0;
  for (var x = -1; x <= 1; x++) { for (var y = -1; y <= 1; y++) { for (var z = -1; z <= 1; z++) { oc = max(oc, D(g + vec3f(vec3i(x, y, z)) * 0.8 / n)); } } }
  textureStore(o3, id, vec4f(a, up, cr, oc));
}`;

// ===================== particles, town, pick, statistics =====================
export const PARTICLES = /* wgsl */`
struct Pt { p: vec4f, v: vec4f };
fn R(s: u32, k: u32) -> vec3f { return h3(vec3u(s, u32(U.wind.w), k)); }
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) {
  var a = pts[id.x]; let dt = U.wind.z; if (dt <= 0.0) { return; } let grav = 0.42 * U.wld.y; let life = pow(max(U.wld.y, 0.1), -0.8);
  if (a.p.w <= 0.0) {
    let r = R(id.x, 1u); let s = R(id.x, 2u); let w = R(id.x, 3u); a.p.w = 0.0;
    var o = vec3f(U.vent.x, max(U.vent.y, textureSampleLevel(tN, sL, huv(U.vent.xz), 0.0).w) + 0.02, U.vent.z); var rad = U.vent.w * 0.45; var pow1 = 1.0;
    let share = select(0.25, 0.88, U.wld.x > 1.5); let vi = select(0u, 1u + u32(w.x / share * 7.0), w.x < share); let ve = U.vents[vi];
    if (vi > 0u && ve.z > 0.0) { o = vec3f(ve.x, textureSampleLevel(tN, sL, huv(ve.xy), 0.0).w + 0.01, ve.y); rad = ve.w * 0.6; pow1 = select(0.5, 0.8, U.wld.x > 1.5); }
    // black jets with glowing tips from the sea entry
    if (U.lit.z > 0.25 && w.x > 0.93 && U.bld.z < 0.2) { let an = s.x * 2.0 * PI; let sq = sqrt(s.y) * 0.75; let sp = (0.16 + 0.42 * s.z) * (0.6 + 0.5 * U.lit.z); if (r.x < 0.9 * U.lit.z * dt * 9.0) { pts[id.x] = Pt(vec4f(U.lit.x + cos(an) * 0.03 * s.y, 0.012, U.lit.y + sin(an) * 0.03 * s.y, 3.0 + 3.0 * r.y), vec4f(cos(an) * sp * sq, sp, sin(an) * sp * sq, r.z * 0.7)); return; } }
    let ang = s.x * 2.0 * PI; let dr = vec2f(cos(ang), sin(ang));
    o += vec3f(dr.x, 0.0, dr.y) * rad * sqrt(s.y);
    var q = r.x;
    if (q < U.pr.x * dt) {
      let sp = U.pr.w * pow1 * (0.45 + 0.75 * s.z) * (0.8 + 0.35 * sin(U.cam.w * 3.1 + f32(vi))); let sq = 0.16 + 0.16 * w.y;
      a = Pt(vec4f(o, (4.0 + 3.0 * w.z) * life), vec4f(dr.x * sp * sq * w.y, sp, dr.y * sp * sq * w.y, w.z * 0.9));
    } else if (q < (U.pr.x + U.pr.y) * dt) {
      let sp = U.pr.w * (1.1 + 1.3 * s.z * s.z); let sq = 0.2 + 0.6 * w.y;
      a = Pt(vec4f(o, 12.0 * life), vec4f(dr.x * sp * sq, sp, dr.y * sp * sq, 1.0 + w.z * 0.9));
    } else if (q < (U.pr.x + U.pr.y + U.pr.z) * dt) {
      a = Pt(vec4f(o + vec3f(0.0, 0.1, 0.0), 5.0 + 9.0 * w.z), vec4f(dr.x * 0.2, U.pr.w * 0.8 * s.z, dr.y * 0.2, 2.0 + w.z * 0.9));
    }
    pts[id.x] = a; return;
  }
  let kind = floor(a.v.w); var v = a.v.xyz; a.p.w -= dt;
  let g = g3(a.p.xyz); var air = vec3f(U.wind.x, 0.0, U.wind.y);
  if (all(g > vec3f(0.0)) && all(g < vec3f(1.0))) { air = textureSampleLevel(tV, sL, g, 0.0).xyz; }
  if (kind > 1.5) {
    let j = R(id.x, 5u) * 2.0 - 1.0; v += (air + vec3f(0.0, 0.02, 0.0) - v) * min(1.0, dt * 2.6) + j * dt * 0.9;
  } else { v.y -= grav * dt; v += (air - v) * dt * select(0.10, 0.02, kind > 0.5) * U.wld.z; }
  var p = a.p.xyz + v * dt;
  let gh = textureSampleLevel(tN, sL, huv(p.xz), 0.0).w;
  if (p.y < max(gh, 0.0)) {
    if (gh > 0.0 && kind < 1.5) {
      let n = i32(textureDimensions(tN).x); let c = vec2i(huv(p.xz) * f32(n));
      if (all(c >= vec2i(0)) && all(c < vec2i(n))) { atomicAdd(&acc[u32(c.y * n + c.x)], select(9u, 60u, kind > 0.5)); }
    }
    if (kind > 0.5 && kind < 1.5 && gh > 0.0 && length(v) > 0.22) {
      let nn = textureSampleLevel(tN, sL, huv(p.xz), 0.0).xy; let N = vec3f(nn.x, sqrt(max(0.0, 1.0 - dot(nn, nn))), nn.y);
      v = reflect(v, N) * 0.42 + (R(id.x, 9u) - 0.5) * 0.12; p.y = gh + 0.004; a.p.w = min(a.p.w, 3.5);
    } else { a.p.w = 0.0; }
  }
  pts[id.x] = Pt(vec4f(p, a.p.w), vec4f(v, a.v.w));
}`;

export const TOWN = /* wgsl */`
struct House { a: vec4f, b: vec4f }; // x z rot size | health burn seed height
@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) {
  if (id.x >= arrayLength(&hs)) { return; }
  var h = hs[id.x]; let dt = U.wind.z; let uv = huv(h.a.xy); let n = textureSampleLevel(tN, sL, uv, 0.0);
  let l = textureSampleLevel(tL, sL, uv, 0.0); let s = textureSampleLevel(tS, sL, uv, 0.0);
  let hot = step(0.0025, l.x) * smoothstep(0.35, 0.6, l.y); let sg = smoothstep(0.018, 0.05, s.x) * (0.5 + s.y);
  // mud pushes walls in without setting them alight, and puts out what burns
  let m = textureSampleLevel(tW, sL, uv, 0.0); let mu = smoothstep(0.0020, 0.0060, m.x) * (0.35 + smoothstep(0.02, 0.16, length(m.zw)));
  h.b.x -= dt * (hot * 1.1 + sg * 1.4 + mu * 0.42); h.b.y = max(0.0, h.b.y - dt * mu * 1.5);
  if ((hot + sg > 0.02 || h.b.y > 0.01) && h.b.x < 0.85 && h.b.x > 0.0) { h.b.y = min(1.0, h.b.y + dt * 0.8); h.b.x -= dt * 0.12 * h.b.y; }
  if (h.b.x <= 0.0) { h.b.x = 0.0; h.b.y = max(0.0, h.b.y - dt * 0.09); }
  if (n.w < 0.0025 && h.b.x > 0.0) { h.b.x -= dt * 0.5; }
  if (U.sea.x > 0.0) { let w = textureSampleLevel(tE, sL, suv(h.a.xy), 0.0).x - n.w; let k = smoothstep(0.003, 0.012, w); h.b.x -= dt * k * 0.9; h.b.y = max(0.0, h.b.y - dt * k * 2.0); } // a wave over the quay
  if (U.wind.w < 3.0) { h.b.w = n.w; if (n.w < 0.0055 || length(n.xy) > 0.45) { h.a.w = 0.0; h.b.x = 0.0; h.b.y = 0.0; } }
  hs[id.x] = h;
}`;
export const PICK = /* wgsl */`
@compute @workgroup_size(1) fn main() {
  let n = vec2f(textureDimensions(tZ)); let c = vec2i(clamp(U.mouse.xy, vec2f(0.0), vec2f(0.999)) * n); let z = textureLoad(tZ, c, 0);
  if (z <= 0.0) { pick = vec4f(0.0); return; }
  let uv = (vec2f(c) + 0.5) / n; let q = U.ivp * vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, z, 1.0); let p = q.xyz / q.w;
  pick = vec4f(p, select(0.0, 1.0, all(abs(p.xz) < vec2f(L * 0.48))));
}`;
export const STATS = /* wgsl */`
struct House { a: vec4f, b: vec4f };
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let s = textureLoad(tA, vec2i(id.xy), 0); let n = textureDimensions(tA).x; let top = s.x + s.y;
  if (s.y > 0.001 && s.z > 0.4) { atomicAdd(&st[0], u32(s.y * 16384.0)); atomicAdd(&st[1], 1u); }
  if (top > 0.0) { atomicAdd(&st[2], 1u); if (s.w > 0.3 || s.y > 0.002) { atomicAdd(&st[15], 1u); } }
  atomicMax(&st[3], u32(max(top, 0.0) * 10000.0));
  if (id.x + id.y * n < arrayLength(&hs)) { let h = hs[id.x + id.y * n]; if (h.b.x > 0.3) { atomicAdd(&st[4], 1u); } if (h.b.y > 0.2) { atomicAdd(&st[5], 1u); } }
  let k = n / 64u;
  // a random cell where molten lava stands at the water's edge, and how many there are
  if (s.y > 0.0006 && s.z > 0.46 && top < 0.02 && top > -0.06 && U.wld.x < 1.5) {
    let c = vec2i(id.xy); let m = vec2i(i32(n) - 1); var lo = 9.0; for (var i = 0; i < 4; i++) { let q = textureLoad(tA, clamp(c + vec2i(select(3, -3, i < 2) * (1 - (i & 1)), select(3, -3, i < 2) * (i & 1)), vec2i(0), m), 0); lo = min(lo, q.x + q.y); }
    if (lo < 0.0) { atomicAdd(&st[13], 1u); atomicMax(&st[12], ((pcg3(vec3u(id.xy, u32(U.wind.w))).x & 0xfffu) << 20u) | (id.y * n + id.x)); }
  }
  // what the street camera stands in
  if (id.x == 0u && id.y == 0u) {
    let uv = huv(U.probe.xy); let l = textureSampleLevel(tL, sL, uv, 0.0); let g = g3(vec3f(U.probe.x, 0.15, U.probe.y)); atomicStore(&st[6], u32((textureSampleLevel(tN, sL, uv, 0.0).w + 1.0) * 1e6)); atomicStore(&st[7], u32(textureSampleLevel(tS, sL, uv, 0.0).x * 1e6));
    atomicStore(&st[8], u32(select(0.0, l.y, l.x > 0.0006) * 1e4)); atomicStore(&st[9], u32(textureSampleLevel(tW, sL, uv, 0.0).x * 1e6)); atomicStore(&st[10], u32(min(textureSampleLevel(tLV, sL, g, 0.0).y, 100.0) * 1e4));
  }
  if (all(id.xy % 2u == vec2u(0u))) { let w = textureLoad(tW, vec2i(id.xy / 2u), 0); atomicAdd(&st[14], u32(w.y * 1e5)); if (w.x > 0.0008 && s.x + s.y > 0.0) { atomicAdd(&st[11], 1u); } }
  if (id.x % k == k / 2u && id.y % k == k / 2u) { atomicStore(&st[16u + (id.y / k) * 64u + id.x / k], u32(clamp(top + 2.0, 0.0, 8.0) * 100000.0)); }
}`;

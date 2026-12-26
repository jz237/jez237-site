import { FULLVS } from './common.wgsl.js';

export const SKY = /* wgsl */`
const RG = 6360.0; const RT = 6440.0;
const BR = vec3f(5.8e-3, 13.5e-3, 33.1e-3); const BM = 3.2e-3; const BO = vec3f(0.65e-3, 1.881e-3, 0.085e-3);
fn hit(o: vec3f, d: vec3f, r: f32) -> vec2f { let b = dot(o, d); let c = dot(o, o) - r * r; let h = b * b - c; if (h < 0.0) { return vec2f(1e9, -1e9); } let s = sqrt(h); return vec2f(-b - s, -b + s); }
fn od(o: vec3f, d: vec3f) -> vec3f { let t = hit(o, d, RT).y; var s = vec3f(0.0); let n = 8; let st = t / f32(n);
  for (var i = 0; i < n; i++) { let h = length(o + d * st * (f32(i) + 0.5)) - RG; s += vec3f(exp(-h / 8.0), exp(-h / 1.4), max(0.0, 1.0 - abs(h - 25.0) / 15.0)) * st; } return s; }
fn scat(d: vec3f, sd: vec3f) -> vec3f {
  let o = vec3f(0.0, RG + 0.6, 0.0); var t = hit(o, d, RT).y; let gr = hit(o, d, RG); if (gr.x > 0.0 && gr.x < 1e8) { t = gr.x; }
  let n = 22; var a = vec2f(0.0); var R = vec3f(0.0); var M = vec3f(0.0); var last = 0.0;
  for (var i = 0; i < n; i++) {
    let f = (f32(i) + 1.0) / f32(n); let x = t * f * f; let st = x - last; let p = o + d * (last + st * 0.5); last = x; let h = length(p) - RG;
    let de = vec2f(exp(-h / 8.0), exp(-h / 1.4)) * st; a += de;
    let sh = hit(p, sd, RG - 3.0); let lit = select(1.0, 0.0, sh.x > 0.0 && sh.x < 1e8);
    let ls = od(p, sd); let tau = BR * (a.x + ls.x) + BM * 1.1 * (a.y + ls.y) + BO * ls.z * 1.15; let at = exp(-tau) * lit;
    // cheap multiple scattering term keeps twilight blue instead of black
    let ms = exp(-BR * a.x * 0.5) * mix(vec3f(0.36, 0.55, 0.95) * 0.032, vec3f(0.080), smoothstep(-0.03, 0.35, sd.y)) * smoothstep(-0.30, 0.03, sd.y);
    R += de.x * (at + ms); M += de.y * (at + ms * 0.4);
  }
  let c = dot(d, sd); return R * BR * (3.0 / (16.0 * PI)) * (1.0 + c * c) + M * BM * (hgp(c, 0.76) * 0.8 + 0.02);
}
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = vec2f(textureDimensions(o2)); let uv = (vec2f(id.xy) + 0.5) / n; let az = (uv.x - 0.5) * 2.0 * PI; let q = uv.y * 2.0 - 1.0; let el = sign(q) * q * q * PI * 0.5;
  let d = vec3f(cos(el) * cos(az), sin(el), cos(el) * sin(az));
  var c = scat(vec3f(d.x, max(d.y, -0.004), d.z), U.sund.xyz) * U.sun.w;
  let nt = U.sunc.w; c += nt * mix(vec3f(0.010, 0.016, 0.030), vec3f(0.003, 0.005, 0.014), sat(d.y * 1.4 + 0.1));
  c += nt * vec3f(0.05, 0.065, 0.10) * pow(sat(dot(d, U.sun.xyz)), 24.0) * 0.6;
  // eruption paints the haze
  c *= mix(1.0, 0.72, smoothstep(0.0, -0.3, d.y));
  textureStore(o2, id.xy, vec4f(c, 1.0));
}`;

export const OCEAN = /* wgsl */`
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = f32(textureDimensions(o2).x); let p = (vec2f(id.xy) + 0.5) / n * 2.0 * PI; let t = U.cam.w; var s = vec3f(0.0);
  let wa = atan2(U.wind.y, U.wind.x + 1e-4);
  for (var i = 0; i < 44; i++) {
    let r = h3(vec3u(u32(i), 5u, 77u)); let f = 3.6 + pow(f32(i) / 44.0, 1.7) * 44.0; let a = wa + (r.x - 0.5) * 2.7;
    let k = round(vec2f(cos(a), sin(a)) * f); let kl = max(length(k), 1.0); let am = 0.66 / pow(kl, 1.32);
    let ph = dot(k, p) - t * (sqrt(kl) * 0.62) + r.y * 6.283; let c = cos(ph);
    s += vec3f(k * c * am * 0.42, sin(ph) * am);
  }
  textureStore(o2, id.xy, vec4f(s, dot(s.xy, s.xy))); // the mips average this too, so far water knows how rough it is
}`;

// ---------- shared lighting used by every surface and by water reflections ----------
const SKYL = `fn skyL(d: vec3f) -> vec3f { return textureSampleLevel(tSky, sR, skyuv(normalize(d)), 0.0).rgb; }
`;
export const LIT = SKYL + /* wgsl */`
fn glowAt(xz: vec2f, h: f32) -> vec3f {
  let uv = huv(xz); let l = clamp(log2(1.0 + h * 26.0), 0.0, 6.0); var s = vec3f(0.0);
  for (var i = 1; i < 7; i++) { let f = f32(i); if (f + 0.99 < l) { continue; } s += textureSampleLevel(tG, sL, uv, f).rgb * 0.17 * exp(-max(0.0, l - f) * 0.6); }
  return s * exp(-h * 0.55);
}
fn craterGlow() -> f32 { return U.er.x * 0.35 + U.pr.x * 0.012; }
fn aerial(c: vec3f, wp: vec3f) -> vec3f {
  let v = wp - U.cam.xyz; let d = length(v); let r = v / d; let hz = exp(-max(wp.y, 0.0) * 0.55) * 0.6 + 0.4;
  let ext = exp(-d * U.amb.w * hz * vec3f(0.8, 1.0, 1.35)); let ins = skyL(vec3f(r.x, max(r.y, 0.0) * 0.4 + mix(0.035, 0.012, smoothstep(15.0, 140.0, d)), r.z));
  return mix(c * ext + ins * (1.0 - ext), ins, smoothstep(90.0, 280.0, d));
}
fn plumeShade(p: vec3f) -> vec2f {
  let g = g3(p + vec3f(0.0, 0.12, 0.0)); if (any(g < vec3f(0.0)) || any(g > vec3f(1.0))) { return vec2f(1.0); }
  let v = textureSampleLevel(tLV, sL, g, 0.0); return exp(-vec2f(v.x * 3.2, v.y * 1.1));
}
`;

export const SKYDRAW = FULLVS + SKYL + /* wgsl */`
@fragment fn fs(i: FV) -> @location(0) vec4f {
  // the haze over the far sea uses the same lowest strip of sky, so the two meet without a line
  let d = raydir(i.uv); var c = skyL(vec3f(d.x, sqrt(max(d.y, 0.0) * max(d.y, 0.0) + 0.000144), d.z));  let up = max(d.y, 0.0); let night = U.sunc.w;
  // sun / moon discs
  let sd = dot(d, U.sund.xyz); let tr = smoothstep(-0.03, 0.05, d.y);
  c += (U.sunc.rgb * 34.0 * (1.0 - night)) * smoothstep(0.99990, 0.99997, sd) * tr;
  if (night > 0.02) {
    let md = dot(d, U.sun.xyz); let u = normalize(cross(U.sun.xyz, vec3f(0.0, 1.0, 0.0))); let w = cross(u, U.sun.xyz);
    let q = vec2f(dot(d, u), dot(d, w)) / 0.013; let r2 = dot(q, q);
    if (md > 0.0 && r2 < 1.0) { let n = vec3f(q, sqrt(1.0 - r2)); let m = textureSampleLevel(tNo, sR, n * 0.21 + 0.4, 0.0); c += night * vec3f(0.9, 0.93, 1.0) * (0.55 + 0.7 * m.z - 0.5 * smoothstep(0.5, 0.75, m.w)) * sat(n.z * 0.6 + 0.5); }
    // stars and a faint galactic band
    let gp = d * 230.0; let ce = floor(gp); let h = h3(bitcast<vec3u>(vec3i(ce) + 4096)); let f = fract(gp) - 0.5 - (h - 0.5) * 0.6;
    let tw = 0.75 + 0.25 * sin(U.cam.w * (2.0 + h.z * 5.0) + h.x * 40.0);
    let bx = dot(d, normalize(vec3f(0.5, 0.45, -0.74))) * 3.2; let band = exp(-bx * bx); let mw = textureSampleLevel(tNo, sR, d * 0.8, 0.0);
    let br = step(0.90 - band * 0.16, h.x) * (pow(h.y, 9.0) * 2.4 + 0.10 * h.y * h.y);
    c += night * smoothstep(0.0, 0.18, d.y) * (mix(vec3f(1.0, 0.8, 0.62), vec3f(0.7, 0.82, 1.0), h.z) * br * tw * smoothstep(0.24, 0.05, length(f)) + vec3f(0.022, 0.022, 0.03) * band * smoothstep(0.35, 0.75, mw.z) * (0.4 + mw.x));
  }
  // high cloud sheets
  if (d.y > 0.015) {
    let t = 9.0 / (d.y + 0.02); let p = d.xz * t * 0.0052 + U.wind.xy * U.cam.w * 0.0009;
    let a = textureSampleLevel(tNo, sR, vec3f(p.x * 0.9, 0.31, p.y * 2.3), 0.0); let b = textureSampleLevel(tNo, sR, vec3f(p.x * 3.7 + a.w * 0.3, 0.7, p.y * 8.1), 0.0);
    let k = smoothstep(0.50, 0.86, a.w * 0.72 + b.z * 0.38) * smoothstep(0.015, 0.16, d.y) * 0.62;
    let lit = U.sunc.rgb * (0.10 + 0.55 * pow(sat(sd * 0.5 + 0.5), 5.0)) + U.amb.rgb * 0.55 + night * 0.002;
    c = mix(c, lit, k);
  }
  // ground glow bleeding into the horizon haze below the crater
  return vec4f(c, 1.0);
}`;

export const TERRAINDRAW = LIT + /* wgsl */`
override GRID: u32 = 1024u; override STEP: u32 = 1u; override FLOW: i32 = 1;
struct TV { @builtin(position) pos: vec4f, @location(0) wp: vec3f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> TV {
  let c = vec2u(i % GRID, i / GRID) * STEP; let n = f32(textureDimensions(tA).x); let s = textureLoad(tA, c, 0);
  let xz = ((vec2f(c) + 0.5) / n - 0.5) * L; var o: TV; o.wp = vec3f(xz.x, s.x + s.y, xz.y); o.pos = U.vp * vec4f(o.wp, 1.0); return o;
}
fn det(p: vec2f, s: f32) -> vec4f { return textureSample(tDt, sA, p * s); }
@fragment fn fs(i: TV) -> @location(0) vec4f {
  let wp = i.wp; let uv = huv(wp.xz); let N0 = textureSampleLevel(tN, sL, uv, 0.0); let L0 = textureSampleLevel(tL, sL, uv, 0.0);
  // fresh rock is stored per cell, so blend four by hand to avoid stair steps
  let aq = uv * vec2f(textureDimensions(tA)) - 0.5; let ac = vec2i(floor(aq)); let af = fract(aq); let am = vec2i(textureDimensions(tA)) - 1;
  let aw = mix(mix(textureLoad(tA, clamp(ac, vec2i(0), am), 0).w, textureLoad(tA, clamp(ac + vec2i(1, 0), vec2i(0), am), 0).w, af.x), mix(textureLoad(tA, clamp(ac + vec2i(0, 1), vec2i(0), am), 0).w, textureLoad(tA, clamp(ac + vec2i(1, 1), vec2i(0), am), 0).w, af.x), af.y); let B = textureSampleLevel(tB, sL, uv, 0.0);
  var n = normalize(vec3f(N0.x, sqrt(max(0.02, 1.0 - dot(N0.xy, N0.xy))), N0.y)); let gn0 = n;
  let V = normalize(U.cam.xyz - wp); let dist = length(U.cam.xyz - wp);
  // rock detail: planar plus a side projection on cliffs
  let side = select(wp.zy, wp.xy, abs(n.z) > abs(n.x)); let sw = smoothstep(0.55, 0.85, 1.0 - n.y);
  let d1 = mix(det(wp.xz, 0.55), det(side, 0.55), sw); let d2 = mix(det(wp.zx, 2.3), det(side.yx, 2.3), sw); let d3 = det(wp.xz + 0.3, 9.0);
  let near = smoothstep(9.0, 1.5, dist);
  var dn = (d1.xy - 0.5) * 1.5 + (d2.xy - 0.5) * 1.2 + (d3.xy - 0.5) * 1.1 * near;
  let gx = dpdx(wp.xz) * 3.4; let gy = dpdy(wp.xz) * 3.4; let hgt = wp.y; let slope = 1.0 - n.y; let big = textureSampleLevel(tNo, sR, vec3f(wp.xz * 0.11, 0.2), 0.0); let mid = textureSampleLevel(tNo, sR, vec3f(wp.xz * 0.5, 0.6), 0.0);
  // cover types
  var alb = mix(vec3f(0.060, 0.053, 0.050), vec3f(0.150, 0.122, 0.102), sat(d1.z * 0.8 + d2.z * 0.4 - 0.2));
  alb = mix(alb, vec3f(0.19, 0.085, 0.048) * (0.6 + d2.z * 0.7), smoothstep(1.35, 2.1, hgt + (big.z - 0.5) * 1.0) * 0.62 * smoothstep(0.3, 0.7, mid.x));
  alb = mix(alb, vec3f(0.24, 0.21, 0.17) * (0.6 + 0.6 * d1.z), smoothstep(0.18, 0.05, slope) * smoothstep(0.62, 0.4, hgt) * 0.4);
  let scorch = B.x; let fresh = smoothstep(0.25, 0.75, aw + (d2.z - 0.5) * 0.5 * step(0.01, aw));
  let vegH = 0.92 + (big.w - 0.5) * 1.5 + (mid.z - 0.5) * 0.5;
  let veg = smoothstep(vegH, vegH - 0.38, hgt) * smoothstep(0.50, 0.26, slope + (d1.z - 0.5) * 0.22) * smoothstep(0.018, 0.05, hgt) * (1.0 - scorch) * (1.0 - fresh);
  let tree = textureSample(tNo, sR, vec3f(wp.xz * 2.1, 0.5)); let tr2 = textureSample(tNo, sR, vec3f(wp.zx * 5.7, 0.1));
  let forest = smoothstep(0.38, 0.62, mid.w + (big.x - 0.4) * 0.7) ;
  let vcol = mix(vec3f(0.105, 0.115, 0.042) * (0.6 + d1.z * 0.6), vec3f(0.024, 0.046, 0.017) * (0.35 + 1.5 * tr2.x), forest);
  alb = mix(alb, vcol, veg);
  dn = mix(dn, dn * 0.3 + (vec2f(tr2.y, tree.y) - 0.4) * 1.0 * forest, veg);
  let snow = smoothstep(1.62, 2.0, hgt + (d1.z - 0.5) * 0.35 + (big.z - 0.5) * 0.7 + n.y * 0.32 - 0.24) * smoothstep(0.62, 0.36, slope) * (1.0 - scorch) * (1.0 - fresh) * smoothstep(0.38, 0.62, length(wp.xz));
  alb = mix(alb, vec3f(0.80, 0.84, 0.90), snow); dn *= 1.0 - snow * 0.6;
  alb = mix(alb, alb * vec3f(0.30, 0.27, 0.26), scorch * 0.85);
  // black pahoehoe laid down by this eruption
  let rope = textureSampleLevel(tDt, sR, wp.xz * 1.4, 0.0); alb = mix(alb, vec3f(0.020, 0.019, 0.021) * (0.7 + rope.z), fresh); dn = mix(dn, (rope.xy - 0.5) * 2.4 + (d3.xy - 0.5) * near, fresh);
  // ash slides off steep rock and drifts pale and smooth into the hollows
  let steep = smoothstep(0.74, 0.46, gn0.y); let holl = sat(N0.z * 1.2); let ash = sat(B.y * (0.5 + n.y * 0.9) + (d1.z - 0.5) * 0.25 * B.y) * (1.0 - 0.82 * steep) * (1.0 - sat(L0.x * 400.0)); alb = mix(alb, vec3f(0.155, 0.148, 0.142) * (0.80 + 0.3 * d1.z + 0.35 * holl), ash * 0.92); dn *= 1.0 - ash * 0.5;
  let wet = smoothstep(0.03, 0.004, hgt); alb = mix(alb, vec3f(0.045, 0.042, 0.042), wet * 0.8);
  // rain-soaked ground
  let soak = max(wet, U.mouse.w * 0.7);
  n = normalize(n + vec3f(dn.x, 0.0, dn.y) * 0.85);
  let sh = textureSampleLevel(tSh, sL, uv, 0.0); let ps = plumeShade(wp); let ndl = sat(dot(n, U.sun.xyz));
  let shd = smoothstep(0.0, 1.0, sh.x) * ps.x; let ao = sh.y * (0.55 + 0.45 * sat(d1.z * 1.4)) * sat(1.0 - max(N0.z, 0.0) * 0.4) * (0.72 + 0.56 * d2.z);
  let sunl = U.sunc.rgb * ndl * shd;
  // shade is lit by the part of the sky each face looks at, so gullies still read out of the sun
  var c = alb * (sunl + (U.amb.rgb * (0.45 + 0.35 * n.y) + skyL(vec3f(n.x, 0.25, n.z)) * (1.0 - 0.5 * n.y) * 0.30) * ao * ps.y);
  // moonlit / wet sheen
  let H = normalize(V + U.sun.xyz); let rough = mix(0.62, 0.22, max(soak, fresh * 0.55)); let a2 = pow(rough, 4.0); let nh = sat(dot(n, H)); let dd = a2 / (PI * pow(nh * nh * (a2 - 1.0) + 1.0, 2.0));
  c += U.sunc.rgb * shd * ndl * min(dd, 12.0) * 0.045 * (0.2 + soak + fresh * (1.0 - ash));
  // light thrown by lava, crater and lightning
  let gl = glowAt(wp.xz + n.xz * 0.18, 0.0) * (0.5 + 0.5 * n.y);
  let cv = U.vent.xyz + vec3f(0.0, 0.45, 0.0) - wp; let cd = dot(cv, cv); let cg = vec3f(1.0, 0.33, 0.07) * craterGlow() * sat(dot(n, cv / sqrt(cd))) / (0.35 + cd) * ps.y;
  c += (alb * 1.6 + 0.012) * (gl * 0.95 + cg * 1.7);
  let bv = U.bolt.xyz - wp; let bd = dot(bv, bv); c += alb * vec3f(0.62, 0.72, 1.0) * U.bolt.w * (0.25 + sat(dot(n, bv / sqrt(bd)))) / (1.0 + bd) * 0.45;

  // ---- molten lava ----
  let cov = smoothstep(0.0004, 0.0024, L0.x + (d2.z - 0.5) * 0.0006);
  if (cov > 0.001) {
    let sp = length(L0.zw); let fdir = L0.zw / max(sp, 1e-4); let fl = fdir * min(sp * 0.45, 0.045); let t = U.cam.w * 0.42;
    let p0 = fract(t); let p1 = fract(t + 0.5); let w = abs(1.0 - 2.0 * p0);
    let wq = wp.xz * 3.4;
    let q0 = wq - fl * (p0 - 0.5) * 5.0; let q1 = wq + 0.37 - fl * (p1 - 0.5) * 5.0;
    // moving crust is dragged out along the flow: cracks that run with it survive, cracks across it close. Still lava keeps its plates. Most rivers run at 0.02 to 0.1
    let str = smoothstep(0.008, 0.05, sp); let fd = fdir * 0.040 * str; var l0 = vec4f(0.0); var l1 = vec4f(0.0); var w0 = 0.0; var w1 = 0.0;
    for (var k = -FLOW; k <= FLOW; k++) { let a = textureSampleGrad(tDt, sA, q0 + fd * f32(k), gx, gy); let b = textureSampleGrad(tDt, sA, q1 + fd * f32(k), gx, gy); l0 += a; l1 += b; w0 = max(w0, a.w); w1 = max(w1, b.w); }
    l0 /= f32(FLOW * 2 + 1); l1 /= f32(FLOW * 2 + 1); l0.w = mix(l0.w, w0, 0.45 * str); l1.w = mix(l1.w, w1, 0.45 * str);
    let m0 = textureSampleGrad(tDt, sA, q0 * 0.31, gx * 0.31, gy * 0.31); let m1 = textureSampleGrad(tDt, sA, q1 * 0.31, gx * 0.31, gy * 0.31);
    let l = mix(l0, l1, w); let m = mix(m0, m1, w);
    let bank = (1.0 - smoothstep(0.0012, 0.0075, L0.x + (d2.z - 0.5) * 0.002)) * smoothstep(0.6, 0.25, sp); let T = L0.y * (1.0 - 0.20 * bank); let crust = sat(smoothstep(1.05, 0.62, T) * 0.75 + 0.50 * smoothstep(0.14, 0.02, sp) + 0.12 + 0.35 * bank);
    let cr = 1.0 - smoothstep(0.02, mix(0.80, 0.24, crust), l.w); let fine = (1.0 - smoothstep(0.02, 0.22, m.w)) * 1.3 + 0.30 * smoothstep(0.45, 0.8, m.z);
    let surf = T * mix(0.94 + 0.1 * (m.z - 0.5), 0.25 + 0.66 * sat(max(cr * 0.85, fine * 0.55) + 0.25 * smoothstep(0.4, 0.9, m.z) * cr) - 0.12 * (l.z - 0.5), crust * 0.95 + 0.05);
    var e = bb(surf) * 0.80; let ln = normalize(gn0 + vec3f(l.x - 0.5, 0.0, l.y - 0.5) * 1.8);
    let skin = vec3f(0.022, 0.019, 0.019) * (U.sunc.rgb * sat(dot(ln, U.sun.xyz)) * shd + U.amb.rgb * ao + gl * 0.6);
    let fr = pow(1.0 - sat(dot(ln, V)), 4.0); let lc = skin + e + skyL(reflect(-V, ln)) * fr * 0.10 * ps.y;
    c = mix(c, lc, cov);
  }
  // sculpt cursor
  if (U.brush.w > 0.0 && pick.w > 0.0) {
    let r = length(wp.xz - pick.xz); let ring = smoothstep(0.022, 0.0, abs(r - U.brush.y)) + 0.35 * smoothstep(0.012, 0.0, abs(r - U.brush.y * 0.5)); let col = array<vec3f, 5>(vec3f(0.9, 0.75, 0.5), vec3f(0.55, 0.75, 0.9), vec3f(2.4, 0.7, 0.15), vec3f(0.4, 0.8, 1.5), vec3f(2.4, 0.5, 0.15))[u32(min(U.brush.x, 4.0))];
    c += col * ring * 0.8 / U.sund.w;
  }
  return vec4f(aerial(c, wp), 1.0);
}`;

export const OCEANDRAW = LIT + /* wgsl */`
struct OV { @builtin(position) pos: vec4f, @location(0) wp: vec3f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> OV {
  // polar disc: dense near the island, reaching the horizon
  let q = i / 6u; let k = i % 6u; let a = q % 96u; let r = q / 96u; let ox = select(0u, 1u, k == 1u || k == 2u || k == 4u); let oy = select(0u, 1u, k == 2u || k == 4u || k == 5u);
  let an = f32(a + ox) / 96.0 * 2.0 * PI; let rr = 0.0 + 26.0 * (exp(f32(r + oy) * 0.33) - 1.0);
  var o: OV; o.wp = vec3f(cos(an) * rr * 0.12, 0.0, sin(an) * rr * 0.12); o.pos = U.vp * vec4f(o.wp, 1.0); return o;
}
@fragment fn fs(i: OV) -> @location(0) vec4f {
  let wp = i.wp; let V0 = U.cam.xyz - wp; let dist = length(V0); let V = V0 / dist; let uv = huv(wp.xz); let inside = all(abs(wp.xz) < vec2f(L * 0.495));
  let bed = select(-1.2, textureSampleLevel(tN, sL, uv, 0.0).w, inside); let depth = max(-bed, 0.0);
  let ro2 = mat2x2f(0.819, 0.574, -0.574, 0.819); let w1 = textureSample(tOc, sA, wp.xz * 1.55); let w2 = textureSample(tOc, sA, (ro2 * wp.xz) * 0.62 + 0.3); let w3 = textureSample(tOc, sA, wp.xz * 7.3 + 0.7);
  let gust = textureSample(tNo, sR, vec3f(wp.xz * 0.055 + U.wind.xy * U.cam.w * 0.002, 0.8)); let ws = vec3f(0.085, 0.060, 0.06 * smoothstep(4.0, 0.5, dist));
  let calm = smoothstep(0.0, 0.12, depth); let sk = (0.35 + 0.65 * calm) * (0.7 + length(U.wind.xy) * 0.7) * (0.70 + 0.65 * smoothstep(0.25, 0.75, gust.z)); var sl = (w1.xy * ws.x + (w2.xy * ro2) * ws.y + w3.xy * ws.z) * sk;
  // slope lost to filtering comes back as roughness: a wide glow far out instead of a mirror
  let lost = dot(ws * ws, max(vec3f(w1.a - dot(w1.xy, w1.xy), w2.a - dot(w2.xy, w2.xy), w3.a - dot(w3.xy, w3.xy)), vec3f(0.0))) * sk * sk;
  // collapse tsunami + blast ring racing over the water
  let rad = length(wp.xz - U.vent.xz); var foam = 0.0;
  if (U.coll.w > 0.0) { let x = (rad - U.coll.z) / 0.16; let g = exp(-x * x) * U.coll.w; sl += normalize(wp.xz) * x * g * 0.55; let fn1 = textureSampleLevel(tNo, sR, vec3f(wp.xz * 0.9, U.cam.w * 0.04), 0.0); foam += g * smoothstep(0.25, 0.7, fn1.x * 0.6 + fn1.z * 0.4) * 0.8; }
  if (U.shock.y > 0.0) { let x = (rad - U.shock.x) / 0.10; sl += normalize(wp.xz) * exp(-x * x) * U.shock.y * 0.16; }
  var n = normalize(vec3f(-sl.x, 1.0, -sl.y)); let ndv = clamp(dot(n, V), 0.02, 1.0); n = normalize(n + V * 0.12 * smoothstep(0.14, 0.0, dot(n, V)));
  let F = 0.02 + 0.98 * pow(1.0 - ndv, 5.0) / (1.0 + 1.1 * smoothstep(0.25, 0.0, ndv)); var R = reflect(-V, n); R.y = abs(R.y) + 0.05 + 0.05 * smoothstep(2.0, 30.0, dist); R = normalize(R);
  let ps = plumeShade(wp); let sh = select(1.0, textureSampleLevel(tSh, sL, uv, 0.0).x, inside);
  var rc = skyL(R); let glit = U.sunc.rgb * sh * ps.x;
  // march the reflection through terrain and plume
  var t = 0.03 + 0.05 * ign(i.pos.xy, U.wind.w); var T = 1.0; var acc = vec3f(0.0);
  if (length(wp.xz) < 26.0) {
    for (var k = 0; k < 40; k++) {
      let p = wp + R * t; let st = t * 0.115 + 0.03;
      if (p.y > BY || t > 30.0) { break; }
      if (all(abs(p.xz) < vec2f(L * 0.49))) {
        let huvp = huv(p.xz); let hh = textureSampleLevel(tN, sL, huvp, 0.0);
        if (p.y < hh.w) {
          let nn = normalize(vec3f(hh.x, sqrt(max(0.05, 1.0 - dot(hh.xy, hh.xy))), hh.y)); let s2 = textureSampleLevel(tSh, sL, huvp, 0.0);
          rc = vec3f(0.075, 0.072, 0.062) * (U.sunc.rgb * sat(dot(nn, U.sun.xyz)) * s2.x + U.amb.rgb * s2.y) + textureSampleLevel(tG, sL, huvp, 1.0).rgb * 0.9 + glowAt(p.xz, 0.0) * 0.12; rc = aerial(rc, p); break;
        }
        let g = g3(p); let q = textureSampleLevel(tD, sL, g, 0.0); let de = q.x + q.z * 0.5;
        if (de > 0.01) {
          let lv = textureSampleLevel(tLV, sL, g, 0.0); let a = 1.0 - exp(-de * st * 9.0); let col = mix(vec3f(0.36, 0.33, 0.31), vec3f(0.85), sat(q.z * 2.0 / (q.x + 0.1)));
          acc += T * a * (col * (U.sunc.rgb * exp(-lv.x * 4.0) * 0.30 + U.amb.rgb * exp(-lv.y * 1.4) * 0.8 + glowAt(p.xz, max(p.y - hh.w, 0.0)) * 0.5) + bb(0.3 + q.w * 0.7) * q.w * 1.2); T *= 1.0 - a;
        }
      }
      t += st;
    }
  }
  rc = acc + rc * T;
  let H = normalize(V + U.sun.xyz); let nh = sat(dot(n, H)); let ro = 0.055 + 0.05 * smoothstep(3.0, 30.0, dist); let a2 = ro * ro + lost; let D = a2 / (PI * pow(nh * nh * (a2 - 1.0) + 1.0, 2.0));
  let spec = glit * min(D, 60.0) * F * 0.35;
  let ex = exp(-depth * vec3f(26.0, 9.0, 6.5)); let sunin = U.sunc.rgb * sat(U.sun.y + 0.12) * ps.x * sh + U.amb.rgb * ps.y;
  var body = (vec3f(0.004, 0.022, 0.034) * (1.0 - ex) + vec3f(0.075, 0.095, 0.075) * ex) * sunin;
  body += glowAt(wp.xz, 0.0) * vec3f(0.35, 0.16, 0.06) * 0.7;
  // surf, boiling entry
  let sf = textureSample(tNo, sR, vec3f(wp.xz * 1.9, U.cam.w * 0.05)); let lap = sin(depth * 210.0 - U.cam.w * 1.7 + sf.w * 7.0) * 0.5 + 0.5;
  foam += smoothstep(0.034, 0.002, depth + (sf.x - 0.4) * 0.02) * (0.35 + 0.65 * lap) * step(0.0001, depth); let boil = select(0.0, textureSampleLevel(tG, sL, uv, 2.0).a, inside); foam += smoothstep(0.02, 0.3, boil) * smoothstep(0.35, 0.6, sf.x);
  foam += smoothstep(0.62, 0.9, (w1.z * 0.4 + w2.z * 0.3 + w3.z * 0.6) * 2.0 + sf.z * 0.4) * 0.30 * length(U.wind.xy);
  var c = mix(body, rc, F) + spec; c = mix(c, vec3f(0.72, 0.76, 0.78) * (sunin * 0.8 + glowAt(wp.xz, 0.0) * 0.6), sat(foam) * 0.8);
  let bv = U.bolt.xyz - wp; c += vec3f(0.62, 0.72, 1.0) * U.bolt.w * (0.004 + F * 0.03) / (1.0 + dot(bv, bv) * 0.4);
  return vec4f(aerial(c, wp), 1.0);
}`;

export const HOUSEDRAW = LIT + /* wgsl */`
struct House { a: vec4f, b: vec4f };
struct HV { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) q: vec4f, @location(3) st: vec4f };
@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> HV {
  // box walls (24) + gable roof (18)
  let h = hs[k]; let c = i / 6u; let e = i % 6u; let s = h.a.w; let hw = vec3f(s, s * (0.55 + 0.5 * fract(h.b.z * 7.3)), s * (1.1 + 0.7 * fract(h.b.z * 3.1)));
  let qx = select(-1.0, 1.0, e == 1u || e == 2u || e == 4u); let qy = select(0.0, 1.0, e == 2u || e == 4u || e == 5u);
  var p = vec3f(0.0); var n = vec3f(0.0); var uv = vec2f(qx, qy); var roof = 0.0;
  if (c < 4u) { let sg = select(-1.0, 1.0, (c & 1u) == 1u); if (c < 2u) { p = vec3f(qx * hw.x, qy * hw.y, sg * hw.z); n = vec3f(0.0, 0.0, sg); } else { p = vec3f(sg * hw.x, qy * hw.y, qx * hw.z); n = vec3f(sg, 0.0, 0.0); uv.x *= hw.z / hw.x; } }
  else if (c < 6u) { let sg = select(-1.0, 1.0, c == 5u); p = vec3f(sg * mix(hw.x * 1.12, 0.0, qy), hw.y + qy * s * 0.62, qx * hw.z * 1.06); n = normalize(vec3f(sg * 0.62, 1.0, 0.0)); roof = 1.0; }
  else { let sg = select(-1.0, 1.0, e >= 3u); let j = e % 3u; p = vec3f(select(select(-hw.x, hw.x, j == 1u), 0.0, j == 2u), hw.y + select(0.0, s * 0.62, j == 2u), sg * hw.z); n = vec3f(0.0, 0.0, sg); uv = vec2f(9.0); }
  let ruin = smoothstep(0.35, 0.0, h.b.x); p.y *= 1.0 - ruin * 0.72; let cr = cos(h.a.z); let sr = sin(h.a.z);
  let gy = min(textureSampleLevel(tN, sL, huv(h.a.xy), 0.0).w, h.b.w + 0.01); var o: HV;
  o.wp = vec3f(h.a.x + p.x * cr - p.z * sr, gy - 0.004 + p.y, h.a.y + p.x * sr + p.z * cr); o.n = vec3f(n.x * cr - n.z * sr, n.y, n.x * sr + n.z * cr);
  o.pos = U.vp * vec4f(o.wp, 1.0); o.q = vec4f(uv, roof, h.b.z); o.st = vec4f(h.b.x, h.b.y, 0.0, 0.0); return o;
}
@fragment fn fs(i: HV) -> @location(0) vec4f {
  let r = i.q.w; let wall = mix(vec3f(0.62, 0.56, 0.47), vec3f(0.40, 0.33, 0.28), fract(r * 5.7)) * mix(vec3f(1.0), vec3f(0.8, 0.95, 1.05), step(0.7, fract(r * 9.1))); let rf = mix(vec3f(0.30, 0.09, 0.05), vec3f(0.12, 0.13, 0.15), step(0.6, fract(r * 13.7)));
  var alb = mix(wall, rf, i.q.z) * 0.8; let dead = smoothstep(0.6, 0.0, i.st.x); alb = mix(alb, vec3f(0.018), dead); let n = normalize(i.n); let ps = plumeShade(i.wp);
  let sh = textureSampleLevel(tSh, sL, huv(i.wp.xz), 0.0).x;
  var c = alb * (U.sunc.rgb * sat(dot(n, U.sun.xyz)) * sh * ps.x + U.amb.rgb * (0.6 + 0.4 * n.y) * ps.y + glowAt(i.wp.xz, 0.0) * 1.4);
  let g = fract(vec2f(i.q.x * 1.5 + 0.5, i.q.y * 1.6 + 0.1)); let win = step(0.28, g.x) * step(g.x, 0.72) * step(0.3, g.y) * step(g.y, 0.8) * (1.0 - i.q.z) * step(i.q.x, 5.0);
  let dark = sat(1.0 - dot(U.sunc.rgb, vec3f(0.3)) * ps.x * 0.9); c += vec3f(1.0, 0.56, 0.20) * win * step(0.25, fract(r * 31.0)) * (1.0 - dead) * dark * 4.5;
  let fl = textureSampleLevel(tNo, sR, i.wp * vec3f(9.0, 5.0, 9.0) - vec3f(0.0, U.cam.w * 1.4, 0.0), 0.0); c += bb(0.35 + 0.75 * fl.z) * i.st.y * smoothstep(0.35, 0.6, fl.x) * 2.0;
  return vec4f(aerial(c, i.wp), 1.0);
}`;

// ===================== volumetrics: ash, steam, surge =====================
export const VOLUME = FULLVS + LIT + /* wgsl */`
override STEPS: i32 = 110; override TAPS: i32 = 2;
struct VO { @location(0) c: vec4f, @location(1) d: vec4f };
fn nz(p: vec3f, lod: vec2f) -> f32 { let a = textureSampleLevel(tNo, sR, p * 0.42, 0.0); let b = textureSampleLevel(tNo, sR, p * 1.35 + 0.37, 0.0); let c = textureSampleLevel(tNo, sR, p * 3.3 + 0.11, 0.0); return a.x * 0.46 + mix(0.5, b.y, lod.x) * 0.36 + mix(0.5, c.y, lod.y) * 0.18; }
// density with flow-advected billow detail. x total, y steam share
fn dens(p: vec3f, g: vec3f, q: vec4f, lod: vec2f) -> vec3f {
  let raw = q.x + q.z * 0.6; if (raw < 0.004) { return vec3f(0.0); }
  let v = textureSampleLevel(tV, sL, g, 0.0).xyz; let T = 0.85; let t = U.cam.w / T; let a = fract(t); let b = fract(t + 0.5); let w = abs(1.0 - 2.0 * a);
  let n = mix(nz(p - v * (a - 0.5) * T, lod), nz(p - v * (b - 0.5) * T + 0.21, lod), w);
  let e = (1.0 - n) * 1.45; let ed = 0.5 - length(g.xz - 0.5); let k = (1.0 - exp(-raw * 2.0)) * smoothstep(0.0, 0.09, ed + (n - 0.5) * 0.10); var d = sat((k - e * (1.0 - k * 0.12)) / (1.0 - e * 0.66 + 0.02));
  // thin gas is too faint to erode into billows, so it keeps its own soft wisps
  let ss = sat(q.z * 0.6 / raw); d += 0.5 * raw * ss * smoothstep(0.3, 0.7, n) * (1.0 - smoothstep(0.15, 0.5, raw));
  return vec3f(d * (0.35 + raw), ss, n);
}
fn boxhit(o: vec3f, d: vec3f) -> vec2f { let i = 1.0 / d; let a = (vec3f(-BX * 0.5, 0.0, -BX * 0.5) - o) * i; let b = (vec3f(BX * 0.5, BY, BX * 0.5) - o) * i; let l = min(a, b); let h = max(a, b); return vec2f(max(max(l.x, l.y), max(l.z, 0.0)), min(h.x, min(h.y, h.z))); }
@fragment fn fs(i: FV) -> VO {
  let zd = textureDimensions(tZ); let z = textureLoad(tZ, vec2i(i.uv * vec2f(zd)), 0); let r = raydir(i.uv); let o = U.cam.xyz;
  var tm = 1e5; if (z > 0.0) { tm = length(wpos(i.uv, z) - o); }
  let bh = boxhit(o, r); let t1 = min(bh.y, tm); var t = bh.x; var T = 1.0; var C = vec3f(0.0); var dm = 0.0; var dw = 0.0; var vo: VO; vo.c = vec4f(0.0, 0.0, 0.0, 1.0); vo.d = vec4f(tm);
  if (t >= t1) { return vo; }
  let fine = 0.052; let j = ign(floor(i.pos.xy), U.wind.w); t += j * fine * 2.0;
  let cs = dot(r, U.sun.xyz); let ph1 = mix(hgp(cs, 0.62), hgp(cs, -0.22), 0.42) * 4.0 * PI * 0.5; let ph2 = mix(hgp(cs, 0.35), hgp(cs, -0.1), 0.5) * 4.0 * PI * 0.5;
  let vtop = U.vent.xyz + vec3f(0.0, 0.3, 0.0);
  for (var s = 0; s < STEPS; s++) {
    if (t >= t1 || T < 0.012) { break; }
    let p = o + r * t; let g = g3(p); let lv = textureSampleLevel(tLV, sL, g, 0.0);
    if (lv.w < 0.006) { t += 0.15 + t * 0.004; continue; }
    let q = textureSampleLevel(tD, sL, g, 0.0); let lod = vec2f(smoothstep(34.0, 10.0, t), pow(smoothstep(20.0, 5.0, t), 2.0)); let de = dens(p, g, q, lod); let st = fine * (0.75 + t * 0.045);
    if (de.x > 0.002) {
      let sg = mix(30.0, 6.5, de.y); let tau = de.x * sg * st; let a = 1.0 - exp(-tau);
      var self1 = 0.0; if (T > 0.08) { for (var k = 1; k <= TAPS; k++) { let e = 0.055 * f32(k * k); let pp = p + U.sun.xyz * e; let gg = g3(pp); self1 += dens(pp, gg, textureSampleLevel(tD, sL, gg, 0.0), vec2f(0.7, 0.5)).x * e * 1.2; } }
      let sh = exp(-pow(max(p.y - 9.0, 0.0), 2.0)); let od = lv.x * 6.5 + self1 * 15.0;
      let alb = mix(vec3f(0.33, 0.30, 0.285), vec3f(0.93, 0.94, 0.95), de.y);
      // three octaves of scattering: crisp rim, soft body, deep bounce
      let sun = U.sunc.rgb * (exp(-od) * ph1 + 0.42 * exp(-od * 0.32) * ph2 + 0.16 * exp(-od * 0.09)) * sh;
      let amb = U.amb.rgb * (0.30 + 0.70 * exp(-lv.y * 1.3)) * (0.55 + 0.45 * sat(p.y * 0.25)) * (0.50 + 0.5 * exp(-self1 * 5.0)) * (0.35 + 1.15 * smoothstep(0.25, 0.75, de.z));
      let hh = textureSampleLevel(tN, sL, huv(p.xz), 0.0).w; let gl = glowAt(p.xz, max(p.y - hh, 0.0)) * mix(0.95, 0.50, de.y);
      let cv = vtop - p; let cd = dot(cv, cv); let crg = (vec3f(1.0, 0.30, 0.055) * exp(-lv.z * 1.6) + vec3f(1.0, 0.20, 0.03) * 0.35 * exp(-lv.z * 0.5) + vec3f(1.0, 0.15, 0.018) * 0.10 * exp(-lv.z * 0.14)) * craterGlow() * 1.7 / (0.30 + cd * 1.5) * (0.4 + 0.9 * de.z);
      let bv = U.bolt.xyz - p; let bd = dot(bv, bv); let bl = vec3f(0.56, 0.66, 1.0) * U.bolt.w * 0.20 * exp(-bd * 0.25) / (0.05 + bd * 1.1);
      let fz = textureSampleLevel(tNo, sR, p * vec3f(1.5, 1.0, 1.5) - vec3f(0.0, U.cam.w * 1.1, 0.0), 0.0); let hot = max(0.0, q.w * smoothstep(0.38, 0.85, fz.x * 0.7 + fz.z * 0.4) - (1.0 - de.x) * 0.10); let em = bb(0.22 + 0.76 * hot) * hot * 1.0 * smoothstep(1.5, 0.2, p.y - U.vent.y);
      let S = alb * (sun + amb * 1.15 + gl + crg + bl) + em; C += T * a * S; dm += t * T * a; dw += T * a; T *= 1.0 - a; t += st;
    } else {
      // haze too thin to draw: stride far enough that the steps left still cover the rest of the box, or the column behind it goes missing
      t += max(st, min((t1 - t) / f32(STEPS - s), 0.30));
    }
  }
  if (dw > 0.001) { dm /= dw; let wp = o + r * dm; let d2 = aerial(C / dw, wp); C = d2 * dw; } else { dm = min(tm, 40.0); }
  vo.c = vec4f(C, T); vo.d = vec4f(dm); return vo;
}`;

export const VOLTAA = FULLVS + /* wgsl */`
@fragment fn fs(i: FV) -> @location(0) vec4f {
  let n = vec2f(textureDimensions(tC)); let c = vec2i(i.pos.xy); let cur = textureLoad(tC, c, 0); let d = textureLoad(tDm, c, 0).x;
  var m1 = vec4f(0.0); var m2 = vec4f(0.0);
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let q = textureLoad(tC, clamp(c + vec2i(x, y), vec2i(0), vec2i(n) - 1), 0); let v = vec4f(q.rgb / (1.0 + max(q.r, max(q.g, q.b))), q.a); m1 += v; m2 += v * v; } }
  m1 /= 9.0; let sd = sqrt(max(m2 / 9.0 - m1 * m1, vec4f(0.0)));
  let p = U.cam.xyz + raydir(i.uv) * min(d, 60.0); let h = U.pvp * vec4f(p, 1.0); let uv = vec2f(h.x / h.w * 0.5 + 0.5, 0.5 - h.y / h.w * 0.5) + U.jit.xy * vec2f(0.5, -0.5); // i.uv was unprojected with this frame's jitter, history has none
  let cc = vec4f(cur.rgb / (1.0 + max(cur.r, max(cur.g, cur.b))), cur.a); var o = cc;
  if (h.w > 0.0 && all(uv > vec2f(0.0)) && all(uv < vec2f(1.0)) && U.pcam.w < 0.5) {
    let q = textureSampleLevel(tHi, sL, uv, 0.0); let hv = vec4f(q.rgb / (1.0 + max(q.r, max(q.g, q.b))), q.a); o = mix(clamp(hv, m1 - sd * 1.35, m1 + sd * 1.35), cc, 0.12);
  }
  return vec4f(o.rgb / max(1.0 - max(o.r, max(o.g, o.b)), 0.002), o.a);
}`;

export const COMPOSITE = FULLVS + /* wgsl */`
@fragment fn fs(i: FV) -> @location(0) vec4f {
  var uv = i.uv; let r = raydir(uv); var add = vec3f(0.0); let zd = vec2f(textureDimensions(tZ)); let z0 = textureLoad(tZ, vec2i(uv * zd), 0); var tm = 1e5; if (z0 > 0.0) { tm = length(wpos(uv, z0) - U.cam.xyz); }
  // supersonic condensation shell
  if (U.shock.y > 0.002) {
    let o = U.cam.xyz - U.vent.xyz; let b = dot(o, r); let R = U.shock.x; let th = 0.035 + R * 0.035; let c = dot(o, o); let ho = b * b - c + R * R; let hi = b * b - c + (R - th) * (R - th);
    if (ho > 0.0) {
      let so = sqrt(ho); let si = sqrt(max(hi, 0.0)); let f0 = max(-b - so, 0.0); let f1 = max(min(-b - si, tm), 0.0); let b0 = max(-b + si, 0.0); let b1 = max(min(-b + so, tm), 0.0);
      // only the grazing rim condenses, in patches, and ash in front of either wall hides it
      let va = textureSampleLevel(tVo, sL, uv, 0.0).a; let vd = textureSampleLevel(tVd, sL, uv, 0.0).r; let kf = max(f1 - f0, 0.0) * mix(1.0, va, smoothstep(-0.2, 0.3, f0 - vd)); let kb = max(min(b1, tm) - b0, 0.0) * mix(1.0, va, smoothstep(-0.2, 0.3, b0 - vd));
      let k = (kf + kb) / th; let pc = normalize(o + r * max(-b, 0.0)); let pt = textureSampleLevel(tNo, sR, pc * 0.55 + 0.2, 0.0); let mist = smoothstep(0.34, 0.68, pt.w * 0.6 + pt.x * 0.4);
      add = (U.sunc.rgb * 0.17 + U.amb.rgb * 0.5 + vec3f(1.0, 0.4, 0.12) * 0.02 * U.sunc.w) * (1.0 - exp(-max(k - 2.6, 0.0) * 0.10 * U.shock.y)) * U.shock.y * (0.15 + 0.85 * mist) * 0.8;
      let q = U.vp * vec4f(U.cam.xyz + r * 5.0 + pc, 1.0); let q0 = U.vp * vec4f(U.cam.xyz + r * 5.0, 1.0); uv += (q.xy / q.w - q0.xy / q0.w) * vec2f(1.0, -1.0) * 0.006 * U.shock.y * sat(k * 0.12);
    }
  }
  // heat shimmer over the crater
  let vc = U.vp * vec4f(U.vent.xyz + vec3f(0.0, 0.12, 0.0), 1.0); if (vc.w > 0.0) { let s = vec2f(vc.x / vc.w * 0.5 + 0.5, 0.5 - vc.y / vc.w * 0.5); let asp = U.res.x / U.res.y; let k = exp(-dot((uv - s) * vec2f(asp, 1.0), (uv - s) * vec2f(asp, 1.0)) * vc.w * vc.w * 1.1); let w = textureSampleLevel(tNo, sR, vec3f(uv * vec2f(asp, 1.0) * vc.w * 0.8 + vec2f(0.0, U.cam.w * 0.5), U.cam.w * 0.2), 0.0); uv += (w.zw - 0.5) * k * 0.010 / max(vc.w * 0.35, 0.6) * min(U.er.x + 0.3, 1.5); }
  uv = clamp(uv, vec2f(0.001), vec2f(0.999)); let s = textureSampleLevel(tS0, sL, uv, 0.0).rgb; let v = textureSampleLevel(tVo, sL, uv, 0.0);
  return vec4f(max(s * v.a + v.rgb + add, vec3f(0.0)), 1.0);
}`;

export const TAA = FULLVS + /* wgsl */`
fn tm(c: vec3f) -> vec3f { return c / (1.0 + max(c.r, max(c.g, c.b))); }
fn ycc(c: vec3f) -> vec3f { return vec3f(dot(c, vec3f(0.25, 0.5, 0.25)), dot(c, vec3f(0.5, 0.0, -0.5)), dot(c, vec3f(-0.25, 0.5, -0.25))); }
fn rgb(c: vec3f) -> vec3f { return vec3f(c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z); }
@fragment fn fs(i: FV) -> @location(0) vec4f {
  let n = vec2i(textureDimensions(tC)); let c = vec2i(i.pos.xy); var m1 = vec3f(0.0); var m2 = vec3f(0.0); var zc = 0.0; var cur = vec3f(0.0);
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { let q = clamp(c + vec2i(x, y), vec2i(0), n - 1); let v = ycc(tm(textureLoad(tC, q, 0).rgb)); m1 += v; m2 += v * v; zc = max(zc, textureLoad(tZ, q, 0)); if (x == 0 && y == 0) { cur = v; } } }
  m1 /= 9.0; let sd = sqrt(max(m2 / 9.0 - m1 * m1, vec3f(0.0))) * 1.25;
  var p = U.cam.xyz + raydir(i.uv) * 300.0; if (zc > 0.0) { p = wpos(i.uv, zc); }
  let h = U.pvp * vec4f(p, 1.0); let uv = vec2f(h.x / h.w * 0.5 + 0.5, 0.5 - h.y / h.w * 0.5) + U.jit.xy * vec2f(0.5, -0.5); var o = cur;
  if (h.w > 0.0 && all(uv > vec2f(0.0)) && all(uv < vec2f(1.0)) && U.pcam.w < 0.5) { let hv = ycc(tm(textureSampleLevel(tHi, sL, uv, 0.0).rgb)); o = mix(clamp(hv, m1 - sd, m1 + sd), cur, 0.09); }
  let c2 = max(rgb(o), vec3f(0.0)); return vec4f(c2 / max(1.0 - max(c2.r, max(c2.g, c2.b)), 0.002), 1.0);
}`;

export const SPARKS = /* wgsl */`
struct Pt { p: vec4f, v: vec4f };
struct PV { @builtin(position) pos: vec4f, @location(0) uv: vec2f, @location(1) c: vec4f };
@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> PV {
  var o: PV; let a = pts[k]; o.pos = vec4f(0.0, 0.0, -1.0, 1.0); if (a.p.w <= 0.0) { return o; }
  let kind = floor(a.v.w); let sz = fract(a.v.w); let h0 = U.vp * vec4f(a.p.xyz, 1.0); if (h0.w < 0.05) { return o; }
  let sh = select(0.045, 0.02, kind > 1.5); let h1 = U.vp * vec4f(a.p.xyz - a.v.xyz * sh, 1.0); let asp = vec2f(U.res.x, U.res.y); let s0 = h0.xy / h0.w * asp * 0.5; let s1 = h1.xy / max(h1.w, 0.05) * asp * 0.5;
  var d = s0 - s1; let l = length(d); d = select(vec2f(1.0, 0.0), d / max(l, 1e-4), l > 0.01); let pr = U.res.y * 1.35 / h0.w;
  let w = pr * mix(0.0045, 0.011, sz * sz) * select(select(1.0, 1.7, kind > 0.5), 0.55, kind > 1.5); let mw = max(w, 0.75); let q = vec2f(select(-1.0, 1.0, i == 1u || i == 2u || i == 4u), select(-1.0, 1.0, i == 2u || i == 4u || i == 5u));
  let ctr = (s0 + s1) * 0.5; let hl = min(l, U.res.y * 0.06) * 0.5 + mw; let s = ctr + d * q.x * hl + vec2f(-d.y, d.x) * q.y * mw;
  var T = 1.0; if (kind < 0.5) { T = 0.47 + 0.47 * sat(a.p.w / 6.0) - 0.10 * sz + 0.20 * gn(vec2f(a.p.x + a.p.z * 0.6, a.p.y - U.cam.w * 0.9) * vec2f(7.0, 3.5)); } else if (kind < 1.5) { T = 0.34 + 0.62 * sat((a.p.w - 3.0) / 8.0); } else { T = (0.45 + 0.45 * sat(a.p.w / 5.0)) * (0.75 + 0.25 * sin(U.cam.w * 9.0 + sz * 90.0)); }
  let uv = vec2f(h0.x / h0.w * 0.5 + 0.5, 0.5 - h0.y / h0.w * 0.5); let vo = textureSampleLevel(tVo, sL, uv, 0.0); let vd = textureSampleLevel(tDm, sL, uv, 0.0).x; let ds = length(a.p.xyz - U.cam.xyz);
  let hide = mix(1.0, vo.a, smoothstep(-0.25, 0.35, ds - vd)); let cvr = (w * w) / (mw * mw);
  let cw = hide * cvr / (1.0 + l / (mw * 3.0)); o.c = vec4f(bb(T) * select(0.85, 1.2, kind > 0.5), 1.0) * cw; if (kind > 1.5) { o.c *= 0.75; }
  o.pos = vec4f(s / (asp * 0.5), h0.z / h0.w, 1.0); o.uv = q; return o;
}
@fragment fn fs(i: PV) -> @location(0) vec4f { let r = dot(i.uv, i.uv); let k = max(0.0, 1.0 - r); return i.c * k * k * 1.6; }`;

export const BOLTS = /* wgsl */`
struct BV { @builtin(position) pos: vec4f, @location(0) q: f32, @location(1) c: vec3f };
@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> BV {
  var o: BV; let a = seg[k * 2u]; let b = seg[k * 2u + 1u]; let ha = U.vp * vec4f(a.xyz, 1.0); let hb = U.vp * vec4f(b.xyz, 1.0); o.pos = vec4f(0.0, 0.0, -1.0, 1.0); if (ha.w < 0.1 || hb.w < 0.1 || a.w <= 0.0) { return o; }
  let asp = U.res.xy * 0.5; let s0 = ha.xy / ha.w * asp; let s1 = hb.xy / hb.w * asp; let d = normalize(s1 - s0 + 1e-3); let e = i == 1u || i == 2u || i == 4u; let sd = select(-1.0, 1.0, i == 2u || i == 4u || i == 5u);
  let w = max(U.res.y * 0.020 * a.w / ha.w, 1.4); let s = select(s0 - d * w * 0.4, s1 + d * w * 0.4, e) + vec2f(-d.y, d.x) * sd * w; let hz = select(ha.z / ha.w, hb.z / hb.w, e);
  let uv = vec2f(ha.x / ha.w * 0.5 + 0.5, 0.5 - ha.y / ha.w * 0.5); let vo = textureSampleLevel(tVo, sL, uv, 0.0); let vd = textureSampleLevel(tDm, sL, uv, 0.0).x; let hide = mix(1.0, max(vo.a, 0.10), smoothstep(-0.1, 0.5, length(a.xyz - U.cam.xyz) - vd));
  o.pos = vec4f(s / asp, hz, 1.0); o.q = sd; o.c = vec3f(0.62, 0.70, 1.0) * b.w * hide * U.bolt.w; return o;
}
@fragment fn fs(i: BV) -> @location(0) vec4f { let r = abs(i.q); return vec4f(i.c * (exp(-r * r * 60.0) * 9.0 + exp(-r * 5.0) * 0.6 * (1.0 - r)), 0.0); }`;

// sparks carry their coverage in alpha: thick clusters settle at the colour of the drops instead of adding up to white. Lightning has none and just adds
const OVER = `fn over(c: vec3f, s: vec4f) -> vec3f { return c * exp(-s.a) + s.rgb * select((1.0 - exp(-s.a)) / max(s.a, 1e-4), 1.0, s.a < 1e-3); }
`;
export const BLOOM_DOWN = OVER + /* wgsl */`
override FIRST: bool = false;
fn S(uv: vec2f) -> vec3f { var c = textureSampleLevel(src, sL, uv, 0.0).rgb; if (FIRST) { c = over(c, textureSampleLevel(spk, sL, uv, 0.0)); c = min(c, vec3f(40.0)); c = c / (1.0 + max(c.r, max(c.g, c.b)) * 0.04); } return c; }
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = vec2f(textureDimensions(dst)); let uv = (vec2f(id.xy) + 0.5) / n; let e = 0.5 / n;
  let c = S(uv) * 0.25 + (S(uv + e * vec2f(-1, -1)) + S(uv + e * vec2f(1, -1)) + S(uv + e * vec2f(-1, 1)) + S(uv + e * vec2f(1, 1))) * 0.125 + (S(uv + e * vec2f(-2, 0)) + S(uv + e * vec2f(2, 0)) + S(uv + e * vec2f(0, 2)) + S(uv + e * vec2f(0, -2))) * 0.0625;
  textureStore(dst, id.xy, vec4f(c, 1.0));
}`;
export const BLOOM_UP = /* wgsl */`
@compute @workgroup_size(8, 8) fn main(@builtin(global_invocation_id) id: vec3u) {
  let n = vec2f(textureDimensions(dst)); let uv = (vec2f(id.xy) + 0.5) / n; let e = 1.0 / vec2f(textureDimensions(low)); var c = vec3f(0.0);
  for (var y = -1; y <= 1; y++) { for (var x = -1; x <= 1; x++) { c += textureSampleLevel(low, sL, uv + vec2f(vec2i(x, y)) * e, 0.0).rgb * f32((2 - abs(x)) * (2 - abs(y))) / 16.0; } }
  textureStore(dst, id.xy, vec4f(mix(textureLoad(src, id.xy, 0).rgb, c, 0.62), 1.0));
}`;

export const FINAL = FULLVS + OVER + /* wgsl */`
fn aces(x0: vec3f) -> vec3f {
  let m1 = mat3x3f(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777); let m2 = mat3x3f(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  let v = m1 * x0; let a = v * (v + 0.0245786) - 0.000090537; let b = v * (0.983729 * v + 0.4329510) + 0.238081; return clamp(m2 * (a / b), vec3f(0.0), vec3f(1.0));
}
@fragment fn fs(i: FV) -> @location(0) vec4f {
  let n = vec2f(textureDimensions(tC)); let e = 1.0 / n; let uv = i.uv; var c = textureSampleLevel(tC, sL, uv, 0.0).rgb;
  let bl = (textureSampleLevel(tC, sL, uv + vec2f(e.x, 0), 0.0).rgb + textureSampleLevel(tC, sL, uv - vec2f(e.x, 0), 0.0).rgb + textureSampleLevel(tC, sL, uv + vec2f(0, e.y), 0.0).rgb + textureSampleLevel(tC, sL, uv - vec2f(0, e.y), 0.0).rgb) * 0.25;
  let k = c / (1.0 + c); let kb = bl / (1.0 + bl); let sh = clamp(k + (k - kb) * 0.25, vec3f(0.0), vec3f(0.995)); c = sh / (1.0 - sh);
  c = over(c, textureSampleLevel(spk, sL, uv, 0.0)); let bm = textureSampleLevel(tB, sL, uv, 0.0).rgb; c = mix(c, bm, 0.085) + bm * 0.035;
  let q = (uv - 0.5) * vec2f(1.0, 0.85); c *= 1.0 - dot(q, q) * 0.75; c *= U.sund.w * 1.55;
  c = aces(c); c = mix(c, vec3f(1.0, 0.965, 0.90), U.pl[0].x); let lum = dot(c, vec3f(0.2126, 0.7152, 0.0722)); c = mix(vec3f(lum), c, 1.10); c = pow(max(c, vec3f(0.0)), vec3f(1.0 / 2.2));
  c += (h3(vec3u(vec2u(i.pos.xy), u32(U.wind.w))).x - 0.5) * 0.018 * (1.0 - lum * 0.6);
  return vec4f(c, 1.0);
}`;

// The other worlds: ground that goes on past the simulated square, two alien skies, and a plume in a vacuum.
import { FULLVS } from './common.wgsl.js';

// WORLD: 0 Port Ember, 1 an island being born, 2 Io, 3 Mars. A pipeline is built for one world, so the others cost nothing
export const WORLDH = /* wgsl */`
override WORLD: i32 = 0;
const JUP = vec3f(-0.5679, 0.1393, -0.8112);
fn fb(p: vec2f) -> f32 { return gn(p) + gn(p * 2.03 + 3.1) * 0.5 + gn(p * 4.1 + 7.7) * 0.25; }
// a crustal block tipped on its side: one long slope, one cliff. s: length, width, height, heading
fn block(p: vec2f, c: vec2f, s: vec4f) -> f32 {
  let d = p - c; let q = vec2f(d.x * cos(s.w) + d.y * sin(s.w), -d.x * sin(s.w) + d.y * cos(s.w)); let w = q + vec2f(fb(q / s.y * 1.3 + 2.0), fb(q / s.y * 1.3 + 8.0)) * s.y * 0.34;
  let a = 1.0 - abs(w.x) / s.x; let b = select(1.0 - w.y / s.y, 1.0 + w.y / (s.y * 0.26), w.y < 0.0); let k = clamp(min(a * 1.6, b), 0.0, 1.0); return s.z * (k + (0.10 - 0.42 * abs(gn(q / s.y * 3.1))) * k * (1.0 - k * 0.5));
}
fn farH(p: vec2f) -> f32 {
  let r = length(p);
  if (WORLD == 2) {
    var h = 0.36 + gn(p * 0.11 + 2.0) * 0.20 + gn(p * 0.45 + 6.0) * 0.045;
    if (r > 30.0) { h += block(p, vec2f(-78.0, -46.0), vec4f(26.0, 15.0, 8.5, 0.7)) + block(p, vec2f(-34.0, -112.0), vec4f(30.0, 14.0, 7.0, -0.35)) + block(p, vec2f(88.0, -66.0), vec4f(24.0, 13.0, 6.5, 1.9)) + block(p, vec2f(-104.0, 70.0), vec4f(33.0, 19.0, 10.0, 2.5)) + block(p, vec2f(60.0, 105.0), vec4f(28.0, 15.0, 7.5, 0.2)); }
    return h;
  }
  // a shield 600 km across and 22 km high, at its true slope of four degrees, ending in a cliff
  let w = r + gn(p * 0.018 + 4.0) * 26.0 * smoothstep(20.0, 120.0, r);
  var h = 2.35 - 0.072 * min(w, 262.0) + gn(p * 0.20 + 3.0) * 0.05 + gn(p * 0.045) * 0.55 * smoothstep(12.0, 60.0, r);
  h -= 4.2 * smoothstep(258.0, 270.0, w) + 0.004 * max(w - 270.0, 0.0); return h;
}
`;

export const TERRAIN2 = /* wgsl */`
// impact craters scattered over a grid, each with a bowl and a raised lip
fn craters(p: vec2f, cell: f32, prob: f32, seed: u32) -> f32 {
  let i = floor(p / cell); var h = 0.0;
  for (var x = -1; x <= 1; x++) { for (var y = -1; y <= 1; y++) {
    let c = i + vec2f(f32(x), f32(y)); let k = h2i(vec2i(c), seed); if (k.z > prob) { continue; }
    let u = h2i(vec2i(c), seed + 9u); let R = cell * mix(0.08, 0.30, u.x * u.x); let d = length(p - (c + 0.2 + 0.6 * k.xy) * cell) / R * (1.0 + gn(p / R * 1.7) * 0.10); if (d > 2.2) { continue; }
    h += R * (0.26 * (min(d * d, 1.0) - 1.0) * step(d, 1.0) + 0.085 * exp(-(d - 1.0) * (d - 1.0) * 14.0) * (1.0 + gn(p / R * 4.0) * 0.5));
  } }
  return h;
}
// a bank where the sea is only a hundred metres deep, over a vent that has never broken the surface
fn seabed(p: vec2f) -> f32 {
  let r = length(p + vec2f(gn(p * 0.6 + 1.0), gn(p * 0.6 + 5.0)) * 0.5); return -0.10 - 0.62 * smoothstep(0.2, 4.6, r) - 0.5 * smoothstep(4.0, 8.0, r) + (gn(p * 1.4) * 0.05 + gn(p * 4.0) * 0.012) * smoothstep(0.1, 1.2, r);
}
fn ioGround(p: vec2f) -> vec2f {
  let e = smoothstep(6.4, 7.7, max(abs(p.x), abs(p.y))); let r = length(p); let an = p / max(r, 1e-4); var h = farH(p);
  // old flows lie over each other in thin lobes, with pits where frost has boiled off underneath
  h += (smoothstep(-0.04, 0.05, gn(p * 0.55 + 3.0)) * 0.030 + smoothstep(-0.03, 0.03, gn(p * 1.1 + 9.0)) * 0.018 + gn(p * 6.0) * 0.010 + gn(p * 15.0) * 0.004 - 0.05 * smoothstep(0.30, 0.42, gn(p * 1.7 + 21.0))) * (1.0 - e);
  h += (block(p, vec2f(-4.1, -3.7), vec4f(2.9, 1.75, 2.15, 0.62)) + block(p, vec2f(4.7, -3.2), vec4f(1.6, 1.0, 0.95, 2.2)) + block(p, vec2f(-3.6, 4.6), vec4f(1.7, 1.1, 0.75, 1.1))) * (1.0 - e);
  // the patera: a flat-floored pit with sheer walls and a lake of lava across most of it
  let R = 1.75 * (1.0 + gn(an * 1.5 + 2.0) * 0.42 + gn(an * 4.0 + 7.0) * 0.12) + gn(p * 5.0) * 0.05; let wall = smoothstep(R * 1.05, R * 0.93, r); let lip = 0.03 * exp(-sqr((r - R * 1.08) / 0.16));
  let flr = 0.115 + gn(p * 1.6 + 4.0) * 0.10 + gn(p * 6.0) * 0.012 + 0.09 * smoothstep(R * 0.80, R * 0.93, r); h = mix(h + lip, flr, wall); let lake = 0.150; return vec2f(h, select(0.0, max(0.0, lake - h), wall > 0.98));
}
fn marsGround(p: vec2f) -> vec2f {
  let e = smoothstep(6.4, 7.7, max(abs(p.x), abs(p.y))); let r = length(p); let an = p / max(r, 1e-4); var h = farH(p);
  // thousands of old flows run away from the summit as low ridges with a channel down the middle
  let f = gn(an * 17.0 + vec2f(r * 0.22, -r * 0.17) + gn(p * 0.7) * 0.5); h += (0.030 * smoothstep(-0.10, 0.30, f) - 0.022 * smoothstep(0.24, 0.36, f) + gn(p * 5.0) * 0.010 + gn(p * 13.0) * 0.005 + craters(p, 3.1, 0.34, 40u) * 0.9 + craters(p + 1.7, 1.1, 0.22, 60u) * 0.8) * smoothstep(2.6, 3.4, r) * (1.0 - e);
  // six collapses, each into the floor of the last: three are enough to show it
  let n1 = gn(p * 2.4 + 3.0) * 0.10 + gn(p * 7.0) * 0.035; let w1 = length(p - vec2f(0.35, -0.25)) + n1; let w2 = length(p - vec2f(-0.95, 0.75)) + n1; let w3 = length(p) + n1 * 0.8; let rough = gn(p * 3.0) * 0.014 + gn(p * 9.0) * 0.006;
  let gu = abs(gn(p * 5.5 + 1.0)) * 0.16; h = mix(h, 1.76 + rough - 0.05 * smoothstep(0.6, 2.4, w1), smoothstep(2.74, 2.36, w1 + gu)); h = mix(h, min(h, 1.52 + rough), smoothstep(1.50, 1.20, w2 + gu)); h = mix(h, min(h, 1.36 + rough), smoothstep(1.04, 0.78, w3 + gu * 0.7));
  // the lake pit
  let bowl = 1.36 - 0.26 * (1.0 - pow(min(r / 0.36, 1.0), 2.8)); h = mix(h, min(h, bowl), smoothstep(0.42, 0.36, r)); return vec2f(h, select(0.0, max(0.0, 1.25 - h), r < 0.36));
}
`;

// what the ground is made of, shared by the simulated square and the plain around it so that no seam shows
export const GROUND2 = /* wgsl */`
struct Gm { alb: vec3f, dn: vec2f, d1: vec4f, d2: vec4f };
fn dt2(p: vec2f, s: f32) -> vec4f { return textureSample(tDt, sA, p * s); }
fn ground2(wp: vec3f, n: vec3f, dist: f32) -> Gm {
  var m: Gm; let side = select(wp.zy, wp.xy, abs(n.z) > abs(n.x)); let sw = smoothstep(0.55, 0.85, 1.0 - n.y); m.d1 = mix(dt2(wp.xz, 0.55), dt2(side, 0.55), sw); m.d2 = mix(dt2(wp.zx, 2.3), dt2(side.yx, 2.3), sw); let d3 = dt2(wp.xz + 0.3, 9.0); let d0 = dt2(wp.xz, 0.043);
  let near = smoothstep(9.0, 1.5, dist); let A = textureSample(tNo, sR, vec3f(wp.xz * 0.047, 0.2)); let B = textureSample(tNo, sR, vec3f(wp.zx * 0.19, 0.6)); let C = textureSample(tNo, sR, vec3f(wp.xz * 0.9, 0.4)); let D = textureSample(tNo, sR, vec3f(wp.zx * 0.0083, 0.7)); let slope = 1.0 - n.y; let r = length(wp.xz);
  m.dn = (m.d1.xy - 0.5) * 1.3 + (m.d2.xy - 0.5) * 1.0 + (d3.xy - 0.5) * 1.0 * near + (d0.xy - 0.5) * 0.5 * smoothstep(8.0, 30.0, dist);
  if (WORLD == 2) {
    // sulphur in all its colours, white where sulphur dioxide has snowed out, dark where lava keeps it off
    var c = mix(vec3f(0.60, 0.46, 0.13), vec3f(0.70, 0.60, 0.28), smoothstep(0.35, 0.65, B.z)); c = mix(c, vec3f(0.50, 0.23, 0.055), smoothstep(0.50, 0.66, A.w * 0.6 + B.w * 0.4 + (m.d1.z - 0.5) * 0.10)); c = mix(c, vec3f(0.30, 0.33, 0.13), smoothstep(0.55, 0.66, D.z * 0.45 + B.x * 0.55) * 0.7);
    let frost = smoothstep(0.50, 0.60, A.z * 0.55 + C.w * 0.20 + D.w * 0.25 + (m.d1.z - 0.5) * 0.14); c = mix(c, vec3f(0.76, 0.75, 0.68), frost * 0.85);
    c = mix(c, vec3f(0.36, 0.29, 0.19) * (0.6 + 0.9 * m.d1.z), smoothstep(0.10, 0.30, slope + (m.d2.z - 0.5) * 0.08)); let pit = smoothstep(3.1, 1.7, r + (B.w - 0.5) * 2.4 + (C.z - 0.5) * 0.8); c = mix(c, vec3f(0.115, 0.080, 0.055) * (0.6 + m.d1.z), pit * 0.92);
    // what the plume drops: a red ring of sulphur, with white frost beyond it
    let q = r + (B.z - 0.5) * 7.0 + (A.x - 0.5) * 8.0; let ring = exp(-sqr((q - 21.0) / 7.0)) * U.wld.w; c = mix(c, vec3f(0.52, 0.095, 0.030), ring * 0.85); c = mix(c, vec3f(0.80, 0.79, 0.74), exp(-sqr((q - 38.0) / 8.0)) * U.wld.w * 0.7);
    m.alb = c * (0.62 + 0.55 * m.d1.z + 0.18 * (m.d2.z - 0.5)); 
  } else {
    // basalt under rust: dust lies in the hollows and on the flats, wind has scoured the slopes, steep walls show their layers
    var c = mix(vec3f(0.36, 0.165, 0.075), vec3f(0.44, 0.235, 0.12), smoothstep(0.35, 0.65, A.z * 0.5 + B.z * 0.5)); let bare = smoothstep(0.50, 0.64, B.w * 0.5 + D.z * 0.25 + C.z * 0.25 + (m.d1.z - 0.5) * 0.22); c = mix(c, vec3f(0.125, 0.085, 0.066) * (0.6 + 0.9 * m.d1.z), bare * 0.62);
    let beds = textureSample(tNo, sR, vec3f(wp.y * 3.1 + B.z * 0.10, 0.37 + A.x * 0.05, 0.5)); let lay = smoothstep(0.34, 0.66, beds.z * 0.6 + textureSample(tNo, sR, vec3f(wp.y * 9.0 + B.z * 0.2, 0.81, 0.3)).w * 0.25 + C.z * 0.15); c = mix(c, mix(vec3f(0.085, 0.060, 0.050), vec3f(0.17, 0.098, 0.064), lay) * (0.6 + 0.8 * m.d2.z), smoothstep(0.06, 0.24, slope)); c = mix(c, vec3f(0.115, 0.075, 0.056), smoothstep(1.6, 0.5, r + (C.w - 0.5) * 1.2) * 0.75);
    m.alb = c * (0.70 + 0.45 * m.d1.z);
  }
  return m;
}
`;

// rings of ground from the edge of the square to past the horizon, falling away with the curve of the world
export const FARDRAW = (LIT) => LIT + WORLDH + GROUND2 + /* wgsl */`
override SEG: u32 = 64u; override RINGS: u32 = 56u;
struct GV { @builtin(position) pos: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) fl: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> GV {
  let q = i / 6u; let k = i % 6u; let a = q % (SEG * 4u); let r = q / (SEG * 4u); let ox = select(0u, 1u, k == 1u || k == 2u || k == 4u); let oy = select(0u, 1u, k == 2u || k == 4u || k == 5u);
  let t = (a + ox) % (SEG * 4u); let s = t / SEG; let f = f32(t % SEG) / f32(SEG) * 2.0 - 1.0; var c = vec2f(f, -1.0); if (s == 1u) { c = vec2f(1.0, f); } else if (s == 2u) { c = vec2f(-f, 1.0); } else if (s == 3u) { c = vec2f(-1.0, -f); }
  let u = f32(r + oy) / f32(RINGS); let p = c * 7.97 * exp(u * 4.0); let e = 0.02 * max(max(abs(p.x), abs(p.y)), 8.0) * 0.6; let h = farH(p); let R = select(3390.0, 1821.0, WORLD == 2); let d = max(length(p) - 8.0, 0.0);
  var o: GV; o.wp = vec3f(p.x, h - d * d / (2.0 * R) - 0.0015, p.y); o.n = vec3f(farH(p - vec2f(e, 0.0)) - farH(p + vec2f(e, 0.0)), 2.0 * e, farH(p - vec2f(0.0, e)) - farH(p + vec2f(0.0, e))); o.fl = vec2f(h, 0.0); o.pos = U.vp * vec4f(o.wp, 1.0); return o;
}
@fragment fn fs(i: GV) -> @location(0) vec4f {
  let dist = length(U.cam.xyz - i.wp); var n = normalize(i.n); let m = ground2(vec3f(i.wp.x, i.fl.x, i.wp.z), n, dist); let gn0 = n; n = normalize(n + vec3f(m.dn.x, 0.0, m.dn.y) * 0.85);
  let ao = (0.55 + 0.45 * sat(m.d1.z * 1.4)) * (0.72 + 0.56 * m.d2.z); let sun = U.sunc.rgb * sat(dot(n, U.sun.xyz)) * smoothstep(-0.02, 0.10, dot(gn0, U.sun.xyz));
  var c = m.alb * (sun + (U.amb.rgb * (0.45 + 0.35 * n.y) + skyL(vec3f(n.x, 0.25, n.z)) * (1.0 - 0.5 * n.y) * 0.30) * ao);
  let cv = U.vent.xyz + vec3f(0.0, 0.45, 0.0) - i.wp; let cd = dot(cv, cv); c += (m.alb * 1.6 + 0.012) * vec3f(1.0, 0.33, 0.07) * craterGlow() * sat(dot(n, cv / sqrt(cd))) / (0.35 + cd) * 1.7;
  return vec4f(aerial(c, i.wp), 1.0);
}`;

export const SKY2 = /* wgsl */`
// dust in thin air: butterscotch by day, and blue round a low sun because the grains bend blue light least
fn marsSky(d: vec3f, s: vec3f) -> vec3f {
  let up = max(d.y, 0.0); let c = dot(d, s); let day = smoothstep(-0.20, 0.26, s.y); let low = smoothstep(0.38, 0.03, abs(s.y)); let side = pow(sat(c * 0.5 + 0.5), 2.0);
  var o = mix(vec3f(0.80, 0.50, 0.29), vec3f(0.36, 0.205, 0.125), pow(up, 0.42)) * day; o = mix(o, vec3f(0.34, 0.215, 0.17) * day * mix(0.55, 1.5, side) * exp(-up * 1.1), low * 0.75);
  let gate = smoothstep(-0.20, 0.0, s.y); o += vec3f(0.16, 0.36, 0.66) * pow(sat(c), 9.0) * low * gate * exp(-up * 1.6) * 0.95 + vec3f(0.55, 0.72, 0.92) * pow(sat(c), 90.0) * low * gate * 1.3; o += vec3f(0.95, 0.76, 0.54) * pow(sat(c), 30.0) * (1.0 - low) * day * 0.55; return o;
}
`;

export const SKYDRAW2 = /* wgsl */`
fn starsAt(d: vec3f, tw0: f32) -> vec3f {
  let gp = d * 230.0; let ce = floor(gp); let h = h3(bitcast<vec3u>(vec3i(ce) + 4096)); let f = fract(gp) - 0.5 - (h - 0.5) * 0.6; let bx = dot(d, normalize(vec3f(0.5, 0.45, -0.74))) * 3.2; let band = exp(-bx * bx); let mw = textureSampleLevel(tNo, sR, d * 0.8, 0.0);
  let br = step(0.90 - band * 0.16, h.x) * (pow(h.y, 9.0) * 2.4 + 0.10 * h.y * h.y); return mix(vec3f(1.0, 0.8, 0.62), vec3f(0.7, 0.82, 1.0), h.z) * br * tw0 * smoothstep(0.24, 0.05, length(f)) + vec3f(0.022, 0.022, 0.03) * band * smoothstep(0.35, 0.75, mw.z) * (0.4 + mw.x);
}
// Jupiter as Io sees it: forty times as wide as our Moon, and never moving from its place in the sky
fn jupiter(d: vec3f) -> vec4f {
  let u = normalize(cross(JUP, vec3f(0.0, 1.0, 0.0))); let w = cross(u, JUP); let q = vec2f(dot(d, u), dot(d, w)) / 0.169; let r2 = dot(q, q); if (dot(d, JUP) < 0.0 || r2 > 1.0) { return vec4f(0.0); }
  let z = sqrt(1.0 - r2); let N = u * q.x + w * q.y - JUP * z; let t = vec2f(q.x * 0.955 + q.y * 0.296, -q.x * 0.296 + q.y * 0.955); let lat = asin(clamp(t.y, -1.0, 1.0)); let lon = atan2(t.x, z) + U.cam.w * 0.0035;
  let a = textureSampleLevel(tNo, sR, vec3f(lon * 0.30, lat * 1.15, 0.31), 0.0); let b = textureSampleLevel(tNo, sR, vec3f(lon * 0.85 + a.z * 0.22, lat * 3.4 + a.w * 0.16, 0.63), 0.0); let y = lat + (a.w - 0.5) * 0.055 + (b.z - 0.5) * 0.030;
  let belt = smoothstep(0.10, 0.75, 0.5 + 0.5 * sin(y * 20.5 + 1.9) + 0.35 * sin(y * 47.0) * 0.6) * smoothstep(1.25, 0.75, abs(lat)); var c = mix(vec3f(0.86, 0.76, 0.62), vec3f(0.50, 0.29, 0.17), belt * (0.55 + 0.6 * b.x)); c = mix(c, vec3f(0.93, 0.88, 0.79), smoothstep(0.16, 0.04, abs(y + 0.02)) * 0.7); c = mix(c, vec3f(0.42, 0.40, 0.42), smoothstep(0.75, 1.3, abs(lat)));
  let g = vec2f((fract((lon + 0.55) / 6.2832 + 0.5) - 0.5) * 6.2832 / 0.23, (lat + 0.38) / 0.115); let gr = length(g) + (b.z - 0.5) * 0.5; c = mix(c, vec3f(0.95, 0.86, 0.74), smoothstep(1.55, 1.1, gr) * 0.6); c = mix(c, vec3f(0.66, 0.24, 0.12), smoothstep(1.02, 0.7, gr)); c *= 0.80 + 0.4 * b.y;
  let l = dot(N, U.sund.xyz); let edge = smoothstep(1.0, 0.975, r2); return vec4f((c * smoothstep(-0.03, 0.22, l) * (0.35 + 0.75 * sat(l)) * pow(z, 0.35) * 0.80 + vec3f(0.0008)) * edge, edge);
}
fn ioSky(d: vec3f) -> vec3f {
  let sd = dot(d, U.sund.xyz); let j = jupiter(d); var c = starsAt(d, 0.75) * 0.8; let ju = normalize(cross(JUP, vec3f(0.0, 1.0, 0.0))); let jw = cross(ju, JUP);
  // Europa and Ganymede, on their own side of the planet
  for (var i = 0; i < 2; i++) { let M = normalize(JUP + ju * select(-0.30, 0.42, i == 1) + jw * select(0.055, -0.03, i == 1)); let R = select(0.0062, 0.0046, i == 1); let q = vec2f(dot(d, ju) - dot(M, ju), dot(d, jw) - dot(M, jw)) / R; let r2 = dot(q, q); if (r2 < 1.0 && dot(d, M) > 0.0) { let n = ju * q.x + jw * q.y - M * sqrt(1.0 - r2); c = select(vec3f(0.80, 0.76, 0.68), vec3f(0.50, 0.46, 0.41), i == 1) * sat(dot(n, U.sund.xyz)); } }
  c = c * (1.0 - j.a) + j.rgb; return c + (vec3f(3.2, 3.1, 2.95) * 30.0 * smoothstep(0.999955, 0.999985, sd) + vec3f(1.0, 0.96, 0.88) * (pow(sat(sd), 5000.0) * 1.6 + pow(sat(sd), 600.0) * 0.07)) * (1.0 - j.a);
}
`;

// ===================== a plume where there is no air: every grain flies its own arc, and they pile up where they turn over =====================
// H: how high the gas goes. For any point under the canopy just two launch angles reach it, one still climbing and one coming down
export const IOPLUME = (LIT) => FULLVS + LIT + /* wgsl */`
override STEPS: i32 = 64;
struct VO { @location(0) c: vec4f, @location(1) d: vec4f };
struct Pl { n: f32, up: f32 };
fn strand(dir: vec2f, th: f32, t0: f32, r: f32) -> f32 {
  let q = dir * (th * 1.7 + 0.25); let a = textureSampleLevel(tNo, sR, vec3f(q * 1.3 + 0.3, t0 * 0.028), 0.0); let b = textureSampleLevel(tNo, sR, vec3f(q * 3.9 + a.zw * 0.10, t0 * 0.055 + 0.4), 0.0); let c = textureSampleLevel(tNo, sR, vec3f(q * 9.0, t0 * 0.10), 0.0); return pow(smoothstep(0.30, 0.72, a.z * 0.40 + b.x * 0.42 + c.y * 0.26), 1.6) * 3.0 + 0.05;
}
fn arcs(p: vec3f, H: f32, amp: f32, from1: f32, to1: f32) -> Pl {
  var o: Pl; let r = max(length(p.xz), 0.02); let y = p.y; let dir = p.xz / r; let s2 = 1.0 - y / H - r * r / (4.0 * H * H); if (s2 < -0.10 || y < -1.0) { return o; }
  let g = 0.84 * U.wld.y; let V = sqrt(2.0 * g * H); let s = sqrt(max(s2, 0.0)); let soft = exp(min(s2, 0.0) * 60.0) / sqrt(s2 * step(0.0, s2) + 0.012);
  for (var i = 0; i < 2; i++) {
    let sg = select(-1.0, 1.0, i == 0); let th = atan2(r, 2.0 * H * max(1.0 + sg * s, 1e-3)); let tau = r / (V * max(sin(th), 1e-3)); let t0 = U.cam.w - tau; let born = smoothstep(from1, from1 + 1.6, t0) * (1.0 - smoothstep(to1, to1 + 2.5, t0)); if (born <= 0.0) { continue; }
    // most of it goes up in a cone some thirty degrees wide, with a bright jet along the axis
    let f = (exp(-sqr((th - 0.34) / 0.18)) + 0.55 * exp(-th * th * 60.0)) * (1.0 + U.io2.z * exp(-sqr((t0 - U.io2.y) / 1.1))); let st = sin(th);
    let n = f * st * st / (r * r + 0.10) * H * soft * strand(dir, th, t0, r) * born * amp; o.n += n; o.up += n * select(0.0, 1.0, i == 0);
  }
  return o;
}
@fragment fn fs(i: FV) -> VO {
  let zd = textureDimensions(tZ); let z = textureLoad(tZ, vec2i(i.uv * vec2f(zd)), 0); let r = raydir(i.uv); let o = U.cam.xyz - vec3f(U.vent.x, 0.0, U.vent.z); var tm = 1e5; if (z > 0.0) { tm = length(wpos(i.uv, z) - U.cam.xyz); } var vo: VO; vo.c = vec4f(0.0, 0.0, 0.0, 1.0); vo.d = vec4f(tm); let H = max(U.iop.x, U.iop.w); if (U.iop.y + U.io2.x < 0.001) { return vo; }
  // the canopy fits in an upright cylinder
  let R = H * 1.55; let a = dot(r.xz, r.xz) + 1e-9; let b = dot(o.xz, r.xz); let c = dot(o.xz, o.xz) - R * R; let di = b * b - a * c; if (di <= 0.0) { return vo; } let sq = sqrt(di); var t0 = max((-b - sq) / a, 0.0); var t1 = min((-b + sq) / a, tm); let ya = (H * 1.10 - o.y) / select(r.y, 1e-6, abs(r.y) < 1e-6); let yb = (-0.6 - o.y) / select(r.y, 1e-6, abs(r.y) < 1e-6); t0 = max(t0, min(ya, yb)); t1 = min(t1, max(ya, yb)); if (t1 <= t0) { return vo; }
  let st = (t1 - t0) / f32(STEPS); let j = ign(floor(i.pos.xy), U.wind.w); var T = 1.0; var C = vec3f(0.0); var dm = 0.0; var dw = 0.0; let cs = dot(r, U.sund.xyz); let ph = 0.30 + 0.55 * hgp(cs, 0.55) * 4.0 * PI * 0.25 + 0.9 * pow(sat(cs), 24.0); let tc = clamp(-b / a, t0, t1);
  for (var k = 0; k < STEPS; k++) {
    // half the steps crowd round the axis, where the jet is thin
    let x = (f32(k) + j) / f32(STEPS); let w = x * 2.0 - 1.0; let e = select(tc + (t1 - tc) * w * abs(w), tc - (tc - t0) * w * w, w < 0.0); let dl = 2.0 * abs(w) * select(t1 - tc, tc - t0, w < 0.0) * 2.0 / f32(STEPS) + 1e-4;
    let p = o + r * e; var q = arcs(p, U.iop.x, U.iop.y, U.iop.z, 1e5); if (U.io2.x > 0.001) { let q2 = arcs(p, U.iop.w, U.io2.x, U.io2.w, U.iop.z); q.n += q2.n; q.up += q2.up; } if (q.n < 1e-5) { continue; }
    let tau = q.n * 0.75 * dl; let al = 1.0 - exp(-tau); let share = q.up / q.n;
    // high enough, the canopy is still in sunlight after the ground has gone dark
    let lit = smoothstep(-0.035, 0.035, U.sund.y + sqrt(max(p.y, 0.0) * 2.0 / 1821.0)); let col = mix(vec3f(0.86, 0.60, 0.34), vec3f(0.62, 0.76, 1.0), smoothstep(0.05, 0.75, p.y / H + share * 0.15));
    let S = col * (vec3f(3.1, 3.0, 2.85) * ph * lit * 0.62 + U.sunc.rgb * 0.12 * (1.0 - lit) + U.amb.rgb * 0.8) + vec3f(0.05, 0.13, 0.20) * 0.22 * (1.0 - 0.7 * lit) + vec3f(1.0, 0.34, 0.07) * craterGlow() * 1.6 / (0.6 + dot(p, p) * 0.5);
    C += T * al * S; dm += e * T * al; dw += T * al; T *= 1.0 - al; if (T < 0.01) { break; }
  }
  vo.d = vec4f(select(min(tm, 60.0), dm / max(dw, 1e-5), dw > 0.001)); vo.c = vec4f(C, T); return vo;
}`;

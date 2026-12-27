// World units are kilometres. Heightfield covers 16x16 km, the air volume 14x10x14 km.
export const COMMON = /* wgsl */`
struct Uni {
  vp: mat4x4f, ivp: mat4x4f, pvp: mat4x4f,
  cam: vec4f,    // xyz, time
  pcam: vec4f,   // previous camera xyz, reset history
  res: vec4f,    // internal w,h,1/w,1/h
  sun: vec4f,    // key light direction, sky sun intensity
  sunc: vec4f,   // key light colour, night 0..1
  sund: vec4f,   // true sun direction, exposure
  amb: vec4f,    // ambient sky colour, haze
  wind: vec4f,   // x, z, dt, frame
  vent: vec4f,   // xyz, radius
  er: vec4f,     // updraft, ash, heat, burst divergence
  jit: vec4f,    // current xy, previous xy (ndc)
  bolt: vec4f,   // xyz, intensity
  shock: vec4f,   // blast shell radius, strength; zw how far the wind has carried things, km
  surge: vec4f,  // rate, radius, heat, dirangle
  coll: vec4f,   // collapse rate, collapse radius, -, -
  brush: vec4f,  // mode, radius, strength, visible
  mouse: vec4f,  // uv.xy, substeps, rain
  pr: vec4f,     // fountain, bomb, ember rates, launch speed
  misc: vec4f,   // lava viscosity, ash settle, lava cooling, quality
  vents: array<vec4f, 8>, // x, z, rate, radius
  bombs: array<vec4f, 16>, // xyz, strength
  pl: array<vec4f, 3>, // planet view: flash, time, front arc, - | vent direction, vent activity | front activity, plume height, plume width, plume amount
  aft: vec4f,    // planet, long after: age 0..1, -, -, -
  town: vec4f,   // evacuation seconds, camera is in the streets, storm 0..1, old shoreline shown
  probe: vec4f,  // where the street camera stands x, z | planet map tile, tiles; w mud is running
  lit: vec4f,    // lava meeting the sea: x, z, blast strength, evacuation direction
  wld: vec4f,    // which world (0 Port Ember, 1 an island being born, 2 Io, 3 Mars), gravity in g, air 0..1, fallout or regrowth 0..1
  bld: vec4f,    // tephra piling up: rate km/s, radius of the ring it lands in, sea water in the vent 0..1 | windows broken 0..1
  iop: vec4f,    // Io's plume: height, strength, the moment it changed, the height before that
  io2: vec4f,    // strength before, time and strength of the last blast, -
  wav: vec4f,    // pressure wave over sea and ground: how far out, strength, shore | how rough the sea is
  sea: vec4f,    // big waves: running, seconds per step, push km/s2, radius of the ring that pushes
  se2: vec4f,    // which way the push leans x, z, how fast waves die, width of the ring
};
const PI = 3.14159265;
const L = 16.0; const SL = 26.0; const BX = 14.0; const BY = 10.0;
fn huv(p: vec2f) -> vec2f { return p / L + 0.5; }
fn suv(p: vec2f) -> vec2f { return p / SL + 0.5; }
fn seaIn(p: vec2f) -> f32 { return 1.0 - smoothstep(0.86, 0.985, length(p) / (SL * 0.5)); } // big waves fade out before the edge of what is simulated
const TOWNC = vec2f(2.45, 3.75); const TOWNW = 1.6; const TOWNH = 0.024;
fn g3(p: vec3f) -> vec3f { return vec3f(p.x / BX + 0.5, p.y / BY, p.z / BX + 0.5); }
fn sat(x: f32) -> f32 { return clamp(x, 0.0, 1.0); }
fn sqr(x: f32) -> f32 { return x * x; } // pow() of a negative number is undefined, and some cards return nothing for it
fn pcg3(p: vec3u) -> vec3u {
  var v = p * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> vec3u(16u);
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
fn h3(p: vec3u) -> vec3f { return vec3f(pcg3(p)) / 4294967295.0; }
fn h2i(p: vec2i, s: u32) -> vec3f { return h3(vec3u(bitcast<vec2u>(p + 32768), s)); }
fn gn(p: vec2f) -> f32 {
  let i = vec2i(floor(p)); let f = fract(p); let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  let a = h2i(i, 7u).xy * 2.0 - 1.0; let b = h2i(i + vec2i(1, 0), 7u).xy * 2.0 - 1.0;
  let c = h2i(i + vec2i(0, 1), 7u).xy * 2.0 - 1.0; let d = h2i(i + vec2i(1, 1), 7u).xy * 2.0 - 1.0;
  return mix(mix(dot(a, f), dot(b, f - vec2f(1, 0)), u.x), mix(dot(c, f - vec2f(0, 1)), dot(d, f - vec2f(1, 1)), u.x), u.y);
}
// incandescence: 0.3 dull red ... 1.0 yellow-orange melt
fn bb(t: f32) -> vec3f {
  let k = max(t - 0.2, 0.0) / 0.85;
  return vec3f(4.4 * pow(k, 2.3), 1.02 * pow(k, 3.6), 0.12 * pow(k, 6.0));
}
fn ign(p: vec2f, f: f32) -> f32 {
  let q = p + 5.588238 * f;
  return fract(52.9829189 * fract(dot(q, vec2f(0.06711056, 0.00583715))));
}
fn hgp(c: f32, g: f32) -> f32 { let g2 = g * g; return (1.0 - g2) / (4.0 * PI * pow(1.0 + g2 - 2.0 * g * c, 1.5)); }
fn skyuv(d: vec3f) -> vec2f {
  let u = atan2(d.z, d.x) / (2.0 * PI) + 0.5;
  let v = 0.5 + 0.5 * sign(d.y) * sqrt(abs(asin(clamp(d.y, -1.0, 1.0))) / (PI * 0.5));
  return vec2f(u, v);
}
`;
export const FULLVS = /* wgsl */`
struct FV { @builtin(position) pos: vec4f, @location(0) uv: vec2f };
@vertex fn vs(@builtin(vertex_index) i: u32) -> FV {
  var o: FV; let p = vec2f(f32((i << 1u) & 2u), f32(i & 2u));
  o.pos = vec4f(p * 2.0 - 1.0, 0.0, 1.0); o.uv = vec2f(p.x, 1.0 - p.y); return o;
}
fn wpos(uv: vec2f, z: f32) -> vec3f { let q = U.ivp * vec4f(uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, z, 1.0); return q.xyz / q.w; }
// aim well beyond the near plane: up close, rounding would make the view shiver
fn raydir(uv: vec2f) -> vec3f { return normalize(wpos(uv, 0.004) - U.cam.xyz); }
`;

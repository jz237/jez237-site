// Talonfall 2026 graphics: streamed terrain, water and scenery.
// The ground is built in strips as it scrolls in. Each row remembers how far it is between two regions,
// so one region melts into the next across real distance instead of the whole screen morphing at once.
import * as THREE from '../../vendor/three.module.min.js?v=9';
import { REGIONS, RAMP, PLAYFIELD } from '../config.js?v=9';
import { valueNoise2D } from '../rng.js?v=9';
import { LOOKS } from './looks.js?v=9';
import { hexLin, clamp, smooth, rng } from './util.js?v=9';
import { createPropLibrary } from './scatter.js?v=9';

const TERRAIN_VERT_HEAD = /* glsl */`
attribute vec4 aD; attribute vec2 aZ;
uniform float uWorldZ;
varying vec3 vTW; varying vec4 vTD; varying vec3 vTN; varying vec2 vTZ;
`;
const TERRAIN_VERT_BODY = /* glsl */`
vec4 tfW = modelMatrix * vec4(transformed, 1.0);
vTW = vec3(tfW.x, tfW.y, uWorldZ - tfW.z);
vTD = aD; vTN = normal; vTZ = aZ;
`;
const TERRAIN_FRAG_HEAD = /* glsl */`
uniform sampler2D uNoise; uniform sampler2D uGrad;
uniform float uTime; uniform float uBase;
uniform vec3 uCol[10]; uniform vec4 uPat[6]; uniform vec3 uCrk[2]; uniform vec3 uCloud; uniform vec4 uTech[2];
varying vec3 vTW; varying vec4 vTD; varying vec3 vTN; varying vec2 vTZ;
vec3 tAlb; float tRgh; vec3 tEmi; vec3 tBmp; float tMet;
float tHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void terrainShade() {
  tEmi = vec3(0.0);
  float m = clamp(vTD.x - uBase, 0.0, 1.0);
  vec3 cShore = mix(uCol[0], uCol[5], m);
  vec3 cLow = mix(uCol[1], uCol[6], m);
  vec3 cMid = mix(uCol[2], uCol[7], m);
  vec3 cHigh = mix(uCol[3], uCol[8], m);
  vec3 cCliff = mix(uCol[4], uCol[9], m);
  vec4 p0 = mix(uPat[0], uPat[3], m);   // strata, fields, hex, cracks
  vec4 p1 = mix(uPat[1], uPat[4], m);   // snow, urban, wet, sparkle
  vec4 p2 = mix(uPat[2], uPat[5], m);   // relief, snowLine, moss, rough
  vec3 crk = mix(uCrk[0], uCrk[1], m);
  // v3.5 stages: 1 tunnel, 2 cave, 3 hall (4 is open sky, which needs nothing here)
  float zTun = vTZ.y * step(0.5, vTZ.x) * step(vTZ.x, 1.5);
  float zCave = vTZ.y * step(1.5, vTZ.x) * step(vTZ.x, 2.5);
  float zHall = vTZ.y * step(2.5, vTZ.x) * step(vTZ.x, 3.5);
  float zEnc = zTun + zCave + zHall;
  p0.x = mix(p0.x, 0.9, zCave); p0.w = mix(p0.w, max(p0.w * 0.5, 0.1), zCave);
  p0.y *= 1.0 - zEnc; p0.z *= 1.0 - zEnc; p1.x *= 1.0 - zEnc; p1.y *= 1.0 - zEnc; p2.z *= 1.0 - 0.6 * zEnc;
  vec2 w = vTW.xz;
  vec4 n1 = texture2D(uNoise, w * 0.0093);
  vec4 n2 = texture2D(uNoise, w * 0.041 + vec2(0.37, 0.11));
  vec4 n3 = texture2D(uNoise, w * 0.19 + vec2(0.13, 0.71));
  float rel = vTD.z;
  float relief = max(p2.x, 0.6);
  float hn = clamp(rel / (relief * 1.15) + (n1.r - 0.5) * 0.22 + (n2.g - 0.5) * 0.1, 0.0, 1.5);
  float slope = clamp(1.0 - vTN.y, 0.0, 1.0);
  float flatK = 1.0 - smoothstep(0.03, 0.16, slope);
  float steep = smoothstep(0.14, 0.38, slope + (n2.r - 0.5) * 0.08);

  vec3 c = mix(cLow, cMid, smoothstep(0.06, 0.42, hn));
  c = mix(c, cHigh, smoothstep(0.5, 0.95, hn));
  float rough = p2.w;
  float met = 0.0;

  float mossK = p2.z * smoothstep(0.45, 0.7, n2.r + n1.g * 0.4) * (1.0 - steep);
  c = mix(c, cLow * vec3(0.72, 0.95, 0.62), mossK * 0.6);

  if (p0.y > 0.01) { // patchwork fields with dikes and flooded paddies
    vec2 g = w * 0.16 + (n1.rg - 0.5) * 1.2;
    vec2 id = floor(g); vec2 f = fract(g);
    float hsh = tHash(id);
    float dike = 1.0 - smoothstep(0.0, 0.07, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
    float k = p0.y * flatK * (1.0 - smoothstep(0.75, 1.0, hn)) * smoothstep(0.02, 0.2, rel);
    vec3 fc = mix(cLow, cMid, hsh) * (0.75 + 0.5 * tHash(id + 7.3));
    float flooded = step(0.58, hsh);
    fc = mix(fc, cShore * 0.45 + vec3(0.02, 0.07, 0.08), flooded * 0.8);
    float dirK = step(0.3, tHash(id + 2.1));
    float rows = 0.5 + 0.5 * sin((f.x * dirK + f.y * (1.0 - dirK)) * 40.0);
    fc *= 0.9 + 0.14 * rows * (1.0 - flooded);
    fc = mix(fc, cShore * 0.8, dike * 0.8);
    c = mix(c, fc, k);
    rough = mix(rough, mix(rough, 0.07, flooded * (1.0 - dike)), k);
  }
  if (p0.z > 0.01) { // polygonal salt crust
    vec4 hx = texture2D(uNoise, w * 0.028 + 0.5);
    float edge = 1.0 - smoothstep(0.0, 0.07, hx.a);
    float k = p0.z * flatK;
    c = mix(c, c * 1.12 + 0.03, k * (1.0 - edge) * (0.4 + 0.6 * hx.b));
    c = mix(c, cShore * 0.78, k * edge * 0.75);
  }
  if (p0.w > 0.01) { // glowing fissures
    vec4 k1 = texture2D(uNoise, w * 0.021 + 0.25);
    vec4 k2 = texture2D(uNoise, w * 0.083 + 0.6);
    float e = (1.0 - smoothstep(0.0, 0.055, k1.a)) + 0.5 * (1.0 - smoothstep(0.0, 0.05, k2.a));
    float pulse = 0.7 + 0.3 * sin(uTime * 1.7 + n1.r * 12.0);
    float lowK = 1.0 - smoothstep(0.25, 0.9, hn);
    tEmi += crk * e * pulse * p0.w * lowK * 2.2;
    c *= 1.0 - 0.35 * p0.w * e;
  }
  float band = sin(vTW.y * 9.0 + n2.r * 5.0 + n1.g * 7.0);
  float band2 = sin(vTW.y * 23.0 + n2.g * 9.0);
  vec3 rock = cCliff * (0.82 + 0.3 * n3.r);
  rock = mix(rock, rock * (0.72 + 0.4 * (band * 0.5 + 0.5)) + cHigh * 0.12 * step(0.6, band2), p0.x);
  c = mix(c, rock, steep);
  c = mix(c, c * (0.86 + 0.2 * (band * 0.5 + 0.5)), p0.x * 0.5 * (1.0 - steep));

  if (p1.y > 0.01) { // built-up ground: blocks, streets and lit windows
    vec2 u = w * 0.22; vec2 id = floor(u); vec2 f = fract(u);
    float hsh = tHash(id);
    float street = 1.0 - step(0.1, f.x) * step(0.1, f.y);
    float k = p1.y * flatK * smoothstep(0.05, 0.25, rel);
    vec3 block = mix(cMid, cHigh, hsh) * (0.7 + 0.4 * tHash(id + 3.1));
    vec2 ff = fract(u * 4.0); float cell = step(0.12, ff.x) * step(0.12, ff.y);
    block *= 0.85 + 0.15 * cell;
    c = mix(c, mix(block, cLow * 0.55, street), k * 0.85);
    float lamp = step(0.972, tHash(floor(u * 4.0) + 11.0)) * (1.0 - street) * cell;
    tEmi += crk * lamp * k * 1.6;
    rough = mix(rough, 0.55, k * 0.5);
  }

  // ---- machine-world plating: bevelled panels, vents, hatches, lit strips, circuits, ribbed walls ----
  vec4 T = mix(uTech[0], uTech[1], m);     // weight, panel size, circuit glow, metalness
  T.x *= 1.0 - zCave;                      // a cave is bare rock
  vec3 techBmp = vec3(0.0);
  if (T.x > 0.01) {
    float S = T.y;
    vec2 pw = w / S;
    pw.x += step(0.5, fract(floor(pw.y) * 0.5)) * 0.5;
    vec2 pid = floor(pw); vec2 pf = fract(pw);
    float h1 = tHash(pid), h2 = tHash(pid + 17.7);
    float ed = min(min(pf.x, 1.0 - pf.x), min(pf.y, 1.0 - pf.y));
    float seam = 1.0 - smoothstep(0.012, 0.03, ed);
    vec2 qf = fract(pw * 3.0); float qh = tHash(floor(pw * 3.0) + 5.1);
    float sub = step(0.5, h1);
    float qseam = (1.0 - smoothstep(0.02, 0.06, min(min(qf.x, 1.0 - qf.x), min(qf.y, 1.0 - qf.y)))) * sub;
    vec3 tc = mix(cLow, cMid, h1);
    tc = mix(tc, cHigh, step(0.86, h2));
    tc *= 0.86 + 0.22 * qh * sub;
    float tr = mix(0.2, 0.55, tHash(pid + 3.3)) + (n3.r - 0.5) * 0.25;
    float inner = step(0.18, pf.x) * step(pf.x, 0.82) * step(0.22, pf.y) * step(pf.y, 0.78);
    float vent = step(h2, 0.14) * inner * step(0.5, fract(pf.y * 10.0));
    tc = mix(tc, vec3(0.012), vent); tr = mix(tr, 0.9, vent);
    float hatch = step(0.72, h2) * step(h2, 0.8) * (1.0 - smoothstep(0.015, 0.035, abs(length(pf - 0.5) - 0.3)));
    tc = mix(tc, cCliff * 0.5, hatch);
    float strip = step(0.9, h1) * (1.0 - smoothstep(0.02, 0.04, abs(pf.y - 0.5))) * step(0.15, pf.x) * step(pf.x, 0.85);
    // sliding blast doors: two leaves part over a lit bay, then close again
    float isDoor = step(0.8, h2) * step(h2, 0.87) * step(abs(pf.y - 0.5), 0.3) * step(abs(pf.x - 0.5), 0.36);
    float dOpen = 0.34 * smoothstep(0.25, 0.75, 0.5 + 0.5 * sin(uTime * 0.55 + h1 * 40.0));
    float dGap = isDoor * step(abs(pf.x - 0.5), dOpen);
    float dLeaf = isDoor * (1.0 - dGap);
    tc = mix(tc, cHigh * (0.55 + 0.25 * step(0.5, fract((pf.x + pf.y) * 9.0))), dLeaf * 0.8);
    tc = mix(tc, vec3(0.008), dGap);
    float dEdge = isDoor * (1.0 - smoothstep(0.0, 0.02, abs(abs(pf.x - 0.5) - dOpen)));
    float dGlow = dGap * (0.35 + 0.65 * step(0.5, fract(pf.y * 7.0 + uTime * 0.8)));
    float lampDot = step(0.93, h2) * (1.0 - smoothstep(0.03, 0.06, length(pf - 0.5)));
    tc *= 1.0 - 0.75 * max(seam, qseam * 0.6);
    // walls
    vec2 wv = vec2((w.x + w.y) * 1.1, vTW.y * 2.2);
    vec2 wfr = fract(wv);
    vec3 wc = cCliff * (0.7 + 0.3 * step(0.12, wfr.x)) * (0.8 + 0.4 * tHash(floor(wv)));
    float win = step(0.86, tHash(floor(wv) + 2.7)) * step(0.25, wfr.x) * step(wfr.x, 0.75) * step(0.3, wfr.y) * step(wfr.y, 0.7);
    tc = mix(tc, wc, steep);
    // worn rims, some with hazard striping
    float rim = smoothstep(0.05, 0.16, -vTD.w) * (1.0 - steep);
    float hz = step(0.5, fract((w.x + w.y) * 0.85));
    tc = mix(tc, mix(vec3(0.02), vec3(0.85, 0.6, 0.05), hz), rim * step(0.6, tHash(floor(w / 9.5) + 1.3)) * 0.9);
    tc += rim * 0.12;
    // circuits with travelling pulses
    vec2 cw = w / (S * 3.0); vec2 cf = fract(cw); vec2 cid = floor(cw);
    float lx = (1.0 - smoothstep(0.0, 0.018, abs(cf.x - 0.5))) * step(0.5, tHash(cid + 3.3));
    float lz = (1.0 - smoothstep(0.0, 0.018, abs(cf.y - 0.5))) * step(0.5, tHash(cid + 9.1));
    float pulse = 0.25 + 0.75 * pow(0.5 + 0.5 * sin((w.x + w.y) * 0.55 - uTime * 2.6 + tHash(cid) * 20.0), 8.0);
    float circ = max(lx, lz) * pulse * T.z * (1.0 - steep);
    tEmi += crk * (circ * 2.4 + strip * 2.0 + lampDot * 3.0 + win * steep * 1.8 + (dGlow * 1.5 + dEdge * 1.2) * (1.0 - steep)) * T.x;
    float bk2 = 1.1 / max(S * 0.3, 0.5);
    techBmp.x = (smoothstep(0.93, 0.98, pf.x) - smoothstep(0.07, 0.02, pf.x)) * bk2;
    techBmp.z = (smoothstep(0.07, 0.02, pf.y) - smoothstep(0.93, 0.98, pf.y)) * bk2;
    techBmp *= T.x * (1.0 - steep);
    c = mix(c, tc, T.x);
    rough = mix(rough, clamp(tr, 0.12, 0.95), T.x);
    met = T.w * (1.0 - vent) * (1.0 - dGap) * T.x;
    // overgrowth creeping over the plating
    float og = mossK * T.x;
    c = mix(c, vec3(0.13, 0.27, 0.09) * (0.7 + 0.6 * n3.g), og * 0.9);
    rough = mix(rough, 0.92, og); met *= 1.0 - og;
  }
  float snowK = p1.x * smoothstep(p2.y - 0.16, p2.y + 0.12, hn + (n2.r - 0.5) * 0.35) * (1.0 - steep * 0.85);
  c = mix(c, vec3(0.86, 0.91, 0.98) * (0.9 + 0.12 * n3.g), snowK);
  rough = mix(rough, 0.5, snowK);

  float sh = 1.0 - smoothstep(0.0, 0.55 + n2.r * 0.3, rel);
  c = mix(c, cShore * (0.85 + 0.25 * n3.r), sh * 0.9);
  float wetLine = 1.0 - smoothstep(0.0, 0.22, abs(rel - 0.05));
  c *= 1.0 - 0.3 * wetLine; rough = mix(rough, 0.3, wetLine * 0.7);
  c = mix(c, cShore * 0.5, smoothstep(0.0, -0.9, rel));

  float puddle = p1.z * flatK * smoothstep(0.5, 0.68, n2.g + n3.r * 0.3);
  c *= 1.0 - 0.28 * p1.z * (0.5 + 0.5 * puddle);
  rough = mix(rough, 0.1, puddle); rough = mix(rough, rough * 0.6, p1.z * 0.5);

  c *= 0.8 + 0.4 * n1.g;
  c *= 0.9 + 0.2 * n3.r;
  vec4 n4 = texture2D(uNoise, w * 0.83 + vec2(0.4, 0.2));
  c *= 0.9 + 0.2 * n4.g;
  c = mix(c, c * vec3(1.07, 1.0, 0.9), (n2.b - 0.5) * 0.4);
  c *= mix(1.0, clamp(vTD.y, 0.3, 1.1), 0.9);

  vec2 sid = floor(w * 9.0);
  float spk = step(0.985, tHash(sid)) * p1.w * (0.5 + 0.5 * sin(uTime * 6.0 + tHash(sid + 1.0) * 30.0));
  tEmi += vec3(spk * 0.9 * (0.3 + snowK + p0.z));

  vec2 cuv = (w + uCloud.yz) * 0.0052;
  float cs = texture2D(uNoise, cuv).r * 0.65 + texture2D(uNoise, cuv * 2.7 + 0.3).g * 0.35;
  c *= 1.0 - 0.5 * smoothstep(0.5, 0.68, cs) * uCloud.x * (1.0 - zEnc);

  // ---- the lower level: floors and walls of the deep shafts, with rail traffic ----
  float dk = smoothstep(-2.4, -4.4, rel);
  dk = max(dk, zTun * (1.0 - smoothstep(18.4, 19.2, abs(w.x))));   // a tunnel floor is the same railway
  if (dk > 0.001) {
    float fl = 1.0 - steep;
    vec3 dc = cCliff * 0.3 * (0.8 + 0.4 * n3.r);
    float pitch = 2.3;
    float lane = floor(w.x / pitch); float lf = fract(w.x / pitch);
    float rail = (1.0 - smoothstep(0.02, 0.045, abs(lf - 0.3))) + (1.0 - smoothstep(0.02, 0.045, abs(lf - 0.7)));
    float tie = step(0.7, fract(w.y * 1.3)) * step(0.22, lf) * step(lf, 0.78);
    dc = mix(dc, dc * 0.5, tie * fl);
    dc = mix(dc, cMid * 0.6, rail * fl * 0.8);
    float seamD = 1.0 - smoothstep(0.0, 0.03, min(lf, 1.0 - lf));
    dc *= 1.0 - 0.6 * seamD * fl;
    // shuttles: lit cars running along each lane, some lanes one way and some the other, headlamps on the rails ahead
    float lh = tHash(vec2(lane, 4.7));
    float spd = 8.0 + 12.0 * tHash(vec2(lane, 8.3));
    float u = (lh > 0.5 ? w.y + uTime * spd : -w.y + uTime * spd) / 34.0 + lh * 7.0 + 0.09;
    float car = fract(u);
    float has = step(0.25, tHash(vec2(lane, floor(u))));
    float inLane = step(0.16, lf) * step(lf, 0.84) * has * fl;
    float body = step(0.1, car) * step(car, 0.22) * inLane;
    float beam = smoothstep(0.0, 0.1, car) * step(car, 0.1) * inLane * (0.4 + 0.6 * (1.0 - abs(lf - 0.5) * 2.0));
    float head = (1.0 - smoothstep(0.0, 0.012, abs(car - 0.103))) * inLane;
    float tail = (1.0 - smoothstep(0.0, 0.008, abs(car - 0.218))) * inLane;
    float cab = step(0.5, fract(car * 50.0));
    dc = mix(dc, cHigh * (0.5 + 0.3 * cab), body);
    vec3 de = crk * (beam * beam * 2.2 + head * 6.0 + body * (1.0 - cab) * 0.9) + vec3(2.4, 0.5, 0.15) * tail;
    // light gutters where floor meets wall, and rings of light down the walls
    de += crk * smoothstep(0.25, 1.3, vTD.w) * fl * 0.9;
    float ring = step(0.86, fract(vTW.y * 0.42 + 0.1));
    de += crk * ring * steep * 1.3;
    float glow = 0.55 + 0.45 * sin(uTime * 0.9 + w.y * 0.05);
    de += crk * 0.05 * glow;
    c = mix(c, dc * 0.75, dk * fl);
    c *= mix(1.0, 0.62, dk * steep);
    rough = mix(rough, 0.34, dk * fl); met = mix(met, 0.75, dk * fl);
    tEmi += de * dk * (1.0 - 0.45 * zTun);          // a whole floor of it is brighter than a shaft glimpsed through decking
  }


  // ---- v3.5 stages: what the inside of a tunnel, a cave or a hall looks like ----
  if (zEnc > 0.001) {
    float wallK = smoothstep(1.7, 3.2, rel);
    float flr = (1.0 - wallK) * (1.0 - steep);
    vec3 lamp = mix(crk, vec3(1.0, 0.93, 0.82), 0.6);
    if (zTun > 0.001) {
      // lined walls in courses, a ring of light either side of each buttress, cable runs with travelling pulses
      float seg = abs(fract(w.y / 24.0) - 0.5) * 24.0;
      vec2 lc = vec2(w.y / 3.0, rel * 0.5);
      vec3 wc = cCliff * (0.5 + 0.28 * step(0.5, fract(lc.y))) * (0.8 + 0.4 * tHash(floor(lc)));
      wc *= 1.0 - 0.6 * (1.0 - smoothstep(0.02, 0.06, min(fract(lc.x), fract(lc.y))));
      c = mix(c, wc, zTun * wallK); rough = mix(rough, 0.55, zTun * wallK); met = mix(met, 0.45, zTun * wallK);
      float up = smoothstep(1.3, 2.2, rel) * (1.0 - smoothstep(30.0, 46.0, rel));
      float ringL = 1.0 - smoothstep(0.1, 0.26, abs(seg - 1.6));
      tEmi += lamp * ringL * up * 1.5 * zTun;
      float cab = (1.0 - smoothstep(0.05, 0.13, abs(rel - 3.4))) + (1.0 - smoothstep(0.05, 0.13, abs(rel - 6.2))) + 0.6 * (1.0 - smoothstep(0.08, 0.2, abs(rel - 14.0)));
      float run = pow(0.5 + 0.5 * sin(w.y * 0.3 - uTime * 3.2), 6.0);
      tEmi += crk * cab * (0.45 + 2.2 * run) * zTun * wallK;
      tEmi += min(c, vec3(0.35)) * lamp * exp(-seg * seg * 0.02) * 1.2 * zTun * (1.0 - wallK);
    }
    if (zCave > 0.001) {
      // bare rock with glowing veins climbing the walls and patches of glowing growth on the floor
      vec4 k1 = texture2D(uNoise, vec2(w.y * 0.021 + w.x * 0.004, rel * 0.033) + 0.3);
      vec4 k2 = texture2D(uNoise, vec2(w.y * 0.06, rel * 0.09 + w.x * 0.01) + 0.7);
      float vein = (1.0 - smoothstep(0.0, 0.05, k1.a)) * smoothstep(0.35, 0.6, k2.r) * wallK * (1.0 - smoothstep(26.0, 44.0, rel));
      c = mix(c, c * (0.5 + 0.6 * n3.r) * mix(vec3(1.0), cCliff * 2.2, 0.5 * wallK), zCave);
      c *= 1.0 - 0.3 * vein * zCave;
      tEmi += crk * vein * (0.65 + 0.35 * sin(uTime * 1.3 + k1.r * 11.0)) * 2.0 * zCave;
      float growth = smoothstep(0.56, 0.74, n2.b + n1.r * 0.2) * flr;
      c = mix(c, c * 0.5 + crk * 0.12, growth * zCave * 0.8);
      tEmi += crk * growth * (0.22 + 0.1 * sin(uTime * 0.8 + n1.g * 20.0)) * zCave;
      tEmi += (c + 0.035) * mix(crk, vec3(1.0), 0.4) * (0.34 + 0.5 * wallK) * zCave;
      rough = mix(rough, 0.82, zCave); met *= 1.0 - zCave;
    }
    if (zHall > 0.001) {
      // glazed bays between the piers, a lit rail along the gallery, lane paint and pools of light on a polished floor
      float bay = abs(fract(w.y / 16.0) - 0.5) * 16.0;
      vec2 gp = vec2(w.y * 0.75, rel * 0.4); vec2 gf = fract(gp);
      float pane = step(0.07, gf.x) * step(gf.x, 0.93) * step(0.08, gf.y) * step(gf.y, 0.92);
      float litp = 0.25 + 0.75 * step(0.3, tHash(floor(gp) + 4.1));
      float high = smoothstep(4.6, 5.6, rel) * (1.0 - smoothstep(36.0, 52.0, rel));
      float pier = 1.0 - smoothstep(1.4, 1.7, 8.0 - bay);
      c = mix(c, cMid * (0.45 + 0.2 * step(0.5, fract(rel * 0.25))), zHall * wallK);
      c = mix(c, vec3(0.02, 0.03, 0.04), pane * high * (1.0 - pier) * zHall * wallK * 0.8);
      tEmi += mix(lamp, crk, 0.35) * pane * litp * high * (1.0 - pier) * 0.55 * zHall * wallK;
      tEmi += lamp * (1.0 - smoothstep(0.1, 0.24, abs(rel - 3.9))) * steep * 2.0 * zHall * step(20.4, abs(w.x));
      float paint = (1.0 - smoothstep(0.1, 0.17, abs(abs(w.x) - 12.5))) + (1.0 - smoothstep(0.1, 0.17, abs(w.x))) * step(0.5, fract(w.y / 6.0));
      paint += (1.0 - smoothstep(0.15, 0.24, abs(abs(w.x) - 18.6))) * step(0.5, fract((w.x + w.y) * 0.7));
      float onFloor = flr * (1.0 - dk) * smoothstep(0.35, 0.6, rel);
      c = mix(c, vec3(0.82, 0.74, 0.42), min(paint, 1.0) * onFloor * zHall * 0.75);
      rough = mix(rough, 0.2, onFloor * zHall * 0.8);
      float lx = abs(fract(w.x / 13.0 + 0.5) - 0.5) * 13.0, lz = 8.0 - bay;
      tEmi += c * lamp * exp(-(lx * lx + lz * lz) * 0.035) * 1.3 * zHall * (1.0 - wallK);
      tEmi += c * lamp * 0.22 * zHall;
    }
  }

  vec4 gA = texture2D(uGrad, w * 0.19 + vec2(0.13, 0.71));
  vec4 gB = texture2D(uGrad, w * 0.041 + vec2(0.37, 0.11));
  vec2 bg = (gA.rg - 0.5) * 0.9 + (gB.ba - 0.5) * 0.6 + (texture2D(uGrad, w * 0.83 + vec2(0.4, 0.2)).ba - 0.5) * 0.7;
  float bk = mix(0.9, 0.25, snowK) * (1.0 - 0.7 * step(rough, 0.12));
  tBmp = vec3(-bg.x, 0.0, bg.y) * bk * (1.0 - 0.75 * T.x) + techBmp * (1.0 - snowK);
  tAlb = c; tRgh = clamp(rough, 0.04, 1.0); tMet = met * (1.0 - snowK) * (1.0 - puddle * 0.3);
}
`;

const WATER_VERT_HEAD = /* glsl */`
attribute vec2 aW;
uniform float uWorldZ;
varying vec2 vWW; varying vec2 vWD;
`;
const WATER_VERT_BODY = /* glsl */`
vec4 wfW = modelMatrix * vec4(transformed, 1.0);
vWW = vec2(wfW.x, uWorldZ - wfW.z); vWD = aW;
`;
const WATER_FRAG_HEAD = /* glsl */`
uniform sampler2D uNoise; uniform sampler2D uGrad;
uniform float uTime; uniform float uBase;
uniform vec3 uWCol[6]; uniform vec4 uWPar[6]; uniform vec3 uCloud;
uniform vec3 uSunV; uniform vec3 uSunC; uniform vec3 uSkyC;
varying vec2 vWW; varying vec2 vWD;
vec3 wAlb; float wA; float wRgh; vec3 wEmi; vec3 wBmp; float wGl;
void waterShade() {
  float m = clamp(vWD.x - uBase, 0.0, 1.0);
  vec3 shallow = mix(uWCol[0], uWCol[3], m);
  vec3 deep = mix(uWCol[1], uWCol[4], m);
  vec3 foamC = mix(uWCol[2], uWCol[5], m);
  vec4 q0 = mix(uWPar[0], uWPar[3], m);   // foam, lava, floes, cloudsea
  vec4 q1 = mix(uWPar[1], uWPar[4], m);   // rough, opacity, scale, flow
  vec4 q2 = mix(uWPar[2], uWPar[5], m);   // glint, self-glow
  float d = vWD.y;
  vec2 w = vWW; float t = uTime;
  vec2 fl = vec2(0.0, t * q1.w * 0.35);
  vec2 uv1 = (w + fl) * 0.085 * q1.z + vec2(t * 0.011, 0.0);
  vec2 uv2 = (w + fl * 1.7) * 0.21 * q1.z - vec2(t * 0.017, t * 0.009);
  vec4 g1 = texture2D(uGrad, uv1); vec4 g2 = texture2D(uGrad, uv2);
  vec4 nA = texture2D(uNoise, uv1 * 0.6 + 0.2);
  vec2 grad = (g1.rg - 0.5) * 0.7 + (g2.ba - 0.5) * 0.5;
  float fade = 1.0 - exp(-max(d, 0.0) * 1.15);
  vec3 c = mix(shallow, deep, fade);
  c *= 0.9 + 0.2 * nA.r;
  float shoreF = 1.0 - smoothstep(0.0, 0.55, d + (nA.g - 0.5) * 0.5);
  float lace = smoothstep(0.62, 0.8, texture2D(uNoise, (w + fl * 2.2) * 0.13).a * 0.6 + nA.r * 0.5);
  float foam = clamp(shoreF * (0.55 + 0.6 * lace) + lace * 0.1 * q1.w, 0.0, 1.0) * q0.x;
  c = mix(c, foamC, foam);
  float alpha = max(mix(0.42, 1.0, fade), foam) * q1.y;
  float edgeA = smoothstep(-0.04, 0.1, d);
  float rough = mix(q1.x, 0.6, foam);
  vec3 emi = vec3(0.0);
  if (q0.z > 0.01) { // drifting ice plates
    vec4 fc = texture2D(uNoise, w * 0.035 + 0.4);
    float plate = smoothstep(0.08, 0.16, fc.a) * smoothstep(0.4, 0.55, texture2D(uNoise, w * 0.0113 + 0.7).g + fc.r * 0.25);
    plate *= q0.z * smoothstep(0.15, 0.6, d);
    c = mix(c, vec3(0.82, 0.92, 0.98) * (0.85 + 0.2 * nA.g), plate);
    rough = mix(rough, 0.45, plate); alpha = max(alpha, plate); grad *= 1.0 - plate * 0.8;
  }
  if (q0.y > 0.01) { // molten rock with a drifting crust
    vec2 lu = (w + fl * 0.6) * 0.05;
    vec4 l1 = texture2D(uNoise, lu); vec4 l2 = texture2D(uNoise, lu * 2.9 + 0.31 + vec2(0.0, t * 0.004));
    float crust = smoothstep(0.08, 0.3, l1.a) * smoothstep(0.35, 0.6, l2.r + l1.r * 0.5);
    float heat = (1.0 - crust) * (0.6 + 0.4 * sin(t * 1.3 + l1.r * 9.0));
    c = mix(c, mix(mix(deep, shallow, heat) * 0.4, vec3(0.045, 0.03, 0.035), crust), q0.y);
    emi += (shallow * 2.6 * heat * heat + deep * 0.5 * heat) * q0.y;
    rough = mix(rough, 0.85, q0.y); alpha = mix(alpha, 1.0, q0.y); grad *= 1.0 - 0.6 * q0.y;
  }
  if (q0.w > 0.01) { // a sea of cloud tops
    vec2 cu = w * 0.018 + vec2(t * 0.004, t * 0.002);
    float b = texture2D(uNoise, cu).r * 0.6 + texture2D(uNoise, cu * 3.1 + 0.5).g * 0.4;
    vec3 cc = mix(deep, shallow, smoothstep(0.3, 0.75, b));
    c = mix(c, cc, q0.w); rough = mix(rough, 1.0, q0.w);
    alpha = mix(alpha, 1.0, q0.w); edgeA = mix(edgeA, smoothstep(-0.3, 0.25, d + (b - 0.5) * 0.8), q0.w);
    emi += cc * 0.12 * q0.w;
    grad = mix(grad, (texture2D(uGrad, cu).rg - 0.5) * 2.2, q0.w);
  }
  vec2 cuv = (w + uCloud.yz) * 0.0052;
  float cs = texture2D(uNoise, cuv).r * 0.65 + texture2D(uNoise, cuv * 2.7 + 0.3).g * 0.35;
  c *= 1.0 - 0.4 * smoothstep(0.5, 0.68, cs) * uCloud.x;
  wAlb = c; wA = clamp(alpha * edgeA, 0.0, 1.0); wRgh = clamp(rough, 0.03, 1.0); wEmi = emi;
  wBmp = vec3(-grad.x, 0.0, grad.y) * mix(0.55, 0.15, foam);
  emi += mix(deep, shallow, 0.65) * q2.y * (0.55 + 0.6 * nA.r) * (1.0 - foam * 0.5);
  wEmi = emi;
  wGl = q2.x * (1.0 - foam) * (1.0 - q0.y) * (1.0 - q0.w);
}
`;

// Open lattice decking that carries the corridor across the shafts.
const GRATE_VERT_HEAD = /* glsl */`
attribute vec2 aG;
uniform float uWorldZ;
varying vec2 vGW; varying vec2 vGD;
`;
const GRATE_VERT_BODY = /* glsl */`
vec4 gfW = modelMatrix * vec4(transformed, 1.0);
vGW = vec2(gfW.x, uWorldZ - gfW.z); vGD = aG;
`;
const GRATE_FRAG_HEAD = /* glsl */`
uniform float uBase; uniform float uTime;
uniform vec3 uCol[10]; uniform vec3 uCrk[2];
varying vec2 vGW; varying vec2 vGD;
vec3 gAlb; float gAlpha; vec3 gEmi;
void grateShade() {
  float m = clamp(vGD.x - uBase, 0.0, 1.0);
  vec3 cMid = mix(uCol[2], uCol[7], m), cHigh = mix(uCol[3], uCol[8], m), crk = mix(uCrk[0], uCrk[1], m);
  vec2 f1 = abs(fract(vGW / 1.6) - 0.5) * 1.6;
  float d1 = max(f1.x, f1.y) - 0.74;                  // > 0 inside a lattice bar
  vec2 f2 = abs(fract(vGW / 4.8) - 0.5) * 4.8;
  float d2 = max(f2.x, f2.y) - 2.2;                   // > 0 inside a girder
  float d = max(d1, d2);
  d = min(d, (vGD.y - 0.14) * 1.5);                   // only over a shaft
  gAlpha = clamp(0.5 + d * 4.0, 0.0, 1.0);
  float gird = step(0.0, d2);
  float hz = step(0.5, fract((vGW.x + vGW.y) * 0.9));
  gAlb = mix(cHigh * 0.5, mix(cMid * 0.8, mix(vec3(0.03), vec3(0.8, 0.56, 0.05), hz), step(2.3, min(f2.x, f2.y) + 0.14) * 0.0), gird);
  float lamp = 1.0 - smoothstep(0.08, 0.2, length(f2 - vec2(2.4)));
  gEmi = crk * lamp * 2.6;
}
`;

function patch(material, key, vertHead, vertBody, fragHead, fragSteps, uniforms) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\n' + vertHead)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vertBody);
    let fs = shader.fragmentShader.replace('#include <common>', '#include <common>\n' + fragHead);
    for (const [chunk, extra] of fragSteps) fs = fs.replace(chunk, chunk + '\n' + extra);
    shader.fragmentShader = fs;
  };
  material.customProgramCacheKey = () => key;
}

export function createTerrain({ scene, tier, tex }) {
  const HI = tier === 'high';
  const STEP = HI ? 0.6 : 0.9;
  const XH = HI ? 84 : 81;          // wide enough for 21:9 screens
  const D = HI ? 12 : 12.6;
  const NX = Math.round((2 * XH) / STEP);
  const NZ = Math.round(D / STEP);
  const FAR = 84, NEAR = 42;
  const PROP_MULT = HI ? 1.5 : 0.8;
  const PROP_CAP = HI ? 720 : 320;

  // ---- uniforms shared by terrain and water ------------------------------------------------
  const U = {
    uNoise: { value: tex.noise }, uGrad: { value: tex.grad },
    uTime: { value: 0 }, uWorldZ: { value: 0 }, uBase: { value: 1 },
    uCol: { value: new Float32Array(30) }, uPat: { value: new Float32Array(24) }, uCrk: { value: new Float32Array(6) },
    uCloud: { value: new THREE.Vector3(0.4, 0, 0) },
    uWCol: { value: new Float32Array(18) }, uWPar: { value: new Float32Array(24) }, uTech: { value: new Float32Array(8) },
    uSunV: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color(1, 1, 1) }, uSkyC: { value: new THREE.Color(0.5, 0.7, 1) },
  };

  const terrainMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 });
  patch(terrainMat, 'tf-terrain', TERRAIN_VERT_HEAD, TERRAIN_VERT_BODY, TERRAIN_FRAG_HEAD, [
    ['#include <color_fragment>', 'terrainShade(); diffuseColor.rgb = tAlb;'],
    ['#include <roughnessmap_fragment>', 'roughnessFactor = tRgh;'],
    ['#include <metalnessmap_fragment>', 'metalnessFactor = tMet;'],
    ['#include <normal_fragment_maps>', 'normal = normalize(normal + mat3(viewMatrix) * tBmp);'],
    ['#include <emissivemap_fragment>', 'totalEmissiveRadiance += tEmi;'],
  ], U);

  const waterMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0, transparent: true, depthWrite: false });
  patch(waterMat, 'tf-water', WATER_VERT_HEAD, WATER_VERT_BODY, WATER_FRAG_HEAD, [
    ['#include <color_fragment>', 'waterShade(); diffuseColor = vec4(wAlb, wA);'],
    ['#include <roughnessmap_fragment>', 'roughnessFactor = wRgh;'],
    ['#include <normal_fragment_maps>', 'normal = normalize(normal + mat3(viewMatrix) * wBmp);'],
    ['#include <emissivemap_fragment>', `
      vec3 wH = normalize(uSunV + normalize(vViewPosition));
      float wSpec = pow(max(dot(normal, wH), 0.0), 900.0);
      totalEmissiveRadiance += wEmi + uSunC * min(wSpec, 1.0) * wGl * 1.1 + uSkyC * 0.04 * wGl;`],
  ], U);

  const grateMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.8, alphaTest: 0.5, alphaToCoverage: HI, side: THREE.DoubleSide });
  patch(grateMat, 'tf-grate', GRATE_VERT_HEAD, GRATE_VERT_BODY, GRATE_FRAG_HEAD, [
    ['#include <color_fragment>', 'grateShade(); diffuseColor = vec4(gAlb, gAlpha);'],
    ['#include <emissivemap_fragment>', 'totalEmissiveRadiance += gEmi;'],
  ], U);

  const props = createPropLibrary(U, tier);

  // ---- region ordinal bookkeeping -----------------------------------------------------------
  let ord = 1;
  let bps = [];
  let lastWZ = 0, lastBlend = 0;
  let base = -999;
  const regOfOrd = (o) => REGIONS[(((o - 1) % 15) + 15) % 15];
  // scenery must stay under flying height: squash anything above 3.6 so the flanks top out near 5
  const cap = (h) => (h > 3.6 ? 3.6 + Math.tanh((h - 3.6) / 5) * 1.7 : h);

  function aAt(wz) {
    const n = bps.length;
    if (n === 0) return ord;
    if (wz >= bps[n - 1].wz) return bps[n - 1].a;
    if (wz <= bps[0].wz) return bps[0].a;
    let i = n - 1;
    while (i > 0 && bps[i - 1].wz > wz) i--;
    const p = bps[i - 1], q = bps[i];
    return p.a + (q.a - p.a) * ((wz - p.wz) / Math.max(1e-6, q.wz - p.wz));
  }


  // ---- machine-world surface --------------------------------------------------------------------
  // The visible ground is a deck of raised blocks, pads and service slots, with a hard-walled canal that
  // follows the same meander the sim uses for water, and taller superstructure rising beside the corridor.
  const ih = (x, z, sd) => { let n = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(sd | 0, 1274126177)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const BX = 9.5, BZ = 12.5, PAD = 3.1;
  // ---- the lower level (v2.4) ----
  // Some columns of deck blocks are cut away into deep shafts: long trenches broken by solid blocks that read as
  // bridges, and the odd single pit. Inside the corridor the shafts are decked over with open lattice, which is
  // what ground units and the crawler stand on; out on the flanks they are left open.
  const WALL = 1.3, SEG = 14, LANE = 18.5;
  const cellKind = (seed, cx, cz, p) => {
    const seg = Math.floor((cz + Math.floor(ih(cx, 5, seed) * SEG)) / SEG);
    if (ih(cx, seg, seed + 501) < p) return ih(cx, cz, seed + 733) >= 0.24 ? 1 : 0;   // 1 = stretch of trench
    return ih(cx, cz, seed + 877) < p * 0.16 ? 2 : 0;                                  // 2 = single pit
  };
  const cellDepth = (seed, cx, cz, kind) => (kind === 1
    ? 6.5 + 3.5 * ih(cx, Math.floor((cz + Math.floor(ih(cx, 5, seed) * SEG)) / SEG), seed + 611)
    : 5 + 4 * ih(cx, cz, seed + 612));
  const cellGrated = (cx) => Math.abs((cx + 0.5) * BX - 1000) < LANE + BX * 0.5 - WALL;
  const shaftP = (reg) => LOOKS[reg.id].shaft ?? 0.3;
  let _walk = 0, _pit = 0, _shaft = 0;   // set by deckH: the surface things stand on, lattice cover (0..1), shaft (0..1)
  // v3.4: the corridor is not one kind of place. Each region has a landform, so the silhouette, the amount of open
  // fluid and the height of what stands beside the corridor change, not only the colours.
  //   deck    plated blocks and one canal (the original)
  //   canyon  the corridor runs between high continuous walls
  //   sea     open fluid with irregular platform islands
  //   atoll   open fluid with round reactor islands
  //   city    every block is a building: low roofs in the corridor, towers beside it ('flood' = streets under water)
  //   void    only gantry beams; everything else drops away to the cloud sea
  // ---- v3.5 stages ------------------------------------------------------------------------------
  // Owner feedback (Dec 11 2026): "looks too similar all the way through. needs different levels. like an entrance to
  // fly underground or up in the sky away from the ground ... or in to a cave or building". Every region now passes
  // through three stages, each a different kind of place:
  //   tunnel  a lined tube with a railway on its floor, light rings and overhead ribs
  //   cave    bare rock with pools of the region's fluid, glowing veins and rock arches
  //   hall    the inside of a building: galleries, piers, glazed bays, roof trusses
  //   sky     the ground falls 46 units away and the craft flies above the cloud tops
  // A stage is a span of the region measured from where the region began (SPAN, as fractions of its nominal length),
  // so the same ground is rebuilt identically when the scroll is held or reversed. Presentation only.
  const STAGE = {
    1: ['hall', 'tunnel', 'sky'], 2: ['cave', 'sky', 'tunnel'], 3: ['tunnel', 'hall', 'sky'],
    4: ['tunnel', 'cave', 'hall'], 5: ['hall', 'cave', 'sky'], 6: ['cave', 'sky', 'tunnel'],
    7: ['sky', 'hall', 'cave'], 8: ['cave', 'tunnel', 'sky'], 9: ['hall', 'tunnel', 'cave'],
    10: ['sky', 'tunnel', 'hall'], 11: ['cave', 'hall', 'sky'], 12: ['tunnel', 'sky', 'hall'],
    13: ['tunnel', 'cave', 'hall'], 14: ['cave', 'sky', 'hall'], 15: ['hall', 'tunnel', 'sky'],
  };
  const SPAN = [[0.07, 0.23], [0.31, 0.47], [0.60, 0.80]];
  const ZT = { tunnel: 1, cave: 2, hall: 3, sky: 4 }, ZNAME = [null, 'tunnel', 'cave', 'hall', 'sky'];
  const ZRAMP = [0, 3, 3, 3, 110];          // how long a stage takes to open: a wall face for the enclosed ones, a long climb for the sky
  const SKY_DROP = 46, WALL_TOP = 96;
  const regLen = {};
  for (const r of REGIONS) {
    const rows = RAMP.filter((x) => x.region === r.id);
    regLen[r.id] = PLAYFIELD.REGION_DURATION * (rows.length ? rows.reduce((a, x) => a + x.scrollSpeed, 0) / rows.length : 11);
  }
  const startOf = new Map();                // region ordinal -> world z where that region began
  let _zT = 0, _zK = 0, _zU = 0, _zLen = 0, _zO = 0;   // set by zoneAt: type, strength 0..1, distance in, length, ordinal
  function zoneAt(wz, a) {
    const o = Math.floor(a + 1e-5), s = a - o;
    _zT = 0; _zK = 0; _zU = 0; _zLen = 0; _zO = o;
    const st = startOf.get(o);
    if (st === undefined) return 0;
    const reg = regOfOrd(o), L = regLen[reg.id], f = (wz - st) / L, list = STAGE[reg.id];
    for (let i = 0; i < 3; i++) {
      const f0 = SPAN[i][0], f1 = SPAN[i][1];
      if (f < f0 - 0.03 || f > f1 + 0.03) continue;
      const t = ZT[list[i]], u = (f - f0) * L, len = (f1 - f0) * L, R = ZRAMP[t];
      _zT = t; _zU = u; _zLen = len;
      _zK = ss(0, R, u) * ss(0, R, len - u) * (1 - ss(0, 0.12, s));   // a stage closes before the next region blends in
      return _zK;
    }
    return 0;
  }
  // The height of the ground inside an enclosed stage. h is the open-air height it replaces.
  function stageH(reg, wx, wz, h, deck) {
    const ax = Math.abs(wx), seed = reg.seed, k = _zK;
    let y, walk;
    if (_zT === 1) {
      let f = deck + 0.12 - 0.5 * (1 - ss(0.7, 1.0, Math.abs(ax - 7.5)));                       // two cable trenches
      const rib = 1 - ss(0.8, 1.3, Math.abs(((wz % 24) + 24) % 24 - 12));                       // a buttress every 24 units
      const d = ax - (19.5 - rib * 0.9);
      if (d > 0) f += d < 4.5 ? 4.5 - Math.sqrt(20.25 - d * d) : 4.5 + (d - 4.5) * 70;          // the tube curves up into its wall
      y = walk = Math.min(f, deck + WALL_TOP);
    } else if (_zT === 2) {
      const n1 = valueNoise2D(wx * 0.06, wz * 0.06, seed + 31), n2 = valueNoise2D(wx * 0.022, wz * 0.022, seed + 37);
      const n3 = valueNoise2D(wx * 0.19, wz * 0.19, seed + 41);
      let f = deck - 0.2 + (n1 - 0.5) * 1.0 + (n3 - 0.5) * 0.3 - 2.3 * ss(0.63, 0.72, n2);       // rough floor with pools of the region's fluid
      const sd = wx < 0 ? 53 : 59;
      const edge = 19.4 + (valueNoise2D(wz * 0.031, 3.3, seed + sd) - 0.5) * 4.6 + (valueNoise2D(wz * 0.12, 7.1, seed + sd) - 0.5) * 1.5;
      const d = ax - edge;
      f += 1.3 * ss(-4, 0, d) * n1 * 2 + 2.4 * ss(0, 0.6, d) + 5.5 * ss(2.0 + n1, 2.8 + n1, d) + 90 * ss(4.2 + n3, 5.6 + n3, d);
      y = walk = Math.min(f, deck + WALL_TOP);
    } else {
      // hall: the floor (with its canal and its lower level) carries on, flattened; a gallery, piers and the back wall stand beside it
      const bay = ((wz % 16) + 16) % 16, pier = 1 - ss(1.1, 1.3, Math.abs(bay - 8));
      const up = 2.9 * ss(20.6, 20.9, ax) + (WALL_TOP - 3.6) * Math.max(ss(25.2, 25.5, ax), pier * ss(20.6, 20.9, ax) * (1 - ss(22.7, 23.0, ax)));
      const cut = ss(19.6, 20.6, ax);
      y = Math.min(h, deck + 0.7); walk = Math.min(_walk, deck + 0.7);
      if (FORM[reg.id] === 'void') { y = Math.max(y, deck + 0.2); walk = Math.max(walk, deck + 0.2); }   // a hall has a floor
      y += (deck + 0.7 - y) * cut + up; walk += (deck + 0.7 - walk) * cut + up;
      _walk += (walk - _walk) * k; _pit *= 1 - k * cut; _shaft *= 1 - k * cut;
      return h + (y - h) * k;
    }
    _walk += (walk - _walk) * k; _pit *= 1 - k; _shaft *= 1 - k;
    return h + (y - h) * k;
  }
  const FORM = { 2: 'canyon', 3: 'sea', 5: 'city', 6: 'sea', 7: 'atoll', 8: 'canyon', 9: 'flood', 12: 'void', 13: 'canyon', 14: 'sea', 15: 'city' };
  function deckH(reg, wx, wz) {
    const seed = reg.seed, wl = reg.waterLevel, deck = wl + 0.85;
    const form = FORM[reg.id] || 'deck', city = form === 'city' || form === 'flood';
    const meander = Math.sin(wz * 0.017 + seed * 0.13) * 7.5 + Math.cos(wz * 0.0073 + seed * 0.29) * 5.2;
    const dist = Math.abs(wx - meander), half = reg.riverWidth * 0.5 + 0.4;
    const gx = (wx + 1000) / BX, cx = Math.floor(gx);
    const gz = wz / BZ + ih(cx, 7, seed), cz = Math.floor(gz);
    const fx = gx - cx, fz = gz - cz;
    const P = shaftP(reg);
    const kind = cellKind(seed, cx, cz, P);
    let h = deck;
    if (!kind) {
      const r = ih(cx, cz, seed), r2 = ih(cx, cz, seed + 91);
      const flank = ss(16.5, 27, Math.abs(wx));
      const lvl = r < 0.42 ? 0 : r < 0.74 ? 1 : r < 0.93 ? 2 : 3;
      const bh = city ? 0.5 + r * 1.6 + flank * (1.6 + r2 * 4.6) : lvl * 0.5 * (0.6 + reg.relief * 0.18) + flank * (1.0 + r2 * 3.4);
      const edge = Math.min(Math.min(fx, 1 - fx) * BX, Math.min(fz, 1 - fz) * BZ);
      if (city) { const street = form === 'flood' ? wl - 0.9 : deck - 0.25; h = street + (deck + bh - street) * ss(0.55, 0.78, edge); }
      else h = deck + bh * ss(0.25, 0.85, edge);
      const qx = (wx + 1000) / PAD, qz = wz / PAD, px = Math.floor(qx), pz = Math.floor(qz);
      const pr = ih(px, pz, seed + 13);
      if (pr > 0.84 || pr < 0.06) {
        const e = Math.min(Math.min(qx - px, 1 - qx + px), Math.min(qz - pz, 1 - qz + pz));
        h += (pr > 0.84 ? 0.16 : -0.22) * ss(0.08, 0.22, e);
      }
    }
    if (form === 'sea' || form === 'atoll') {
      let m;
      if (form === 'sea') m = ss(0.47, 0.53, valueNoise2D(wx * 0.034, wz * 0.034, seed + 5));
      else {
        const ax = (wx + 1000) / 15, cxa = Math.floor(ax), az = wz / 15 + ih(cxa, 3, seed) * 0.9, cza = Math.floor(az);
        const rr = 0.27 + ih(cxa, cza, seed + 3) * 0.18;
        m = 1 - ss(rr - 0.035, rr, Math.hypot(ax - cxa - 0.5, az - cza - 0.5));
      }
      h = (wl - 1.7) + (h - (wl - 1.7)) * m;
    } else if (form === 'void') {
      const bx = Math.abs((wx + 1000) % 14 - 7), bz = Math.abs(((wz % 22) + 22) % 22 - 11);
      const m = Math.max(1 - ss(1.7, 2.0, bx), 1 - ss(1.4, 1.7, bz));
      h = (wl - 7) + (h - (wl - 7)) * m;
    } else if (form === 'canyon') {
      // two sheer steps up from a flat, sunken floor: a shelf, then the rim
      const ax = Math.abs(wx - meander * 0.25), n = valueNoise2D(wx * 0.05, wz * 0.03, seed + 9);
      const shelf = ss(10.6 + n * 1.6, 11.1 + n * 1.6, ax) * 1.9;
      const rim = ss(14.7, 15.3, Math.abs(wx) + n * 1.2) * (2.2 + valueNoise2D(wx * 0.09, wz * 0.06, seed + 19) * 1.8);
      h = Math.min(h, deck + 0.45) + shelf + rim;
    }
    if (dist < half + 2.0 && form !== 'void') {
      const floor = wl - 1.1, bank = Math.max(Math.min(h, deck + 0.9), deck + 0.28);
      if (dist < half + 0.55) h = floor + (bank - floor) * ss(half, half + 0.55, dist);
      else h = bank + (h - bank) * ss(half + 1.2, half + 2.0, dist);
    }
    h = cap(h);
    _walk = h; _pit = 0; _shaft = 0;
    if (kind) {
      let e = Math.min(fx, 1 - fx) * BX - WALL;
      if (kind === 2 || cellKind(seed, cx, cz - 1, P) !== 1) e = Math.min(e, fz * BZ - WALL);
      if (kind === 2 || cellKind(seed, cx, cz + 1, P) !== 1) e = Math.min(e, (1 - fz) * BZ - WALL);
      const k = ss(0, 0.5, e) * ss(half + 2.6, half + 4.0, dist);
      if (k > 0) {
        h -= cellDepth(seed, cx, cz, kind) * k; _shaft = k;
        if (cellGrated(cx)) _pit = k; else _walk = h;
      }
    }
    if (_zK > 0) {
      if (_zT === 4) { h -= SKY_DROP * _zK; _walk -= SKY_DROP * _zK; }
      else h = stageH(reg, wx, wz, h, deck);
    }
    return h;
  }

  // h is the surface things stand on (the lattice where a shaft is decked over); floor is the real bottom
  // In a sky stage the ground is far below but w stays where it was: it is the level that ground machines, the
  // prowler and the bomb sight hover at. zt / zk say which stage the point is in (0 = open ground) and how far.
  const _s = { h: 0, w: 0, a: 0, floor: 0, zt: 0, zk: 0 };
  function sampleWorld(wx, wz, out = _s) {
    const a = aAt(wz);
    const o = Math.floor(a + 1e-5), s = a - o;
    const rA = regOfOrd(o);
    zoneAt(wz, a);
    const hA = deckH(rA, wx, wz), wA = _walk;
    if (s < 0.002) { out.h = wA; out.floor = hA; out.w = rA.waterLevel; }
    else {
      const rB = regOfOrd(o + 1);
      const hB = deckH(rB, wx, wz), wB = _walk;
      out.h = wA + (wB - wA) * s; out.floor = hA + (hB - hA) * s; out.w = rA.waterLevel + (rB.waterLevel - rA.waterLevel) * s;
    }
    out.a = a; out.zt = _zT; out.zk = _zK;
    return out;
  }

  // ---- chunk pool -----------------------------------------------------------------------------
  const cols = NX + 1, rowsN = NZ + 1;
  const vCount = cols * rowsN;
  const index = [];
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1;
    index.push(a, b, c, b, d, c);
  }
  const indexAttr = new THREE.BufferAttribute(vCount > 65535 ? new Uint32Array(index) : new Uint16Array(index), 1);
  const wCols = NX / 2 + 1, wRows = NZ / 2 + 1;
  const wIndex = [];
  for (let j = 0; j < NZ / 2; j++) for (let i = 0; i < NX / 2; i++) {
    const a = j * wCols + i, b = a + 1, c = a + wCols, d = c + 1;
    wIndex.push(a, b, c, b, d, c);
  }
  const wIndexAttr = new THREE.BufferAttribute(new Uint16Array(wIndex), 1);

  const GW = NX + 3, GH = NZ + 3;
  const hg = new Float32Array(GW * GH), wl = new Float32Array(GH), ar = new Float32Array(GH);
  const wk = new Float32Array(GW * GH), pg = new Float32Array(GW * GH), sg = new Float32Array(GW * GH);   // standing surface, lattice cover, shaft
  const zTr = new Float32Array(GH), zKr = new Float32Array(GH);                                           // stage type and strength of each row

  const chunks = new Map();
  const pool = [];
  function makeChunk() {
    const group = new THREE.Group();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(vCount * 3), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(vCount * 3), 3));
    geo.setAttribute('aD', new THREE.BufferAttribute(new Float32Array(vCount * 4), 4));
    geo.setAttribute('aZ', new THREE.BufferAttribute(new Float32Array(vCount * 2), 2));
    geo.setIndex(indexAttr);
    const terr = new THREE.Mesh(geo, terrainMat);
    terr.frustumCulled = false; terr.receiveShadow = true; terr.castShadow = HI;
    group.add(terr);
    const wgeo = new THREE.BufferGeometry();
    wgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(wCols * wRows * 3), 3));
    wgeo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(wCols * wRows * 3).fill(0).map((v, i) => (i % 3 === 1 ? 1 : 0)), 3));
    wgeo.setAttribute('aW', new THREE.BufferAttribute(new Float32Array(wCols * wRows * 2), 2));
    wgeo.setIndex(wIndexAttr);
    const water = new THREE.Mesh(wgeo, waterMat);
    water.frustumCulled = false; water.receiveShadow = true; water.renderOrder = 1;
    group.add(water);
    const ggeo = new THREE.BufferGeometry();
    ggeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(wCols * wRows * 3), 3));
    ggeo.setAttribute('normal', wgeo.attributes.normal);
    ggeo.setAttribute('aG', new THREE.BufferAttribute(new Float32Array(wCols * wRows * 2), 2));
    ggeo.setIndex(wIndexAttr);
    const grate = new THREE.Mesh(ggeo, grateMat);
    grate.frustumCulled = false; grate.receiveShadow = true; grate.visible = false;
    group.add(grate);
    scene.add(group);
    return { k: 0, group, terr, water, grate, propMeshes: new Map() };
  }

  function buildChunk(k) {
    const ch = pool.pop() || makeChunk();
    ch.k = k; ch.group.visible = true;
    const wz0 = k * D;
    for (let j = -1; j <= NZ + 1; j++) {
      const wz = wz0 + j * STEP;
      const a = aAt(wz), o = Math.floor(a + 1e-5), s = a - o;
      const rA = regOfOrd(o), rB = regOfOrd(o + 1);
      const row = (j + 1) * GW;
      ar[j + 1] = a;
      zoneAt(wz, a); zTr[j + 1] = _zT; zKr[j + 1] = _zK;
      wl[j + 1] = (s < 0.002 ? rA.waterLevel : rA.waterLevel + (rB.waterLevel - rA.waterLevel) * s) - (_zT === 4 ? SKY_DROP * _zK : 0);
      for (let i = -1; i <= NX + 1; i++) {
        const x = -XH + i * STEP;
        let h = deckH(rA, x, wz), w = _walk, p = _pit, sh = _shaft;
        if (s >= 0.002) { h += (deckH(rB, x, wz) - h) * s; w += (_walk - w) * s; p += (_pit - p) * s; sh = Math.max(sh, _shaft); }
        hg[row + i + 1] = h; wk[row + i + 1] = w; pg[row + i + 1] = p; sg[row + i + 1] = sh;
      }
    }
    const pos = ch.terr.geometry.attributes.position.array;
    const nor = ch.terr.geometry.attributes.normal.array;
    const ad = ch.terr.geometry.attributes.aD.array;
    const az = ch.terr.geometry.attributes.aZ.array;
    const inv = 1 / (2 * STEP);
    for (let j = 0; j <= NZ; j++) {
      for (let i = 0; i <= NX; i++) {
        const gi = (j + 1) * GW + i + 1, vi = j * cols + i;
        const h = hg[gi], hL = hg[gi - 1], hR = hg[gi + 1], hU = hg[gi + GW], hDn = hg[gi - GW];
        pos[vi * 3] = -XH + i * STEP; pos[vi * 3 + 1] = h; pos[vi * 3 + 2] = -j * STEP;
        let nx = (hL - hR) * inv, nz = (hU - hDn) * inv;
        const l = 1 / Math.sqrt(nx * nx + 1 + nz * nz);
        nor[vi * 3] = nx * l; nor[vi * 3 + 1] = l; nor[vi * 3 + 2] = nz * l;
        const lap = (hL + hR + hU + hDn) * 0.25 - h;
        ad[vi * 4] = ar[j + 1]; ad[vi * 4 + 1] = clamp(1 - lap * 1.5, 0.4, 1.08);
        ad[vi * 4 + 2] = h - wl[j + 1]; ad[vi * 4 + 3] = lap;
        az[vi * 2] = zTr[j + 1]; az[vi * 2 + 1] = zKr[j + 1];
      }
    }
    ch.terr.geometry.attributes.position.needsUpdate = true;
    ch.terr.geometry.attributes.normal.needsUpdate = true;
    ch.terr.geometry.attributes.aD.needsUpdate = true;
    ch.terr.geometry.attributes.aZ.needsUpdate = true;

    const wp = ch.water.geometry.attributes.position.array;
    const wa = ch.water.geometry.attributes.aW.array;
    let wet = false;
    for (let j = 0; j < wRows; j++) for (let i = 0; i < wCols; i++) {
      const gi = (j * 2 + 1) * GW + i * 2 + 1, vi = j * wCols + i;
      // a shaft is dry: the canal fluid must not fill it (anything the standing surface is well above is a shaft)
      const depth = sg[gi] > 0.01 ? -1 : wl[j * 2 + 1] - hg[gi];
      wp[vi * 3] = -XH + i * 2 * STEP; wp[vi * 3 + 1] = wl[j * 2 + 1]; wp[vi * 3 + 2] = -j * 2 * STEP;
      wa[vi * 2] = ar[j * 2 + 1]; wa[vi * 2 + 1] = depth;
      if (depth > -0.06) wet = true;
    }
    ch.water.visible = wet;
    ch.water.geometry.attributes.position.needsUpdate = true;
    ch.water.geometry.attributes.aW.needsUpdate = true;

    const gp = ch.grate.geometry.attributes.position.array;
    const ga = ch.grate.geometry.attributes.aG.array;
    let decked = false;
    for (let j = 0; j < wRows; j++) for (let i = 0; i < wCols; i++) {
      const gi = (j * 2 + 1) * GW + i * 2 + 1, vi = j * wCols + i;
      gp[vi * 3] = -XH + i * 2 * STEP; gp[vi * 3 + 1] = wk[gi] - 0.05; gp[vi * 3 + 2] = -j * 2 * STEP;
      ga[vi * 2] = ar[j * 2 + 1]; ga[vi * 2 + 1] = pg[gi];
      if (pg[gi] > 0.1) decked = true;
    }
    ch.grate.visible = decked;
    if (decked) { ch.grate.geometry.attributes.position.needsUpdate = true; ch.grate.geometry.attributes.aG.needsUpdate = true; }

    scatterChunk(ch, wz0);
    chunks.set(k, ch);
  }

  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _sc = new THREE.Vector3(), _e = new THREE.Euler();
  const _c1 = new THREE.Color(), _c2 = new THREE.Color();
  function scatterChunk(ch, wz0) {
    for (const im of ch.propMeshes.values()) { im.count = 0; im.visible = false; }
    const aMid = ar[(NZ >> 1) + 1];
    const look = LOOKS[regOfOrd(Math.round(aMid)).id];
    const rand = rng((ch.k * 7919) ^ 0x51f3a);
    const area = (2 * XH * D) / 100;
    const zMid = zKr[(NZ >> 1) + 1] > 0.5 ? zTr[(NZ >> 1) + 1] : 0;
    const list = zMid >= 1 && zMid <= 3 ? stageProps(zMid, look) : look.props;
    for (const spec of list) {
      const def = props.types[spec.type];
      if (!def) continue;
      let im = ch.propMeshes.get(spec.type);
      if (!im) {
        im = props.makeMesh(spec.type, PROP_CAP);
        im.castShadow = HI; im.receiveShadow = false; im.frustumCulled = false;
        ch.group.add(im); ch.propMeshes.set(spec.type, im);
      }
      const want = Math.min(PROP_CAP, Math.round(spec.density * area * PROP_MULT * def.densityK));
      const c1 = im.geometry.attributes.iC1.array, c2 = im.geometry.attributes.iC2.array;
      let n = 0;
      for (let t = 0; t < want * 3 && n < want; t++) {
        const fi = rand() * NX, fj = rand() * NZ;
        const i = Math.min(NX - 1, Math.floor(fi)), j = Math.min(NZ - 1, Math.floor(fj));
        const gi = (j + 1) * GW + i + 1;
        const h = hg[gi], rel = h - wl[j + 1];
        if (rel < spec.rel[0] || rel > spec.rel[1]) continue;
        if (zKr[j + 1] > 0.02 && zTr[j + 1] < 4 && (Math.abs(-XH + fi * STEP) > 18.6) !== !!spec.wall) continue;   // indoors: floor things on the floor, gallery things on the gallery
        const sl = Math.max(Math.abs(hg[gi + 1] - hg[gi - 1]), Math.abs(hg[gi + GW] - hg[gi - GW])) / (2 * STEP);
        if (sl > spec.slope) continue;
        const x = -XH + fi * STEP, wz = wz0 + fj * STEP;
        if (def.cluster > 0 && valueNoise2D(x * 0.06, wz * 0.06, 77 + def.seed) < def.cluster) continue;
        // nothing on the ground may reach flying height
        const sc = Math.min(spec.scale[0] + rand() * (spec.scale[1] - spec.scale[0]), 5.2 / def.h);
        _e.set(def.tilt * (rand() - 0.5), def.tilt === 0 ? Math.floor(rand() * 4) * Math.PI / 2 : rand() * Math.PI * 2, def.tilt * (rand() - 0.5));
        _q.setFromEuler(_e);
        _p.set(x, h - def.sink * sc, -fj * STEP);
        _sc.set(sc, sc * (0.85 + rand() * 0.3), sc);
        _m.compose(_p, _q, _sc);
        im.setMatrixAt(n, _m);
        const v = rand();
        _c1.set(spec.color).multiplyScalar(0.8 + v * 0.4);
        _c2.set(spec.color2).multiplyScalar(0.85 + rand() * 0.3);
        c1[n * 3] = _c1.r; c1[n * 3 + 1] = _c1.g; c1[n * 3 + 2] = _c1.b;
        c2[n * 3] = _c2.r; c2[n * 3 + 1] = _c2.g; c2[n * 3 + 2] = _c2.b;
        n++;
      }
      im.count = n; im.visible = n > 0;
      im.instanceMatrix.needsUpdate = true;
      im.geometry.attributes.iC1.needsUpdate = true; im.geometry.attributes.iC2.needsUpdate = true;
    }
    placeMachines(ch, wz0, regOfOrd(Math.round(aMid)), look);
    placeStageParts(ch, wz0);
  }

  // What stands on the floor of each enclosed stage, in the region's own colours.
  const SP = (type, density, color, color2, o = {}) => ({ type, density, color, color2, scale: o.scale || [0.8, 1.3], rel: o.rel || [0.4, 9], slope: o.slope ?? 0.3, wall: o.wall });
  const stageCache = new Map();
  function stageProps(t, look) {
    const key = t + look.mid + look.crackColor;
    let l = stageCache.get(key);
    if (l) return l;
    const g = look.crackColor;
    if (t === 1) l = [SP('pipes', 0.55, look.mid, look.cliff), SP('crates', 0.4, look.high, look.low), SP('beacon', 0.9, look.cliff, g), SP('radiator', 0.3, look.mid, g), SP('floodlight', 0.25, look.cliff, '#fff0c8')];
    else if (t === 2) l = [SP('spire', 0.55, look.cliff, look.low, { scale: [0.7, 1.5], slope: 0.9, rel: [0.2, 12] }), SP('crystal', 0.5, look.shore, g, { scale: [0.7, 1.6], slope: 0.9, rel: [0.2, 12] }), SP('rock', 1.2, look.cliff, look.low, { slope: 0.9, rel: [0.1, 12] }),
      ...(look.snow > 0.3 ? [SP('iceshard', 1.0, '#bfe8f6', g, { scale: [0.7, 1.5], slope: 0.9 })] : []), ...(look.moss > 0.4 ? [SP('fern', 1.6, '#3f7a3a', '#5fb04a', { slope: 0.9 })] : [])];
    else l = [SP('crates', 1.0, look.high, look.mid), SP('tank', 0.45, look.high, look.cliff), SP('reactor', 0.3, look.mid, g), SP('radiator', 0.5, look.mid, g), SP('gantry', 0.3, look.high, look.cliff, { scale: [0.9, 1.2] }), SP('beacon', 0.8, look.cliff, g),
      SP('block', 1.4, look.mid, g, { wall: true, rel: [3, 6], scale: [0.8, 1.1] }), SP('tank', 0.9, look.high, look.cliff, { wall: true, rel: [3, 6] }), SP('antenna', 0.5, look.mid, g, { wall: true, rel: [3, 6], scale: [0.6, 0.9] })];
    stageCache.set(key, l);
    return l;
  }

  // The overhead parts of an enclosed stage: ribs in a tunnel, roof trusses in a hall, rock arches in a cave, and a
  // heavy portal frame where the stage opens and closes. They cross above flying height, so they pass between the
  // camera and the craft; each is thin, or rare, so nothing is hidden for more than a moment.
  const SPART = ['rib', 'truss', 'rockarch', 'portal'], SPART_CAP = 4;
  function placeStageParts(ch, wz0) {
    const cnt = { rib: 0, truss: 0, rockarch: 0, portal: 0 }, mesh = {};
    const any = zTr.some((t, i) => t >= 1 && t <= 3 && zKr[i] > 0) || [...ch.propMeshes.keys()].some((t) => SPART.includes(t));
    if (!any) return;
    for (const t of SPART) {
      let im = ch.propMeshes.get(t);
      if (!im) {
        im = props.makeMesh(t, SPART_CAP);
        im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false;
        ch.group.add(im); ch.propMeshes.set(t, im);
      }
      mesh[t] = im;
    }
    const put = (t, y, wz, colA, colB, yaw = 0) => {
      const n = cnt[t]; if (n >= SPART_CAP) return;
      const im = mesh[t];
      _e.set(0, yaw, 0); _q.setFromEuler(_e); _p.set(0, y, -(wz - wz0)); _sc.set(1, 1, 1);
      _m.compose(_p, _q, _sc); im.setMatrixAt(n, _m);
      const c1 = im.geometry.attributes.iC1.array, c2 = im.geometry.attributes.iC2.array;
      _c1.set(colA); _c2.set(colB);
      c1[n * 3] = _c1.r; c1[n * 3 + 1] = _c1.g; c1[n * 3 + 2] = _c1.b;
      c2[n * 3] = _c2.r; c2[n * 3 + 1] = _c2.g; c2[n * 3 + 2] = _c2.b;
      cnt[t] = n + 1;
    };
    const at = (wz) => { zoneAt(wz, aAt(wz)); return _zK > 0.999 ? _zT : 0; };
    const lookAt = () => LOOKS[regOfOrd(_zO).id], deckAt = () => regOfOrd(_zO).waterLevel + 0.85;
    const each = (pitch, off, fn) => { for (let n = Math.ceil((wz0 - off) / pitch); n * pitch + off < wz0 + D; n++) fn(n * pitch + off, n); };
    each(24, 12, (wz) => { if (at(wz) === 1) { const L = lookAt(); put('rib', deckAt() + 12, wz, L.cliff, L.crackColor); } });          // on the buttresses
    each(16, 8, (wz) => { if (at(wz) === 3) { const L = lookAt(); put('truss', deckAt() + 14, wz, L.high, L.crackColor); } });         // on the piers
    each(8, 0, (wz, n) => { if (ih(n, 3, 911) < 0.1 && at(wz) === 2) { const L = lookAt(); put('rockarch', deckAt() + 9, wz, L.cliff, L.low, ih(n, 5, 911) < 0.5 ? 0 : Math.PI); } });
    // the portal frame at each end of an enclosed stage in this chunk
    const seen = new Set();
    for (const wz of [wz0, wz0 + D]) {
      const a = aAt(wz), o = Math.floor(a + 1e-5), st = startOf.get(o);
      if (st === undefined || seen.has(o)) continue;
      seen.add(o);
      const reg = regOfOrd(o), L = regLen[reg.id], look = LOOKS[reg.id];
      STAGE[reg.id].forEach((name, i) => {
        if (name === 'sky') return;
        for (const z of [st + SPAN[i][0] * L + 1.6, st + SPAN[i][1] * L - 1.6]) {
          if (z >= wz0 && z < wz0 + D && at(z + (z < st + (SPAN[i][0] + SPAN[i][1]) * 0.5 * L ? 2 : -2)) === ZT[name]) put('portal', reg.waterLevel + 0.85 + (name === 'cave' ? 12 : 14), z, look.low, look.crackColor);
        }
      });
    }
    for (const t of SPART) {
      const im = mesh[t];
      im.count = cnt[t]; im.visible = cnt[t] > 0;
      if (cnt[t]) { im.instanceMatrix.needsUpdate = true; im.geometry.attributes.iC1.needsUpdate = true; im.geometry.attributes.iC2.needsUpdate = true; }
    }
  }

  // Working machinery belongs to particular shafts, so it is placed cell by cell instead of scattered:
  // extractor fans on shaft floors, pipe spans crossing part-way down, slewing cranes on the rims.
  const MACH = ['fan', 'span', 'crane'], MACH_CAP = 28;
  const _mo = { h: 0, w: 0, a: 0, floor: 0 };
  function placeMachines(ch, wz0, reg, look) {
    const cnt = { fan: 0, span: 0, crane: 0 };
    const mesh = {};
    for (const t of MACH) {
      let im = ch.propMeshes.get(t);
      if (!im) {
        im = props.makeMesh(t, MACH_CAP);
        im.castShadow = false; im.receiveShadow = false; im.frustumCulled = false;
        ch.group.add(im); ch.propMeshes.set(t, im);
      }
      mesh[t] = im;
    }
    const put = (t, x, y, wz, yaw, sc, colA, colB) => {
      const n = cnt[t]; if (n >= MACH_CAP) return;
      const im = mesh[t];
      _e.set(0, yaw, 0); _q.setFromEuler(_e); _p.set(x, y, -(wz - wz0)); _sc.set(sc, sc, sc);
      _m.compose(_p, _q, _sc); im.setMatrixAt(n, _m);
      const c1 = im.geometry.attributes.iC1.array, c2 = im.geometry.attributes.iC2.array;
      _c1.set(colA); _c2.set(colB);
      c1[n * 3] = _c1.r; c1[n * 3 + 1] = _c1.g; c1[n * 3 + 2] = _c1.b;
      c2[n * 3] = _c2.r; c2[n * 3 + 1] = _c2.g; c2[n * 3 + 2] = _c2.b;
      cnt[t] = n + 1;
    };
    const seed = reg.seed, P = shaftP(reg);
    const glow = look.crackColor, metal = look.mid, dark = look.cliff;
    const cx0 = Math.floor((-XH + 1000) / BX), cx1 = Math.floor((XH + 1000) / BX);
    for (let cx = cx0; cx <= cx1; cx++) {
      const off = ih(cx, 7, seed);
      const czA = Math.floor(wz0 / BZ + off), czB = Math.floor((wz0 + D) / BZ + off);
      for (let cz = czA; cz <= czB; cz++) {
        const kind = cellKind(seed, cx, cz, P);
        if (!kind) continue;
        const x = (cx + 0.5) * BX - 1000, zc = (cz + 0.5 - off) * BZ;
        const r = ih(cx, cz, seed + 941), r2 = ih(cx, cz, seed + 942);
        const inChunk = (wz) => wz >= wz0 && wz < wz0 + D;
        // fan on the floor
        if (inChunk(zc) && r < 0.62) {
          sampleWorld(x, zc, _mo);
          if (_mo.h - _mo.floor > 4 || (_mo.h === _mo.floor && _mo.floor < _mo.w - 3)) put('fan', x, _mo.floor, zc, 0, 1.05 + r2 * 0.2, dark, glow);
        }
        // one or two spans across the shaft, at different depths
        for (let i = 0; i < 2; i++) {
          const zs = (cz + 0.2 + 0.6 * ih(cx, cz, seed + 950 + i) - off) * BZ;
          if (!inChunk(zs) || ih(cx, cz, seed + 960 + i) > 0.6) continue;
          sampleWorld(x, zs, _mo);
          const top = _mo.h === _mo.floor ? _mo.w + 0.85 : _mo.h;
          if (top - _mo.floor < 4.5) continue;
          put('span', x, top - 1.9 - 2.6 * ih(cx, cz, seed + 970 + i), zs, 0, 1, metal, glow);
        }
        // crane on the rim, jib swinging out over the shaft
        if (r2 > 0.55) {
          const zr = (cz + 0.25 + 0.5 * r - off) * BZ;
          if (inChunk(zr)) {
            const side = r > 0.5 ? 1 : -1, xr = x + side * (BX * 0.5 - WALL * 0.5);
            sampleWorld(xr, zr, _mo);
            if (_mo.h > _mo.w + 0.5 && _mo.h < _mo.w + 2.2 && _mo.h - _mo.floor < 0.5) put('crane', xr, _mo.h, zr, 0, 0.85, metal, glow);
          }
        }
      }
    }
    for (const t of MACH) {
      const im = mesh[t];
      im.count = cnt[t]; im.visible = cnt[t] > 0;
      if (cnt[t]) { im.instanceMatrix.needsUpdate = true; im.geometry.attributes.iC1.needsUpdate = true; im.geometry.attributes.iC2.needsUpdate = true; }
    }
  }

  function freeChunk(k) {
    const ch = chunks.get(k);
    if (!ch) return;
    ch.group.visible = false;
    chunks.delete(k); pool.push(ch);
  }

  function setLooks(b) {
    base = b; U.uBase.value = b;
    for (let side = 0; side < 2; side++) {
      const reg = regOfOrd(b + side), L = LOOKS[reg.id];
      const co = side * 15, po = side * 12, wo = side * 9, wq = side * 12;
      hexLin(L.shore, U.uCol.value, co); hexLin(L.low, U.uCol.value, co + 3); hexLin(L.mid, U.uCol.value, co + 6);
      hexLin(L.high, U.uCol.value, co + 9); hexLin(L.cliff, U.uCol.value, co + 12);
      U.uPat.value.set([L.strata, L.fields, L.hex, L.cracks, L.snow, L.urban, L.wet, L.sparkle, reg.relief, L.snowLine, L.moss, L.rough], po);
      hexLin(L.crackColor, U.uCrk.value, side * 3);
      hexLin(L.wShallow, U.uWCol.value, wo); hexLin(L.wDeep, U.uWCol.value, wo + 3); hexLin(L.wFoam, U.uWCol.value, wo + 6);
      U.uWPar.value.set([L.foam, L.lava, L.floes, L.cloudsea, L.wRough, L.wOpacity, L.wScale, L.wFlow, L.glint, L.wGlow, 0, 0], wq);
      U.uTech.value.set([L.tech, L.panel, L.circuit, L.metal], side * 4);
    }
  }

  function reset(state) {
    for (const k of [...chunks.keys()]) freeChunk(k);
    ord = state.region;
    startOf.clear();
    startOf.set(ord, state.regionStartZ || 0);
    const a = ord + smooth(clamp(state.transitionBlend || 0, 0, 1));
    bps = [{ wz: state.worldZ - 400, a }, { wz: state.worldZ + FAR + D + 4, a }];
    lastWZ = state.worldZ;
    base = -999;
  }

  let started = false;
  function update(state, time) {
    const wz = state.worldZ;
    if (!started) { started = true; reset(state); }
    const dz = wz - lastWZ;
    if (state.region !== regOfOrd(ord).id) {
      // a real hand-over only ever follows a finished blend; anything else is a jump
      if (state.region === regOfOrd(ord + 1).id && Math.abs(dz) < 40 && lastBlend > 0.85) { ord++; startOf.set(ord, state.regionStartZ || wz); startOf.delete(ord - 2); }
      else reset(state);
    } else if (Math.abs(dz) > 40 || dz < -1.5) reset(state);
    lastWZ = wz; lastBlend = state.transitionBlend || 0;

    const aNow = ord + smooth(clamp(state.transitionBlend || 0, 0, 1));
    const want = wz + FAR + D + 4;
    const last = bps[bps.length - 1];
    if (want - last.wz >= 2) bps.push({ wz: want, a: Math.max(aNow, last.a) });
    while (bps.length > 3 && bps[1].wz < wz - NEAR - 2 * D) bps.shift();

    const kMin = Math.floor((wz - NEAR) / D), kMax = Math.floor((wz + FAR) / D);
    for (const k of [...chunks.keys()]) if (k < kMin || k > kMax) freeChunk(k);
    let built = 0;
    const budget = chunks.size === 0 ? 99 : 1;
    for (let k = kMin; k <= kMax && built < budget; k++) {
      if (!chunks.has(k)) { buildChunk(k); built++; }
    }
    for (const ch of chunks.values()) ch.group.position.z = wz - ch.k * D;

    const b = Math.floor(aAt(kMin * D) + 1e-4);
    if (b !== base) setLooks(b);
    U.uTime.value = time; U.uWorldZ.value = wz;
  }

  // visual ground height under a point given in screen coordinates
  const _o = { h: 0, w: 0, a: 0, floor: 0 };
  function groundAt(x, sz) {
    sampleWorld(x, lastWZ - sz, _o);
    return _o;
  }
  // the region mix at the middle of the screen: { a: look of regA, b: look of regB, t }
  function centreMix() {
    const a = aAt(lastWZ), o = Math.floor(a + 1e-5);
    return { regA: regOfOrd(o), regB: regOfOrd(o + 1), t: a - o };
  }

  // Which stage the screen is in. `at` is the stage at the craft's own row; the weights are averaged over the rows on
  // screen, so the light changes as an entrance slides down the screen instead of snapping.
  const _st = { type: null, k: 0, tunnel: 0, cave: 0, hall: 0, sky: 0, enc: 0, u: 0, len: 0 };
  const ST_ROWS = [-24, -15, -6, 3, 12, 20];
  function stageMix() {
    _st.tunnel = _st.cave = _st.hall = _st.sky = 0;
    for (const sz of ST_ROWS) {
      const wz = lastWZ - sz;
      if (zoneAt(wz, aAt(wz)) > 0) _st[ZNAME[_zT]] += _zK / ST_ROWS.length;
    }
    _st.enc = _st.tunnel + _st.cave + _st.hall;
    const wz = lastWZ - 8;
    zoneAt(wz, aAt(wz));
    _st.type = _zK > 0.5 ? ZNAME[_zT] : null; _st.k = _zK; _st.u = _zU; _st.len = _zLen;
    return _st;
  }

  return { formOf: (id) => FORM[id] || 'deck', U, update, reset, groundAt, centreMix, stageMix, stagesOf: (id) => STAGE[id], stageSpan: (id, i) => [SPAN[i][0] * regLen[id], SPAN[i][1] * regLen[id]], props, XH, D };
}

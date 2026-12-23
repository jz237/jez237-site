// Everything the graphics card runs. World space is metres, Z up; light is in the film's own units (radiance of a white card).
export const FRAME = /* glsl */`
layout(std140) uniform Frame { mat4 cVP, pVP, L0, L1, L2; vec4 cam, sunD, sunC, tm, res, bee, pbee, s0, s1, s2, gLo, gSt, eye, misc, wake, pwake; };
#define PI 3.14159265
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p + 5.588238 * mod(tm.z, 64.), vec2(.06711056, .00583715)))); }
float sat(float x) { return clamp(x, 0., 1.); }
float lum(vec3 c) { return dot(c, vec3(.2126, .7152, .0722)); }
`;
// ---- where things are ------------------------------------------------------------------------------------
export const VS = FRAME + /* glsl */`
uniform mat4 uVP;
layout(location=0) in vec3 aP; layout(location=1) in vec4 aN; layout(location=2) in vec2 aUV; layout(location=3) in vec4 aC; layout(location=4) in uint aI;
out vec3 vP, vN, vO; out vec2 vUV; out vec4 vC, vCur, vPrev; flat out float vR; invariant gl_Position;
uniform sampler2D tInst, tBloom, tBone, tHair, tHairA, tLean; uniform sampler3D tNoise; uniform vec4 uHair, uFl, uMo, uHd, uLg[6]; uniform mat4 uX0, uX1;
float breeze(vec2 a, float t) { float y = a.y * .55 - t * .34, x = a.x * .5 + t * .07; return .5 + .5 * sin(y * 2.1 + 1.3 * sin(x * 1.7 + y * .6)) * (.6 + .4 * sin(y * .83 + x + t * .11)); }      // gusts that travel down the house, with lulls between
mat3x4 row3(sampler2D s, int k, int n) { ivec2 q = ivec2((k % 256) * n, k / 256); return mat3x4(texelFetch(s, q, 0), texelFetch(s, q + ivec2(1, 0), 0), texelFetch(s, q + ivec2(2, 0), 0)); }
vec3 at(mat3x4 m, vec3 p) { return vec4(p, 1.) * m; }
vec3 turn(mat3x4 m, vec3 n) { vec3 v = vec4(n, 0.) * m; return v / max(length(v), 1e-6); }
vec3 lean(vec3 w, vec3 o, float h, float r, float ph, float t, vec4 b, vec4 wk, vec2 T, float top) {      // h: metres up the stem, r: out from it, T: how far its top is pushed over
  float g = breeze(o.xy, t), g2 = breeze(o.xy + 3.1, t * 1.13), f = 4.6 / sqrt(max(top, .12)) * (.85 + .3 * ph), a = ph * 6.283, u = h / max(top, .05); vec2 dr = normalize(vec2(.35, 1.) + .5 * vec2(sin(a), cos(a)));
  vec2 s = (dr * (g * .75 + .30 * g * sin(t * f * .62 + a)) + vec2(-dr.y, dr.x) * .28 * g2 * sin(t * f * .5 + a * 2.)) * .034 * min(top, 1.1) * misc.x * u * u; s += T * u * u;
  vec3 q = w; w.xy += s; w.z -= dot(s, s) / max(2. * h, .06);        // (bending, not stretching)
  float br = r * misc.x * (.25 + g * g); vec3 c = q * 7. + ph * 17.; w += vec3(sin(t * 2.3 + c.y + c.z), cos(t * 2.0 + c.x + c.z * 1.3), .8 * sin(t * 2.7 + c.x - c.y)) * .0042 * br;       // twigs
  c = q * 43. + ph * 61.; w += vec3(sin(t * 7.1 + c.z), cos(t * 6.3 + c.x), 1.3 * sin(t * 8.3 + c.y)) * .0013 * br * (.3 + g);       // each leaf on its own stalk
  float m = sat(h * 6.); vec3 d = w - b.xyz; float l = max(length(d), .002); w += d / l * .017 * smoothstep(.050, .008, l) * m;        // leaves part round the bee
  float dn = b.w * smoothstep(.20, .02, length(d.xy)) * smoothstep(.03, -.02, d.z) * smoothstep(-.42, -.03, d.z) * m; w += vec3(d.xy / l * .008, -.010) * dn + vec3(sin(t * 47. + q.x * 90.), cos(t * 53. + q.y * 90.), sin(t * 41. + q.z * 80.)) * .0013 * dn;      // and shiver under its wings
  d = w - wk.xyz; l = max(length(d), .01); float j = wk.w * smoothstep(.22, .03, l) * m; return w + (d / l * sin(t * 17. + a) * .009 + vec3(0, 0, .006) * cos(t * 21. + a * 3.)) * j; }
void main() {
  vec3 p = aP, q = aP, n = aN.xyz; vUV = aUV; vC = vec4(1); vR = 0.; vO = aP;
#if defined(V_INST)
  int k = int(aI); ivec2 c = ivec2((k % 256) * 4, k / 256); mat3x4 m = row3(tInst, k, 4); vec4 e = texelFetch(tInst, c + ivec2(3, 0), 0); vec3 o = vec3(m[0].w, m[1].w, m[2].w), w = at(m, aP); n = turn(m, n); vC = aC; vR = e.x;
#ifdef M_SKIN
  vec2 hr = vec2(aUV.y, aUV.y * .5);
#else
  vec2 hr = aC.yz;
#endif
  float hh = max(0., hr.x - e.z) / (1. - e.z) * e.y; vec4 ln = texelFetch(tLean, ivec2(k % 256, k / 256), 0); p = lean(w, o, hh, hr.y, e.x, tm.x, bee, wake, ln.xy, e.y); q = lean(w, o, hh, hr.y, e.x, tm.y, pbee, pwake, ln.zw, e.y);
#elif defined(V_BLOOM)
  int k = int(aI); mat3x4 m = row3(tBloom, k, 8); p = at(m, aP); ivec2 c = ivec2((k % 256) * 8 + 4, k / 256); mat3x4 pm = mat3x4(texelFetch(tBloom, c, 0), texelFetch(tBloom, c + ivec2(1, 0), 0), texelFetch(tBloom, c + ivec2(2, 0), 0)); q = at(pm, aP); n = turn(m, n); vC = aC; vR = texelFetch(tBloom, ivec2((k % 256) * 8 + 3, k / 256), 0).w;
#elif defined(V_DOT)
  int k = int(aI) & 65535, j = int(aI) >> 16; mat3x4 m = row3(tBloom, k, 8); vec4 a = texelFetch(tHair, ivec2(j % 512, j / 512), 0), b = texelFetch(tHairA, ivec2(j % 512, j / 512), 0); vec3 z = normalize(b.xyz), x = normalize(cross(vec3(.3, .9, .1), z)), y = cross(z, x); vec3 l = a.xyz + (x * aP.x + y * aP.y + z * aP.z * .86) * a.w; p = q = at(m, l); n = turn(m, x * n.x + y * n.y + z * n.z); vUV = aP.xy; vR = a.w;
#elif defined(V_STEM)
  int k = int(aUV.y + .5); ivec2 c = ivec2((k % 256) * 8, k / 256); float t = aUV.x * aUV.x; p += texelFetch(tBloom, c + ivec2(3, 0), 0).xyz * t; q += texelFetch(tBloom, c + ivec2(7, 0), 0).xyz * t;
#elif defined(V_BEE)
  int b = int(aUV.y + .5) + int(uHair.x) * 40; mat3x4 m = mat3x4(texelFetch(tBone, ivec2(0, b), 0), texelFetch(tBone, ivec2(1, b), 0), texelFetch(tBone, ivec2(2, b), 0)), pm = mat3x4(texelFetch(tBone, ivec2(3, b), 0), texelFetch(tBone, ivec2(4, b), 0), texelFetch(tBone, ivec2(5, b), 0)); p = at(m, aP); q = at(pm, aP); n = turn(m, n); vC = aC; vP = aP;
#elif defined(V_HAIR)
  int s = int(aI), sg = gl_VertexID / 2, sd = gl_VertexID & 1; vec4 a = texelFetch(tHairA, ivec2(s % 1024, s / 1024), 0) * 255.; int b = int(a.x + .5) + int(uHair.x) * 40; ivec2 h0 = ivec2((s % 256) * 5, s / 256); vec3 A = texelFetch(tHair, h0 + ivec2(sg, 0), 0).xyz, B = texelFetch(tHair, h0 + ivec2(min(sg + 1, 4), 0), 0).xyz, C = texelFetch(tHair, h0 + ivec2(max(sg - 1, 0), 0), 0).xyz;
  mat3x4 m = mat3x4(texelFetch(tBone, ivec2(0, b), 0), texelFetch(tBone, ivec2(1, b), 0), texelFetch(tBone, ivec2(2, b), 0)), pm = mat3x4(texelFetch(tBone, ivec2(3, b), 0), texelFetch(tBone, ivec2(4, b), 0), texelFetch(tBone, ivec2(5, b), 0));
  vec3 P = at(m, A), Tg = turn(m, B - C); float u = float(sg) / 4., wd = mix(.021, .004, pow(u, 1.3)) * .001 * uHair.y; vec3 vw = uHair.w > .5 ? sunD.xyz : normalize(cam.xyz - P); float px = uHair.w > .5 ? uHair.z : length(cam.xyz - P) * uHair.z; float wide = max(wd, px * .55); vec3 sdv = normalize(cross(Tg, vw)) * wide * (float(sd) * 2. - 1.); p = P + sdv; q = at(pm, A) + sdv; n = Tg; vUV = vec2(u, wd / wide); vC = vec4(a.y, a.z / 255., 0, 0); vR = float(b); vec3 H = texelFetch(tHair, h0, 0).xyz; vN = H;
#elif defined(V_FLY)
  float sd = aC.r > .75 ? 1. : aC.r > .25 ? -1. : 0., lg = 1. - .10 * aC.g; vec2 an = uFl.xy * lg; vec3 a0 = aP, a1 = aP; if (sd != 0.) { float y = abs(aP.y), z = aP.z - .02; vec2 cs = vec2(cos(an.x), sin(an.x)), c1 = vec2(cos(an.y), sin(an.y)); a0 = vec3(aP.x, sd * (y * cs.x - z * cs.y), y * cs.y + z * cs.x + .02); a1 = vec3(aP.x, sd * (y * c1.x - z * c1.y), y * c1.y + z * c1.x + .02); n = vec3(0., -sd * cs.y, cs.x); }
  p = (uX0 * vec4(a0, 1.)).xyz; q = (uX1 * vec4(a1, 1.)).xyz; n = normalize(mat3(uX0) * n); vC = aC; vR = uFl.z;
#elif defined(V_BEAST)      // a creature: each point says which part of it moves, and by how much
  float cd = floor(aUV.y + .001), fr = min(1., (aUV.y - cd) / .98); vec3 a0 = aP, a1 = aP; int ci = int(cd);
  if (ci >= 1 && ci <= 6) { a0 += uLg[ci - 1].xyz * fr * uFl.w; a1 = a0; }
  else if (ci == 7 || ci == 8) { float sd = ci == 7 ? -1. : 1.; vec2 an = uFl.xy, c0 = vec2(cos(an.x), sin(an.x)), c1 = vec2(cos(an.y), sin(an.y)); float y = aP.y * sd; a0 = vec3(aP.x, sd * (y * c0.x - aP.z * c0.y), y * c0.y + aP.z * c0.x); a1 = vec3(aP.x, sd * (y * c1.x - aP.z * c1.y), y * c1.y + aP.z * c1.x); float ny = n.y * sd; n = vec3(n.x, sd * (ny * c0.x - n.z * c0.y), ny * c0.y + n.z * c0.x); }
  else if (ci == 9) { vec2 h = uHd.xy * fr; vec3 d = aP - vec3(uMo.xy, uMo.z); float c = cos(h.x), k = sin(h.x); d = vec3(d.x * c - d.y * k, d.x * k + d.y * c, d.z); n = vec3(n.x * c - n.y * k, n.x * k + n.y * c, n.z); c = cos(h.y); k = sin(h.y); d = vec3(d.x * c + d.z * k, d.y, d.z * c - d.x * k); n = vec3(n.x * c + n.z * k, n.y, n.z * c - n.x * k); a0 = a1 = d + uMo.xyz - vec3(uHd.z * fr, 0, uHd.w * fr); }
  else if (ci == 10) { float u = sat(.5 - aP.x / uFl.w), am = uFl.z * uFl.w * (.10 + u * u); a0.y += am * sin(uFl.x - u * 4.2); a1.y += am * sin(uFl.y - u * 4.2); n.x += n.y * uFl.z * (.10 + u * u) * 4.2 * cos(uFl.x - u * 4.2); }
  else if (ci == 11) { a0 += n * uHd.z * fr; a1 = a0; }
  p = (uX0 * vec4(a0, 1.)).xyz; q = (uX1 * vec4(a1, 1.)).xyz; n = normalize(mat3(uX0) * n); vC = aC;
#elif defined(V_STILL) && defined(M_SKIN)
  vC = aC;
#elif defined(V_THREAD)      // spider silk, never thinner than the picture can show, and the dew on it
  vec3 vw = normalize(cam.xyz - p); float sk = uFl.x * sin(tm.x * 34. + dot(aP.xz - uHd.xz, vec2(9., 14.))) * smoothstep(.27, .0, distance(aP, uMo.xyz)); p += uHd.xyw * vec3(1, 1, 0) * sk; q = p; float R = aUV.y * .001, px = length(cam.xyz - p) * uFl.y, wide = max(R, px * .6); vR = R / wide; vC = vec4(aN.w > .5 ? 1. : 0.);
  vec3 o_; if (aN.w > .5) { vec3 x = normalize(cross(vec3(0, 0, 1), vw)), y = cross(vw, x); wide = max(R, px); vR = sat(R / wide); vR *= vR; o_ = (x * aN.x + y * aN.y) * wide; vUV = aN.xy; n = vw; } else { o_ = normalize(cross(aN.xyz, vw)) * aUV.x * wide; vUV = vec2(0); } p += o_; q += o_;
#elif defined(V_FALL)      // water off the lip of the rock: strands that pinch, swell and part into drops
  float u = aUV.x, k = aC.r * 255., t = tm.x, tt = sqrt(u); vec4 n1 = texture(tNoise, vec3(tt * 3. - t * 2.2, k * 5., .3) / 16.), n2 = texture(tNoise, vec3(u * 7. - t * 5. + tt * 3., k * 7.3, .7) / 16.), n4 = texture(tNoise, vec3(u * 16. - t * 13., k * 3.7, .1) / 16.); float off = (k - 2.) * .013, w = (.0042 - .0018 * u) * (1. + 1.4 * (n2.r - .5) * 2.) * (u < .35 ? 1. : smoothstep(-.45, .1, (n4.r - .5) * 2. + .5 - u * .75)) + .0001;
  p = vec3(mix(uMo.x, uHd.x, tt) + .012 * (n1.g - .5) * tt + aN.x * w, uMo.y + off * (1. - .55 * u) + .020 * (n1.r - .5) * tt + aN.y * w * (2.2 - 1.2 * smoothstep(0., .4, u)), mix(uMo.z, uHd.z, u)); q = p; n = normalize(vec3(aN.xy, .0));
#endif
  gl_Position = uVP * vec4(p, 1.);
#ifndef SHADOW
  vCur = cVP * vec4(p, 1.); vPrev = pVP * vec4(q, 1.);
#endif
#if defined(V_BEE)
  vUV.y = aUV.y;
#endif
#if !defined(V_HAIR)
  vN = n;
#else
  vC.zw = vec2(0); vN = n;
#endif
#ifdef V_BEE
  vC = vec4(aC.rgb, aC.a); vec3 lp = aP; vP = p; vR = aP.x * 7.1 + aP.y * 3.3 + aP.z * 5.7;
#else
  vP = p;
#endif
}`;
const CUT = /* glsl */`
uniform sampler2D tC; in vec3 vP, vN, vO; in vec2 vUV; in vec4 vC, vCur, vPrev; flat in float vR; uniform float uCut;
void cut(bool shade) {
#if defined(M_SKIN)
  if (vUV.x > 4.) { float nv = abs(dot(normalize(vN), normalize(cam.xyz - vP))), a = .10 + .60 * pow(1. - nv, 3.) + .9 * smoothstep(.12, .03, dot(vC.rgb * vC.rgb, vec3(.33))); if ((shade ? .22 : a) < ign(gl_FragCoord.xy + 7.)) discard; }
#endif
#if defined(V_INST) || (defined(V_BLOOM) && defined(M_SKIN)) || defined(NEAR)
#if defined(V_INST) && !defined(M_SKIN)
  if (uCut > .5) { vec2 u = vec2(vUV.x, 1. - vUV.y); float a = texture(tC, u).a, l = textureQueryLodless(u); a *= 1. + l * .22; if (a < (shade ? .5 : .32 + .36 * ign(gl_FragCoord.xy))) discard; }
#endif
  if (!shade) { float d = distance(vP, cam.xyz), t = clamp(dot(vP - cam.xyz, eye.xyz) / eye.w, 0., 1.), r = length(vP - cam.xyz - eye.xyz * eye.w * t) ; float k = min(smoothstep(.035, .085, d), t < .93 ? smoothstep(.010, .030, r + .02 * t) : 1.); if (k < ign(gl_FragCoord.xy + 17.)) discard; }
#elif defined(V_HAIR)
  if (!shade && vUV.y < ign(gl_FragCoord.xy + 31. * fract(vC.y * 7.))) discard;
#endif
}`.replace('textureQueryLodless(u)', 'max(0., .5 * log2(max(dot(dFdx(u), dFdx(u)), dot(dFdy(u), dFdy(u))) * float(textureSize(tC, 0).x * textureSize(tC, 0).x)))');
export const FS_DEPTH = FRAME + CUT + 'void main() { cut(false); }';
export const FS_SHADOW = FRAME + CUT + 'void main() { cut(true); }';
// ---- light -----------------------------------------------------------------------------------------------
export const LIGHT = /* glsl */`
uniform sampler2D tS0, tS1, tS2; uniform sampler3D tGrid, tNoise; uniform sampler2DArray tView; uniform vec4 uAt[12];
const float GA = 2.39996323;
float pcf(sampler2D S, vec3 c, vec4 k, float bias, float rnd, float srch) {      // k: 1/width, 1/height, depth range, smallest blur, all in metres
  float z = c.z - bias / k.z, b = 0., n = 0., a0 = rnd * 6.2831853;
  for (int i = 0; i < 7; i++) { float r = sqrt((float(i) + rnd) / 7.), a = a0 + float(i) * GA; float d = texture(S, c.xy + vec2(cos(a), sin(a)) * r * srch * k.xy).r; if (d < z) { b += d; n++; } }
  if (n < .5) return 1.; float pen = clamp((z - b / n) * k.z * .0050, k.w, srch), s = 0.;
  for (int i = 0; i < 10; i++) { float r = sqrt((float(i) + rnd) / 10.), a = a0 + float(i) * GA + 1.; s += step(z, texture(S, c.xy + vec2(cos(a), sin(a)) * r * pen * k.xy).r); } return s / 10.; }
float sunlit(vec3 p, vec3 n, float back, float rnd) {
  vec3 o = p + n * .0004, c = (L0 * vec4(o, 1.)).xyz * .5 + .5; vec2 e = abs(c.xy - .5);
  if (max(e.x, e.y) < .485) return pcf(tS0, c, s0, .0004 + back, rnd, .010);
  o = p + n * .0025; c = (L1 * vec4(o, 1.)).xyz * .5 + .5; e = abs(c.xy - .5); if (max(e.x, e.y) < .485) return pcf(tS1, c, s1, .003 + back, rnd, .03);
  o = p + n * .008; c = (L2 * vec4(o, 1.)).xyz * .5 + .5; e = abs(c.xy - .5); if (max(e.x, e.y) > .499) return 1.; return pcf(tS2, c, s2, .012 + back, rnd, .05); }
vec3 grid(vec3 p, vec3 n) {
#if defined(V_BEE) || defined(V_HAIR)
  p.x = clamp(p.x, -1.9, 3.25);     // (the stored light is dim right by the walls)
#endif
  float away = max(max(-2.44 - p.x, p.x - 3.84), max(-4.34 - p.y, p.y - 21.14)); if (away > 0.) p.z = max(p.z, min(2.6, .9 + away * 1.6));      // (out of doors: the open light, not the shade behind the wall)
  vec3 d = vec3(30, 126, 31), g = clamp((p - gLo.xyz) / gSt.xyz, vec3(0), d - 1.); vec3 u = (g + .5) / d, w = n * n; float z = g.z + .5; ivec3 f = ivec3(n.x > 0. ? 0 : 1, n.y > 0. ? 2 : 3, n.z > 0. ? 4 : 5);
  return w.x * texture(tGrid, vec3(u.xy, (float(f.x) * 31. + z) / 186.)).rgb + w.y * texture(tGrid, vec3(u.xy, (float(f.y) * 31. + z) / 186.)).rgb + w.z * texture(tGrid, vec3(u.xy, (float(f.z) * 31. + z) / 186.)).rgb; }
vec2 oct(vec3 d) { d /= abs(d.x) + abs(d.y) + abs(d.z); vec2 a = d.z >= 0. ? d.xy : (1. - abs(d.yx)) * vec2(d.x >= 0. ? 1. : -1., d.y >= 0. ? 1. : -1.); return ((a * .5 + .5) * 126. + 1.) / 128.; }
vec3 room(vec3 p, vec3 r, float ro, float rnd) {      // what a surface reflects: the nearest baked view, dimmed or lifted to suit the light here
  float w[12], s = 0.; for (int i = 0; i < 12; i++) { vec3 d = p - uAt[i].xyz; w[i] = 1. / pow(dot(d, d) + .02, 2.); s += w[i]; } float t = rnd * s; int k = 11; for (int i = 0; i < 12; i++) { t -= w[i]; if (t <= 0.) { k = i; break; } }
  const float R[6] = float[6](.06, .16, .30, .48, .70, 1.); int j = 0; for (int i = 0; i < 5; i++) if (ro > R[i]) j = i; float f = sat((ro - R[j]) / (R[j + 1] - R[j])); vec2 u = oct(r); float L = float(k * 6 + j); vec3 c = mix(texture(tView, vec3(u, L)).rgb, texture(tView, vec3(u, L + 1.)).rgb, f);
  float here = lum(grid(p, r)), there = lum(texture(tView, vec3(u, float(k * 6 + 5))).rgb); return c * clamp(pow((here + .02) / (there + .02), .65), .15, 1.6); }
vec3 envb(vec3 f0, float ro, float nv) { vec4 r = ro * vec4(-1, -.0275, -.572, .022) + vec4(1, .0425, 1.04, -.04); float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y; vec2 ab = vec2(-1.04, 1.04) * a + r.zw; return f0 * ab.x + ab.y; }
vec3 ggx(vec3 n, vec3 v, vec3 l, float ro, vec3 f0) { vec3 h = normalize(v + l); float nl = sat(dot(n, l)), nv = max(dot(n, v), 1e-3), nh = sat(dot(n, h)), a = max(ro * ro, .012), a2 = a * a, d = nh * nh * (a2 - 1.) + 1.; float D = a2 / (PI * d * d), V = .5 / (nl * sqrt(nv * nv * (1. - a2) + a2) + nv * sqrt(nl * nl * (1. - a2) + a2) + 1e-5); return min(D * V * nl, 60.) * (f0 + (1. - f0) * pow(1. - sat(dot(v, h)), 5.)); }
vec4 n3(vec3 p) { return texture(tNoise, p / 16.); }
float fbm(vec3 p, int o) { float s = 0., a = .5, t = 0.; for (int i = 0; i < o; i++) { s += a * n3(p).r; t += a; a *= .55; p = p * 2.03 + 1.7; } return s / t; }
`;
export const FS_COLOR = FRAME + CUT + LIGHT + /* glsl */`
layout(location=0) out vec4 oC; layout(location=1) out vec2 oV; uniform sampler2D tN, tAO; uniform vec4 uA, uB, uM;
vec3 bent(vec3 N, vec3 p, vec2 uv, vec3 m) { vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(uv), d = dFdy(uv); vec3 x = cross(b, N), y = cross(N, a), t = x * c.x + y * d.x, u = x * c.y + y * d.y; float k = inversesqrt(max(max(dot(t, t), dot(u, u)), 1e-20)); return normalize(t * k * m.x + u * k * m.y + N * m.z); }
vec3 sat3(vec3 c) { return clamp(c, 0., 1.); }
vec3 satu(vec3 c, float k) { float v = max(c.r, max(c.g, c.b)); return max(vec3(v) - (vec3(v) - c) * k, 0.); }
vec3 mb(float a, vec3 c) { return max(vec3(a), ((a * (2.0404 * c - .3324) + (-4.7951 * c + .6417)) * a + (2.7552 * c + .6903)) * a); }
vec3 lin(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
void main() {
  vec3 N = normalize(vN), V = normalize(cam.xyz - vP), base = vec3(.5), F0 = vec3(.04), tr = vec3(0); float ro = .6, ao = 1., dk = 1., rnd = ign(gl_FragCoord.xy), aob = 1., spk = 1.; bool two = false; float back = .0, bo = 1.;
  vec2 au = gl_FragCoord.xy * res.zw; vec2 g = texture(tAO, au).rg;
#if defined(M_SKIN)      // painted on its points: colour, openness, and what it is made of
  if (!(dot(vN, vN) > .02)) N = normalize(cross(dFdx(vP), dFdy(vP))); else if (!gl_FrontFacing) N = -N; float kd = floor(vUV.x), near_ = smoothstep(.8, .15, distance(vP, cam.xyz)); ro = fract(vUV.x); base = vC.rgb * vC.rgb; ao = vC.a; aob = ao; float f1 = mix(.5, n3(vO * 1100.).r, near_), f2 = n3(vO * 140.).r; float leafy = step(.5, kd) * step(kd, 1.5); base *= mix(mix(.80, 1.16, smoothstep(.3, .7, f1)), mix(.93, 1.06, f1), leafy) + (f2 - .5) * mix(.3, .10, leafy); N = normalize(N + (vec3(n3(vO * 1100. + 3.).g, n3(vO * 1100. + 7.).g, n3(vO * 1100. + 11.).g) - .5) * mix(.28, .16, leafy) * near_);
  if (kd < .5) { F0 = vec3(.036); } else if (kd < 1.5) { two = true; tr = base * vec3(1.25, 1.2, .85) * .46; dk = .62; F0 = vec3(.034); back = .0012; } else if (kd < 2.5) { F0 = base; base = vec3(0); ro = clamp(ro + (f2 - .5) * .22, .12, 1.); spk = mix(1., ao, .75); } else if (kd < 3.5) { F0 = vec3(.05); ro *= .55; } else { two = true; base = mix(base, vec3(.35), .3); tr = base * .5; dk = .5; F0 = vec3(.10); ro = .16; }
#if defined(V_BEAST)
  back = .0004;
#endif
#elif defined(V_INST)
  if (!(dot(vN, vN) > .02)) N = normalize(cross(dFdx(vP), dFdy(vP))); else if (!gl_FrontFacing) N = -N; vec2 u = vec2(vUV.x, 1. - vUV.y); vec4 ct = texture(tC, u, -.6); vec3 c = lin(ct.rgb); vec4 nm = texture(tN, u, -.6); vec3 m = vec3(nm.xy * 2. - 1., 0); m.z = sqrt(max(.05, 1. - dot(m.xy, m.xy))); m.xy *= uB.w; N = bent(N, vP, vUV * (gl_FrontFacing ? 1. : 1.), m);
  c *= uA.x * (.90 + .2 * vR); base = c; ro = mix(uB.x, uB.y, nm.z); F0 = vec3(.095 * uB.z); ao = vC.x; aob = ao;
  if (uM.y > .5) { float mt = sat((ct.a - .03) / .95); F0 = mix(F0, base, mt); base *= 1. - mt; spk = mix(1., ao, .6 * mt); }
  if (uM.z > 0.) { float f = smoothstep(uM.z - .12, uM.z + .30, N.z + (fbm(vP * 5., 5) - .5) * 2.4), g_ = n3(vP * 60.).r * .6 + n3(vP * 240.).r * .4; base = mix(base, mix(vec3(.030, .055, .008), vec3(.13, .17, .030), smoothstep(.25, .75, g_)), f); ro = mix(ro, .95, f); N = normalize(N + (vec3(n3(vP * 330.).g, n3(vP * 330. + 5.).g, n3(vP * 330. + 9.).g) - .5) * .9 * f); }
  if (uA.y > 0.) { two = true; if (uM.x > .5) { dk = .62; F0 *= .62; tr = c * vec3(1.5, 1.65, .55) * .38; } else tr = satu(c, uA.w) * uA.z * uA.y; back = .0025; }
#elif defined(V_BLOOM)
  if (!gl_FrontFacing) N = -N; ao = vC.x; aob = vC.z; if (!gl_FrontFacing) { float t = ao; ao = aob; aob = t; } float id = floor(vC.w * 255. + .5); two = true; back = .0006;
  if (id < .5) { vec2 cell = vec2(mod(floor(vC.y * 4.), 2.), floor(vC.y * 2.)), uv = (cell + clamp(vUV, .004, .996)) * .5; vec4 t = texture(tC, vec2(uv.x, 1. - uv.y)); base = satu(lin(t.rgb), 1.45); base *= mix(vec3(1), vec3(.80, .26, .40), .82 * vR); bo = 1.12; float hx = dFdx(t.a), hy = dFdy(t.a); vec3 dx = dFdx(vP), dy = dFdy(vP), r1 = cross(dy, N), r2 = cross(N, dx); float det = dot(dx, r1); N = normalize(abs(det) * N - sign(det) * (hx * r1 + hy * r2) * .00016 * .8 * (gl_FrontFacing ? 1. : -1.));
    float ve = t.a * .8 + .1; ve = (ve - .15) / .75; float k = .75 * sat((ve - .42) / .33); tr = mix(mix(base, vec3(.98, .56, .55), .4), vec3(.62, .14, .20), k) * .52; tr *= mix(vec3(1), vec3(.86, .34, .46), .8 * vR); dk = .48; ro = .52; F0 = vec3(.028 * .6); aob = mix(aob, 1., .15); }
  else if (id < 1.5) { base = mix(vec3(.80, .42, .035), vec3(.36, .19, .016), .25 * n3(vP * 9000.).r); base = mix(base, vec3(.13, .062, .022), .85 * vR); ro = .75; tr = base * .12; dk = .88; ao = mix(ao, 1., .1); }
  else if (id < 2.5) { base = vec3(.80, .72, .36); ro = .45; tr = base * .35; dk = .65; } else { base = vec3(.30, .42, .07); ro = .45; tr = base * .1; dk = .9; }
#elif defined(V_DOT)
  base = vec3(.86, .52, .05); ro = .7; tr = base * .2; two = true; ao = .8; back = .0002;
#elif defined(V_STEM)
  base = vec3(.17, .22, .065) * (.8 + .5 * n3(vP * 900.).r); ro = .42; ao = .85;
#elif defined(V_BEE)
  ao = vUV.x; base = vC.rgb * vC.rgb; ro = vC.a; back = .00015; vec3 q = vec3(vR); float f1 = n3(vec3(vR * 6., vR * 2.3, vUV.y)).r;
  if (uM.x < 2.5 && uM.y > .5 && base.b > base.r * 1.15) base = uM.y < 1.5 ? base.brg * vec3(1.15, .8, .7) : base.rbg * vec3(.6, .85, .8);      // (the others wear red, or green)
  if (uM.x > 2.5) { float gr = n3(vP * 9000.).r; base = uM.yzw * mix(.72, 1.25, gr); F0 = vec3(.03); ro = .8; tr = base * .2; two = true; ao = 1.; dk = .85; }
  else if (uM.x < .5) { F0 = base; base = vec3(0); ro = clamp(ro + (f1 - .5) * .10, .1, 1.); spk = mix(1., ao, .75); }
  else if (uM.x < 1.5) { base = vec3(.03, .012, .006); F0 = vec3(.05); ro = .13; }      // eye
  else { base = vec3(.32, .006, .03); F0 = vec3(.08); ro = .08; tr = vec3(.4, .01, .04); two = true; }      // ruby
#elif defined(V_HAIR)
  vec3 T = N; vec3 rt = vC.x < .5 ? vec3(.16, .085, .02) : vec3(.012, .009, .007), tp = vC.x < .5 ? vec3(.72, .44, .12) : vec3(.05, .034, .022); base = mix(rt, tp, vUV.x); base = mix(base, tp * .35, vC.y * .55); ao = mix(.22, 1., pow(vUV.x, .8)); back = .0006;
#elif defined(V_FLY)
  back = .0006; if (vC.r < .1) { base = mix(vec3(.045, .032, .020), vec3(.13, .095, .055), n3(vP * 5200.).r); ro = .8; F0 = vec3(.03); }
  else { bool top = dot(vN, V) > 0.; if (!top) N = -N; two = true; float ed = 1. - vC.b, hd = step(.5, vC.g); vec2 w = vUV; float an = atan(w.y, w.x + .1), rr = length(w), vein = smoothstep(.10, .02, abs(fract(an * 4.2 + .15) - .5)) * smoothstep(.12, .3, rr), sc = .86 + .28 * n3(vec3(w * 190., vR)).r, wob_ = n3(vec3(w * 14., vR * 3.)).r - .5; int k = int(vR + .5); vec3 c;
    if (k == 0) { c = vec3(.80, .79, .70); c = mix(c, vec3(.07, .065, .06), (1. - hd) * smoothstep(.80, .90, w.y + wob_ * .12) * .9); c = mix(c, vec3(.08), (1. - hd) * smoothstep(.055, .04, distance(w, vec2(.24, .56))) * .85); if (!top) c = mix(c, vec3(.72, .70, .40), .45 * hd); }
    else if (k == 1) { c = mix(vec3(.80, .74, .13), vec3(.72, .76, .26), hd); c = mix(c, vec3(.78, .30, .04), smoothstep(.045, .025, distance(w, mix(vec2(.26, .50), vec2(-.24, .42), hd)))); if (!top) c = mix(c, vec3(.56, .62, .30), .5); }
    else if (k == 2) { c = mix(vec3(.74, .20, .025), vec3(.80, .36, .06), smoothstep(.2, .7, rr)); float b1 = (1. - hd) * max(max(smoothstep(.085, .06, distance(w, vec2(.30, .36))), smoothstep(.10, .07, distance(w, vec2(.45, .60)))), smoothstep(.055, .04, distance(w, vec2(.14, .50)))); c = mix(c, vec3(.03, .022, .018), max(b1, hd * smoothstep(.34, .22, rr))); c = mix(c, vec3(.72, .66, .48), (1. - hd) * smoothstep(.05, .03, distance(w, vec2(.49, .74)))); float m = smoothstep(.70, .82, ed + wob_ * .1); c = mix(c, vec3(.045, .03, .025), m); c = mix(c, vec3(.10, .24, .62), smoothstep(.80, .84, ed) * smoothstep(.95, .91, ed) * smoothstep(.2, .35, abs(fract(an * 6.) - .5))); if (!top) c = mix(vec3(.10, .075, .05), vec3(.30, .23, .14), smoothstep(.3, .7, n3(vec3(w * 22., 4.)).r + .25 * (w.y - .5))); }
    else { c = mix(vec3(.10, .20, .62), vec3(.24, .36, .82), smoothstep(.1, .7, rr)); c = mix(c, vec3(.035, .03, .05), smoothstep(.80, .90, ed)); c = mix(c, vec3(.82), smoothstep(.955, .975, ed)); if (!top) { c = vec3(.46, .44, .40); c = mix(c, vec3(.05), smoothstep(.032, .02, abs(length(fract(w * 5.) - .5) - .12)) * .7); } }
    c = mix(c, c * .42, vein * .55) * sc; base = c; tr = c * vec3(1.1, 1., .8) * .42; dk = .66; ro = .62; F0 = vec3(.025); }
#elif defined(M_IRON)
  if (!gl_FrontFacing) N = -N; float big = fbm(vP * 2.2, 5), mid = fbm(vP * 17., 5), fine = fbm(vP * 120., 3), ch = big * .5 + mid * .5, chip = smoothstep(.575, .60, ch), hal = smoothstep(.50, .60, ch); vec3 pa = mix(vec3(.060, .095, .070), vec3(.030, .055, .042), sat((big - .3) / .4)); pa = mix(pa, vec3(.20, .12, .06), hal * .55); base = mix(pa, mix(vec3(.15, .058, .022), vec3(.055, .028, .017), sat((fine - .35) / .3)), chip); ro = mix(.42, .85, chip);
#elif defined(M_LAWN)
  float ga = fbm(vP * 1.5, 3), gb = fbm(vec3(vP.xy * vec2(46, 60), 1.), 3), gd = n3(vec3(vP.xy * vec2(330, 240), 2.)).r, gf = smoothstep(14., 3., distance(vP, cam.xyz)); base = mix(vec3(.018, .034, .008), vec3(.045, .060, .016), ga) * mix(1., (.30 + 1.4 * smoothstep(.32, .68, gb)) * (.5 + gd), gf); N = normalize(N + vec3(n3(vec3(vP.xy * 150., 3.)).rg - .5, 0.) * 1.3 * gf); ro = 1.;
#else
  vec3 w = pow(abs(N), vec3(6.)); w /= w.x + w.y + w.z; vec3 s = vP * uA.x; vec2 ux = s.yz, uy = s.xz, uz = s.xy; ux.y = -ux.y; uy.y = -uy.y; uz.y = -uz.y; vec3 c = lin(texture(tC, ux).rgb) * w.x + lin(texture(tC, uy).rgb) * w.y + lin(texture(tC, uz).rgb) * w.z; vec3 nx = texture(tN, ux).rgb, ny = texture(tN, uy).rgb, nz = texture(tN, uz).rgb; ro = nx.z * w.x + ny.z * w.y + nz.z * w.z;
  vec3 G = vec3(0, nx.xy * 2. - 1.) * w.x + vec3(ny.x * 2. - 1., 0, ny.y * 2. - 1.) * w.y + vec3(nz.xy * 2. - 1., 0) * w.z; vec3 Ng = N; N = normalize(N + G * uA.y);
  if (uM.x > .5) { float gy = mix(.95, .15, sat((fbm(vP * 2.6, 5) - .36) / .24)); float bw = lum(c); c = mix(mix(c, bw * vec3(1.15, 1.02, .88), gy), c, 0.); } c *= uB.rgb; float wt = sat((fbm(vP * 1.3, 4) - .42) / .2) * uA.z * sat((Ng.z - .5) / .45); base = c * mix(1., .42, wt); ro = mix(ro, .10, wt);
  if (uM.z > 0.) { float f = smoothstep(uM.z - .12, uM.z + .30, Ng.z + (fbm(vP * 5., 5) - .5) * 2.4), g_ = n3(vP * 60.).r * .6 + n3(vP * 240.).r * .4; base = mix(base, mix(vec3(.030, .055, .008), vec3(.13, .17, .030), smoothstep(.25, .75, g_)), f); ro = mix(ro, .95, f); }
#endif
  ro = clamp(ro, .06, 1.); float sao = g.r; ao *= sao; aob *= sao; vec3 L = sunD.xyz, E = sunC.rgb / PI, col = vec3(0); float nl = dot(N, L); vec3 gN = dot(vN, vN) > .02 ? normalize(vN) : N; vec3 off = N * (dot(gN, L) > 0. == dot(gN, N) > 0. ? 1. : 1.);
  vec3 sN = dot(gN, L) > 0. ? gN : -gN; float sh = sunlit(vP, sN, back, rnd);
#if defined(V_HAIR)
  float tl = dot(T, L), tv = dot(T, V), sl = sqrt(max(0., 1. - tl * tl)), sv = sqrt(max(0., 1. - tv * tv)), cd = tl * tv; vec3 H = normalize(L + V); float th = dot(T, H + .12 * V), spe = pow(max(0., 1. - th * th), 42.), tt = pow(sat(dot(-L, V) * .5 + .5), 6.); vec3 up = normalize(cross(T, cross(V, T)));
  col = E * sh * mix(.35, 1., vUV.x) * (base * sl * (.62 + .5 * tt) + spe * .20 * mix(vec3(1), base * 1.4, .35)); col += base * (grid(vP, up) * .6 + grid(vP, normalize(vec3(0, 0, 1) - T * T.z)) * .4) * ao; col += room(vP, reflect(-V, up), .45, rnd) * .035 * ao; oC = vec4(col, 1.);
#else
  vec3 am = grid(vP + N * .05, N); col = base * dk * (E * max(nl, 0.) * sh + am * mb(ao, sat3(base * bo))); if (two) col += tr * (E * max(-nl, 0.) * sh + grid(vP - N * .05, -N) * mb(aob, sat3(base * bo)));
  float nv = sat(dot(N, V)); col += sunC.rgb * sh * ggx(N, V, L, ro, F0) * (two ? step(0., nl) : 1.); vec3 R = reflect(-V, N); ao = sqrt(ao); float so = sat(pow(nv + ao, exp2(-16. * ro - 1.)) - 1. + ao); col += room(vP, normalize(mix(R, N, ro * ro * .5)), ro, fract(rnd * 7.31 + .37)) * envb(F0, ro, nv) * so * spk;
#if defined(V_BEE)
  if (uM.x > .5 && uM.x < 2.5) { float f = .04 + .96 * pow(1. - nv, 5.); col = col * (1. - f) + room(vP, R, .06, fract(rnd * 3.1)) * f * so + sunC.rgb * sh * ggx(N, V, L, .09, vec3(.04)); }
#endif
#if !defined(V_BEE)
  if (sunC.w > 0.) { vec3 l = bee.xyz + vec3(0, 0, .012) - vP; float d2 = dot(l, l); l /= sqrt(d2) + 1e-5; float w = sunC.w * .0030 / (d2 + .0030); col += vec3(1., .72, .42) * w * (base * sat(dot(N, l) * .85 + .15) * mix(ao, 1., .4) + ggx(N, V, l, max(ro, .25), F0) * .25); }     // the lamp it carries into dark corners
#endif
  oC = vec4(col, 1.);
#endif
  if (misc.y > 1.5) oC = vec4(vec3(ao), 1.); else if (misc.y > .5) oC = vec4(vec3(sh), 1.);
  oV = (vCur.xy / vCur.w - vPrev.xy / vPrev.w) * .5;
}`;
// ---- see-through things --------------------------------------------------------------------------------------
export const FS_GLASS = FRAME + CUT + LIGHT + /* glsl */`
layout(location=0) out vec4 oC; layout(location=1) out vec2 oV; uniform vec4 uM, uRp[8]; uniform sampler2D tScene, tAO;
#ifdef M_WATER
#define THICK .012
#else
#define THICK .10
#endif
vec3 inpic(vec3 rf, vec3 R, float rnd) {       // what stands in the picture is mirrored as it is
#ifdef SSR
  float t0 = 0.; for (int i = 0; i < 24; i++) {
    float t = .03 * pow(1.27, float(i) + rnd); vec4 c = cVP * vec4(vP + R * t, 1.); vec2 u = c.xy / c.w * .5 + .5; if (c.w < .01 || any(lessThan(u, vec2(0))) || any(greaterThan(u, vec2(1)))) break; float dz = c.w - texture(tAO, u).g;
    if (dz > .004 && dz < THICK + (t - t0) * 1.2) { float a = t0, b = t; for (int j = 0; j < 4; j++) { float m = (a + b) * .5; c = cVP * vec4(vP + R * m, 1.); u = c.xy / c.w * .5 + .5; if (c.w > texture(tAO, u).g) b = m; else a = m; } vec2 q = smoothstep(vec2(0), vec2(.08), u) * smoothstep(vec2(1), vec2(.92), u); rf = mix(rf, min(texture(tScene, u).rgb, 6.), q.x * q.y); break; } t0 = t; }
#endif
  return rf; }
void main() {
  vec3 N = normalize(vN), V = normalize(cam.xyz - vP); if (dot(N, V) < 0.) N = -N; float rnd = ign(gl_FragCoord.xy); vec3 L = sunD.xyz, E = sunC.rgb / PI; oV = vec2(0);
#if defined(M_PANE)
  // old panes: each set a hair off true and a little wavy; grime kept to the putty and the laps, thin drips, a bloom of dust
  bool gab = abs(N.y) > .5; vec3 g = vP; vec2 id = vec2(floor(((gab ? g.x - .4 : g.y) + 4.2) / .42 + .001), floor(g.z * 1.45 + .1)), hs = fract(sin(vec2(dot(id, vec2(12.99, 78.23)), dot(id, vec2(39.35, 11.14)))) * 43758.55) - .5; float w0 = fbm(g * 5.5, 2), e = .02;
  vec3 nb = normalize(N + .05 * vec3(fbm((g + vec3(e, 0, 0)) * 5.5, 2) - w0, fbm((g + vec3(0, e, 0)) * 5.5, 2) - w0, fbm((g + vec3(0, 0, e)) * 5.5, 2) - w0) / e * .06 + (gab ? vec3(hs.x, 0, hs.y) : vec3(0, hs.x, hs.y)) * .022);
  float ex = min(vUV.x, 1. - vUV.x) * .42, eb = vUV.y * .62, et = (1. - vUV.y) * .62, bl = fbm(g * 1.7, 4), nz = fbm(g * 38., 3), st = fbm(g * vec3(26, 26, 1.3), 4);
  float gr = (exp(-ex / .006) * .34 + exp(-eb / .008) * .32 + exp(-et / .005) * .2 + exp(-(ex + eb) / .030) * .42) * smoothstep(.28, .62, nz + bl * .25 - .08), run = smoothstep(.56, .78, st) * .15 * smoothstep(.36, .60, bl) * smoothstep(0., .25, et), dust = .010 + .035 * smoothstep(.45, .7, bl) + .05 * smoothstep(.70, .80, fbm(g * 95., 2)) * smoothstep(.45, .6, bl), lap = smoothstep(.0045, .0025, eb), dirt = sat(gr + run + dust);
  float nv = sat(dot(nb, V)), f = .04 + .96 * pow(1. - nv, 5.), sh = sunlit(vP + L * .03, L, .01, rnd); vec3 dc = mix(vec3(.13, .155, .075), vec3(.27, .26, .19), sat((bl - .4) / .2)); float nl = dot(N, L); dirt = max(dirt, lap * .85); dc = mix(dc, vec3(.05, .06, .035), lap); vec3 dl = dc * (E * sh * (nl > 0. ? nl * .4 : -nl * .6) + grid(vP + N * .1, N) * .4 + grid(vP - N * .1, -N) * .6);
  vec3 R = reflect(-V, nb), rf = room(vP, R, .06, rnd); rf *= mix(1., .4, smoothstep(.9, 2.6, vP.x));     // (the right side mirrors the climbers, which the stored views stand too far from)
  rf = inpic(rf, R, rnd);
  rf += sunC.rgb * sh * ggx(nb, V, L, .07, vec3(.04)) * .3;
  float cl = 1. - dirt; oC = vec4(dl * dirt + rf * f * cl, 1. - cl * (1. - f) * .965);
#elif defined(M_WATER)      // the pool: rings from the falling water, the wings and whatever goes in; the bed seen bent through it
  float t = tm.x; vec2 g = (vec2(n3(vec3(vP.xy * 9., t * .45)).r, n3(vec3(vP.xy * 9. + 31., t * .4)).r) - .5) * .030 + (vec2(n3(vec3(vP.xy * 34., t * .9)).r, n3(vec3(vP.xy * 34. + 31., t * .8)).r) - .5) * .014;
  for (int i = 0; i < 8; i++) { float age = t - uRp[i].z; if (age < 0. || age > 4. || uRp[i].w <= 0.) continue; vec2 d = vP.xy - uRp[i].xy; float l = length(d) + 1e-4, w = l - age * .20; g -= d / l * uRp[i].w * exp(-w * w * 1100.) * exp(-age * 1.1) / (1. + l * 5.) * cos(w * 210.); }
  { vec2 d = vP.xy - bee.xy; float l = length(d) + 1e-4, k = bee.w * smoothstep(.22, .02, bee.z - vP.z) * step(vP.z - .01, bee.z); g += d / l * k * .10 * sin(l * 260. - t * 60.) * exp(-l * l * 160.); }
  N = normalize(vec3(-g, 1.)); float nv = sat(dot(N, V)), f = .02 + .98 * pow(1. - nv, 5.), sh = sunlit(vP, vec3(0, 0, 1), .01, rnd); vec3 R = reflect(-V, N); R.z = abs(R.z) + .01; vec3 rf = inpic(room(vP, R, .06, rnd), normalize(R), rnd);
  vec2 u = gl_FragCoord.xy * res.zw; vec4 c0 = cVP * vec4(vP, 1.); float zs = c0.w, th = max(texture(tAO, u).g - zs, 0.); vec2 o = (cVP * vec4(-g, 0., 0.)).xy / zs * min(th, .3) * .9, u2 = clamp(u + o, .001, .999); if (texture(tAO, u2).g < zs) u2 = u; th = max(texture(tAO, u2).g - zs, 0.); vec3 bg = texture(tScene, u2).rgb * exp(-th * vec3(3.4, 2.3, 3.9)) + vec3(.020, .028, .012) * (1. - exp(-th * 5.)) * (grid(vP, vec3(0, 0, 1)) + E * sh * .5);
  oC = vec4(mix(bg, rf, f) + min(sunC.rgb * sh * ggx(N, V, L, .05, vec3(.02)), 20.), 1.);
#elif defined(M_FALL)
  float nv = sat(dot(N, V)), f = .04 + .96 * pow(1. - nv, 3.5), sh = sunlit(vP, N, .004, rnd); vec3 rf = room(vP, reflect(-V, N), .06, rnd) + grid(vP, vec3(0, 0, 1)) * .25; float a = f * .75 + .07; oC = vec4(rf * a + sunC.rgb * sh * ggx(N, V, L, .10, vec3(.05)) * .5, a);
#elif defined(M_THREAD)
  float sh = sunlit(vP, V, .001, rnd); if (vC.x > .5) { float l = length(vUV); if (l > 1.) discard; vec3 x = normalize(cross(vec3(0, 0, 1), V)), y = cross(V, x); N = normalize(x * vUV.x + y * vUV.y + V * sqrt(1. - l * l)); float f = .04 + .96 * pow(1. - sqrt(1. - l * l), 5.); vec3 bk = room(vP, normalize(-V + N * -.7), .16, rnd); oC = vec4(bk * .8 + room(vP, reflect(-V, N), .06, rnd) * f + min(sunC.rgb * sh * (ggx(N, V, L, .10, vec3(.03)) + pow(sat(dot(-N, L)), 24.) * .25), 30.), 1.) * vR; }
  else { vec3 h = normalize(L + V), T = normalize(cross(vN, V)); float k = pow(sat(1. - abs(dot(normalize(vN), h))), 30.); oC = vec4(vec3(.8) * (grid(vP, V) * .5 + E * sh * (.25 + 2.2 * k)), .75) * vR; }
#elif defined(M_WING)
  float n = fbm(vec3(vUV.x, vR, vR * .37) * 2.1, 3), wr = fbm(vP * 900., 2); N = normalize(N + .25 * (vec3(n3(vP * 700.).g, n3(vP * 700. + 5.).g, n3(vP * 700. + 9.).g) - .5)); float nv = sat(dot(N, V)), f = sat((.05 + .95 * pow(1. - nv, 4.2)) * .85 + .05), k = fract(n * 2.6 + (1. - nv) * .9); const vec3 C[6] = vec3[6](vec3(1, .78, .45), vec3(.95, .5, .62), vec3(.5, .6, 1), vec3(.45, .95, .8), vec3(.9, .98, .5), vec3(1, .78, .45)); float x = k * 5.; int i = int(x); vec3 fl = mix(vec3(1), mix(C[i], C[min(i + 1, 5)], fract(x)), .62);
  float sh = sunlit(vP, N, .0005, rnd), nl = dot(N, L); vec3 rf = room(vP, reflect(-V, N), .09, rnd) * fl + sunC.rgb * sh * ggx(N, V, L, .14, vec3(.12)) * fl; vec3 dl = vec3(.8, .72, .55) * .07 * (E * sh * abs(nl) + grid(vP, N)); float al = f + (1. - f) * .16; oC = vec4(rf * f + dl * (1. - f), al) * uM.y;
#elif defined(M_VEIN)
  vec3 F0 = vC.rgb * vC.rgb; float sh = sunlit(vP, dot(N, L) > 0. ? N : -N, .0004, rnd); vec3 c = sunC.rgb * sh * ggx(N, V, L, .4, F0) + room(vP, reflect(-V, N), .45, rnd) * envb(F0, .45, sat(dot(N, V))); oC = vec4(c, 1.) * uM.y;
#elif defined(M_CRYSTAL)
  float nv = sat(dot(N, V)), f = .04 + .96 * pow(1. - nv, 5.), sh = sunlit(vP, N, .002, rnd); oC = vec4((room(vP, reflect(-V, N), .06, rnd) + sunC.rgb * sh * ggx(N, V, L, .06, vec3(.05)) / max(f, .05) * .5) * f, f * .9 + .02);
#else        // dew: a lens, with the scene upside down in it
  float nv = sat(dot(N, V)), f = .02 + .98 * pow(1. - nv, 5.); vec2 u = gl_FragCoord.xy * res.zw; float dist = distance(cam.xyz, vP); vec2 sN = (cVP * vec4(N, 0.)).xy; vec2 o = -sN * (vR / max(dist, .02)) * .9 * (1.15 - nv); vec3 bg = texture(tScene, u + o).rgb; vec3 rr = refract(-V, N, 1. / 1.333); float sh = sunlit(vP, N, .0015, rnd); float ca = pow(sat(dot(-N, L) * .5 + .5), 3.); bg *= mix(.55, 1.35, ca) * (1. - .55 * pow(1. - nv, 2.)); oC = vec4(bg * (1. - f) + room(vP, reflect(-V, N), .06, rnd) * f + min(sunC.rgb * sh * ggx(N, V, L, .07, vec3(.02)), 25.), 1.);
#endif
}`;
export const FULL = FRAME + 'out vec2 uv; void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(uv * 2. - 1., FAR, 1.); }';
export const FS_SKY = FRAME + /* glsl */`in vec2 uv; layout(location=0) out vec4 oC; layout(location=1) out vec2 oV; uniform mat4 uInv; uniform sampler2D tSky; void main() { vec4 p = uInv * vec4(uv * 2. - 1., 1., 1.); vec3 d = normalize(p.xyz / p.w - cam.xyz); vec3 s = textureLod(tSky, vec2(.5 + atan(d.x, d.y) / (2. * PI), .5 - asin(d.z) / PI), 0.).rgb; oC = vec4(s * s * 12.6, 1.); vec4 a = cVP * vec4(cam.xyz + d * 60., 1.), b = pVP * vec4(cam.xyz + d * 60., 1.); oV = (a.xy / a.w - b.xy / b.w) * .5; }`;
const DEP = /* glsl */`uniform sampler2D tDepth; uniform vec4 uP; float lz(float d) { return uP.x * uP.y / (uP.y - d * (uP.y - uP.x)); }`;      // near, far, tan x, tan y
export const FS_AO = FRAME + DEP + /* glsl */`in vec2 uv; layout(location=0) out vec2 oC;
vec3 pos(vec2 u) { float z = lz(textureLod(tDepth, u, 0.).r); return vec3((u * 2. - 1.) * uP.zw * z, -z); }
void main() { vec3 P = pos(uv); vec2 px = res.zw; if (-P.z > 40.) { oC = vec2(1., -P.z); return; } vec3 a = pos(uv + vec2(px.x, 0)) - P, b = P - pos(uv - vec2(px.x, 0)), c = pos(uv + vec2(0, px.y)) - P, d = P - pos(uv - vec2(0, px.y)); vec3 N = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d)), V = normalize(-P);
  float R = clamp(-P.z * .16, .006, .16), r = clamp(R / (-P.z * uP.w * 2.), 4. * px.y, .14), n = ign(gl_FragCoord.xy), n2 = fract(n * 5.77 + .31), vis = 0.;
  for (int s = 0; s < 2; s++) { float ph = (float(s) + n) * PI / 2.; vec2 w = vec2(cos(ph), sin(ph)); vec3 D = vec3(w, 0.), oD = D - V * dot(D, V), ax = normalize(cross(D, V)), pN = N - ax * dot(N, ax); float pl = length(pN) + 1e-5, sg = sign(dot(oD, pN)), cn = sat(dot(pN, V) / pl), ga = sg * acos(cn); 
    vec2 hz = vec2(-1.); for (int k = 0; k < 2; k++) { float sd = k == 0 ? -1. : 1.; for (int i = 0; i < 4; i++) { float t = (float(i) + n2) / 4.; t = t * t + .02; vec3 q = pos(uv + sd * w * t * r * vec2(res.y / res.x, 1.)) - P; float l = length(q), h = dot(q / l, V); h = mix(-1., h, sat(1.4 - l / R)); hz[k] = max(hz[k], h); } }
    float h0 = -acos(clamp(hz.x, -1., 1.)), h1 = acos(clamp(hz.y, -1., 1.)); h0 = ga + max(h0 - ga, -PI / 2.); h1 = ga + min(h1 - ga, PI / 2.); vis += pl * ((cn + 2. * h0 * sin(ga) - cos(2. * h0 - ga)) + (cn + 2. * h1 * sin(ga) - cos(2. * h1 - ga))) * .25; }
  oC = vec2(clamp(vis / 2., .02, 1.), -P.z); }`;
export const FS_AOBLUR = FRAME + /* glsl */`in vec2 uv; layout(location=0) out vec2 oC; uniform sampler2D tA; void main() { vec2 c = texture(tA, uv).rg, p = 1. / vec2(textureSize(tA, 0)); float s = 0., w = 0.; for (int y = -1; y <= 2; y++) for (int x = -1; x <= 2; x++) { vec2 q = texture(tA, uv + (vec2(x, y) - .5) * p).rg; float k = exp(-abs(q.g - c.g) / (c.g * .02 + .0005)); s += q.r * k; w += k; } oC = vec2(s / max(w, 1e-4), c.g); }`;
export const FS_FOG = FRAME + DEP + LIGHT + /* glsl */`in vec2 uv; layout(location=0) out vec4 oC; uniform mat4 uInv; uniform float uDen;
void main() { vec4 q = uInv * vec4(uv * 2. - 1., 1., 1.); vec3 d = normalize(q.xyz / q.w - cam.xyz), o = cam.xyz; float z = lz(textureLod(tDepth, uv, 0.).r); vec4 c = uInv * vec4(0, 0, 1, 1); vec3 f = normalize(c.xyz / c.w - cam.xyz); float mx = z / dot(d, f); vec3 lo = vec3(-2.15, -4., 0.), hi = vec3(3.55, 20.8, 4.9), a = (lo - o) / d, b = (hi - o) / d, m = max(a, b); mx = min(mx, min(m.x, min(m.y, m.z)));
  const int N = 14; float n = ign(gl_FragCoord.xy), cs = dot(d, sunD.xyz), g = .6, ph = (1. - g * g) / (4. * PI * pow(1. + g * g - 2. * g * cs, 1.5)); vec3 s = vec3(0); float T = 1., pt = 0.; for (int i = 0; i < N; i++) { float t = mx * pow((float(i) + n) / float(N), 1.6), dt = mx * (pow((float(i) + 1.) / float(N), 1.6) - pow(float(i) / float(N), 1.6)); vec3 p = o + d * t; vec3 l = (L2 * vec4(p + (vec3(n, fract(n * 7.3), fract(n * 3.7)) - .5) * .09, 1.)).xyz * .5 + .5; float v = .55 * step(l.z - .02 / s2.z, texture(tS2, l.xy).r); float gt = smoothstep(10.2, 11.2, p.y) * smoothstep(13.9, 12.9, p.y) * smoothstep(2.0, 1.3, p.z); float e = exp(-uDen * dt * (1. + gt * 9. * n3(p * vec3(3., 3., 4.) + vec3(tm.x * .12, tm.x * .07, -tm.x * .10)).r)); vec3 am = (grid(p, -d) + grid(p, d) + grid(p, vec3(0, 0, 1))) / 3.; s += T * (1. - e) * (sunC.rgb * v * ph + am) * vec3(1., .95, .86); T *= e; } oC = vec4(s, T); }`;
export const FS_FOGMIX = FRAME + DEP + /* glsl */`in vec2 uv; layout(location=0) out vec4 oC; layout(location=1) out vec2 oV; uniform sampler2D tFog; void main() { oV = vec2(0); vec2 n = vec2(textureSize(tFog, 0)), p = uv * n - .5, f = fract(p); vec2 b = (floor(p) + .5) / n; float z = lz(textureLod(tDepth, uv, 0.).r); vec4 s = vec4(0); float w = 0.; for (int i = 0; i < 4; i++) { vec2 o = vec2(i & 1, i >> 1), u = b + o / n; float k = mix(1. - f.x, f.x, o.x) * mix(1. - f.y, f.y, o.y) * (1. / (.02 + abs(lz(textureLod(tDepth, u, 0.).r) - z) / z)); s += texture(tFog, u) * k; w += k; } oC = s / max(w, 1e-5); }`;
// ---- the picture -----------------------------------------------------------------------------------------------
export const FS_TAA = FRAME + /* glsl */`in vec2 uv; layout(location=0) out vec4 oC; uniform sampler2D tCur, tHis, tVel, tDepth; uniform vec4 uJ; uniform float uFresh;
vec3 tm_(vec3 c) { return c / (1. + max(c.r, max(c.g, c.b))); } vec3 un(vec3 c) { return c / max(1. - max(c.r, max(c.g, c.b)), 1e-3); } vec3 yc(vec3 c) { return vec3(dot(c, vec3(.25, .5, .25)), c.r - c.b, c.g - dot(c.rb, vec2(.5))); } vec3 rg(vec3 y) { float g = y.x + y.z * .5, m = y.x - y.z * .5; return vec3(m + y.y * .5, g, m - y.y * .5); }
vec3 his(vec2 u) { vec2 n = vec2(textureSize(tHis, 0)), p = u * n, c = floor(p - .5) + .5, f = p - c, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w = w1 + w2, a = (c - 1.) / n, b = (c + w2 / w) / n, d = (c + 2.) / n; vec3 s = texture(tHis, vec2(b.x, a.y)).rgb * w.x * w0.y + texture(tHis, vec2(a.x, b.y)).rgb * w0.x * w.y + texture(tHis, b).rgb * w.x * w.y + texture(tHis, vec2(d.x, b.y)).rgb * w3.x * w.y + texture(tHis, vec2(b.x, d.y)).rgb * w.x * w3.y; float k = w.x * w0.y + w0.x * w.y + w.x * w.y + w3.x * w.y + w.x * w3.y; return max(s / k, 0.); }
void main() { vec2 n = res.xy, p = uv * n + uJ.xy, c = floor(p) + .5; vec3 s = vec3(0), m1 = vec3(0), m2 = vec3(0); float w = 0., bd = 2.; vec2 bu = uv; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 q = c + vec2(x, y); ivec2 i = ivec2(clamp(q, vec2(.5), n - .5)); vec3 v = yc(tm_(texelFetch(tCur, i, 0).rgb)); vec2 d = q - p; float k = exp(-3.4 * dot(d, d)); s += v * k; w += k; m1 += v; m2 += v * v; float z = texelFetch(tDepth, i, 0).r; if (z < bd) { bd = z; bu = (vec2(i) + .5) / n; } }
  s /= w; m1 /= 9.; vec3 sd = sqrt(max(m2 / 9. - m1 * m1, 0.)); vec2 vel = texture(tVel, bu).rg, hu = uv - vel; float still = 1. - sat(length(vel * n) / 6.); if (uFresh > .5 || any(lessThan(hu, vec2(0))) || any(greaterThan(hu, vec2(1)))) { oC = vec4(un(rg(s)), 1.); return; }
  vec3 h = yc(tm_(his(hu))), e = sd * mix(1.0, 1.5, still) + .002, d = h - m1, k = abs(d / e); float t = max(k.x, max(k.y, k.z)); if (t > 1.) h = m1 + d / t; float a = mix(.13, .06, still); oC = vec4(max(un(rg(mix(h, s, a))), 0.), 1.); }`;
export const FS_COC = FRAME + DEP + /* glsl */`in vec2 uv; layout(location=0) out vec4 oC; uniform sampler2D tCur, tVel; uniform vec4 uF; uniform float uShut;
void main() { vec2 v = texture(tVel, uv).rg * uShut; float l = length(v * res.xy), mxl = 34.; if (l > mxl) v *= mxl / l; vec2 px = 1. / vec2(textureSize(tCur, 0)); float zc = lz(textureLod(tDepth, uv, 0.).r); vec3 s = vec3(0); float w = 0.; int N = l < 1. ? 1 : 7; float nz = ign(gl_FragCoord.xy) - .5; for (int i = 0; i < N; i++) { vec2 u = uv + (N == 1 ? vec2(0) : v * ((float(i) + .5 + nz * .9) / float(N) - .5)); float z = lz(textureLod(tDepth, u, 0.).r); vec2 vo = texture(tVel, u).rg * uShut; float k = N == 1 ? 1. : max(sat(length(vo * res.xy) / max(l, 1.) ) , .02) * (z < zc * .9 && length(vo * res.xy) < l * .4 ? .02 : 1.); for (int j = 0; j < 2; j++) s += min(texture(tCur, u + (float(j) - .5) * px).rgb, 40.) * k * .5; w += k; }
  float c = clamp(uF.x * (zc - uF.y) / zc, -uF.z, uF.w); oC = vec4(s / max(w, 1e-3), c); }`;       // blur diameter in half-res pixels, signed: near is negative
export const FS_BOKEH = FRAME + /* glsl */`in vec2 uv; layout(location=0) out vec4 oC; uniform sampler2D tCoc, tTile; void main() { vec2 px = 1. / vec2(textureSize(tCoc, 0)); vec4 c = texture(tCoc, uv); vec2 tl = texture(tTile, uv).rg; float uMax = max(tl.x, tl.y) * 1.06 + .6; if (uMax < 1.1) { oC = vec4(c.rgb, 0.); return; } vec3 s = c.rgb, nr = vec3(0); float w = 1., nw = 0., cc = max(c.a, 0.); float a0 = ign(gl_FragCoord.xy) * 6.2831; const int N = 38; for (int i = 1; i <= N; i++) { float r = sqrt((float(i) - .3) / float(N)) * uMax * .5, a = float(i) * 2.39996 + a0; vec4 q = texture(tCoc, uv + vec2(cos(a), sin(a)) * r * px); float hq = 1. + 1.5 * smoothstep(1., 6., lum(q.rgb)); float far = min(max(q.a, 0.), max(cc, 0.) + 2.); if (q.a < -.6) { float k = smoothstep(r - 1., r + .5, -q.a * .5); nr += q.rgb * k * hq; nw += k * hq; } float k = smoothstep(r - 1., r + .5, far * .5) * step(-.8, q.a) * hq; s += q.rgb * k; w += k; } float na = sat(max(nw / (float(N) * .30), smoothstep(.6, 2., -c.a))); vec3 o = s / w; if (nw > 0.) o = mix(o, nr / nw, na); oC = vec4(o, max(smoothstep(.7, 2.2, cc), na)); }`;
export const FS_TILE = FRAME + /* glsl */`in vec2 uv; layout(location=0) out vec2 oC; uniform sampler2D tCoc; void main() { vec2 p = 1. / vec2(textureSize(tCoc, 0)), m = vec2(0); for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { float a = texture(tCoc, uv + (vec2(x, y) * 2. - 3.) * p).a; m = max(m, vec2(a, -a)); } oC = m; }`;
export const FS_WIDEN = FRAME + /* glsl */`in vec2 uv; layout(location=0) out vec2 oC; uniform sampler2D tA; void main() { vec2 p = 1. / vec2(textureSize(tA, 0)), m = texture(tA, uv).rg; for (int y = -3; y <= 3; y++) for (int x = -3; x <= 3; x++) { vec2 a = texture(tA, uv + vec2(x, y) * p).rg, r = a * .5 + 6. - (length(vec2(x, y)) - .7) * 8.; m = max(m, a * step(6., r)); } oC = m; }`;
export const FS_FILL = FRAME + /* glsl */`in vec2 uv; layout(location=0) out vec4 oC; uniform sampler2D tA; void main() { vec2 p = 1. / vec2(textureSize(tA, 0)); vec4 s = vec4(0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec4 q = texture(tA, uv + vec2(x, y) * p); s += vec4(q.rgb / (1. + lum(q.rgb)), q.a); } s /= 9.; oC = vec4(s.rgb / max(1. - lum(s.rgb), .02), s.a); }`;
export const FS_DOWN = FRAME + /* glsl */`in vec2 uv; layout(location=0) out vec4 oC; uniform sampler2D tA; uniform float uFirst; void main() { vec2 p = 1. / vec2(textureSize(tA, 0)); vec3 s = vec3(0); float w = 0.; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec3 c = texture(tA, uv + vec2(x, y) * p * 1.4).rgb; float k = (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.); if (uFirst > .5) { k /= 1. + lum(c); } s += c * k; w += k; } s /= w; oC = vec4(s, 1.); }`;
export const FS_UP = FRAME + /* glsl */`in vec2 uv; layout(location=0) out vec4 oC; uniform sampler2D tA; uniform float uK; void main() { vec2 p = 1. / vec2(textureSize(tA, 0)); vec3 s = vec3(0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += texture(tA, uv + vec2(x, y) * p).rgb * (x == 0 ? 2. : 1.) * (y == 0 ? 2. : 1.) / 16.; oC = vec4(s * uK, 1.); }`;
export const FS_FINAL = FRAME + /* glsl */`in vec2 uv; out vec4 oC; uniform sampler2D tCur, tBok, tCoc, tGlow; uniform sampler3D tLut; uniform vec4 uG; 
uniform sampler2D tVel; vec3 pick(vec2 u) { vec3 c = min(texture(tCur, u).rgb, 60.); vec4 q = texture(tCoc, u), b = texture(tBok, u); c = mix(c, q.rgb, smoothstep(1.5, 5., length(texture(tVel, u).rg * res.xy) * uG.w)); return mix(c, b.rgb, b.a); }
void main() { vec2 n = vec2(textureSize(tCur, 0)); vec3 c = pick(uv); vec2 v = (uv - .5) * 2.; if (uG.y > 0.) { vec2 p = 1. / n; vec3 b = (pick(uv + vec2(p.x, 0)) + pick(uv - vec2(p.x, 0)) + pick(uv + vec2(0, p.y)) + pick(uv - vec2(0, p.y))) * .25; float k = uG.y * (1. - texture(tBok, uv).a) / (1. + 2. * lum(abs(c - b)) / (lum(b) + .02)); c = max(c + (c - b) * k, min(c, b) * .7); }
  c += texture(tGlow, uv).rgb * .035; c *= exp2(uG.x); float r2 = dot(v, v); vec3 e = clamp((log2(max(c, 0.) + exp2(-10.)) + 10.) / 16.5, 0., 1.); vec3 o = texture(tLut, (e * 47. + .5) / 48.).rgb; vec3 l = pow(o, vec3(2.2)) * exp2(.05); l *= 1. - .15 * pow(clamp(r2 - .3, 0., 2.), 1.1); o = pow(clamp(l, 0., 1.), vec3(1. / 2.2)); o += .15 * (o * o * (3. - 2. * o) - o); float m = (o.r + o.g + o.b) / 3.; o = m + (o - m) * 1.06; o *= vec3(1.01, 1., .978);
  vec2 q = gl_FragCoord.xy; float g = fract(sin(dot(q + fract(tm.z * .137) * 91.7, vec2(12.9898, 78.233))) * 43758.5453) + fract(sin(dot(q + fract(tm.z * .291) * 37.1, vec2(39.346, 11.135))) * 24634.6345) - 1.; o += g * .010 * (1. - .6 * m); oC = vec4(clamp(o * uG.z, 0., 1.), 1.); }`;

// pollen adrift, bright where it crosses the sun; always round the lens, wrapping as it moves
export const VS_MOTE = FRAME + /* glsl */`uniform vec4 uMo, uF; uniform sampler2D tS2, tAO; out vec2 vQ; out vec3 vK; flat out float vR;
void main() { int i = gl_InstanceID; vec3 h = fract(sin(vec3(i) * vec3(12.9898, 39.3467, 73.1561) + 1.7) * 43758.5453), k = fract(h.zxy * 57.31 + .37); const float B = 1.7; float t = tm.x; vec3 p = h * B + vec3(.05, .11, -.035) * t * (.4 + k) * .5 + vec3(sin(t * .6 + h.y * 20.), cos(t * .5 + h.z * 20.), sin(t * .7 + h.x * 20.)) * .035; p = mod(p - cam.xyz + B * .5, B) - B * .5 + cam.xyz;
  vec3 e = p - bee.xyz; float l = max(length(e), .01); p += e / l * .035 * smoothstep(.16, .02, l) * bee.w; e = p - wake.xyz; l = max(length(e), .01); p += cross(e / l, vec3(0, 0, 1)) * .05 * smoothstep(.22, .03, l) * wake.w * sin(t * 5. + h.x * 6.);
  vec3 d = p - cam.xyz; vec4 c = cVP * vec4(p, 1.); float z = c.w; vQ = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; gl_Position = vec4(2., 2., 2., 1.); vK = vec3(0); vR = 1.; if (z < .04) return;
  vec2 u = c.xy / z * .5 + .5; float open = smoothstep(-.004, .012, textureLod(tAO, u, 0.).g - z); vec3 s = (L2 * vec4(p, 1.)).xyz * .5 + .5; float lit = step(s.z - .02 / s2.z, textureLod(tS2, s.xy, 0.).r), r = mix(.00012, .00034, k.x * k.x);
  float g = r / z * uMo.z, b = min(abs(uF.x * (1. - uF.y / z)), uF.z), R = sqrt(g * g + b * b + .7), cs = dot(normalize(d), sunD.xyz), ph = .22 + .9 * pow(max(cs, 0.), 4.) + .5 * pow(max(cs, 0.), 40.), a = min(1., (g * g + .12) / (R * R) * 30.);
  a *= open * smoothstep(.04, .10, z) * smoothstep(B * .5, B * .32, max(abs(d.x), max(abs(d.y), abs(d.z)))) * step(-2.15, p.x) * step(p.x, 3.55) * step(-4.1, p.y) * step(p.y, 20.9); vK = vec3(1., .85, .55) * (lit * ph * 1.35 + .02) * a * uMo.w; if (max(vK.r, 0.) < .004) return; vR = R; gl_Position = vec4(c.xy / z + vQ * (R + 1.) * 2. / uMo.xy, 0., 1.); }`;
export const FS_MOTE = FRAME + /* glsl */`in vec2 vQ; in vec3 vK; flat in float vR; layout(location=0) out vec4 oC; void main() { float l = length(vQ) * (vR + 1.); oC = vec4(vK * smoothstep(vR + 1., max(vR - 1., 0.), l), 1.); }`;

import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { REFRACT } from '../world/weatherU.js';

// Render pipeline:
//   ScenePass  – renders the scene (MSAA, HDR, depth) for one or two cameras,
//                shades where things meet (ambient occlusion from the depth
//                buffer: the dark under a leaf, in a bloom's cup, where a stem
//                enters the soil), applies a gather-based bokeh depth of field,
//                and cross-dissolves between shots when needed.
//   Bloom      – restrained; only true highlights (emissive > 1) bloom.
//   LensPass   – (interactive modes) a tiny light meter for eye adaptation
//                (dims over-bright frames, never brightens), and anamorphic
//                streaks and a warm halation round the brightest lights.
//   GradePass  – exposure, split-tone grade, ACES tone map, vignette, fade,
//                fine grain, sRGB output.

const DOF_FRAG = /* glsl */ `
  #include <packing>
  uniform sampler2D tColorA, tDepthA, tColorB, tDepthB;
  uniform vec2 uTexel;
  uniform float uNearA, uFarA, uFocusA, uApertureA;
  uniform float uNearB, uFarB, uFocusB, uApertureB;
  uniform float uMaxBlur, uMix;
  uniform int uSteps;
  varying vec2 vUv;
  const float GOLDEN = 2.39996323;

  float viewDist(sampler2D d, vec2 uv, float n, float f) {
    float z = texture2D(d, uv).x;
    return -perspectiveDepthToViewZ(z, n, f);
  }
  float blurSize(float dist, float focus, float ap) {
    return clamp(abs(1.0 - focus / max(dist, 1e-3)) * ap, 0.0, uMaxBlur);
  }
  vec3 bokeh(sampler2D col, sampler2D dep, float n, float f, float focus, float ap) {
    vec3 center = min(texture2D(col, vUv).rgb, vec3(14.0));
    float cd = viewDist(dep, vUv, n, f);
    float cs = blurSize(cd, focus, ap);
    if (ap < 0.01 || any(isnan(center))) return any(isnan(center)) ? vec3(0.0) : center;
    vec3 acc = center;
    float tot = 1.0;
    float radius = 0.6;
    float ang = 0.0;
    for (int i = 0; i < 160; i++) {
      if (i >= uSteps || radius >= uMaxBlur) break;
      vec2 tc = vUv + vec2(cos(ang), sin(ang)) * uTexel * radius;
      vec3 sc = min(texture2D(col, tc).rgb, vec3(14.0));
      float sd = viewDist(dep, tc, n, f);
      float ss = blurSize(sd, focus, ap);
      if (sd > cd) ss = clamp(ss, 0.0, cs * 2.0);
      float m = smoothstep(radius - 0.5, radius + 0.5, ss);
      // highlights bloom into soft discs (cheap bokeh weighting)
      float lum = dot(sc, vec3(0.299, 0.587, 0.114));
      float w = 1.0 + smoothstep(1.5, 8.0, lum) * 0.6 * m;
      acc += mix(acc / tot, sc, m) * w;
      tot += w;
      radius += 1.0 / radius * 1.6;
      ang += GOLDEN;
    }
    return acc / tot;
  }
  void main() {
    vec3 a = bokeh(tColorA, tDepthA, uNearA, uFarA, uFocusA, uApertureA);
    if (uMix > 0.001) {
      vec3 b = bokeh(tColorB, tDepthB, uNearB, uFarB, uFocusB, uApertureB);
      a = mix(a, b, uMix);
    }
    gl_FragColor = vec4(a, 1.0);
  }
`;

// ---- ambient occlusion ----------------------------------------------------------------
// The sky's light does not reach into a cup of petals or under a leaf lying on
// the soil; without that shade everything looks set down on the scene rather
// than standing in it. Measured from the depth buffer alone, at half size:
// each pixel looks round itself in a spiral (the scalable ambient obscurance
// estimator: McGuire et al. 2012), over a radius in the world that never
// exceeds a tenth of the frame's height, so a macro shot of the escapement and
// a wide one of the house are both shaded at their own scale. The spiral turns
// from pixel to pixel in a 4x4 pattern, which the blur (4x4, stopping at depth
// edges) removes; the result multiplies the frame before the depth of field,
// sparing what glows.
const AO_FRAG = /* glsl */ `
  #include <packing>
  uniform sampler2D tDepth;
  uniform vec2 uTan; // tan(fov/2) * (aspect, 1)
  uniform float uNear, uFar, uRadius, uStrength;
  uniform vec2 uTexel; // of the depth buffer
  varying vec2 vUv;
  const int TAPS = AO_TAPS;
  const float TURNS = 5.0;
  // (the depth is read at the centre of one of its own texels, and the point placed there:
  // a half-size pixel's centre is a corner of four, where the nearest one is anyone's guess,
  // a different guess on either side of the frame's middle, and the shade comes out in
  // bands and dots. The quarter texel makes it always the same one of the four.)
  vec2 snap(vec2 uv) { return (floor(uv / uTexel - 0.25) + 0.5) * uTexel; }
  vec3 viewPos(vec2 uv) {
    uv = snap(uv);
    float vz = perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar);
    return vec3((uv * 2.0 - 1.0) * uTan * -vz, vz);
  }
  void main() {
    float d = texture2D(tDepth, snap(vUv)).x;
    if (d >= 0.99999) { gl_FragColor = vec4(1.0); return; }
    vec3 P = viewPos(vUv);
    float dist = -P.z;
    // the surface's normal from its neighbours (the nearer in depth of each pair, so edges stay edges)
    vec3 xa = viewPos(vUv + vec2(uTexel.x, 0.0)) - P, xb = P - viewPos(vUv - vec2(uTexel.x, 0.0));
    vec3 ya = viewPos(vUv + vec2(0.0, uTexel.y)) - P, yb = P - viewPos(vUv - vec2(0.0, uTexel.y));
    vec3 n = normalize(cross(abs(xa.z) < abs(xb.z) ? xa : xb, abs(ya.z) < abs(yb.z) ? ya : yb));
    // the radius: in the world, but never more than a tenth of the frame's height
    float R = min(uRadius, 0.2 * uTan.y * dist);
    vec2 rUv = R / (2.0 * uTan * dist);
    // 4x4 turn of the spiral
    vec2 pc = mod(floor(gl_FragCoord.xy), 4.0);
    float turn = fract((pc.x * 0.25 + pc.y * 0.0625) + mod(pc.x + pc.y, 2.0) * 0.5) * 6.2831853;
    float bias = 0.02 * R + 0.0015 * dist;
    float R2 = R * R, sum = 0.0;
    for (int i = 0; i < TAPS; i++) {
      float a = (float(i) + 0.5) / float(TAPS);
      float ang = a * TURNS * 6.2831853 + turn;
      vec3 v = viewPos(vUv + vec2(cos(ang), sin(ang)) * rUv * a) - P;
      float vv = dot(v, v);
      float f = max(R2 - vv, 0.0);
      sum += f * f * f * max((dot(v, n) - bias) / (vv + 0.0001 * R2), 0.0);
    }
    // (gentler in a macro shot, where the radius is the frame's and not the world's: a petal
    // an arm's length behind another is not in its shade)
    float ao = max(0.0, 1.0 - sum * 5.0 / (R2 * R2 * R2 * float(TAPS)) * uStrength * mix(0.55, 1.0, clamp(R / uRadius, 0.0, 1.0)));
    // (far off the shade is smaller than a pixel, and haze fills it in)
    ao = mix(ao, 1.0, smoothstep(500.0, 1100.0, dist));
    gl_FragColor = vec4(ao, 0.0, 0.0, 1.0);
  }
`;
const AO_BLUR_FRAG = /* glsl */ `
  #include <packing>
  uniform sampler2D tAO, tDepth;
  uniform vec2 uTexel; // of the half-size shade
  uniform vec2 uDepthTexel;
  uniform float uNear, uFar;
  varying vec2 vUv;
  float viewDist(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, (floor(uv / uDepthTexel - 0.25) + 0.5) * uDepthTexel).x, uNear, uFar); }
  void main() {
    float cd = viewDist(vUv);
    float acc = 0.0, tot = 0.0;
    for (int j = 0; j < 4; j++) for (int i = 0; i < 4; i++) {
      vec2 uv = vUv + (vec2(float(i), float(j)) - 1.5) * uTexel;
      float w = max(0.0, 1.0 - abs(viewDist(uv) - cd) / (0.04 * cd + 0.02));
      acc += texture2D(tAO, uv).r * w;
      tot += w;
    }
    gl_FragColor = vec4(tot > 0.0 ? acc / tot : texture2D(tAO, vUv).r, 0.0, 0.0, 1.0);
  }
`;
const AO_APPLY_FRAG = /* glsl */ `
  #include <packing>
  uniform sampler2D tColor, tAO, tDepth;
  uniform vec3 uTint;
  uniform vec2 uTexel, uAoTexel; // of the frame, of the half-size shade
  uniform float uNear, uFar;
  varying vec2 vUv;
  float viewDist(vec2 uv) { return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, uNear, uFar); }
  void main() {
    vec3 c = texture2D(tColor, vUv).rgb;
    // the half-size shade, brought up to the frame's size from the four nearest of its
    // pixels that lie at this pixel's depth: read straight across a petal's edge, the dark
    // behind it bleeds onto the rim in a sawtooth
    float cd = viewDist(vUv);
    vec2 p = vUv / uAoTexel - 0.5, i0 = floor(p), f = p - i0;
    float acc = 0.0, tot = 0.0;
    for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) {
      vec2 q = (i0 + vec2(float(i), float(j)) + 0.5) * uAoTexel;
      float d = viewDist((floor(q / uTexel - 0.25) + 0.5) * uTexel);
      float w = (i == 0 ? 1.0 - f.x : f.x) * (j == 0 ? 1.0 - f.y : f.y) * max(0.002, 1.0 - abs(d - cd) / (0.03 * cd + 0.02));
      acc += texture2D(tAO, q).r * w;
      tot += w;
    }
    float ao = acc / tot;
    // what glows is not shaded (a lamp in a lantern's cage, an anther in a cup)
    float lum = dot(min(c, vec3(14.0)), vec3(0.2126, 0.7152, 0.0722));
    ao = mix(ao, 1.0, smoothstep(1.2, 5.0, lum));
    // (shade is never black: what light is left in a hollow has bounced off its walls, and is warm)
    gl_FragColor = vec4(c * mix(uTint, vec3(1.0), ao), 1.0);
  }
`;

const RAY_TINT = new THREE.Color('#ffd6a0');
const VERT = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

function makeTarget(w, h, samples) {
  const depthTexture = new THREE.DepthTexture(w, h);
  depthTexture.type = THREE.FloatType;
  const rt = new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
    samples,
    depthTexture,
    depthBuffer: true,
  });
  return rt;
}

class ScenePass extends Pass {
  constructor(scene, w, h, quality) {
    super();
    this.scene = scene;
    this.quality = quality;
    this.rtA = makeTarget(w, h, quality.msaa);
    this.rtB = makeTarget(w, h, quality.msaa);
    this.material = new THREE.ShaderMaterial({
      uniforms: {
        tColorA: { value: this.rtA.texture },
        tDepthA: { value: this.rtA.depthTexture },
        tColorB: { value: this.rtB.texture },
        tDepthB: { value: this.rtB.depthTexture },
        uTexel: { value: new THREE.Vector2(1 / w, 1 / h) },
        uNearA: { value: 0.1 }, uFarA: { value: 1000 }, uFocusA: { value: 10 }, uApertureA: { value: 0 },
        uNearB: { value: 0.1 }, uFarB: { value: 1000 }, uFocusB: { value: 10 }, uApertureB: { value: 0 },
        uMaxBlur: { value: 20 },
        uMix: { value: 0 },
        uSteps: { value: quality.dofSteps },
      },
      vertexShader: VERT,
      fragmentShader: DOF_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    this.fsQuad = new FullScreenQuad(this.material);
    this.shotA = null;
    this.shotB = null;
    this.mix = 0;
    this.height = h;
    this.width = w;
    // ambient occlusion (not on the low tier: phones keep their frame rate)
    this.aoStrength = 1.25;
    if (quality.tier !== 'low') {
      const mk = (frag, uniforms, defines = {}) => new THREE.ShaderMaterial({ uniforms, defines, vertexShader: VERT, fragmentShader: frag, depthTest: false, depthWrite: false });
      const hw = Math.max(2, w >> 1), hh = Math.max(2, h >> 1);
      const small = () => new THREE.WebGLRenderTarget(hw, hh, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
      const lit = () => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
      this.ao = {
        raw: small(), blur: small(), litA: lit(), litB: null, lit,
        mat: mk(AO_FRAG, { tDepth: { value: null }, uTan: { value: new THREE.Vector2(1, 1) }, uNear: { value: 0.1 }, uFar: { value: 1000 }, uRadius: { value: 9 }, uStrength: { value: 1 }, uTexel: { value: new THREE.Vector2(1 / w, 1 / h) } }, { AO_TAPS: quality.tier === 'high' ? 12 : 8 }),
        blurMat: mk(AO_BLUR_FRAG, { tAO: { value: null }, tDepth: { value: null }, uTexel: { value: new THREE.Vector2(1 / hw, 1 / hh) }, uDepthTexel: { value: new THREE.Vector2(1 / w, 1 / h) }, uNear: { value: 0.1 }, uFar: { value: 1000 } }),
        applyMat: mk(AO_APPLY_FRAG, { tColor: { value: null }, tAO: { value: null }, tDepth: { value: null }, uTint: { value: new THREE.Color(0.24, 0.195, 0.16) }, uTexel: { value: new THREE.Vector2(1 / w, 1 / h) }, uAoTexel: { value: new THREE.Vector2(1 / hw, 1 / hh) }, uNear: { value: 0.1 }, uFar: { value: 1000 } }),
        quad: new FullScreenQuad(null),
      };
      this.material.uniforms.tColorA.value = this.ao.litA.texture;
    }
  }
  setSize(w, h) {
    this.rtA.setSize(w, h);
    this.rtB.setSize(w, h);
    this.material.uniforms.uTexel.value.set(1 / w, 1 / h);
    this.height = h;
    this.width = w;
    if (this.ao) {
      const hw = Math.max(2, w >> 1), hh = Math.max(2, h >> 1);
      this.ao.raw.setSize(hw, hh);
      this.ao.blur.setSize(hw, hh);
      this.ao.litA.setSize(w, h);
      this.ao.litB?.setSize(w, h);
      this.ao.mat.uniforms.uTexel.value.set(1 / w, 1 / h);
      this.ao.blurMat.uniforms.uTexel.value.set(1 / hw, 1 / hh);
      this.ao.blurMat.uniforms.uDepthTexel.value.set(1 / w, 1 / h);
      this.ao.applyMat.uniforms.uTexel.value.set(1 / w, 1 / h);
      this.ao.applyMat.uniforms.uAoTexel.value.set(1 / hw, 1 / hh);
    }
  }
  // shade the frame in `rt` where things meet, into `out` (which the depth of field then reads)
  shade(renderer, camera, rt, out) {
    const ao = this.ao, q = ao.quad;
    const tan = Math.tan((camera.fov * Math.PI) / 360);
    let u = ao.mat.uniforms;
    u.tDepth.value = rt.depthTexture;
    u.uTan.value.set(tan * camera.aspect, tan);
    u.uNear.value = camera.near;
    u.uFar.value = camera.far;
    u.uStrength.value = this.aoStrength;
    q.material = ao.mat;
    renderer.setRenderTarget(ao.raw);
    q.render(renderer);
    u = ao.blurMat.uniforms;
    u.tAO.value = ao.raw.texture;
    u.tDepth.value = rt.depthTexture;
    u.uNear.value = camera.near;
    u.uFar.value = camera.far;
    q.material = ao.blurMat;
    renderer.setRenderTarget(ao.blur);
    q.render(renderer);
    u = ao.applyMat.uniforms;
    u.tColor.value = rt.texture;
    u.tAO.value = ao.blur.texture;
    u.tDepth.value = rt.depthTexture;
    u.uNear.value = camera.near;
    u.uFar.value = camera.far;
    q.material = ao.applyMat;
    renderer.setRenderTarget(out);
    q.render(renderer);
  }
  // view: { camera, focus, aperture } – aperture is blur in px at 1080p for a
  // subject at infinity; scaled to the actual render height.
  setViews(a, b = null, mix = 0) {
    this.shotA = a;
    this.shotB = b;
    this.mix = b ? mix : 0;
  }
  render(renderer, writeBuffer) {
    const u = this.material.uniforms;
    const scale = this.height / 1080;
    u.uMaxBlur.value = Math.max(2, 26 * scale);
    const draw = (view, rt, suffix) => {
      renderer.setRenderTarget(rt);
      renderer.clear();
      renderer.render(this.scene, view.camera);
      if (this.ao) {
        if (suffix === 'B' && !this.ao.litB) { this.ao.litB = this.ao.lit(); this.ao.litB.setSize(this.width, this.height); u.tColorB.value = this.ao.litB.texture; }
        this.shade(renderer, view.camera, rt, suffix === 'A' ? this.ao.litA : this.ao.litB);
      }
      u['uNear' + suffix].value = view.camera.near;
      u['uFar' + suffix].value = view.camera.far;
      u['uFocus' + suffix].value = view.focus;
      u['uAperture' + suffix].value = this.quality.dof ? view.aperture * scale : 0;
    };
    if (this.shotA.before) this.shotA.before();
    draw(this.shotA, this.rtA, 'A');
    if (this.shotB && this.mix > 0.001) {
      if (this.shotB.before) this.shotB.before();
      draw(this.shotB, this.rtB, 'B');
      if (this.shotA.before) this.shotA.before();
    }
    u.uMix.value = this.mix;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.fsQuad.render(renderer);
  }
}

// Screen-space light shafts: sky visible through the glazing (depth = far)
// is marched toward the sun's screen position; iron ribs and plants occlude.
const RAYS_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse, tDepth;
  uniform vec2 uSun;
  uniform float uIntensity, uDecay, uDensity, uSunVisible;
  uniform vec3 uTint;
  varying vec2 vUv;
  float skyMask(vec2 uv) {
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return 0.0;
    float d = texture2D(tDepth, uv).x;
    vec3 c = min(texture2D(tDiffuse, uv).rgb, vec3(8.0));
    float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
    float near = exp(-length((uv - uSun) * vec2(1.6, 1.0)) * 1.6);
    return step(0.99999, d) * smoothstep(0.2, 1.4, lum) * near;
  }
  void main() {
    vec3 base = texture2D(tDiffuse, vUv).rgb;
    if (uIntensity <= 0.001) { gl_FragColor = vec4(base, 1.0); return; }
    vec2 delta = (vUv - uSun) * uDensity / 56.0;
    vec2 uv = vUv;
    float illum = 1.0, acc = 0.0;
    float jitter = fract(sin(dot(vUv, vec2(12.9898, 78.233))) * 43758.5453);
    uv -= delta * jitter;
    for (int i = 0; i < 56; i++) {
      uv -= delta;
      acc += skyMask(uv) * illum;
      illum *= uDecay;
    }
    acc /= 56.0;
    gl_FragColor = vec4(base + uTint * acc * uIntensity, 1.0);
  }
`;

const GRADE_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse, tStreak, tHalo;
  uniform float uExposure, uFade, uVignette, uGrain, uTime, uSat, uWarm, uShadowAmt, uGrainLum, uStreakK, uHaloK;
  uniform vec3 uShadowTint, uHighTint, uStreakTint, uHaloTint;
  uniform vec2 uRes;
  varying vec2 vUv;
  vec3 aces(vec3 x) {
    // Hill / Narkowicz fitted ACES (RRT+ODT)
    const mat3 inM = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
    const mat3 outM = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
    x = inM * x;
    vec3 a = x * (x + 0.0245786) - 0.000090537;
    vec3 b = x * (0.983729 * x + 0.4329510) + 0.238081;
    return clamp(outM * (a / b), 0.0, 1.0);
  }
  vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main() {
    vec2 uv = vUv;
    // whisper of lateral chromatic aberration toward the frame edges
    vec2 dc = uv - 0.5;
    float ca = dot(dc, dc) * 0.0035;
    vec3 col;
    col.r = texture2D(tDiffuse, uv - dc * ca).r;
    col.g = texture2D(tDiffuse, uv).g;
    col.b = texture2D(tDiffuse, uv + dc * ca).b;
    col *= uExposure;
    // the lens: streaks and halation round the brightest lights (interactive modes; 0 otherwise)
    if (uStreakK > 0.0) col += texture2D(tStreak, uv).rgb * uStreakTint * uStreakK;
    if (uHaloK > 0.0) col += texture2D(tHalo, uv).rgb * uHaloTint * uHaloK;
    // split-tone grade in scene-linear: teal in the shadows, gold in highlights
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    float sh = 1.0 - smoothstep(0.0, 0.35, lum);
    float hi = smoothstep(0.4, 2.5, lum);
    col *= mix(vec3(1.0), uShadowTint, sh * uShadowAmt);
    col *= mix(vec3(1.0), uHighTint, hi * 0.5);
    col = mix(vec3(lum), col, uSat);
    vec3 mapped = aces(col);
    // vignette (in display space)
    float v = smoothstep(0.95, 0.25, length(dc * vec2(uRes.x / uRes.y, 1.0)) * 0.9);
    mapped *= mix(1.0, v, uVignette);
    mapped *= (1.0 - uFade);
    vec3 outc = toSRGB(mapped);
    // fine animated grain, stronger in the mids
    float g = hash(uv * uRes + fract(uTime * 7.31) * 100.0) - 0.5;
    outc += g * uGrain * (0.4 + 0.6 * (1.0 - abs(min(lum, uGrainLum) - 0.5)));
    gl_FragColor = vec4(outc, 1.0);
  }
`;


// ---- the lens -----------------------------------------------------------------------
// Eye adaptation: an 8x8 light meter (the log-average luminance of each cell's
// 36 taps of the frame, scene-linear, before exposure) is read back without a
// stall and averaged with a centre weighting. Exposure is only ever lowered:
// past a threshold it eases down so a copper bloom lit by the low sun, or a lamp
// filling the frame, keeps its detail; frames already in range are untouched.
// Streaks and halation: the lights above a threshold are gathered at a quarter
// of the resolution, stretched sideways with three dilated blurs (the
// anamorphic streak) and softened both ways (the warm halation), and added in
// the grade. The film never runs this (its exposure and look are exact).
const METER_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  varying vec2 vUv;
  void main() {
    vec2 cell = floor(vUv * 8.0);
    float acc = 0.0;
    for (int j = 0; j < 6; j++) for (int i = 0; i < 6; i++) {
      vec2 uv = (cell + (vec2(float(i), float(j)) + 0.5) / 6.0) / 8.0;
      vec3 c = min(texture2D(tDiffuse, uv).rgb, vec3(8.0));
      acc += log2(max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1e-4));
    }
    float v = clamp((acc / 36.0 + 10.0) / 14.0, 0.0, 1.0) * 65535.0; // -10 .. +4 stops in 16 bits
    float hi = floor(v / 256.0);
    gl_FragColor = vec4(hi / 255.0, (v - hi * 256.0) / 255.0, 0.0, 1.0);
  }
`;
const COPY_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  varying vec2 vUv;
  void main() { gl_FragColor = vec4( texture2D( tDiffuse, vUv ).rgb, 1.0 ); }
`;
const BRIGHT_FRAG = /* glsl */ `
  uniform sampler2D tDiffuse;
  uniform vec2 uTexel;
  uniform float uExposure, uThr;
  varying vec2 vUv;
  void main() {
    vec3 acc = vec3(0.0);
    for (int j = -1; j <= 1; j += 2) for (int i = -1; i <= 1; i += 2) acc += min(texture2D(tDiffuse, vUv + vec2(float(i), float(j)) * uTexel * 1.5).rgb, vec3(10.0));
    vec3 c = acc * 0.25 * uExposure;
    float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
    gl_FragColor = vec4(c * smoothstep(uThr, uThr * 3.0, l), 1.0);
  }
`;
const BLUR_FRAG = /* glsl */ `
  uniform sampler2D tSrc;
  uniform vec2 uStep;
  varying vec2 vUv;
  void main() {
    vec3 acc = texture2D(tSrc, vUv).rgb;
    float norm = 1.0;
    for (int i = 1; i <= 4; i++) {
      float w = exp(-float(i * i) * 0.14);
      acc += (texture2D(tSrc, vUv + uStep * float(i)).rgb + texture2D(tSrc, vUv - uStep * float(i)).rgb) * w;
      norm += 2.0 * w;
    }
    gl_FragColor = vec4(acc / norm, 1.0);
  }
`;

class LensPass extends Pass {
  constructor(w, h, quality, renderer) {
    super();
    this.needsSwap = false; // reads the frame, writes only its own small targets
    this.renderer = renderer;
    this.streaks = quality.tier !== 'low';
    this.sync = false; // capture tools: read the meter back at once
    this.k = 1; // exposure compensation (1 = none)
    this.logL = -3; // the meter's centre-weighted log2 luminance (scene-linear, before exposure)
    this.target = 1;
    this.meterBuf = new Uint8Array(8 * 8 * 4);
    this.pending = false;
    this.frame = 0;
    // (a centre-weighted mean: the middle of the frame is what is being looked at)
    this.wts = new Float32Array(64);
    let tot = 0;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const d2 = (i - 3.5) ** 2 + (j - 3.5) ** 2; const w0 = Math.exp(-d2 / (2 * 2.6 * 2.6)); this.wts[j * 8 + i] = w0; tot += w0; }
    for (let i = 0; i < 64; i++) this.wts[i] /= tot;
    this.meterRT = new THREE.WebGLRenderTarget(8, 8, { type: THREE.UnsignedByteType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const mk = (frag, uniforms) => new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: frag, depthTest: false, depthWrite: false });
    this.meterMat = mk(METER_FRAG, { tDiffuse: { value: null } });
    this.brightMat = mk(BRIGHT_FRAG, { tDiffuse: { value: null }, uTexel: { value: new THREE.Vector2(1 / w, 1 / h) }, uExposure: { value: 1 }, uThr: { value: 1.1 } });
    this.blurMat = mk(BLUR_FRAG, { tSrc: { value: null }, uStep: { value: new THREE.Vector2() } });
    // the frame, kept at half the size for the raindrops on the glass to refract (while it rains)
    this.copyMat = mk(COPY_FRAG, { tDiffuse: { value: null } });
    this.prev = new THREE.WebGLRenderTarget(Math.max(2, w >> 1), Math.max(2, h >> 1), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    this.copyPrev = false;
    this.prevValid = false;
    this.quad = new FullScreenQuad(this.meterMat);
    const opts = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.A = new THREE.WebGLRenderTarget(Math.max(2, w >> 2), Math.max(2, h >> 2), opts);
    this.B = this.A.clone();
    this.C = this.A.clone();
    this.streakTex = this.B.texture; // (the grade samples these)
    this.haloTex = this.A.texture;
    this.exposure = 1; // the exposure the streaks are gathered at (set by the pipeline)
    this.thr = 1.1;
    this.streakOn = false;
    this.w = w;
    this.h = h;
  }

  setSize(w, h) {
    this.w = w; this.h = h;
    this.brightMat.uniforms.uTexel.value.set(1 / w, 1 / h);
    for (const t of [this.A, this.B, this.C]) t.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2));
    this.prev.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
    this.prevValid = false;
  }

  // advance the adaptation: lower the exposure toward `target` quickly (the pupil closes),
  // raise it back slowly; dt 0 (photo, capture) jumps to the target
  adapt(dt, exposure, look) {
    const lx = this.logL + Math.log2(Math.max(exposure, 1e-3)); // log2 of the frame's luminance as it will be exposed
    const T = look.autoThreshold ?? -2.3; // (stops: about 0.2 of white: above this, ease down)
    const over = Math.max(0, lx - T);
    this.target = Math.max(look.autoMin ?? 0.5, Math.pow(2, -over * (look.autoGain ?? 0.6)));
    if (dt <= 0) { this.k = this.target; return; }
    const tau = this.target < this.k ? 0.6 : 1.9;
    this.k += (this.target - this.k) * (1 - Math.exp(-dt / tau));
  }

  _decode() {
    const b = this.meterBuf;
    let s = 0;
    for (let i = 0; i < 64; i++) s += this.wts[i] * (b[i * 4] * 256 + b[i * 4 + 1]);
    // (the packed value is v16/257 per channel step: R and G hold bytes of a 16-bit number)
    this.logL = (s / 65535) * 14 - 10;
  }

  render(renderer, writeBuffer, readBuffer) {
    const q = this.quad;
    // the meter, every other frame (a readback is in flight at most once)
    if (this.sync || (this.frame++ & 1) === 0) {
      this.meterMat.uniforms.tDiffuse.value = readBuffer.texture;
      q.material = this.meterMat;
      renderer.setRenderTarget(this.meterRT);
      q.render(renderer);
      if (this.sync) {
        renderer.readRenderTargetPixels(this.meterRT, 0, 0, 8, 8, this.meterBuf);
        this._decode();
      } else if (!this.pending) {
        this.pending = true;
        renderer.readRenderTargetPixelsAsync(this.meterRT, 0, 0, 8, 8, this.meterBuf).then(() => { this._decode(); this.pending = false; }, () => { this.pending = false; });
      }
    }
    // the frame, for the drops on the glass to refract next frame
    if (this.copyPrev) {
      this.copyMat.uniforms.tDiffuse.value = readBuffer.texture;
      q.material = this.copyMat;
      renderer.setRenderTarget(this.prev);
      q.render(renderer);
      this.prevValid = true;
    } else this.prevValid = false;
    if (!this.streakOn || !this.streaks) return;
    // lights above the threshold, at a quarter of the resolution
    const bm = this.brightMat;
    bm.uniforms.tDiffuse.value = readBuffer.texture;
    bm.uniforms.uExposure.value = this.exposure;
    bm.uniforms.uThr.value = this.thr;
    q.material = bm;
    renderer.setRenderTarget(this.A);
    q.render(renderer);
    // the anamorphic streak: three dilated horizontal blurs (A -> B -> C -> B)
    const bl = this.blurMat;
    q.material = bl;
    const pass = (src, dst, dx, dy) => {
      bl.uniforms.tSrc.value = src.texture;
      bl.uniforms.uStep.value.set(dx / src.width, dy / src.height);
      renderer.setRenderTarget(dst);
      q.render(renderer);
    };
    pass(this.A, this.B, 1, 0);
    pass(this.B, this.C, 4, 0);
    pass(this.C, this.B, 16, 0);
    // the halation: soft both ways (A -> C -> A -> C -> A), the bright pass consumed
    pass(this.A, this.C, 3, 0);
    pass(this.C, this.A, 0, 3);
    pass(this.A, this.C, 9, 0);
    pass(this.C, this.A, 0, 9);
  }
}

export class Pipeline {
  constructor(renderer, scene, quality) {
    this.renderer = renderer;
    this.quality = quality;
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    this.composer = new EffectComposer(renderer);
    this.composer.setPixelRatio(1);
    this.composer.setSize(size.x, size.y);
    this.scenePass = new ScenePass(scene, size.x, size.y, quality);
    this.composer.addPass(this.scenePass);
    // light shafts through the glazing
    this.rays = new Pass();
    this.rays.material = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        tDepth: { value: this.scenePass.rtA.depthTexture },
        uSun: { value: new THREE.Vector2(0.5, 1.2) },
        uIntensity: { value: 0 },
        uDecay: { value: 0.975 },
        uDensity: { value: 0.85 },
        uSunVisible: { value: 1 },
        uTint: { value: new THREE.Color('#ffd6a0') },
      },
      vertexShader: VERT,
      fragmentShader: RAYS_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    this.rays.fsQuad = new FullScreenQuad(this.rays.material);
    this.rays.render = function (renderer, writeBuffer, readBuffer) {
      this.material.uniforms.tDiffuse.value = readBuffer.texture;
      renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
      this.fsQuad.render(renderer);
    };
    if (quality.tier !== 'low') this.composer.addPass(this.rays);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.32, 0.55, 1.15);
    if (quality.bloom) this.composer.addPass(this.bloom);
    // the lens: eye adaptation and streaks (interactive modes only: off for the film)
    this.lens = new LensPass(size.x, size.y, quality, renderer);
    this.lens.enabled = false;
    this.composer.addPass(this.lens);
    this.grade = new Pass();
    this.grade.material = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uExposure: { value: 1 },
        uFade: { value: 0 },
        uVignette: { value: 0.55 },
        uGrain: { value: 0.035 },
        uTime: { value: 0 },
        uSat: { value: 1.05 },
        uWarm: { value: 0 },
        uShadowAmt: { value: 0.6 },
        uGrainLum: { value: 1e6 }, // the interactive modes cap it: glowing petals stay smooth
        uShadowTint: { value: new THREE.Color('#7fb7c0') },
        uHighTint: { value: new THREE.Color('#ffe2b5') },
        tStreak: { value: null },
        tHalo: { value: null },
        uStreakK: { value: 0 },
        uHaloK: { value: 0 },
        uStreakTint: { value: new THREE.Color('#bfe6ea') },
        uHaloTint: { value: new THREE.Color('#ff9a4a') },
        uRes: { value: new THREE.Vector2(size.x, size.y) },
      },
      vertexShader: VERT,
      fragmentShader: GRADE_FRAG,
      depthTest: false,
      depthWrite: false,
    });
    this.grade.fsQuad = new FullScreenQuad(this.grade.material);
    this.grade.render = function (renderer, writeBuffer, readBuffer) {
      this.material.uniforms.tDiffuse.value = readBuffer.texture;
      renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
      this.fsQuad.render(renderer);
    };
    this.composer.addPass(this.grade);
  }

  setSize(w, h) {
    this.composer.setSize(w, h);
    this.scenePass.setSize(w, h);
    this.bloom.setSize(w / 2, h / 2);
    this.grade.material.uniforms.uRes.value.set(w, h);
    this.lens.setSize(w, h);
  }

  render(viewA, viewB, mix, look) {
    this.scenePass.setViews(viewA, viewB, mix);
    const u = this.grade.material.uniforms;
    // the lens (interactive modes): adapt the exposure to what the meter saw, add streaks and halation
    const lens = this.lens;
    lens.enabled = !!look.lens;
    let exposure = look.exposure;
    if (look.lens) {
      lens.adapt(look.dt ?? 0, look.exposure, look);
      if (look.autoExposure !== false) exposure *= lens.k;
    } else lens.k = 1;
    // (streaks belong to small lights in a wide frame: they fade as the frame is dimmed)
    const calm = Math.min(1, Math.max(0, (lens.k - 0.7) / 0.25));
    const sk = look.lens && lens.streaks ? (look.streak ?? 0) * calm : 0;
    lens.streakOn = sk > 0.001;
    lens.exposure = exposure;
    // (the drops on the glass refract the last frame while it rains)
    lens.copyPrev = !!look.lens && !!look.refract;
    REFRACT.tPrev.value = lens.prev.texture;
    REFRACT.uPrevOn.value = lens.copyPrev && lens.prevValid ? 1 : 0;
    REFRACT.uScreen.value.set(this.scenePass.rtA.width, this.scenePass.rtA.height);
    lens.thr = look.streakThr ?? 1.1;
    u.tStreak.value = lens.streakTex;
    u.tHalo.value = lens.haloTex;
    u.uStreakK.value = lens.streakOn ? sk : 0;
    u.uHaloK.value = lens.streakOn ? (look.halo ?? 0) * (0.35 + 0.65 * calm) : 0;
    u.uExposure.value = exposure;
    u.uFade.value = look.fade;
    u.uTime.value = look.time;
    u.uVignette.value = look.vignette ?? 0.55;
    u.uSat.value = look.saturation ?? 1.05;
    u.uShadowAmt.value = look.shadowTint ?? 0.5;
    u.uGrainLum.value = look.grainLum ?? 1e6;
    this.bloom.strength = look.bloom ?? 0.32;
    // light shafts: project the sun into screen space for camera A
    const ru = this.rays.material.uniforms;
    ru.uIntensity.value = 0;
    if ((look.godrays ?? 0) > 0.001 && look.sunDir) {
      const cam = viewA.camera;
      const p = cam.position.clone().addScaledVector(look.sunDir, -1000).project(cam);
      const inFront = cam.getWorldDirection(new THREE.Vector3()).dot(look.sunDir) < 0;
      // (look.rayNear: march only when the light is on or near the frame, as the moon's faint rays are)
      if (inFront && (!look.rayNear || (Math.abs(p.x) < look.rayNear && Math.abs(p.y) < look.rayNear))) {
        ru.uSun.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5);
        ru.uIntensity.value = look.godrays * 0.9;
      }
    }
    // (the interactive modes tint the rays: cool moon rays by night)
    ru.uTint.value.copy(look.rayTint ?? RAY_TINT);
    this.composer.render();
  }
}

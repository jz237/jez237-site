import * as THREE from 'three';
import {GTAOPass} from 'three/examples/jsm/postprocessing/GTAOPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
import {finished} from './Ahead';

/**
 * Photographic post-processing:
 * scene (MSAA, HDR) → GTAO → copy for glass refraction → glass layer (glass,
 * clouds, fog) → bloom → depth of field → exposure, ACES, vignette, grade, grain,
 * faint chromatic aberration.
 */
export interface PostSettings {
  ao: boolean; bloom: boolean; dof: boolean; bloomStrength: number;
  exposure: number; focus: number; aperture: number; maxBlur: number;
  /** How much darker the picture's edge is, and its film grain. */
  vignette: number; grain: number;
  /** 0..1: seen with eyes used to the dark, which tell fewer colours; no lamplight in the shadows. */
  night: number;
}

const dofShader = {
  uniforms: {
    tColor: {value: null as THREE.Texture | null},
    tDepth: {value: null as THREE.Texture | null},
    tCloud: {value: null as THREE.Texture | null},
    tFocus: {value: null as THREE.Texture | null},
    uUseCloud: {value: 0},
    uPixel: {value: new THREE.Vector2()},
    uNear: {value: 0.01}, uFar: {value: 20},
    uFocus: {value: 1.5}, uAperture: {value: 1}, uMaxBlur: {value: 10}, uTaps: {value: 64},
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */ `
precision highp float;
uniform sampler2D tColor; uniform sampler2D tDepth; uniform sampler2D tCloud; uniform sampler2D tFocus; uniform vec2 uPixel;
uniform float uNear, uFar, uFocus, uAperture, uMaxBlur, uUseCloud, uTaps;
float focusD, apertureK;
varying vec2 vUv;
float linDepth(vec2 uv){
  float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
  float d = 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
  // where a cloud covers the scene, the depth that matters is the cloud's
  // (they draw no depth of their own: without this they would be blurred by
  // the leaves and walls behind them, printing those edges into the cloud)
  if (uUseCloud > 0.5) {
    vec4 c = texture2D(tCloud, uv);
    if (c.a > 0.02) d = mix(d, min(d, c.r / c.a), smoothstep(0.08, 0.5, c.a));
  }
  return d;
}
float coc(float d){ return clamp((1.0 / focusD - 1.0 / d) * apertureK, -1.0, 1.0) * uMaxBlur; }
const float GOLDEN = 2.39996323;
void main(){
  // (uFocus < 0: autofocus; a macro lens close up still keeps its subject sharp,
  // so the aperture narrows as the focus comes in)
  focusD = uFocus > 0.0 ? uFocus : max(texture2D(tFocus, vec2(0.5)).r, 0.02);
  apertureK = uAperture * min(1.0, pow(focusD / 0.6, 1.2));
  float cd = linDepth(vUv);
  float cs = abs(coc(cd));
  vec3 col = texture2D(tColor, vUv).rgb;
  float tot = 1.0;
  float rad = 0.9;
  float ang = 0.0;
  // (a wide blur on a tall picture: the same taps spread farther apart, so that they still reach its edge)
  float grow = max(1.15, uMaxBlur * uMaxBlur / (2.0 * uTaps));
  for (int i = 0; i < 256; i++) {
    if (rad >= uMaxBlur || float(i) >= uTaps) break;
    vec2 tc = vUv + vec2(cos(ang), sin(ang)) * uPixel * rad;
    vec3 sc = texture2D(tColor, tc).rgb;
    float sd = linDepth(tc);
    float ss = abs(coc(sd));
    if (sd > cd) ss = clamp(ss, 0.0, cs * 2.0);
    float m = smoothstep(rad - 0.5, rad + 0.5, ss);
    col += mix(col / tot, sc, m);
    tot += 1.0;
    rad += grow / rad;
    ang += GOLDEN;
  }
  gl_FragColor = vec4(col / tot, 1.0);
}`,
};

// Autofocus: like a camera's, it focuses on what is in the middle of the
// picture (the median depth of a small grid there, so a stray leaf edge
// doesn't grab it), easing there over a moment. One pixel, kept on the GPU.
const focusShader = {
  uniforms: {
    tDepth: {value: null as THREE.Texture | null},
    tPrev: {value: null as THREE.Texture | null},
    tCloud: {value: null as THREE.Texture | null},
    uUseCloud: {value: 0},
    uSubject: {value: 0},
    uSubjectUv: {value: new THREE.Vector2(0.5, 0.5)},
    uNear: {value: 0.01}, uFar: {value: 20}, uRate: {value: 1}, uAspect: {value: 1},
  },
  vertexShader: `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */ `
precision highp float;
uniform sampler2D tDepth; uniform sampler2D tPrev; uniform sampler2D tCloud; uniform float uNear, uFar, uRate, uAspect, uUseCloud, uSubject; uniform vec2 uSubjectUv;
float linDepth(vec2 uv){
  float z = texture2D(tDepth, uv).x * 2.0 - 1.0;
  float d = 2.0 * uNear * uFar / (uFar + uNear - z * (uFar - uNear));
  // (a cloud in front counts, as it does for the blur)
  if (uUseCloud > 0.5) {
    vec4 c = texture2D(tCloud, uv);
    if (c.a > 0.02) d = mix(d, min(d, c.r / c.a), smoothstep(0.08, 0.5, c.a));
  }
  return d;
}
void main(){
  float d[9];
  for (int j = 0; j < 3; j++) for (int i = 0; i < 3; i++) {
    vec2 o = vec2(float(i - 1), float(j - 1)) * vec2(0.05 / uAspect, 0.05);
    d[j * 3 + i] = linDepth(vec2(0.5) + o);
  }
  // median of nine (a partial insertion sort)
  for (int i = 1; i < 9; i++) for (int k = 8; k > 0; k--) if (k <= i && d[k] < d[k - 1]) { float t = d[k]; d[k] = d[k - 1]; d[k - 1] = t; }
  // (a subject in view, the lizard, takes the focus; otherwise the middle of the picture)
  // (only if it can be seen: hidden behind the rock or a plant, the picture's middle wins)
  bool seen = uSubject > 0.0 && linDepth(uSubjectUv) > uSubject * 0.9 - 0.01;
  float target = clamp(seen ? uSubject : d[4], uNear * 4.0, 6.0);
  // eased in diopters (1/m), as a lens racks focus
  float prev = texture2D(tPrev, vec2(0.5)).r;
  float f = prev > 0.0 ? 1.0 / mix(1.0 / prev, 1.0 / target, uRate) : target;
  gl_FragColor = vec4(f, 0.0, 0.0, 1.0);
}`,
};

const finalShader = {
  uniforms: {
    tColor: {value: null as THREE.Texture | null},
    uExposure: {value: 1},
    uTime: {value: 0},
    uPixel: {value: new THREE.Vector2()},
    uGrain: {value: 0.035},
    uVignette: {value: 0.32},
    uCA: {value: 0.9},
    // the grade: a little more colour and contrast, warm lamplight in the highlights
    uSat: {value: 1.22},
    uContrast: {value: 0.22},
    uWarm: {value: 1},
    uNight: {value: 0},
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */ `
precision highp float;
uniform sampler2D tColor; uniform float uExposure, uTime, uGrain, uVignette, uCA, uSat, uContrast, uWarm, uNight; uniform vec2 uPixel;
varying vec2 vUv;
vec3 aces(vec3 x){
  // Stephen Hill's fitted ACES (RRT+ODT)
  const mat3 i = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777);
  const mat3 o = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);
  x = i * x;
  vec3 a = x * (x + 0.0245786) - 0.000090537;
  vec3 b = x * (0.983729 * x + 0.4329510) + 0.238081;
  return clamp(o * (a / b), 0.0, 1.0);
}
vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uTime * 0.1) * 43758.5453); }
void main(){
  vec2 c = vUv - 0.5;
  float r2 = dot(c, c);
  vec2 off = c * r2 * uCA * 4.0 * uPixel;
  vec3 col;
  col.r = texture2D(tColor, vUv - off).r;
  col.g = texture2D(tColor, vUv).g;
  col.b = texture2D(tColor, vUv + off).b;
  col *= uExposure;
  col = aces(col);
  col *= 1.0 - uVignette * smoothstep(0.08, 0.62, r2 * 1.6);
  col = toSRGB(col);
  // grade (display space): saturation, a soft S-curve, golden highlights over umber shadows
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = max(mix(vec3(luma), col, uSat), 0.0);
  // by night the eye tells colours badly, and blue looks brighter to it than red (Purkinje)
  col = mix(col, dot(col, vec3(0.12, 0.66, 0.22)) * vec3(0.80, 0.97, 1.22), uNight * 0.62 * (1.0 - 0.75 * smoothstep(0.25, 0.85, luma)));
  col = mix(col, col * col * (3.0 - 2.0 * col), uContrast);
  col += uWarm * (vec3(0.018, 0.006, -0.014) * smoothstep(0.35, 0.9, luma) + vec3(0.006, 0.002, -0.004) * (1.0 - smoothstep(0.0, 0.3, luma)));
  col = clamp(col, 0.0, 1.0);
  float g = hash(gl_FragCoord.xy + fract(uTime) * 917.0) - 0.5;
  col += g * uGrain * (0.6 + 0.4 * (1.0 - dot(col, vec3(0.33))));
  gl_FragColor = vec4(col, 1.0);
}`,
};

// View distance (m) per pixel from the depth buffer, for volumes drawn in the glass pass.
const distShader = {
  uniforms: {tDepth: {value: null as THREE.Texture | null}, uInvProj: {value: new THREE.Matrix4()}},
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `precision highp float; uniform sampler2D tDepth; uniform mat4 uInvProj; varying vec2 vUv;
void main(){ float z = texture2D(tDepth, vUv).x; vec4 v = uInvProj * vec4(vUv * 2.0 - 1.0, z * 2.0 - 1.0, 1.0); v /= v.w; float d = z >= 1.0 ? 1e4 : length(v.xyz), c = floor(d * 64.0) / 64.0; gl_FragColor = vec4(d, c, d - c, 1.0); }`,
};

/**
 * A pixel that is not a finite number (NaN or infinity: a phone GPU can give one
 * for normalize(0), pow of a negative or an overflowing highlight) would be
 * smeared by the glass blur, the depth of field and the bloom's widest level
 * across much or all of the frame, which shows as a black screen. Every pass that
 * blurs reads the scene through this first: bad pixels become black specks and
 * extreme highlights are capped.
 */
const FINITE_GLSL = /* glsl */ `
bool finiteOk(vec3 c){ return !(any(isnan(c)) || any(isinf(c)) || !(c.r + c.g + c.b < 1e20) || !(c.r + c.g + c.b > -1e20)); }
// a bad pixel takes the average of the good ones around it (a speck vanishes; black only if all are bad)
vec3 cleanColor(sampler2D tex, vec2 uv, vec2 px){
  vec3 c = texture2D(tex, uv).rgb;
  if (finiteOk(c)) return clamp(c, vec3(0.0), vec3(256.0));
  vec3 s = vec3(0.0); float n = 0.0;
  for (int k = 0; k < 12; k++) {
    float a = float(k) * 0.5236, r = k < 6 ? 2.0 : 5.0;
    vec3 q = texture2D(tex, uv + vec2(cos(a), sin(a)) * r * px).rgb;
    if (finiteOk(q)) {s += clamp(q, vec3(0.0), vec3(256.0)); n += 1.0;}
  }
  return n > 0.0 ? s / n : vec3(0.0);
}`;

// Darkens what is already drawn by the ambient occlusion (multiplied in by blending).
const aoMulShader = {
  uniforms: {tAO: {value: null as THREE.Texture | null}},
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `precision highp float; uniform sampler2D tAO; varying vec2 vUv;
void main(){
  float ao = texture2D(tAO, vUv).r;
  ao = (ao >= 0.0 && ao <= 1.0) ? ao : 1.0;
  gl_FragColor = vec4(vec3(ao), 1.0);
}`,
};

// A plain copy that also clears bad pixels (for the glass's blurred view of the scene).
const cleanShader = {
  uniforms: {tColor: {value: null as THREE.Texture | null}, uPixel: {value: new THREE.Vector2(1, 1)}},
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: `precision highp float; uniform sampler2D tColor; uniform vec2 uPixel; varying vec2 vUv;
${FINITE_GLSL}
void main(){ gl_FragColor = vec4(cleanColor(tColor, vUv, uPixel), 1.0); }`,
};

export class Post {
  readonly sceneRT: THREE.WebGLRenderTarget;
  readonly refractRT: THREE.WebGLRenderTarget;
  /** Camera distance of the opaque scene, for whatever is drawn over it: in red, and finer than a half float holds as green plus blue. */
  readonly distRT: THREE.WebGLRenderTarget;
  private distQuad = new FullScreenQuad(new THREE.ShaderMaterial(distShader));
  /** Opacity-weighted camera depth of the clouds (half size), for depth of field. */
  private cloudRT: THREE.WebGLRenderTarget;
  private aRT: THREE.WebGLRenderTarget;
  private bRT: THREE.WebGLRenderTarget;
  private gtao: GTAOPass;
  private bloom: UnrealBloomPass;
  private dofQuad = new FullScreenQuad(new THREE.ShaderMaterial(dofShader));
  private focusQuad = new FullScreenQuad(new THREE.ShaderMaterial(focusShader));
  private focusRT = [0, 1].map(() => new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter}));
  private focusI = 0;
  private lastTime = -1;
  /** Depth (m, along the view) of a subject to focus on (the lizard, when it is in view), or 0 to focus on the middle of the picture. */
  subject = 0;
  /** Where the subject is in the picture (uv), to check it is not hidden. */
  readonly subjectUv = new THREE.Vector2(0.5, 0.5);
  private lastCam = {pos: new THREE.Vector3(), quat: new THREE.Quaternion()};
  private finalQuad = new FullScreenQuad(new THREE.ShaderMaterial(finalShader));
  private aoMulQuad = new FullScreenQuad(new THREE.ShaderMaterial({
    ...aoMulShader, depthTest: false, depthWrite: false, transparent: true,
    blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  }));
  private cleanQuad = new FullScreenQuad(new THREE.ShaderMaterial(cleanShader));
  /** `focus` is a fixed distance (m), or 0 for autofocus on the middle of the picture. */
  readonly settings: PostSettings = {ao: true, bloom: true, dof: true, bloomStrength: 0.22, exposure: 1.16, focus: 0, aperture: 0.6, maxBlur: 9, vignette: 0.32, grain: 0.035, night: 0};
  width = 1; height = 1;
  /** What is seen where nothing stands (as light). */
  readonly beyond = new THREE.Color().setRGB(52 / 255, 54 / 255, 51 / 255);
  /** Where the finished picture goes: the screen, or for a photograph a target of plain colours. */
  out: THREE.WebGLRenderTarget | null = null;
  /** Samples per pixel for the depth of field: more for a photograph. */
  taps = 64;

  constructor(private renderer: THREE.WebGLRenderer, private scene: THREE.Scene, private camera: THREE.PerspectiveCamera, samples = 4) {
    const depth = new THREE.DepthTexture(1, 1);
    depth.type = THREE.UnsignedIntType;
    const msaa = new URLSearchParams(location.search).get('msaa');
    this.sceneRT = new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, samples: msaa === null ? samples : Number(msaa), depthTexture: depth});
    this.refractRT = new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter});
    this.distRT = new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter});
    this.cloudRT = new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, depthBuffer: false});
    this.aRT = new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, depthBuffer: false});
    this.bRT = new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, depthBuffer: false});
    this.gtao = new GTAOPass(scene, camera, 2, 2);
    this.gtao.setGBuffer(depth);
    this.gtao.output = GTAOPass.OUTPUT.Off;
    this.gtao.updateGtaoMaterial({radius: 0.06, distanceExponent: 1.4, thickness: 0.6, scale: 1.1, samples: 12, distanceFallOff: 1});
    this.gtao.updatePdMaterial({lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 12});
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.22, 0.5, 1.4);
  }

  get samples() {return this.sceneRT.samples;}

  /** Changes the scene's multisampling (the target is rebuilt on its next use). */
  setSamples(n: number) {
    this.sceneRT.samples = n;
    this.sceneRT.dispose();
  }

  /** Has the shaders made that every picture needs. Resolves when it can be drawn without waiting for them. */
  begin() {
    const {gtao, bloom, settings} = this, blur = bloom as unknown as Record<'materialHighPassFilter' | 'compositeMaterial' | 'blendMaterial', THREE.Material> & {separableBlurMaterials: THREE.Material[]};
    return Promise.all([this.make([this.cleanQuad.material, ...settings.ao ? [gtao.gtaoMaterial, gtao.pdMaterial, this.aoMulQuad.material] : [],
      ...settings.bloom ? [blur.materialHighPassFilter, ...blur.separableBlurMaterials, blur.compositeMaterial, blur.blendMaterial] : []], this.bRT), this.make([this.finalQuad.material], null)]);
  }
  /** The same for what the first pictures do without: the depth of field, and the distances that water and mist want to know. */
  prepare() {return this.make([this.dofQuad.material, this.distQuad.material], this.bRT, true);}

  /** And for a photograph: the last step into a target is another shader than that onto the screen. */
  preparePhoto() {return this.make([this.finalQuad.material], this.bRT, true);}

  private make(materials: (THREE.Material | THREE.Material[])[], target: THREE.WebGLRenderTarget | null, gently = false) {
    // On the triangle that is really drawn: a plane with normals would get a shader of its own, and leave these to be made in the middle of a picture.
    const r = this.renderer; if (r.getContext().isContextLost()) return Promise.resolve();
    const {geometry} = (this.finalQuad as unknown as {_mesh: THREE.Mesh})._mesh, all = new THREE.Group().add(...materials.map(m => new THREE.Mesh(geometry, m)));
    r.setRenderTarget(target); const made = r.compile(all, this.camera); r.setRenderTarget(null); return finished(r, made, gently);
  }

  setSize(w: number, h: number, pixelRatio: number) {
    const W = Math.max(1, Math.round(w * pixelRatio)), H = Math.max(1, Math.round(h * pixelRatio));
    this.width = W; this.height = H;
    this.sceneRT.setSize(W, H);
    this.refractRT.setSize(W, H);
    this.distRT.setSize(W, H);
    this.cloudRT.setSize(Math.ceil(W / 2), Math.ceil(H / 2));
    this.aRT.setSize(W, H);
    this.bRT.setSize(W, H);
    this.gtao.setSize(Math.ceil(W / 2), Math.ceil(H / 2));
    this.bloom.setSize(W, H);
    const px = new THREE.Vector2(1 / W, 1 / H);
    (this.dofQuad.material as THREE.ShaderMaterial).uniforms.uPixel.value.copy(px);
    (this.finalQuad.material as THREE.ShaderMaterial).uniforms.uPixel.value.copy(px);
    (this.cleanQuad.material as THREE.ShaderMaterial).uniforms.uPixel.value.copy(px);
  }

  /**
   * Refreshes the glass's view of the scene from what has been drawn so far
   * (during the overlay, so later panes see the clouds drawn before them).
   */
  copyRefraction() {
    const r = this.renderer;
    (this.cleanQuad.material as THREE.ShaderMaterial).uniforms.tColor.value = this.sceneRT.texture;
    r.setRenderTarget(this.refractRT);
    this.cleanQuad.render(r);
    r.setRenderTarget(this.sceneRT);
  }

  /**
   * Renders the opaque/transparent scene, then `overlay` (glass) with access to
   * a mip-mapped copy of what lies behind it, then the post chain to the screen.
   * `overlayDistance` draws the depth of overlay volumes (clouds) for the depth of field.
   */
  render(time: number, overlay?: (refraction: THREE.Texture, distance: THREE.Texture) => void, overlayDistance?: (target: THREE.WebGLRenderTarget) => void) {
    const r = this.renderer;
    const s = this.settings;
    r.setRenderTarget(this.sceneRT);
    // (Set for this target every time: the renderer keeps it as it was worked out for the last one, a screen or a photograph.)
    r.setClearColor(this.beyond);
    r.clear();
    r.render(this.scene, this.camera);
    // ambient occlusion darkens the solid scene only, before the glass, clouds and
    // fog go over it (applied after them, the occlusion of whatever stands behind
    // a cloud was printed into the cloud)
    if (s.ao) {
      this.gtao.render(r, null as unknown as THREE.WebGLRenderTarget, this.sceneRT, 0, false);
      (this.aoMulQuad.material as THREE.ShaderMaterial).uniforms.tAO.value = this.gtao.gtaoMap;
      r.setRenderTarget(this.sceneRT);
      this.aoMulQuad.render(r);
    }
    if (overlay) {
      (this.cleanQuad.material as THREE.ShaderMaterial).uniforms.tColor.value = this.sceneRT.texture;
      r.setRenderTarget(this.refractRT);
      this.cleanQuad.render(r);
      const dm = this.distQuad.material as THREE.ShaderMaterial;
      dm.uniforms.tDepth.value = this.sceneRT.depthTexture;
      dm.uniforms.uInvProj.value.copy(this.camera.projectionMatrixInverse);
      r.setRenderTarget(this.distRT);
      this.distQuad.render(r);
      r.setRenderTarget(this.sceneRT);
      overlay(this.refractRT.texture, this.distRT.texture);
    }
    // the clean-up of bad pixels, into aRT
    (this.cleanQuad.material as THREE.ShaderMaterial).uniforms.tColor.value = this.sceneRT.texture;
    r.setRenderTarget(this.aRT);
    this.cleanQuad.render(r);
    let color: THREE.WebGLRenderTarget = this.aRT;
    if (s.bloom) {
      this.bloom.strength = s.bloomStrength;
      this.bloom.render(r, null as unknown as THREE.WebGLRenderTarget, color, 0, false);
    }
    if (s.dof) {
      const m = this.dofQuad.material as THREE.ShaderMaterial;
      if (overlay && overlayDistance) {
        const clear = r.getClearColor(new THREE.Color()), alpha = r.getClearAlpha();
        r.setRenderTarget(this.cloudRT);
        r.setClearColor(0x000000, 0);
        r.clear(true, false, false);
        overlayDistance(this.cloudRT);
        r.setClearColor(clear, alpha);
      }
      m.uniforms.tCloud.value = this.cloudRT.texture;
      m.uniforms.uUseCloud.value = overlay && overlayDistance ? 1 : 0;
      m.uniforms.tColor.value = color.texture;
      m.uniforms.tDepth.value = this.sceneRT.depthTexture;
      m.uniforms.uNear.value = this.camera.near;
      m.uniforms.uFar.value = this.camera.far;
      if (s.focus <= 0) {
        const fq = this.focusQuad.material as THREE.ShaderMaterial;
        const dt = this.lastTime < 0 ? 1 : Math.min(0.25, Math.max(0, time - this.lastTime));
        fq.uniforms.tDepth.value = this.sceneRT.depthTexture;
        fq.uniforms.tPrev.value = this.focusRT[this.focusI].texture;
        fq.uniforms.uNear.value = this.camera.near;
        fq.uniforms.uFar.value = this.camera.far;
        fq.uniforms.uAspect.value = this.width / this.height;
        fq.uniforms.tCloud.value = this.cloudRT.texture;
        fq.uniforms.uUseCloud.value = m.uniforms.uUseCloud.value;
        // (a cut, or the camera thrown somewhere new: focus at once)
        const jumped = this.camera.position.distanceTo(this.lastCam.pos) > 0.05 || this.camera.quaternion.angleTo(this.lastCam.quat) > 0.3;
        this.lastCam.pos.copy(this.camera.position); this.lastCam.quat.copy(this.camera.quaternion);
        fq.uniforms.uSubject.value = this.subject;
        fq.uniforms.uSubjectUv.value.copy(this.subjectUv);
        fq.uniforms.uRate.value = this.lastTime < 0 || jumped ? 1 : 1 - Math.exp(-dt * 14);
        this.focusI = 1 - this.focusI;
        r.setRenderTarget(this.focusRT[this.focusI]);
        this.focusQuad.render(r);
        m.uniforms.tFocus.value = this.focusRT[this.focusI].texture;
      }
      this.lastTime = time;
      m.uniforms.uFocus.value = s.focus > 0 ? s.focus : -1;
      m.uniforms.uAperture.value = s.aperture;
      m.uniforms.uTaps.value = this.taps;
      m.uniforms.uMaxBlur.value = s.maxBlur * (this.height / 1080) * 1.4;
      const target = color === this.bRT ? this.aRT : this.bRT;
      r.setRenderTarget(target);
      this.dofQuad.render(r);
      color = target;
    }
    const f = this.finalQuad.material as THREE.ShaderMaterial;
    f.uniforms.tColor.value = color.texture;
    f.uniforms.uExposure.value = s.exposure;
    f.uniforms.uTime.value = time;
    f.uniforms.uVignette.value = s.vignette; f.uniforms.uGrain.value = s.grain; f.uniforms.uNight.value = s.night; f.uniforms.uWarm.value = 1 - s.night;
    r.setRenderTarget(this.out);
    this.finalQuad.render(r);
    r.setRenderTarget(null);
  }
}

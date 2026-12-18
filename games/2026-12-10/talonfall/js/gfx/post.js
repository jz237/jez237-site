// Talonfall 2026 graphics: HDR post pipeline.
// Scene -> float target (MSAA) -> bloom pyramid -> one composite pass (distortion, grade, tone map, grain).
// Every effect is switched by uniforms, so no shader ever compiles in the middle of play.
import * as THREE from '../../vendor/three.module.min.js?v=16';

const VERT = /* glsl */`varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const PREFILTER = /* glsl */`
precision highp float;
uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThreshold; uniform float uKnee;
varying vec2 vUv;
vec3 pick(vec2 uv){
  vec3 c = min(texture2D(tSrc, uv).rgb, vec3(48.0));
  float br = max(c.r, max(c.g, c.b));
  float soft = clamp(br - uThreshold + uKnee, 0.0, 2.0 * uKnee);
  soft = soft * soft / (4.0 * uKnee + 1e-4);
  return c * max(soft, br - uThreshold) / max(br, 1e-4);
}
void main(){
  vec3 a = pick(vUv + uTexel * vec2(-1.0, -1.0)); vec3 b = pick(vUv + uTexel * vec2(1.0, -1.0));
  vec3 c = pick(vUv + uTexel * vec2(-1.0, 1.0));  vec3 d = pick(vUv + uTexel * vec2(1.0, 1.0));
  // weight by inverse brightness so one hot pixel cannot flicker the whole pyramid
  float wa = 1.0 / (1.0 + max(a.r, max(a.g, a.b))); float wb = 1.0 / (1.0 + max(b.r, max(b.g, b.b)));
  float wc = 1.0 / (1.0 + max(c.r, max(c.g, c.b))); float wd = 1.0 / (1.0 + max(d.r, max(d.g, d.b)));
  gl_FragColor = vec4((a * wa + b * wb + c * wc + d * wd) / (wa + wb + wc + wd), 1.0);
}`;

const DOWN = /* glsl */`
precision highp float;
uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
void main(){
  vec3 s = texture2D(tSrc, vUv).rgb * 4.0;
  s += texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb; s += texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb;
  s += texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb;  s += texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  gl_FragColor = vec4(s / 8.0, 1.0);
}`;

const UP = /* glsl */`
precision highp float;
uniform sampler2D tSrc; uniform sampler2D tAdd; uniform vec2 uTexel; uniform float uSpread; varying vec2 vUv;
void main(){
  vec2 t = uTexel * uSpread;
  vec3 s = texture2D(tSrc, vUv + vec2(-t.x * 2.0, 0.0)).rgb + texture2D(tSrc, vUv + vec2(t.x * 2.0, 0.0)).rgb
         + texture2D(tSrc, vUv + vec2(0.0, -t.y * 2.0)).rgb + texture2D(tSrc, vUv + vec2(0.0, t.y * 2.0)).rgb;
  s += (texture2D(tSrc, vUv + vec2(-t.x, -t.y)).rgb + texture2D(tSrc, vUv + vec2(t.x, -t.y)).rgb
      + texture2D(tSrc, vUv + vec2(-t.x, t.y)).rgb + texture2D(tSrc, vUv + vec2(t.x, t.y)).rgb) * 2.0;
  gl_FragColor = vec4(s / 12.0 + texture2D(tAdd, vUv).rgb, 1.0);
}`;

const COMPOSITE = /* glsl */`
precision highp float;
uniform sampler2D tScene; uniform sampler2D tBloom; uniform sampler2D tWide; uniform sampler2D uNoise;
uniform vec2 uRes; uniform float uTime;
uniform float uBloom; uniform float uExposure; uniform float uContrast; uniform float uSat; uniform vec3 uTint;
uniform float uVig; uniform float uGrain; uniform float uCA; uniform float uHaze; uniform float uTilt;
uniform vec4 uFlash; uniform vec4 uShock[4]; uniform float uShotDensity; uniform float uFade; uniform float uHurt;
uniform vec3 uLift;
varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec2 uv = vUv;
  float asp = uRes.x / uRes.y;
  float calm = 1.0 - clamp(uShotDensity, 0.0, 1.0) * 0.7;   // ease effects off when many shots are on screen
  // heat shimmer
  if (uHaze > 0.001) {
    vec2 n = texture2D(uNoise, vec2(uv.x * 2.2, uv.y * 3.0 - uTime * 0.11)).rg - 0.5;
    uv += n * 0.0045 * uHaze * calm * smoothstep(0.0, 0.5, uv.y);
  }
  // expanding shock rings bend the image
  for (int i = 0; i < 4; i++) {
    vec4 s = uShock[i];
    if (s.w > 0.0005) {
      vec2 d = uv - s.xy; d.x *= asp;
      float l = length(d);
      float k = (1.0 - smoothstep(0.0, 0.05, abs(l - s.z))) * s.w;
      uv -= normalize(d + 1e-5) * k * 0.035 * calm;
    }
  }
  vec2 cd = uv - 0.5;
  float r2 = dot(cd, cd);
  vec3 col;
  float ca = uCA * r2 * calm;
  if (ca > 0.00005) {
    col.r = texture2D(tScene, uv + cd * ca).r;
    col.g = texture2D(tScene, uv).g;
    col.b = texture2D(tScene, uv - cd * ca).b;
  } else col = texture2D(tScene, uv).rgb;
  vec3 bloom = texture2D(tBloom, uv).rgb;
  vec3 wide = texture2D(tWide, uv).rgb;
  // miniature-style focus falloff at the top and bottom edges (never over the middle of the playfield)
  float tilt = uTilt * smoothstep(0.37, 0.5, abs(vUv.y - 0.5)) * calm;
  col = mix(col, wide * 1.2 + col * 0.4, tilt * 0.4);
  col += bloom * uBloom * 0.7 * mix(1.0, 0.55, 1.0 - calm);
  col += wide * uBloom * 0.1;
  col *= uExposure;
  // grade in linear space
  col *= uTint;
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(vec3(l), col, uSat);
  col = aces(col);
  col = pow(col, vec3(1.0 / 2.2));
  col = (col - 0.5) * uContrast + 0.5;
  col += uLift * (1.0 - col);
  float vig = 1.0 - smoothstep(0.18, 0.95, r2 * 2.0) * uVig;
  col *= vig;
  // damage pulse on the frame edge
  col = mix(col, vec3(0.9, 0.05, 0.05), uHurt * smoothstep(0.1, 0.5, r2) * 0.55);
  col = mix(col, uFlash.rgb, clamp(uFlash.a * calm, 0.0, 0.6));
  float g = fract(sin(dot(gl_FragCoord.xy + uTime * 61.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  col += g * uGrain;
  col *= uFade;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export function createPost(renderer, tier, noiseTex) {
  const HI = tier === 'high';
  const gl = renderer.getContext();
  const floatOK = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));
  const type = floatOK ? THREE.HalfFloatType : THREE.UnsignedByteType;
  const LEVELS = HI ? 6 : 5;

  const mkRT = (w, h, samples = 0, depth = false) => {
    const rt = new THREE.WebGLRenderTarget(w, h, { type, format: THREE.RGBAFormat, depthBuffer: depth, samples, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    rt.texture.generateMipmaps = false;
    return rt;
  };
  const scene = mkRT(4, 4, HI ? 4 : 2, true);
  const down = [], up = [];
  for (let i = 0; i < LEVELS; i++) { down.push(mkRT(2, 2)); up.push(mkRT(2, 2)); }

  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  tri.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  const quad = new THREE.Mesh(tri, null);
  quad.frustumCulled = false;
  const qScene = new THREE.Scene(); qScene.add(quad);
  const mk = (frag, uniforms) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });

  const mPre = mk(PREFILTER, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 1.15 }, uKnee: { value: 0.4 } });
  const mDown = mk(DOWN, { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } });
  const mUp = mk(UP, { tSrc: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() }, uSpread: { value: 1.0 } });
  const U = {
    tScene: { value: scene.texture }, tBloom: { value: null }, tWide: { value: null }, uNoise: { value: noiseTex },
    uRes: { value: new THREE.Vector2(1, 1) }, uTime: { value: 0 },
    uBloom: { value: 0.8 }, uExposure: { value: 1 }, uContrast: { value: 1.05 }, uSat: { value: 1.05 }, uTint: { value: new THREE.Vector3(1, 1, 1) },
    uVig: { value: 0.3 }, uGrain: { value: 0.02 }, uCA: { value: 0.012 }, uHaze: { value: 0 }, uTilt: { value: 0.6 },
    uFlash: { value: new THREE.Vector4(1, 0.95, 0.85, 0) }, uShock: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] },
    uShotDensity: { value: 0 }, uFade: { value: 1 }, uHurt: { value: 0 }, uLift: { value: new THREE.Vector3(0, 0, 0) },
  };
  // Resolve the multisampled preview without grading the already painted sky a second time.
  const mTitle = mk(`
    uniform sampler2D tScene;
    varying vec2 vUv;
    void main() {
      gl_FragColor = texture2D(tScene, vUv);
      #include <colorspace_fragment>
    }`, { tScene: U.tScene });
  const resolveTitle = () => pass(mTitle, null);
  const mComp = mk(COMPOSITE, U);

  let W = 4, H = 4;
  function setSize(w, h) {
    W = Math.max(4, w | 0); H = Math.max(4, h | 0);
    scene.setSize(W, H);
    let lw = W, lh = H;
    for (let i = 0; i < LEVELS; i++) {
      lw = Math.max(2, lw >> 1); lh = Math.max(2, lh >> 1);
      down[i].setSize(lw, lh); up[i].setSize(lw, lh);
    }
    U.uRes.value.set(W, H);
  }

  function pass(mat, target) {
    quad.material = mat;
    renderer.setRenderTarget(target);
    renderer.render(qScene, cam);
  }

  function render() {
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    mPre.uniforms.tSrc.value = scene.texture; mPre.uniforms.uTexel.value.set(1 / W, 1 / H);
    pass(mPre, down[0]);
    for (let i = 1; i < LEVELS; i++) {
      mDown.uniforms.tSrc.value = down[i - 1].texture;
      mDown.uniforms.uTexel.value.set(1 / down[i - 1].width, 1 / down[i - 1].height);
      pass(mDown, down[i]);
    }
    let src = down[LEVELS - 1];
    for (let i = LEVELS - 2; i >= 0; i--) {
      mUp.uniforms.tSrc.value = src.texture; mUp.uniforms.tAdd.value = down[i].texture;
      mUp.uniforms.uTexel.value.set(1 / src.width, 1 / src.height);
      pass(mUp, up[i]);
      src = up[i];
    }
    U.tBloom.value = up[0].texture;
    U.tWide.value = up[Math.min(2, LEVELS - 2)].texture;
    pass(mComp, null);
    renderer.autoClear = auto;
  }

  function compile() {
    for (const m of [mPre, mDown, mUp, mComp]) { quad.material = m; renderer.compile(qScene, cam); }
  }

  return { target: scene, resolveTitle, U, setSize, render, compile, floatOK };
}

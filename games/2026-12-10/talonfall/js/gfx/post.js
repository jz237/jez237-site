// Talonfall 2026 graphics: HDR post pipeline.
// Scene -> float target (MSAA) -> bloom pyramid -> one composite pass (distortion, grade, tone map, grain).
// Every effect is switched by uniforms, so no shader ever compiles in the middle of play.
// v5.4: on the desktop tier the scene target also keeps its depth, which gives ambient occlusion (creases and the
// foot of every machine darken), depth of field for photo mode and cutscenes, and a sun flare that hides behind things.
import * as THREE from '../../vendor/three.module.min.js?v=21';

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

// Ambient occlusion from depth alone. Each pair of opposite samples says how much deeper the centre is than its
// surroundings (a crease); a slope cancels out, and a sample on something far nearer or farther is ignored, so a
// craft flying over the deck casts no halo.
const AO = /* glsl */`
precision highp float;
uniform sampler2D tDepth; uniform vec2 uProj; uniform vec2 uNF; uniform float uAspect;
varying vec2 vUv;
float lin(vec2 uv){ float n = texture2DLodEXT(tDepth, uv, 0.0).x * 2.0 - 1.0; return 2.0 * uNF.x * uNF.y / (uNF.y + uNF.x - n * (uNF.y - uNF.x)); }
void main(){
  float d = lin(vUv);
  if (d > uNF.y * 0.7) { gl_FragColor = vec4(1.0); return; }
  float ang = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 3.14159;
  float occ = 0.0;
  for (int r = 0; r < 2; r++) {
    float rad = r == 0 ? 0.7 : 2.1;
    for (int i = 0; i < 4; i++) {
      float a = ang + float(i) * 0.7854 + float(r) * 0.39;
      vec2 o = vec2(cos(a) / uAspect, sin(a)) * rad * uProj.y / d;
      float da = lin(vUv + o), db = lin(vUv - o);
      if (abs(d - da) > rad * 2.2) da = d;
      if (abs(d - db) > rad * 2.2) db = d;
      occ += clamp((d - 0.5 * (da + db)) / (rad * 0.42), 0.0, 1.0);
    }
  }
  gl_FragColor = vec4(vec3(1.0 - occ / 8.0), 1.0);
}`;

const COMPOSITE = /* glsl */`
precision highp float;
uniform sampler2D tScene; uniform sampler2D tBloom; uniform sampler2D tWide; uniform sampler2D uNoise;
uniform vec2 uRes; uniform float uTime;
uniform float uBloom; uniform float uExposure; uniform float uContrast; uniform float uSat; uniform vec3 uTint;
uniform float uVig; uniform float uGrain; uniform float uCA; uniform float uHaze; uniform float uTilt;
uniform vec4 uFlash; uniform vec4 uShock[4]; uniform float uShotDensity; uniform float uFade; uniform float uHurt;
uniform vec3 uLift;
uniform sampler2D tAO; uniform sampler2D tDepth; uniform sampler2D tBlur;
uniform float uAO; uniform vec2 uAOTexel; uniform vec2 uNF; uniform vec3 uDof; uniform float uHeat; uniform float uStreak;
uniform float uRainLens; uniform vec4 uSun; uniform vec3 uSunCol;
uniform sampler2D tVel; uniform float uMB;
varying vec2 vUv;
float linD(vec2 uv){ float n = texture2D(tDepth, uv).x * 2.0 - 1.0; return 2.0 * uNF.x * uNF.y / (uNF.y + uNF.x - n * (uNF.y - uNF.x)); }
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
  // rain on the lens: drops that bend what is behind them, a few of them running down
  if (uRainLens > 0.001) {
    vec2 g = vec2(uv.x * asp, uv.y) * 9.0;
    vec2 id = floor(g); vec2 f = fract(g) - 0.5;
    float h = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5453);
    float life = fract(h * 7.0 + uTime * (0.08 + 0.12 * h));
    vec2 c = vec2((fract(h * 13.0) - 0.5) * 0.6, 0.35 - life * 0.7 * step(0.6, h));
    float dr = length((f - c) * vec2(1.0, 0.75));
    float drop = (1.0 - smoothstep(0.06, 0.13 * (0.5 + h), dr)) * step(h, uRainLens * 0.75) * (1.0 - life);
    uv += (f - c) * drop * 0.16;
  }
  // heat: whatever is glowing hot shimmers (lava, fires, engine plumes), wherever it is on screen
  if (uHeat > 0.001) {
    vec3 c0 = texture2D(tScene, uv).rgb;
    float hot = smoothstep(0.25, 1.4, c0.r - c0.b * 1.15) * uHeat * calm;
    vec2 n = texture2D(uNoise, vec2(uv.x * 3.1, uv.y * 4.0 - uTime * 0.35)).rg - 0.5;
    uv += n * 0.007 * hot;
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
  // v5.5 motion blur: each moving machine (and the craft) smears along its own motion on screen this frame
  if (uMB > 0.001) {
    vec2 v = texture2D(tVel, uv).rg * uMB;
    float L = length(v);
    // under about five pixels is the deck's own scroll (the deck is not blurred, so neither is what rides it);
    // a jump of more than a few dozen pixels is a pooled mesh reused somewhere else, not motion
    if (L > 0.004 && L < 0.05) {
      v *= min(1.0, 0.03 / L);
      vec3 acc = col;
      for (int i = 0; i < 6; i++) { float t = (float(i) + 0.5) / 6.0 - 0.5; acc += texture2D(tScene, uv + v * t).rgb; }
      col = acc / 7.0;
    }
  }
  vec3 bloom = texture2D(tBloom, uv).rgb;
  vec3 wide = texture2D(tWide, uv).rgb;
  // depth of field (photo mode, cutscenes): out of focus by distance from the focal plane
  if (uDof.z > 0.001) {
    float coc = smoothstep(0.0, 1.0, abs(linD(uv) - uDof.x) / uDof.y) * uDof.z;
    col = mix(col, texture2D(tBlur, uv).rgb, coc);
  }
  // ambient occlusion: creases and contact, never on anything that is itself bright
  if (uAO > 0.001) {
    float ao = (texture2D(tAO, uv + uAOTexel * vec2(-1.0, -1.0)).r + texture2D(tAO, uv + uAOTexel * vec2(1.0, -1.0)).r
              + texture2D(tAO, uv + uAOTexel * vec2(-1.0, 1.0)).r + texture2D(tAO, uv + uAOTexel * vec2(1.0, 1.0)).r) * 0.25;
    float lum0 = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col *= mix(1.0, ao * ao, uAO * (1.0 - smoothstep(0.9, 2.6, lum0)));
  }
  // lamps and fires smear sideways a little, as through an anamorphic lens
  if (uStreak > 0.001) {
    vec3 st = vec3(0.0);
    for (int i = 1; i <= 4; i++) { float o = float(i) * 0.012; st += (texture2DLodEXT(tBloom, uv + vec2(o, 0.0), 0.0).rgb + texture2DLodEXT(tBloom, uv - vec2(o, 0.0), 0.0).rgb) * (1.0 - float(i) * 0.2); }
    col += st * vec3(0.5, 0.75, 1.0) * 0.07 * uStreak * calm;
  }
  // the sun in the lens: a streak, a halo and a chain of ghosts through the middle of the frame
  if (uSun.w > 0.001) {
    vec2 sd = uv - uSun.xy; sd.x *= asp;
    float sl = length(sd);
    vec3 fl = uSunCol * (0.5 / (1.0 + sl * sl * 220.0) + 0.22 * exp(-abs(sd.y) * 90.0) / (1.0 + abs(sd.x) * 6.0));
    vec2 ax = (vec2(0.5) - uSun.xy);
    for (int i = 1; i <= 4; i++) {
      vec2 gp = uSun.xy + ax * (0.45 * float(i) + 0.25); vec2 gd = uv - gp; gd.x *= asp;
      float gr = 0.02 + 0.014 * float(i);
      fl += uSunCol * vec3(0.5 + 0.12 * float(i), 0.8, 1.1 - 0.15 * float(i)) * (1.0 - smoothstep(gr * 0.6, gr, length(gd))) * 0.05;
    }
    col += fl * uSun.w * calm;
  }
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
  // the scene keeps its depth as a texture (three resolves it with the colour). v5.5: phones too, with the
  // occlusion worked out at quarter size instead of half
  let depthTex = null;
  {
    depthTex = new THREE.DepthTexture(4, 4);
    depthTex.type = THREE.UnsignedIntType; depthTex.minFilter = THREE.NearestFilter; depthTex.magFilter = THREE.NearestFilter;
    scene.depthTexture = depthTex;
  }
  const aoRT = new THREE.WebGLRenderTarget(2, 2, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  aoRT.texture.generateMipmaps = false;
  const blurA = mkRT(2, 2), blurB = mkRT(2, 2);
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
    // v5.4 (all off at 0, so the other modes that share this pipeline are unchanged until they set them)
    tAO: { value: aoRT.texture }, tDepth: { value: depthTex }, tBlur: { value: blurB.texture },
    uAO: { value: 0 }, uAOTexel: { value: new THREE.Vector2() }, uNF: { value: new THREE.Vector2(1, 1200) },
    uDof: { value: new THREE.Vector3(60, 30, 0) },        // focal distance, range, amount
    uHeat: { value: 0 }, uStreak: { value: 0 }, uRainLens: { value: 0 },
    uSun: { value: new THREE.Vector4(0.5, 0.5, 0, 0) }, uSunCol: { value: new THREE.Vector3(1, 0.9, 0.7) },
    tVel: { value: null }, uMB: { value: 0 },     // v5.5: screen motion of moving machines (render.js), shutter
  };
  const mAO = mk(AO, { tDepth: { value: depthTex }, uProj: { value: new THREE.Vector2(1, 1) }, uNF: U.uNF, uAspect: { value: 1 } });
  // camera: the one the scene was drawn with (for depth). Without it the depth effects stay off.
  function setCamera(cam3) {
    U.uNF.value.set(cam3.near, cam3.far);
    mAO.uniforms.uProj.value.set(0, 0.5 / Math.tan(cam3.fov * Math.PI / 360));
    mAO.uniforms.uAspect.value = cam3.aspect;
  }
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
    const aoS = HI ? 1 : 2;
    aoRT.setSize(Math.max(2, W >> aoS), Math.max(2, H >> aoS)); U.uAOTexel.value.set(1 / Math.max(2, W >> aoS), 1 / Math.max(2, H >> aoS));
    blurA.setSize(Math.max(2, W >> 1), Math.max(2, H >> 1)); blurB.setSize(Math.max(2, W >> 2), Math.max(2, H >> 2));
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
    if (!depthTex) { U.uAO.value = 0; U.uDof.value.z = 0; }
    if (U.uAO.value > 0.001) pass(mAO, aoRT);
    if (U.uDof.value.z > 0.001) {
      mDown.uniforms.tSrc.value = scene.texture; mDown.uniforms.uTexel.value.set(1 / W, 1 / H); pass(mDown, blurA);
      mDown.uniforms.tSrc.value = blurA.texture; mDown.uniforms.uTexel.value.set(1 / blurA.width, 1 / blurA.height); pass(mDown, blurB);
    }
    pass(mComp, null);
    renderer.autoClear = auto;
  }

  function compile() {
    for (const m of [mPre, mDown, mUp, mComp, mAO]) { quad.material = m; renderer.compile(qScene, cam); }
  }

  // For a mode that does not drive the v5.4 effects itself: occlusion only, everything else off.
  function plain(cam3, ao = 0.7) {
    setCamera(cam3);
    U.uAO.value = depthTex ? ao : 0; U.uDof.value.z = 0; U.uHeat.value = 0; U.uStreak.value = 0; U.uRainLens.value = 0; U.uSun.value.w = 0; U.uMB.value = 0;
  }
  return { target: scene, resolveTitle, U, setSize, setCamera, plain, hasDepth: !!depthTex, render, compile, floatOK };
}

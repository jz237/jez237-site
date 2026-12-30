// Material factories. gMaterial: opaque things drawn into the G-buffer (lit by everything). fxMaterial: glowing or see-through things drawn after lighting.
import * as THREE from '../../vendor/three.module.min.js';
import { COMMON, VOLUME, LIGHTS, GOUT } from './glsl.js';
const strip = s => s || '';
export function makeFactories(U) {
  const own = u => { const o = {}; for (const k in u || {}) o[k] = u[k] && typeof u[k] === 'object' && 'value' in u[k] ? u[k] : { value: u[k] }; return o; };
  // opts.vertex:   GLSL body run on `vec3 pos, nrm` (object space, after instancing is known). May write varyings declared in opts.varyings.
  // opts.surface:  GLSL body that fills `Surface s`. In scope: vPos (world), vNrm (world, normalised), vObj (object space), vUv, vCol (vertex/instance colour), vSeed, V (to the eye), uTime, uBeat, uBass, uGlow, uGlow2, and all COMMON + VOLUME helpers.
  // opts.uniforms, opts.varyings ("float vHeat; vec3 vX;"), opts.attributes ("in float aHeat;"), opts.head (extra functions), side, defines
  function gMaterial(opts) {
    const vary = strip(opts.varyings).split(';').map(s => s.trim()).filter(Boolean);
    return new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, side: opts.side ?? THREE.FrontSide, defines: opts.defines || {}, uniforms: { ...U.shared, ...own(opts.uniforms) }, name: opts.name || 'g', vertexColors: false,
      vertexShader: `${COMMON}
#ifdef USE_INSTANCING
#endif
uniform float uTime,uBeat,uBass; uniform vec3 uEye; ${strip(opts.uniformsGLSL)} ${strip(opts.attributes)} ${vary.map(v => 'out ' + v + ';').join('')}
out vec3 vPos,vNrm,vObj,vCol; out vec2 vUv; out float vSeed; out float vDepth;
#ifdef HAS_COLOR
in vec3 color;
#endif
${strip(opts.vertexHead)}
void main(){ vec3 pos=position,nrm=normal; vUv=uv; vObj=position; vCol=vec3(1.); vSeed=0.; mat4 M=modelMatrix;
#ifdef HAS_COLOR
vCol=color;
#endif
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix; vSeed=fract(dot(instanceMatrix[3].xyz,vec3(.1731,.3719,.2917)));
#endif
#ifdef USE_INSTANCING_COLOR
vCol*=instanceColor;
#endif
${strip(opts.vertex)}
vec4 w=M*vec4(pos,1.); ${strip(opts.world)} vPos=w.xyz; mat3 m3=mat3(M); vec3 sc=vec3(dot(m3[0],m3[0]),dot(m3[1],m3[1]),dot(m3[2],m3[2])); vNrm=normalize(m3*(nrm/max(sc,vec3(1e-9)))); vec4 mv=viewMatrix*w; vDepth=length(mv.xyz); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `${COMMON}${VOLUME}${GOUT}
uniform float uTime,uBeat,uBass; uniform vec3 uGlow,uGlow2,uEye; ${strip(opts.uniformsGLSL)} ${vary.map(v => (/^(u?int|uvec|ivec)/.test(v) ? 'flat in ' : 'in ') + v + ';').join('')}
in vec3 vPos,vNrm,vObj,vCol; in vec2 vUv; in float vSeed; in float vDepth;
${strip(opts.head)}
void main(){ vec3 V=normalize(uEye-vPos); Surface s=Surface(vCol,0.,normalize(vNrm)*(gl_FrontFacing?1.:-1.),.6,vec3(0.),0.);
${strip(opts.surface)}
writeG(s,vDepth); }`
    });
  }
  // opts.fragment fills `vec4 c` (premultiplied colour; c.a = how much of the background it hides: 0 = pure glow). In scope: vPos, vNrm, vObj, vUv, vCol, vSeed, V, vDepth, soft(m) = fade where it meets solid things within m metres,
  // sceneAt(uv) = the lit scene behind (for refraction), suv = this pixel's 0..1 screen position, giAt(p), uTime...
  // opts.ink 0..1: by day (air.day of a room, uDay) thin light covers what is behind its rim, so it keeps a dark edge on a pale wall. In the dark hollows it changes nothing. The fragment may change `rimInk`
  function fxMaterial(opts) {
    const vary = strip(opts.varyings).split(';').map(s => s.trim()).filter(Boolean);
    return new THREE.ShaderMaterial({
      glslVersion: THREE.GLSL3, side: opts.side ?? THREE.DoubleSide, defines: opts.defines || {}, name: opts.name || 'fx', transparent: true, depthWrite: opts.depthWrite || false, depthTest: opts.depthTest ?? true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { ...U.shared, ...own(opts.uniforms) },
      vertexShader: `${COMMON}
uniform float uTime,uBeat,uBass; uniform vec3 uEye; ${strip(opts.uniformsGLSL)} ${strip(opts.attributes)} ${vary.map(v => 'out ' + v + ';').join('')}
out vec3 vPos,vNrm,vObj,vCol; out vec2 vUv; out float vSeed; out float vDepth;
#ifdef HAS_COLOR
in vec3 color;
#endif
${strip(opts.vertexHead)}
void main(){ vec3 pos=position,nrm=normal; vUv=uv; vObj=position; vCol=vec3(1.); vSeed=0.; mat4 M=modelMatrix;
#ifdef HAS_COLOR
vCol=color;
#endif
#ifdef USE_INSTANCING
M=modelMatrix*instanceMatrix; vSeed=fract(dot(instanceMatrix[3].xyz,vec3(.1731,.3719,.2917)));
#endif
#ifdef USE_INSTANCING_COLOR
vCol*=instanceColor;
#endif
${strip(opts.vertex)}
vec4 w=M*vec4(pos,1.); ${strip(opts.world)} vPos=w.xyz; vNrm=normalize(mat3(M)*nrm); vec4 mv=viewMatrix*w; vDepth=length(mv.xyz); gl_Position=projectionMatrix*mv; ${strip(opts.clip)} }`,
      fragmentShader: `${COMMON}${VOLUME}
layout(location=0) out vec4 o0; uniform float uTime,uBeat,uBass; uniform vec3 uGlow,uGlow2,uEye; uniform vec2 uRes; uniform sampler2D tG2,tScene; ${opts.ink ? 'uniform float uDay; ' : ''}${strip(opts.uniformsGLSL)} ${vary.map(v => 'in ' + v + ';').join('')}
in vec3 vPos,vNrm,vObj,vCol; in vec2 vUv; in float vSeed; in float vDepth; vec2 suv;
float sceneDist(vec2 u){float d=texture(tG2,u).a;return d<=0.?1e4:d;} float soft(float m){return sat((sceneDist(suv)-vDepth)/m);} vec3 sceneAt(vec2 u){return sane(texture(tScene,clamp(u,.001,.999)).rgb);}
${strip(opts.head)}
void main(){ suv=gl_FragCoord.xy/uRes; vec3 V=normalize(uEye-vPos); vec4 c=vec4(0.);${opts.ink ? ` float rimInk=${(+opts.ink).toFixed(2)};` : ''}
${strip(opts.fragment)}
${opts.ink ? `if(uDay>0.)c.a=max(c.a,uDay*rimInk*smoothstep(.006,.12,max(c.r,max(c.g,c.b))));
` : ''}c=sane(c);o0=vec4(min(max(c.rgb,0.),vec3(150.)),c.a); }`
    });
  }
  return { gMaterial, fxMaterial };
}

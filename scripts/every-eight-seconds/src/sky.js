import * as THREE from 'three'; import { frontGLSL, skyGLSL } from './glsl/common.js';
const VS = 'out vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
export const quad = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); return g; })();
export function pass(fs, uniforms, o = {}) { const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: 'precision highp float;precision highp sampler3D;in vec2 vUv;layout(location=0) out vec4 oC;\n' + fs, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...o }), s = new THREE.Scene(), q = new THREE.Mesh(quad, m); q.frustumCulled = false; s.add(q); return { m, s, u: uniforms }; }
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); export const draw = (R, p, rt) => { R.setRenderTarget(rt); R.render(p.s, cam); };
// The air: Rayleigh, aerosol and ozone, sun below the horizon, with a first-order stand-in for repeated scattering.
const airFS = skyGLSL + /* glsl */ `uniform vec3 uSun; uniform float uNorm;
void main(){ float az=(vUv.x-.5)*2.*PI, el=(vUv.y-.5)*PI; vec3 d=vec3(sin(az)*cos(el),max(sin(el),0.),-cos(az)*cos(el)); float e=d.y; vec2 h=normalize(uSun.xz+1e-5); float g=.5+.5*dot(normalize(d.xz+1e-5),h); float g3=g*g*g;
 vec3 zen=vec3(.0135,.0270,.0720), mid=vec3(.0300,.0530,.1130), hor=vec3(.0640,.0870,.1330); vec3 c=mix(zen,mid,exp(-e*2.6)); c=mix(c,hor,exp(-e*8.5)*(.62+.38*g));
 c+=vec3(.300,.118,.034)*exp(-e*17.)*pow(g,5.)+vec3(.095,.046,.058)*exp(-e*6.)*g3; c+=vec3(.030,.020,.034)*exp(-pow((e-.13)*9.,2.))*(1.-g); // the dark blue shadow of the Earth, with the pink band above it
 c*=mix(vec3(1.),vec3(.72,.80,.92),(1.-g)*exp(-e*20.)*.7);
 float D=smoothstep(-.02,.16,uSun.y); vec3 day=mix(vec3(.36,.62,1.15),vec3(1.0,1.12,1.25),exp(-e*4.))+vec3(1.4,1.1,.7)*pow(max(0.,dot(d,uSun)),60.); oC=vec4(mix(c,day,D),1.); }`;
// Clouds: a broken deck near 1,400 m, thick enough to have undersides. Lit by dusk from above and by the country below.
const cloudGLSL = frontGLSL + skyGLSL + /* glsl */ `uniform sampler2D tAir; uniform float uCloud, uDay; uniform vec3 uCam, uSunC, uSun;
float cdens(vec2 p,float k,int n){ p+=vec2(uFT*9.,uFT*3.); float b=fb(p/9200.+vec2(3.1,0.),2)*.9+.20, c=fb(p/2500.+vec2(0.,k*.12)+b*.6,n); float bil=1.-abs(fb(p/1500.+b*1.3+vec2(k*.2,0.),n))*2.2; return clamp((b*.95+c*.95+bil*.34-.36+uCloud-k*.22)*1.9,0.,1.); }
vec3 airAt(vec3 d){ return textureLod(tAir,eq(d),0.).rgb; }
vec4 clouds(vec3 d,int n,int K,float j){ if(d.y<.004) return vec4(0.,0.,0.,1.); float Re=6371e3; vec3 L=vec3(0.); float T=1.; float h0=1250.-uCam.y, h1=620.;
  for(int i=0;i<K;i++){ float k=(float(i)+j)/float(K), h=h0+h1*k*clamp(d.y*7.,.06,1.); float s=(-d.y*Re+sqrt(d.y*d.y*Re*Re+2.*Re*h)); vec2 p=uCam.xz+d.xz*s; float fade=exp(-s/62000.); float q=cdens(p,k,s>30000.?n-2:n); if(q<.01) continue; float a=1.-exp(-q*q*(5.2/float(K))*min(1./max(d.y,.03),6.)*.62); a*=smoothstep(110000.,45000.,s);
    float bh=behind(p), under=litBelow(bh,1300.); vec2 e=toLight(p); float gx=cdens(p+e*420.,k,3)-q; float rim=clamp(.62+gx*1.1,.25,1.35); 
    vec3 glow=uLight*under*.40*(.35+.65*(1.-k))*rim*exp(-q*.35);
    float gs=cdens(p+normalize(uSun.xz+1e-4)*900.,k,3)-q; vec3 dusk=airAt(vec3(0.,1.,0.))*(.55+.5*k)+uSunC*clamp(.45-gs*1.2,0.,1.2)*(.4+.6*k);
    vec3 c=mix(airAt(normalize(vec3(d.x,.02,d.z)))*.95,dusk+glow,fade); L+=T*a*c; T*=1.-a; if(T<.01) break; }
  return vec4(L,T); }
`;
const envFS = cloudGLSL + `void main(){ float az=(vUv.x-.5)*2.*PI, el=(vUv.y-.5)*PI; vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)); vec3 u=vec3(d.x,abs(d.y),d.z); vec4 c=clouds(normalize(u),5,3,.5); oC=vec4(airAt(u)*c.a+c.rgb,1.); }`;
const bgFS = cloudGLSL + `uniform mat4 uInv; uniform float uStars; void main(){ vec4 q=uInv*vec4(vUv*2.-1.,.5,1.); vec3 d=normalize(q.xyz/q.w-uCam); float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); vec4 c=clouds(d,8,9,.3+.4*j); vec3 a=airAt(vec3(d.x,max(d.y,0.),d.z)); oC=vec4(a*c.a+c.rgb,0.); }`;
const uy = (e) => Math.sin((e * Math.PI) / 180);
export class Sky {
  constructor(R, U) {
    this.R = R; const H = THREE.HalfFloatType, o = { type: H, depthBuffer: false, wrapS: THREE.RepeatWrapping, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
    this.air = new THREE.WebGLRenderTarget(384, 192, o); this.env = new THREE.WebGLRenderTarget(1024, 512, { ...o, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true });
    this.u = { ...U, tAir: { value: this.air.texture }, uCloud: { value: 0 }, uDay: { value: 0 }, uCam: { value: new THREE.Vector3() }, uSunC: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uInv: { value: new THREE.Matrix4() }, uStars: { value: 0 }, uNorm: { value: 1 } };
    this.pAir = pass(airFS, this.u); this.pEnv = pass(envFS, this.u); this.pBg = pass(bgFS, this.u); this.key = ''; this.up = new THREE.Color(); this.side = new THREE.Color();
  }
  set(elev, azim) { // degrees; azimuth from -Z toward +X
    const k = elev.toFixed(2) + azim.toFixed(1); if (k === this.key) return; this.key = k; const e = (elev * Math.PI) / 180, a = (azim * Math.PI) / 180; this.u.uSun.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)); this.u.uNorm.value = 1; draw(this.R, this.pAir, this.air);
    const D = Math.max(0, Math.min(1, (uy(elev) + 0.02) / 0.18)), m = (p, q) => p.map((v, i) => v * (1 - D) + q[i] * D); this.up.setRGB(...m([0.026, 0.044, 0.094], [0.55, 0.75, 1.1])); this.side.setRGB(...m([0.052, 0.066, 0.108], [0.8, 0.92, 1.1])); this.u.uSunC.value.setRGB(...m([0.045, 0.02, 0.016], [2.6, 2.2, 1.7]));
  }
  update(camera) { this.u.uCam.value.copy(camera.position); this.u.uInv.value.copy(camera.matrixWorld).multiply(camera.projectionMatrixInverse); draw(this.R, this.pEnv, this.env); }
}

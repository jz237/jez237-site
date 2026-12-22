// Halcyon: renderer, textures and finishing (bloom, dissolves, grain).
import * as THREE from '../vendor/three.module.min.js';
import { COMMON, SKY, BG_VERT, TERRAIN, CLOUDS, SPACE, ROSE, FRACTAL, HYPER } from './glsl.js?v=232e78d4';

const C = (r, g, b) => new THREE.Color(r, g, b), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const mobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && Math.min(screen.width, screen.height) < 900);

export function noiseTex() {
  const d = new Uint8Array(256 * 256 * 4); let s = 12345; for (let i = 0; i < d.length; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s >>> 24; }
  const t = new THREE.DataTexture(d, 256, 256, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}
export function volTex(N = 48) {
  const out = new Float32Array(N * N * N); let amp = 1, tot = 0, seed = 77;
  for (const F of [4, 8, 16, 24]) {
    const L = new Float32Array(F * F * F); for (let i = 0; i < L.length; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; L[i] = seed / 4294967296; }
    const ax = Array.from({ length: N }, (_, i) => { const x = i / N * F, a = Math.floor(x), f = x - a; return [a, (a + 1) % F, f * f * f * (f * (f * 6 - 15) + 10)]; });
    let k = 0;
    for (let z = 0; z < N; z++) { const [z0, z1, fz] = ax[z]; for (let y = 0; y < N; y++) { const [y0, y1, fy] = ax[y]; const a = (z0 * F + y0) * F, b = (z0 * F + y1) * F, c = (z1 * F + y0) * F, d = (z1 * F + y1) * F;
      for (let x = 0; x < N; x++) { const [x0, x1, fx] = ax[x]; const p = L[a + x0] + (L[a + x1] - L[a + x0]) * fx, q = L[b + x0] + (L[b + x1] - L[b + x0]) * fx, r = L[c + x0] + (L[c + x1] - L[c + x0]) * fx, s = L[d + x0] + (L[d + x1] - L[d + x0]) * fx; const u = p + (q - p) * fy, v = r + (s - r) * fy; out[k++] += (u + (v - u) * fz) * amp; } } }
    tot += amp; amp *= .52;
  }
  const o = new Uint8Array(out.length); for (let i = 0; i < o.length; i++) o[i] = Math.max(0, Math.min(255, ((out[i] / tot - .5) * 1.75 + .5) * 255));
  const t = new THREE.Data3DTexture(o, N, N, N); t.format = THREE.RedFormat; t.type = THREE.UnsignedByteType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
export const HN = 512; export const H = new Float32Array(HN * HN);
export function heightTex() {
  let seed = 4242; const dx = new Float32Array(H.length), dy = new Float32Array(H.length); let a = 1;
  for (let o = 0, F = 5; o < 7; o++, F *= 2) {
    const L = new Float32Array(F * F); for (let i = 0; i < L.length; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; L[i] = seed / 4294967296; }
    for (let j = 0, k = 0; j < HN; j++) { const y = j / HN * F, y0 = Math.floor(y), fy = y - y0, y1 = (y0 + 1) % F, uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10), vy = 30 * fy * fy * (fy * (fy - 2) + 1);
      for (let i = 0; i < HN; i++, k++) { const x = i / HN * F, x0 = Math.floor(x), fx = x - x0, x1 = (x0 + 1) % F, ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10), vx = 30 * fx * fx * (fx * (fx - 2) + 1);
        const p = L[y0 * F + x0], q = L[y0 * F + x1], r = L[y1 * F + x0], s = L[y1 * F + x1], m = p - q - r + s;
        const n = p + (q - p) * ux + (r - p) * uy + m * ux * uy; dx[k] += a * vx * ((q - p) + m * uy) * 1.1; dy[k] += a * vy * ((r - p) + m * ux) * 1.1;
        const rg = 1 - Math.abs(2 * n - 1); H[k] += a * (.45 * n + .55 * rg * rg) / (1 + dx[k] * dx[k] + dy[k] * dy[k]); } }
    a *= .5;
  }
  let lo = 9, hi = -9; for (const h of H) { if (h < lo) lo = h; if (h > hi) hi = h; }
  const d = new Uint16Array(H.length * 4); for (let i = 0; i < H.length; i++) { const h = H[i] = Math.pow((H[i] - lo) / (hi - lo), 1.35); d[i * 4] = THREE.DataUtils.toHalfFloat(h); d[i * 4 + 3] = 15360; }
  const t = new THREE.DataTexture(d, HN, HN, THREE.RGBAFormat, THREE.HalfFloatType); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const Hs = (x, y) => { x = ((x % 1) + 1) % 1 * HN - .5; y = ((y % 1) + 1) % 1 * HN - .5; const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, w = v => (v + HN) % HN, a = H[w(j) * HN + w(i)], b = H[w(j) * HN + w(i + 1)], c = H[w(j + 1) * HN + w(i)], d = H[w(j + 1) * HN + w(i + 1)]; return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
export const riverX = z => 14 * Math.sin(z * .035) + 6 * Math.sin(z * .083);
export const ground = (U, x, z) => { const h = Hs(x / 64, z / 64) * .86 + Hs(x / 171 + .37, z / 171 + .37) * .34, e = Math.max(0, Math.min(1, (Math.abs(x - riverX(z)) - 1) / (U.uValley.value - 1))), v = e * e * (3 - 2 * e); return (h * (.07 + .93 * v) - .03) * U.uAmp.value; };

export function makeUniforms() {
  const f = v => ({ value: v }), U = {};
  for (const [k, v] of Object.entries({ uT: 0, uBeat: 0, uKick: 0, uHat: 0, uLow: 0, uMid: 0, uHigh: 0, uPan: 0, uPulse: 0, uChordHit: 0, uQ: 1, uStars: 0, uAurora: 0, uCirrus: 0, uPlR: 0, uWater: .55, uValley: 12, uAmp: 13, uSnow: .7, uFog: .012, uRip: 1, uFrozen: 0, uBase: 0, uStorm: 0, uPR: 0, uNeb: 0, uDetail: 1, uZoom: 0, uFold: 12, uHueA: 0, uSplit: 0, uS: 1.1, uWarp: 0, uCore: 0, uBurst: 0, uCutB: -1e7, uCutS: 1e7, uForest: 0, uMist: 0, uRefOn: 0 })) U[k] = f(v);
  for (const k of ['uChord', 'uSunC', 'uZen', 'uHor', 'uRock', 'uGrass', 'uRipC', 'uWatC', 'uHeroC', 'uAir', 'uSea', 'uLand', 'uNebA', 'uNebB']) U[k] = f(C(1, 1, 1));
  for (const k of ['uCamPos', 'uSun', 'uPlDir', 'uHero', 'uPC', 'uMC', 'uMF']) U[k] = f(V());
  U.uCamMat = f(new THREE.Matrix3()); U.uTan = f(new THREE.Vector2(1, 1)); U.uNF = f(new THREE.Vector2(.05, 600)); U.uRef = f(null); U.uRefM = f(new THREE.Matrix4());
  U.uNoise = f(noiseTex()); U.uHeight = f(heightTex()); U.uVol = f(volTex(mobile ? 40 : 56));
  return U;
}
export function backdrops(U) {
  const q = new THREE.PlaneGeometry(2, 2), o = {};
  for (const [k, fs] of Object.entries({ terrain: TERRAIN, clouds: CLOUDS, space: SPACE, rose: ROSE, fractal: FRACTAL, hyper: HYPER })) {
    const m = new THREE.Mesh(q, new THREE.ShaderMaterial({ vertexShader: BG_VERT, fragmentShader: fs, uniforms: U, depthTest: k === 'terrain', depthFunc: THREE.AlwaysDepth, depthWrite: k === 'terrain' }));
    m.frustumCulled = false; m.renderOrder = -1000; m.visible = false; o[k] = m;
  }
  return o;
}

const QV = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export class Finish {
  constructor(gl) {
    this.gl = gl; this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.sc = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.sc.add(this.q);
    const M = (fs, u) => new THREE.ShaderMaterial({ vertexShader: QV, fragmentShader: 'varying vec2 vUv;\n' + fs, uniforms: u, depthTest: false, depthWrite: false });
    const t = () => ({ value: null });
    // Join two live worlds: the new one opens ahead of the flight and streams past the lens.
    this.resolve = M(`uniform sampler2D tS,tO,tP,uNoise,tD,tDO;uniform vec4 uFc,uFo;uniform vec2 uNF;uniform float uMix,uFb,uAng,uZm,uFlow;uniform vec2 uAsp,uCe;
      // how far out of focus: x focus distance, y strength, z how forgiving near the subject
      float coc(sampler2D d,vec2 u,vec4 f){if(f.y<=0.)return 0.;float z=texture2D(d,u).r*2.-1.;z=2.*uNF.x*uNF.y/(uNF.y+uNF.x-z*(uNF.y-uNF.x));float k=1.-f.x/max(z,1e-4);return k>0.?f.y*smoothstep(0.,1.,max(0.,k-f.z)/(1.-f.z)):-f.y*min(1.,max(0.,-k-f.z*1.3)*.9);}
      vec3 hd(sampler2D t,vec2 u){return clamp(texture2D(t,u).rgb,vec3(0.),vec3(60.));}
      float nz(vec2 p){return texture2D(uNoise,p*.0045).x*.6+texture2D(uNoise,p*.0105+.3).x*.4;}
      void main(){vec3 c=hd(tS,vUv);float k=coc(tD,vUv,uFc);
      if(uMix<1.){vec2 q=(vUv-uCe)*uAsp;float r=length(q);float g=1.55-uMix*.75;vec2 o=vec2(uFlow*.05,-uFlow*.03);
        vec2 wp=vec2(nz(q*g*3.+o+11.),nz(q*g*3.-o+27.))-.5;float n=nz(q*g*4.2+wp*2.2+o+4.)*.62+nz(q*g*10.+wp*3.+9.)*.26+nz(q*g*24.+wp*4.)*.12;
        float x=mix(-.75,2.05,uMix);float m=1.-smoothstep(x-.70,x+.42,r*.72+(n-.5)*1.05);
        vec3 a=hd(tO,vUv);c=mix(sqrt(a),sqrt(c),m);c*=c;k=mix(coc(tDO,vUv,uFo),k,m);}
      if(uFb>0.){vec2 p=(vUv-.5)*uAsp;float a=uAng;p=mat2(cos(a),-sin(a),sin(a),cos(a))*p*uZm;p/=uAsp;vec3 f=texture2D(tP,p+.5).rgb;c=max(c,mix(c,f,uFb));}
      gl_FragColor=vec4(c,k);}`, { tS: t(), tO: t(), tP: t(), uNoise: t(), tD: t(), tDO: t(), uFc: { value: new THREE.Vector4(1, 0, .2, 0) }, uFo: { value: new THREE.Vector4(1, 0, .2, 0) }, uNF: { value: new THREE.Vector2(.05, 600) }, uMix: { value: 1 }, uFlow: { value: 0 }, uFb: { value: 0 }, uAng: { value: 0 }, uZm: { value: .985 }, uAsp: { value: new THREE.Vector2(1.78, 1) }, uCe: { value: new THREE.Vector2(.5, .5) } });
    // the lens: a gather over a disc, brightest points kept as soft discs, the sharp subject never bleeding outward
    this.lens = M(`uniform sampler2D tS;uniform vec2 uPx;uniform float uR,uN,uT;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      void main(){vec4 c=texture2D(tS,vUv);float ck=abs(c.a);vec3 s=c.rgb;float w=1.,cov=ck;float a=h(gl_FragCoord.xy+fract(uT)*53.)*6.2831853;
        for(float i=1.;i<64.;i++){if(i>uN)break;float r=sqrt((i-.35)/uN);a+=2.39996323;vec4 t=texture2D(tS,vUv+vec2(cos(a),sin(a))*r*uR*uPx);float tk=abs(t.a);
          if(t.a>c.a)tk=min(tk,ck*1.25);float m=smoothstep(r-.12,r+.06,tk);float b=1.+min(3.,dot(t.rgb,vec3(.25)))*.35;s+=mix(s/w,t.rgb,m)*b;w+=b;}
        gl_FragColor=vec4(s/w,1.);}`, { tS: t(), uPx: { value: new THREE.Vector2() }, uR: { value: 12 }, uN: { value: 40 }, uT: { value: 0 } });
    this.down = M(`uniform sampler2D tS;uniform vec2 uPx;uniform float uTh;vec3 s(vec2 o){return min(texture2D(tS,vUv+o*uPx).rgb,vec3(40.));}
      void main(){vec3 c=s(vec2(0.))*.125;c+=(s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.125;c+=(s(vec2(-2.,0.))+s(vec2(2.,0.))+s(vec2(0.,-2.))+s(vec2(0.,2.)))*.0625;c+=(s(vec2(-2.,-2.))+s(vec2(2.,-2.))+s(vec2(-2.,2.))+s(vec2(2.,2.)))*.03125;
      if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh*.45,uTh*1.8,l);c/=1.+l*.035;}gl_FragColor=vec4(c,1.);}`, { tS: t(), uPx: { value: new THREE.Vector2() }, uTh: { value: 0 } });
    this.up = M(`uniform sampler2D tS,tB;uniform vec2 uPx;uniform float uW;vec3 s(vec2 o){return texture2D(tS,vUv+o*uPx).rgb;}
      void main(){vec3 c=s(vec2(0.))*4.;c+=(s(vec2(1.,0.))+s(vec2(-1.,0.))+s(vec2(0.,1.))+s(vec2(0.,-1.)))*2.;c+=s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.));gl_FragColor=vec4(texture2D(tB,vUv).rgb+c/16.*uW,1.);}`, { tS: t(), tB: t(), uPx: { value: new THREE.Vector2() }, uW: { value: 1 } });
    this.streak = M(`uniform sampler2D tS;uniform vec2 uPx;void main(){vec3 c=vec3(0.);float w=0.;for(float i=-10.;i<=10.;i++){float k=exp(-abs(i)*.28);c+=texture2D(tS,vUv+vec2(i*uPx.x*2.2,0.)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`, { tS: t(), uPx: { value: new THREE.Vector2() } });
    this.final = M(`uniform sampler2D tS,tB,tK;uniform float uT,uBl,uSk,uRad,uCA,uExp,uFade,uFlash,uSat,uVig,uGr;uniform vec2 uRes,uSp;uniform vec3 uFlC;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      vec3 tone(vec3 x){x*=.62;vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.4329510)+.238081;return a/b;}
      const mat3 I=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);const mat3 O=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
      void main(){vec2 d=vUv-.5;float r2=dot(d,d);vec3 c=vec3(0.);float j=h(gl_FragCoord.xy+fract(uT)*91.);
        if(uRad>.0005){for(float i=0.;i<8.;i++){float k=1.-uRad*(i+j)/8.*(r2*2.5+.15);vec2 u=d*k+.5;vec2 e=d*uCA*r2*(1.+i*.2);c+=vec3(texture2D(tS,u+e).r,texture2D(tS,u).g,texture2D(tS,u-e).b);}c/=8.;}
        else{vec2 e=d*uCA*r2;c=vec3(texture2D(tS,vUv+e).r,texture2D(tS,vUv).g,texture2D(tS,vUv-e).b);}
        c+=texture2D(tB,vUv).rgb*uBl+texture2D(tK,vUv).rgb*vec3(.55,.75,1.25)*uSk;
        c*=uExp*(1.-uVig*smoothstep(.12,.62,r2*1.15));c+=uFlC*uFlash;c*=uFade;
        float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,uSat),0.);c=clamp(O*tone(I*c),0.,1.);
        c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));c+=(h(gl_FragCoord.xy*1.3+fract(uT*7.)*57.)-.5)*uGr;gl_FragColor=vec4(c,1.);}`,
      { tS: t(), tB: t(), tK: t(), uT: { value: 0 }, uBl: { value: .7 }, uSk: { value: .1 }, uRad: { value: 0 }, uCA: { value: .01 }, uExp: { value: 1 }, uFade: { value: 1 }, uFlash: { value: 0 }, uSat: { value: 1.06 }, uVig: { value: .55 }, uGr: { value: .022 }, uRes: { value: new THREE.Vector2() }, uSp: { value: new THREE.Vector2() }, uFlC: { value: C(1, .9, .75) } });
    this.rt = [];
  }
  size(w, h, ms) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; for (const r of this.rt) r.dispose();
    const mk = (w, h, o = {}) => { const r = new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), { type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, ...o }); this.rt.push(r); return r; };
    this.rt = []; const dt = () => { const d = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.NearestFilter; return d; }; this.sA = mk(w, h, { depthBuffer: true, samples: ms, depthTexture: dt() }); this.sB = mk(w, h, { depthBuffer: true, samples: ms, depthTexture: dt() }); this.pL = mk(w, h); this.pA = mk(w, h); this.pB = mk(w, h);
    this.d = []; this.u = []; let a = w, b = h; for (let i = 0; i < 7; i++) { a /= 2; b /= 2; if (Math.min(a, b) < 3) break; this.d.push(mk(a, b)); this.u.push(mk(a, b)); }
    this.k = mk(w / 8, h / 8); this.fresh = true;
  }
  pass(m, to) { this.q.material = m; this.gl.setRenderTarget(to); this.gl.render(this.sc, this.cam); }
  shoot(scene, cam, second) { const gl = this.gl; gl.setRenderTarget(second ? this.sB : this.sA); gl.clear(); gl.render(scene, cam); }
  finish(o) {
    const R = this.resolve.uniforms; R.tS.value = this.sA.texture; R.tO.value = this.sB.texture; R.tP.value = this.pA.texture; R.uMix.value = o.mix; R.tD.value = this.sA.depthTexture; R.tDO.value = this.sB.depthTexture; R.uFc.value.set(o.focus || 1, o.coc || 0, o.deep || .2, 0); R.uFo.value.set(o.focusO || 1, o.cocO || 0, o.deepO || .2, 0); R.uFlow.value = o.t; R.uFb.value = this.fresh ? 0 : o.fb; R.uAng.value = o.ang; R.uZm.value = o.zm; R.uAsp.value.set(this.w / this.h, 1); this.pass(this.resolve, this.pB); [this.pA, this.pB] = [this.pB, this.pA]; this.fresh = false;
    let img = this.pA; if ((o.coc || 0) > .01 || (o.cocO || 0) > .01 && o.mix < 1) { const Q = this.lens.uniforms; Q.tS.value = this.pA.texture; Q.uPx.value.set(1 / this.w, 1 / this.h); Q.uR.value = this.h * .0165; Q.uN.value = o.taps || 40; Q.uT.value = o.t; this.pass(this.lens, this.pL); img = this.pL; }
    let s = img; const D = this.down.uniforms;
    this.d.forEach((r, i) => { D.tS.value = s.texture; D.uPx.value.set(1 / s.width, 1 / s.height); D.uTh.value = i ? 0 : o.th; this.pass(this.down, r); s = r; });
    const P = this.up.uniforms; let last = this.d[this.d.length - 1];
    for (let i = this.d.length - 2; i >= 0; i--) { P.tS.value = last.texture; P.tB.value = this.d[i].texture; P.uPx.value.set(1 / last.width, 1 / last.height); P.uW.value = 1; this.pass(this.up, this.u[i]); last = this.u[i]; }
    const K = this.streak.uniforms, kd = this.d[Math.min(2, this.d.length - 1)]; K.tS.value = kd.texture; K.uPx.value.set(1 / this.k.width, 1 / this.k.height); this.pass(this.streak, this.k);
    const F = this.final.uniforms; F.tS.value = img.texture; F.tB.value = last.texture; F.tK.value = this.k.texture; F.uT.value = o.t; F.uBl.value = o.bloom / this.d.length * 1.6; F.uSk.value = o.streak; F.uRad.value = o.rad; F.uCA.value = o.ca; F.uExp.value = o.exp; F.uFade.value = o.fade; F.uFlash.value = o.flash; F.uSat.value = o.sat; F.uVig.value = o.vig; F.uFlC.value.copy(o.flc); this.pass(this.final, null);
  }
}

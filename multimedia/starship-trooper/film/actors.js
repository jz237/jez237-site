// Halcyon: everything that is real geometry. All motion is a pure function of film time.
import * as THREE from '../vendor/three.module.min.js';
import { COMMON, SKY } from './glsl.js?v=4cd2b138';

const { sin, cos, PI: PI_ } = Math;

const V3 = THREE.Vector3;
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ENV = COMMON + SKY + /* glsl */`
vec3 env(vec3 d){vec3 c=skyLite(d)+uChord*.25*pow(sat(1.-abs(d.y)),6.);c+=vec3(.7,.8,1.)*smoothstep(.62,.9,vol(d*.9+.2))*.18;return c;}
`;

function mat(U, vertexShader, fragmentShader, uniforms = {}, opt = {}) {
  const m = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...uniforms }, ...opt });
  for (const k in U) if (!m.uniforms[k]) m.uniforms[k] = U[k];
  return m;
}
const ADD = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false };

function merge(list) {
  const pos = [], nor = [], uv = [], part = [];
  for (const [g0, id] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0; if (!g.attributes.normal) g.computeVertexNormals();
    pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array);
    const n = g.attributes.position.count; uv.push(...(g.attributes.uv ? g.attributes.uv.array : new Float32Array(n * 2)));
    for (let i = 0; i < n; i++) part.push(id);
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  o.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); o.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1));
  return o;
}

// ---------------------------------------------------------------- light trails drawn from the flight path
export const TRAIL = 40;
export function makeTrail(U) {
  const pts = [0, 1, 2].map(() => Array.from({ length: TRAIL }, () => new V3()));
  const own = { uP0: { value: pts[0] }, uP1: { value: pts[1] }, uP2: { value: pts[2] }, uTrC: { value: new THREE.Color(.15, .55, 1) }, uTrA: { value: 1 }, uTrW: { value: .05 } };
  const g = new THREE.BufferGeometry(), a = [], ix = []; let n = 0; const M = (TRAIL - 1) * 4;
  for (let k = 0; k < 3; k++) for (let i = 0; i <= M; i++) { a.push(k, i / 4, -1, k, i / 4, 1); if (i < M) ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); n += 2; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); g.setIndex(ix);
  const m = new THREE.Mesh(g, mat(U, COMMON + `uniform vec3 uP0[${TRAIL}],uP1[${TRAIL}],uP2[${TRAIL}];uniform float uTrW;varying vec3 vU;
  vec3 at(float k,int i){i=clamp(i,0,${TRAIL - 1});return k<.5?uP0[i]:k<1.5?uP1[i]:uP2[i];}
  vec3 sp(float k,float x){int i=int(floor(x));float f=x-float(i);vec3 a=at(k,i-1),b=at(k,i),c=at(k,i+1),d=at(k,i+2);return .5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f);}
  void main(){vec3 p=sp(position.x,position.y),q=sp(position.x,position.y+.1);vec3 t=normalize(q-p+vec3(1e-5));vec3 s=normalize(cross(t,uCamPos-p));float u=position.y/${TRAIL - 1}.;
    float w=uTrW*(position.x<.5?2.4:1.)*(.25+1.4*u);p+=s*position.z*w;vU=vec3(position.x,u,position.z);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  COMMON + `uniform vec3 uTrC;uniform float uTrA;varying vec3 vU;void main(){float y=sat(1.-vU.y);float a=pow(y,1.8)*exp(-vU.z*vU.z*4.)*smoothstep(0.,.03,vU.y);float p=.55+.8*pow(sat(.5+.5*sin(vU.y*26.+uBeat*PI*2.)),3.);gl_FragColor=vec4(mix(uTrC,vec3(1.),pow(y,9.)*.6)*a*p*uTrA*(vU.x<.5?.30:.95),1.);}`, own, { ...ADD, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.userData = { ...own, pts }; return m;
}

// ---------------------------------------------------------------- the swarm: one cloud of light, many shapes
export function makeSwarm(U, count) {
  const r = rng(99), s = new Float32Array(count * 4); for (let i = 0; i < s.length; i++) s[i] = r();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 4));
  const own = { uFA: { value: 0 }, uFB: { value: 0 }, uMix: { value: 0 }, uGain: { value: 1 }, uPx: { value: 500 }, uSize: { value: 1 }, uCen: { value: new V3() }, uSc: { value: 1 }, uC1: { value: new THREE.Color(.2, .5, 1) }, uC2: { value: new THREE.Color(1, .6, .3) }, uGrow: { value: 1 } };
  const m = new THREE.Points(g, mat(U, COMMON + /* glsl */`
  attribute vec4 aS;uniform int uFA,uFB;uniform float uMix,uGain,uPx,uSize,uSc,uGrow;uniform vec3 uCen,uC1,uC2;varying vec3 vC;float gH=-1.;
  vec3 sph(vec2 s){float z=s.x*2.-1.,a=s.y*TAU,q=sqrt(1.-z*z);return vec3(q*cos(a),z,q*sin(a));}
  vec4 form(int f,vec4 s){ // xyz, brightness
    if(f==0){vec3 d=sph(s.xy);float r=pow(s.z,.6);vec3 p=d*r*6.;p+=vec3(sin(p.y*.8+uT*.13),sin(p.z*.7+uT*.11),sin(p.x*.9-uT*.12))*1.3;return vec4(p,.6+.6*s.w);} // dust
    if(f==1){float r=pow(s.x,.62)*9.;float arm=floor(s.y*3.);float a=arm*TAU/3.+r*.62-uT*.05*(3./(1.+r*.5))+(s.z-.5)*2.3*(.25+s.w*s.w);float h=(s.w-.5)*exp(-r*.42)*3.+(s.z-.5)*.35;vec3 p=vec3(cos(a)*r,h,sin(a)*r);gH=smoothstep(3.6,.4,r)*.85+.15*step(.9,s.z);return vec4(p,.42+4.2*exp(-r*1.05)+step(.985,s.w)*6.);} // galaxy
    if(f==2){vec3 b=vec3(26.,14.,26.);vec3 p=s.xyz*b+vec3(uT*(.4+s.w*.5)+sin(uT*.6+s.w*40.)*.7,-uT*(.55+s.w*.8),sin(uT*.5+s.z*30.)*.6);p=mod(p-uCamPos+b*.5,b)-b*.5+uCamPos-uCen;return vec4(p/uSc,.5+.8*s.w);} // snow around the lens
    if(f==3){vec3 d=sph(s.xy);float n=vol(d*.45+.2);float r=uGrow*(.35+1.1*pow(s.z,.35)*(.55+n));return vec4(d*r,1.4*(1.-s.z*.5));} // burst
    if(f==4){float z=(s.x-.5)*70.;float a=s.y*TAU+z*.16+uT*.6;float r=2.6+4.5*s.z*s.z;z=mod(z+uT*(7.+9.*s.w),70.)-35.;return vec4(cos(a)*r,sin(a)*r,z,.5+s.w);} // vortex tunnel
    if(f==5){float r=2.3+pow(s.x,1.5)*7.;float a=s.y*TAU+uT*1.6/pow(r,1.1);return vec4(cos(a)*r,(s.z-.5)*(.06+.03*r)+.12*sin(a*3.+r*2.-uBeat*PI)*uKick,sin(a)*r,.5+2.*exp(-(r-2.3)*.8));} // disc
    if(f==6){vec3 d=sph(s.xy);float a=atan(d.z,d.x);float w=sin(a*6.+uT*.4)*sin(d.y*9.-uBeat*PI*.5);float r=5.+1.1*w+.5*uKick;return vec4(d*r,.6+max(0.,w)*1.6);} // chladni sphere
    if(f==7){vec3 b=vec3(40.,16.,40.);vec3 p=s.xyz*b+vec3(sin(uT*.4+s.w*30.),uT*(.3+.4*s.w),cos(uT*.35+s.z*30.));p=mod(p-uCamPos+b*.5,b)-b*.5+uCamPos-uCen;return vec4(p/uSc,.3+1.8*pow(.5+.5*sin(uT*2.*s.w+s.x*60.),6.));} // rising motes
    vec3 d=sph(s.xy);return vec4(d*(.02+.1*s.z),2.);
  }
  void main(){
    float st=sat(uMix*1.6-aS.w*.6);st=st*st*(3.-2.*st);vec4 a=form(uFA,aS),b=uFA==uFB?a:form(uFB,aS);vec4 f=mix(a,b,st);
    float sw=st*(1.-st)*4.;f.xyz+=sw*1.4*vec3(sin(f.y*1.7+aS.x*9.),cos(f.z*1.5+aS.y*9.),sin(f.x*1.6+aS.z*9.));
    vec3 w=f.xyz*uSc+uCen;vec4 v=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*v;
    float d=max(.05,-v.z);float sz=uSize*(.5+aS.w*1.1)*uPx*.012/d;float k=1.;if(sz<1.4){k=max(.10,sz*sz/1.96);sz=1.4;}if(sz>26.){k*=26./sz;sz=26.;}
    gl_PointSize=sz;vC=mix(uC1,uC2,gH>=0.?gH:smoothstep(.3,.9,fract(aS.x*7.+aS.z*3.)))*f.w*k*uGain*(1.+.8*uKick*step(.7,aS.y))*smoothstep(.05,.8,d);
  }`, `varying vec3 vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(vC*(exp(-r*4.5)*1.1),1.);}`, own, ADD));
  m.frustumCulled = false; m.userData = own; return m;
}

// ---------------------------------------------------------------- gates of light along the river
export function makeGates(U, n = 26) {
  const g = new THREE.InstancedBufferGeometry(), t = new THREE.TorusGeometry(1, .024, 10, 144); g.index = t.index; g.attributes.position = t.attributes.position; g.attributes.normal = t.attributes.normal; g.attributes.uv = t.attributes.uv;
  const A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aP', A); g.setAttribute('aR', B); g.instanceCount = n;
  const own = { uGC: { value: new THREE.Color(1, .6, .2) }, uGC2: { value: new THREE.Color(.2, .6, 1) }, uGA: { value: 1 } };
  const m = new THREE.Mesh(g, mat(U, COMMON + `attribute vec4 aP;attribute vec2 aR;varying vec2 vUv;varying vec2 vR;varying float vD;void main(){vUv=uv;vR=aR;vec3 p=position*aP.w;float c=cos(aR.x),s=sin(aR.x);p=vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c)+aP.xyz;vec4 v=viewMatrix*vec4(p,1.);vD=-v.z;gl_Position=projectionMatrix*v;}`,
    COMMON + `uniform vec3 uGC,uGC2;uniform float uGA;varying vec2 vUv,vR;varying float vD;void main(){float s=pow(.5+.5*sin(vUv.x*TAU*24.+uT*3.),2.);float run=pow(.5+.5*cos(vUv.x*TAU*2.-uBeat*PI),6.);vec3 c=mix(uGC,uGC2,.5+.5*sin(vUv.x*TAU));gl_FragColor=vec4(c*uGA*(.7+.8*s+2.6*run+8.*vR.y)*exp(-vD*.016)*1.5,1.);}`, own, { ...ADD }));
  m.frustumCulled = false; m.userData = { ...own, A, B, n }; return m;
}

// ---------------------------------------------------------------- a thousand birds
export function makeFlock(U, n) { // the same bluebird, light enough to draw by the thousand
  const g = new THREE.InstancedBufferGeometry(), P = [], K = [], tri = (a, b, c, k) => { P.push(...a, ...b, ...c); K.push(k, k, k); }, quad = (a, b, c, d, k) => { tri(a, b, c, k); tri(a, c, d, k); };
  const zs = [.62, .52, .43, .30, .08, -.18, -.40], rs = [.004, .055, .108, .115, .18, .13, .04], ys = [.03, .035, .05, .03, 0, 0, .015];
  for (let i = 0; i < zs.length - 1; i++) for (let j = 0; j < 7; j++) { const q = (i, j) => { const a = j / 7 * 6.2832; return [sin(a) * rs[i], ys[i] + cos(a) * rs[i], zs[i]]; }, up = cos((j + .5) / 7 * 6.2832); quad(q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), i === 0 ? 3 : up > -.1 || (i < 3 && up > -.5) ? 0 : i > 4 ? 2 : 1); }
  for (const s of [-1, 1]) { const W = [[.10, .22, -.18], [.32, .24, -.24], [.56, .27, -.20], [.78, .22, -.22], [1.02, .10, -.22], [1.22, -.06, -.20], [1.33, -.20, -.26]]; for (let i = 0; i < W.length - 1; i++) { const a = W[i], b = W[i + 1]; quad([s * a[0], .06, a[1]], [s * b[0], .06, b[1]], [s * b[0], .06, b[2]], [s * a[0], .06, a[2]], i > 3 ? 5 : 4); } }
  quad([-.04, .03, -.36], [.04, .03, -.36], [.13, .03, -.93], [-.13, .03, -.93], 4);
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.Float32BufferAttribute(K, 1));
  const r = rng(5), s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = r(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const own = { uFl: { value: new V3() }, uFlS: { value: .16 }, uFlR: { value: 9 }, uFlC: { value: new THREE.Color(.1, .45, 1) }, uFlG: { value: 1 } };
  const m = new THREE.Mesh(g, mat(U, COMMON + /* glsl */`attribute vec4 aS;attribute float aK;uniform vec3 uFl;uniform float uFlS,uFlR;varying vec3 vN,vW;varying float vH,vX,vK;
  vec3 pth(float t){float a=aS.x*TAU,b=aS.y*TAU;float R=uFlR*(.35+.9*aS.z);return vec3(sin(a+t*(.35+.2*aS.w))*R*1.5+sin(b+t*.9)*1.1,(aS.w-.45)*R*.55+sin(b+t*.7)*.9+.7*sin(t*.5+a*2.),cos(a*1.3+t*(.31+.2*aS.w))*R*1.2+cos(b+t*.8));}
  void main(){vec3 c=pth(uT),e=pth(uT+.05);vec3 f=normalize((e-c)*.8+vec3(0.,0.,.06));vec3 rt=normalize(cross(vec3(0.,1.,0.),f)),up=cross(f,rt);
    float ph=uT*(15.+5.*aS.w)+aS.x*50.;float gld=smoothstep(-.2,.35,sin(uT*(1.3+aS.y)+aS.z*40.)+.35);float A=.85*gld;vec3 p=position;float ax=abs(p.x);
    if(aK>3.5&&ax>.09){float o=ax-.09;float a1=A*sin(ph)+.10,a2=A*sin(ph-.8)*1.15;float in_=min(o,.48),ou=max(0.,o-.48);float f=(1.-gld)*.55+.35*max(0.,cos(ph))*A;p.y+=in_*sin(a1)+ou*sin(a2);ax=.09+in_*cos(a1)*(1.-.35*f)+ou*cos(a2)*(1.-.75*f);p.x=sign(p.x)*ax;p.z-=o*f*.45;}
    float nr=length(uFl+c-uCamPos);p*=uFlS*(.8+.4*aS.y)*smoothstep(1.3,4.,nr);
    vec3 w=uFl+c+rt*p.x+up*p.y+f*p.z;vW=w;vH=aS.y;vX=abs(position.x);vK=aK;vN=vec3(0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  ENV + `uniform vec3 uFlC;uniform float uFlG;varying vec3 vN,vW;varying float vH,vX,vK;void main(){vec3 V=normalize(uCamPos-vW),N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,V)<0.)N=-N;
    vec3 b=vK<.5?vec3(.03,.112,.39):vK<1.5?vec3(.38,.118,.036):vK<2.5?vec3(.66,.63,.58):vK<3.5?vec3(.02):vec3(.026,.105,.36);if(vK>3.5){b=mix(b,vec3(.03,.032,.045),smoothstep(.85,1.25,vX));if(N.y<-.05)b=mix(vec3(.24,.22,.20),b,.15);}b*=.8+.4*vH;
    float nl=dot(N,uSun);vec3 c=b*(uSunC*(sat(nl*.8+.2)*1.05+(vK>3.5?.35*sat(-nl):0.))+mix(uHor*.5,uZen*1.2+uHor*.25,N.y*.5+.5)*1.2+uFlG*.12);
    float d=length(uCamPos-vW);c=mix(c,skyLite(normalize(vec3(-V.x,.05,-V.z))),1.-exp(-pow(d*.014,1.5)));gl_FragColor=vec4(c,1.);}`, own, { side: THREE.DoubleSide }));
  m.frustumCulled = false; m.userData = own; return m;
}

// ---------------------------------------------------------------- winter: crystals that ring with each plucked string
export function makeCrystals(U, n, place, plucks, clear) {
  const pts = [[1, 0], [1.0, .62], [.72, .80], [.0, 1]].map(p => new THREE.Vector2(...p)); let g0 = new THREE.LatheGeometry(pts, 6).toNonIndexed(); g0.computeVertexNormals();
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', g0.attributes.position); g.setAttribute('normal', g0.attributes.normal); g.setAttribute('uv', g0.attributes.uv);
  const r = rng(31), P = [], Q = [], T = [];
  for (let i = 0; i < n; i++) { const c = place(i, r); P.push(c.x, c.y, c.z, r()); Q.push(c.w, c.h, r() * 6.28, i % 8); T.push(c.tx, c.tz); }
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(P), 4)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(Q), 4)); g.setAttribute('aT', new THREE.InstancedBufferAttribute(new Float32Array(T), 2)); g.instanceCount = n;
  const own = { uPl: { value: plucks }, uCrA: { value: 1 }, uHero: { value: new V3() }, uLamp: { value: new V3(0, -99, 0) }, uCrack: { value: 0 }, uAl: { value: clear ? .30 : 1 } };
  const m = new THREE.Mesh(g, mat(U, COMMON + `attribute vec4 aP,aQ;attribute vec2 aT;uniform float uPl[8];varying vec3 vN,vW,vL;varying vec4 vI;
  void main(){vec3 p=position;float c=cos(aQ.z),s=sin(aQ.z);p.xz=mat2(c,-s,s,c)*p.xz;vec3 n=normal;n.xz=mat2(c,-s,s,c)*n.xz;n=normalize(n*vec3(1.,aQ.x/aQ.y,1.));float nr=length(uCamPos.xz-aP.xz-aT*aQ.y*.5);float kp=aQ.y>6.?1.:smoothstep(.55+aQ.x,2.3+aQ.x,nr);p*=vec3(aQ.x*(.4+.6*kp),aQ.y*max(kp,.001),aQ.x*(.4+.6*kp));p.xz+=aT*p.y;vL=vec3(position.x,position.y,position.z);vW=p+aP.xyz;vN=n;vI=vec4(aP.w,uPl[int(aQ.w+.5)],aQ.x,aQ.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
  ENV + /* glsl */`uniform float uCrA,uCrack,uAl;uniform vec3 uHero,uLamp;varying vec3 vN,vW,vL;varying vec4 vI;
  void main(){vec3 V=normalize(uCamPos-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=sat(dot(N,V)),fr=.04+.96*pow(1.-nv,4.);
    vec3 R=refract(-V,N,.76);vec3 q=vW*.22+vI.x*5.;float a=0.,e=0.;float n=mix(4.,8.,uQ);for(float i=0.;i<8.;i++){if(i>=n)break;vec3 p=q+R*(i+.5)*.075*(8./n);float f=vol(p*1.3);float g=vol(p*3.1+.4);a+=smoothstep(.45,.75,f);e+=pow(sat(1.-abs(g-.5)*7.),5.);}a/=n;e/=n;
    vec3 ic=mix(vec3(.02,.10,.20),vec3(.35,.72,.95),a);if(uAl<1.)e*=.30;vec3 c=ic*(uZen+uHor*.6+uSunC*.2)*(.5+.9*vL.y)+skyLite(R)*vec3(.25,.45,.6)*.35;
    c+=(env(reflect(-V,N))+aurora(reflect(-V,N)+vec3(0.,.12,0.))*uAurora*.8)*fr*1.2;
    vec3 hue=mix(vec3(.10,.55,1.),mix(vec3(.45,.25,1.),vec3(.15,1.,.75),step(.5,fract(vI.x*3.7))),.65*step(.35,fract(vI.x*9.1)));
    float up=vL.y;float wave=exp(-pow((up-(1.-vI.y)*1.3)*3.,2.));c+=hue*vI.y*(.25+2.3*e+.9*a+1.6*wave+1.2*pow(1.-nv,2.))*1.5*uCrA;c+=hue*e*.16*uCrA;
    vec3 hl=uHero-vW;c+=vec3(.12,.5,1.)*(e*3.+.35*fr+.25*a)*5./(1.+dot(hl,hl)*1.5)*uCrA;vec3 ll=uLamp-vW;c+=vec3(1.,.5,.16)*(sat(dot(N,normalize(ll)))*.5+e*2.+a*.4)*3./(1.+dot(ll,ll)*.9);
    if(uCrack>0.)c+=vec3(1.,.72,.35)*uCrack*pow(sat(1.-abs(vfbm(vW*.35)-.5)*9.),6.)*7.;
    float d=length(uCamPos-vW);c=mix(c,skyLite(normalize(vec3(-V.x,.04,-V.z))),1.-exp(-pow(d*.017,1.5)));gl_FragColor=vec4(c,uAl<1.?sat(mix(uAl,1.,fr)+e*.18+uCrack*.12):1.);}`, own, clear ? { transparent: true, depthWrite: false } : {}));
  m.frustumCulled = false; m.renderOrder = clear ? 3 : 0; m.userData = own; return m;
}

// ---------------------------------------------------------------- the seeker: wool, wind, a steady walk and a lantern
export function makeSeeker(U, lantern) {
  const P = [], N = [], M = [], T = [], put = (g, m) => { g = g.index ? g.toNonIndexed() : g; P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); const uv = g.attributes.uv; for (let i = 0; i < g.attributes.position.count; i++) { M.push(m); T.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0); } };
  const lathe = (pr, n, k = 44) => { const g = new THREE.LatheGeometry(new THREE.SplineCurve(pr.map(p => new THREE.Vector2(...p))).getPoints(k).map(p => new THREE.Vector2(Math.max(.0005, p.x), p.y)), n); return g; };
  put(lathe([[.335, .10], [.318, .22], [.27, .48], [.215, .78], [.180, .98], [.158, 1.10], [.105, 1.19], [.075, 1.215]], 96, 60), 0);            // cloak
  put(lathe([[.262, .86], [.250, .92], [.215, 1.02], [.165, 1.12], [.105, 1.195], [.070, 1.21]], 72, 26), 1);                                      // shoulder cape
  const hood = new THREE.SphereGeometry(.142, 48, 36, PI_ * .5 + .74, PI_ * 2 - 1.48, 0, PI_ * .86); { const a = hood.attributes.position; for (let i = 0; i < a.count; i++) { let x = a.getX(i), y = a.getY(i), z = a.getZ(i); y *= 1.16; z *= 1.10; if (y > .05) z -= (y - .05) * .55; const b = Math.max(0, -z - .06); y -= b * .55; if (z > .05) z += .035; a.setXYZ(i, x * .94, y + 1.325, z); } hood.computeVertexNormals(); } put(hood, 2);
  const face = new THREE.SphereGeometry(.098, 24, 18); face.scale(.86, 1.12, .92); face.translate(0, 1.305, .008); put(face, 3);
  for (const s of [-1, 1]) { const b = new THREE.CapsuleGeometry(.050, .10, 6, 14); b.rotateX(PI_ / 2); b.scale(.95, .85, 1); b.translate(s * .085, .046, .035); put(b, s < 0 ? 4 : 5); const l = new THREE.CylinderGeometry(.052, .056, .20, 14); l.translate(s * .085, .145, -.012); put(l, s < 0 ? 4 : 5); }
  const sl = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.115, 1.06, .02], [.215, .955, .05], [.285, .90, .14], [.325, .915, .225]].map(p => new V3(...p))), 24, .058, 18); { const a = sl.attributes.position; for (let i = 0; i < a.count; i++) { const k = Math.floor(i / 19) / 24; if (k > .7) { const y = a.getY(i); a.setY(i, y - (k - .7) * .20 * (y < .92 ? 1 : 0)); } } sl.computeVertexNormals(); } put(sl, 6);
  const hand = new THREE.SphereGeometry(.034, 16, 12); hand.scale(.85, .95, 1.2); hand.translate(.332, .925, .255); put(hand, 7);
  const rib = new THREE.PlaneGeometry(1, 1, 30, 3); rib.translate(.5, 0, 0); put(rib, 8);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aM', new THREE.Float32BufferAttribute(M, 1)); g.setAttribute('aUV', new THREE.Float32BufferAttribute(T, 2));
  const own = { uStep: { value: 0 }, uGo: { value: 1 }, uLan: { value: new V3() }, uLit: { value: 1 } };
  const m = new THREE.Mesh(g, mat(U, COMMON + /* glsl */`attribute float aM;attribute vec2 aUV;uniform float uStep,uGo;varying vec3 vN,vW,vL;varying float vM;varying vec2 vU;
    float sw(vec3 p){return n2(vec2(p.y*2.3+uT*.9,atan(p.x,p.z)*1.4+uT*.5))-.5;}
    vec3 cloth(vec3 p){float lo=sat((1.08-p.y)/1.0);float a=atan(p.x,p.z);
      float f=sin(a*9.+1.3+.8*sin(p.y*3.))*.55+sin(a*17.+p.y*2.)*.25+sin(a*5.-.7)*.4;p.xz*=1.+lo*lo*.115*f;
      p.z-=lo*lo*(.13*uGo+.05)+lo*.055*sw(p)*2.;p.x+=lo*lo*.05*sin(uT*1.3+p.y*3.);
      float st=sin(uStep);p.z+=uGo*lo*lo*.10*st*sign(p.x)*smoothstep(0.,.12,abs(p.x))*smoothstep(-.05,.2,p.z);p.y+=lo*lo*.012*f;return p;}
    void main(){vM=aM;vU=aUV;vec3 p=position,n=normal;float bob=.022*uGo*abs(cos(uStep));
      if(aM<1.5){vec3 q=cloth(p);float e=.012;vec3 t=normalize(cross(vec3(0.,1.,0.),vec3(n.x,0.,n.z)+1e-4)),b=vec3(0.,1.,0.);vec3 pa=p+t*e,pb=p+b*e-vec3(n.x,0.,n.z)*0.;n=normalize(cross(cloth(pb)-q,cloth(pa)-q));if(dot(n,normal)<0.)n=-n;p=q;if(aM>.5)p.xz*=1.02;p.y+=bob;}
      else if(aM>3.5&&aM<5.5){float ph=uStep+(aM<4.5?0.:PI);float s=sin(ph);p.z+=uGo*.155*s;float li=max(0.,cos(ph));p.y+=uGo*.062*li;p.yz=mix(p.yz,rot(-.55*li*uGo)*(p.yz-vec2(.05,.155*s))+vec2(.05,.155*s),step(.01,li));}
      else if(aM>7.5){float x=aUV.x;float w=aUV.y-.5;p=vec3(-.055+.05*sin(x*5.+uT*2.1)*x,1.165-.10*x*x+.055*sin(x*8.-uT*5.)*x,-.085-x*.44);p+=vec3(.012,1.,.1)*w*.066*(1.-.25*x)+vec3(.035*sin(x*11.-uT*6.+w*2.)*x,0.,0.);n=normalize(vec3(1.,.15*cos(x*8.-uT*5.),.35*cos(x*11.-uT*6.)));p.y+=bob;}
      else p.y+=bob;
      vL=p;mat3 M=mat3(modelMatrix);vN=M*n/length(M[0]);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    ENV + /* glsl */`uniform vec3 uLan;uniform float uLit;varying vec3 vN,vW,vL;varying float vM;varying vec2 vU;void main(){vec3 V=normalize(uCamPos-vW),N=normalize(vN);bool bk=dot(N,V)<0.;if(bk)N=-N;float nv=sat(dot(N,V));
      vec2 q=vM<1.5?vec2(atan(vL.x,vL.z)*26.,vL.y*92.):vL.xy*90.+vL.z*40.;float wv=.5+.5*sin(q.x*3.)*sin(q.y*1.7);float det=smoothstep(1.2,.2,fwidth(q.y));float nap=n2(q*.33)*.6+n2(q*.09+7.)*.4;
      vec3 al=vM<2.5||vM>5.5&&vM<6.5?mix(vec3(.105,.030,.022),vec3(.235,.066,.040),nap):vM<3.5?vec3(.006):vM<5.5?vec3(.040,.026,.018):vM<7.5?vec3(.055,.036,.026):mix(vec3(.022,.07,.22),vec3(.04,.13,.36),nap);
      if(vM<.5){float hem=smoothstep(.20,.13,vL.y);al=mix(al,vec3(.42,.44,.48),hem*smoothstep(.35,.65,nap)*.6);}if(vM>.5&&vM<1.5)al*=smoothstep(.862,.885,vL.y)*.35+.72;al*=1.-.25*det*wv;if(bk)al*=.35;
      float ao=vM<.5?mix(1.,.45,smoothstep(.80,.96,vL.y)*smoothstep(1.03,.95,vL.y)):1.;
      vec3 c=al*(uSunC*sat(dot(N,uSun)*.85+.15)+mix(uHor*.4,uZen*1.6+uHor*.4,N.y*.5+.5)*ao*1.3+vec3(.05,.42,.30)*uAurora*.20*sat(N.y*.6+.4));
      vec3 l=uLan-vW;float d=length(l);c+=al*vec3(1.,.50,.17)*uLit*(sat(dot(N,l/d))*.95+.10)*.42/(d*d+.035);
      c+=(uHor*1.2+vec3(.06,.34,.28)*uAurora+uSunC*.25*sat(dot(-V,uSun)))*pow(1.-nv,3.5)*(vM>2.5&&vM<3.5?0.:.28);gl_FragColor=vec4(c,1.);}`, own, { side: THREE.DoubleSide }));
  m.frustumCulled = false; const o = new THREE.Group(); o.add(m, lantern); lantern.scale.setScalar(1.55); lantern.position.set(.334, .70, .262); o.userData = own; return o;
}

// ---------------------------------------------------------------- the trail left behind: one print for each step on the snow-dusted ice
export function makePrints(U, list) {
  const b = new THREE.PlaneGeometry(1, 1), g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(list.flat()), 4)); g.setAttribute('aY', new THREE.InstancedBufferAttribute(new Float32Array(list.map(p => p[4])), 1)); g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(list.map(p => p.slice(0, 4)).flat()), 4)); g.instanceCount = list.length;
  const m = new THREE.Mesh(g, mat(U, COMMON + `attribute vec4 aP;attribute float aY;varying vec2 vQ;varying float vA;varying vec3 vW;void main(){vQ=position.xy*2.;vA=uT-aP.w;float c=cos(aY),s=sin(aY);vec2 q=position.xy*vec2(.125,.24);vec3 w=aP.xyz+vec3(q.x*c+q.y*s,0.,-q.x*s+q.y*c);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    COMMON + `varying vec2 vQ;varying float vA;varying vec3 vW;void main(){if(vA<0.)discard;vec2 q=vQ;float sole=length((q-vec2(0.,.30))/vec2(.62,.62)),heel=length((q-vec2(0.,-.55))/vec2(.50,.38));float d=min(sole,heel)+(n2(vW.xz*60.)-.5)*.22;float in_=smoothstep(1.,.82,d),rim=smoothstep(1.45,1.05,d)*(1.-in_);float tr=.5+.5*sin(q.y*26.);vec3 c=mix(vec3(.50,.62,.74)*.30,vec3(.030,.055,.085)*(.8+.4*tr),in_)+vec3(1.,.45,.14)*exp(-vA*.7)*.10;gl_FragColor=vec4(c,sat(in_*.80+rim*.55)*smoothstep(0.,.25,vA));}`, {}, { transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 1; return m;
}

// ---------------------------------------------------------------- the glacier: columns lifted by something passing underneath
export function makeColumns(U, side) {
  const e = .93, pts = [[1, -6], [1, -.07], [e, 0], [0, 0]].map(p => new THREE.Vector2(...p)); const g0 = new THREE.LatheGeometry(pts, 6).toNonIndexed(); g0.computeVertexNormals();
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', g0.attributes.position); g.setAttribute('normal', g0.attributes.normal);
  const n = side * side, P = new Float32Array(n * 3); for (let j = 0, k = 0; j < side; j++) for (let i = 0; i < side; i++, k++) { P[k * 3] = (i - side / 2 + (j & 1) * .5) * 1.0; P[k * 3 + 1] = (j - side / 2) * .866; P[k * 3 + 2] = Math.abs(Math.sin(k * 127.1) * 43758.5) % 1; }
  g.setAttribute('aC', new THREE.InstancedBufferAttribute(P, 3)); g.instanceCount = n;
  const own = { uWorm: { value: 0 }, uLift: { value: 1 }, uSide: { value: 1 }, uLayers: { value: 1 } };
  const m = new THREE.Mesh(g, mat(U, COMMON + /* glsl */`attribute vec3 aC;uniform float uWorm,uLift,uSide,uLayers;varying vec3 vN,vW,vL;varying vec4 vI;
  vec2 sp(float a){return vec2(9.*sin(a*.23)+4.*sin(a*.51+1.),9.*sin(a*.17+.7)+4.*cos(a*.43));}
  void main(){
    vec2 c=aC.xy;float h=0.,hot=0.;
    for(float i=0.;i<14.;i++){float a=uWorm-i*1.15;vec2 q=c-sp(a);float w=2.7*(1.-i/16.);float b=exp(-dot(q,q)/(w*w));h=max(h,b*(1.25-.05*i)*(1.+.35*sin(a*2.4)));hot=max(hot,b*(1.-i/14.));}
    float amb=(n2(c*.16+uT*.05)-.5)*.9+(aC.z-.5)*.22;
    float rip=0.;vec2 o=vec2(15.*uSide,0.);float dd=length(c-o);for(float k=0.;k<5.;k++){if(k>=uLayers)break;float r=mod(uBeat*2.2+k*6.3,34.);rip+=exp(-pow((dd-r)*.85,2.))*(1.-r/36.);}
    float y=amb+h*uLift+rip*.45*(.4+uKick);
    vec3 p=position*vec3(.485,1.,.485);p.y=p.y+y;vL=position;vI=vec4(hot,rip,aC.z,h);vW=vec3(c.x,0.,c.y)+p;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
  ENV + /* glsl */`uniform float uSide;varying vec3 vN,vW,vL;varying vec4 vI;void main(){vec3 V=normalize(uCamPos-vW),N=normalize(vN);float nv=sat(dot(N,V)),fr=.05+.95*pow(1.-nv,5.);
    float top=smoothstep(-.09,-.0,vL.y);float rad=length(vL.xz);float edge=smoothstep(.10,.0,abs(vL.y+.035))*step(-.09,vL.y);
    vec3 b=mix(vec3(.012,.018,.03),vec3(.05,.10,.15),vfbm(vW*.35));vec3 c=b*(.6+uZen*2.);
    vec3 lp=vec3(17.*uSide,5.,0.);vec3 l=lp-vW;float ld=length(l);l/=ld;c+=b*uChord*sat(dot(N,l))*(30.+34.*uMid)/(1.+ld*ld*.016);c+=uChord*pow(sat(dot(reflect(-V,N),l)),24.)*fr*4.;
    c+=env(reflect(-V,N))*fr*.9;c+=uChord*pow(sat(1.-abs(reflect(-V,N).y-.18)*4.),3.)*fr*.55;
    c+=mix(uChord,vec3(1.),.15)*edge*(vI.y*1.5*(.4+uKick)+.025);
    float side=1.-top;c+=mix(vec3(1.,.40,.10),uChord,.35)*vI.x*vI.x*(side*exp(vL.y*.55)*2.6+edge*2.)*(.7+.8*uKick);
    float d=length(uCamPos-vW);c*=exp(-d*.035);gl_FragColor=vec4(c,1.);}`, own));
  m.frustumCulled = false; m.userData = own; return m;
}

// ---------------------------------------------------------------- the serpent: thousands of plates threaded on one curve
export const wyrm = {
  knot: (a, o = new V3()) => o.set(17 * Math.sin(a * .11) + 3.2 * Math.sin(a * .29), 8 * Math.sin(a * .17 + 1) + 1.3 * Math.cos(a * .37), 17 * Math.cos(a * .11) + 3.2 * Math.cos(a * .23)),
  tunnel: (a, o = new V3()) => o.set(9 * Math.sin(a * .043) + 3 * Math.sin(a * .097), 6 * Math.cos(a * .051) + 2 * Math.sin(a * .117), a),
};
export function makeWyrm(U, rings, plates) {
  const o6 = [[0, 1.05], [.62, .42], [.52, -.7], [0, -1], [-.52, -.7], [-.62, .42]], P = [], E = [];
  for (let i = 0; i < 6; i++) { const a = o6[i], b = o6[(i + 1) % 6]; P.push(0, .05, .24, ...a, 0, ...b, 0); E.push(1, 0, 0); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(E, 1));
  const I = new Float32Array(rings * plates * 3); let k = 0; const r = rng(3); for (let i = 0; i < rings; i++) for (let j = 0; j < plates; j++) { I[k++] = i; I[k++] = (j + (i & 1) * .5) / plates; I[k++] = r(); }
  g.setAttribute('aI', new THREE.InstancedBufferAttribute(I, 3)); g.instanceCount = rings * plates;
  const own = { uMode: { value: 0 }, uHead: { value: 0 }, uRad: { value: 1.1 }, uGap: { value: .17 }, uOpen: { value: .2 }, uN: { value: rings }, uPlN: { value: plates }, uTone: { value: new THREE.Color(.5, .55, .65) }, uCol: { value: new THREE.Color(1, .5, .1) }, uColMix: { value: 0 }, uPh: { value: 0 }, uSolo: { value: 0 } };
  const m = new THREE.Mesh(g, mat(U, COMMON + /* glsl */`attribute float aE;attribute vec3 aI;uniform int uMode;uniform float uHead,uRad,uGap,uOpen,uN,uPlN,uPh,uSolo;varying vec3 vN,vW;varying vec4 vI;varying float vE;varying vec2 vQ;
  vec3 C(float a){
    if(uMode==0)return vec3(17.*sin(a*.11)+3.2*sin(a*.29),8.*sin(a*.17+1.)+1.3*cos(a*.37),17.*cos(a*.11)+3.2*cos(a*.23));
    if(uMode==1)return vec3(9.*sin(a*.043)+3.*sin(a*.097),6.*cos(a*.051)+2.*sin(a*.117),a);
    float R=3.5+1.3*sin(a*.11+uT*.2+uPh);float w=(a-uHead)*.050*(uPh>1.6?-1.:1.)+.20*sin(a*.21-uT*.9)+uPh;return vec3(cos(w)*R*1.35,sin(w)*R,a);
  }
  void main(){
    float i=aI.x,a,u=i/uN,rad=uRad;
    if(uMode==1){a=(floor(uHead/uGap)+i-6.)*uGap;}else a=uHead-i*uGap;
    float rp=mod(floor(a/uGap+.5),1000.);
    vec3 c=C(a),t=normalize(C(a+.08)-C(a-.08));if(uMode!=1)t=t; vec3 s=normalize(cross(t,vec3(0.,1.,.001))),n=cross(s,t);
    float an=aI.y*TAU;vec3 od=s*cos(an)+n*sin(an),td=-s*sin(an)+n*cos(an);
    float prof=1.;if(uMode!=1){prof=smoothstep(0.,.045,u)*(.72+.28*smoothstep(.0,.02,u))*pow(1.-u,.55)*(1.+.35*exp(-pow((u-.045)*38.,2.)));prof*=1.+.07*sin(i*.35-uBeat*PI);}
    float pul=exp(-pow(fract(u*2.2-uBeat*.25+.5)-.5,2.)*90.);
    float sol=uSolo*exp(-u*7.);float op=uOpen+.38*uKick*step(.55,aI.z)+.5*pul+sol*(.55+.35*sin(i*.7-uT*26.));prof*=1.+.16*sol*sin(i*.55-uT*22.);
    float dorsal=pow(max(0.,sin(an)),14.);if(uMode==1)dorsal=0.;
    vec3 q=position;float w=TAU*rad*prof/uPlN*.92;float l=uGap*length(C(a+.5)-C(a-.5))*1.9*(uMode==1?1.:mix(.6,1.,prof));
    float tl=(uMode==1)?-1.:1.;
    vec3 fw=normalize(-t*cos(op)+od*sin(op)*tl),up=normalize(od*cos(op)*tl+t*sin(op));
    vec3 p=c+od*rad*prof+td*q.x*w+fw*(q.y+.6)*l*(1.+dorsal*1.8)*.62+up*q.z*w*1.1+od*dorsal*(q.y+1.)*rad*.42*prof;
    vE=aE;vQ=position.xy;vI=vec4(u,pul,aI.z,rp);vW=p;vN=vec3(0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  ENV + /* glsl */`uniform vec3 uTone,uCol;uniform float uColMix,uSolo;uniform int uMode;varying vec3 vN,vW;varying vec4 vI;varying float vE;varying vec2 vQ;
  void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));vec3 V=normalize(uCamPos-vW);if(dot(N,V)<0.)N=-N;float nv=sat(dot(N,V)),fr=.10+.90*pow(1.-nv,5.);
    vec3 ch=mix(uChord,uCol,uColMix);vec3 R=reflect(-V,N);
    vec3 base=uTone*(.5+.7*vI.z);vec3 iri=.5+.5*cos(TAU*(nv*.9+vI.x*3.+vec3(0.,.33,.67)));base=mix(base,iri*.8,.30);
    vec3 c=base*(uSunC*sat(dot(N,uSun))*1.0+uZen*.5+ch*.10)+env(R)*mix(base,vec3(1.),fr)*(.45+fr);c+=uSunC*pow(sat(dot(R,uSun)),40.)*1.4;
    float seam=smoothstep(.16,.0,vE);float hr=mod(vI.w,8.);
    float run=vI.y;c+=ch*seam*(.28+2.4*run+.9*uKick*step(.6,vI.z));c+=mix(ch,vec3(1.),.35)*run*run*.55*vE;
    if(uMode==1){float ba=exp(-pow(mod(vI.w-uBeat*8.,32.)-8.,2.)*.12);c+=ch*(seam*2.6+.25)*ba*2.4;c+=ch*seam*.35+uTone*ch*.35*(.4+uMid)/(1.+.02*pow(length(uCamPos-vW),2.));vec3 al=mix(vec3(1.,.5,.14),vec3(.18,.45,1.),sat(ch.r*1.25-.15));c+=al*step(.955,vI.z)*(.15+1.5*uKick)*(.25+vE)*smoothstep(2.,9.,length(uCamPos-vW));}
    float d=length(uCamPos-vW);if(uMode==1)c=mix(ch*.05,c,exp(-pow(d*.022,1.5)));
    if(uSolo>0.){float w_=exp(-vI.x*9.);c+=ch*seam*uSolo*w_*(3.2+2.*sin(vI.x*160.-uT*24.));c+=ch*uSolo*w_*.35;}
    if(uMode!=1&&vI.x<.03)c+=mix(ch,vec3(1.,.9,.7),.4)*smoothstep(.03,0.,vI.x)*2.2;
    gl_FragColor=vec4(c,1.);}`, own, { side: THREE.DoubleSide }));
  m.frustumCulled = false; m.userData = own; return m;
}

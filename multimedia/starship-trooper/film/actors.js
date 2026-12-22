// Halcyon: everything that is real geometry. All motion is a pure function of film time.
import * as THREE from 'three';
import { COMMON, SKY } from './glsl.js';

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

// ---------------------------------------------------------------- the bird
const BONE = /* glsl */`
uniform float uFlap,uAmpl,uSpread;
void bone(float v,out vec3 p,out vec3 d){
  float A=uAmpl;float a1=A*.80*sin(uFlap)+.10,a2=A*.92*sin(uFlap-.55)-.02,a3=A*1.15*sin(uFlap-1.15)-.10;
  float fold=.42*max(0.,cos(uFlap-.3))*A+(1.-uSpread)*1.1;
  vec3 d1=normalize(vec3(cos(a1),sin(a1),.30)),d2=normalize(vec3(cos(a2),sin(a2),-.06-fold*.7)),d3=normalize(vec3(cos(a3),sin(a3),-.42-fold*1.3));
  vec3 P0=vec3(.07,.05,.13),P1=P0+d1*.42,P2=P1+d2*.60;
  if(v<.3){p=mix(P0,P1,v/.3);d=mix(d1,d2,v/.6);}else if(v<.7){p=mix(P1,P2,(v-.3)/.4);d=mix(d1,d2,.5+(v-.3)*.8);}else{p=P2+d3*.42*(v-.7)/.3;d=mix(d2,d3,.4+(v-.7)*2.);}
  d=normalize(d);
}`;
export function makeBird(U) {
  const own = { uFlap: { value: 0 }, uAmpl: { value: .6 }, uSpread: { value: 1 }, uGlow: { value: 1 }, uTint: { value: new THREE.Color(.05, .35, 1) }, uHot: { value: new THREE.Color(.55, .92, 1) }, uDiss: { value: 0 } };
  const base = new THREE.PlaneGeometry(1, 1, 4, 10); base.translate(0, .5, 0);
  const F = [], G = [], r = rng(7);
  for (const s of [-1, 1]) {
    const row = (n, a, b, id, len, wid) => { for (let i = 0; i < n; i++) { const x = n > 1 ? i / (n - 1) : 0, v = a + (b - a) * x; F.push(s, v, id, r()); G.push(len(x) * (.96 + .08 * r()), wid(x), x); } };
    row(11, .70, 1.0, 0, x => .74 + .34 * Math.sin(x * 2.3 + .35), x => .085 - .018 * x);        // primaries
    row(17, .05, .69, 1, x => .46 + .22 * x, () => .085);                                       // secondaries
    row(26, .05, .98, 2, x => .30 + .12 * Math.sin(x * 3), () => .066);                          // greater coverts
    row(30, .03, .96, 3, x => .19 + .06 * Math.sin(x * 3), () => .054);                          // median
    row(32, .02, .92, 4, x => .11 + .03 * Math.sin(x * 3), () => .044);                          // lesser
  }
  for (let i = 0; i < 13; i++) { const x = i / 12 * 2 - 1; F.push(0, x, 5, r()); G.push(.78 + .42 * Math.abs(x) ** 1.6, .075, Math.abs(x)); }
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position);
  g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(F), 4)); g.setAttribute('aG', new THREE.InstancedBufferAttribute(new Float32Array(G), 3)); g.instanceCount = F.length / 4;
  const vs = COMMON + BONE + /* glsl */`
  attribute vec4 aF;attribute vec3 aG;varying vec2 vQ;varying vec3 vN,vW;varying vec3 vK;
  void main(){
    float sd=aF.x,row=aF.z;vec3 p,d,dir,nn;vec2 q=vec2(position.x*2.,position.y);
    if(row<4.5){
      bone(aF.y,p,d);vec3 back=normalize(vec3(.10+.10*aF.y,-.03,-1.));
      float tip=smoothstep(.62,1.02,aF.y);dir=normalize(mix(back,d+vec3(0.,0.,-.35),tip*.93));
      nn=normalize(cross(d,back));if(nn.y<0.)nn=-nn;
      p+=nn*(.012*row+.004*aG.z)+dir*(-.02*row);
      vec3 w=normalize(cross(nn,dir));
      float load=-cos(uFlap-1.3)*uAmpl;
      float y=q.y*aG.x;p+=dir*y+w*q.x*aG.y*.5+nn*(q.y*q.y*aG.x*(.10+.20*load)*(.35+tip)+.012*(1.-q.x*q.x));
      p+=nn*.02*sin(uT*9.+aF.w*30.)*q.y*q.y;
      if(sd<0.){p.x=-p.x;nn.x=-nn.x;}
    }else{
      float a=aF.y*(.34+.16*uSpread);dir=normalize(vec3(sin(a),-.05,-cos(a)));nn=vec3(0.,1.,0.);vec3 w=normalize(cross(nn,dir));
      p=vec3(0.,.02,-.42)+dir*q.y*aG.x+w*q.x*aG.y*.5+nn*(.012*(1.-q.x*q.x)+.03*sin(uFlap-1.8-q.y*1.6)*q.y-.01*abs(aF.y));
    }
    vQ=q;vK=vec3(row,aF.y,aF.w);vec4 w4=modelMatrix*vec4(p,1.);vW=w4.xyz;vN=normalize(mat3(modelMatrix)*nn);gl_Position=projectionMatrix*viewMatrix*w4;
  }`;
  const fs = ENV + /* glsl */`
  uniform float uGlow,uDiss;uniform vec3 uTint,uHot;varying vec2 vQ;varying vec3 vN,vW,vK;
  void main(){
    float y=vQ.y;float sh=min(1.,sqrt(y*9.))*sqrt(max(0.,1.-pow(y,vK.x<.5?5.:3.)));float ax=abs(vQ.x);if(ax>sh)discard;
    if(uDiss>0.&&vol(vW*.35+vK.z)<uDiss*.9)discard;
    vec3 V=normalize(uCamPos-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=sat(dot(N,V));
    float barb=.78+.22*sin(y*110.-ax*34.);float rach=smoothstep(.10,.0,ax)*(1.-y*.6);float ed=smoothstep(.55,1.,ax/max(sh,.01));
    vec3 c=mix(uTint*vec3(.5,.16,.30),uTint*vec3(1.,.75,.85),y*y);c=mix(c,vec3(.02,.62,.72),sat(.5+.5*sin(nv*6.+vK.y*4.+y*2.6+vK.x))*.42);c=mix(c,vec3(.34,.10,.85),sat(.5+.5*sin(nv*4.-vK.y*6.+vK.z*2.))*.30*(1.-y));c*=.72+.5*vK.z;
    if(vK.x<4.5)c=mix(c,uHot*.8,smoothstep(.80,1.,y)*(vK.x<.5?.12:.42));if(vK.x>1.5&&vK.x<2.5)c=mix(c,vec3(1.,.50,.14),smoothstep(.72,.95,y)*.75);
    float lit=.25+.95*sat(dot(N,uSun)*.5+.5);float tr=pow(sat(dot(-V,uSun)),3.);
    c*=barb*(lit*(.22+uSunC*.42)+uGlow*.42);c+=uTint*tr*uSunC*1.1*(1.-ed*.4);
    c+=uHot*(rach*.62+ed*.07+pow(1.-nv,4.)*.35)*uGlow*(.40+.9*uKick)*(.35+.65*y);float puls=exp(-pow((vK.y-fract(uBeat*.5)*1.5+.2)*6.,2.));c+=uHot*puls*(rach+.12)*uGlow*.9*step(vK.x,4.5);
    c+=env(reflect(-V,N))*.10;
    c*=mix(.38,1.,smoothstep(0.,.30,y));
    gl_FragColor=vec4(c,1.);
  }`;
  const wings = new THREE.Mesh(g, mat(U, vs, fs, own, { side: THREE.DoubleSide })); wings.frustumCulled = false;
  // body: a dart, deep blue above and warm below
  const pr = [[0, -.52], [.03, -.44], [.075, -.28], [.112, -.05], [.118, .10], [.095, .25], [.066, .33], [.071, .40], [.078, .46], [.066, .53], [.035, .585], [.012, .605]].map(([x, y]) => new THREE.Vector2(x, y));
  const lath = new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(40).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), 28); lath.rotateX(Math.PI / 2);
  const beak = new THREE.ConeGeometry(.024, .30, 10); beak.rotateX(Math.PI / 2); beak.scale(1, .8, 1); beak.translate(0, -.006, .72);
  const eyeL = new THREE.SphereGeometry(.015, 10, 8); eyeL.translate(.062, .026, .50); const eyeR = eyeL.clone(); eyeR.translate(-.124, 0, 0);
  const body = new THREE.Mesh(merge([[lath, 0], [beak, 1], [eyeL, 2], [eyeR, 2]]), mat(U, COMMON + `
  attribute float aPart;varying vec3 vN,vW,vL;varying float vPt;void main(){vL=position;vPt=aPart;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  ENV + `uniform float uGlow,uDiss;uniform vec3 uTint,uHot;varying vec3 vN,vW,vL;varying float vPt;
  void main(){vec3 V=normalize(uCamPos-vW),N=normalize(vN);float nv=sat(dot(N,V));if(uDiss>0.&&vol(vW*.35)<uDiss*.9)discard;
    float an=atan(vL.x,vL.y);vec2 q=vec2(an*7.,vL.z*42.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-.5;float sc=smoothstep(.62,.15,length(f*vec2(1.,.8)+vec2(0.,.2)));
    vec3 c=mix(vec3(1.,.42,.10),uTint*.85,smoothstep(-.02,.03,vL.y));c=mix(c,vec3(.95),smoothstep(.035,.0,length(vec2(abs(vL.x)-.055,vL.y+.012)))*smoothstep(.33,.36,vL.z)*smoothstep(.47,.44,vL.z)*.8);
    if(vPt>.5)c=vec3(.05,.05,.07);
    float lit=.25+.95*sat(dot(N,uSun)*.5+.5);c*=(.55+.6*sc)*(lit*(.35+uSunC*.55)+uGlow*.38);c+=uHot*pow(1.-nv,2.6)*uGlow*.8;c+=env(reflect(-V,N))*(vPt>.5?.5:.12);
    if(vPt>1.5)c=uHot*(1.6+uKick*2.);gl_FragColor=vec4(c,1.);}`, own));
  body.frustumCulled = false;
  const o = new THREE.Group(); o.add(wings, body); o.userData = own; return o;
}

// ---------------------------------------------------------------- the starship the bird becomes
export function makeShip(U) {
  const own = { uGlow: { value: 1 }, uThrust: { value: 1 } };
  const pr = [[0, -1.5], [.10, -1.48], [.16, -1.2], [.20, -.6], [.215, 0], [.19, .6], [.13, 1.2], [.065, 1.8], [.02, 2.35], [0, 2.6]].map(p => new THREE.Vector2(...p));
  const hull = new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(48).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), 10); hull.rotateX(Math.PI / 2); hull.scale(1, .72, 1);
  const blade = (pts, th) => { const s = new THREE.Shape(); s.moveTo(...pts[0]); s.bezierCurveTo(...pts[1]); s.bezierCurveTo(...pts[2]); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 2, curveSegments: 24 }); g.translate(0, 0, -th / 2); return g; };
  const wing = (sd, up, sc, z) => { const g = blade([[.1, .75], [1.1, .55, 1.9, -.4, 2.5, -1.75], [1.6, -.95, .8, -.8, .1, -.75]], .045); g.rotateX(Math.PI / 2); g.scale(sc, 1, sc); g.rotateZ(up); if (sd < 0) g.scale(-1, 1, 1); g.translate(0, 0, z); if (sd < 0) { const p = g.index ? g.toNonIndexed() : g; const a = p.attributes.position.array; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { const x = a[i + 3 + k]; a[i + 3 + k] = a[i + 6 + k]; a[i + 6 + k] = x; } p.computeVertexNormals(); return p; } g.computeVertexNormals(); return g; };
  const ring = new THREE.TorusGeometry(.52, .045, 10, 64); ring.translate(0, 0, -1.28); const ring2 = new THREE.TorusGeometry(.40, .018, 8, 64); ring2.translate(0, 0, -1.42);
  const parts = [[hull, 0], [wing(1, .22, 1, 0), 1], [wing(-1, .22, 1, 0), 1], [wing(1, -.32, .55, -.65), 1], [wing(-1, -.32, .55, -.65), 1], [ring, 2], [ring2, 3]];
  for (let i = 0; i < 4; i++) { const b = new THREE.BoxGeometry(.4, .03, .16); b.translate(.33, 0, -1.28); b.rotateZ(i * Math.PI / 2 + Math.PI / 4); parts.push([b, 0]); }
  const vs = COMMON + `attribute float aPart;varying vec3 vN,vW,vL;varying float vPt;void main(){vL=position;vPt=aPart;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
  const hullM = mat(U, vs, ENV + `uniform float uGlow;varying vec3 vN,vW,vL;varying float vPt;
  void main(){vec3 V=normalize(uCamPos-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=sat(dot(N,V)),fr=.12+.88*pow(1.-nv,5.);
    vec2 q=vPt<.5?vec2(atan(vL.x,vL.y)*3.2,vL.z*5.):vL.xz*4.6;vec2 c1=floor(q),f=abs(fract(q)-.5);float ln=smoothstep(.465,.49,max(f.x,f.y));float h=h21(c1+vPt*9.);
    vec3 base=mix(vec3(.03,.13,.42),vec3(.10,.34,.72),step(.6,h)*.6);base=mix(base,vec3(.95,.38,.10),vPt<.5?smoothstep(-.02,-.06,vL.y)*.85:smoothstep(.10,.02,abs(vL.z+.52*vL.x*.72-.30+.10*vL.x*vL.x))*.9);
    vec3 c=base*(uSunC*sat(dot(N,uSun))*1.1+uZen*.6+uHor*.3*(.5-.5*N.y)+uChord*.25*sat(dot(N,normalize(vec3(-.3,.5,.8)))));
    vec3 r=reflect(-V,N);c+=env(r)*mix(base,vec3(1.),fr)*(.35+fr)*(.7+.5*h);c*=1.-.75*ln;
    c+=uSunC*pow(sat(dot(r,uSun)),70.)*2.;
    float led=0.;if(vPt>.5&&vPt<1.5){float e=abs(fract(vL.x*.5-uBeat*.5)-.5);led=smoothstep(.012,.0,abs(vL.z+.52*vL.x*.72-.30+.10*vL.x*vL.x))*(.35+1.8*smoothstep(.12,0.,e));}
    if(vPt<.5)led=step(.88,h)*step(abs(f.y),.10)*step(f.x,.3)*step(.0,vL.y)*1.2;
    c+=mix(uChord,vec3(.5,.85,1.),.6)*led*2.2*uGlow;if(vPt>1.5)c+=mix(vec3(.35,.7,1.),uChord,.35)*(vPt>2.5?3.4:.5)*uGlow*(.6+.9*uKick);
    gl_FragColor=vec4(c,1.);}`, own, { side: THREE.DoubleSide });
  const m = new THREE.Mesh(merge(parts), hullM); m.frustumCulled = false;
  const pg = new THREE.CylinderGeometry(.40, .02, 1, 24, 24, true); pg.rotateX(Math.PI / 2); pg.translate(0, 0, -.5);
  const plume = new THREE.Mesh(pg, mat(U, COMMON + `uniform float uThrust;varying float vZ;varying vec3 vN,vW;void main(){vZ=-position.z;vec3 p=position;p.z=p.z*(3.2+3.*uKick)*uThrust-1.42;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
    COMMON + `uniform float uThrust;varying float vZ;varying vec3 vN,vW;void main(){float nv=abs(dot(normalize(vN),normalize(uCamPos-vW)));float d=.6+.4*sin(vZ*42.-uT*50.);float zz=sat(1.-vZ);float a=pow(nv,1.6)*pow(zz,1.7);gl_FragColor=vec4((mix(vec3(.25,.6,1.),uChord,.35)*a*(1.2+1.2*uKick)*(.7+.3*d)+vec3(1.)*pow(nv,6.)*pow(zz,5.)*1.6)*uThrust,1.);}`, own, { ...ADD, side: THREE.DoubleSide }));
  plume.frustumCulled = false; const o = new THREE.Group(); o.add(m, plume); o.userData = own; return o;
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
export function makeFlock(U, n) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .5, 0, 0, -.35, .42, 0, .12, .42, 0, .12, 0, 0, -.35, .5, 0, -.18, .42, 0, .12, .5, 0, -.18, 1.05, 0, -.28, 0, 0, .5, -.42, 0, .12, 0, 0, -.35, -.42, 0, .12, -.5, 0, -.18, 0, 0, -.35, -.42, 0, .12, -1.05, 0, -.28, -.5, 0, -.18, 0, .0, -.2, .16, 0, -.75, -.16, 0, -.75], 3));
  const r = rng(5), s = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) s[i] = r(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(s, 4)); g.instanceCount = n;
  const own = { uFl: { value: new V3() }, uFlS: { value: .16 }, uFlR: { value: 9 }, uFlC: { value: new THREE.Color(.1, .45, 1) }, uFlG: { value: 1 } };
  const m = new THREE.Mesh(g, mat(U, COMMON + /* glsl */`attribute vec4 aS;uniform vec3 uFl;uniform float uFlS,uFlR;varying vec3 vN,vW;varying float vH,vX;
  vec3 pth(float t){float a=aS.x*TAU,b=aS.y*TAU;float R=uFlR*(.35+.9*aS.z);return vec3(sin(a+t*(.35+.2*aS.w))*R*1.5+sin(b+t*.9)*1.1,(aS.w-.45)*R*.55+sin(b+t*.7)*.9+.7*sin(t*.5+a*2.),cos(a*1.3+t*(.31+.2*aS.w))*R*1.2+cos(b+t*.8));}
  void main(){vec3 c=pth(uT),e=pth(uT+.05);vec3 f=normalize((e-c)*.8+vec3(0.,0.,.06));vec3 rt=normalize(cross(vec3(0.,1.,0.),f)),up=cross(f,rt);
    float fl=sin(uT*(9.+4.*aS.w)+aS.x*50.)*.75;vec3 p=position;float ax=abs(p.x);p.y+=ax*fl*(ax>.6?1.2:.9);float nr=length(uFl+c-uCamPos);p*=uFlS*(.7+.6*aS.y)*smoothstep(1.6,5.5,nr);
    vec3 w=uFl+c+rt*p.x+up*p.y+f*p.z;vN=normalize(up-rt*sign(position.x)*fl*.9);vW=w;vH=aS.y;vX=ax;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  ENV + `uniform vec3 uFlC;uniform float uFlG;varying vec3 vN,vW;varying float vH,vX;void main(){vec3 V=normalize(uCamPos-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 b=mix(uFlC,uFlC.zyx*vec3(1.,.9,.5)+.05,step(.82,vH));vec3 c=b*(uSunC*(.08+.62*sat(dot(N,uSun)))+uZen*.6)*(.55+.6*smoothstep(0.,.7,vX))+b*uSunC*pow(sat(dot(-V,uSun)),3.)*1.4+b*uFlG*(.15+.7*uKick*step(.6,fract(vH*9.)))+vec3(.6,.9,1.)*smoothstep(.75,1.05,vX)*.4*uFlG;gl_FragColor=vec4(c,1.);}`, own, { side: THREE.DoubleSide }));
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
  void main(){vec3 p=position;float c=cos(aQ.z),s=sin(aQ.z);p.xz=mat2(c,-s,s,c)*p.xz;vec3 n=normal;n.xz=mat2(c,-s,s,c)*n.xz;n=normalize(n*vec3(1.,aQ.x/aQ.y,1.));p*=vec3(aQ.x,aQ.y,aQ.x);p.xz+=aT*p.y;vL=vec3(position.x,position.y,position.z);vW=p+aP.xyz;vN=n;vI=vec4(aP.w,uPl[int(aQ.w+.5)],aQ.x,aQ.y);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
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

// ---------------------------------------------------------------- the seeker: a small cloak and a lantern
export function makeSeeker(U) {
  const pr = [[.30, 0], [.27, .18], [.20, .55], [.15, .85], [.165, .95], [.12, 1.08], [.13, 1.18], [.10, 1.30], [.02, 1.38], [0, 1.385]].map(p => new THREE.Vector2(...p));
  const cl = new THREE.LatheGeometry(new THREE.SplineCurve(pr).getPoints(40).map(p => new THREE.Vector2(Math.max(0, p.x), p.y)), 40);
  const arm = new THREE.CylinderGeometry(.03, .05, .42, 8); arm.rotateZ(-1.15); arm.translate(.30, .92, .05);
  const pole = new THREE.CylinderGeometry(.008, .008, .3, 6); pole.translate(.5, .87, .05);
  const own = { uStep: { value: 0 } };
  const m = new THREE.Mesh(merge([[cl, 0], [arm, 0], [pole, 1]]), mat(U, COMMON + `attribute float aPart;uniform float uStep;varying vec3 vN,vW,vL;void main(){vec3 p=position;float lo=1.-sat(p.y);if(aPart<.5&&p.x<.32){float a=atan(p.x,p.z);p.xz*=1.+lo*(.16*sin(a*7.+1.)+.09*sin(a*13.));p.z-=lo*lo*(.22+.10*sin(uT*2.3+p.y*4.));p.x+=lo*.06*sin(uStep);}p.y+=.03*abs(sin(uStep));vL=p;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  ENV + `varying vec3 vN,vW,vL;void main(){vec3 V=normalize(uCamPos-vW),N=normalize(vN);vec3 b=mix(vec3(.10,.05,.05),vec3(.30,.07,.05),n2(vL.xy*vec2(9.,4.)+vL.z*6.));vec3 c=b*(uZen*1.2+uHor*.5+uSunC*.4*sat(dot(N,uSun)));vec3 l=vec3(.5,.70,.05)-vL;c+=b*vec3(1.,.5,.18)*(sat(dot(N,normalize(l)))+.15)*2.2/(.25+dot(l,l)*1.4);c+=(uHor+vec3(.1,.5,.4)*uAurora)*pow(1.-sat(dot(N,V)),3.)*.5;gl_FragColor=vec4(c,1.);}`, own));
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), mat(U, `varying vec2 vUv;void main(){vUv=uv*2.-1.;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);v.xy+=position.xy;gl_Position=projectionMatrix*v;}`, `varying vec2 vUv;uniform float uT;void main(){float r=length(vUv);float f=.9+.1*sin(uT*7.)*sin(uT*3.1);gl_FragColor=vec4(vec3(1.,.52,.18)*f*(exp(-r*r*900.)*14.+exp(-r*9.)*.9*smoothstep(1.,.5,r)),1.);}`, {}, ADD));
  gl.position.set(.5, .70, .05); m.frustumCulled = gl.frustumCulled = false; const o = new THREE.Group(); o.add(m, gl); o.userData = own; return o;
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
  const own = { uMode: { value: 0 }, uHead: { value: 0 }, uRad: { value: 1.1 }, uGap: { value: .17 }, uOpen: { value: .2 }, uN: { value: rings }, uPlN: { value: plates }, uTone: { value: new THREE.Color(.5, .55, .65) }, uCol: { value: new THREE.Color(1, .5, .1) }, uColMix: { value: 0 }, uPh: { value: 0 } };
  const m = new THREE.Mesh(g, mat(U, COMMON + /* glsl */`attribute float aE;attribute vec3 aI;uniform int uMode;uniform float uHead,uRad,uGap,uOpen,uN,uPlN,uPh;varying vec3 vN,vW;varying vec4 vI;varying float vE;varying vec2 vQ;
  vec3 C(float a){
    if(uMode==0)return vec3(17.*sin(a*.11)+3.2*sin(a*.29),8.*sin(a*.17+1.)+1.3*cos(a*.37),17.*cos(a*.11)+3.2*cos(a*.23));
    if(uMode==1)return vec3(9.*sin(a*.043)+3.*sin(a*.097),6.*cos(a*.051)+2.*sin(a*.117),a);
    float R=3.4+1.5*sin(a*.09+uT*.2);float w=a*.16+uPh-uT*.25;return vec3(cos(w)*R*1.35,sin(w)*R,a);
  }
  void main(){
    float i=aI.x,a,u=i/uN,rad=uRad;
    if(uMode==1){a=(floor(uHead/uGap)+i-6.)*uGap;}else a=uHead-i*uGap;
    float rp=mod(floor(a/uGap+.5),1000.);
    vec3 c=C(a),t=normalize(C(a+.08)-C(a-.08));if(uMode!=1)t=t; vec3 s=normalize(cross(t,vec3(0.,1.,.001))),n=cross(s,t);
    float an=aI.y*TAU;vec3 od=s*cos(an)+n*sin(an),td=-s*sin(an)+n*cos(an);
    float prof=1.;if(uMode!=1){prof=smoothstep(0.,.045,u)*(.72+.28*smoothstep(.0,.02,u))*pow(1.-u,.55)*(1.+.35*exp(-pow((u-.045)*38.,2.)));prof*=1.+.07*sin(i*.35-uBeat*PI);}
    float pul=exp(-pow(fract(u*2.2-uBeat*.25+.5)-.5,2.)*90.);
    float op=uOpen+.38*uKick*step(.55,aI.z)+.5*pul;
    float dorsal=pow(max(0.,sin(an)),14.);if(uMode==1)dorsal=0.;
    vec3 q=position;float w=TAU*rad*prof/uPlN*.92;float l=uGap*length(C(a+.5)-C(a-.5))*1.9*(uMode==1?1.:mix(.6,1.,prof));
    float tl=(uMode==1)?-1.:1.;
    vec3 fw=normalize(-t*cos(op)+od*sin(op)*tl),up=normalize(od*cos(op)*tl+t*sin(op));
    vec3 p=c+od*rad*prof+td*q.x*w+fw*(q.y+.6)*l*(1.+dorsal*1.8)*.62+up*q.z*w*1.1+od*dorsal*(q.y+1.)*rad*.42*prof;
    vE=aE;vQ=position.xy;vI=vec4(u,pul,aI.z,rp);vW=p;vN=vec3(0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
  ENV + /* glsl */`uniform vec3 uTone,uCol;uniform float uColMix;uniform int uMode;varying vec3 vN,vW;varying vec4 vI;varying float vE;varying vec2 vQ;
  void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));vec3 V=normalize(uCamPos-vW);if(dot(N,V)<0.)N=-N;float nv=sat(dot(N,V)),fr=.10+.90*pow(1.-nv,5.);
    vec3 ch=mix(uChord,uCol,uColMix);vec3 R=reflect(-V,N);
    vec3 base=uTone*(.5+.7*vI.z);vec3 iri=.5+.5*cos(TAU*(nv*.9+vI.x*3.+vec3(0.,.33,.67)));base=mix(base,iri*.8,.30);
    vec3 c=base*(uSunC*sat(dot(N,uSun))*1.0+uZen*.5+ch*.10)+env(R)*mix(base,vec3(1.),fr)*(.45+fr);c+=uSunC*pow(sat(dot(R,uSun)),40.)*1.4;
    float seam=smoothstep(.16,.0,vE);float hr=mod(vI.w,8.);
    float run=vI.y;c+=ch*seam*(.28+2.4*run+.9*uKick*step(.6,vI.z));c+=mix(ch,vec3(1.),.35)*run*run*.55*vE;
    if(uMode==1){float ba=exp(-pow(mod(vI.w-uBeat*8.,32.)-8.,2.)*.12);c+=ch*(seam*2.6+.25)*ba*2.4;c+=ch*seam*.35+uTone*ch*.35*(.4+uMid)/(1.+.02*pow(length(uCamPos-vW),2.));vec3 al=mix(vec3(1.,.5,.14),vec3(.18,.45,1.),sat(ch.r*1.25-.15));c+=al*step(.955,vI.z)*(.15+1.5*uKick)*(.25+vE)*smoothstep(2.,9.,length(uCamPos-vW));}
    float d=length(uCamPos-vW);if(uMode==1)c=mix(ch*.05,c,exp(-pow(d*.022,1.5)));
    if(uMode!=1&&vI.x<.03)c+=mix(ch,vec3(1.,.9,.7),.4)*smoothstep(.03,0.,vI.x)*2.2;
    gl_FragColor=vec4(c,1.);}`, own, { side: THREE.DoubleSide }));
  m.frustumCulled = false; m.userData = own; return m;
}

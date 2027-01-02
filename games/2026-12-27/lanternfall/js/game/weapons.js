// Weapons: the Lantern throws light. Twelve lamps, twelve heavies, and the pool of hot shots the choir throws back.
// Everything that glows is drawn in immediate mode: each frame the pools are emptied and refilled, so nothing can leak.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import * as ARMS_A from './arms-primary.js';
import * as ARMS_B from './arms-alt.js';
import * as ARMS_C from './arms-far.js';
import * as FRIEND from './friend.js';
import * as GLASS from './arms-night-glass.js';
import * as VOICE from './arms-night-voice.js';
import * as HAND from './arms-night-hand.js';
import * as SHADE from './arms-night-shade.js';
import { createTempers } from './tempers.js';
import { wear } from '../ui/glasses.js';
import { createNoise } from './noise.js';
import { spare, want } from './signs.js';
import { inView } from '../world/props-batch.js';
const TAU = Math.PI * 2, rnd = Math.random, v3 = () => new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), FWD = new THREE.Vector3(0, 0, -1);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), N = v3(), NP = v3(), TP = v3(), TV = v3(), AIM = v3(), M = v3(), U = v3(), W2 = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), M4 = new THREE.Matrix4(), S3 = v3(), ZERO = v3(), N0 = v3();
const col = (r, g, b) => new THREE.Color(r, g, b), WHITE = col(1, 1, 1), HOT = col(1, .82, .55), ICE = col(.74, .85, .93), EMBER = col(1, .42, .12);

// ---------------------------------------------------------------- drawing pools
// One draw call of instances whose attributes are rewritten every frame
class Pool {
  constructor(G, geo, mat, cap, attrs, scene, order = 0) {
    const g = this.geo = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
    this.cap = cap; this.n = 0; this.warm = 0; this.dirty = false; this.a = attrs.map(([name, size]) => { const t = new THREE.InstancedBufferAttribute(new Float32Array(cap * size), size); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, t); return t; });
    this.d = this.a.map(t => t.array); g.instanceCount = 0; const m = this.mesh = new THREE.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = order; scene.add(m); G.gfx.preRender.push(() => this.flush());
  }
  begin() { this.n = 0; this.dirty = true; }
  // The first frames after loading draw one empty instance, so the shader is compiled behind the loading screen and not mid-fight
  flush() { if (!this.dirty && !this.warm) return; let n = this.n; if (!n && this.warm) { for (const d of this.d) d.fill(0, 0, 4); n = 1; } if (this.warm) this.warm--; this.dirty = !!this.warm; this.mesh.visible = n > 0; this.geo.instanceCount = n; if (n) for (const t of this.a) { t.clearUpdateRanges(); t.addUpdateRange(0, n * t.itemSize); t.needsUpdate = true; } }
}
const quad = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
const strip = n => { const p = [], u = [], ix = []; for (let i = 0; i <= n; i++) for (const y of [-1, 1]) { p.push(i / n, y, 0); u.push(i / n, y * .5 + .5); } for (let i = 0; i < n; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; };
const HEAD = 'uniform float uFogD; vec3 hue(float x){return sat3(abs(fract(x*.8+vec3(0.,.6667,.3333))*6.-3.)-1.);} ';

// Glow: a light capsule between two points (or a round sprite when they coincide), always facing the eye
export const GLOW = { bolt: 0, orb: 1, needle: 2, star: 3, soft: 4, flame: 5, spot: 6, ring: 7, wisp: 8 };
const glowMaterial = gfx => gfx.fxMaterial({
  name: 'light', ink: .6, attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec4 vL;vec4 vC;vec4 vD;', head: HEAD,
  vertex: /* glsl */`vec3 a=iA.xyz,b=iB.xyz,d=b-a,m=(a+b)*.5; float hw=max(iA.w,distance(uEye,m)*.0055*step(1e-4,iA.w)); vec3 e=position.x<0.?a:b,to=normalize(uEye-e),tm=normalize(uEye-m); vec3 sd=cross(uEye-a,d); float l=length(sd);
sd=l>1e-4?sd/l:normalize(cross(to,vec3(.013,1.,.017))); vec3 ax=cross(sd,to); float pl=length(d-tm*dot(d,tm)); pos=e+(ax*position.x+sd*position.y)*hw; vL=vec4(position.x<0.?-hw:pl+hw,position.y*hw,pl,hw); vC=iC; vD=vec4(iD.xyz,iB.w);`,
  fragment: /* glsl */`
int K=int(vD.w+.5); float w=vL.w,L=vL.z,x=clamp(vL.x,0.,L); vec2 q=vec2(vL.x-x,vL.y)/max(w,1e-4); float d=length(q); if(d>=1.)discard; float t=L>1e-3?x/L:1.,e=1.-d,k=vC.a,age=vD.x,sd=vD.y; vec3 C=vC.rgb; float near=smoothstep(.5,2.6,vDepth);
if(K==0){float r=mix(.22,1.,smoothstep(0.,.85,t)),dd=d/r,g=mix(.10,1.,t*t);float core=smoothstep(.34,.12,dd);c.rgb=(C*pow(max(1.-dd,0.),2.4)*2.2+mix(C,vec3(1.),.72)*core*7.)*g*k*near;}
else if(K==1||K==2){ // the choir's shots: white heart, hot rim, and a ring of ink so they read against any wall
 float an=atan(q.y,q.x+1e-5),sp=K==1?.72+.28*sin(an*6.+uTime*8.+sd*20.):.9; float rr=K==1?.44:.40*mix(.45,1.,t); float rim=exp(-pow((d-rr)/.085,2.)),core=smoothstep(rr*.8,.04,d),ink=smoothstep(1.,.66,d)*smoothstep(rr*.55,rr,d);
 vec3 S=C*C;S*=clamp(.30/dot(S,vec3(.25,.65,.1)),.8,2.2);c.rgb=S*(rim*3.3*sp+pow(e,3.)*.7+core*2.1)+mix(S,vec3(1.,.85,.6),.7)*pow(core,4.)*2.6; c.a=ink*.85; c*=mix(.4,1.,smoothstep(.8,3.,vDepth)); c.rgb*=k;}
else if(K==3){float an=atan(q.y,q.x+1e-5)+sd*6.283,f=1.-age;float ray=pow(abs(cos(an*2.5)),22.)+.7*pow(abs(cos(an*1.5+1.3)),40.);c.rgb=mix(C,vec3(1.),.75*exp(-d*7.))*(exp(-d*d*26.)*3.+ray*pow(e,3.)*2.2+pow(e,4.)*.6)*f*f*k*3.;}
else if(K==4){c.rgb=C*C*k*(pow(e,3.)*.8+exp(-d*d*50.)*1.3);}
else if(K==5){float n=vnoise(vec3(vL.x*2.6+uTime*22.+sd*9.,q.y*2.,sd*40.));float r=mix(.15,1.,pow(t,.7)),dd=d/r+(n-.5)*.55*(1.-t);float b=max(1.-dd,0.);c.rgb=(C*b*b*2.4+vec3(1.)*pow(b,6.)*5.*t)*pow(t,1.2)*k*near;}
else if(K==6){float n=vnoise(vec3(q*4.+sd*10.,uTime*14.));float s=exp(-abs(q.y)*34.)*pow(max(1.-abs(q.x),0.),2.5);c.rgb=(mix(C,vec3(1.),exp(-d*9.))*(exp(-d*d*38.)*7.+pow(e,3.)*(.5+1.1*n))+C*s*1.3)*k;}
else if(K==7){float r=.92*sqrt(age),f=1.-age;c.rgb=C*(exp(-pow((d-r)/(.02+.07*f),2.))*3.+.35*smoothstep(r,0.,d)*f)*f*f*k;}
else{float n=vnoise(vec3(vL.x*1.7-uTime*2.4,vL.y*1.7,uTime*1.3+sd*30.)),dd=d+(n-.5)*.35*(1.-t*t);float b=max(1.-dd,0.);float br=.8+.2*sin(uTime*3.+sd*40.);c.rgb=(C*(b*b*1.1+pow(b,5.)*3.)+vec3(1.)*smoothstep(.75,1.,b)*7.*t*t)*mix(.08,1.,t*t)*k*br;}
if(K>2)rimInk*=K==5?.6:.3; c*=(K==1||K==2)?soft(.35):soft(min(w*.6,1.2)); c.rgb*=exp(-vDepth*uFogD*((K==1||K==2)?.25:.55));`
});
class Glow extends Pool {
  constructor(G, mat, cap, order) { super(G, quad(), mat, cap, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4]], G.gfx.fScene, order); }
  // a tail, b head (same point = round), w half-width in metres, c colour, k brightness
  put(kind, a, b, w, c, k = 1, age = 0, seed = 0) { if (this.n >= this.cap) return; const i = this.n++ * 4, [p, q, r, s] = this.d; p[i] = a.x; p[i + 1] = a.y; p[i + 2] = a.z; p[i + 3] = w; q[i] = b.x; q[i + 1] = b.y; q[i + 2] = b.z; q[i + 3] = kind; r[i] = c.r; r[i + 1] = c.g; r[i + 2] = c.b; r[i + 3] = k; s[i] = age; s[i + 1] = seed; }
}

// Ribbons: beams, lightning, hoops and shafts of light
export const RIB = { prism: 0, auger: 1, arc: 2, hoop: 3, shaft: 4, ray: 5, orbit: 6 };
const ribbonMaterial = gfx => gfx.fxMaterial({
  name: 'beam', ink: .6, attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec4 vL;vec4 vC;vec4 vD;', head: HEAD,
  vertexHead: /* glsl */`
vec3 kink(float s,float sd){float i=floor(s);return mix(h33(vec3(i,sd,sd*1.7+3.)),h33(vec3(i+1.,sd,sd*1.7+3.)),fract(s))*2.-1.;}
vec3 path(float t){if(iB.w>2.5&&iB.w<3.5||iB.w>5.5){vec3 n=iB.xyz,u=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0))),v=cross(n,u);float a=t*6.2831853+iD.w;return iA.xyz+(u*cos(a)+v*sin(a))*iD.x;}
 vec3 d=iB.xyz-iA.xyz;float L=length(d);vec3 p=iA.xyz+d*t;if(iD.x>0.){float env=min(1.,4.*min(t,1.-t));p+=(kink(t*clamp(L*.32,3.,11.),iD.y)+.45*kink(t*clamp(L*.8,7.,26.)+5.,iD.y+3.))*iD.x*env;}return p;}`,
  vertex: /* glsl */`float t=position.x; vec3 p=path(t),q=path(t+.012); vec3 T=normalize(q-p+1e-6),sd=cross(T,uEye-p); sd/=max(length(sd),1e-4); int K=int(iB.w+.5); float hw=iA.w; if(K==1)hw*=.10+1.05*pow(t,.9)*(1.-.55*smoothstep(.8,1.,t)); if(K==4)hw*=mix(.75,1.5,t); hw=max(hw,distance(p,uEye)*.004*step(1e-4,hw)); pos=p+sd*position.y*hw; vL=vec4(t,position.y,distance(iA.xyz,iB.xyz),hw); vC=iC; vD=vec4(iD.xyz,iB.w);`,
  fragment: /* glsl */`
int K=int(vD.w+.5); float t=vL.x,y=vL.y,u=t*vL.z,k=vC.a,sd=vD.y,age=vD.z,yy=y*y,ed=1.-smoothstep(.72,1.,abs(y)),near=smoothstep(.4,3.,vDepth); vec3 C=vC.rgb;
if(K==0){float fl=.72+.56*vnoise(vec3(u*.55-uTime*52.,y*1.4,sd)); vec3 sp=hue(y*.5+.5);c.rgb=(vec3(1.,.98,.95)*exp(-yy*80.)*8.+C*exp(-yy*20.)*1.7+sp*exp(-pow((abs(y)-.42)/.2,2.))*1.25)*fl*k*near;}
else if(K==1){ // a screw of white heat: threads wind round a thin core, and the edge is eaten into flame
 float n=vfbm(vec3(u*.9-uTime*26.,y*2.4,sd*17.+uTime*3.)),a=asin(clamp(y,-1.,1.));float th=pow(.5+.5*sin(u*3.1-uTime*52.+a*1.6+sd*6.),3.),th2=pow(.5+.5*sin(u*5.3-uTime*71.-a*1.2+sd*9.),6.);
 float body=sat((1.-abs(y))*1.5+(n-.62)*2.3*(.3+t));float ht=sat(body*(.42+.62*th+.35*th2))*(1.-.25*t);c.rgb=(blackbody(ht*1.15)*2.3+vec3(1.,.90,.72)*exp(-yy*70.)*3.*(1.-t*.5))*k*smoothstep(1.,.82,t)*near;c.a=body*.25*k*near;}
else if(K==2){c.rgb=smoothstep(0.,.035,t)*(vec3(.95,.98,1.)*exp(-yy*150.)*10.+C*exp(-yy*11.)*1.5)*k*(.7+.6*h11(floor(uTime*30.)+sd*7.))*near;}
else if(K==3){float rim=exp(-pow((abs(y)-.42)/.11,2.)),core=smoothstep(.34,.05,abs(y)),ink=smoothstep(1.,.6,abs(y))*smoothstep(.2,.42,abs(y));float b=.75+.25*sin(t*75.4-uTime*9.);c.rgb=(C*C*(rim*3.+core*2.2)+mix(C*C,vec3(1.,.85,.6),.6)*pow(core,5.)*1.8)*k*b;c.a=ink*.8*sat(k);}
else if(K==4){float n=vnoise(vec3(vPos*1.3-vec3(0.,uTime*.7,0.)));c.rgb=C*C*k*.8*pow(1.-yy,2.)*pow(1.-t,1.6)*smoothstep(0.,.08,t)*(.55+.9*n);}
else if(K==5){c.rgb=C*(exp(-yy*50.)*4.+exp(-yy*7.)*1.)*pow(1.-t,1.3)*k*(.8+.4*vnoise(vec3(u-uTime*40.,sd,0.)));}
else{float h=fract(t-age);c.rgb=(C*C*exp(-yy*7.)*.9+C*exp(-yy*60.)*1.6*h)*pow(h,3.)*k;}
c*=ed*(K==1?1.:soft(K==4?2.:.5)); c.rgb*=exp(-vDepth*uFogD*.5);`
});
class Ribbons extends Pool {
  constructor(G, cap) { super(G, strip(40), ribbonMaterial(G.gfx), cap, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4]], G.gfx.fScene, 6); }
  // a to b, w half-width, amp sideways jitter in metres. For hoops: a centre, b unit normal, amp radius, turn the phase
  put(kind, a, b, w, c, k = 1, amp = 0, seed = 0, age = 0, turn = 0) { if (this.n >= this.cap) return; const i = this.n++ * 4, [p, q, r, s] = this.d; p[i] = a.x; p[i + 1] = a.y; p[i + 2] = a.z; p[i + 3] = w; q[i] = b.x; q[i + 1] = b.y; q[i + 2] = b.z; q[i + 3] = kind; r[i] = c.r; r[i + 1] = c.g; r[i + 2] = c.b; r[i + 3] = k; s[i] = amp; s[i + 1] = seed; s[i + 2] = age; s[i + 3] = turn; }
}

// Solid hearts of the bolts: a faceted splinter, stretched along its flight. Drawn opaque so it lights, fogs and occludes properly
const coreMaterial = gfx => gfx.gMaterial({
  name: 'boltcore', attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vC;float vZ;',
  vertex: /* glsl */`vec3 d=iB.xyz;float L=length(d);d=L>1e-5?d/L:vec3(0.,0.,1.);vec3 u=normalize(cross(d,abs(d.y)<.9?vec3(0,1,0):vec3(1,0,0))),v=cross(d,u);vec3 q=position;float a=uTime*(iB.w>.5?3.:9.)+iA.x;q.xy=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xy;
float r=iA.w*(iB.w>.5?1.:mix(.35,1.,smoothstep(-1.,.55,q.z)));pos=iA.xyz+(u*q.x+v*q.y)*r+d*q.z*max(L,iA.w);nrm=normalize(u*q.x+v*q.y+d*q.z*.4);vC=iC;vZ=iB.w;`,
  surface: /* glsl */`s.normal=normalize(cross(dFdx(vPos),dFdy(vPos)));float f=sat(dot(s.normal,V));s.albedo=vC.rgb*.3;s.rough=.2;s.emissive=vZ>.5?vC.rgb*vC.rgb*(1.1+1.6*pow(1.-f,2.))+mix(vC.rgb,vec3(1.,.85,.6),.6)*pow(f,5.)*2.6:mix(vC.rgb,vec3(1.),.62)*(9.+9.*f)*vC.a;`
});
class Cores extends Pool {
  constructor(G, cap) { super(G, new THREE.IcosahedronGeometry(1, 1), coreMaterial(G.gfx), cap, [['iA', 4], ['iB', 4], ['iC', 4]], G.gfx.gScene); }
  put(kind, p, d, half, r, c, k = 1) { if (this.n >= this.cap) return; const i = this.n++ * 4, [a, b, e] = this.d; a[i] = p.x; a[i + 1] = p.y; a[i + 2] = p.z; a[i + 3] = r; b[i] = d.x * half; b[i + 1] = d.y * half; b[i + 2] = d.z * half; b[i + 3] = kind; e[i] = c.r; e[i + 1] = c.g; e[i + 2] = c.b; e[i + 3] = k; }
}

// Bubbles of light: blast fronts, pick-up pops. They draw a bright line where they touch the rock
class Shells extends Pool {
  constructor(G, cap) {
    super(G, new THREE.IcosahedronGeometry(1, 4), G.gfx.fxMaterial({
      name: 'shell', attributes: 'in vec4 iA,iC;', varyings: 'vec4 vC;', head: HEAD, vertex: 'pos=iA.xyz+position*iA.w;nrm=position;vC=iC;',
      fragment: /* glsl */`float f=abs(dot(normalize(vNrm),V));float n=vnoise(vPos*.55+uTime*1.5);float line=1.-soft(1.1);vec3 film=.6+.4*cos(6.283*(f*1.6+n*.4+vec3(0.,.33,.67)));c.rgb=vC.rgb*vC.a*(pow(1.-f,3.5)*2.4*(.6+.8*n)+line*line*2.6+.02)*mix(vec3(1.),film,.28);c.a=pow(1.-f,4.)*.25*sat(vC.a);c*=smoothstep(.3,2.5,vDepth);`
    }), cap, [['iA', 4], ['iC', 4]], G.gfx.fScene, 5);
  }
  put(p, r, c, k) { if (this.n >= this.cap) return; const i = this.n++ * 4, [a, e] = this.d; a[i] = p.x; a[i + 1] = p.y; a[i + 2] = p.z; a[i + 3] = r; e[i] = c.r; e[i + 1] = c.g; e[i + 2] = c.b; e[i + 3] = k; }
}

// The whirl round a singularity
class Discs extends Pool {
  constructor(G, cap) {
    super(G, quad(), G.gfx.fxMaterial({
      name: 'whirl', attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vC;float vT;', head: HEAD,
      vertex: 'vec3 n=iB.xyz,u=normalize(cross(n,vec3(.31,.2,.93))),v=cross(n,u);pos=iA.xyz+(u*position.x+v*position.y)*iA.w;nrm=n;vC=iC;vT=iB.w;',
      fragment: /* glsl */`vec2 p=vUv*2.-1.;float r=length(p);if(r>1.)discard;float a=atan(p.y,p.x)-vT*2.2/(r+.22);vec2 q=vec2(cos(a),sin(a));float n=vfbm(vec3(q*(1.5+r*3.),r*7.+vT*.8)),st=vnoise(vec3(q*9.,r*26.));float dens=smoothstep(.20,.34,r)*pow(1.-r,1.5)*(.25+2.6*n*n*(.5+st));
vec3 hot=mix(vec3(.55,.16,1.),vec3(1.,.55,.22),smoothstep(.85,.42,r));hot=mix(hot,vec3(1.,.93,.80),smoothstep(.46,.26,r));c.rgb=mix(hot,vC.rgb,.15)*dens*vC.a*5.;c.a=sat(dens*1.3)*.55*sat(vC.a);c*=soft(1.2);`
    }), cap, [['iA', 4], ['iB', 4], ['iC', 4]], G.gfx.fScene, 4);
  }
  put(p, n, r, t, c, k) { if (this.n >= this.cap) return; const i = this.n++ * 4, [a, b, e] = this.d; a[i] = p.x; a[i + 1] = p.y; a[i + 2] = p.z; a[i + 3] = r; b[i] = n.x; b[i + 1] = n.y; b[i + 2] = n.z; b[i + 3] = t; e[i] = c.r; e[i + 1] = c.g; e[i + 2] = c.b; e[i + 3] = k; }
}

// Small machined things (darts, bombs, lamps, relics). Vertex colour is a recipe: red = glow, green = brass, blue = glass
export const MIX = { glow: [1, 0, 0], brass: [0, 1, 0], glass: [0, 0, 1], dark: [0, 0, 0], glint: [.35, 0, .65], steel: [0, .45, 0] };
export function build(parts) {
  const P = [], NR = [], CL = []; for (const [geo, mix, pos = [0, 0, 0], rot = [0, 0, 0], scl = 1] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone(); M4.compose(TP.set(...pos), Q.setFromEuler(new THREE.Euler(...rot)), Array.isArray(scl) ? S3.set(...scl) : S3.setScalar(scl)); g.applyMatrix4(M4); if (geo.userData.flat) g.computeVertexNormals(); P.push(...g.attributes.position.array); NR.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) CL.push(...mix); g.dispose();
  } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(NR, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(CL, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g;
}
export const flat = g => { g.userData.flat = true; return g; };
let modelMat = null;
const modelMaterial = gfx => modelMat ||= gfx.gMaterial({
  name: 'relic', defines: { HAS_COLOR: 1 }, attributes: 'in vec4 iP,iQ,iT;in float iS;', varyings: 'vec4 vT;', vertexHead: 'vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}', vertex: 'pos=iP.xyz+qr(iQ,position*iP.w);nrm=qr(iQ,normal);vT=iT;vSeed=iS;',
  surface: /* glsl */`float gl=vCol.r,br=vCol.g,gs=vCol.b,f=sat(dot(s.normal,V)),n=vnoise(vObj*19.),sc=vnoise(vec3(vObj.x*4.,vObj.y*60.,vObj.z*4.)); vec3 T=pow(vT.rgb,vec3(1.5));
s.albedo=mix(vec3(.055,.052,.062)*(.7+.6*n),mix(vec3(.62,.60,.62),vec3(.95,.66,.34),smoothstep(.45,1.,br)),sat(br*1.6));s.metal=sat(br*1.6);s.rough=mix(.42,.20+.16*sc,sat(br*1.6))+.08*n;
s.albedo=mix(s.albedo,T*.40+.02,gs);s.albedo*=1.-gl*.8;s.metal*=1.-gs;s.rough=mix(s.rough,.07,gs);s.sss=gs*.9;
float edge=pow(1.-f,3.);s.emissive=T*vT.a*(gl*(2.1+2.*f)+gs*(.16+1.1*edge+.4*pow(f,5.)))+mix(T,vec3(1.),.5)*gl*vT.a*pow(f,8.)*1.1; s.emissive+=T*edge*.12*(1.-gl);`
});
export class Models extends Pool {
  constructor(G, geo, cap) { super(G, geo, modelMaterial(G.gfx), cap, [['iP', 4], ['iQ', 4], ['iT', 4]], G.gfx.gScene); geo.computeBoundingSphere(); this.r = geo.boundingSphere.center.length() + geo.boundingSphere.radius; this.all = this.d; this.d = this.all.map(a => new Float32Array(a.length)); this.G = G; this.least = 0; }
  // Only what the camera can see goes to the card. Worked out anew for every picture, for in photo mode the camera moves while everything else stands still
  // least: how many pixels wide it must be to be worth a call to the card. Half as wide again, and it is there in full; in between it grows, and below that its glow alone tells where it lies
  flush() { const S = this.d, a = S[0], m = this.n, g = this.G.gfx, c = g.camera, far = this.least && this.least * Math.tan(c.fov * Math.PI / 360) / Math.max(g.h, 540); let n = 0; if (m) { for (let i = 0; i < m; i++) { const o = i * 4; TP.set(a[o], a[o + 1], a[o + 2]); const R = this.r * a[o + 3]; if (!inView(TP, R + .3)) continue; let f = 1; if (far) { f = (R / (far * TP.distanceTo(c.position)) - 1) * 2; if (f <= 0) continue; } for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) this.all[k][n * 4 + j] = S[k][o + j]; if (f < 1) this.all[0][n * 4 + 3] *= f; n++; } this.dirty = true; } this.n = n; this.d = this.all; super.flush(); this.d = S; this.n = m; }
  put(p, q, s, c, k = 1) { if (this.n >= this.cap) return; const i = this.n++ * 4, [a, b, e] = this.d; a[i] = p.x; a[i + 1] = p.y; a[i + 2] = p.z; a[i + 3] = s; b[i] = q.x; b[i + 1] = q.y; b[i + 2] = q.z; b[i + 3] = q.w; e[i] = c.r; e[i + 1] = c.g; e[i + 2] = c.b; e[i + 3] = k; }
}
const cone = (r, h, n = 6) => flat(new THREE.ConeGeometry(r, h, n)), torus = (R, r, a = 6, b = 28) => new THREE.TorusGeometry(R, r, a, b), ico = (r, d = 0) => flat(new THREE.IcosahedronGeometry(r, d)), box = (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), H = Math.PI / 2;
export const shapes = {
  dart: () => { const p = [[cone(.085, .55, 5), MIX.glass, [0, 0, -.45], [-H, 0, 0]], [cyl(.085, .06, .34, 8), MIX.brass, [0, 0, .0], [-H, 0, 0]], [cone(.05, .3, 5), MIX.glow, [0, 0, .28], [H, 0, 0]], [torus(.10, .018, 5, 14), MIX.glow, [0, 0, -.16]]]; for (let i = 0; i < 3; i++) { const a = i * TAU / 3; p.push([cone(.13, .42, 3), MIX.glint, [Math.sin(a) * .13, Math.cos(a) * .13, .12], [-H, 0, 0], [.16 + Math.abs(Math.sin(a)) * .5, 1, .16 + Math.abs(Math.cos(a)) * .5]]); } return build(p); },
  nova: () => { const p = [[ico(.40, 1), MIX.glow]]; p.push([torus(.60, .045), MIX.brass], [torus(.60, .045), MIX.brass, [0, 0, 0], [H, 0, 0]], [torus(.60, .045), MIX.brass, [0, 0, 0], [0, H, 0]]); for (const [x, y, z] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) p.push([ico(.13), MIX.dark, [x * .6, y * .6, z * .6]], [cone(.06, .26, 5), MIX.steel, [x * .78, y * .78, z * .78], [z * H, 0, y < 0 ? Math.PI : -x * H]]); return build(p); },
  lamp: () => { const p = [[ico(.27, 2), MIX.glow, [0, .58, 0]], [torus(.33, .035), MIX.brass, [0, .58, 0], [H, 0, 0]], [cyl(.10, .16, .16, 10), MIX.brass, [0, .24, 0]], [cone(.13, .16, 8), MIX.brass, [0, .92, 0]], [cyl(.30, .20, .10, 6), MIX.dark, [0, .13, 0]]]; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .4, s = Math.sin(a), c = Math.cos(a); p.push([cyl(.02, .02, .62, 5), MIX.steel, [s * .30, .56, c * .30]], [cone(.10, .62, 4), MIX.dark, [s * .36, .08, c * .36], [H * 1.12 * c, 0, -H * 1.12 * s]]); } return build(p); },
  mine: () => { const p = [[ico(.62, 1), MIX.dark], [torus(.60, .05), MIX.glow, [0, 0, 0], [H, 0, 0]]]; const v = new THREE.IcosahedronGeometry(1, 0).attributes.position, seen = new Set(); for (let i = 0; i < v.count; i++) { A.fromBufferAttribute(v, i); const k = A.toArray().map(q => q.toFixed(1)).join(); if (seen.has(k)) continue; seen.add(k); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Y, A)); p.push([cone(.11, .55, 4), MIX.steel, A.clone().multiplyScalar(.80).toArray(), [e.x, e.y, e.z]], [ico(.07), MIX.glow, A.clone().multiplyScalar(1.10).toArray()]); } return build(p); }
};

// ---------------------------------------------------------------- the arsenal
const PRIMARY = [
  { id: 'pulse', name: 'Pulse', short: 'PLS', speed: 235, color: col(.42, .84, 1), cost: 0 }, { id: 'prism', name: 'Prism', short: 'PRM', color: col(.86, .92, 1), cost: 10 },
  { id: 'auger', name: 'Auger', short: 'AUG', color: col(1, .66, .30), cost: 12 }, { id: 'arc', name: 'Arc', short: 'ARC', color: col(.46, .52, 1), cost: 12 }];
const ALTS = [
  { id: 'darts', name: 'Darts', short: 'DRT', color: col(.52, 1, .86), start: 6, max: 12, wait: .85 }, { id: 'nova', name: 'Nova', short: 'NOV', color: col(1, .47, .14), start: 2, max: 6, wait: 1.1 },
  { id: 'singularity', name: 'Singularity', short: 'SNG', color: col(.66, .36, 1), start: 2, max: 4, wait: 1.4 }, { id: 'lamp', name: 'Glow-lamp', short: 'LMP', color: col(1, .8, .5), start: 12, max: 12, wait: .35 }];
// The order is for good: the place in the list says the key (keys 3 4 and 7 8 for the four of 1.5)
PRIMARY.push(...ARMS_A.defs, ...ARMS_C.lamps, ...GLASS.lamps, ...VOICE.lamps); ALTS.push(...ARMS_B.defs, ...ARMS_C.heavies, ...FRIEND.heavies, ...HAND.heavies, ...SHADE.heavies);
const LAMPS = { geode: col(1, .66, .30), nave: col(1, .58, .28), kiln: col(.42, .82, 1), rime: col(1, .60, .28), heart: col(.56, .84, 1) };
const THREAT = { geode: col(1, .30, .06), nave: col(1, .16, .22), kiln: col(1, .07, .52), rime: col(1, .15, .16), heart: col(.40, 1, .32) };
const KINDS = { orb: 0, note: 0, needle: 1, bolt: 1, lance: 1, 'ring-wave': 2, ring: 2, wave: 2, mine: 3 }, MAXSHOT = 300;

export function createWeapons(G) {
  let counted = false; const noise = G.noise = createNoise(G);
  const gfx = G.gfx, P = G.player, glowMat = glowMaterial(gfx), glow = new Glow(G, glowMat, 900, 7), hot = new Glow(G, glowMat, MAXSHOT + 60, 8), rib = new Ribbons(G, 160), core = new Cores(G, 440), shell = new Shells(G, 10), disc = new Discs(G, 3);
  const mDart = new Models(G, shapes.dart(), 48), mNova = new Models(G, shapes.nova(), 6), mLamp = new Models(G, shapes.lamp(), 16), mMine = new Models(G, shapes.mine(), 40), pools = [glow, hot, rib, core, shell, disc, mDart, mNova, mLamp, mMine];
  const list = PRIMARY.map(w => ({ ...w, css: '#' + w.color.getHexString(THREE.SRGBColorSpace), unlocked: false })), alts = ALTS.map(w => ({ ...w, css: '#' + w.color.getHexString(THREE.SRGBColorSpace), ammo: 0, unlocked: false }));
  const W = { list, alts, primary: 0, secondary: 0, lamps: [], singularities: null, lockTarget: null, lock: 0, heat: 0, charge: 0, firing: false, lampOn: true, lastHit: { t: -9, result: '', answer: '', amount: 0, pos: v3() }, draw: { glow, hot, ribbons: rib, cores: core, shells: shell }, threatColor: THREAT.geode, aimPoint: AIM, aimTarget: null, aimDist: 0 /* how far off the sight line enters it. -1: it only passes near, and a thumb is helped */ };
  const S = () => G.save.settings, calm = () => S().reducedFlash ? .4 : 1;

  // ---- live things ----
  const bolts = [], darts = [], novas = [], holes = W.singularities = [], blooms = [], shots = Array.from({ length: MAXSHOT }, () => ({ pos: v3(), vel: v3(), dir: v3(), home: v3(), color: col(1, 1, 1) })), sparks = Array.from({ length: 96 }, () => ({ pos: v3(), color: col(1, 1, 1), d: v3(), run: 0, age: 9, life: 1 })), free = { bolt: [], dart: [] }; let nShot = 0, sparkI = 0;
  const ext = {}; let pulseT = 0, side = 1, altT = 0, altWait = 1, tick = 0, fxT = 0, beamOn = '', loopA = null, dry = false, emptyT = 0, lockT = 0, lampT = 0, glanceT = 0, chain = [], chainT = 0, augerD = 0, augerHit = false, queue = [], last = null, whooshT = 0, lampLevel = 1; const carves = new Float64Array(4).fill(-9); let carveI = 0;
  G.events.on('carve', ({ op }) => { if (!op.fill) { carves[carveI++ & 3] = G.time; } for (const l of W.lamps) if (l.stuck && Math.hypot(l.pos.x - op.x, l.pos.y - op.y, l.pos.z - op.z) < op.r + 2) l.check = true; });
  const mayCarve = () => G.time - carves[carveI & 3] >= 1 || G.time < carves[carveI & 3];
  G.events.on('state', ({ state }) => { if (state !== 'play' && state !== 'complete') hush(); if (state === 'menu') { clearAll(); for (const p of pools) p.begin(); } });

  // ---- hit tests ----
  let hitD = 0, hitT = null; // results of sweep()
  const HP = v3(); let HR = .2; // where props() last touched something, and how wide it felt
  function sweep(o, d, len, r, skip) { hitT = null; hitD = len; for (const t of G.targets) { if (!t.alive || t === skip) continue; const x = o.x - t.pos.x, y = o.y - t.pos.y, z = o.z - t.pos.z, R = t.radius + r, b = x * d.x + y * d.y + z * d.z, c = x * x + y * y + z * z - R * R; if (c > 0 && b > 0) continue; const q = b * b - c; if (q < 0) continue; const s = c <= 0 ? 0 : -b - Math.sqrt(q); if (s < hitD) { hitD = s; hitT = t; } } return hitT; }
  // Walks a short path through the solid props. Returns the distance, or -1; NP gets the surface normal
  function props(o, d, len, r = .25, gap = 1.3) { if (!G.colliders.length) return -1; const n = Math.max(1, Math.ceil(len / gap)); for (let i = 1; i <= n; i++) { const s = len * i / n; TP.copy(o).addScaledVector(d, s); NP.copy(TP); TV.copy(d); G.solid(TP, r, TV); if (TP.distanceToSquared(NP) > 1e-5) { NP.subVectors(TP, NP).normalize(); HP.copy(TP); HR = r; return Math.max(0, s - gap * .5); } } return -1; }
  function strike(t, amount, point, dir, kind, quiet) {
    G.arrive.stir();
    amount = kit.T.weigh(t, amount, kind, quiet) * G.mods.dmg(kind);
    const h0 = t.hp, S = G.signs, sign = S.of(t, kind, dir), raw = t.hit(amount, point, dir, kind) || 'hurt', ans = S.answer(t, sign, raw), res = S.old(raw); kit.T.felt(t, h0, kind, quiet, amount); const st = G.director.stats; if (st && (kind === 'pulse' || (!counted && (kind === 'prism' || kind === 'auger' || kind === 'arc')))) { st.hits++; counted = true; } /* a beam scores one hit a tick, however many it touches */ noise.make('hit', point); const h = W.lastHit; h.t = G.time; h.result = res; h.answer = ans; h.amount = amount; h.pos.copy(point);
    if (!quiet) { if (kind === 'kin') S.sound(ans, point, .6); else S.tell(ans, point, t, sign); } /* what the friend strikes is heard, and leaves no mark in the sights */ return res;
  }
  // What an answer looks like where it lands. Turned away: one cold streak glances off. No use, or better left alone: a puff of dust, no light and no broken glass. Returns false for everything else, and the weapon draws its own
  function glance(p, n, d) { if (glanceT++ > 3) return; const s = spark(GLOW.bolt, p, ICE, .22, .24, 2); s.d.copy(d).addScaledVector(n, -2 * Math.min(0, d.dot(n))); s.d.x += (rnd() - .5) * .3; s.d.y += (rnd() - .5) * .3; s.d.z += (rnd() - .5) * .3; s.d.normalize(); s.run = 6.5; G.fx.sparks(p, s.d, 3, { color: ICE, speed: 26, spread: .22, life: .3, size: .04 }); }
  function refused(p, n, d, ans = W.lastHit.answer) { if (ans === 'away') glance(p, n, d); else if (ans === 'nothing' || ans === 'wrong') { if (glanceT++ < 3) G.fx.dust(p, n, .9, .8, 2); } else return false; return true; }
  // A solid thing that is no target but says what it is (a hull, a shut gate): true if it has answered
  function wall(p, n, d) { const sign = G.signs.body(HP, HR + .15), ans = sign.s === 'none' ? 'nothing' : sign.s === 'shut' ? 'away' : sign.s === 'spare' ? 'wrong' : ''; if (!ans) return false; G.signs.tell(ans, p, null, sign); return refused(p, n, d || N0.copy(n).negate(), ans); }
  // Everything within R takes damage, less with distance
  function splash(p, R, amount, kind, inner = 0) { const loud = clamp(amount / 540, .05, .5); noise.make('blast', p, loud, 45 + 130 * loud); for (const t of [...G.targets]) { if (!t.alive) continue; const d = p.distanceTo(t.pos) - t.radius; if (d > R || spare(t)) continue; const k = 1 - clamp((d - inner) / (R - inner)) * .85; C.subVectors(t.pos, p).normalize(); D.copy(t.pos).addScaledVector(C, -t.radius * .8); strike(t, amount * k, D, C, kind); t.push?.(C.multiplyScalar(26 * k * Math.min(1, amount / 60))); } }
  // A flash sprite that lives a moment. `local` ones ride with the ship
  function spark(kind, pos, color, w, life, k = 1, local = false) { const s = sparks[sparkI++ % sparks.length]; s.kind = kind; s.pos.copy(pos); s.color.copy(color); s.w = w; s.life = life; s.k = k * (kind === GLOW.star ? calm() : 1); s.age = 0; s.seed = rnd(); s.local = local; s.run = 0; return s; }
  // Leaves a cooling mark on the rock by borrowing one of the terrain's heat scars
  const mine = [];
  function scorch(p, heat = .4, r = .15) { const L = G.world.scars; for (const s of mine) if (Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z) < 1.5 && L.includes(s)) { s.t = gfx.time; s.heat = Math.min(1, Math.max(s.heat, heat)); return; } if (mine.length >= 7) { const o = mine.shift(), i = L.indexOf(o); if (i >= 0) L.splice(i, 1); } if (L.length >= 23) return; const s = { x: p.x, y: p.y, z: p.z, r, t: gfx.time, heat }; mine.push(s); L.push(s); }
  const muzzle = (x, y, z, out) => { out.copy(P.pos).addScaledVector(P.right, x).addScaledVector(P.up, y).addScaledVector(P.fwd, z); if (G.world.sd(out.x, out.y, out.z) < .15) out.copy(P.pos).addScaledVector(P.fwd, .6).addScaledVector(P.up, -.35); return out; };
  // Where the guns meet: whatever the sight line touches first, nudged a hair towards a target for thumbs
  function findAim() {
    let d = P.aim(260); W.aimTarget = sweep(P.pos, P.fwd, d, .1); W.aimDist = hitD; if (hitT) d = Math.max(hitD + hitT.radius * .4, 4); AIM.copy(P.pos).addScaledVector(P.fwd, Math.max(d, 7));
    if (!hitT && !G.demo && (G.input.device === 'pad' || G.input.touch.active)) { let best = null, ba = .0265; for (const t of G.targets) { if (!t.alive) continue; A.subVectors(t.pos, P.pos); const L = A.length(); if (L > 140 || L < 2) continue; const an = Math.acos(clamp(A.dot(P.fwd) / L, -1, 1)) - Math.atan(t.radius / L); if (an < ba && want(t, list[W.primary].id)) { ba = an; best = t; B.copy(A); } } if (best && G.world.clear(P.pos, best.pos, .1)) { const s = B.dot(P.fwd); C.copy(P.pos).addScaledVector(P.fwd, s).sub(best.pos); C.setLength(Math.min(C.length(), best.radius * .55)); AIM.copy(best.pos).add(C); W.aimTarget = best; W.aimDist = -1; } }
  }
  function hitRock(p, n, power, kind = 'rock', d = null) { noise.make('hit', p); if (kind !== 'rock' && wall(p, n, d)) return true; G.fx.impact(p, n, kind, power); return false; }
  function liquid(p0y, p, dy) { const L = G.level.liquid; if (!L) return false; if ((p0y - L.y) * (p.y - L.y) < 0 && Math.abs(dy) > .001) { E.set(p.x, L.y, p.z); G.fx.impact(E, Y, 'liquid', .4); return L.kind === 'melt'; } return false; }

  // ---- PULSE ----
  function firePulse() {
    side = -side; if (G.director.stats) G.director.stats.shots += 2; const c = list[0].color, worth = kit.T.second(); for (const s of [-1, 1]) {
      const b = free.bolt.pop() || { pos: v3(), dir: v3() }; muzzle(s * (1.06 + side * s * .05), -.59 + side * s * .04, 1.45, b.pos); b.dir.subVectors(AIM, b.pos).normalize(); b.life = 1.15; b.run = 0; b.speed = 235; b.dmg = worth; b.bent = 0; b.seed = rnd(); b.lit = s > 0; bolts.push(b);
      spark(GLOW.star, M.set(s * 1.06, -.59, 1.5), c, .34, .06, .55, true); }
    P.recoil = Math.min(1, P.recoil + .13); P.kick.addScaledVector(P.fwd, -.022).addScaledVector(P.right, side * .006); G.audio.play('pulse', { rate: .96 + rnd() * .08 + side * .015 }); muzzle(0, -.5, 2.6, A); gfx.addLight(A, c, 55, 15);
  }
  function stepBolts(dt) {
    let lit = 0; for (let i = bolts.length - 1; i >= 0; i--) {
      const b = bolts[i], step = b.speed * dt; b.life -= dt; if (W.bend) W.bend(b, dt); let dead = b.life <= 0; if (step > 0) {
        const t = sweep(b.pos, b.dir, step, .28); let d = t ? hitD : step, what = t ? 1 : 0; const r = G.world.raycast(b.pos, b.dir, d, .05); if (r >= 0) { d = r; what = 2; } const q = props(b.pos, b.dir, d, .2, 1.6); if (q >= 0) { d = q; what = 3; }
        const y0 = b.pos.y; b.pos.addScaledVector(b.dir, d); b.run += d;
        if (what === 1) { dead = true; N.subVectors(b.pos, t.pos).normalize(); strike(t, b.dmg, b.pos, b.dir, 'pulse'); if (!refused(b.pos, N, b.dir)) { G.fx.impact(b.pos, N, 'glass', .35); spark(GLOW.star, b.pos, list[0].color, 1.7, .11, 1); } }
        else if (what === 2) { dead = true; G.world.normal(b.pos, N); hitRock(b.pos, N, .34); spark(GLOW.star, A.copy(b.pos).addScaledVector(N, .25), list[0].color, 1.6, .12, .9); if (rnd() < .45) scorch(b.pos, .28); gfx.addLight(A, list[0].color, 90, 13); }
        else if (what === 3) { dead = true; if (!hitRock(b.pos, NP, .3, 'metal', b.dir)) spark(GLOW.star, b.pos, list[0].color, 1.4, .12); }
        if (!dead && liquid(y0, b.pos, b.dir.y * step)) dead = true;
      }
      if (dead) { bolts[i] = bolts[bolts.length - 1]; bolts.pop(); free.bolt.push(b); continue; }
      const L = Math.min(5.2, b.run + .8), k = Math.min(1, b.life * 5); A.copy(b.pos).addScaledVector(b.dir, -L); glow.put(GLOW.bolt, A, b.pos, .44 + .5 * P.chaseK, list[0].color, k); if (P.chaseK > .1) glow.put(GLOW.star, b.pos, b.pos, 2.3, list[0].color, k * 1.1 * P.chaseK); /* seen end-on from behind the ship, a bolt needs a bright tail */ C.copy(b.pos).addScaledVector(b.dir, -Math.min(1.5, L * .4)); core.put(0, C, b.dir, Math.min(1.5, L * .4), .085, list[0].color, k); if (b.lit && lit < 11) { lit++; gfx.addLight(b.pos, list[0].color, 26, 15); }
    }
  }

  // ---- PRISM: one straight line of white light that the rock hands on ----
  let cold = ''; /* what the last stroke of it was answered */ const spent = { r: 0, g: 0, b: 0 }, HUES = Array.from({ length: 7 }, (_, i) => new THREE.Color().setHSL(i / 7 * .8, 1, .55));
  function firePrism(dt, ticked) {
    if (beamOn !== 'prism') { beamOn = 'prism'; G.audio.play('prism'); last = 0; } last += dt; if (last > .55) { last = 0; G.audio.play('prism', { gain: .32, rate: 1.02 }); }
    muzzle(0, -.95, 1.35, A); D.subVectors(AIM, A).normalize(); let left = 230, k = 1; const c = list[1].color, jit = .92 + .08 * Math.sin(gfx.time * 61);
    for (let b = 0; b < 4 && left > 1; b++) {
      const t = sweep(A, D, left, .3); let d = hitD, what = t ? 1 : 0; const r = G.world.raycast(A, D, d, .04); if (r >= 0) { d = r; what = 2; } const q = b < 2 ? props(A, D, Math.min(d, 70), .5, 3) : -1; if (q >= 0) { d = q; what = 3; }
      B.copy(A).addScaledVector(D, d); rib.put(RIB.prism, A, B, b ? .5 : .36, c, k * jit, 0, b * 3.1); const L = Math.min(d, 60); for (let i = 1; i <= 2; i++) gfx.addLight(C.copy(A).addScaledVector(D, L * i / 2.6), c, 34 * k, 16);
      if (!what) break; left -= d;
      if (what === 1) {
        N.subVectors(B, t.pos).normalize(); let res = ''; if (ticked) { res = strike(t, 15 * k, B, D, 'prism'); cold = W.lastHit.answer; if (!refused(B, N, D)) G.fx.sparks(B, N, 5, { color: c, speed: 14, spread: .8, life: .35, size: .05 }); } const dim = cold === 'nothing' ? .25 : 1; glow.put(GLOW.spot, B, B, 1.9, c, k * dim); gfx.addLight(C.copy(B).addScaledVector(N, .8), c, 130 * k * dim, 20); if (!b && kit.T.split(dt, ticked, t, B, N)) break;
        if (res) t._fan = res === 'armor' || res === 'absorb'; if (t._fan || t.armor || /crystal|prop|chime|mirror/.test(t.kind || '')) fan(B, N, D, k, ticked, t); break;
      }
      if (what === 3) N.copy(NP); else G.world.normal(B, N); B.addScaledVector(N, .12); const f = -D.dot(N); glow.put(GLOW.spot, B, B, 3.2, c, k * 1.2, 0, b); gfx.addLight(C.copy(B).addScaledVector(N, 1), c, 150 * k, 22);
      if (ticked) { G.fx.sparks(B, N, 4, { color: HOT, speed: 11, spread: .9, life: .5, size: .05 }); scorch(B, .75, .3); if (what === 3) wall(B, N, D); if (rnd() < .3) hitRock(B, N, .2); } if (!b && kit.T.split(dt, ticked, null, B, N)) break; D.addScaledVector(N, 2 * f).normalize(); A.copy(B); k *= .82;
    }
  }
  // White light comes apart on glass and armour
  function fan(p, n, d, k, ticked, skip) {
    U.copy(d).addScaledVector(n, -2 * d.dot(n)).normalize(); W2.crossVectors(U, Math.abs(U.y) < .9 ? Y : FWD).normalize(); M.crossVectors(W2, U); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + gfx.time * .9, w = .95 + .22 * Math.sin(gfx.time * 1.7 + i * 1.9); C.copy(U).addScaledVector(W2, Math.cos(a) * w).addScaledVector(M, Math.sin(a) * w).normalize(); const o = E.copy(p).addScaledVector(C, .2); let L = 22; const r = G.world.raycast(o, C, L, 0); if (r >= 0) L = r; const t = sweep(o, C, L, .3, skip); if (t) { L = hitD; if (ticked) strike(t, 3.2 * k, TP.copy(o).addScaledVector(C, L), C, 'prism'); } TV.copy(o).addScaledVector(C, Math.max(L, 1) * (r >= 0 || t ? 1.15 : 1)); rib.put(RIB.ray, o, TV, .20, HUES[i], k * 1.1, 0, i); if (r >= 0 || t) { TP.copy(o).addScaledVector(C, L - .15); glow.put(GLOW.soft, TP, TP, 1.1, HUES[i], k * 1.4); if (i % 2 === 0) gfx.addLight(TP, HUES[i], 40 * k, 12); } }
  }

  // ---- AUGER: a tongue of white heat that eats rock ----
  function fireAuger(dt, ticked) {
    if (kit.T.burrow()) return; // its second nature: the bit has left the ship
    if (beamOn !== 'auger') { beamOn = 'auger'; loopA = G.audio.loop?.('auger-loop', { gain: 1 }) || null; } W.heat = damp(W.heat, 1, 5, dt); muzzle(0, -.92, 1.3, A); D.subVectors(AIM, A).normalize(); const reach = 12.5; const t = sweep(A, D, reach, .9); let d = hitD; const r = G.world.raycast(A, D, d, .35); augerHit = r >= 0 || !!t; if (r >= 0) d = r; const q = props(A, D, d, .5, 1.5), blocked = q >= 0; if (blocked) { d = q; augerHit = true; } augerD = damp(augerD, d + .6, 24, dt);
    B.copy(A).addScaledVector(D, augerD); const wob = gfx.time; for (let i = 0; i < 3; i++) { C.copy(B).addScaledVector(P.right, Math.sin(wob * 31 + i * 2.1) * .28).addScaledVector(P.up, Math.cos(wob * 27 + i * 2.1) * .28); rib.put(RIB.auger, A, C, 1.0 - i * .22, HOT, W.heat * (i ? .55 : .8), 0, i + .3); }
    gfx.addLight(C.copy(A).addScaledVector(D, augerD * .55), HOT, 110 * W.heat, 22); P.shake(dt * .55); P.recoil = Math.max(P.recoil, .25);
    if (augerHit) { TP.copy(A).addScaledVector(D, d - .2); glow.put(GLOW.spot, TP, TP, 3.2, HOT, 1.5 * W.heat, 0, .4); gfx.addLight(C.copy(TP).addScaledVector(D, -1.4), HOT, 330 * W.heat, 28, true); E.copy(D).negate(); if (ticked) { G.fx.sparks(TP, E, 9, { color: HOT, speed: 20, spread: .75, life: .8, size: .07 }); if (rnd() < .3) G.fx.smoke(TP, C.copy(E).multiplyScalar(4), 1.4, 1, null); } }
    if (t && !blocked && (r < 0) && ticked) { strike(t, 17, TP.copy(A).addScaledVector(D, d), D, 'auger'); if (!refused(TP, E, D)) G.fx.impact(TP, E, 'metal', .7); } else if (blocked && ticked) wall(HP, NP, D);
    if (r >= 0 && !blocked && mayCarve()) { C.copy(A).addScaledVector(D, r + 1.1); const v = G.world.carve(C, 2.4 + rnd() * .6, { heat: .9, rough: .10 }); if (v > 4) { G.fx.debris(TP, 4, 9); G.audio.play('carve', { pos: C, gain: .45, rate: 1.1 + rnd() * .2 }); } else if (rnd() < .5) hitRock(TP, E, .5); }
  }

  // ---- ARC: lightning that would rather have company ----
  function fireArc(dt, ticked) {
    if (beamOn !== 'arc') { beamOn = 'arc'; chainT = 0; last = 9; } const c = list[3].color; last += dt; if (last > .24) { last = 0; G.audio.play('arc', { gain: .75, rate: .9 + rnd() * .25 }); } chainT -= dt;
    if (chainT <= 0) { chainT = .125; chain.length = 0; /* what is open to it first, then what is shut, and what is no use or better left alone only if the sights rest on it */ let best = null, bs = 1e9; for (const t of G.targets) { if (!t.alive) continue; A.subVectors(t.pos, P.pos); const L = A.length(); if (L > 50 + t.radius) continue; const an = Math.max(0, Math.acos(clamp(A.dot(P.fwd) / Math.max(L, .01), -1, 1)) - Math.atan(t.radius / Math.max(L, .1))); if (an > .30) continue; const q = G.signs.rank(t, 'arc'); if (q < 1 && t !== W.aimTarget) continue; const s = an * 60 + L * .35 + (q > 1 ? 0 : q ? 1e3 : 2e3); if (s < bs && G.world.clear(P.pos, B.copy(t.pos).addScaledVector(A.normalize(), -t.radius * .9), .05)) { bs = s; best = t; } } while (best && chain.length < 5) { chain.push(best); const from = best; best = null; bs = 23; for (const t of G.targets) { if (!t.alive || chain.includes(t)) continue; const L = t.pos.distanceTo(from.pos) - t.radius; if (L < bs && want(t, 'arc') && G.world.clear(from.pos, t.pos, .02)) { bs = L; best = t; } } } }
    const seed = Math.floor(gfx.time * 34); muzzle(1.06, -.59, 1.45, A); muzzle(-1.06, -.59, 1.45, B); if (ticked) for (const s of [-1, 1]) spark(GLOW.star, M.set(s * 1.06, -.59, 1.5), c, .3, .08, .5, true); gfx.addLight(muzzle(0, -.4, 3, C), c, 70 + rnd() * 60, 18);
    if (!chain.length) { // nothing to bite: it grounds itself on the rock ahead
      for (let i = 0; i < 4; i++) { const h = seed * 7.13 + i * 3.7, x = Math.sin(h) * .22, y = Math.cos(h * 1.7) * .22; D.copy(P.fwd).addScaledVector(P.right, x).addScaledVector(P.up, y).normalize(); let L = G.world.raycast(P.pos, D, 30); const met = L > 0; if (!met) L = 24; C.copy(P.pos).addScaledVector(D, L); rib.put(RIB.arc, i & 1 ? A : B, C, i < 2 ? .42 : .26, c, met ? 1 : .55, .035 * L + .3, h % 97); if (met) { glow.put(GLOW.spot, C, C, 1.1, c, .9, 0, i); if (i < 2) gfx.addLight(C.addScaledVector(D, -.8), c, 80, 15); if (ticked && i < 1) { G.world.normal(C, N); G.fx.sparks(C, N, 3, { color: c, speed: 9, spread: 1, life: .4, size: .04 }); } } } return;
    }
    let dmg = 13; C.copy(A); for (let i = 0; i < chain.length; i++) {
      const t = chain[i]; if (!t.alive) continue; E.subVectors(t.pos, i ? C : P.pos).normalize(); D.copy(t.pos).addScaledVector(E, -t.radius * .55); const L = C.distanceTo(D), am = .035 * L + .35, k = 1 - i * .12; for (let j = 0; j < (i ? 2 : 3); j++) rib.put(RIB.arc, i ? C : j & 1 ? A : B, D, j ? .24 : .55, c, j ? k * .7 : k * 1.15, am * (1 + j * .7), (seed * 3.1 + i * 17 + j * 5.3) % 251);
      glow.put(GLOW.spot, D, D, t.radius * .8 + 1, c, k, 0, (seed + i) % 9 / 9); if (i < 4) gfx.addLight(TP.copy(D).addScaledVector(E, -1), c, (120 + rnd() * 90) * k, 20); if (ticked) { strike(t, dmg, D, E, 'arc'); if (!refused(D, TV.copy(E).negate(), E)) G.fx.sparks(D, E.negate(), 4, { color: c, speed: 12, spread: 1, life: .35, size: .045 }); } dmg *= .77; C.copy(D);
    } kit.T.arc(chain, ticked, dt, muzzle(1.06, -.59, 1.45, A));
  }
  function hush() { if (loopA) { loopA.stop?.(.12); loopA = null; } beamOn = ''; W.firing = false; }

  // ---- DARTS: six sparks that open like a hand, then close ----
  function findLock(dt) {
    lockT -= dt; if (W.lockTarget && !W.lockTarget.alive) { W.lockTarget = null; W.lock = 0; } if (lockT > 0) { if (W.lockTarget) W.lock = Math.min(1, W.lock + dt * 4); return; } lockT = .12; let best = null, bs = 1; if (alts[W.secondary].id === 'darts' && alts[W.secondary].ammo > 0) for (const t of G.targets) { if (!t.alive || /prop|crystal|lamp/.test(t.kind || '') || !want(t, 'dart')) continue; A.subVectors(t.pos, P.pos); const L = A.length(); if (L > 140) continue; const an = Math.max(0, Math.acos(clamp(A.dot(P.fwd) / Math.max(L, .01), -1, 1)) - Math.atan(t.radius / Math.max(L, .1))); if (an > .34) continue; const s = an / .34 * .75 + L / 140 * .25 + (t.kind === 'mine' ? .3 : 0) - (t === W.lockTarget ? .12 : 0); if (s < bs && G.world.clear(P.pos, B.copy(t.pos).addScaledVector(A.normalize(), -t.radius * .9), .05)) { bs = s; best = t; } }
    if (best !== W.lockTarget) { W.lockTarget = best; W.lock = 0; if (best) G.audio.play('lock', { gain: .5 }); }
  }
  function fireDarts() {
    const marked = kit.T.marks(); if (marked) { marked.forEach((t, i) => queue.push({ t: i * .028, i, target: t, mark: true })); G.audio.play('darts'); if (marked.length > 6) G.audio.play('darts', { rate: 1.2, gain: .7 }); P.recoil = Math.min(1, P.recoil + .5); P.kick.addScaledVector(P.fwd, -.10); return; }
    const near = []; if (W.lockTarget) for (const t of G.targets) if (t.alive && t !== W.lockTarget && !/prop|crystal|chime|lamp/.test(t.kind || '') && t.pos.distanceTo(W.lockTarget.pos) < 24 && want(t, 'dart')) near.push(t); for (let i = 0; i < 6; i++) queue.push({ t: i * .032, i, target: W.lockTarget && (i % 2 && near.length ? near[(i >> 1) % near.length] : W.lockTarget) }); G.audio.play('darts'); P.recoil = Math.min(1, P.recoil + .5); P.kick.addScaledVector(P.fwd, -.10);
  }
  function launch(q) {
    const d = free.dart.pop() || { pos: v3(), vel: v3(), dir: v3() }, a = (q.i + .5) / 6 * TAU, x = Math.cos(a), y = Math.sin(a) * .8; muzzle(x * 1.3, y * .7 - .35, 1.3, d.pos); d.dir.copy(P.fwd).addScaledVector(P.right, x * .85).addScaledVector(P.up, y * .85 + .1).normalize(); d.vel.copy(d.dir).multiplyScalar(34).addScaledVector(P.vel, .5); d.age = 0; d.life = 4.2; d.target = q.target; d.mark = !!q.mark; d.path = null; d.look = .2; d.seed = rnd(); d.scan = 0; d.trail = G.fx.trail?.(alts[0].color, .16, 15); darts.push(d); spark(GLOW.star, d.pos, alts[0].color, 1.1, .12, .8);
  }
  function endDart(i, boom) { const d = darts[i]; d.trail?.end?.(); d.trail = null; d.target = null; if (boom) { G.fx.explode(d.pos, { size: 2.3, color: alts[0].color, heat: .55, smoke: .2, debris: 0, light: .38, shock: false }); spark(GLOW.star, d.pos, alts[0].color, 3.4, .2, 1.3); spark(GLOW.ring, d.pos, alts[0].color, 2.8, .3, .7); G.audio.play('explode-s', { pos: d.pos, gain: .55, rate: 1.1 + rnd() * .3 }); splash(d.pos, 3.4, d.mark ? 28 : 19, 'dart', .6); if (G.world.sd(d.pos.x, d.pos.y, d.pos.z) < 1) scorch(d.pos, .8, .5); } darts[i] = darts[darts.length - 1]; darts.pop(); free.dart.push(d); }
  function stepDarts(dt) {
    for (let i = queue.length - 1; i >= 0; i--) if ((queue[i].t -= dt) <= 0) launch(queue.splice(i, 1)[0]); let lit = 0;
    for (let i = darts.length - 1; i >= 0; i--) {
      const d = darts[i]; d.age += dt; d.life -= dt; if (d.target && !d.target.alive) d.target = null; if (!d.target && (d.scan -= dt) <= 0) { d.scan = .15; let b = 46; for (const t of G.targets) { if (!t.alive || /prop|crystal|lamp/.test(t.kind || '')) continue; A.subVectors(t.pos, d.pos); const L = A.length(); if (L < b && A.dot(d.dir) > L * .2 && want(t, 'dart') && G.world.clear(d.pos, t.pos, .05)) { b = L; d.target = t; } } }
      const k = smooth(.12, .75, d.age), sp = lerp(34, 98, k); if (d.target) { A.copy(d.target.pos); if (d.mark && dt > 0) kit.T.lead(d, A, dt); } else A.copy(AIM).addScaledVector(P.fwd, 30); A.sub(d.pos).normalize(); const an = Math.acos(clamp(A.dot(d.dir), -1, 1)); if (an > .001) d.dir.lerp(A, Math.min(1, (d.target ? 1.5 + 10 * k : 3 * k) * dt / an)).normalize();
      A.set(Math.sin(d.age * 11 + d.seed * 40), Math.cos(d.age * 9 + d.seed * 70), Math.sin(d.age * 8 + d.seed * 20)).multiplyScalar(dt * .9 * (1 - k * .7)); d.dir.add(A).normalize(); const s = G.world.sd(d.pos.x, d.pos.y, d.pos.z); if (s < 3 && d.age < 3) { G.world.normal(d.pos, N); const into = -d.dir.dot(N); if (into > 0 && (!d.target || d.target.pos.distanceTo(d.pos) > 6)) d.dir.addScaledVector(N, into * (1 - s / 3) * Math.min(1, dt * 14)).normalize(); }
      d.vel.copy(d.dir).multiplyScalar(sp); const step = sp * dt, t = sweep(d.pos, d.dir, step, .4); let L = hitD, boom = !!t; const r = G.world.raycast(d.pos, d.dir, L, .1); if (r >= 0) { L = r; boom = true; } if (props(d.pos, d.dir, L, .25, 1.6) >= 0) { boom = true; wall(HP, NP, d.dir); } d.pos.addScaledVector(d.dir, L); d.trail?.push?.(d.pos);
      if (boom || d.life <= 0) { endDart(i, true); continue; } Q.setFromUnitVectors(FWD, d.dir); mDart.put(d.pos, Q, 1.25, alts[0].color, 1.2); A.copy(d.pos).addScaledVector(d.dir, -2.6 - k * 2); B.copy(d.pos).addScaledVector(d.dir, -.3); glow.put(GLOW.flame, A, B, .42, alts[0].color, 1.2, 0, d.seed); glow.put(GLOW.soft, d.pos, d.pos, .9, alts[0].color, .55); if (lit < 6) { lit++; gfx.addLight(d.pos, alts[0].color, 30, 13); }
    }
  }

  // ---- NOVA ----
  function fireNova() { const n = { pos: v3(), vel: v3(), age: 0, spin: new THREE.Quaternion(), ax: v3().set(rnd() - .5, rnd() - .5, rnd() - .5).normalize() }; muzzle(0, -.9, 2.2, n.pos); n.vel.subVectors(AIM, n.pos).normalize().multiplyScalar(42).addScaledVector(P.vel, .4); novas.push(n); G.audio.play('nova'); P.recoil = 1; P.kick.addScaledVector(P.fwd, -.3); P.vel.addScaledVector(P.fwd, -5); P.shake(.18); spark(GLOW.star, M.set(0, -.8, 1.9), alts[1].color, .9, .14, .8, true); }
  function blowNova(n) {
    const p = n.pos, c = alts[1].color; G.world.carve(p, 9, { heat: 1, rough: .22 }); G.fx.explode(p, { size: 14, color: c, heat: 1, smoke: 1, debris: 26, carve: false, light: .6, shock: false, shake: false }); G.fx.ring?.(p, Y, c, 26, .8); gfx.shock(p, 62, .085 * calm(), .95); blooms.push({ pos: p.clone(), age: 0, life: .75, r: 21, c, k: 2.4 }); spark(GLOW.star, p, c, 17, .34, 1.8); spark(GLOW.ring, p, c, 24, .7, .8); G.audio.play('explode-l', { pos: p }); splash(p, 19, 270, 'nova', 5); wipeShots(p, 20); G.slowmo = Math.max(G.slowmo, .32);
    const d = p.distanceTo(P.pos); P.shake(clamp(1.15 - d / 70)); if (d < 24) { A.subVectors(P.pos, p).normalize(); P.vel.addScaledVector(A, 34 * (1 - d / 24)); if (d < 11) P.hurt(24 * (1 - d / 13), p, 'nova'); } kit.T.nova(p);
  }
  function stepNovas(dt) {
    for (let i = novas.length - 1; i >= 0; i--) {
      const n = novas[i]; n.age += dt; n.vel.y -= 3.2 * dt; if (W.bend) W.bend(n, dt, true); const sp = n.vel.length(), step = sp * dt; D.copy(n.vel).divideScalar(sp || 1); const t = sweep(n.pos, D, step, .7); let L = hitD, boom = !!t && n.age > .02; const r = G.world.raycast(n.pos, D, L, .5); if (r >= 0) { L = r; boom = true; } if (props(n.pos, D, L, .6) >= 0) boom = true; if (n.age > 4.5) boom = true; if (n.pop) boom = true; const y0 = n.pos.y; n.pos.addScaledVector(D, L); if (liquid(y0, n.pos, D.y)) boom = true;
      if (boom) { novas.splice(i, 1); blowNova(n); continue; } const c = alts[1].color, pu = .75 + .25 * Math.sin(n.age * (14 + n.age * 14)); n.spin.premultiply(Q.setFromAxisAngle(n.ax, dt * 5)); mNova.put(n.pos, n.spin, 1.05, c, 1.3 * pu); glow.put(GLOW.soft, n.pos, n.pos, 4.4, c, .9 * pu); A.copy(n.pos).addScaledVector(D, -5); glow.put(GLOW.flame, A, n.pos, 1.0, c, .8, 0, .3);
      for (let j = 0; j < 3; j++) { const u = j * 1.05; A.set(Math.sin(u), Math.cos(u), j - 1).normalize(); rib.put(RIB.orbit, n.pos, A, .09, c, 1.6, 1.25 + j * .16, j, (n.age * (1.5 + j * .4)) % 1); } gfx.addLight(n.pos, c, 130 * pu, 26, true);
    }
  }

  // ---- SINGULARITY ----
  const OPEN = 3;
  function fireHole() { const h = { pos: v3(), vel: v3(), age: 0, t: -1, n: v3().set(rnd() - .5, 1.6, rnd() - .5).normalize(), seed: rnd() * 50, hitT: 0 }; muzzle(0, -.7, 2.2, h.pos); h.vel.subVectors(AIM, h.pos).normalize().multiplyScalar(66).addScaledVector(P.vel, .3); holes.push(h); G.audio.play('singularity'); P.recoil = 1; P.kick.addScaledVector(P.fwd, -.2); }
  function stepHoles(dt) {
    for (let i = holes.length - 1; i >= 0; i--) {
      const h = holes[i], c = alts[2].color, p = h.pos; h.age += dt;
      if (h.t < 0) { // still flying: a bead of nothing
        const sp = h.vel.length(), step = sp * dt; D.copy(h.vel).divideScalar(sp || 1); const t = sweep(p, D, step, .3); let L = hitD, stop = !!t || h.age > .95 || sp < 7; const r = G.world.raycast(p, D, L, 2.2); if (r >= 0) { L = r; stop = true; } if (props(p, D, L, .5) >= 0) stop = true; p.addScaledVector(D, L); h.vel.multiplyScalar(Math.exp(-1.6 * dt)); if (stop && h.age > .08) { h.t = 0; for (let j = 0; j < 4; j++) G.world.collide(p, 3.2, N); gfx.shock(p, 26, -.05 * calm(), .5); }
        gfx.lens(p, .45, .7); glow.put(GLOW.soft, p, p, 2.4, c, 1); A.copy(p).addScaledVector(D, -4); glow.put(GLOW.flame, A, p, .7, c, 1.1, 0, .7); gfx.addLight(p, c, 90, 20); continue;
      }
      h.t += dt; const o = smooth(0, .45, h.t) * (1 - smooth(OPEN - .22, OPEN, h.t)), R = 2.5 * o * (1 + .05 * Math.sin(h.t * 23));
      if (h.t >= OPEN) { // it closes, and gives everything back at once
        holes.splice(i, 1); G.world.carve(p, 5.5, { heat: 1, rough: .2 }); G.fx.explode(p, { size: h.out ? 5.5 : 9.5, color: c, heat: .9, smoke: .4, debris: 14, light: h.out ? .7 : 1.1, shock: false, shake: false }); G.fx.ring?.(p, h.n, c, 34, .7); gfx.shock(p, 70, .11 * calm(), .9); if (!h.out) blooms.push({ pos: p.clone(), age: 0, life: .6, r: 16, c, k: 2.6 }); spark(GLOW.star, p, WHITE, h.out ? 8 : 15, .3, 1.6); spark(GLOW.ring, p, c, 26, .6, 1); G.audio.play('singularity-pop', { pos: p }); splash(p, 14, h.out ? 130 : 210, 'singularity', 4); kit.T.hurl(h); P.shake(clamp(.8 - p.distanceTo(P.pos) / 60)); G.slowmo = Math.max(G.slowmo, .2); continue;
      }
      kit.T.hole(h, dt, o); if (R > .05) gfx.lens(p, R, o); disc.put(p, h.n, 10.5 * (.35 + .65 * o), h.t + 2, c, o); if (!h.sw) h.sw = G.fx.swirl?.(p, 2.5, OPEN - h.t, { axis: h.n, color: col1.setRGB(1, .62, .34) }) || 1;  glow.put(GLOW.soft, p, p, 13 * o, c, .30); gfx.addLight(p, col1.setRGB(.7, .4, 1), 130 * o, 36, true);
      for (let j = 0; j < 34; j++) { const f = (h.t * (.55 + (j % 5) * .06) + j * .618) % 1, u = q => { const rr = lerp(17, 1.5, Math.pow(q, .55)), a = j * 2.39996 + h.seed + 7 * q * q + 2.2 / (rr * .12 + .3), tilt = ((j * .37) % 1 - .5) * 1.1; W2.set(Math.cos(a) * rr, Math.sin(a * 1.3 + j) * tilt * rr * .5, Math.sin(a) * rr); return W2.applyQuaternion(Q2); }; Q2.setFromUnitVectors(Y, h.n); A.copy(p).add(u(f)); B.copy(p).add(u(Math.min(1, f + .035))); glow.put(GLOW.bolt, A, B, .16, j % 3 ? c : HOT, o * Math.min(1, f * 4) * .9); }
      const pull = (q, vel, R0, k) => { A.subVectors(p, q); const L = Math.max(A.length(), 1.2); if (L > R0) return L; A.divideScalar(L); const a = k * o * (1 - L / R0) * dt; vel.addScaledVector(A, a); C.crossVectors(h.n, A); vel.addScaledVector(C, a * .45); return L; };
      for (const t of G.targets) { if (!t.alive) continue; const L = p.distanceTo(t.pos) - t.radius; if (L < 27 && t.push) { M.set(0, 0, 0); pull(t.pos, M, 27 + t.radius, 150); t.push(M); } } h.hitT -= dt; if (h.hitT <= 0) { h.hitT = .16; for (const t of [...G.targets]) if (t.alive) { const L = p.distanceTo(t.pos) - t.radius; if (L < 7) strike(t, 7 * (1.4 - L / 7), t.pos, C.subVectors(p, t.pos).normalize(), 'singularity'); } }
      for (let j = nShot - 1; j >= 0; j--) { const s = shots[j]; if (pull(s.pos, s.vel, 26, 420) < 2.6 * o + .4) { h.ate = (h.ate || 0) + 1; spark(GLOW.star, s.pos, s.color, 1.4, .15); drop(j); } } for (const k of G.pickups.list || []) if (k.vel) pull(k.pos, k.vel, 24, 70); const L = pull(P.pos, P.vel, 17, 34); if (L < 5) P.shake(dt * 2);
    }
  }
  const col1 = col(1, 1, 1);

  // ---- LAMPS: light that stays ----
  function throwLamp() {
    G.arrive.stir();
    const n = W.lamps.filter(l => !l.dying); if (n.length >= 12) n[0].dying = .6; const l = { pos: v3(), vel: v3(), q: new THREE.Quaternion(), n: v3().copy(Y), stuck: false, age: 0, seed: rnd() * 9, color: lampColor, check: false, dying: 0, flash: 0 }; muzzle(.3, -.8, 1.8, l.pos); l.vel.subVectors(AIM, l.pos).normalize().multiplyScalar(36).addScaledVector(P.vel, .6); l.q.setFromUnitVectors(Y, P.fwd); W.lamps.push(l); G.audio.play('lamp'); P.recoil = Math.min(1, P.recoil + .2); countLamps();
  }
  const countLamps = () => { alts[3].ammo = 12 - W.lamps.reduce((s, l) => s + (l.dying ? 0 : 1), 0); };
  let lampColor = LAMPS.geode;
  function stepLamps(dt) {
    let gone = false; for (let i = W.lamps.length - 1; i >= 0; i--) {
      const l = W.lamps[i]; l.age += dt; l.flash = Math.max(0, l.flash - dt * 2.2); if (l.dying) { l.dying -= dt; if (l.dying <= 0) { W.lamps.splice(i, 1); gone = true; continue; } }
      if (l.check) { l.check = false; if (l.stuck && G.world.sd(l.pos.x, l.pos.y, l.pos.z) > .7) { l.stuck = false; l.vel.set(0, 0, 0); } }
      if (!l.stuck && dt > 0) { l.vel.y -= 9 * dt; l.vel.multiplyScalar(Math.exp(-.25 * dt)); const sp = l.vel.length(), step = sp * dt; D.copy(l.vel).divideScalar(sp || 1); const r = G.world.raycast(l.pos, D, step, .12), q = props(l.pos, D, r >= 0 ? r : step, .2, 1); if (r >= 0 || q >= 0) { l.pos.addScaledVector(D, q >= 0 ? q : r); if (q >= 0) N.copy(NP); else G.world.normal(l.pos, N); l.n.copy(N); l.stuck = true; l.flash = 1; spark(GLOW.star, l.pos, l.color, 3, .22); spark(GLOW.ring, l.pos, l.color, 4, .5, .7); G.fx.impact(l.pos, N, 'metal', .3); G.audio.play('switch', { pos: l.pos }); } else l.pos.addScaledVector(D, step); const Lq = G.level.liquid; if (Lq?.kind === 'melt' && l.pos.y < Lq.y) l.dying = l.dying || .3; if (l.age > 14 && !l.stuck) l.dying = l.dying || .3; }
      if (l.stuck) { Q.setFromUnitVectors(Y, l.n); l.q.slerp(Q, 1 - Math.exp(-14 * dt)); } else l.q.multiply(Q.setFromAxisAngle(Y, dt * 6)); const k = (l.dying ? l.dying / .6 : 1) * (.94 + .06 * Math.sin(gfx.time * 2.1 + l.seed)) * smooth(0, .3, l.age), s = .95 * (l.dying ? Math.max(.05, l.dying / .6) : 1); mLamp.put(l.pos, l.q, s, l.color, 1.6 * k * (1 + l.flash)); A.set(0, .58 * s, 0).applyQuaternion(l.q).add(l.pos); glow.put(GLOW.soft, A, A, 3.6 + l.flash * 3, l.color, (1 + l.flash) * k); const d = A.distanceTo(P.pos); if (d < 190) gfx.addLight(B.copy(A).addScaledVector(l.stuck ? l.n : Y, .7), l.color, temper.wick(l) * k * (1 + l.flash * 1.4), 34, d < 70);
    } if (gone) countLamps();
  }

  // ---------------------------------------------------------------- the choir's shots
  // {pos, dir, speed, damage, color, size, homing (rad/s), life, kind, from, gravity, carve, grow}
  W.enemyShot = o => {
    if (nShot >= MAXSHOT) return null; const s = shots[nShot++]; s.kind = typeof o.kind === 'number' ? o.kind : KINDS[o.kind] ?? 0; s.pos.copy(o.pos); s.home.copy(o.pos); s.dir.copy(o.dir).normalize(); s.speed = o.speed ?? 38; s.vel.copy(s.dir).multiplyScalar(s.speed); s.dmg = o.damage ?? 8; const c = o.color; if (c?.isColor || c?.r !== undefined) s.color.setRGB(c.r, c.g, c.b); else if (Array.isArray(c)) s.color.setRGB(...c); else if (c !== undefined && c !== null) s.color.set(c); else s.color.copy(W.threatColor); const mx = Math.max(s.color.r, s.color.g, s.color.b, 1e-3); s.color.multiplyScalar(1 / mx); if (c && !o.raw) s.color.lerp(W.threatColor, .62); // every hot shot shares one alarm colour, tinted by who sent it
    s.size = o.size ?? (s.kind === 2 ? 2 : s.kind === 1 ? .34 : s.kind === 3 ? .8 : .45); s.homing = o.homing || 0; s.life = o.life ?? (s.kind === 3 ? 22 : 6); s.age = 0; s.from = o.from || null; s.friend = !!o.friend; s.lean = o.lean || null; s.as = o.as || 'kin'; s.gravity = o.gravity || 0; s.carve = o.carve || 0; s.grow = o.grow ?? 4.5; s.seed = rnd(); s.near = 99; s.whoosh = false; s.fuse = 0; s.hitDone = false; s.R = s.size; s.prev = 0; s.hp = 14; s.q = s.kind === 3 ? new THREE.Quaternion().setFromAxisAngle(A.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(), rnd() * 6) : null;
    if (s.kind === 3) { const t = s.target = { pos: s.pos, radius: s.size * 1.1, alive: true, kind: 'mine', hit: n => { s.hp -= n; if (s.hp <= 0 && t.alive) { t.alive = false; s.fuse = 1e-3; return 'dead'; } return 'hurt'; }, push: v => s.vel.add(v) }; G.targets.push(t); } else s.target = null; return s;
  };
  // What a shot strikes may sweep all shots away before it is dropped itself (Second wind, a warden's next phase or end), so whoever walks the pool names the shot it means and looks at nShot again
  function drop(i, s = shots[i]) { if (shots[i] !== s) i = shots.indexOf(s); if (i < 0 || i >= nShot) return; if (s.target) { s.target.alive = false; const k = G.targets.indexOf(s.target); if (k >= 0) G.targets.splice(k, 1); s.target = null; } s.from = null; nShot--; shots[i] = shots[nShot]; shots[nShot] = s; }
  function wipeShots(p, R) { for (let i = nShot - 1; i >= 0; i--) { if (i >= nShot) continue; const s = shots[i]; if (s.pos.distanceTo(p) < R) { spark(GLOW.star, s.pos, s.color, 1.6, .2); if (s.kind === 3) blowMine(s); drop(i, s); } } }
  W.clearShots = () => { while (nShot) drop(nShot - 1); };
  W.shotCount = () => nShot; W.shots = shots;
  function blowMine(s) { noise.make('blast', s.pos, .3, 85); G.fx.explode(s.pos, { size: 5.5, color: s.color, heat: .8, smoke: .5, debris: 6, light: .7 }); spark(GLOW.star, s.pos, s.color, 7, .25, 1.2); blooms.push({ pos: s.pos.clone(), age: 0, life: .4, r: 8, c: s.color.clone(), k: 1.6 }); G.audio.play('explode-m', { pos: s.pos }); if (s.friend) { splash(s.pos, 9, s.dmg, 'kin'); return; } const d = s.pos.distanceTo(P.pos); if (d < 9) P.hurt(s.dmg * (1 - d / 11), s.pos, 'mine'); }
  function hitPlayer(s) { const f = s.from?.pos || (s.from?.isVector3 ? s.from : s.home); P.hurt(s.dmg, f, 'shot'); A.copy(s.vel).normalize(); P.kick.addScaledVector(A, .16); P.vel.addScaledVector(A, 3.5); B.copy(P.pos).addScaledVector(A, -2.2); G.fx.burst(B, s.color, 12, 16); G.fx.flash?.(B, s.color, 160, 16, .18); spark(GLOW.star, B, s.color, 2.6, .16); }
  // Shots of a machine that sings with the ship (s.friend) pass the ship by and strike the choir and its warden instead
  const isFoe = t => t.alive && !t.friend && (t.boss || t.T);
  // lean: [how far off its line it looks (rad), how fast it turns (rad/s)]. A stray bends to the nearest foe near its way, never to the one that sent it. d: its way, changed with it
  function leanTo(s, d, dt) {
    let best = null, bd = 60; for (const t of G.targets) { if (!isFoe(t) || t === s.from) continue; C.subVectors(t.pos, s.pos); const L = C.length(); if (L >= bd || L < .1 || C.dot(d) < Math.cos(s.lean[0]) * L || !want(t, s.as)) continue; bd = L; best = t; } if (!best) return;
    C.subVectors(best.pos, s.pos).normalize(); const an = Math.acos(clamp(d.dot(C), -1, 1)); if (an < .002) return; const sp = s.vel.length(); d.lerp(C, Math.min(1, s.lean[1] * dt / an)).normalize(); s.vel.copy(d).multiplyScalar(sp);
  }
  function hitFoe(s, d, step) {
    for (const t of G.targets) if (isFoe(t) && t !== s.from) { C.subVectors(t.pos, s.pos); const b = C.dot(d), r2 = C.lengthSq(), cl = clamp(b, 0, step);
      if (s.kind === 2) { if (s.hitDone || b < -t.radius || b > step + t.radius || Math.abs(Math.sqrt(Math.max(0, r2 - b * b)) - s.R) > 1.15 + t.radius) continue; s.hitDone = true; strike(t, s.dmg, C.copy(t.pos), d, s.as); return false; }
      if (r2 - 2 * b * cl + cl * cl > (t.radius + .3 + s.size * .55) ** 2) continue; s.pos.addScaledVector(d, cl); strike(t, s.dmg, s.pos, d, s.as); spark(GLOW.star, s.pos, s.color, 2.2, .14); return true; }
    return false;
  }
  function stepShots(dt) {
    let lit = 0; const frame = gfx.frame, here = P.alive && G.state === 'play'; whooshT -= dt; for (let i = nShot - 1; i >= 0; i--) { if (i >= nShot) continue;
      const s = shots[i], alive = here && !s.friend; s.age += dt; s.life -= dt; let dead = s.life <= 0;
      if (dt > 0) {
        A.subVectors(P.pos, s.pos); const dist = A.length();
        if (s.kind === 3) { // mines hang, listen, and go off
          s.vel.multiplyScalar(Math.exp(-1.5 * dt)); s.vel.y += Math.sin(s.age * 1.7 + s.seed * 9) * dt * .8; if (s.friend && s.age > .6 && !s.fuse && G.targets.some(t => isFoe(t) && t.pos.distanceTo(s.pos) < 6 + t.radius)) s.fuse = .55; s.pos.addScaledVector(s.vel, dt); const d = G.world.collide(s.pos, s.size * 1.2, N); if (d > 0) s.vel.reflect(N).multiplyScalar(.5); G.solid(s.pos, s.size, s.vel); if (alive && s.age > .6 && !s.fuse && dist < 7.5) { s.fuse = .55; G.audio.play('enemy-mine', { pos: s.pos }); } if (s.fuse && (s.fuse -= dt) <= 0) { blowMine(s); drop(i, s); continue; } if (dead) { blowMine(s); drop(i, s); continue; }
        } else {
          if (s.homing && alive && s.age < 5) { D.copy(s.vel).normalize(); A.divideScalar(dist || 1); const an = Math.acos(clamp(D.dot(A), -1, 1)); if (an > .002 && an < 2) { D.lerp(A, Math.min(1, s.homing * dt / an)).normalize(); s.vel.copy(D).multiplyScalar(s.speed); } A.multiplyScalar(dist); } if (s.gravity) s.vel.y -= s.gravity * dt; const sp = s.vel.length(), step = sp * dt; D.copy(s.vel).divideScalar(sp || 1); if (s.friend && s.lean && s.kind < 2) leanTo(s, D, dt); s.dir.copy(D); if (s.friend && hitFoe(s, D, step)) { drop(i, s); continue; }
          if (s.kind === 2) { // a hoop of sound: fly through the middle, or well outside it
            s.R += s.grow * dt; const z0 = -A.dot(D), z1 = z0 + step; if (alive && z0 < .9 && z1 > -.9 && !s.hitDone) { const rho = Math.sqrt(Math.max(0, dist * dist - z0 * z0)); if (Math.abs(rho - s.R) < 1.15 + P.radius * .3) { s.hitDone = true; hitPlayer(s); } else if (rho < s.R && !s.whoosh && z1 > 0) { s.whoosh = true; G.audio.play('boost', { gain: .34, rate: 1.7 }); } } s.pos.addScaledVector(D, step); if (G.world.sd(s.pos.x, s.pos.y, s.pos.z) < .3) dead = true; 
          } else {
            const b = A.dot(D), cl = clamp(b, 0, step), dx = Math.sqrt(Math.max(0, dist * dist - 2 * b * cl + cl * cl)); if (alive && dx < 1.15 + s.size * .55) { s.pos.addScaledVector(D, cl); hitPlayer(s); drop(i, s); continue; }
            if (alive && !s.whoosh && dx < 4.6 && b > 0 && b < step * 1.5) { s.whoosh = true; if (whooshT <= 0) { whooshT = .09; const k = 1 - dx / 5; G.audio.play('boost', { pos: s.pos, gain: .22 + k * .4, rate: 2.1 + rnd() * .6 }); C.copy(A).addScaledVector(D, -b).normalize(); P.kick.addScaledVector(C, .09 * k); P.shake(.07 * k); W.nearMiss = G.time; } }
            const r = G.world.raycast(s.pos, D, step, .08); if (r >= 0) { s.pos.addScaledVector(D, r); G.world.normal(s.pos, N); G.fx.impact(s.pos, N, 'rock', .3); spark(GLOW.star, B.copy(s.pos).addScaledVector(N, .3), s.color, 1.4, .13, .8); if (s.carve && mayCarve()) { G.world.carve(s.pos, s.carve, { heat: .8 }); G.audio.play('explode-s', { pos: s.pos, gain: .6 }); } dead = true; }
            else { const y0 = s.pos.y; if ((i + frame) % 2 === 0 && G.colliders.length) { TP.copy(s.pos).addScaledVector(D, step); NP.copy(TP); TV.copy(s.vel); G.solid(TP, .15, TV); if (TP.distanceToSquared(NP) > 1e-5) { dead = true; N.subVectors(TP, NP).normalize(); G.fx.impact(NP, N, 'metal', .25); } } s.pos.addScaledVector(D, step); if (liquid(y0, s.pos, D.y)) dead = true; }
          }
        }
        if (dead) { if (s.life <= 0) spark(GLOW.ring, s.pos, s.color, 1.2, .2, .5); drop(i, s); continue; }
      }
      drawShot(s); if (s.kind !== 2 && lit < 10 && s.pos.distanceToSquared(P.pos) < 5000) { lit++; gfx.addLight(s.pos, s.color, s.kind === 3 ? 18 : 15 * Math.min(1.7, s.size * 2), 12); }
    }
  }
  function drawShot(s) {
    const z = s.size, k = Math.min(1, s.age * 14 + .25);
    if (s.kind === 0) { hot.put(GLOW.orb, s.pos, s.pos, z * 2.35 * k * (1 + .06 * Math.sin(s.age * 26 + s.seed * 9)), s.color, 1, 0, s.seed); core.put(1, s.pos, s.dir, z * .62 * k, z * .56 * k, s.color); if (s.homing > .05) { A.copy(s.pos).addScaledVector(s.dir, -Math.min(z * 7, s.speed * s.age)); glow.put(GLOW.flame, A, s.pos, z * 1.1, s.color, .9, 0, s.seed); } }
    else if (s.kind === 1) { const L = Math.min(z * 9, s.speed * s.age + z); A.copy(s.pos).addScaledVector(s.dir, -L); hot.put(GLOW.needle, A, s.pos, z * 1.9, s.color, 1, 0, s.seed); C.copy(s.pos).addScaledVector(s.dir, -L * .42); core.put(1, C, s.dir, L * .42, z * .34, s.color); }
    else if (s.kind === 2) { const f = Math.min(1, s.life * 2) * k; rib.put(RIB.hoop, s.pos, s.dir, .62, s.color, f, s.R, s.seed, 0, s.age * 1.5); for (let j = 0; j < 4; j++) { const a = j * TAU / 4 + s.age; U.crossVectors(s.dir, Math.abs(s.dir.y) < .9 ? Y : M.set(1, 0, 0)).normalize(); W2.crossVectors(s.dir, U); A.copy(s.pos).addScaledVector(U, Math.cos(a) * s.R).addScaledVector(W2, Math.sin(a) * s.R); if (j < 3 && s.pos.distanceToSquared(P.pos) < 3600) gfx.addLight(A, s.color, 26 * f, 13); } }
    else { const armed = s.fuse > 0, bl = armed ? .5 + .5 * Math.sin(s.age * 60) : .35 + .65 * Math.pow(.5 + .5 * Math.sin(s.age * 4 + s.seed * 9), 6); s.q.premultiply(Q.setFromAxisAngle(Y, G.dt * (armed ? 9 : .7))); mMine.put(s.pos, s.q, z * k, s.color, .5 + bl * 1.6); hot.put(GLOW.orb, s.pos, s.pos, z * (3.1 + (armed ? 1.4 * bl : 0)) * k, s.color, .28 + .4 * bl, 0, s.seed); }
  }

  // ---------------------------------------------------------------- choosing and firing
  W.current = () => list[W.primary]; W.currentAlt = () => alts[W.secondary];
  W.select = id => { let i = list.findIndex(w => w.id === id); if (i >= 0) { if (!list[i].unlocked) return false; if (!G.demo) hand()[slotOf(list, i)] = id; if (i !== W.primary) { W.primary = i; dry = false; hush(); G.audio.play('switch'); G.events.emit('weapon', { id }); } return true; } i = alts.findIndex(w => w.id === id); if (i < 0 || !alts[i].unlocked) return false; if (!G.demo) hand()[slotOf(alts, i)] = id; if (i !== W.secondary) { W.secondary = i; G.audio.play('switch', { rate: .85 }); G.events.emit('weapon', { id, alt: true }); } return true; };
  const cycle = (arr, at, d) => { for (let i = 1; i <= arr.length; i++) { const k = (at + d * i + arr.length * 4) % arr.length; if (arr[k].unlocked) return arr[k].id; } return arr[at].id; };
  // Three to a number, and each number remembers which of its own was last in hand (in the save: 'w1' or 's3' -> weapon id)
  const KEYS = 4, hand = () => G.save.progress.hand ||= {}, slotOf = (arr, i) => (arr === alts ? 's' : 'w') + (i % KEYS + 1);
  // The next one on the same number that is aboard, or null
  W.mate = (arr, at) => { for (let i = at + KEYS; i !== at; i += KEYS) { if (i >= arr.length) { i = at % KEYS; if (i === at) break; } if (arr[i].unlocked) return arr[i]; } return null; };
  // Where a weapon is found: { key: 'w1'..'w4' or 's1'..'s4', place: 0..2, of: how many of that number are aboard }
  W.slot = id => { let arr = list, i = arr.findIndex(w => w.id === id); if (i < 0) { arr = alts; i = arr.findIndex(w => w.id === id); } return i < 0 ? null : { key: slotOf(arr, i), place: Math.floor(i / KEYS), of: arr.reduce((n, w, j) => n + (j % KEYS === i % KEYS && w.unlocked ? 1 : 0), 0) }; };
  W.next = (d = 1) => W.select(cycle(list, W.primary, d)); W.nextAlt = (d = 1) => W.select(cycle(alts, W.secondary, d));
  const byId = id => { const k = id === 'dart' ? 'darts' : id; return list.find(w => w.id === k) || alts.find(w => w.id === k); };
  // quiet = already owned (loading a level): no fanfare, no switching
  W.unlock = (id, quiet) => { const w = byId(id); if (!w) return false; const fresh = !w.unlocked; w.unlocked = true; if (w.max && fresh) w.ammo = Math.max(w.ammo, w.start); if (!quiet) { if (w.max && !fresh) W.addAmmo(w.id, 2); W.select(w.id); if (fresh) G.events.emit('unlock', { id: w.id, name: w.name }); } return fresh; };
  W.addAmmo = (id, n = 1) => { const w = byId(id); if (!w || !w.max || w.id === 'lamp') return 0; const was = w.ammo; if (!w.unlocked) W.unlock(w.id); w.ammo = Math.min(Math.round(w.max * G.mods.get('ammo')), w.ammo + n); return w.ammo - was; };
  W.dropLamp = () => { if (lampT > 0) return; lampT = .35; throwLamp(); };
  W.toggleLamp = on => { W.lampOn = on ?? !W.lampOn; G.audio.play('switch', { rate: W.lampOn ? 1.1 : .8 }); };
  function fireAlt() {
    const w = alts[W.secondary], x = ext[w.id]; if (x && x.ready && !x.ready()) return; if (w.id === 'lamp') { throwLamp(); altT = altWait = w.wait; return; } if (w.ammo < 1) { if (emptyT <= 0) { emptyT = .5; G.audio.play('empty'); } const o = w.id === 'tether' || w.regrow ? -1 : alts.findIndex(q => q.unlocked && q.ammo > 0 && q.id !== 'lamp'); /* the tether winds itself again, and what regrows does so too: wait for it */ if (o >= 0) W.select(alts[o].id); altT = .3; return; }
    w.ammo--; altT = altWait = w.wait; const had = w.ammo; if (w.id === 'darts') fireDarts(); else if (w.id === 'nova') fireNova(); else if (w.id === 'singularity') fireHole(); else if (x.fire() === false) { w.ammo++; altT = .2; } if (w.ammo <= had) noise.make('heavy', P.pos);
  }
  // Press a number: the one last used there, or the first aboard; press it again for the next of its three
  const pair = (arr, i, now) => { let to = null; if (now % KEYS === i) { to = W.mate(arr, now); if (!to) return; } else { const id = hand()[slotOf(arr, i)]; for (let j = i; j < arr.length; j += KEYS) if (arr[j].unlocked && (!to || arr[j].id === id)) to = arr[j]; } if (!to || !W.select(to.id)) G.audio.play('empty', { gain: .4 }); };
  let held = null; const letGo = dt => { if (held) { const x = held; held = null; x.release?.(dt); } };
  function control(dt) {
    const I = G.input; let fire = false, alt = false; if (G.state !== 'play' || !P.alive || !P.control) { hush(); if (held) { held.cancel?.(); held = null; } return; }
    if (G.demo) { const b = G.bot; fire = b.fire; alt = b.alt; if (b.pick) W.select(b.pick); if (b.pickAlt) { W.select(b.pickAlt); b.pickAlt = null; } }
    else { fire = I.held('fire'); alt = I.held('alt') && (altT <= 0) || I.pressed('alt'); for (let i = 0; i < 4; i++) { if (I.pressed('w' + (i + 1))) pair(list, i, W.primary); if (I.pressed('s' + (i + 1))) pair(alts, i, W.secondary); } if (!G.rack?.hands(I) && I.wheel) W.next(Math.sign(I.wheel)); /* a short press steps on when it is let go, a long one opens the rack (ui/rack.js) */ if (I.pressed('lamp')) W.toggleLamp(); if (I.pressed('drop')) W.dropLamp(); if (alts[W.secondary].id === 'darts' && kit.T.on('darts')) alt = kit.T.paint(dt, I.held('alt'), I.pressed('alt'), altT <= 0); }
    if (dt <= 0) return; findAim(); findLock(dt); if (!G.demo && I.pressed('alt') && novas.length && alts[W.secondary].id === 'nova' && novas[0].age > .2) { novas[0].pop = true; altT = Math.max(altT, .25); } else if (!G.demo && I.pressed('alt') && alts[W.secondary].id === 'singularity' && holes[0]?.out && holes[0].t > .5) { holes[0].t = OPEN; altT = Math.max(altT, .4); } else if (alt && altT <= 0) { G.arrive.stir(); fireAlt(); } // a second press sets a flying nova off
    // beams drink light; when it runs low the pulse takes over until there is some again
    let w = list[W.primary]; if (w.cost && fire) { if (dry && P.light > 9) dry = false; if (!dry && !P.spend(w.cost * dt * G.mods.get('cost'))) { dry = true; G.audio.play('empty'); } if (dry) w = list[0]; } if (!fire) dry = false; else G.arrive.stir(); W.firing = fire; if (!fire || w.id !== beamOn) { const was = beamOn; hush(); W.firing = fire; if (was === 'auger') augerD = 0; }
    const own = fire ? ext[w.id] : null; if (held && held !== own) letGo(dt);
    if (!fire) { pulseT = Math.max(0, pulseT - dt); return; } tick -= dt; const ticked = tick <= 0; if (ticked) { counted = false; tick = Math.max(tick + 1 / 12, 0); if (w.id !== 'pulse' && G.director.stats) G.director.stats.shots++; }
    if (w.id === 'pulse') { pulseT -= dt; let n = 0; while (pulseT <= 0 && n++ < 2) { pulseT += 1 / 9; firePulse(); } } else if (w.id === 'prism') firePrism(dt, ticked); else if (w.id === 'auger') fireAuger(dt, ticked); else if (w.id === 'arc') fireArc(dt, ticked); else if (own) { const first = held !== own; held = own; own.fire(dt, ticked, first); }
  }

  // ---------------------------------------------------------------- frame, load, reset
  function clearAll() { hush(); hint = null; noise.clear(); held = null; for (const k in ext) ext[k].clear?.(); for (const b of bolts) free.bolt.push(b); bolts.length = 0; while (darts.length) endDart(darts.length - 1, false); queue.length = 0; novas.length = holes.length = blooms.length = W.lamps.length = chain.length = mine.length = 0; W.clearShots(); for (const s of sparks) s.age = 9; W.lockTarget = W.aimTarget = null; W.heat = W.charge = W.lock = 0; carves.fill(-9); W.lastHit.t = -9; }
  W.update = dt => {
    if (!list[W.primary].unlocked) W.primary = 0; if (!alts[W.secondary].unlocked) W.secondary = 0; for (const p of pools) p.begin(); if (hint && (hintT -= dt) <= 0) { G.events.emit('toast', { text: hint[0], sub: hint[1], tone: 'info', time: 6 }); hint = null; } for (const w of alts) if (w.regrow) { /* comes back by itself: grown 0..1 is the next one */ if (!w.unlocked || w.ammo >= kit.room(w)) w.grown = 0; else if ((w.grown = (w.grown || 0) + dt / w.regrow) >= 1) { w.grown = 0; w.ammo++; } } altT -= dt; emptyT -= dt; glanceT = 0; lampT -= dt; W.charge = clamp(1 - altT / altWait); if (beamOn !== 'auger') W.heat = damp(W.heat, 0, 2.5, dt); const st = G.director.stats, thrown = st?.shots; control(dt); stepBolts(dt); stepDarts(dt); stepNovas(dt); stepHoles(dt); stepLamps(dt); for (const k in ext) ext[k].step?.(dt); if (st && st.shots > thrown) noise.make('shot', P.pos); noise.step(); stepShots(dt);
    for (let i = blooms.length - 1; i >= 0; i--) { const b = blooms[i]; b.age += dt; const f = b.age / b.life; if (f >= 1) { blooms.splice(i, 1); continue; } shell.put(b.pos, b.r * (1 - Math.pow(1 - f, 3)), b.c, b.k * (1 - f) * (1 - f)); }
    for (const s of sparks) { if (s.age >= s.life) continue; s.age += dt; const f = Math.min(1, s.age / s.life); if (s.local) A.copy(P.pos).addScaledVector(P.right, s.pos.x).addScaledVector(P.up, s.pos.y).addScaledVector(P.fwd, s.pos.z); else A.copy(s.pos); if (s.run) { A.addScaledVector(s.d, s.run * f); B.copy(A).addScaledVector(s.d, 2.6 * (1 - f * .6)); glow.put(s.kind, A, B, s.w, s.color, s.k * (1 - f), 0, s.seed); continue; } glow.put(s.kind, A, A, s.w * (s.kind === GLOW.star ? .8 + .4 * f : 1), s.color, s.k, f, s.seed); }
    lampLevel = damp(lampLevel, W.lampOn ? 1 : 0, 12, dt); gfx.lamp.on = lampLevel < .004 ? 0 : lampLevel;
  };
  // A small bright pop anyone may use (pick-ups do)
  W.pop = (p, c, r = 3, k = 1) => { spark(GLOW.star, p, c, r, .22, k); spark(GLOW.ring, p, c, r * 1.1, .38, k * .8); };
  W.bloom = (p, c, r, life = .5, k = 1.5) => { if (blooms.length < 9) blooms.push({ pos: p.clone(), age: 0, life, r, c: c.clone(), k }); };
  // ---------------------------------------------------------------- the second voices (arms-primary.js, arms-alt.js)
  const hints = {}; let hint = null, hintT = 0; G.events.on('unlock', e => { if (hints[e.id] && !G.demo) { hint = hints[e.id]; hintT = 1.6; } });
  const kit = W.kit = {
    G, gfx, P, W, noise, ext, AIM, GLOW, RIB, MIX, WHITE, HOT, glow, hot, rib, core, shell, disc, Models, build, flat, shapes, spark, strike, splash, scorch, muzzle, hitRock, refused, liquid, mayCarve, wipeShots, calm, blooms,
    def: byId, room: w => Math.round(w.max * G.mods.get('ammo')), pools, Pool, quad, strip, HEAD, pool(p) { pools.push(p); return p; }, model(geo, cap) { const m = new Models(G, geo, cap); pools.push(m); return m; },
    // first target along a ray: {t, d}; first solid prop along a ray: {d (-1 none), n}
    sweep(o, d, len, r = .3, skip) { const t = sweep(o, d, len, r, skip); return { t, d: hitD }; }, props(o, d, len, r, gap) { const s = props(o, d, len, r, gap); return { d: s, n: NP }; },
    // a plain bolt from the nose of the ship to where the sights rest. It strikes as `id`
    bolt(id, damage, speed = 120, size = .5) { muzzle(0, -.55, 1.8, M); W.enemyShot({ pos: M, dir: D.subVectors(AIM, M).normalize(), speed, damage, size, life: 2, kind: 'bolt', color: byId(id).color, raw: true, friend: true, as: id }); },
    // said once a new weapon is aboard, a moment after the fanfare
    hint(id, text, sub) { hints[id] = [text, sub]; },
    // the bolts of the pulse in the air: pos, dir and dmg may be changed. bent: 0 when it left the ship, for whoever wants to touch each only once
    eachBolt(f) { for (const b of bolts) if (b.life > 0) f(b); },
    // the choir's shots in the air: return true to take one away
    eachShot(f) { for (let i = nShot - 1; i >= 0; i--) { if (i >= nShot) continue; const s = shots[i]; if (f(s)) drop(i, s); } }
  };
  Object.assign(ext, ARMS_A.create(kit), ARMS_B.create(kit), ARMS_C.create(kit), FRIEND.create(kit), GLASS.create(kit), VOICE.create(kit), HAND.create(kit), SHADE.create(kit)); const temper = kit.T = G.tempers = createTempers(kit); ext.temper = { step: temper.step, clear: temper.clear }; // second natures (tempers.js)
  let lastIndex = -9, lastMode = null; G.events.on('glass', () => wear(G));
  W.load = level => {
    clearAll(); const on = G.mode === 'campaign' ? G.run.index || 0 : G.mode === 'night' ? level.spec.night?.step || 0 : (G.run.depth || 0), carry = on === lastIndex + 1 && G.mode === lastMode && !level.spec.aside && !level.spec.verse; lastIndex = level.spec.verse || G.demo ? -9 : on; /* what is left of a second verse, or of the flight behind the title, goes nowhere */ lastMode = G.mode; lampColor = level.spec.lamp ? col(...level.spec.lamp) : LAMPS[level.id] || LAMPS.geode; alts[3].color.copy(lampColor); W.threatColor = level.spec.threat ? col(...level.spec.threat) : THREAT[level.id] || THREAT.geode; W.lampOn = true; lampLevel = 1; wear(G); altT = 0; pulseT = 0; dry = false; carveI = 0;
    for (const w of [...list, ...alts]) { w.unlocked = ['pulse', 'darts', 'lamp'].includes(w.id) || G.mode === 'fathoms'; if (w.max) w.ammo = carry ? Math.max(w.ammo, w.start) : w.start; if (!w.unlocked && !carry) w.ammo = 0; } countLamps(); if (!carry) W.primary = W.secondary = 0; /* what the pilot owns is given back after this, so W.update looks for locked ones */ for (const p of pools) { p.begin(); p.warm = 4; }
  };
  W.reset = () => { clearAll(); kit.T.reset(); for (const p of pools) p.begin(); gfx.lamp.on = 1; };
  return W;
}

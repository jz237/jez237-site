// Shared by the mirror, the thief and the pilgrim: jointed bodies drawn in one call each, shafts of real light, steps of sung glass, bell speech, and roads through the caves.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, lerp } from '../../core/noise.js';
import { inView } from '../../world/props-batch.js'; import { shorten } from '../../world/coarse.js';
import { KIT } from '../enemy-models.js';
const { surf, lathe, ball, ringZ, tube, crv, T, RX, RY, RZ, S, X, TAU, sat, mix } = KIT, sin = Math.sin, cos = Math.cos;
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = v3(0, 1, 0), WHITE = new THREE.Color(1, .95, .86);
const A = v3(), B = v3(), C = v3(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), ONE = v3(1, 1, 1);
export const MAT = { BRASS: 0, CHINA: 1, IRON: 2, LIGHT: 3, MIRROR: 4, GEM: 5, BRONZE: 6, CLOTH: 7, PIP: 8, FILM: 9 };
const { BRASS, CHINA, IRON, LIGHT, MIRROR, GEM, BRONZE, CLOTH, PIP, FILM } = MAT, BONES = 20;

// ---------------------------------------------------------------- jointed bodies
// Each vertex belongs to one bone; the bones are world matrices set from the page. aB: bone, surface, along 0..1, phase
class Parts {
  constructor() { this.solid = { p: [], n: [], uv: [], b: [], i: [] }; this.clear = { p: [], n: [], uv: [], b: [], i: [] }; this.k = 0; }
  add(g, bone, mat, o = {}) {
    const D = mat === FILM ? this.clear : this.solid, base = D.p.length / 3, m = o.m || M4.identity(), N = g.p.length / 3, nm = new THREE.Matrix3().getNormalMatrix(m), flip = m.determinant() < 0, ph = o.ph ?? (this.k = (this.k + .618) % 1);
    for (let i = 0; i < N; i++) { A.fromArray(g.p, i * 3).applyMatrix4(m); D.p.push(A.x, A.y, A.z); A.fromArray(g.n, i * 3).applyMatrix3(nm).normalize(); D.n.push(A.x, A.y, A.z); D.uv.push(g.uv[i * 2], g.uv[i * 2 + 1]); D.b.push(bone, mat, o.al ?? g.uv[i * 2 + 1], ph); }
    for (let i = 0; i < g.idx.length; i += 3) flip ? D.i.push(base + g.idx[i], base + g.idx[i + 2], base + g.idx[i + 1]) : D.i.push(base + g.idx[i], base + g.idx[i + 1], base + g.idx[i + 2]); return this;
  }
  geo(D) { if (!D.p.length) return null; const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), n)); f('position', D.p, 3); f('normal', D.n, 3); f('uv', D.uv, 2); f('aB', D.b, 4); g.userData.parts = ['aB', 1]; g.setIndex(D.p.length / 3 > 65535 ? D.i : new THREE.BufferAttribute(new Uint16Array(D.i), 1)); return g; }
}
const VERT = 'mat4 bn=uB[int(aB.x+.5)]; pos=(bn*vec4(position,1.)).xyz; mat3 b3=mat3(bn); nrm=b3*(normal/max(vec3(dot(b3[0],b3[0]),dot(b3[1],b3[1]),dot(b3[2],b3[2])),vec3(1e-9))); vB=aB;';
// uFx: lit 0..1+, flash, wear 0..1, formed 0..1 · uPip: which detent, how many, beam on the glass, spare
// A look at the rock and at the bounced light that asks for no slope: inside an if with a loop in it, some translators would otherwise work out the mirror for every pixel of every body
const LOOKS = 'float sdM(vec3 p){return textureLod(tSdf,((p-uVolO)/uVox+.5)/uVolN,0.).r;}vec3 sdMN(vec3 p){vec2 h=vec2(uVox*.8,0.);return normalize(vec3(sdM(p+h.xyy)-sdM(p-h.xyy),sdM(p+h.yxy)-sdM(p-h.yxy),sdM(p+h.yyx)-sdM(p-h.yyx))+1e-5);}vec3 giM(vec3 p){vec3 u=clamp((p-uVolO)/uGiS-.5,vec3(0.),uGiN-1.);float y=floor(u.y);return mix(textureLod(tGi,giUV(u.xz,y),0.).rgb,textureLod(tGi,giUV(u.xz,min(y+1.,uGiN.y-1.)),0.).rgb,u.y-y)+uAmb;}\n';
const SURF = /* glsl */`
int id=int(vB.y+.5);vec3 q=vObj,N=s.normal;float al=vB.z,ph=vB.w,lit=uFx.x,far=smoothstep(75.,20.,vDepth),n1=vnoise(q*2.1+ph*9.),n2=mix(.5,vnoise(q*15.),far),nv=sat(dot(N,V));vec3 em=vec3(0.);
if(uFx.w<.999){float d=vnoise(vPos*1.7)*.65+vnoise(vPos*6.)*.35;if(d>uFx.w*1.1)discard;em+=uCa*11.*smoothstep(.12,0.,uFx.w*1.1-d);}
if(id==0){float pat=smoothstep(.48,.74,n1*.7+n2*.3+.12*N.y);s.albedo=mix(mix(vec3(.95,.63,.27),vec3(.60,.35,.14),n2*.7),vec3(.09,.25,.21),pat*.7);s.metal=1.-pat*.7;s.rough=mix(.18+.2*n2,.72,pat);}
else if(id==1){vec3 bone=mix(vec3(.72,.67,.58),vec3(.46,.39,.33),n1*n1);float e=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y)),line=smoothstep(.045,.025,e)+.8*smoothstep(.03,.012,abs(e-.13))*far,wv=smoothstep(.10,.02,abs(fract(vUv.y*5.+.6*sin(vUv.x*12.566))-.5))*.5*step(.16,e)*far;float g=sat(line+wv);s.albedo=mix(bone,vec3(1.,.70,.30),g);s.metal=g;s.rough=mix(.14+.16*n2,.2,g);s.sss=.5*(1.-g);em+=uCa*uCa*.10*lit*(1.-nv);}
else if(id==2){s.albedo=mix(vec3(.055,.058,.075),vec3(.14,.105,.085),n1);s.metal=.85;s.rough=.28+.3*n2;}
else if(id==3){s.albedo=uCa*.2;s.rough=.35;float run=.6+.4*sin(al*9.-uTime*4.+ph*6.28);em+=mix(uCa,vec3(1.),.18)*(1.2+5.*lit)*run*(.4+.8*nv)*(al>.75?2.2:1.);}
else if(id==4){ // a true mirror: each pixel walks the reflected ray through the cave and brings back the light it finds there
 float r=length(q.xy)/3.2;N=normalize(N+(h33(floor(q*2.))-.5)*.004+(vec3(vnoise(q*1.3),vnoise(q*1.3+7.),0.)-.5)*.020);vec3 R=reflect(-V,N);float t=.5,h=1.;for(int i=0;i<26;i++){h=sdM(vPos+R*t);if(h<.10||t>75.)break;t+=max(h*.93,.14);}vec3 hp=vPos+R*t,hn=sdMN(hp);
 vec3 lx=giM(hp+hn*1.7)*(.10+1.1*pow(vfbm(hp*.55),1.6))*(.25+.75*sat(dot(hn,-R)));lx=mix(giM(vPos+R*min(t,60.)),lx,smoothstep(.6,.2,h));float ring=smoothstep(.012,.0,abs(r-.90))+smoothstep(.008,.0,abs(r-.62))*.6;float sp=abs(sin(atan(q.y,q.x)*8.));ring+=smoothstep(.05,.0,sp*r)*step(.62,r)*step(r,.90)*.5;
 s.albedo=mix(vec3(.24,.27,.31),vec3(1.,.72,.34),sat(ring));s.metal=1.;s.rough=.05+.25*sat(ring);em+=lx*vec3(.55,.62,.70)*(1.-.6*sat(ring))+uCa*ring*.25*(.3+lit*2.5);
 float bm=uPip.z;em+=mix(uCb,vec3(1.),.35)*bm*(exp(-r*r*60.)*30.+exp(-r*r*10.)*1.0+ring*1.3);}
else if(id==5){vec3 fn=normalize(cross(dFdx(vPos),dFdy(vPos)));if(dot(fn,V)<0.)fn=-fn;N=fn;float f=sat(dot(N,V)),v=vfbm(q*2.4+vec3(0.,uTime*.25,ph*9.));s.albedo=uCa*.25;s.rough=.06;s.sss=.9;em+=uCa*uCa*(.25+2.6*lit*v)+mix(uCa,vec3(1.),.55)*pow(f,5.)*(.3+5.5*lit*(.7+.3*sin(uTime*6.+ph*9.)))+giAt(vPos+reflect(-V,N)*6.)*pow(1.-f,3.)*1.5;}
else if(id==6){ // old bell bronze: worn bright on the ridges, green in the hollows, with a band of small cut stars
 float band=smoothstep(.02,.008,abs(fract(al*5.)-.5)-.40),pat=smoothstep(.40,.68,n1*.6+n2*.25+.2*(1.-nv)-.10*band);vec2 g=vec2(vUv.x*22.,(al-.52)*16.);vec2 f=fract(g)-.5;float star=smoothstep(.30,.22,length(f)*(1.+.35*cos(atan(f.y,f.x)*4.)))*step(abs(g.y-.5),.5);
 s.albedo=mix(mix(vec3(.62,.38,.17),vec3(.90,.62,.30),band),vec3(.12,.27,.22),pat*.75);s.metal=1.-pat*.75;s.rough=mix(.24+.2*n2,.7,pat);s.albedo*=1.-.75*star;em+=uCa*(star*(.25+3.2*lit)+smoothstep(.93,1.,al)*(.2+1.8*lit));}
else if(id==7){float w=vnoise(vec3(vUv*vec2(60.,8.),1.))*.5+vnoise(vec3(vUv*vec2(6.,90.),4.))*.5;s.albedo=mix(uCb*.42,uCb*.16,w)*(.6+.6*n1);s.rough=.9;s.sss=.6;if(al>.35&&vUv.y>.93-.10*vnoise(vec3(vUv.x*14.,ph,2.)))discard;s.albedo=mix(s.albedo,vec3(.8,.62,.3),smoothstep(.04,.02,abs(vUv.x-.12))+smoothstep(.04,.02,abs(vUv.x-.88)));}
else if(id==8){float i=floor(al*5.+.5),on=step(i,uPip.y-.5),cur=smoothstep(.75,.1,abs(i-uPip.x));s.albedo=vec3(.05);s.rough=.2;em+=uCa*on*(.35+cur*(9.+4.*lit))+vec3(1.)*cur*on*3.;}
if(uFx.z>.02&&id!=3&&id!=8&&id!=4){vec3 g=q*2.3;float a=abs(vnoise(g+3.)-.5),b=abs(vnoise(g.zxy*1.7+8.)-.5);float ck=(smoothstep(.05*uFx.z+.004,0.,a)+smoothstep(.04*uFx.z,0.,b)*.7)*smoothstep(1.,.55,vnoise(q*.8)+1.-uFx.z);s.albedo*=1.-.8*sat(ck);em+=mix(uCa,vec3(1.,.25,.08),.6)*ck*(1.+2.*uFx.z)*(.6+.4*sin(uTime*8.));}
em+=uCa*pow(1.-nv,2.6)*(.05+.16*lit)*(id==4?0.:1.)+mix(vec3(1.,.94,.85),uCa,.35)*uFx.y*(1.+3.*pow(1.-nv,2.));s.normal=N;s.emissive=em;`;
const GLASS = /* glsl */`
vec3 n0=normalize(vNrm),N=dot(n0,V)>0.?n0:-n0;float nv=sat(dot(N,V)),fr=pow(1.-nv,2.6),al=vB.z;if(uFx.w<.999&&vnoise(vPos*1.7)*.65+vnoise(vPos*6.)*.35>uFx.w*1.1)discard;
vec3 irid=.5+.5*cos(6.2832*(nv*1.2+vObj.z*.15+vB.w+vec3(0.,.33,.67)));float rib=smoothstep(.12,.02,abs(fract(vUv.y*7.+vUv.x*1.5)-.5))*.6,ed=smoothstep(.42,.5,abs(vUv.x-.5))+smoothstep(.92,1.,vUv.y);vec3 env=giAt(vPos+reflect(-V,N)*7.)*2.;
float a=.10+.22*fr;c.rgb=(env*(.10+fr)*mix(vec3(1.),irid,.6)+uCa*(rib*.35+ed*1.1+fr*.7+.05)*(.35+1.6*uFx.x)+vec3(1.)*uFx.y*.8);c.a=a;c*=smoothstep(.8,4.,vDepth);`;

const MAKE = {
  // bone 0 the glass (facing +Z, pivots on X) · 1 the fork (its stem along -Y) · 2 the post, one metre long up +Y · 3 the claw that holds the rock (+Y out of the rock)
  mirror() {
    const M = new Parts(), R = 3.2;
    M.add(lathe([[0, .16], [1.1, .15], [2.2, .11], [R, .03]], 56, 12), 0, MIRROR); M.add(ringZ(R + .06, .16, 0, 64, 10, { tall: 1.5 }), 0, BRASS); M.add(ringZ(R + .24, .055, .1, 64, 6), 0, BRASS); M.add(ringZ(R + .16, .04, .26, 64, 6), 0, LIGHT, { al: .5 });
    M.add(lathe([[R, -.05], [2.6, -.34], [1.4, -.52], [.5, -.62], [.34, -.86], [.16, -1.0], [0, -1.05]], 40, 18), 0, BRONZE);
    for (let i = 0; i < 12; i++) { const m = RZ(i * TAU / 12); M.add(tube([[0, R + .02, -.02], [0, 2.4, -.46], [0, 1.2, -.68], [0, .3, -.80]], v => .085 * (1.1 - .5 * v), 6, 12, [1, 0, 0]), 0, BRASS, { m }); M.add(lathe([[0, 0], [.09, .05], [.05, .2], [0, .52]], 6, 6), 0, i % 3 ? BRASS : LIGHT, { m: X(m, T(0, R + .2, 0), RX(-Math.PI / 2)), al: .6 }); }
    for (const s of [1, -1]) { M.add(lathe([[0, 0], [.30, .02], [.34, .18], [.2, .3], [.16, .62], [.24, .74], [0, .8]], 16, 12), 0, BRASS, { m: X(T(s * (R + .1), 0, 0), RY(s * Math.PI / 2)) }); }
    // the fork: a crescent that holds both pivots
    const F = R + .82, arm = []; for (let i = 0; i <= 12; i++) { const a = -Math.PI * i / 12; arm.push([cos(a) * F, sin(a) * F, 0]); } M.add(tube(arm, v => .19 + .16 * sin(v * Math.PI), 10, 48, [0, 0, 1], .72), 1, BRASS); M.add(tube(arm.map(p => [p[0] * .955, p[1] * .955, 0]), .045, 5, 48, [0, 0, 1]), 1, LIGHT, { al: .3 });
    for (const s of [1, -1]) M.add(ball([.42, .46, .42], [s * F, .05, 0], 14, 10), 1, CHINA, { al: .5 }); M.add(lathe([[.62, -F - 1.0], [.42, -F - .7], [.52, -F - .4], [.36, -F - .1], [.2, -F + .15]], 18, 14), 1, BRONZE, { m: RX(-Math.PI / 2) });
    // five lamps along the crescent: one for each place the glass can rest
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .30, p = [cos(a) * (F + .30), sin(a) * (F + .30), 0]; M.add(ball(.17, p, 10, 8), 1, PIP, { al: i / 5 }); M.add(ringZ(.22, .045, 0, 14, 5), 1, BRASS, { m: X(T(...p)) }); }
    M.add(lathe([[.30, 0], [.30, 1]], 14, 2, { mod: t => 1 + .10 * Math.abs(cos(t * 3)) }), 2, IRON, { m: RX(-Math.PI / 2) }); for (let i = 0; i < 3; i++) M.add(tube([0, .2, .4, .6, .8, 1].map(v => { const a = v * 5 + i * TAU / 3; return [cos(a) * .36, v, sin(a) * .36]; }), .07, 5, 24, [0, 0, 1]), 2, i ? BRASS : LIGHT, { al: .2 });
    M.add(lathe([[.0, 1.25], [.42, 1.2], [.52, .9], [.8, .55], [1.0, .1], [1.2, -.5]], 20, 12), 3, BRONZE, { m: RX(-Math.PI / 2) }); for (let i = 0; i < 5; i++) M.add(tube([[.5, .7, 0], [1.35, .75, 0], [1.95, .1, 0], [2.15, -1.0, 0]], v => .2 * (1.1 - v * .8), 7, 12, [0, 0, 1]), 3, i % 2 ? IRON : BRASS, { m: RY(i * TAU / 5) });
    return M;
  },
  // The window the light comes through. +Z is the way the light goes
  lens() {
    const M = new Parts(); M.add(lathe([[0, .9], [.9, .8], [1.7, .5], [2.2, 0], [1.6, -.5], [0, -.8]], 9, 5, { flat: true }), 0, GEM); M.add(ringZ(2.35, .22, 0, 40, 8, { tall: 1.7 }), 0, BRASS); M.add(ringZ(2.62, .07, .24, 40, 6), 0, LIGHT, { al: .5 }); M.add(ringZ(2.7, .3, -.5, 40, 8, { tall: 2 }), 0, BRONZE, { al: .3 });
    for (let i = 0; i < 9; i++) { const m = RZ(i * TAU / 9), L = i % 3 ? 1.5 : 2.6; M.add(tube([[2.45, 0, .2], [3.0, 0, .1 + L * .2], [3.0 + L * .4, 0, -.6], [3.2 + L * .5, 0, -2.2]], v => .19 * (1.05 - v * .8), 6, 12, [0, 1, 0]), 0, BRASS, { m }); M.add(lathe([[0, 0], [.26, .4], [.16, 1.1 * L * .6], [0, 1.5 * L * .7]], 5, 3, { flat: true }), 0, GEM, { m: X(m, T(2.9 + (i % 2) * .5, .5, -.5), RY(.45)) }); }
    return M;
  },
  // A stolen voice: a knot of lit crystal in two thin hoops. bone 0 heart, 1 and 2 hoops
  voice() { const M = new Parts(); M.add(surf(6, 4, (u, v) => { const a = u * TAU, b = (v - .5) * Math.PI, k = .62; return [cos(a) * cos(b) * k, sin(b) * k * 1.65, sin(a) * cos(b) * k]; }, true), 0, GEM); for (const b of [1, 2]) { M.add(ringZ(b === 1 ? 1.0 : 1.22, .035, 0, 40, 5), b, LIGHT, { al: .5 }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3, r = b === 1 ? 1.0 : 1.22; M.add(ball(.09, [cos(a) * r, sin(a) * r, 0], 7, 5), b, BRASS); } } return M; },
  // The thief. Forward +Z, the voice sits at the origin. bones: 0 body, 1 mask, 2-4 shells, 5-8 wings, 9 10 ears, 11 tail
  thief() {
    const M = new Parts();
    // two long hands folded round the voice, and the waist they grow from
    M.add(lathe([[0, -3.0], [.10, -2.9], [.16, -2.4], [.34, -2.0], [.46, -1.6], [.38, -1.35], [.62, -1.15], [.5, -.98], [0, -.95]], 18, 22), 0, BRASS); for (const z of [-2.3, -1.95, -1.6]) M.add(ringZ(.34 + (z + 2.3) * .24, .05, z, 20, 6), 0, LIGHT, { al: .4 });
    for (const s of [1, -1]) for (let k = 0; k < 3; k++) { const y = (k - 1) * .42; M.add(tube([[s * .35, y * .5, -1.1], [s * 1.12, y, -.62], [s * 1.18, y * 1.3, .2], [s * .72, y * 1.1, .86], [s * .22, y * .8, 1.0]], v => .075 * (1.15 - v * .8), 6, 18, [0, 1, 0]), 0, k === 1 ? BRASS : IRON); }
    // the mask: a smiling crescent of china with no eyes, only a lit slit
    M.add(surf(20, 14, (u, v) => { const a = (u - .5) * 2.5, b = (v - .5) * 2.3, r = 1 + .1 * cos(a * 2); return [sin(a) * cos(b) * .98 * r, sin(b) * 1.18 + .1 * a * a, cos(a) * cos(b) * .62 + .1]; }), 1, CHINA, { ph: .2 }); M.add(tube([[-.70, .20, .52], [-.36, -.16, .67], [0, -.27, .72], [.36, -.16, .67], [.70, .20, .52]], v => .15 * Math.pow(sin(Math.PI * sat(v * .96 + .02)), .6) + .01, 8, 22, [0, 0, 1], .5), 1, IRON); for (const s of [1, -1]) M.add(tube([[s * .16, .40, .67], [s * .40, .60, .59], [s * .68, .52, .44]], v => .12 * Math.pow(sin(Math.PI * sat(v * .9 + .05)), .6) + .01, 7, 12, [0, 0, 1], .6), 1, IRON); M.add(tube(Array.from({ length: 33 }, (_, i) => { const a = i / 32 * TAU, x = cos(a) * .95, y = sin(a) * 1.16; return [x, y + .1 * x * x, .20 - .10 * Math.abs(x)]; }), .06, 6, 48, [0, 0, 1]), 1, BRASS); M.add(tube([[-.62, .12, .56], [-.34, -.16, .70], [0, -.26, .755], [.34, -.16, .70], [.62, .12, .56]], v => .085 * sin(Math.PI * sat(v * .96 + .02)) + .01, 6, 20, [0, 0, 1], 1), 1, LIGHT, { al: .8 }); for (const s of [1, -1]) M.add(tube([[s * .22, .42, .72], [s * .40, .58, .64], [s * .62, .52, .50]], v => .07 * sin(Math.PI * sat(v * .9 + .05)) + .008, 5, 10, [0, 0, 1]), 1, LIGHT, { al: .8 }); M.add(ball(.10, [0, .86, .56], 8, 6), 1, BRASS);
    // three shells that shut over the voice
    for (let k = 0; k < 3; k++) { const m = RZ(k * TAU / 3 + Math.PI / 2), sh = d => (u, v) => { const a = (u - .5) * 1.94, z = lerp(-1.35, 1.25, v), w = Math.pow(Math.max(0, 1 - (z * z) / 2.15), .5), r = (1.58 + d) * (w * .92 + .10) * (1 + .05 * cos(a * 3.2)); return [cos(a) * r, sin(a) * r, z]; }; M.add(surf(16, 18, sh(0)), 2 + k, CHINA, { m, ph: k / 3 }); M.add(surf(10, 12, sh(-.09)), 2 + k, IRON, { m }); M.add(tube([-1.2, -.6, 0, .6, 1.15].map(z => { const p = sh(.06)(.5, (z + 1.35) / 2.6); return p; }), .045, 5, 20, [0, 1, 0]), 2 + k, LIGHT, { m, al: .5 }); }
    // four beating films
    for (let k = 0; k < 4; k++) { const L = k < 2 ? 3.3 : 2.5, wg = (u, v) => { const w = .62 * Math.pow(sin(Math.PI * Math.pow(sat(v * .96 + .02), .62)), .8); return [v * L, .35 * sin(v * 2.4) * .5, (.5 - u) * w * 2 - v * v * .7]; }; M.add(surf(6, 14, wg), 5 + k, FILM); M.add(tube([0, .25, .5, .75, 1].map(v => wg(0, v)), v => .05 * (1.1 - v), 5, 14, [0, 1, 0]), 5 + k, BRASS); }
    // two long ears tipped with bells
    for (const b of [9, 10]) { const s = b === 9 ? 1 : -1; M.add(tube([[0, 0, 0], [s * .25, .75, -.15], [s * .55, 1.35, -.75], [s * .62, 1.55, -1.75]], v => .15 * sin(Math.PI * sat(v * .8 + .18)), 7, 18, [1, 0, 0], .5), b, CHINA); M.add(lathe([[.02, .1], [.1, .04], [.15, -.14], [.2, -.2]], 12, 6), b, BRASS, { m: T(s * .62, 1.55, -1.85) }); M.add(ball(.07, [s * .62, 1.55, -2.1], 7, 5), b, LIGHT, { al: .5 }); }
    for (let k = 0; k < 3; k++) M.add(tube([[0, 0, 0], [.1 * (k - 1), .12, -.9], [.35 * (k - 1), 0, -1.8], [.4 * (k - 1), .3, -2.9]], v => .05 * (1.05 - v), 5, 14, [0, 1, 0]), 11, k === 1 ? LIGHT : BRASS, { al: .5 }); return M;
  },
  // The pilgrim: an old bell on four thin legs. Up +Y, forward +Z. bones: 0 bell, 1 hat, 2 eyes, 3 staff, 4 lantern, 5 clapper, 6-9 thighs (+Z, 1 m), 10-13 shins (+Z, 1 m), 14 scarf
  pilgrim() {
    const M = new Parts(), up = RX(-Math.PI / 2), L = (p, seg = 28, nv = 16, o) => lathe(p, seg, nv, o);
    M.add(L([[1.46, -1.02], [1.40, -.9], [1.18, -.62], [1.02, -.1], [.95, .5], [.86, 1.0], [.6, 1.36], [.2, 1.5], [0, 1.52]], 44, 26, { mod: (t, v) => 1 + .012 * cos(t * 9) }), 0, BRONZE, { m: up }); M.add(L([[1.40, -.98], [1.1, -.6], [.94, .0], [.84, .8], [0, 1.3]], 24, 8), 0, IRON, { m: up }); M.add(ringZ(1.45, .09, 0, 44, 8), 0, BRASS, { m: X(T(0, -1.0, 0), up) }); M.add(ringZ(1.27, .035, 0, 44, 6), 0, LIGHT, { m: X(T(0, -.70, 0), up), al: .4 }); M.add(ringZ(.99, .05, 0, 36, 6), 0, BRASS, { m: X(T(0, .30, 0), up) });
    // the slot it looks out of, with a brass brow
    M.add(tube([[-.56, .72, .74], [-.3, .72, .90], [0, .72, .955], [.3, .72, .90], [.56, .72, .74]], .185, 8, 18, [0, 1, 0], .55), 0, IRON); M.add(tube([[-.66, .84, .64], [-.34, .94, .88], [0, .97, .95], [.34, .94, .88], [.66, .84, .64]], v => .06 + .03 * sin(v * Math.PI), 6, 18, [0, 1, 0]), 0, BRASS); for (const s of [1, -1]) M.add(ball([.155, .19, .09], [s * .27, .72, 1.02], 12, 9), 2, LIGHT, { al: .9 });
    // a wide straw-brass hat with a finial and a fringe of beads
    M.add(L([[1.72, -.34], [1.66, -.30], [1.1, .10], [.55, .46], [.2, .72], [.10, .82]], 36, 14, { mod: (t, v) => 1 + .02 * cos(t * 18) * (1 - v) }), 1, CHINA, { m: up, ph: .4 }); M.add(L([[1.70, -.36], [1.0, .02], [.3, .5], [0, .6]], 24, 6), 1, IRON, { m: up }); M.add(ringZ(1.71, .05, 0, 40, 6), 1, BRASS, { m: X(T(0, -.34, 0), up) }); M.add(L([[.12, .78], [.2, .9], [.08, 1.02], [.05, 1.2], [0, 1.42]], 12, 12), 1, BRASS, { m: up }); M.add(ball(.10, [0, 1.12, 0], 8, 6), 1, LIGHT, { al: .6 });
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12, x = cos(a) * 1.69, z = sin(a) * 1.69, l = .22 + (i % 3) * .1; M.add(tube([[x, -.36, z], [x, -.36 - l * .5, z], [x, -.36 - l, z]], .014, 4, 3, [1, 0, 0]), 1, IRON); M.add(ball(.055, [x, -.38 - l, z], 6, 5), 1, i % 3 ? BRASS : LIGHT, { al: .5 }); }
    // a bent staff strapped to its side, with a lamp that swings
    M.add(tube([[1.25, -1.0, .1], [1.32, .3, .25], [1.38, 1.6, .5], [1.45, 2.5, .95], [1.42, 2.75, 1.6], [1.38, 2.45, 1.95]], v => .07 * (1.1 - v * .5), 6, 26, [1, 0, 0]), 3, IRON); M.add(ringZ(.12, .03, 0, 10, 5), 3, BRASS, { m: T(1.31, .3, .25) }); M.add(tube([[0, 0, 0], [0, -.15, 0], [0, -.3, 0]], .018, 4, 3, [1, 0, 0]), 4, BRASS); M.add(surf(6, 3, (u, v) => { const a = u * TAU, r = .27 * sin(Math.PI * (v * .86 + .07)); return [cos(a) * r, -.98 + v * .56, sin(a) * r]; }, true), 4, GEM); M.add(L([[.30, -.40], [.16, -.30], [0, -.22]], 6, 4, { flat: true }), 4, BRASS, { m: up }); M.add(L([[0, -1.08], [.18, -1.02], [.2, -.94]], 6, 4, { flat: true }), 4, BRASS, { m: up }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3; M.add(tube([[cos(a) * .27, -.40, sin(a) * .27], [cos(a) * .31, -.7, sin(a) * .31], [cos(a) * .19, -.98, sin(a) * .19]], .016, 4, 6, [0, 1, .1]), 4, BRASS); }
    M.add(L([[.03, 1.2], [.05, -.2], [.22, -.62], [.3, -.86], [.2, -1.1], [0, -1.18]], 14, 14), 5, BRASS, { m: up }); M.add(ball([.2, .16, .2], [0, -.9, 0], 10, 8), 5, LIGHT, { al: .5 });
    // its bed-roll and a cup
    M.add(tube([[-.75, .15, -1.18], [0, .2, -1.32], [.75, .15, -1.18]], v => .30, 12, 10, [0, 1, 0]), 0, CLOTH, { al: .3 }); for (const s of [1, -1]) { M.add(ringZ(.32, .035, 0, 18, 5), 0, BRASS, { m: X(T(s * .42, .17, -1.27), RY(Math.PI / 2 - s * .15)) }); M.add(ball(.3, [s * .76, .15, -1.18], 10, 6), 0, CLOTH, { al: .3 }); } M.add(L([[0, -.12], [.13, -.1], [.17, .12], [.15, .13], [.11, -.06], [0, -.07]], 12, 10), 0, BRASS, { m: X(T(-.5, -.32, -1.32), up) });
    for (let i = 0; i < 4; i++) {
      M.add(tube([[0, 0, 0], [0, .06, .3], [0, .05, .7], [0, 0, 1]], v => .13 - .055 * v, 7, 10, [1, 0, 0]), 6 + i, BRASS); M.add(ball(.17, [0, 0, 0], 9, 7), 6 + i, CHINA); M.add(ball(.13, [0, 0, 1], 9, 7), 6 + i, CHINA);
      M.add(tube([[0, 0, 0], [0, -.03, .5], [0, 0, .96]], v => .085 - .035 * v, 6, 8, [1, 0, 0]), 10 + i, IRON); M.add(lathe([[.05, .82], [.1, .86], [.13, .95], [.19, 1.0], [0, 1.0]], 12, 8), 10 + i, BRASS); M.add(ball(.06, [0, 0, .90], 6, 5), 10 + i, LIGHT, { al: .5 }); }
    // the scarf: one long worn strip, waved in place
    M.add(surf(6, 20, (u, v) => { const w = .30 * (1 - v * .25); return [(u - .5) * 2 * w + .18 * sin(v * 5), .12 * sin(v * 7) - v * .5, -v * 2.3]; }), 14, CLOTH, { al: .4, ph: .7 }); M.add(ringZ(.98, .15, 0, 30, 8, { tall: 1.3 }), 0, CLOTH, { m: X(T(0, .42, 0), up, S(1.03, 1.03, 1)), al: .3 }); return M;
  }
};
const shapes = {}, spare = {}; let scenes = null;
const bodyOf = k => shapes[k] ||= (() => { const M = MAKE[k](); const g = { solid: M.geo(M.solid), clear: M.geo(M.clear) }; for (const q of [g.solid, g.clear]) if (q) { q.computeBoundingSphere(); shorten(q, [q.boundingSphere.radius * .012, q.boundingSphere.radius * .035]); } return g; })();
// A body on loan from the store: the same few meshes serve every level
export class Rig {
  constructor(G, kind) {
    this.G = G; this.kind = kind; const g = bodyOf(kind), f = G.gfx; this.bones = Array.from({ length: BONES }, () => new THREE.Matrix4()); this.fx = new THREE.Vector4(0, 0, 0, 1); this.pip = new THREE.Vector4(); this.ca = new THREE.Color(); this.cb = new THREE.Color(); this.at = v3(); this.rad = 5;
    const U = { uB: { value: this.bones }, uFx: { value: this.fx }, uPip: { value: this.pip }, uCa: { value: this.ca }, uCb: { value: this.cb } }, o = { name: 'site-body', side: THREE.DoubleSide, attributes: 'in vec4 aB;', varyings: 'vec4 vB;', vertex: VERT, uniformsGLSL: `uniform mat4 uB[${BONES}]; uniform vec4 uFx,uPip; uniform vec3 uCa,uCb;`, uniforms: U };
    this.meshes = []; const mk = (geo, mat, scene) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; this.meshes.push(m); this.homes = [...(this.homes || []), scene]; return m; }; mk(g.solid, f.gMaterial({ ...o, head: LOOKS, surface: SURF }), f.gScene); if (g.clear) mk(g.clear, f.fxMaterial({ ...o, name: 'site-glass', fragment: GLASS }), f.fScene).renderOrder = 1;
  }
  static take(G, kind) { const L = spare[kind] ||= []; const r = L.pop() || new Rig(G, kind); r.fx.set(0, 0, 0, 1); r.pip.set(0, 0, 0, 0); r.free = false; r.meshes.forEach((m, i) => { m.visible = false; r.homes[i].add(m); }); return r; }
  // where: middle and reach of the whole body, so it is only drawn when it can be seen
  show(at, rad, on = true) { this.at.copy(at); this.rad = rad; this.on = on; const v = on && at.distanceTo(this.G.gfx.camera.position) < 230 + rad && inView(at, rad + 6); if (v) { const low = this.G.gfx.quality === 'low', far = at.distanceTo(this.G.gfx.camera.position) / rad * (low ? 1 : .4); for (const m of this.meshes) { const L = m.geometry.userData.lists; if (L) { const w = L[Math.min(L.length - 1, (low ? 1 : 0) + (far > 6 ? 1 : 0))]; m.geometry.setDrawRange(w.from, w.n); } } } for (const m of this.meshes) m.visible = v; return v; }
  give() { if (this.free) return; this.free = true; this.meshes.forEach((m, i) => { m.visible = false; this.homes[i].remove(m); }); spare[this.kind].push(this); }
  set(i, pos, quat, s = 1) { this.bones[i].compose(pos, quat, typeof s === 'number' ? C.setScalar(s) : s); return this; }
  // a bone that hangs from another: root is a world matrix already set
  hang(i, root, pos, quat, s = 1) { M4.compose(pos, quat, typeof s === 'number' ? C.setScalar(s) : s); this.bones[i].multiplyMatrices(this.bones[root], M4); return this; }
  // a limb: from a to b, its length stretched to fit
  limb(i, a, b, w = 1) { B.subVectors(b, a); const L = Math.max(B.length(), .01); Q.setFromUnitVectors(FZ, B.multiplyScalar(1 / L)); this.bones[i].compose(a, Q, C.set(w, w, L)); return this; }
}
const FZ = v3(0, 0, 1);

// ---------------------------------------------------------------- light you can see: shafts, and steps of glass
const dyn = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
class Pool {
  constructor(G, geo, mat, cap, names, order) { this.G = G; this.cap = cap; this.n = 0; this.touched = false; const g = this.geo = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); this.a = names.map(k => { const t = dyn(cap, 4); g.setAttribute(k, t); return t; }); g.instanceCount = 0; const m = this.mesh = new THREE.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = order; G.gfx.fScene.add(m); }
  put(...v) { if (!this.touched) { this.touched = true; this.n = 0; } if (this.n >= this.cap) return; const i = this.n++; for (let k = 0; k < this.a.length; k++) this.a[k].array.set(v[k], i * 4); }
  // A frame that asked for nothing draws nothing; a paused frame keeps what it had
  flush(live) { if (live && !this.touched) this.n = 0; const n = this.n; this.mesh.visible = n > 0; this.geo.instanceCount = n; if (n && this.touched) for (const t of this.a) { t.clearUpdateRanges(); t.addUpdateRange(0, n * 4); t.needsUpdate = true; } this.touched = false; }
}
const SHAFT = /* glsl */`
vec3 a=vP.xyz,ax=vQ2.xyz;float R=vP.w,L=vQ2.w,k=vC.a;vec3 ro=uEye-a,rd=-V;float da=dot(rd,ax),oa=dot(ro,ax);vec3 d=rd-ax*da,o=ro-ax*oa;float W=R*2.5,qa=dot(d,d)+1e-6,qb=dot(o,d),qc=dot(o,o)-W*W,D=qb*qb-qa*qc;if(D<=0.)discard;D=sqrt(D);float t0=max((-qb-D)/qa,0.),t1=min((-qb+D)/qa,sceneDist(suv));
if(abs(da)>1e-4){float p0=-oa/da,p1=(L-oa)/da;t0=max(t0,min(p0,p1));t1=min(t1,max(p0,p1));}else if(oa<0.||oa>L)discard;if(t1<=t0)discard;t1=min(t1,t0+W*9.);
float j=fract(ign(gl_FragCoord.xy)+uTime*5.17),st=(t1-t0)/11.;float acc=0.,hot=0.;vec3 u=normalize(cross(ax,abs(ax.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),w=cross(ax,u);
for(float i=0.;i<11.;i++){vec3 p=ro+rd*(t0+(i+j)*st);float h=dot(p,ax);vec3 r3=p-ax*h;float r=length(r3)/R;float an=atan(dot(r3,w),dot(r3,u));float ray=.55+.45*sin(an*5.+vD.x*9.)*sin(an*3.-uTime*.5);float dust=vnoise((a+p)*.42+ax*uTime*-.7),mote=pow(vnoise((a+p)*2.1-ax*uTime*1.6),9.)*9.;
 float body=exp(-r*r*1.9)*(.18+1.5*dust*dust)*(.6+.55*ray);acc+=st*(body+exp(-r*1.5)*.030)+st*mote*exp(-r*r*.8)*.55;hot+=st*exp(-r*r*16.)*(.75+.5*dust);}
float en=vD.y;c.rgb=(vC.rgb*vC.rgb*acc*1.0+mix(vC.rgb,vec3(1.),.45)*hot*4.2)/max(R,.3)*k*(1.+.35*uBeat)*exp(-t0*.004);c.rgb*=smoothstep(0.,1.5,t1-t0+.6);c.a=0.;`;
const STEP = /* glsl */`
vec2 p=vUv*2.-1.;float r=length(p),t=vD.x,k=vC.a;if(r>1.)discard;float an=atan(p.y,p.x),hx=cos(floor(.5+an/1.0472)*1.0472-an)*r;float R=mix(.25,.92,1.-pow(1.-min(t*3.5,1.),3.)),fade=pow(1.-t,1.4);
float rim=smoothstep(.05,.0,abs(hx-R*.93)),in1=step(hx,R*.93);float ch=abs(sin(hx*17.)*cos(an*6.)+.35*sin(hx*29.-uTime*3.));float web=smoothstep(.13,.0,ch)*in1;float wave=smoothstep(.09,.0,abs(r-fract(t*2.2)*1.05))*(1.-t);float gl=exp(-r*r*7.)*exp(-t*9.);
vec3 irid=.6+.4*cos(6.283*(hx*.8+vD.y+vec3(0.,.33,.67)));c.rgb=(vC.rgb*(rim*1.7+web*.30+wave*1.1+in1*.05)+mix(vC.rgb,vec3(1.),.6)*gl*4.*irid)*fade*k*(.8+.5*uBeat);c.a=in1*.16*fade*sat(k);c*=soft(.25)*smoothstep(.5,3.,vDepth);`;
class Art {
  constructor(G) {
    this.G = G; const g = G.gfx; this.tails = []; const cyl = new THREE.CylinderGeometry(1, 1, 1, 14, 1), qd = new THREE.PlaneGeometry(2, 2);
    this.shafts = new Pool(G, cyl, g.fxMaterial({ name: 'day-shaft', side: THREE.BackSide, depthTest: false, attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec4 vP;vec4 vQ2;vec4 vC;vec4 vD;', vertex: 'vec3 d=iB.xyz-iA.xyz;float L=max(length(d),.01);d/=L;vec3 u=normalize(cross(d,abs(d.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(d,u);pos=iA.xyz+d*((position.y+.5)*L)+(u*position.x+v*position.z)*iA.w*2.6;nrm=d;vP=iA;vQ2=vec4(d,L);vC=iC;vD=iD;', fragment: SHAFT }), 24, ['iA', 'iB', 'iC', 'iD'], 2);
    this.steps = new Pool(G, qd, g.fxMaterial({ name: 'glass-step', attributes: 'in vec4 iA,iC,iD;', varyings: 'vec4 vC;vec4 vD;', vertex: 'float y=iD.z,cs=cos(y),sn=sin(y);pos=iA.xyz+vec3(position.x*cs-position.y*sn,0.,position.x*sn+position.y*cs)*iA.w;nrm=vec3(0.,1.,0.);vC=iC;vD=iD;', fragment: STEP }), 72, ['iA', 'iC', 'iD'], 3);
    g.preRender.push(() => { const live = ['play', 'complete', 'dead'].includes(G.state); if (live) for (let i = this.tails.length - 1; i >= 0; i--) if (this.tails[i](G.dt || 0)) this.tails.splice(i, 1); this.shafts.flush(live); this.steps.flush(live); });
  }
  // A shaft of daylight from a to b, r metres to its soft edge
  shaft(a, b, r, c, k = 1, seed = 0) { this.shafts.put([a.x, a.y, a.z, r], [b.x, b.y, b.z, 0], [c.r, c.g, c.b, k], [seed, 1, 0, 0]); }
  // A pane of sung glass, lying flat. age 0..1
  step(p, r, c, k, age, seed = 0, yaw = 0) { this.steps.put([p.x, p.y, p.z, r], [c.r, c.g, c.b, k], [age, seed, yaw, 0]); }
  // Something that goes on for a moment after the site itself is finished with. f(dt) returns true when done
  tail(f) { this.tails.push(f); return f; } drop(f) { const i = this.tails.indexOf(f); if (i >= 0) this.tails.splice(i, 1); }
}
let art = null; export const artOf = G => art && art.G === G ? art : art = new Art(G);

// ---------------------------------------------------------------- small helpers
export const segDist = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = dx * dx + dy * dy + dz * dz, t = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / Math.max(L, 1e-4)); return Math.hypot(a.x + dx * t - p.x, a.y + dy * t - p.y, a.z + dz * t - p.z); };
export const WAY = e => e.kind === 'way';
// A smooth road along the tunnels, measured in metres. at(s) and dir(s) may be asked anywhere
export class Road {
  constructor(G, from, to, open = WAY) { this.lay(G.world.route(from, to, open), from); }
  lay(raw, from) {
    const L = [from.clone()]; for (const p of raw) if (p.distanceTo(L[L.length - 1]) > 3.5) L.push(p.clone()); if (L.length < 2) L.push(raw[raw.length - 1].clone().add(v3(0, .5, 0)));
    // A first step backwards along the nearest edge would look foolish: skip it
    while (L.length > 3 && A.subVectors(L[1], L[0]).dot(B.subVectors(L[2], L[1])) < 0 && L[0].distanceTo(L[2]) < 24) L.splice(1, 1);
    const cv = new THREE.CatmullRomCurve3(L, false, 'centripetal'), len = cv.getLength(), n = Math.max(2, Math.round(len / 1.5)); cv.arcLengthDivisions = Math.max(200, n * 2); cv.updateArcLengths(); this.p = cv.getSpacedPoints(n); this.len = cv.getLength(); this.n = n; return this;
  }
  at(s, out) { const t = clamp(s / this.len) * this.n, i = Math.min(this.n - 1, Math.floor(t)); return out.lerpVectors(this.p[i], this.p[i + 1], t - i); }
  dir(s, out) { this.at(s + 1.6, out); this.at(s - 1.6, A); return out.sub(A).normalize(); }
}
// Bells for words: a phrase is a list of semitones above A; null is a breath
export class Bells {
  constructor(G) { this.G = G; this.q = []; }
  say(notes, pos, { gap = .16, gain = .6, name = 'echo-right', oct = 0 } = {}) { notes.forEach((n, i) => { if (n !== null) this.q.push({ t: i * gap, n: n + oct * 12, pos, gain, name }); }); }
  get busy() { return this.q.length > 0; }
  update(dt) { for (let i = this.q.length - 1; i >= 0; i--) { const q = this.q[i]; if ((q.t -= dt) <= 0) { this.q.splice(i, 1); this.G.audio.play(q.name, { pos: q.pos, gain: q.gain, rate: Math.pow(2, q.n / 12) }); this.onNote?.(q); } } }
  clear() { this.q.length = 0; }
}
// The heart of a chime, taken out or put back (props draw it)
export function empty(G, i, on) { const o = G.props.sets?.chimes?.[i]; if (!o) return; o.heart.hide = on; o.motes.forEach((m, k) => { m.hide = on && k > 2; }); }
export const paint = (G, i) => { const P = G.level.palette, a = new THREE.Color(...(i % 2 ? P.glow2 : P.glow)), b = new THREE.Color(...(i % 2 ? P.glow : P.glow2)); return { a, b, day: new THREE.Color(1, .80, .44).lerp(a, .08) }; };
// Draws the free voice, wherever it is
export function drawVoice(G, rig, pos, t, col, k = 1, size = 1) {
  rig.ca.copy(col).lerp(WHITE, .15); rig.cb.copy(col); rig.fx.x = k; Q.setFromEuler(E.set(.2 * sin(t * 1.3), t * 1.7, 0)); rig.set(0, pos, Q, size); Q.setFromEuler(E.set(t * 1.9, t * .7, 0)); rig.set(1, pos, Q, size); Q.setFromEuler(E.set(1.2 - t * 1.4, 0, t * 1.1)); rig.set(2, pos, Q, size); rig.show(pos, 2.5 * size); const g = G.weapons.draw?.glow, pu = .8 + .2 * sin(t * 7); if (g) { g.put(4, pos, pos, 5.5 * size * pu, col, .75 * k, 0, .2); g.put(3, pos, pos, 3.2 * size, col, .22 * k * pu, 0, t * .05 % 1); } G.gfx.addLight(pos, col, 120 * k * pu * size, 30, pos.distanceToSquared(G.gfx.camera.position) < 4900);
}
const E = new THREE.Euler();
// Free floor for something that stands there: a tray, a tap, a horn, a suitcase, a small stage. node: a node of the level or its id. r: how wide it is, all round.
// lane: metres kept clear of every flight line. drop: how far below the room's middle the floor may lie (30, or to the bottom of a deeper room). Also, all optional: tall (its height, 2 r), near [least, most] metres from the middle of the room (or of `from`), not: [{ pos, r }] what stands there already, toward: a place it should rather be near, flat: how uneven the floor may be (.35 r; where there is no such place in a room like a bowl, one that slopes more is taken and `rough` is true), solid: false where it does not matter what else stands there.
// Gives { pos: on the floor, sunk by half of its slope so that nothing floats much, yaw: turned so that its +Z looks at the middle, rough } or null. Always the same answer for the same rock; ask in the site's create, some 2 ms.
const FS = v3(), FD = v3(0, -1, 0), FV = v3();
export function freeStand(G, level, node, r, { lane = 7, drop = 0, tall = r * 2, near = null, from = null, not = [], toward = null, flat = r * .35, solid = true } = {}) {
  const n = typeof node === 'string' ? level.nodes[node] : node; if (!n) return null; drop ||= Math.max(30, n.rad[1] + 6); const w = G.world, c = from || v3(...n.pos), L = level.liquid, least = near ? near[0] : r + 3, most = near ? near[1] : Math.max(n.rad[0], n.rad[2]) * .92;
  const lines = []; for (const e of level.edges) for (let i = 1; i < e.pts.length; i++) { const p = e.pts[i - 1], q = e.pts[i]; if (Math.min(Math.hypot(p[0] - c.x, p[2] - c.z), Math.hypot(q[0] - c.x, q[2] - c.z)) < most + lane + r + 12) lines.push([v3(...p), v3(...q)]); }
  let best = null, bs = -1e9; for (const steep of [flat, Math.min(6, flat * 2.6 + .6)]) { if (best) break; for (let i = 0; i < 160; i++) {
    const R = least + (most - least) * Math.sqrt((i + .5) / 160), a = i * 2.399963 + .7, x = c.x + cos(a) * R, z = c.z + sin(a) * R; if (Math.abs(x - n.pos[0]) > n.rad[0] || Math.abs(z - n.pos[2]) > n.rad[2]) continue;
    // straight down from a place in the air at the height of the middle, or lower where a wall leans in
    let y = c.y; while (w.sd(x, y, z) < r * .5 && y > c.y - drop * .6) y -= 3; if (w.sd(x, y, z) < r * .5) continue; const h = w.raycast(FS.set(x, y, z), FD, drop + 4); if (h < 0) continue; const g = y - h; if (c.y - g > drop || L && g < L.y + .6) continue;
    let lo = 0, hi = 0, bad = false; for (let k = 0; k < 6 && !bad; k++) { const b = k * TAU / 6, px = x + cos(b) * r, pz = z + sin(b) * r; if (w.sd(px, g + steep + .6, pz) <= .2) { bad = true; break; } const q = w.raycast(FS.set(px, g + steep + .6, pz), FD, steep * 2 + 1.4); if (q < 0) { bad = true; break; } const d = steep + .6 - q; lo = Math.min(lo, d); hi = Math.max(hi, d); } if (bad || hi - lo > steep * 1.6) continue;
    if (w.sd(x, g + tall * .5 + .3, z) < Math.min(r, tall * .5) * .8 || w.sd(x, g + tall, z) < .5) continue; let far = 1e9; for (const [p, q] of lines) for (const k of [.1, .5, 1]) { FS.set(x, g + tall * k, z); far = Math.min(far, segDist(FS, p, q)); if (far < lane + r) break; } if (far < lane + r) continue;
    if (not.some(o => Math.hypot(o.pos.x - x, o.pos.z - z) < (o.r || 3) + r + 1.5)) continue; if (solid) { FS.set(x, g + r + .3, z); FV.copy(FS); A.set(0, 0, 0); G.solid(FV, r, A); if (FV.distanceToSquared(FS) > .01) continue; }
    const s = (toward ? -Math.hypot(toward.x - x, toward.z - z) : Math.min(far - lane - r, 8) * .4 - R * .05) - (hi - lo) * 2 - (g - c.y > -4 ? 3 : 0); if (s > bs) { bs = s; best = { pos: v3(x, g + lo * .5, z), yaw: Math.atan2(c.x - x, c.z - z), rough: steep > flat }; }
  } } return best;
}
export { Q as TQ };

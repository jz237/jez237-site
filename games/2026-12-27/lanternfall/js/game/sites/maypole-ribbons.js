// The three ribbons of the Unwound chime, the pole they belong on and the wheel at its top. One mesh, one draw: a ribbon is a strip whose rows know only how far along it they are, and the shader lays the first part round the pole and lets the rest stream to whoever holds it.
import * as THREE from '../../../vendor/three.module.min.js';
import { KIT } from '../enemy-models.js';
import { inView } from '../../world/props-batch.js';
const { surf, lathe, ball, ringZ, tube, crv, T, RX, RY, RZ, S, X, TAU } = KIT, { sin, cos, PI, min, max, abs } = Math, v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const POLE = .62, WIDE = 1.35, LINK = 14; // how thick the pole is, how wide a ribbon, points of the flying part
const RIBBON = 0, WOOD = 1, BRASS = 2, GLOW = 3, WHEEL = 4, CLOTH = 5;
function make() {
  const pos = [], nrm = [], uv = [], aB = [], idx = [], add = (g, m, kind, part = 0, extra = 0) => { const b = pos.length / 3, p = v3(), n = v3(), N3 = m ? new THREE.Matrix3().getNormalMatrix(m) : null, turn = m && m.determinant() < 0; for (let i = 0; i < g.p.length / 3; i++) { p.fromArray(g.p, i * 3); n.fromArray(g.n, i * 3); if (m) { p.applyMatrix4(m); n.applyMatrix3(N3).normalize(); } pos.push(p.x, p.y, p.z); nrm.push(n.x, n.y, n.z); uv.push(g.uv[i * 2], g.uv[i * 2 + 1]); aB.push(kind, part, extra, 0); } for (let i = 0; i < g.idx.length; i += 3) turn ? idx.push(b + g.idx[i], b + g.idx[i + 2], b + g.idx[i + 1]) : idx.push(b + g.idx[i], b + g.idx[i + 1], b + g.idx[i + 2]); };
  // ribbons. position: place along (0..1 on the pole, 1..2 in the air), across -1..1
  for (let k = 0; k < 3; k++) { const N = 150, M = 6, g = { p: [], n: [], uv: [], idx: [] }; for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) { g.p.push(j <= 90 ? j / 90 : 1 + (j - 90) / 60, i / M * 2 - 1, 0); g.n.push(0, 1, 0); g.uv.push(i / M, j / N); } for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i; g.idx.push(a, a + M + 1, a + 1, a + 1, a + M + 1, a + M + 2); } add(g, null, RIBBON, k); }
  // the pole, from 0 (its foot) to 1 (its top), stretched by the shader
  add(surf(20, 24, (u, v) => { const a = u * TAU, r = POLE * (1 + .05 * sin(a * 6)); return [cos(a) * r, v, -sin(a) * r]; }), null, WOOD, 0); add(surf(20, 1, (u, v) => { const a = u * TAU, r = v * POLE; return [cos(a) * r, 0, sin(a) * r]; }), null, WOOD, 0);
  const Zup = RX(-PI / 2); // the lathe turns round Z, the pole stands along Y
  // a finial below, bands of brass
  add(lathe([[0, -3.4], [.10, -3.2], [.16, -2.7], [.62, -2.2], [.86, -1.6], [.60, -1.0], [.34, -.75], [.80, -.45], [.92, -.15], [.70, .12]], 24, 26), Zup, BRASS, 1); add(ball([.40, .40, .40], [0, -1.62, 0], 16, 10), null, GLOW, 1); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; add(tube([[cos(a) * .55, -2.35, sin(a) * .55], [cos(a) * 1.12, -1.65, sin(a) * 1.12], [cos(a) * .62, -.85, sin(a) * .62]], .06, 6, 10), null, BRASS, 1); }
  // the wheel at the top, that the ribbons hang from: it turns when they are wound
  add(ringZ(2.35, .13, 0, 48, 8), Zup, BRASS, 2); add(ringZ(2.35, .05, .28, 48, 6), Zup, BRASS, 2); add(lathe([[.62, -.55], [.95, -.40], [1.05, 0], [.80, .35], [.50, .60], [.30, 1.1]], 24, 14), Zup, BRASS, 2); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; add(tube([[cos(a) * .9, 0, sin(a) * .9], [cos(a) * 1.6, .16, sin(a) * 1.6], [cos(a) * 2.35, 0, sin(a) * 2.35]], .075, 6, 8), null, BRASS, 2); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; add(ball([.13, .20, .13], [cos(a) * 2.35, -.26, sin(a) * 2.35], 8, 6), null, i % 2 ? GLOW : BRASS, 2); }
  for (let k = 0; k < 3; k++) { const a = k / 3 * TAU; add(ringZ(.30, .07, 0, 16, 6), X(RY(-a), T(2.35, -.52, 0), RY(PI / 2)), BRASS, 2); } // the three hooks
  // a leaf wreath under the wheel, of cloth and brass
  for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, L = i % 2 ? .95 : .75; add(surf(4, 5, (u, v) => { const x = (u * 2 - 1) * .22 * sin(PI * min(1, v * .94 + .04)), y = v * L; return [x, y, .10 * (1 - (u * 2 - 1) ** 2) + .16 * v * v]; }), X(RY(a), T(0, -.62 - (i % 3) * .16, .92), RX(1.9 + (i % 3) * .25), RZ((i % 2 - .5) * .7)), i % 4 ? CLOTH : BRASS, 2, i); }
  const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', pos, 3); f('normal', nrm, 3); f('uv', uv, 2); f('aB', aB, 4); g.setIndex(idx); return g;
}
// uTop: the top of the pole, its length | uW[k]: turns wound (signed), where on the pole it begins, how high one turn climbs, how much of the ribbon is wound flat (0: it hangs free) | uL: points of the free part | uHue, uLit: how brightly each glows | uSpin
const VERT = /* glsl */`
vK=vec4(position.xy,aB.y,aB.z);vMat=aB.x;vG=0.;
if(aB.x<.5){int k=int(aB.y+.5);vec4 w=uW[k];float s=position.x,x=position.y;vHue=uHue[k];vG=uLit[k];vec3 p,u,n;float len=abs(w.x)*${(TAU * POLE).toFixed(3)};
 if(s<=1.){float t=s,a=w.w+(w.x*t)*6.28318,y=uTop.y-w.y-w.z*abs(w.x)*t;float r=${POLE.toFixed(2)}+.045+.03*float(k)+.02*x*x;vec3 rd=vec3(sin(a),0.,cos(a));p=vec3(uTop.x,y,uTop.z)+rd*r;u=normalize(vec3(0.,1.,0.)+vec3(rd.z,0.,-rd.x)*sign(w.x)*w.z/${(TAU * POLE).toFixed(3)});n=rd;vK.w=t*len;pos=p+u*x*uWide*min(1.,abs(w.x)*6.);if(abs(w.x)<.01)pos=p;}
 else{float t=(s-1.)*${LINK - 1}.;int i=int(min(floor(t),${LINK - 2}.));float f=t-float(i);vec4 a=uL[k*${LINK}+max(i-1,0)],b=uL[k*${LINK}+i],c=uL[k*${LINK}+i+1],d=uL[k*${LINK}+min(i+2,${LINK - 1})];p=.5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f).xyz;vec3 tn=normalize(.5*(c-a+2.*(2.*a-5.*b+4.*c-d)*f+3.*(3.*b-a-3.*c+d)*f*f).xyz+1e-5);
  float tw=mix(b.w,c.w,f),far=s-1.;vec3 up=vec3(0.,1.,0.);u=normalize(up-tn*dot(up,tn)+1e-4);vec3 sd=cross(tn,u);u=u*cos(tw)+sd*sin(tw);n=cross(tn,u);float L=distance(uL[k*${LINK}].xyz,uL[k*${LINK}+${LINK - 1}].xyz);float wv=sin(far*L*.75-uTime*7.5+float(k)*2.)*.16*smoothstep(0.,.25,far)*(1.+.6*x);vK.w=len+far*L;pos=p+u*x*uWide*(1.-.45*uHeld[k]*smoothstep(.45,1.,far))+n*wv;n=normalize(n-tn*cos(far*L*.75-uTime*7.5+float(k)*2.)*.35*smoothstep(0.,.25,far));}
 nrm=n;}
else if(aB.y<.5){pos=vec3(uTop.x+position.x,uTop.y-uTop.w*(1.-position.y),uTop.z+position.z);nrm=normalize(vec3(position.x,0.,position.z)+1e-5);vK.w=position.y*uTop.w;}
else if(aB.y<1.5)pos=vec3(uTop.x,uTop.y-uTop.w,uTop.z)+position*uFin;
else{float c=cos(uSpin),q=sin(uSpin);pos=uTop.xyz+vec3(position.x*c+position.z*q,position.y,position.z*c-position.x*q);nrm=vec3(normal.x*c+normal.z*q,normal.y,normal.z*c-normal.x*q);}`;
const SURF = /* glsl */`
int k=int(vMat+.5);float n=vnoise(vObj*3.),m=vfbm(vPos*1.6),f=sat(dot(s.normal,V));
if(k==0){float x=abs(vK.y),L=vK.w;if(vK.x>1.985&&fract(vK.y*1.5+.5)<smoothstep(1.985,2.,vK.x)*.5)discard;float far=1.-smoothstep(25.,60.,vDepth);float weave=.5+.5*sin(vK.y*90.)*sin(L*70.);float edge=smoothstep(.80,.86,x)*smoothstep(1.01,.96,x),cord=smoothstep(.72,.75,x)*smoothstep(.80,.77,x);
 // a running pattern of small bells and stars, woven in gold
 float c=fract(L*.42)-.5,id=mod(floor(L*.42),2.);vec2 q=vec2(vK.y*1.35,c*2.6);float star=smoothstep(.05,.0,length(q)-.34*(.62+.38*cos(atan(q.y,q.x)*6.))),bl=max(smoothstep(.06,.0,abs(q.x)-(.16+.22*smoothstep(-.25,.55,q.y)))*step(-.42,q.y)*step(q.y,.42),smoothstep(.05,.0,length(q-vec2(0.,.52))-.09)),mark=mix(star,bl,id);
 vec3 h=vHue*vHue;h=mix(vec3(dot(h,vec3(.33))),h,1.15);h=max(h,0.)*.85;s.albedo=mix(h*(.55+.25*weave*far),vec3(1.,.72,.30),sat(edge+mark));s.metal=.55*sat(edge+mark);s.rough=mix(.62,.32,sat(edge+mark));s.sss=.7;s.albedo*=1.-.5*cord;float run=pow(.5+.5*sin(L*.5-uTime*5.),8.);
 s.emissive=h*(.06+.22*pow(1.-f,2.)+vG*(.45+1.3*run))+vec3(1.,.66,.26)*sat(edge+mark)*(.10+.9*vG);}
else if(k==1){float a=atan(vObj.z,vObj.x),y=vK.w,sp=fract(a/6.28318+y*.22),st=smoothstep(.04,.06,abs(sp-.5)-.16);float g=vnoise(vec3(a*6.,y*.8,0.))*.6+vnoise(vec3(a*22.,y*2.,3.))*.4;s.albedo=mix(vec3(.72,.62,.46),vec3(.30,.10,.08),st)*(.6+.55*g);s.metal=0.;s.rough=.62;float bd=smoothstep(.10,.06,abs(fract(y/6.)-.5)*6./2.);s.albedo=mix(s.albedo,vec3(.90,.56,.18),bd);s.metal=.85*bd;s.rough=mix(s.rough,.3,bd);}
else if(k==2){s.albedo=mix(vec3(.92,.54,.17),vec3(.48,.22,.06),smoothstep(.35,.75,m));s.metal=.85;s.rough=.30+.2*n;s.emissive=s.albedo*pow(1.-f,3.)*.3;}
else if(k==3){s.albedo=vec3(.3);s.emissive=vec3(1.,.60,.20)*(1.1+1.6*uGlowK);}
else{float w=mod(vK.w,3.);s.albedo=w<.5?vec3(.10,.30,.10):w<1.5?vec3(.16,.36,.10):vec3(.50,.10,.10);s.rough=.8;s.sss=.5;}`;
let geo = null; const spare = [];
export class Ribbons {
  constructor(G) {
    this.G = G; geo ||= make(); this.top = new THREE.Vector4(); this.w = Array.from({ length: 3 }, () => new THREE.Vector4()); this.l = Array.from({ length: 3 * LINK }, () => new THREE.Vector4()); this.hue = Array.from({ length: 3 }, () => new THREE.Color()); this.lit = new Float32Array(3); this.held = new Float32Array(3); const v = value => ({ value }), U = this.u = { uTop: v(this.top), uW: v(this.w), uL: v(this.l), uHue: v(this.hue), uLit: v(this.lit), uHeld: v(this.held), uSpin: v(0), uFin: v(1), uGlowK: v(0), uWide: v(WIDE / 2) };
    this.mesh = new THREE.Mesh(geo, G.gfx.gMaterial({ name: 'site-maypole', side: THREE.DoubleSide, attributes: 'in vec4 aB;', varyings: 'float vMat;vec4 vK;vec3 vHue;float vG;', uniformsGLSL: `uniform vec4 uTop,uW[3],uL[${3 * LINK}];uniform vec3 uHue[3];uniform float uLit[3],uHeld[3],uSpin,uFin,uGlowK,uWide;`, uniforms: U, vertex: 'vHue=vec3(1.);' + VERT, surface: SURF })); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
  }
  static take(G) { const b = spare.pop() || new Ribbons(G); G.gfx.gScene.add(b.mesh); b.mesh.visible = true; b.free = false; return b; }
  give() { if (this.free) return; this.free = true; this.G.gfx.gScene.remove(this.mesh); spare.push(this); }
  show(at, r) { this.mesh.visible = at.distanceTo(this.G.gfx.camera.position) < 210 && inView(at, r); return this.mesh.visible; }
}

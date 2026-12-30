// Linen: sheets that hang from their middle and four corners. The Drape is one, and the Ragpicker waits under one in the Covered House.
// sheet(G, s) shows one for this frame; the ragpicker's file, which comes last, sends them off with flush(). s: { a, b, c, d corners in turn, m the middle (world), k how pointed it stands (.3 a tent .. 1.4 a sail),
// seed, fold how deep its folds are (m), sag how far the edges hang between two corners (m), wave how much it stirs, col the colour of the thread in its hem, stain 0..1 how much of that glows, gone 0..1 eaten away, lace 0 plain | 1 a worked border with holes and a scalloped edge, and two eyes burnt in it | 2 the same, and one can look out through the eyes }
import * as THREE from '../../vendor/three.module.min.js';
const CAP = 12, N = 30, FACTS = ['cA', 'cB', 'cC', 'cD', 'cM', 'cF', 'cT'];
const HEAD = /* glsl */`float gF=0.;
vec3 linen(vec2 q){
 vec3 mid=.25*(cA.xyz+cB.xyz+cC.xyz+cD.xyz),up=cM.xyz-mid;float h=length(up);
 float bx=4.*q.x*(1.-q.x),by=4.*q.y*(1.-q.y),k=pow(max(bx*by,1e-5),cM.w);
 vec3 p=mix(mix(cA.xyz,cB.xyz,q.x),mix(cD.xyz,cC.xyz,q.x),q.y)+up*k;
 p.y-=cC.w*(bx*(1.-by)+by*(1.-bx));
 vec3 n=cross(cB.xyz-cA.xyz+cC.xyz-cD.xyz,cD.xyz-cA.xyz+cC.xyz-cB.xyz);float sp=sqrt(length(n))*.5+1e-3;n=normalize(n+vec3(0.,1e-4,0.));
 float tent=smoothstep(.35,1.4,h/sp);vec3 ax=mid+up*k,out3=p-ax;out3/=max(length(out3),.05);
 vec2 r=(q-.5)*2.;float a=atan(r.y,r.x),L=max(abs(r.x),abs(r.y));
 float f=sin(a*7.+cF.x*6.3+L*1.3)*.55+sin(a*12.-1.7+cF.x*9.+L*2.4)*.30+sin(a*21.+cF.x*4.)*.15;f=f*.5+.5-.5*pow(1.-abs(f),3.);gF=f;
 float s=sin(q.x*5.2+uTime*3.1+cF.x*20.)*sin(q.y*4.3-uTime*2.3+cF.x*7.)+.5*sin(q.x*11.-uTime*6.+q.y*7.);
 p+=mix(n*sign(dot(n,up)+1e-4),out3,tent)*(f*cF.y*mix(.35,1.,L*L)*(.35+.65*tent)+s*cF.z*(.25+L*L));
 return p;}
`, SURF = /* glsl */`
vec2 q=vUv;float L=max(abs(q.x-.5),abs(q.y-.5))*2.,far=smoothstep(40.,8.,vDepth);if(vF.w>.001){float d=vnoise(vec3(q*9.,vF.x*30.))*.7+vnoise(vec3(q*31.,3.))*.3;if(d<vF.w*1.15)discard;s.emissive+=vT.rgb*4.*smoothstep(.07,0.,d-vF.w*1.15);}
float th=mix(.5,.5+.25*(sin(q.x*900.)+sin(q.y*900.)),far*smoothstep(9.,2.,vDepth)),lace=min(vG.y,1.),rim=0.,eye=0.;
if(lace>.5){ // white work: a row of eyelets, a row of small flowers cut out of the linen, and an edge in half rounds
 float e0=abs(q.x-.5)>abs(q.y-.5)?q.y:q.x,ed=(1.-L);vec2 c1=vec2(fract(e0*26.)-.5,(L-.935)*20.),c2=vec2(fract(e0*13.)-.5,(L-.775)*10.);float a2=atan(c2.y,c2.x),r2=length(c2),pet=.20+.13*cos(a2*5.);float d1=length(c1)-.27,d2=max(r2-pet-.02,.085-r2),d3=(L-.968)-.032*sqrt(max(0.,1.-pow(fract(e0*26.)*2.-1.,2.)));
 vec2 ey=(vec2(abs(q.x-.5)+(q.y-.255)*.38,q.y)-vec2(.082,.255))/vec2(.019,.062);float an=atan(ey.y,ey.x),d4=length(ey)-1.-.42*vnoise(vec3(an*2.,vF.x*9.,abs(q.x-.5)*30.));float near_=step(vDepth,46.);if(near_>.5&&(d1<0.||d2<0.||d3>0.)||d4<0.&&vG.y>1.5)discard;rim=max(smoothstep(.12,.02,d1),max(smoothstep(.07,.01,d2),smoothstep(-.012,-.002,d3)))*far;eye=smoothstep(.0,-.10,d4);rim=max(rim,smoothstep(.34,.08,d4)*step(0.,d4));}
float sl=vnoise(vec3(q.x*70.,q.y*5.,vF.x*9.))*.5+vnoise(vec3(q.x*5.,q.y*70.,7.))*.5;
vec3 cloth=vec3(.63,.605,.555)*(.90+.12*th)*(.90+.18*sl);cloth=mix(cloth,vec3(.52,.50,.47),.35*smoothstep(.45,.85,vnoise(vec3(q*4.,vF.x*5.))));
// pressed creases: it was folded away in eight for a long time
vec2 cr=abs(fract(q*4.+.5)-.5);cloth*=1.-.16*smoothstep(.035,.0,min(cr.x,cr.y));
// the hem: turned over twice, and a row of crosses worked in thread
cloth*=mix(1.,mix(.46,1.10,smoothstep(.05,.85,vG.x)),mix(.55,1.,lace)*smoothstep(.10,.55,L));cloth*=1.-.30*lace*rim;float hem=smoothstep(.925,.93,L)*(1.-lace);cloth*=1.-.12*hem;cloth*=1.-.35*(1.-lace)*smoothstep(.006,.0,abs(L-.927));float e=abs(q.x-.5)>abs(q.y-.5)?q.y:q.x;vec2 st=vec2(fract(e*44.)-.5,(L-.875)*22.);float x1=min(abs(st.x-st.y),abs(st.x+st.y)),cross_=smoothstep(.17,.09,x1)*step(abs(st.y),.42)*step(abs(st.x),.42);
vec2 mg=(q-vec2(.5,.80))*16.;float ring=smoothstep(.10,.05,abs(length(mg)-.75)),mono=max(ring,smoothstep(.12,.06,min(abs(mg.x-mg.y),abs(mg.x+mg.y)))*step(length(mg),.55));cross_=max(cross_,mono);
cloth=mix(cloth,vT.rgb*vec3(.40,.34,.40),cross_*.85);if(eye>0.)cloth*=1.-.97*eye;s.albedo=cloth;s.rough=.88;s.sss=.55;s.metal=0.;
s.emissive+=vT.rgb*vT.w*(cross_*2.6+.10*hem+.02);s.emissive+=eye*vT.rgb*(vec3(.30,.36,.55)*(.25+pow(max(0.,1.-length((vec2(abs(q.x-.5),q.y)-vec2(.082,.268))/vec2(.010,.020))),1.5)*(14.+30.*vT.w)));s.albedo*=gl_FrontFacing?1.:.80;
`;
const made = new WeakMap();
export function sheets(G) {
  let S = made.get(G); if (S) return S; const g = new THREE.InstancedBufferGeometry(), P = [], U = [], I = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { P.push(i / N - .5, 0, j / N - .5); U.push(i / N, j / N); if (i < N && j < N) { const k = j * (N + 1) + i; I.push(k, k + N + 1, k + 1, k + 1, k + N + 1, k + N + 2); } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const A = {}; for (const n of FACTS) { A[n] = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); A[n].setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, A[n]); } g.instanceCount = 0;
  const m = new THREE.Mesh(g, G.gfx.gMaterial({ name: 'linen', side: THREE.DoubleSide, attributes: 'in vec4 cA,cB,cC,cD,cM,cF,cT;', varyings: 'vec4 vF; vec4 vT; vec2 vG;', vertexHead: HEAD, vertex: 'vec2 q=uv;float e_=.02;pos=linen(q);vG=vec2(gF,cB.w);vec3 tx=linen(q+vec2(e_,0.))-linen(q-vec2(e_,0.)),tz=linen(q+vec2(0.,e_))-linen(q-vec2(0.,e_));nrm=cross(tz,tx);nrm/=max(length(nrm),1e-6);M=mat4(1.);vF=cF;vT=cT;', surface: SURF })); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.name = 'linen'; G.gfx.gScene.add(m); let n = 0;
  return made.set(G, S = { mesh: m, put(s) { if (n >= CAP) return; const w = (k, v, q) => A[k].setXYZW(n, v.x, v.y, v.z, q); w('cA', s.a, 0); w('cB', s.b, s.lace || 0); w('cC', s.c, s.sag || 0); w('cD', s.d, 0); w('cM', s.m, s.k ?? .6); A.cF.setXYZW(n, s.seed || 0, s.fold ?? .2, s.wave ?? .05, s.gone || 0); A.cT.setXYZW(n, s.col.r, s.col.g, s.col.b, s.stain || 0); n++; }, flush() { g.instanceCount = n; m.visible = n > 0; if (n) for (const k of FACTS) A[k].needsUpdate = true; n = 0; }, clear() { n = 0; g.instanceCount = 0; m.visible = false; } }).get(G);
}
export const sheet = (G, s) => sheets(G).put(s);

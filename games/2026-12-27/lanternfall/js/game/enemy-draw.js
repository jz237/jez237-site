// Draws the Choir: one instanced solid pass and one see-through pass per kind, the Hush's darkness, and pooled threads and glints of light.
import * as THREE from '../../vendor/three.module.min.js';
import { bodyOf } from './enemy-models.js'; import { inView } from '../world/props-batch.js'; import { shorter } from '../world/coarse.js';
const dyn = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; };
// ---- the joints ---- iA: open, charge, spin, clock · iB: flash, crack, gilded, seed · iC: swing x, swing z, apart, formed · iD: velocity in body space, dimness
const ATTR = 'in vec4 aP1,aX1,aP2,aX2,aMt,iA,iB,iC,iD;', VARY = 'vec4 vMt; vec4 vA; vec4 vB; vec2 vC;';
const HEAD = /* glsl */`
vec3 rot(vec3 v,vec3 k,float a){float c=cos(a),s=sin(a);return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c);}
void joint(vec4 P,vec4 X,inout vec3 p,inout vec3 n){
 int m=int(P.w+.5);if(m==0)return;float a=0.,ph=aMt.y*6.2832,al=aMt.z;vec3 k=X.xyz;
 if(m==1)a=X.w*(iA.x+.05*sin(iA.w*2.1+ph)*iA.x);else if(m==2)a=X.w*iA.z;else if(m==4)a=X.w*sin(iA.w*1.9+ph);else if(m==5)a=X.w*iA.y;
 else if(m==6){p+=k*X.w*iA.x;return;}else if(m==7){p+=k*X.w*iA.y;return;}else if(m==9)a=X.w*sin(iA.z+ph);
 else if(m==3){p-=P.xyz;p=rot(rot(p,vec3(1,0,0),iC.x),vec3(0,0,1),iC.y)+P.xyz;n=rot(rot(n,vec3(1,0,0),iC.x),vec3(0,0,1),iC.y);return;}
 else if(m==8){float q=al*al;float t=iA.w*3.1-al*5.+ph;p+=(vec3(sin(t),cos(t*.83+ph),sin(t*.6)*.4)*.55*q-clamp(iD.xyz*.075,-2.2,2.2)*q)*X.w;return;}
 p=P.xyz+rot(p-P.xyz,k,a);n=rot(n,k,a);}
void body(inout vec3 p,inout vec3 n){vec3 c=aP1.xyz;joint(aP1,aX1,p,n);joint(aP2,aX2,p,n);
 if(iC.z>0.){float h=aMt.y,k=iC.z;vec3 d=normalize(c+vec3(h-.5,fract(h*7.3)-.5,fract(h*13.7)-.5)*1.6+1e-3);vec3 ax=normalize(vec3(fract(h*3.1)-.5,h-.5,fract(h*5.7)-.5)+1e-3);float a=k*(3.+h*7.);p=c+rot(p-c,ax,a)*(1.-smoothstep(.62,1.,k));n=rot(n,ax,a);p+=d*k*(2.+h*5.5);}}
`;
const VERT = 'body(pos,nrm);vMt=aMt;vA=vec4(iA.x,iA.y,iC.z,iC.w);vB=iB;vC=vec2(iD.w,iA.w);';
const SURF = /* glsl */`
int id=int(vMt.x+.5);vec3 q=vObj;float ph=vMt.y,al=vMt.z,ao=vMt.w,open=vA.x,chg=vA.y,gild=vB.z,dimm=vC.x,clk=vC.y;vec3 N=s.normal;float nv=sat(dot(N,V));
float far=smoothstep(70.,18.,vDepth),n1=vnoise(q*2.3+vB.w*40.),n2=mix(.5,vnoise(q*17.),far);vec3 em=vec3(0.);
if(vA.w<.999){float d=vnoise(q*3.1+vB.w*9.)*.7+vnoise(q*9.)*.3;if(d>vA.w*1.1)discard;em+=uAcc*14.*smoothstep(.16,0.,vA.w*1.1-d)*step(.001,1.-vA.w);}
float life=1.-dimm;
if(id==0){float pat=smoothstep(.5,.72,n1*.75+n2*.3)*(1.-gild);s.albedo=mix(vec3(.94,.62,.25),vec3(.62,.36,.14),n2*.7);s.albedo=mix(s.albedo,vec3(.10,.29,.23),pat*.75);s.metal=1.-pat*.75;s.rough=mix(.17+.22*n2,.75,pat);
 float eng=smoothstep(.05,.0,abs(fract(al*9.)-.5)-.44)*far;s.albedo*=1.-.35*eng;}
else if(id==1||id==6){vec3 bone=mix(vec3(.66,.61,.53),vec3(.42,.36,.31),n1*n1)*(id==6?.8:1.);s.albedo=bone;s.rough=.13+.18*n2;s.sss=.55;
 // painted ornament: fine gilt lines, and a gilt lip on every petal
 float e=id==6?min(min(vUv.x,1.-vUv.x)*2.2,1.-vUv.y):1.;float line=id==6?smoothstep(.13,.08,e):smoothstep(.028,.012,abs(fract(vUv.y*4.)-.5));float vein=id==6?smoothstep(.10,.0,abs(fract((vUv.y*1.6+abs(vUv.x-.5)*1.7)*5.)-.5))*.55*smoothstep(.0,.3,vUv.y):smoothstep(.10,.02,abs(fract(vUv.x*8.+.5*sin(vUv.y*12.566))-.5))*.6*smoothstep(.25,.3,vUv.y)*smoothstep(.75,.7,vUv.y);
 float g=max(line,vein*far);
 // the gilded ones wear midnight glaze mended with gold
 if(gild>.5){s.albedo=mix(vec3(.018,.022,.06),vec3(.05,.03,.09),n1);s.rough=.06+.08*n2;s.sss=.1;float k=abs(vnoise(q*2.6+7.)-.5);g=max(g,smoothstep(.035,.012,k));}
 s.albedo=mix(s.albedo,vec3(1.,.70,.28),g);s.metal=g;s.rough=mix(s.rough,.18,g);if(id==6){float deep=pow(1.-al,1.6);em+=uAcc*uAcc*(.03+(1.7*chg+.5*open)*deep+.25*chg*vein)*(1.-line)*(.45+.55*nv)*life;s.albedo*=mix(vec3(1.),uAcc*.8+.2,.75*deep*max(open,chg));}}
else if(id==2){s.albedo=mix(vec3(.055,.058,.075),vec3(.13,.10,.085),n1);s.metal=.85;s.rough=.26+.3*n2;float edge=smoothstep(.93,.99,vUv.y)+smoothstep(.07,.01,vUv.y);s.albedo=mix(s.albedo,vec3(.95,.66,.32),sat(edge)*.6);if(gild>.5)s.albedo=mix(s.albedo,vec3(1.,.68,.25),.85);}
else if(id==3){s.albedo=uAcc*.2;s.rough=.4;float run=.55+.45*sin(al*11.-uTime*(4.+chg*16.)+ph*6.28);em+=mix(uAcc,vec3(1.),.04+.22*chg)*(1.4+7.*chg+1.6*run)*(.35+.65*run)*life;}
else if(id==4){s.metal=1.;s.albedo=mix(vec3(.90,.94,1.),vec3(.98,.80,.50),gild*.7);s.rough=.05;vec3 t=normalize(cross(N,vec3(.3,1.,.2)));N=normalize(N+t*(vnoise(q*3.)-.5)*.05);em+=uAcc*smoothstep(.06,.0,al)*chg*8.+uAcc*.05*pow(1.-nv,3.);float glint=pow(sat(dot(N,V)),60.);em+=vec3(.9,.95,1.)*glint*.35;}
else if(id==5){float f=vfbm(q*3.2+vec3(0.,0.,-uTime*.9)+vB.w*20.);float core=pow(nv,1.4);s.albedo=vec3(.02);s.rough=.3;em+=(uAcc*uAcc*(.9+4.5*chg)*(.15+2.4*f*f)+mix(uAcc,vec3(1.),.28)*(1.6+7.*chg)*pow(core,4.)*smoothstep(.40,.70,f+.12))*(.85+.15*sin(uTime*7.+vB.w*40.))*life;}
else if(id==7){vec2 g=vec2(vUv.x*26.,vUv.y*8.);float row=floor(g.y);g.x+=mod(row,2.)*.5;vec2 f=fract(g)-.5;float star=length(f)*(1.+.25*cos(atan(f.y,f.x)*4.));float band=step(.5,row)*step(row,6.5);float hole=smoothstep(.29,.25,star)*band;if(hole>.5)discard;
 s.albedo=mix(vec3(.90,.58,.22),vec3(.5,.29,.12),n2*.6);s.metal=1.;s.rough=.2+.2*n2;s.albedo*=1.-.5*smoothstep(.42,.32,star)*band;if(!gl_FrontFacing){s.albedo*=.5;em+=uAcc*(.35+3.*chg)*life;}else em+=uAcc*smoothstep(.38,.28,star)*band*(.25+2.2*chg)*life;}
else if(id==8){float fl=fract(vUv.x*5.+vUv.y*3.6);float edge=smoothstep(.10,.02,fl)+smoothstep(.95,1.,fl);float scr=vnoise(vec3(vUv.x*8.,vUv.y*90.,ph));s.albedo=mix(vec3(.30,.29,.30),vec3(.12,.10,.10),fl)*(.6+.6*scr);s.metal=1.;s.rough=.22+.35*scr;em+=(blackbody(sat(chg*1.15)*(.35+.65*edge))*3.2*edge+uAcc*.5*edge*(.3+chg*3.))*life;if(gild>.5)s.albedo=mix(s.albedo,vec3(1.,.70,.28),.7*edge+.3);}
else if(id==9){s.albedo=vec3(.72,.70,.62);s.rough=.35;s.sss=.4;em+=vec3(.62,.70,.95)*(.05+.35*open+1.5*chg)*(1.-al*.55)*(.5+.5*sin(uTime*1.1+ph*19.))*life+uAcc*3.*chg*smoothstep(.7,1.,al);}
else{s.albedo=vec3(.10,.07,.06);s.rough=.5;em+=uAcc*(.06+1.6*open+2.*chg)*(1.-al)*life;}
// wounds: a net of cracks with the light coming through
if(vB.y>.02){vec3 g=q*1.9+vB.w*7.;vec3 i=floor(g-.5),f=g-i;float a=9.,b=9.;for(int z=0;z<2;z++)for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec3 o=vec3(x,y,z)+.5;vec3 r=o+(h33(i+o)-.5)*.9-f+.0;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}
 float e=sqrt(b)-sqrt(a),k=vB.y*smoothstep(1.05,.45,vnoise(q*.9+3.)+1.-vB.y);float ck=smoothstep(.10*k+.01,.0,e)*step(.01,k);if(id!=3&&id!=5&&id!=9){s.albedo*=1.-.8*ck;s.metal*=1.-ck;em+=uAcc*ck*(1.2+2.2*vB.y)*(.6+.4*sin(uTime*9.+q.y*3.))*life;}}
// a thin edge of its own colour, so nothing is lost against black rock
em*=1.35+1.4*smoothstep(12.,50.,vDepth);em+=uAcc*(.10+.25*chg)*pow(1.-nv,2.5)*life*(id==9?0.:1.);
em+=mix(vec3(1.,.95,.88),uAcc,.35)*vB.x*(1.2+3.*pow(1.-nv,2.));
s.albedo*=mix(.35,1.,ao);s.normal=N;s.emissive=em;
`;
const CLEAR = /* glsl */`
int id=int(vMt.x+.5);vec3 q=vObj;float al=vMt.z,open=vA.x,chg=vA.y,life=1.-vC.x;vec3 n0=normalize(vNrm);bool front=dot(n0,V)>0.;vec3 N=front?n0:-n0;float nv=sat(dot(N,V)),fr=pow(1.-nv,3.);if(vA.w<.999&&vnoise(q*3.1+vB.w*9.)*.9>vA.w)discard;
float fog=exp(-vDepth*uFogD*.7);vec3 irid=.5+.5*cos(6.2832*(nv*1.35+q.z*.12+vB.w+vec3(0.,.33,.67)));vec3 tint=mix(vec3(1.),uAcc,.25);
vec3 env=giAt(vPos+reflect(-V,N)*8.)*2.2;vec3 l=uLampPos.xyz-vPos;float ld=length(l);l/=ld;float cone=smoothstep(uLampDir.w-.05,1.,dot(-l,uLampDir.xyz));float sp=pow(sat(dot(N,normalize(V+l))),220.)*6.+pow(sat(dot(N,normalize(V+l))),24.)*.04;vec3 spec=uLampCol*cone*sp*.02/(1.+ld*ld*.004);
if(id==0){float cover=front?.42*smoothstep(80.,35.,vDepth):0.;vec3 vn=(viewMatrix*vec4(N,0.)).xyz;vec3 behind=sceneAt(suv-vn.xy*(.035+.03*fr));
 float ck=0.;if(vB.y>.02){float a=abs(vnoise(q*4.3+vB.w*11.)-.5),b=abs(vnoise(q.zxy*7.1+3.)-.5);ck=(smoothstep(.035*vB.y+.004,0.,a)+.6*smoothstep(.03*vB.y,0.,b))*step(.25,vnoise(q*1.3)+vB.y*.6)*vB.y;}
 c.rgb=behind*tint*cover+(env*(fr*.9+.03)*mix(vec3(1.),irid,.55)+uAcc*(fr*(.35+2.4*chg)+.02+.15*chg)*life+spec*(front?1.:.4)+uAcc*ck*1.6*life+vec3(1.)*ck*.12)*fog;c.a=cover;}
else if(id==1){c=vec4(uAcc*(1.+8.*chg)*fog*life,0.);}
else{float rib=smoothstep(.16,.02,abs(fract(vUv.y*11.)-.5))*.5+.25,ed=smoothstep(.75,1.,vUv.x);float a=(.10+.16*rib)*(1.-.5*vUv.y);c.rgb=(env*(.25+fr)*irid*.8+uAcc*(rib*.22+ed*.65+fr*.3)*(.45+3.*chg)*life+spec)*fog;c.a=a*smoothstep(60.,30.,vDepth);}
c.rgb+=mix(vec3(1.),uAcc,.3)*vB.x*.8;c*=smoothstep(id==2?2.:.8,id==2?7.:3.,vDepth);
`;
// The Hush: a ball of nothing. What it covers is subtracted from the picture
const DARK = /* glsl */`
vec3 o=vC2.xyz,rd=-V;float R=vC2.w;vec3 oc=uEye-o;float b=dot(oc,rd),cc=dot(oc,oc)-R*R,h=b*b-cc;if(h<=0.)discard;h=sqrt(h);float t0=max(-b-h,0.),t1=min(-b+h,sceneDist(suv));if(t1<=t0)discard;
float dens=0.,st=(t1-t0)/5.,j=ign(gl_FragCoord.xy+fract(uTime*3.)*61.);for(float i=0.;i<5.;i++){vec3 p=uEye+rd*(t0+(i+j)*st);vec3 r=(p-o)/R;float n=vnoise(p*.55+vec3(0.,uTime*.35,vS*9.))*.6+vnoise(p*1.5-vec3(uTime*.5,0.,0.))*.4;dens+=smoothstep(1.05,.25,length(r)+(n-.5)*1.0)*st;}
float a=1.-exp(-dens*(.62*vP));c=vec4(vec3(.05,.035,.12)*a*(1.-a)*.22,a);
`;
// Threads of light: camera-facing ribbons between two points
const THREAD_V = /* glsl */`
float t=position.x,wd=iF.x;vec3 A=iPA.xyz,B=iPB.xyz;float grow=iPA.w;vec3 q=mix(A,B,t*grow);vec3 d=normalize(B-A+1e-5);float bow=4.*t*(1.-t);q.y-=bow*iPB.w;vec3 side0=normalize(cross(d,abs(d.y)<.9?vec3(0,1,0):vec3(1,0,0)));q+=side0*sin(uTime*7.+t*9.+iF.y*20.)*bow*iF.z;q.y+=cos(uTime*5.3+t*13.+iF.y*31.)*bow*iF.z;
vec3 e=uEye-q;float dist=length(e);vec3 sd=normalize(cross(d,e));float px=dist*.0016;float ww=max(min(wd,dist*(iK.w>1.5?.035:.012)),px);vFade=min(1.,wd/ww)*smoothstep(.4,3.,dist);q+=sd*position.y*ww;pos=q;nrm=e/dist;vT=vec4(t*grow,position.y,length(B-A),iF.y);vK=iK;`;
const THREAD_F = /* glsl */`
float x=vT.x*vT.z,y=abs(vT.y),fog=exp(-vDepth*uFogD*.7);vec3 col=vK.rgb;float g=0.;
if(vK.w<.5){ // a strung thread with beads of light, like dew
 float core=pow(max(0.,1.-y*3.2),2.),halo=exp(-y*y*7.)*.16;float bead=0.;float n=max(1.,floor(vT.z/5.));float cell=fract(vT.x*n)-.5;float bx=cell*vT.z/n;bead=exp(-(bx*bx*14.+y*y*3.2));float run=.7+.5*sin(x*.9-uTime*5.+vT.w*6.);g=(core*1.6+halo)*run+bead*2.6;col=mix(col,vec3(1.),core*.35+bead*.5);}
else if(vK.w<1.5){ // a line of aim: broken dashes that run together
 float core=pow(max(0.,1.-y*1.6),2.);float dash=smoothstep(.35,.6,fract(x*.35-uTime*3.));g=core*mix(.35+.65*dash,1.,vT.w);}
else{ // a lance: white heart, coloured skin
 float core=pow(max(0.,1.-y*1.9),1.5),skin=exp(-y*y*4.);g=core*3.+skin*.7*(.7+.6*vnoise(vec3(x*.8-uTime*30.,y*3.,vT.w*9.)));col=mix(col,vec3(1.),core*.8);}
c=vec4(col*g*vFade*fog*soft(.35),0.);`;
const GLINT_V = /* glsl */`
vec3 e=normalize(uEye-iG.xyz),r=normalize(cross(vec3(0,1,0),e)),u=cross(e,r);float dist=distance(uEye,iG.xyz);float sz=max(iG.w,dist*.006);pos=iG.xyz+e*min(iH.z,dist*.5)+(r*position.x+u*position.y)*sz;nrm=e;vK=iK;vT=vec4(position.xy,iH.x,iH.y);`;
const GLINT_F = /* glsl */`
vec2 p=vT.xy;float r=length(p),t=vT.z,fog=exp(-vDepth*uFogD*.6);float g=0.;
if(vK.w<.5){g=pow(max(0.,1.-r),2.6)*.55+exp(-r*r*60.)*1.2;}
else if(vK.w<1.5){ // noticed: a ring snaps open round a four-pointed star
 float R=mix(.15,.92,1.-pow(1.-t,3.));g=smoothstep(.055,.0,abs(r-R))*(1.-t)*1.8;float s=max(exp(-abs(p.x)*42.)*exp(-abs(p.y)*4.5),exp(-abs(p.y)*42.)*exp(-abs(p.x)*4.5));g+=s*2.8*(1.-t*t);}
else if(vK.w<2.5){ // drawing breath: threads of light pulled inward
 float a=atan(p.y,p.x),k=h11(floor(a*5.)+vT.w*37.);float q=fract(k+t*2.4);float rr=mix(1.,.08,q);g=smoothstep(.10,.0,abs(r-rr))*exp(-pow(fract(a*5.)-.5,2.)*50.)*q*1.6*smoothstep(1.,.8,r);g+=exp(-r*r*mix(90.,9.,t))*(.3+2.2*t);g+=smoothstep(.04,0.,abs(r-mix(.95,.16,t)))*.8*t;}
else{ // locked: a hard star
 g=(exp(-abs(p.x)*30.)*exp(-abs(p.y)*3.)+exp(-abs(p.y)*30.)*exp(-abs(p.x)*3.))*3.+exp(-r*r*50.)*3.;}
c=vec4(mix(vK.rgb,vec3(1.),sat(g*.25))*g*fog*soft(.5)*smoothstep(1.,.85,r),0.);`;

const V1 = new THREE.Vector3(), Qi = new THREE.Quaternion(), M4 = new THREE.Matrix4(), Sc = new THREE.Vector3(), Pv = new THREE.Vector3();
const reach = m => { const g = m?.geometry; if (!g) return 0; g.boundingSphere || g.computeBoundingSphere(); return g.boundingSphere.center.length() + g.boundingSphere.radius; }, FACTS = ['iA', 'iB', 'iC', 'iD'];
const HEAVY = 8500, NEAR = { low: 6, medium: 10, high: 16, ultra: 28 }; // facets that make a body heavy; metres, for a body of size 1, within which it keeps them all
const put4 = (A, o, x, y, z, w) => { A[o] = x; A[o + 1] = y; A[o + 2] = z; A[o + 3] = w; };
// A third body for low and medium, worn far off: the same points, fewer triangles. metres for size 1 from which it is worn; the size of the grid it is joined on, as a share of the body's reach
const FAR = { low: 18, medium: 38, high: 1e9, ultra: 1e9 }, GRID = .066;
export class ChoirArt {
  constructor(G, types) {
    this.G = G; this.kinds = {}; this.sets = []; const g = G.gfx, U = g.U, lamp = { uLampPos: U.uLampPos, uLampDir: U.uLampDir, uLampCol: U.uLampCol };
    for (const k in types) {
      const T = types[k], b = bodyOf(k), acc = { value: new THREE.Color(...T.color) }, cap = T.cap || 20;
      const solidM = g.gMaterial({ name: 'choir', attributes: ATTR, varyings: VARY, vertexHead: HEAD, vertex: VERT, surface: SURF, uniformsGLSL: 'uniform vec3 uAcc;', uniforms: { uAcc: acc }, side: THREE.DoubleSide }), clearM = b.clear && g.fxMaterial({ name: 'choir-glass', attributes: ATTR, varyings: VARY, vertexHead: HEAD, vertex: VERT, fragment: CLEAR, uniformsGLSL: 'uniform float uFogD; uniform vec3 uAcc,uLampCol; uniform vec4 uLampPos,uLampDir;', uniforms: { uAcc: acc, ...lamp } });
      const set = b => {
        const A = { iA: dyn(cap, 4), iB: dyn(cap, 4), iC: dyn(cap, 4), iD: dyn(cap, 4) }, mk = (geo, mat, scene) => { if (!geo) return null; for (const n in A) geo.setAttribute(n, A[n]); const m = new THREE.InstancedMesh(geo, mat, cap); m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; m.visible = false; scene.add(m); return m; }, solid = mk(b.solid, solidM, g.gScene), clear = mk(b.clear, clearM, g.fScene);
        if (clear) { clear.instanceMatrix = solid.instanceMatrix; clear.renderOrder = 1; } solid.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const K = { solid, clear, A, cap, n: 0, lo: null, r: Math.max(reach(solid), reach(clear)), ball: new Float32Array(cap * 4), M: new Float32Array(cap * 16), S: Object.fromEntries(FACTS.map(n => [n, new Float32Array(cap * 4)])) }; this.sets.push(K); return K;
      };
      // The heavy bodies have a second one with a third of the facets, worn when they are small on the screen
      const K = this.kinds[k] = set(b); if (b.solid.index.count > HEAVY * 3) K.lo = set(bodyOf(k, .58)); { const q = K.lo || K; K.thin = () => { K.thin = null; if (q.solid.geometry.index.count < 2400 * 3) return; const cell = K.r * (T.part ? .15 : GRID), s = shorter(q.solid.geometry, cell); if (s) K.far = set({ solid: s, clear: q.clear && (shorter(q.clear.geometry, cell) || q.clear.geometry.clone()) }); };
        // on open ground they are all in sight at once: on low whoever got no third body yet (too light for it, or too finely made for that grid) gets one there, on the finest grid that saves something. It is worn nowhere else
        K.wide = () => { K.wide = null; if (K.far || T.part || q.solid.geometry.index.count < 900 * 3) return; for (const f of [GRID, .09, .12]) { const s = shorter(q.solid.geometry, K.r * f); if (s) { K.far = set({ solid: s, clear: q.clear && (shorter(q.clear.geometry, K.r * f) || q.clear.geometry.clone()) }); K.open = true; return; } } }; }
    }
    // the dark
    const box = new THREE.IcosahedronGeometry(1.18, 1), DC = 40; this.darkA = dyn(DC, 4); this.darkB = dyn(DC, 2); box.setAttribute('iE', this.darkA); box.setAttribute('iF', this.darkB);
    this.dark = new THREE.InstancedMesh(box, g.fxMaterial({ name: 'hush', side: THREE.BackSide, depthTest: false, attributes: 'in vec4 iE; in vec2 iF;', varyings: 'vec4 vC2; float vS; float vP;', vertex: 'vC2=iE;vS=iF.x;vP=iF.y;pos=iE.xyz+position*iE.w;M=mat4(1.);', fragment: DARK }), DC); this.dark.frustumCulled = false; this.dark.renderOrder = -2; this.dark.count = 0; this.dark.visible = false; g.fScene.add(this.dark);
    // threads
    const tg = new THREE.BufferGeometry(), SEG = 20, P = [], I = []; for (let i = 0; i <= SEG; i++) { P.push(i / SEG, -1, 0, i / SEG, 1, 0); if (i < SEG) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } const flat = (geo, P, I) => { geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); geo.setIndex(I); return geo; }; flat(tg, P, I);
    this.TC = 64; this.tA = dyn(this.TC, 4); this.tB = dyn(this.TC, 4); this.tK = dyn(this.TC, 4); this.tF = dyn(this.TC, 3); tg.setAttribute('iPA', this.tA); tg.setAttribute('iPB', this.tB); tg.setAttribute('iK', this.tK); tg.setAttribute('iF', this.tF);
    this.threads = new THREE.InstancedMesh(tg, g.fxMaterial({ name: 'threads', ink: .6, uniformsGLSL: 'uniform float uFogD;', attributes: 'in vec4 iPA,iPB,iK; in vec3 iF;', varyings: 'vec4 vT; vec4 vK; float vFade;', vertex: THREAD_V + 'M=mat4(1.);', fragment: THREAD_F }), this.TC); this.threads.frustumCulled = false; this.threads.count = 0; this.threads.visible = false; this.threads.renderOrder = 3; g.fScene.add(this.threads);
    // glints
    const gg = flat(new THREE.BufferGeometry(), [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], [0, 1, 2, 0, 2, 3]); this.GC = 96; this.gA = dyn(this.GC, 4); this.gK = dyn(this.GC, 4); this.gH = dyn(this.GC, 3); gg.setAttribute('iG', this.gA); gg.setAttribute('iK', this.gK); gg.setAttribute('iH', this.gH);
    this.glints = new THREE.InstancedMesh(gg, g.fxMaterial({ name: 'glints', ink: .3, uniformsGLSL: 'uniform float uFogD;', attributes: 'in vec4 iG,iK; in vec3 iH;', varyings: 'vec4 vT; vec4 vK;', vertex: GLINT_V + 'M=mat4(1.);', fragment: GLINT_F }), this.GC); this.glints.frustumCulled = false; this.glints.count = 0; this.glints.visible = false; this.glints.renderOrder = 4; g.fScene.add(this.glints);
    this.nd = this.nt = this.ng = 0;
  }
  // Before a hollow opens: the far bodies of whoever may stand in it (made once, about 5 ms each), and of what is part of them (a pendle's moons, a winder's key)
  ready(types) { if (FAR[this.G.gfx.quality] < 1e6) for (const k in this.kinds) if (types.some(t => k === t || k.startsWith(t + '-'))) { this.kinds[k].thin?.(); if (this.G.gfx.quality === 'low' && this.G.level?.land) this.kinds[k].wide?.(); } }
  begin() { for (const K of this.sets) K.n = 0; this.nd = this.nt = this.ng = 0; }
  // Queues one machine for this frame
  body(e) {
    let K = this.kinds[e.type]; const open = this.G.gfx.quality === 'low' && this.G.level?.land ? .5 : 1 /* in the open many stand far off, and the land itself is dear */, a = e.a, s = e.scale * (e.pop || 1); if (K.lo) { const g = this.G.gfx, d = NEAR[g.quality] * s * (e.lo ? .92 : 1) * open; e.lo = e.pos.distanceToSquared(g.camera.position) > d * d; if (e.lo) K = K.lo; } { const T = this.kinds[e.type]; if (T.far && (!T.open || open < 1)) { const g = this.G.gfx, d = FAR[g.quality] * s * (e.afar ? .92 : 1) * (T.open ? 1 : open); if (e.afar = e.pos.distanceToSquared(g.camera.position) > d * d) K = T.far; } } if (K.n >= K.cap) return; const i = K.n++, A = K.S, o = i * 4; M4.compose(e.pos, e.quat, Sc.set(s, s, s)); if (e.model) M4.multiply(e.model); M4.toArray(K.M, i * 16); V1.setFromMatrixPosition(M4); K.ball[o] = V1.x; K.ball[o + 1] = V1.y; K.ball[o + 2] = V1.z; K.ball[o + 3] = M4.getMaxScaleOnAxis() * (K.r * 1.25 + 8 * (a.apart || 0));
    put4(A.iA, o, a.open, a.charge, a.spin, a.clock); put4(A.iB, o, a.flash, a.crack, e.elite ? 1 : 0, e.seed); put4(A.iC, o, a.swx, a.swz, a.apart, a.form); V1.copy(e.vel).applyQuaternion(Qi.copy(e.quat).invert()); put4(A.iD, o, V1.x, V1.y, V1.z, a.dim);
  }
  darkness(p, r, power, seed) { if (this.nd >= 40 || power < .02) return; const i = this.nd++; this.darkA.setXYZW(i, p.x, p.y, p.z, r); this.darkB.setXY(i, seed, power); }
  // style 0 strung thread, 1 aim line (seed = how solid 0..1), 2 lance
  thread(a, b, w, col, k, style, { grow = 1, sag = 0, seed = 0, sway = 0 } = {}) { if (this.nt >= this.TC) return; const i = this.nt++; this.tA.setXYZW(i, a.x, a.y, a.z, grow); this.tB.setXYZW(i, b.x, b.y, b.z, sag); this.tK.setXYZW(i, col.r * k, col.g * k, col.b * k, style); this.tF.setXYZ(i, w, seed, sway); }
  // style 0 halo, 1 noticed, 2 charging, 3 locked. t runs 0..1, off = metres pulled toward the eye
  glint(p, size, col, k, style, t = 0, off = 1, seed = 0) { if (this.ng >= this.GC || k <= .001) return; const i = this.ng++; this.gA.setXYZW(i, p.x, p.y, p.z, size); this.gK.setXYZW(i, col.r * k, col.g * k, col.b * k, style); this.gH.setXYZ(i, t, seed, off); }
  end() {
    const f = (m, n, ...at) => { m.count = n; m.visible = n > 0; if (n) for (const a of at) a.needsUpdate = true; }; f(this.dark, this.nd, this.darkA, this.darkB); f(this.threads, this.nt, this.tA, this.tB, this.tK, this.tF); f(this.glints, this.ng, this.gA, this.gK, this.gH);
  }
  // Before each drawn frame: of the bodies queued, send the ones the camera can see
  cull() {
    for (const K of this.sets) {
      const m = K.solid, b = K.ball, D = m.instanceMatrix.array; let n = 0; for (let i = 0; i < K.n; i++) { const o = i * 4; V1.set(b[o], b[o + 1], b[o + 2]); if (!inView(V1, b[o + 3])) continue; for (let j = 0; j < 16; j++) D[n * 16 + j] = K.M[i * 16 + j]; for (const k of FACTS) { const s = K.S[k], d = K.A[k].array; for (let j = 0; j < 4; j++) d[n * 4 + j] = s[o + j]; } n++; }
      m.count = n; m.visible = n > 0; if (K.clear) { K.clear.count = n; K.clear.visible = n > 0; } if (n) { m.instanceMatrix.needsUpdate = true; for (const k of FACTS) K.A[k].needsUpdate = true; }
    }
  }
  clear() { this.begin(); this.end(); }
}

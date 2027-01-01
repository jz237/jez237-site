// Rock. Twelve surface kinds are baked on the graphics card at start-up into two texture arrays, then blended by slope, noise and damage.
// Baked channels: A = height, tint, cavity, mineral vein; B = normal xy, roughness.
import * as THREE from '../../vendor/three.module.min.js';
import { LOOK, DEEP_GLSL } from '../world/deep/index.js';
import { COMMON, FULLVERT } from './glsl.js';
export const MATS = ['strata', 'geodeskin', 'crystalcut', 'moss', 'basalt', 'ash', 'ice', 'obsidian', 'pale', 'snow', 'filigree', 'gold'];
const BAKE = /* glsl */`${COMMON}
in vec2 vUv; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; uniform float uKind,uSize;
vec2 md(vec2 p,float n){return mod(p,n);} vec2 md(vec2 p,vec2 n){return mod(p,n);}
// value noise that repeats after n cells: every bake must close on itself both ways, or the walls show square seams
float n2(vec2 p,vec2 n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);float s=uKind*17.3;return mix(mix(h12(md(i,n)+s),h12(md(i+vec2(1,0),n)+s),f.x),mix(h12(md(i+vec2(0,1),n)+s),h12(md(i+vec2(1,1),n)+s),f.x),f.y);}
float n2(vec2 p,float n){return n2(p,vec2(n));}
float fb(vec2 u,float n,int o){float a=.5,s=0.;for(int i=0;i<o;i++){s+=a*n2(u*n,n);n*=2.;a*=.52;}return s;}
float rg(vec2 u,float n,int o){float a=.5,s=0.;for(int i=0;i<o;i++){float v=1.-abs(n2(u*n,n)*2.-1.);s+=a*v*v;n*=2.;a*=.5;}return s;}
// tiling cells: x = true distance to the nearest border, y = random id, zw = offset to the cell's heart
vec4 cel(vec2 u,float n){vec2 p=u*n,i=floor(p),f=fract(p),mg=vec2(0),mr=vec2(0);float m=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),c=md(i+g,n)+uKind*7.1;vec2 r=g+vec2(h12(c),h12(c+31.7))-f;float d=dot(r,r);if(d<m){m=d;mr=r;mg=g;id=h12(c+77.);}}
 float e=9.;for(int y=-2;y<3;y++)for(int x=-2;x<3;x++){vec2 g=mg+vec2(x,y),c=md(i+g,n)+uKind*7.1;vec2 r=g+vec2(h12(c),h12(c+31.7))-f;vec2 q=r-mr;if(dot(q,q)>1e-5)e=min(e,dot(.5*(mr+r),normalize(q)));}return vec4(e,id,mr);}
// a fracture that opens and closes along its length, so no net of lines ever closes up
float crk(vec2 u,float n,float w,float cover){vec4 c=cel(u,n);float M=floor(n*1.7),k=n2(u*M+3.,M);float t=w*smoothstep(1.-cover,1.,k+.12);return t<=.001?0.:smoothstep(t,t*.15,c.x);}
// lens-shaped pods of crystal lying along the bedding, tapering to nothing: they never join up, so they read as mineral and not as lightning
float vein(vec2 u,float w){vec2 q=u+vec2(n2(u*4.,4.),n2(u*4.+2.,4.))*.09+vec2(n2(u*18.,18.),n2(u*18.+7.,18.))*.012;float v=0.;for(float k=0.;k<2.;k++){vec2 n=k<.5?vec2(2.,7.):vec2(5.,19.),p=q*n+k*.37,i=floor(p);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 c=mod(i+vec2(x,y),n)+k*19.+uKind*3.;vec3 r=vec3(h12(c),h12(c+31.7),h12(c+77.));vec2 d=i+vec2(x,y)+.2+.6*r.xy-p;d.y+=d.x*(r.z-.5)*1.1;float L=.30+.5*r.x,t=d.x/L;float w2=(.07+.20*r.y)*sat(1.-t*t);if(w2>.002)v=max(v,(1.-.35*k)*smoothstep(w2,w2*.1,abs(d.y))*step(.52+.14*k,r.z));}}return sat(v*(.55+.7*w));}
// height, tint mix, cavity, rough
vec4 mat(vec2 u){float w=fb(u,4.,5);
 if(uKind<.5){vec2 q=u+vec2(fb(u,3.,4),w)*.09;float y=q.y*13.+n2(q*3.,3.)*1.6;y=q.y*13.;float id=floor(y),f=fract(y);float s=h11(mod(id,13.)+3.),s2=h11(mod(id+1.,13.)+3.);float led=mix(s,s2,smoothstep(.72,1.,f));float gr=fb(u,16.,5);float h=led*.55+gr*.42+w*.2-.10*smoothstep(.12,0.,abs(f-.86))-.16*crk(u+w*.05,3.,.045,.34);return vec4(h,led*.45+w*.6,sat(h*1.1+.15),.86-.25*led);}
 if(uKind<1.5){vec4 a=cel(u+w*.03,8.),b=cel(u+a.y*.2,21.);float da=dot(a.zw,a.zw),db=dot(b.zw,b.zw);float h=sqrt(sat(1.-da*1.5))*.62+sqrt(sat(1.-db*1.6))*.30+w*.12;return vec4(h,a.y*.45+b.y*.25+.2*w,smoothstep(.15,.75,h),.24+.35*b.y);}
 if(uKind<2.5){vec4 a=cel(u+w*.02,5.),b=cel(u+.37,12.);vec2 d=normalize(vec2(h11(a.y*91.),h11(a.y*37.))-.5+1e-3),e=normalize(vec2(h11(b.y*91.),h11(b.y*37.))-.5+1e-3);float h=.5+dot(a.zw,d)*.42+dot(b.zw,e)*.16*step(.35,b.y);return vec4(h,b.y*.5+a.y*.5,.55+.45*smoothstep(0.,.05,a.x),.08+.16*b.y);}
 if(uKind<3.5){vec4 c=cel(u+w*.03,20.);float t=n2(u*70.,70.)*.35+n2(u*36.,36.)*.35;float cl=sqrt(sat(1.-dot(c.zw,c.zw)*1.3));float h=cl*.45+t*.5+fb(u,6.,3)*.25;return vec4(h,fb(u,5.,4)*1.1-.1+.2*c.y,smoothstep(.1,.8,h),.93-.12*w);}
 if(uKind<4.5){float gr=fb(u,20.,4);vec4 v=cel(u+w*.01,26.);float pit=smoothstep(.34,.12,length(v.zw))*step(.72,v.y);float c=crk(u+w*.05,4.,.09,.62),d=crk(u+w*.03+.4,11.,.07,.42);float h=.35+gr*.45+w*.35-c*.45-d*.2-pit*.35;return vec4(h,w*.7+gr*.4,sat(1.-c*.8-d*.45-pit*.7),.70+.22*gr-.1*c);}
 if(uKind<5.5){float dune=n2(vec2(u.x*3.+w*2.,u.y*17.+w*3.),vec2(3.,17.));float h=fb(u,8.,5)*.6+n2(u*80.,80.)*.16+dune*.22;return vec4(h,h*.9+.1*dune,.6+.4*h,.97);}
 if(uKind<6.5){vec4 s=cel(u+w*.05,7.);float cup=dot(s.zw,s.zw);float f=crk(u+w*.16,3.,.035,.55)+.5*crk(u+w*.1+.3,7.,.03,.45);vec4 b=cel(u,34.);float bub=smoothstep(.22,.08,length(b.zw))*step(.80,b.y);float cl=fb(u+w*.1,3.,4);return vec4(.35+cup*.33+cl*.3-f*.12,cl*.75+f*.5+bub*.35,1.-.18*f,.07+.22*smoothstep(.4,.75,cl)+.25*sat(f));}
 if(uKind<7.5){vec4 a=cel(u+w*.16+n2(u*9.,9.)*.012,4.);float ed=smoothstep(.0,.13,a.x);vec2 d=normalize(vec2(h11(a.y*91.),h11(a.y*37.))-.5+1e-3);float l=length(a.zw-d*.6);float h=.45+(dot(a.zw,d)*.30+l*l*.18-.10)*ed+.012*sin(l*26.)*smoothstep(.9,.2,l)+fb(u,9.,3)*.05;return vec4(h,a.y*.5+w*.3,.82+.18*smoothstep(0.,.05,a.x),.05+.12*a.y+.10*smoothstep(.5,.7,w));}
 if(uKind<8.5){float dr=n2(vec2(u.x*22.+w*3.,u.y*3.+w),vec2(22.,3.))*.5+n2(vec2(u.x*48.+w*4.,u.y*5.),vec2(48.,5.))*.22;float fold=n2(vec2(u.x*9.+w*4.,u.y*2.+w),vec2(9.,2.));float t=fract(u.y*5.+n2(u*vec2(6.,3.),vec2(6.,3.))*2.5+w*2.);float lip=smoothstep(.0,.8,t)*smoothstep(1.,.85,t)*smoothstep(.45,.7,n2(u*5.+2.,5.));float h=dr*.7+fold*.45+fb(u,8.,4)*.25+.10*lip;return vec4(h,fold*.55+.45*w,smoothstep(.10,.8,h),.38+.25*dr);}
 if(uKind<9.5){float dune=n2(vec2(u.x*4.+w*2.,u.y*11.+w*4.),vec2(4.,11.));float h=fb(u,4.,5)*.7+dune*.22+n2(u*90.,90.)*.06;return vec4(h,.55+.4*h,.85+.15*h,.62+.25*n2(u*110.,110.));}
 if(uKind<10.5){vec2 q=u+vec2(n2(u*6.,6.),n2(u*6.+3.,6.))*.07;vec4 a=cel(q,4.);float k=n2(u*9.,9.);float t=.018+.05*k*k;float g=smoothstep(t,t*.55,a.x);float b2=cel(q+.27,9.).x;g=max(g,smoothstep(.030,.012,b2)*smoothstep(.55,.62,n2(u*4.+9.,4.)));vec4 fl=cel(u,40.);g=max(g,smoothstep(.20,.12,length(fl.zw))*step(.93,fl.y));vec2 d=normalize(vec2(h11(a.y*91.),h11(a.y*37.))-.5+1e-3);float h=.4+dot(a.zw,d)*.18+g*.16+fb(u,10.,3)*.06;return vec4(h,g,.7+.3*g,mix(.07+.1*a.y,.20,g));}
 vec4 v=cel(u+w*.03,9.);float h=dot(v.zw,v.zw)*.42+rg(u+w*.05,5.,3)*.35+fb(u,22.,3)*.12;return vec4(h,.35+w*.6,.7+.3*smoothstep(0.,.08,v.x),.18+.22*w);}
void main(){vec2 u=vUv;float e=1./uSize;vec4 m=mat(fract(u));float hx=mat(fract(u+vec2(e,0))).x-m.x,hy=mat(fract(u+vec2(0,e))).x-m.x;vec2 n=clamp(-vec2(hx,hy)*uSize*.055,-1.,1.);o0=vec4(sat(m.x),sat(m.y),sat(m.z),vein(fract(u),sat(m.x)));o1=vec4(n*.5+.5,sat(m.w),1.);}`;
// The ground at a slant: eight looks along it are seen on high, four are enough where the picture is coarser
export const reachOf = quality => quality === 'low' || quality === 'medium' ? 4 : 8;
export function bakeMaterials(renderer, size, reach = 8) {
  const rt = new THREE.WebGLArrayRenderTarget(size, size, MATS.length, { count: 2, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, type: THREE.UnsignedByteType });
  for (const t of rt.textures) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.wrapR = THREE.ClampToEdgeWrapping; t.anisotropy = Math.max(1, Math.min(reach, renderer.capabilities.getMaxAnisotropy())); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; }
  const mat = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: BAKE, uniforms: { uKind: { value: 0 }, uSize: { value: size } }, depthTest: false, depthWrite: false });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3)); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); const cam = new THREE.Camera();
  for (let i = 0; i < MATS.length; i++) { mat.uniforms.uKind.value = i; renderer.setRenderTarget(rt, i); renderer.render(s, cam); } renderer.setRenderTarget(null); mat.dispose(); g.dispose(); return rt;
}
export function terrainMaterial(gfx) {
  const m = gfx.gMaterial({
    name: 'terrain', attributes: 'in vec4 aData;', varyings: 'vec4 vDat;float vNew;', vertex: 'vDat=aData;vNew=step(.4,aData.y)*step(aData.y,.6);', uniformsGLSL: 'uniform sampler2DArray tMatA,tMatB; uniform vec3 uKinds,uRockA,uRockB,uRockC,uCut; uniform vec4 uCover,uScars[24]; uniform vec2 uScarT[24]; uniform int uScarN; uniform float uVein; uniform vec4 uLiquid,uLampPos,uLampDir; uniform vec3 uLampCol; uniform vec4 uTide; uniform sampler2D tRooms; uniform vec4 uTurnA,uTurnB; uniform vec3 uTurnC;',
    uniforms: { tMatA: null, tMatB: null, uKinds: new THREE.Vector3(), uRockA: new THREE.Color(), uRockB: new THREE.Color(), uRockC: new THREE.Color(), uCover: new THREE.Vector4(), uCut: new THREE.Color(), uScars: { value: Array.from({ length: 24 }, () => new THREE.Vector4()) }, uScarT: { value: Array.from({ length: 24 }, () => new THREE.Vector2()) }, uScarN: 0, uVein: 1, uLiquid: gfx.U.uLiquid, uLampPos: gfx.U.uLampPos, uLampDir: gfx.U.uLampDir, uLampCol: gfx.U.uLampCol, uTide: gfx.U.uTide, tRooms: null, uTurnA: new THREE.Vector4(), uTurnB: new THREE.Vector4(-1, 0, 1, 0), uTurnC: new THREE.Color(0, 0, 0) },
    head: /* glsl */`
#if ROOMS==1
// Rooms with a character: every vertex knows its room (vDat.w) and how much it belongs to it (vDat.z), so a pixel only ever looks up one. From here on the old names mean the
// blended values, which is why the rest of this shader, and every hollow's own surface, need not know about rooms.
vec3 zKinds,zRockA,zRockB,zRockC,zCut,zGlow,zGlow2;vec4 zCover,zMore=vec4(1.,1.,1.,0.);float zVein,zBand=9.,zW=0.,zTurn=99.;
void roomIn(vec3 p){zKinds=uKinds;zRockA=uRockA;zRockB=uRockB;zRockC=uRockC;zCut=uCut;zGlow=uGlow;zGlow2=uGlow2;zCover=uCover;zVein=uVein;float w=vDat.z;if(w<.02)return;
 int z=int(vDat.w*255.+.5);if(w<.98)w=sat(w+(vnoise(p*.34)-.5)*2.6*w*(1.-w)*2.);w=smoothstep(.12,.88,w);zW=w;
 // a room whose season is turning (twists/year-engine.js): behind the front it is what its row says, ahead of it what the last row remembers. uTurnA: where from, how far. uTurnB: which room, first angle, way round, 1 = the hand of a clock
 if(z==int(uTurnB.x)){vec3 q=p-uTurnA.xyz;zTurn=(uTurnB.w>.5?(uTurnA.w-mod((atan(q.z,q.x)-uTurnB.y)*uTurnB.z,6.28318))*max(length(q.xz),6.):uTurnA.w-length(q))+(vnoise(p*.33)-.5)*6.+(vnoise(p*2.1)-.5)*1.6;if(zTurn<0.)z=textureSize(tRooms,0).y-1;}
 vec4 a=texelFetch(tRooms,ivec2(0,z),0),b=texelFetch(tRooms,ivec2(1,z),0),c=texelFetch(tRooms,ivec2(2,z),0),d=texelFetch(tRooms,ivec2(3,z),0),g=texelFetch(tRooms,ivec2(5,z),0),h=texelFetch(tRooms,ivec2(6,z),0);
 zRockA=mix(uRockA,a.rgb,w);zRockB=mix(uRockB,b.rgb,w);zRockC=mix(uRockC,c.rgb,w);if(w>.5)zKinds=vec3(a.a,b.a,c.a);zCut=mix(uCut,d.rgb,w);zVein=mix(uVein,d.a,w);zCover=mix(uCover,texelFetch(tRooms,ivec2(4,z),0),w);zGlow=mix(uGlow,g.rgb,w);zGlow2=mix(uGlow2,h.rgb,w);zMore=mix(zMore,texelFetch(tRooms,ivec2(7,z),0),w);zBand=h.a;}
#define uKinds zKinds
#define uRockA zRockA
#define uRockB zRockB
#define uRockC zRockC
#define uCut zCut
#define uGlow zGlow
#define uGlow2 zGlow2
#define uCover zCover
#define uVein zVein
#endif
void tri(vec3 p,vec3 n,vec3 w,float k,float sc,out vec4 A,out vec3 N,out float R){
 p*=sc; vec4 ax=vec4(0.),ay=ax,az=ax,bx=ax,by=ax,bz=ax; vec3 on=step(.02,w); if(on.x>0.){ax=texture(tMatA,vec3(p.zy,k));bx=texture(tMatB,vec3(p.zy,k));} if(on.y>0.){ay=texture(tMatA,vec3(p.xz,k));by=texture(tMatB,vec3(p.xz,k));} if(on.z>0.){az=texture(tMatA,vec3(p.xy,k));bz=texture(tMatB,vec3(p.xy,k));}
 vec3 q=w*on*(vec3(ax.r,ay.r,az.r)+.25); q=pow(q,vec3(2.)); q/=q.x+q.y+q.z+1e-5; A=ax*q.x+ay*q.y+az*q.z; vec2 tx=bx.xy*2.-1.,ty=by.xy*2.-1.,tz=bz.xy*2.-1.;
 N=vec3(0.,tx.y,tx.x)*q.x+vec3(ty.x,0.,ty.y)*q.y+vec3(tz.x,tz.y,0.)*q.z; R=dot(vec3(bx.z,by.z,bz.z),q); }
// Tiny mirrors set in the rock that wink as you move. Cells live in world space, so they stay put.
float glint(vec3 p,vec3 n,vec3 V,float k,float dens){vec3 q=p*k,i=floor(q),f=fract(q)-.5;vec3 r=h33(i);if(r.x>dens)return 0.;vec3 o=(h33(i+7.7)-.5)*.6;float d=length(f-o);vec3 m=normalize(n*.9+(h33(i+3.1)-.5)*1.5);return smoothstep(.30,.0,d)*pow(sat(dot(m,V)),70.)*(.4+r.y);}`,
    surface: /* glsl */`
vec3 n=normalize(vNrm),p=vPos;
#if ROOMS==1
roomIn(p);
#endif
vec3 w=pow(abs(n),vec3(5.)); w/=w.x+w.y+w.z; float big=vfbm(p*.045),mid=vnoise(p*.21),open=vDat.x;
vec4 A,A2,M; vec3 N,N2,MN; float R,R2,MR; float grown=smoothstep(.66,.90,vNew); /* told apart at the corners: a blast hole's edge also passes through the middle value */ float cut=smoothstep(.15,.6,vDat.y)*(1.-grown);
tri(p,n,w,uKinds.x,.021,M,MN,MR); // the same rock at the scale of a room: great slabs and stains
float up=smoothstep(.35,.85,n.y+(big-.5)*.8+(M.r-.5)*.4);
tri(p,n,w,uKinds.x,.085,A,N,R); float m0=(up*1.5-.80)+(big-.47)*1.6+(mid-.5)*.4,m=0.;if(m0+(1.-A.r)*.8>-.10){tri(p,n,w,uKinds.y,.13,A2,N2,R2);m=smoothstep(-.10,.14,(A2.r-A.r)*.8+m0);A=mix(A,A2,m);N=mix(N,N2,m);R=mix(R,R2,m);} float far=smoothstep(60.,10.,vDepth);
if(cut>.01){tri(p,n,w,uKinds.z,.17,A2,N2,R2);float c=smoothstep(.3,.7,cut+(A2.r-.5)*.5);A=mix(A,A2,c);N=mix(N,N2,c);R=mix(R,R2,c);cut=c;}
s.normal=normalize(n+N*(.9+1.0*far)+MN*1.15);
// colour: two rock tones, then a third that stains it in broad bands, then grime in the closed corners
vec3 al=mix(uRockA,uRockB,sat(A.g*.8+(big-.42)*1.5+(M.g-.5)*.5)); float stain=smoothstep(.48,.66,vnoise(p*vec3(.031,.052,.031)+41.)+(M.g-.5)*.45+(A.g-.5)*.12);
#if BIOME==0
 float t=big*7.+p.y*.045+M.r*1.2; float ag=.5+.5*sin(t*6.283); ag=smoothstep(.15,.9,ag)*(.55+.45*sin(t*31.+A.r*2.)); stain=max(stain*.55,ag*smoothstep(.45,.65,vnoise(p*.026+3.)));
#endif

#if ROOMS==1
 stain=mix(stain,smoothstep(.40,.60,.5+.5*sin((p.y+(big-.5)*9.+(M.r-.5)*1.5)*6.283/zBand)),zMore.w); // bold bands of the third rock
#endif
al=mix(al,uRockC*(.55+.7*A.g),stain*.8*(1.-cut)); al=mix(al,uCut*(.35+.65*A.g),cut*.85);
float cav=mix(.40,1.,A.b); al*=cav*cav*(.45+.95*M.r)*(.62+.76*A.r)*mix(.55,1.1,smoothstep(.1,.75,open));
s.metal=0.; s.sss=0.; s.rough=R; float glit=0.;
// what settles on upward faces: dust, moss, ash, snow
float cov=smoothstep(.42,.78,n.y+s.normal.y*.35+(A.r-.5)*.5+(mid-.5)*.5-.12)*uCover.w*(1.-cut); s.normal=normalize(mix(s.normal,n,cov*.55)); al=mix(al,uCover.rgb*(.7+.5*A.r),cov); s.rough=mix(s.rough,.92,cov);
#if ROOMS==1
 Surface sR=s; vec3 alR=al;
#endif
#if BIOME==0
 glit=.30+.5*m;
#endif
#if BIOME==1
 float bio=smoothstep(.60,.78,vnoise(p*.11+5.))*smoothstep(.45,.75,A.r)*m; s.emissive+=uGlow*bio*.05*(.6+.4*sin(uTime*.7+p.x*.2)); s.sss=.25*m;
#endif
#if BIOME==2
 float soot=smoothstep(.55,.2,A.b); s.emissive+=vec3(1.,.20,.03)*soot*soot*smoothstep(26.,-4.,p.y-uLiquid.x)*.55*(.55+.45*vnoise(p*.35-vec3(0.,uTime*.25,0.)))*step(-900.,uLiquid.x);
#endif
#if BIOME==3
 // light sinks into the ice and comes back blue; a second, deeper layer slides under the first
 vec3 rd=refract(-V,s.normal,.76); vec3 dp=p+rd*2.6; float dn=vnoise(dp*.55)*.6+vnoise(dp*1.7)*.4; float lay=smoothstep(.56,.78,dn); float ice=1.-max(cov,m*.75);
 al=mix(al,al*vec3(.30,.62,.92),ice*.7); al+=vec3(.25,.36,.42)*lay*.35*ice; s.emissive+=giAt(p+n*3.)*vec3(.10,.30,.46)*(.35+.9*lay)*ice*pow(sat(dot(V,n)),1.5); s.sss=.6*ice+.35*cov; s.rough=mix(s.rough,.10+.25*A.r,ice*.7); glit=.25+1.2*cov;
#endif
#if BIOME==4
 float fil=smoothstep(.45,.70,A.g)*m*(1.-cut)*smoothstep(.50,.66,vnoise(p*.05+11.)+(M.r-.5)*.3)*step(9.5,uKinds.y); s.metal=max(fil,cut*.92); al=mix(al,vec3(1.,.66,.26)*(.7+.4*A.r),fil); s.rough=mix(s.rough,.22,fil); glit=.10;
#endif
${DEEP_GLSL}
#if ROOMS==1
 if(zMore.x<.99){float k=zMore.x; al=mix(alR,al,k);s.metal=mix(sR.metal,s.metal,k);s.rough=mix(sR.rough,s.rough,k);s.sss=mix(sR.sss,s.sss,k);s.emissive=mix(sR.emissive,s.emissive,k);s.normal=normalize(mix(sR.normal,s.normal,k));} glit*=zMore.y;
#endif
// water runs down the walls in streaks and pools in the hollows
#if BIOME!=2
float run0=vnoise(vec3(p.x*.55,p.y*.045,p.z*.55)+big*2.),wet=smoothstep(.56,.72,run0+(A.b-.5)*-.12)*smoothstep(.75,.2,abs(n.y))*smoothstep(.45,.62,vnoise(p*.05+9.)); wet=max(wet,smoothstep(.55,.72,vnoise(p*.07+19.))*smoothstep(.1,.6,n.y)*(1.-cov)*.9);
#if BIOME==1
 wet=max(wet,smoothstep(5.,-1.,p.y-uLiquid.x)); float tide=smoothstep(1.6,.0,abs(p.y-uLiquid.x-1.2-A.r*1.2)); al=mix(al,uRockC*.6,tide*.6);
#endif

#if ROOMS==1
 wet=min(1.,wet*zMore.z);
#endif
 s.rough=mix(s.rough,.07+.10*A.r,wet*.85); s.normal=normalize(mix(s.normal,n,wet*.35)); al*=1.-.40*wet;
#endif
s.albedo=al; s.rough=clamp(s.rough,.05,1.);
// mineral veins: milky bands in the stone, with light only where the vein runs deep. It travels, and swells with the music.
float reg=smoothstep(.46,.72,vnoise(p*.03+20.)+(M.r-.5)*.10)*uVein*(1.-cut)*(1.-cov*.8); if(reg>.003){vec3 vc=mix(uGlow,uGlow2,smoothstep(.45,.6,vnoise(p*.018))); float band=M.a*reg,thr=A.a*reg; float wv=pow(.5+.5*sin(dot(p,vec3(.06,.09,.07))-uTime*.8),4.);
 s.albedo=mix(s.albedo,mix(vec3(.55),vc,.45)*(.35+.5*A.g),sat(band*.7+thr*.5)); s.rough=mix(s.rough,.22,sat(band+thr)); s.sss=max(s.sss,band*.6);
 float core=thr*thr*(.35+.65*A.r); s.emissive+=vc*(core*(.10+.55*wv+(.25+.9*wv)*uBeat)+band*A.b*A.b*(.035+.12*wv+.12*uBeat));}
if(vDepth<42.&&glit>0.){vec3 l=uLampPos.xyz-p;float ld=length(l),c=dot(l/ld,-uLampDir.xyz);float li=smoothstep(uLampDir.w,1.,c)*dot(uLampCol,vec3(.33))/(ld*ld*.6+70.)*.35+dot(giAt(p),vec3(.5));float g=glint(p,s.normal,V,5.,.30)+glint(p+3.3,s.normal,V,11.,.24)*.7; s.emissive+=mix(vec3(1.),mix(uGlow,uGlow2,mid),.35)*g*glit*li*7.*smoothstep(42.,14.,vDepth);}
// crystal that has only just grown: clear, faceted, and lit from the root
if(grown>.01){vec3 gn=normalize(cross(dFdx(p),dFdy(p)));if(dot(gn,V)<0.)gn=-gn; vec3 gc=mix(uGlow,uGlow2,smoothstep(.3,.7,vnoise(p*.05+4.))); float gf=pow(1.-sat(dot(gn,V)),2.5),gv=smoothstep(.55,.8,vnoise((p+refract(-V,gn,.7)*1.8)*.7));
 s.normal=normalize(mix(s.normal,gn+.25*N,grown*.85)); s.albedo=mix(s.albedo,gc*.45+.05,grown); s.rough=mix(s.rough,.10,grown); s.sss=max(s.sss,.8*grown); s.emissive+=gc*grown*(.10+1.1*gf+1.3*gv*gv)*(.6+1.1*uBeat);}
// the tide: rock it has reached is on its way to becoming light
if(uTide.w>0.){float td=distance(p,uTide.xyz)-uTide.w+(vnoise(p*.14+uTime*.4)-.5)*18.; if(td<40.){float c1=1.-abs(vnoise(p*.19+(A.g-.5)*.5)*2.-1.),c2=1.-abs(vnoise(p*.55+7.+(A.r-.5)*.6)*2.-1.); float near=smoothstep(38.,0.,td),hot=smoothstep(8.,-14.,td); float ck=smoothstep(.985-.10*near,1.,c1)+.6*smoothstep(.99-.12*near*near,1.,c2)*near;
 vec3 ember=mix(vec3(1.,.16,.02),vec3(1.,.55,.16),near); s.emissive+=ember*ck*(.5+4.5*near*near)*(.75+.25*sin(uTime*7.+p.y*.6)); s.emissive+=mix(vec3(1.,.42,.10),vec3(1.,.86,.62),hot)*hot*hot*5.; s.albedo*=1.-.75*near*(1.-hot);}}
#if ROOMS==1
if(abs(zTurn)<9.)s.emissive+=uTurnC*zW*(exp(-zTurn*zTurn*1.6)*.9+.16*exp(-abs(zTurn)*.55))*(.4+.9*A.r);
#endif
// rock that has just been blasted glows and cools
if(uScarN>0){float heat=0.;for(int i=0;i<uScarN;i++){vec4 c=uScars[i];float a=uTime-uScarT[i].x;if(a>14.)continue;float d=distance(p,c.xyz)-c.w;heat+=uScarT[i].y*exp(-a*.42)*smoothstep(1.7,-.6,abs(d)-.4)*(.5+A.r);}
 heat*=.55+.9*vnoise(p*1.7+uTime*.15); s.emissive+=blackbody(min(heat,1.05))*1.5*(.35+A.r); s.albedo*=1.-.6*sat(heat);}
`, defines: { BIOME: 0, ROOMS: 0 }
  });
  m.uniforms.tMatA.value = gfx.baked.textures[0]; m.uniforms.tMatB.value = gfx.baked.textures[1]; return m;
}
export function setBiome(m, level) {
  const P = level.palette, u = m.uniforms; u.uKinds.value.set(...P.mats.map(k => MATS.indexOf(k))); u.uRockA.value.setRGB(...P.rockA); u.uRockB.value.setRGB(...P.rockB); u.uRockC.value.setRGB(...(P.rockC || P.rockB)); u.uCover.value.set(...(P.cover || [0, 0, 0, 0])); u.uCut.value.setRGB(...P.cut); u.uVein.value = P.vein ?? 1;
  const b = { geode: 0, nave: 1, kiln: 2, rime: 3, heart: 4 }[level.sculpt] ?? LOOK[level.sculpt]?.biome ?? 0, rooms = level.zones?.some(z => z.look) ? 1 : 0; if (m.defines.BIOME !== b || m.defines.ROOMS !== rooms) { m.defines.BIOME = b; m.defines.ROOMS = rooms; m.needsUpdate = true; }
  u.tRooms.value?.dispose(); u.tRooms.value = rooms ? roomTexture(level.zones, P) : null;
}
// One row for each room: the palette it was given, and the hollow's own wherever it says nothing. own: how much of the hollow's special surface (agate, ice, moss...) is kept,
// glint: sparkle, wet: running water, bands: broad stripes of the third rock, one every `band` metres
export const lookOf = (z, P) => { const l = z.look || {}; return { rockA: P.rockA, rockB: P.rockB, rockC: P.rockC || P.rockB, cover: P.cover || [0, 0, 0, 0], cut: P.cut, glow: P.glow, glow2: P.glow2, vein: P.vein ?? 1, mats: P.mats, own: 1, glint: 1, wet: 1, bands: 0, band: 9, ...l }; };
function roomTexture(zones, P) {
  const d = new Float32Array(8 * 4 * (zones.length + 1)); zones.forEach((z, i) => { const l = lookOf(z, P), k = l.mats.map(q => Math.max(0, MATS.indexOf(q))), o = i * 32; d.set([...l.rockA, k[0], ...l.rockB, k[1], ...l.rockC, k[2], ...l.cut, l.vein, ...l.cover, ...l.glow, 0, ...l.glow2, l.band, l.own, l.glint, l.wet, l.bands], o); });
  const t = new THREE.DataTexture(d, 8, zones.length + 1, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return t;
}

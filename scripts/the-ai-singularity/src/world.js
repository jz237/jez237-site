// The road and everything that grows, stands or falls beside it.
import * as THREE from 'three';
import { U, mat, v2, v3, v4, rng } from './common.js';

export const WRAP = 16384;                   // the roadside repeats after 16 km; the signs never do
const u = value => ({ value });
export const W = {
  uTex: u(0), uOpen: u(v2(1e5, 1e5)),        // road ahead of this z has no trees (left, right)
  uDensity: u(1), uCliff: u(0), uLines: u(1), uDirt: u(0), uRefl: u(null), uReflOn: u(1), uSnow: u(0), uPoleZ: u(1e5), uClearX: u(v4(12, 19, 26, 17)), uPole: u(1), uPuddle: u(1), uRoadEnd: u(v2(1e5, -1e5)), uDeep: u(0), uTown: u(v2(1e5, -1e5))
};
const GH = /* glsl */`
#ifndef GHS
#define GHS
#endif
uniform vec2 uOpen;uniform float uDensity,uCliff;
float gh(float x,float d){float a=abs(x)-4.05;float n=vn(vec2(x*.11,mod(d,4096.)*.11));float m=vn(vec2(x*.018+9.,mod(d,4096.)*.014));
 float h=-.42*smoothstep(.1,2.2,a)*(1.-smoothstep(3.2,7.5,a))+(n-.4)*.55*smoothstep(2.,9.,a)+smoothstep(8.,60.,a)*(m*5.-1.2)*(1.-.75*smoothstep(70.,240.,a))+smoothstep(90.,560.,a)*(9.*vn(vec2(x*.0052+3.,mod(d,4096.)*.00390625)));
 h+=.05*(vn(vec2(x*1.7,mod(d,4096.)*1.7))-.5)*smoothstep(0.,1.,a);
 if(uCliff>0.&&x<0.){float e0=-x-10.2,e=e0-5.*(vn(vec2(d*.0625,4.))-.5)-1.8*(vn(vec2(d*.21,7.))-.5);vec2 q=vec2(x,d)+vec2(vn(vec2(x,d)*.05),vn(vec2(d,x)*.05+3.))*9.;float dp=smoothstep(1.,24.,e0);h-=uCliff*(smoothstep(0.,3.4,e)*2.6+max(e0,0.)*1.15+smoothstep(0.,30.,e0)*20.);float bh=smoothstep(-300.,-230.,uS-d)*smoothstep(260.,190.,uS-d)*smoothstep(260.,200.,e0);h+=uCliff*(1.-.86*bh)*(dp*((vn(q*vec2(.021,.023)+5.)-.5)*36.+(vn(q*vec2(.055,.05)+9.)-.5)*17.)+smoothstep(1.,12.,e0)*((vn(q*vec2(.13,.115)+2.)-.5)*7.+(1.-abs(2.*vn(q*vec2(.085,.075)+7.)-1.)-.5)*6.));h=mix(h,-smoothstep(-.5,3.5,e0)*5.6-max(e0,0.)*2.45+2.2*(vn(q*vec2(.21,.19))-.5)*smoothstep(2.,8.,e0),uCliff*bh*smoothstep(-.8,1.,e0));}
 if(uCliff>0.&&x>0.){float r1=1.-abs(2.*vn(vec2(x*.0090+2.,mod(d,4096.)*.0078125))-1.),r2=1.-abs(2.*vn(vec2(x*.031,mod(d,4096.)*.02734375+3.))-1.);float br=smoothstep(-330.,-240.,uS-d)*smoothstep(240.,170.,uS-d)*smoothstep(330.,250.,a);h+=uCliff*mix(smoothstep(8.,60.,a)*(12.+14.*r2)+smoothstep(30.,260.,a)*(20.+95.*r1*r1+26.*r2*r1)+smoothstep(6.,18.,a)*(n*5.)+smoothstep(20.,60.,a)*(n-.5)*4.,max(a-10.,0.)*.46+smoothstep(6.,18.,a)*n*3.+smoothstep(20.,90.,a)*((n-.5)*4.+(vn(vec2(x*.021,mod(d,4096.)*.0234375))-.5)*13.),br);}
 if(uCliff>0.)h-=uCliff*smoothstep(380.,560.,d-uS)*160.;
 if(uCliff>0.&&x>0.){float zz=uS-d;h=mix(h,.02,uCliff*smoothstep(2.,11.5,zz)*smoothstep(33.,24.,zz)*smoothstep(38.,15.,x));}
 if(uCliff>0.){float rt=x>0.?smoothstep(9.,46.,a):0.;float zc=uS-d-78.-rt*(24.+34.*vn(vec2(x*.045,1.3)))-5.*(vn(vec2(x*.16,8.))-.5)*smoothstep(4.,9.,a);h-=uCliff*smoothstep(33.5,41.+34.*rt,zc)*(18.+(3.-1.6*rt)*max(zc-34.,0.));}
 return h;}
`;
const id0 = (n, sp) => `float tot=${(WRAP / sp).toFixed(1)};float bi=floor(uS/${sp.toFixed(4)})${n};float gid=mod(bi+tot*4.,tot);float d=bi*${sp.toFixed(4)};`;

export function build(tex) {
  const g = new THREE.Group(); const uw = W; const out = { group: g };
  // ---------- road
  {
    const zs = []; for (let z = 70; z > -20; z -= .5) zs.push(z); for (let z = 20, k = .5; z < 1100; z += k, k *= 1.035) zs.push(-z);
    const xs = [-4.6, -4.2, -3.9, -3, -2, -1, 0, 1, 2, 3, 3.9, 4.2, 4.6]; const p = [], uv = [], ix = [];
    zs.forEach((z, i) => xs.forEach((x, j) => { p.push(x, 0, z); uv.push(x, z); if (i && j) { const a = i * xs.length + j; ix.push(a - xs.length - 1, a - xs.length, a - 1, a - xs.length, a, a - 1); } }));
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setIndex(ix);
    const m = mat({
      uniforms: { ...uw, tA: u(tex.asphalt.diff), tN: u(tex.asphalt.nor), tR: u(tex.asphalt.arm), tM: u(tex.mud.diff), uRes: U.uRes },
      uni: `uniform sampler2D tA,tN,tR,tM,uRefl;uniform vec2 uRes,uRoadEnd;uniform float uTex,uReflOn,uLines,uDirt,uPuddle,uSnow;`,
      vert: `P.y+=.05*(1.-(P.x*P.x)/16.)-.09*smoothstep(3.7,4.5,abs(P.x));`,
      fn: `
float ripple(vec2 p,out vec2 n){n=vec2(0.);for(int k=0;k<2;k++){vec2 q=p*(k==0?5.:8.3)+float(k)*3.7;vec2 i=floor(q);vec2 h=h22(i);float t=fract(uClock*(.7+h.x*.5)+h.y);vec2 f=fract(q)-.3-.4*h;float l=length(f);float w=sin((l-t*.42)*46.)*exp(-abs(l-t*.42)*24.)*(1.-t)*step(h.y,uRain);n+=f/max(l,.02)*w;}return 0.;}
float crackd(vec2 p){float c=1.;for(int k=0;k<2;k++){vec2 q=p*(k==0?vec2(.21,.17):vec2(.5,.33))+float(k)*17.;q+=vec2(fbm(q*2.1),fbm(q*2.1+5.))*.9;vec2 i=floor(q),f=fract(q);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){vec2 o=vec2(x,y);vec2 r=o+h22(i+o)-f;float e=dot(r,r);if(e<a){b=a;a=e;}else b=min(b,e);}c=min(c,(sqrt(b)-sqrt(a))/(k==0?1.:.6)+step(h21(i+3.),.62)*1.);}return c;}`,
      surf: `float x=vP.x,dd=uTex-vP.z;vec2 rp=vec2(x,dd);if(vP.z<uRoadEnd.y)discard;float dirt=max(uDirt,uRoadEnd.x<999.?(smoothstep(uRoadEnd.x-31.,uRoadEnd.x-7.,vP.z+7.*(fbm(rp*vec2(.45,.3))-.5))):0.);if(uRoadEnd.x<999.&&vP.z>uRoadEnd.x-27.){float k=smoothstep(uRoadEnd.x-27.,uRoadEnd.x+1.,vP.z);float w=mix(4.5,.55,k)+(vn(vec2(vP.z*.35,x>0.?1.:9.))-.5)*1.1*k+(vn(vec2(vP.z*1.7,x>0.?4.:14.))-.5)*.35;if(abs(x+.6*k)>w||k>=1.)discard;}
 float dist=length(vP-uCam);vec3 tt=vec3(1.,0.,0.);
 vec2 uv=rp/2.;vec3 a1=texture2D(tA,uv).rgb,arm=texture2D(tR,uv).xyz;vec2 uv2=rp.yx/7.13+.37;vec3 a2=texture2D(tA,uv2).rgb;
 vec3 al=a1*a1*mix(.8,1.25,a2.g*1.6);float ed=abs(x);
 vec3 nt=texture2D(tN,uv).xyz*2.-1.;vec2 slope=nt.xy*1.15;
 // extreme close-up: individual stones with their own faces
 float cl=smoothstep(3.2,.6,dist);if(cl>0.){vec2 q=rp*150.;vec2 i=floor(q),f=fract(q);float md=9.;vec2 mi=vec2(0.),mr=vec2(0.);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){vec2 o=vec2(a,b);vec2 h=h22(i+o);vec2 r=o+h-f;float e=dot(r,r);if(e<md){md=e;mi=i+o;mr=r;}}float hh=h21(mi+.7);slope+=((h22(mi+4.)-.5)*1.1+mr*.9)*cl*.55;al*=mix(1.,.55+1.1*hh,cl*.7);al+=cl*.05*step(.93,hh);}
 float macro=fbm(rp*vec2(.55,.16));float track=exp(-pow((abs(abs(x)-1.75)-.76)/.34,2.));
 al*=mix(1.,.82,track)*(.78+.5*macro);
 float patch_=step(.80,h21(floor(rp*vec2(.52,.19)+vec2(.5,0.))))*step(ed,3.4);al*=1.-.28*patch_;
 float ck=crackd(rp+macro);float seal=smoothstep(.050,.032,ck)*step(ed,3.9);float hair=smoothstep(.014,.003,crackd(rp*2.7+31.));al=mix(al,vec3(.011),seal*.80);al*=1.-.65*hair;slope*=1.-.8*seal;
 // paint: thick, chipped, beaded
 float px=max(fwidth(x),.002);float yl=0.;{float c=abs(ed-.105);yl=smoothstep(.055+px,.055-px,c);}float wl=smoothstep(.055+px,.055-px,abs(ed-3.48));
 float chip=smoothstep(.30,.52,texture2D(tA,rp*.9+.13).g*.9+fbm(rp*vec2(7.,3.))*.5-.22-track*.05);yl*=chip*uLines*(1.-smoothstep(.0,.45,dirt-uDirt));wl*=chip*uLines*(1.-smoothstep(.0,.25,dirt-uDirt));
 float paint=max(yl,wl);vec3 pc=mix(vec3(.72,.70,.64),vec3(.80,.47,.045),yl>wl?1.:0.)*(.55+.55*fbm(rp*23.))*(.7+.3*arm.y);al=mix(al,pc,paint);slope*=1.-.45*paint;
 // crumbled edge and washed grit
 float gr=smoothstep(3.75,4.25,ed+.45*(fbm(rp*2.3)-.5));vec3 mud=texture2D(tM,rp/2.6).rgb;mud*=mud;al=mix(al,mud*.8,gr);
 if(dirt>0.){al=mix(al,mud*vec3(1.05,.9,.75),dirt);slope*=1.+dirt;}
 // water finds the wheel tracks, the crown stays drier
 float low=.55*track+.75*macro+.35*smoothstep(2.6,3.9,ed)-.30*smoothstep(.9,.1,ed)+.25*(fbm(rp*vec2(1.6,.5)+20.)-.5);
 float pud=smoothstep(.70,.84,low)*uPuddle*uWet*(1.-uDirt*.4)*(1.-.9*(dirt-uDirt));float film=uWet*(.72+.28*smoothstep(.3,.7,low))*(1.-.75*(dirt-uDirt));
 al*=mix(1.,.40,film);s.r=mix(mix(.86,.55,paint),mix(.40,.30,track),film)*mix(1.,.9,arm.y);
 vec2 rn;ripple(rp,rn);float near_=smoothstep(26.,4.,dist);vec2 sl=mix(slope*mix(1.,.62,film),rn*.55*near_+(vec2(vn(rp*9.+uClock),vn(rp*9.-uClock))-.5)*.02,pud);
 s.r=mix(s.r,.045,pud);s.al=al*mix(1.,.62,pud);s.ao=mix(arm.x,1.,pud);
 s.n=normalize(vec3(sl.x,1.,-sl.y));
 // retro-reflective beads throw our own light back
 vec3 LL;vec3 hE=headAt(vP,LL);s.em+=pc*paint*hE*(1.-.55*film)*.30*headShadow(vP+vec3(0.,.03,0.));
 // mirror image of the world in the wet
 vec3 V_=V;float nv=max(dot(vec3(0.,1.,0.),V_),.015);float fr=.02+.98*pow(1.-nv,5.);
 vec2 sc=gl_FragCoord.xy/uRes;sc.x=1.-sc.x;vec3 rf=vec3(0.);float rough=mix(.155*film+.02,.012,pud);
 if(uReflOn>.5){float spread=rough*(1.6-.9*nv);vec2 off=vec2(-sl.x*.16,sl.y*.30)*mix(.5,1.,pud)*smoothstep(0.,.25,nv+.08);float wsum=0.;for(int k=0;k<9;k++){float t=(float(k)+jit)/9.*2.-1.;float w=exp(-t*t*2.4);vec2 q=sc+off*(.6+.4*t)+vec2((h11(jit*91.+float(k))-.5)*spread*.10,-t*spread*1.15);rf+=textureLod(uRefl,clamp(q,.002,.998),clamp(log2(1.+rough*34.),0.,5.)).rgb*w;wsum+=w;}rf/=wsum;}
 else rf=textureLod(uEnv,vec3(-V_.x,abs(V_.y),-V_.z)*vec3(1.,1.,1.),rough*20.).rgb*uEnvI;
 float cover=mix(film*(.32+.5*(1.-arm.y)),1.,pud)*(1.-gr*.75);s.em+=rf*fr*cover;`,
      post: ''
    });
    const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.userData.inRefl = false; mesh.userData.castHead = false; mesh.userData.castLight = false; g.add(mesh); out.road = mesh;
  }
  // ---------- verges, fields, hills
  {
    const zs = []; for (let z = 72, k = 2; z < 900; z += k, k *= 1.09) zs.unshift(z); for (let z = 70; z > -40; z -= 1.1) zs.push(z); for (let z = 40, k = 1.1; z < 900; z += k, k *= 1.045) zs.push(-z);
    const xs = [0, .7, 1.4, 2.1, 2.8, 3.4]; for (let x = 4.0, k = .28; x < 700; x += k, k *= x < 70 ? 1.055 : 1.035) xs.push(x); const p = [], ix = []; let base = 0;
    for (const sd of [-1, 1]) { zs.forEach((z, i) => xs.forEach((x, j) => { p.push(sd * x, 0, z); if (i && j) { const a = base + i * xs.length + j, n = xs.length; sd > 0 ? ix.push(a - n - 1, a - n, a - 1, a - n, a, a - 1) : ix.push(a - n - 1, a - 1, a - n, a - n, a - 1, a); } })); base = p.length / 3; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setIndex(ix);
    const m = mat({
      uniforms: { ...uw, tA: u(tex.forest.diff), tN: u(tex.forest.nor), tR: u(tex.forest.arm), tG: u(tex.grass.diff), tK: u(tex.rock.diff), tKN: u(tex.rock.nor) }, uni: 'uniform sampler2D tA,tN,tR,tG,tK,tKN;uniform float uTex;uniform vec2 uRoadEnd,uTown;' + GH.replace('uniform vec2 uOpen;', 'uniform vec2 uOpen;'),
      vert: `float D=uS-P.z;float e=.35+abs(P.x)*.10;float h0=gh(P.x,D);P.y=h0-.06;if(P.z>uTown.x&&P.z<uTown.y&&abs(P.x)>7.6&&abs(P.x)<26.5)P.y=min(P.y,0.)-.7;N=normalize(vec3(h0-gh(P.x+e,D),e,-(h0-gh(P.x,D+e))*-1.*-1.));vC.x=h0;`,
      surf: `vec2 p=vec2(vP.x,uTex-vP.z);float dist=length(vP-uCam);float ax=abs(vP.x);
 vec3 a=texture2D(tA,p/3.2).rgb,b=texture2D(tG,p/4.).rgb,c=texture2D(tA,p.yx/17.).rgb;float open_=vP.x<0.?step(vP.z,uOpen.x):step(vP.z,uOpen.y);
 float k=smoothstep(.35,.65,vn(p*.35)+.3*open_);if(uCliff>.5&&vP.y<-(250.+110.*vn(vP.xz*.011)))discard;if(uCliff>.5&&vP.x<-(26.+7.*vn(vP.zz*.09))&&(vP.z>70.||vP.x<-60.))discard;if(abs(vP.x)<3.96&&(uCliff<.5||uRoadEnd.x>999.||vP.z<uRoadEnd.x-23.))discard;vec3 al=mix(a*a,b*b,k)*mix(.65,1.35,c.g);al*=mix(1.,.16,smoothstep(110.,520.,ax+190.*(vn(p*.013)-.5)))*mix(1.,.55+.9*vn(p*.021+7.),smoothstep(40.,160.,ax));vec3 nt=texture2D(tN,p/3.2).xyz*2.-1.;
 if(uCliff>.5&&uRoadEnd.x<999.){float pz=smoothstep(uRoadEnd.x-17.,uRoadEnd.x-6.,vP.z);float pw=abs(vP.x+.6*pz+1.1*sin(vP.z*.045)*smoothstep(34.,60.,vP.z)-.9*(vn(vec2(vP.z*.21,2.))-.5));float pa=smoothstep(1.15,.45,pw+.5*(vn(p*1.7)-.5))*pz*smoothstep(120.,70.,vP.z);al=mix(al,vec3(.17,.13,.09)*(.45+1.1*c.g),pa);nt=mix(nt,nt*.4,pa);}
 float steep=smoothstep(.75,.45,s.n.y)*uCliff;vec3 rkn=vec3(0.);if(steep>0.){float fx=smoothstep(.35,.65,abs(s.n.x)/(abs(s.n.x)+abs(s.n.z)+1e-3));vec2 qa=vec2(p.y,vP.y)/5.,qb=vec2(p.x,vP.y)/5.;
  #define RK(k,o) mix(texture2D(tK,qb*k+o).rgb,texture2D(tK,qa*k+o).rgb,fx)
  #define RN(k,o) mix(texture2D(tKN,qb*k+o).xyz,texture2D(tKN,qa*k+o).xyz,fx)
  float nr=smoothstep(60.,8.,dist);vec3 r1=RK(1.,0.),r2=RK(.23,.31),r3=RK(.061,.7);vec3 r=mix(r2,r1*.5+r2*.5,nr);r=r*r*(.35+2.1*r3.g);
  vec2 rn=(RN(1.,0.).xy*2.-1.)*nr+(RN(.23,.31).xy*2.-1.)*1.25+(RN(.061,.7).xy*2.-1.)*1.35;rkn=mix(vec3(rn.x,rn.y,0.),vec3(0.,rn.y,-rn.x),fx);al=mix(al,r*1.15,steep);nt*=1.-steep;}
 s.n=normalize(s.n+vec3(nt.x,0.,-nt.y)*.9+rkn*steep);
 if(uCliff>.5){vec3 w=vec3(p.x,vP.y,p.y);float st=smoothstep(.93,.70,s.n.y)*smoothstep(7.,16.,ax);vec2 a1=w.xz*.085+w.y*.05,a2=w.xz*.31+w.y*vec2(.21,.26);vec3 g=vec3(vn(a1)-.5,0.,vn(a1+7.3)-.5)*1.5+vec3(vn(a2)-.5,0.,vn(a2+3.1)-.5)*1.0+vec3(vn(w.xz*1.1+w.y*.6)-.5,0.,vn(w.xz*1.1+w.y*vec2(.8,-.7)*sign(vP.x)+5.)-.5)*.7;s.n=normalize(s.n+g*st*(vP.x>0.?.24:.55));float bd=vn(vec2(w.y*.42+2.5*vn(w.xz*.05),w.z*.03+w.x*.02));al*=mix(1.,(.45+1.15*vn(w.xz*.05+w.y*.02))*(.62+.75*bd),st);al=mix(al,al.gbr*vec3(.75,1.1,.7),.35*smoothstep(.55,.75,vn(w.xz*.024+11.))*(1.-st));float sk=pow(clamp(.5+.5*dot(s.n,normalize(vec3(-.62,.50,.60))),0.,1.),3.2);float cav=smoothstep(.15,.75,vn(a1+1.7)*.55+vn(a2+2.9)*.45);s.em+=al*uAmb*vec3(1.25,1.05,.95)*11.*sk*mix(.25,1.25,cav)*st;if(vP.x<-10.&&vP.y<-4.){float dn=clamp((-vP.y-2.)/60.,0.,1.);s.em=max(s.em,al*uAmb*vec3(1.2,1.05,.95)*9.*mix(1.,.45,dn)*(.35+.65*cav));}}
 if(uCliff>.5&&vP.x>3.8&&vP.x<24.&&vP.z>6.&&vP.z<30.){vec2 bq=abs(vP.xz-vec2(14.3,18.))-vec2(4.8,5.6);float bd=length(max(bq,0.))+min(max(bq.x,bq.y),0.);float gv=vn(p*31.)*.5+vn(p*74.)*.5;float ap=smoothstep(2.3,.8,abs(vP.z-20.75+.5*(vn(vP.xx*.7)-.5)))*smoothstep(10.4,9.4,vP.x);float yd=smoothstep(4.2,1.2,bd);float tr=(exp(-pow((abs(vP.z-20.75)-.78)/.17,2.)))*smoothstep(9.,8.2,vP.x);vec3 gr=vec3(.150,.132,.112)*(.45+1.1*gv);al=mix(al,gr,max(ap*.92,yd*.62));al*=1.-.38*tr*(.6+.6*vn(p*5.));al*=mix(.34,1.,smoothstep(-.05,1.15,bd));nt=mix(nt,vec3((gv-.5)*.9,(vn(p.yx*47.)-.5)*.9,1.),max(ap,yd)*.7);}
 if(uSweep.x>0.&&uCliff<.5){float g=min(uSweep.x*1.3,1.)*smoothstep(4.6,8.,ax);vec2 wq=vec2(p.x*.085-uClock*1.15,p.y*.045+uClock*.55);float wv=vn(wq)*.62+vn(wq*2.9+3.)*.38;float bl=vn(p*vec2(11.,3.1))*.5+vn(p*vec2(27.,8.))*.5;float tf=fbm(p*.33);al=mix(al,mix(vec3(.046,.034,.012),vec3(.018,.022,.008),smoothstep(.35,.65,tf))*(.10+1.7*bl*bl)*(.45+1.25*smoothstep(.30,.72,wv)),g);nt=mix(nt,vec3((bl-.5)*1.1,(wv-.5)*1.6,1.),g);s.n=normalize(s.n+vec3((wv-.5)*1.1,0.,(bl-.5)*.9)*g);s.tr=0.;}
 s.al=al*mix(1.,.55,uWet*.8);float w=uWet*smoothstep(.62,.35,vn(p*.6))*smoothstep(8.,4.5,ax);s.r=mix(.95,.55,uWet*.5*(1.-uSweep.x*step(5.,ax)));s.r=mix(s.r,.12,w*.8);s.ao=texture2D(tR,p/3.2).x*mix(.45,1.,smoothstep(7.,14.,ax)*open_+(1.-smoothstep(5.,14.,ax)));s.tr=.05;`
    });
    const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.userData.castHead = false; mesh.userData.inRefl = false; g.add(mesh); out.ground = mesh;
  }
  const inst = (geo, n, m, flags = {}) => { const ig = new THREE.InstancedBufferGeometry(); ig.index = geo.index; for (const k in geo.attributes) ig.setAttribute(k, geo.attributes[k]); const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = i; ig.setAttribute('aI', new THREE.InstancedBufferAttribute(a, 1)); ig.instanceCount = n; const o = new THREE.Mesh(ig, m); o.frustumCulled = false; Object.assign(o.userData, flags); g.add(o); return o; };
  const card = new THREE.PlaneGeometry(1, 1, 1, 1); card.translate(0, .5, 0);
  // ---------- firs, photographed from scans, turned to face whoever is looking (eye, lamp or Light)
  const treeMat = (A, N, cols, rows, views, kinds, w, h, dr, place, fnExtra = '', o = {}) => mat({
    attr: 'attribute float aI;', side: THREE.DoubleSide, a2c: true, uniforms: { ...uw, tA: u(A), tN: u(N) }, uni: `uniform sampler2D tA,tN;uniform vec4 uClear,uClearX;` + GH, defines: o.defines,
    vert: `vec3 B=vec3(0.);float sc=1.,rot=0.,kind=0.,keep=1.;${place}
 vec3 fw;
#ifdef SHADOW
 fw=normalize(vec3(viewMatrix[0][2],0.,viewMatrix[2][2])+1e-5);
#else
 fw=normalize(vec3(uCam.x-B.x,0.,uCam.z-B.z)+1e-5);
#endif
 vec3 rt=normalize(cross(vec3(0.,1.,0.),fw));float sway=uWind*(.3+.7*sin(uClock*(1.1+sc)+B.x*.4+B.z*.13))*position.y*position.y;
 P=B+rt*position.x*${w.toFixed(2)}*sc+vec3(0.,1.,0.)*position.y*${h.toFixed(2)}*sc;P.z-=sway*${(h * .055).toFixed(3)}*sc;P.x+=sway*${(h * .02).toFixed(3)}*sc;for(int q=0;q<4;q++){float z0=uClear[q];if(B.z>z0-3.&&B.z<z0+190.&&B.x>0.&&B.x<uClearX[q]*(1.-.55*smoothstep(z0+60.,z0+190.,B.z)))keep=0.;if(q==3&&B.z>z0-3.&&B.z<z0+240.&&B.x<0.&&B.x>-uClearX[q])keep=0.;}if(keep<.5)P=vec3(0.,-900.,0.);
 float an=atan(fw.x,fw.z)+rot;float vw=floor(mod(an/6.28318*${views.toFixed(1)}+.5+${(views * 8).toFixed(1)},${views.toFixed(1)}));float tile=kind*${views.toFixed(1)}+vw;
 vec2 cell=vec2(mod(tile,${cols.toFixed(1)}),floor(tile/${cols.toFixed(1)}));vUv=vec2((cell.x+uv.x*.985+.0075)/${cols.toFixed(1)},1.-(cell.y+1.-uv.y*.992)/${rows.toFixed(1)});N=fw;T=rt;vC=vec4(uv.y,sc,h11(gid+3.),${dr.toFixed(2)}*sc);`,
    surf: `vec4 t=texture2D(tA,vUv);float a=t.a;vec4 q=texture2D(tN,vUv);
#ifdef SHADOW
 if(a<.4)discard;
#else
 a=clamp((a-.42)/max(fwidth(a),.0001)*.8+.5,0.,1.);if(a<.04)discard;s.a=a;
#endif
 vec3 fw=normalize(vN),rt=normalize(vTg);vec2 nn=q.xy*2.-1.;s.n=normalize(rt*nn.x+vec3(0.,1.,0.)*nn.y+fw*sqrt(max(1.-dot(nn,nn),.05)));s.al=t.rgb*t.rgb*(.75+.5*vC.z);s.r=.62-.2*uWet;s.tr=${(o.tr ?? .55).toFixed(2)};float dp=(q.z-.5);s.ao=mix(.35,1.,clamp(dp*1.7+.62,0.,1.))*mix(.5,1.,vC.x);${fnExtra}`
  });
  const fir = tex.fir, NT = 1680;
  const treePlace = `float row=mod(aI,6.);float n=floor(aI/12.);float sd=mod(floor(aI/6.),2.)*2.-1.;${id0('+n-8.', 4)}vec4 H=h41(gid*7.31+row*131.7+sd*17.3);vec4 H2=h41(gid*3.17+row*71.3+sd*39.);
 B.z=-(d-uS)+(H.x-.5)*4.;B.x=sd*(10.2+row*row*1.35+row*3.1+(H.y-.5)*4.4);B.y=gh(B.x,uS-B.z)-.25;sc=mix(.42,1.08,H.z*H.z*.6+.4*H2.x);kind=floor(H.w*2.999);rot=H2.y*6.283;
 float open_=sd<0.?step(B.z,uOpen.x):step(B.z,uOpen.y);float den=mix(uDensity,.0,open_);if(H2.z>den||(row<1.&&H2.w<.35))keep=0.;if(open_>.5&&row>4.&&H2.z<.10*uDensity)keep=1.;`;
  out.trees = inst(card, NT, treeMat(fir.a, fir.n, 6, 2, 4, 3, 7.84, 19.6, 6.4, treePlace), { castHead: true });
  // the wood on the hillside above the cliff road: stands and clearings, thinning uphill
  out.forest = inst(card, 9000, treeMat(fir.a, fir.n, 6, 2, 4, 3, 7.84, 19.6, 6.4, `float gid=aI;vec4 H=h41(aI*7.31+3.),H2=h41(aI*3.17+91.);B.z=mix(-330.,190.,H.x);B.x=15.+255.*pow(H.y,1.25);float cl=vn(B.xz*.021+4.)*.65+vn(B.xz*.067+2.)*.35;float nearH=step(B.x,40.)*step(-6.,B.z)*step(B.z,44.);float r1=vn(B.xz*.013+20.);if(cl<mix(.33,.54,smoothstep(30.,260.,B.x))+.16*H2.y||nearH>.5||(B.x<30.&&H2.w>.35))keep=0.;B.y=gh(B.x,uS-B.z)-.35;sc=mix(.22,1.05,pow(H.z,1.6)*.6+.4*r1)*mix(.6,1.,smoothstep(.36,.6,cl));kind=floor(H.w*2.999);rot=H2.x*6.283;`), { castHead: false, inMirror: false, inRefl: false }); out.forest.visible = false;
  // saplings and brush at the edge of the wood
  out.saps = inst(card, 700, treeMat(tex.sap.a, tex.sap.n, 3, 2, 2, 3, 1.35, 1.35, .9, `float n=floor(aI/2.);float sd=mod(aI,2.)*2.-1.;${id0('+n-20.', .5)}vec4 H=h41(gid*5.7+sd*31.);B.z=-(d-uS);B.x=sd*(6.6+H.y*7.5);B.y=gh(B.x,d)-.03;sc=.5+1.5*H.z*H.z;kind=floor(H.w*2.999);rot=H.x*6.28;float o_=sd<0.?step(B.z,uOpen.x):step(B.z,uOpen.y);if(H.x>.62*uDensity*(1.-.75*o_))keep=0.;`), { inMirror: false, inRefl: false });
  out.grass = inst(card, 5200, treeMat(tex.grassC.a, tex.grassC.n, 2, 3, 1, 6, 1.05, .45, .3, `float n=floor(aI/2.);float sd=mod(aI,2.)*2.-1.;${id0('+n-150.', .03125)}vec4 H=h41(gid*1.37+sd*11.);B.z=-(d-uS);float r=H.y*H.y;B.x=sd*(4.12+r*11.);B.y=gh(B.x,d)-.03;sc=mix(.55,1.75,H.z)*mix(.6,1.2,smoothstep(.0,.25,r));kind=floor(H.w*5.999);rot=0.;if(H.x>.86)keep=0.;`, 's.al*=vec3(1.05,1.,.78);', { tr: .7 }), { inMirror: false, inRefl: false, castHead: false, castLight: false });
  // the open fields the Light crosses: rough grass and weeds, leaning when the air moves
  out.field = inst(card, 30000, treeMat(tex.grassC.a, tex.grassC.n, 2, 3, 1, 6, 1.6, .95, .3, `float gid=aI;vec4 H=h41(aI*1.37+5.),G=h41(aI*3.91);float per=150.;float sd=G.x<.5?-1.:1.;B.z=mod(H.x*per+uS,per)-118.;B.x=sd*(8.+72.*pow(H.y,1.4));float dd=uS-B.z;float cl=vn(vec2(B.x*.09,mod(dd,4096.)*.09))*.6+vn(vec2(B.x*.31,mod(dd,4096.)*.31))*.4;if(cl<.20+.22*G.y)keep=0.;B.y=gh(B.x,dd)-.05;sc=mix(.45,1.55,G.z*G.z)*mix(.6,1.25,smoothstep(.4,.7,cl));kind=floor(H.w*5.999);rot=0.;`, 's.al*=vec3(1.25,1.12,.62);s.ao=mix(s.ao,1.,.6);vec2 wq=vec2(vP.x*.085-uClock*1.15,(uS-vP.z)*.045+uClock*.55);float wv=vn(wq)*.62+vn(wq*2.9+3.)*.38;s.al*=.5+1.15*smoothstep(.30,.72,wv);', { tr: .85 }), { inMirror: false, inRefl: false, castHead: false, castLight: false }); out.field.visible = false;
  // ---------- power line, on the left where the Light will pass
  {
    const parts = []; const add = (geo, x, y, z, rx = 0, rz = 0, k = 0) => { const q = geo.clone(); if (rx) q.rotateX(rx); if (rz) q.rotateZ(rz); q.translate(x, y, z); const n = q.attributes.position.count; q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(k), 3)); parts.push(q.toNonIndexed()); };
    const cyl = new THREE.CylinderGeometry(.105, .155, 10.6, 14, 6); add(cyl, 0, 4.9, 0); add(new THREE.BoxGeometry(2.5, .11, .09), 0, 9.45, .13); add(new THREE.BoxGeometry(1.7, .10, .085), 0, 8.55, .13);
    for (const sx of [-1, 1]) { const b = new THREE.BoxGeometry(.03, .95, .012); b.rotateZ(sx * .92); b.translate(sx * .39, 9.12, .19); add(b, 0, 0, 0, 0, 0, 1); }
    for (const [x, y] of [[-1.12, 9.5], [-.62, 9.5], [1.12, 9.5], [-.72, 8.6], [.72, 8.6]]) { const pr = [[0, 0], [.03, 0], [.032, .05], [.055, .06], [.058, .10], [.036, .115], [.05, .13], [.05, .17], [.03, .19], [0, .195]].map(q => new THREE.Vector2(...q)); add(new THREE.LatheGeometry(pr, 12), x, y, .13, 0, 0, 2); }
    const merged = merge(parts);
    const pole = mat({ attr: 'attribute float aI;attribute vec3 color;', uniforms: { ...uw, tA: u(tex.wood.diff), tN: u(tex.wood.nor) }, uni: 'uniform sampler2D tA,tN;uniform float uPole,uPoleZ;' + GH, vert: `${id0('+aI-2.', 32)}vec4 H=h41(gid*3.3);float lean=(H.x-.5)*.05;P=position;P.x+=lean*P.y;P.z+=(H.y-.5)*.04*P.y;P+=vec3(-8.9,gh(-8.9,d)-.1,-(d-uS));if(uPole<.5||uS-d>uPoleZ)P.y-=900.;vC=vec4(color.x,position.y,H.zw);vUv=vec2(atan(normal.x,normal.z)*.35,position.y*.35);`,
      surf: `vec3 tt=normalize(cross(vec3(0.,1.,0.),s.n)+1e-4);if(vC.x<.5){vec3 a=texture2D(tA,vUv).rgb;s.al=a*a*vec3(.62,.55,.48);s.n=tn(tN,vUv,s.n,tt,1.);s.r=.8-.3*uWet;s.al*=mix(.5,1.,smoothstep(0.,2.5,vC.y));}else if(vC.x<1.5){s.al=vec3(.35);s.m=1.;s.r=.5;}else{s.al=vec3(.20,.32,.28);s.r=.08;s.cl=1.;}` });
    out.poles = inst(merged, 24, pole, {});
    // wires: five catenaries a span, never thinner than a pixel, fading instead
    const seg = 20, wp = [], wi = []; for (let w = 0; w < 5; w++) for (let i = 0; i <= seg; i++) for (const e of [-1, 1]) { wp.push(w, i / seg, e); if (i && e > 0) { const a = wp.length / 3 - 1; wi.push(a - 3, a - 1, a - 2, a - 2, a - 1, a); } }
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(wp.length).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(wp.length / 3 * 2), 2)); wg.setIndex(wi);
    const wm = mat({ attr: 'attribute float aI;', side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { ...uw, uRes: U.uRes }, uni: 'uniform float uPole,uPoleZ;uniform vec2 uRes;' + GH, vert: `${id0('+aI-2.', 32)}float k=position.x;vec2 at=k<.5?vec2(-1.12,9.68):k<1.5?vec2(-.62,9.68):k<2.5?vec2(1.12,9.68):k<3.5?vec2(-.72,8.78):vec2(.72,8.78);float t=position.y;float y0=gh(-8.9,d),y1=gh(-8.9,d+32.);vec4 Ha=h41(mod(gid,tot)*3.3),Hb=h41(mod(gid+1.,tot)*3.3);float x0=(Ha.x-.5)*.05*at.y,x1=(Hb.x-.5)*.05*at.y;
 float sag=(k<2.5?.55:.8)*4.*t*(1.-t);P=vec3(-8.9+at.x+mix(x0,x1,t),mix(y0,y1,t)-.1+at.y-sag,-(d+32.*t-uS)+.13);P.x+=uWind*.12*4.*t*(1.-t)*sin(uClock*1.7+gid);if(uPole<.5||uS-d>uPoleZ)P.y-=900.;
 vec3 q=P-uCam;vec3 sdv=normalize(cross(q,vec3(0.,0.,1.)));float pw=length(q)*1.3/uRes.y;float w=.011;vC.x=clamp(w/pw,.0,1.);P+=sdv*position.z*max(w,pw)*.75;`, surf: `s.al=vec3(.02);s.r=.4;s.a=clamp(vC.x*1.5,.0,1.);`, noShadow: true });
    out.wires = inst(wg, 24, wm, { castHead: false, castLight: false });
  }
  // ---------- delineator posts: the heartbeat of the headlights
  {
    const a = new THREE.BoxGeometry(.075, 1.05, .018); a.translate(0, .5, 0); const b = new THREE.CylinderGeometry(.034, .034, .012, 20); b.rotateX(Math.PI / 2); b.translate(0, .93, .015);
    const tag = (q, k) => { q = q.toNonIndexed(); q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 3).fill(k), 3)); return q; };
    const m = mat({ attr: 'attribute float aI;attribute vec3 color;', uniforms: uw, uni: GH, vert: `float sd=mod(aI,2.)*2.-1.;float n=floor(aI/2.);${id0('+n-1.', 32)}vec4 H=h41(gid+sd*9.);P=position;P.xz*=mat2(1.,.0,.0,1.);P.x+=(H.x-.5)*.12*P.y;P.z+=(H.y-.5)*.10*P.y;P+=vec3(sd*4.75,gh(sd*4.75,d)-.02,-(d-uS));if(H.z<.12)P.y-=900.;vC=vec4(color.x,position.y,sd,H.w);`,
      surf: `if(vC.x<.5){s.al=vec3(.42)*(.6+.6*vn(vP.xy*40.));s.r=.5;s.al*=mix(vec3(.45,.38,.3),vec3(1.),smoothstep(.05,.45,vC.y));}else{s.al=vec3(.5);s.r=.15;vec3 L;vec3 E=headAt(vP,L);float c=.75+.25*sin(vP.x*900.)*sin(vP.y*900.);s.em=E*(vC.z>0.?vec3(1.,.96,.88):vec3(1.,.62,.12))*6.*c;}` });
    out.posts = inst(merge([tag(a, 0), tag(b, 1)]), 48, m, { inMirror: false });
  }
  // ---------- a farm, now and then, far out on the open side
  {
    const P_ = []; const B = (w, h, d, x, y, z, k) => { const q = new THREE.BoxGeometry(w, h, d); q.translate(x, y + h / 2, z); tagc(q, k, P_); };
    const tagc = (q, k, L) => { q = q.index ? q.toNonIndexed() : q; q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 3).fill(k), 3)); L.push(q); };
    const roof = (w, d, h, x, y, z) => { const s = new THREE.Shape([new THREE.Vector2(-w / 2 - .5, 0), new THREE.Vector2(w / 2 + .5, 0), new THREE.Vector2(0, h)]); const q = new THREE.ExtrudeGeometry(s, { depth: d + 1, bevelEnabled: false }); q.translate(x, y, z - d / 2 - .5); tagc(q, 1, P_); };
    B(8, 5.6, 11, 0, 0, 0, 0); roof(8, 11, 3.6, 0, 5.6, 0); B(1, 2.2, 1, 1.5, 8, 2, 0); B(14, 6.4, 22, 26, 0, -8, 0); roof(14, 22, 5.4, 26, 6.4, -8);
    const c = new THREE.CylinderGeometry(2.6, 2.6, 15, 24); c.translate(39, 7.5, -2); tagc(c, 0, P_); const dm = new THREE.SphereGeometry(2.62, 24, 10, 0, 6.3, 0, 1.57); dm.translate(39, 15, -2); tagc(dm, 1, P_);
    for (const [x, y, z] of [[4.03, 1.3, -2], [4.03, 1.3, 2.4], [4.03, 3.9, 2.4]]) { const q = new THREE.BoxGeometry(.06, 1.25, .9); q.translate(x, y + .6, z); tagc(q, 2, P_); }
    const m = mat({ attr: 'attribute float aI;attribute vec3 color;', uniforms: uw, uni: GH, vert: `${id0('+aI-1.', 512)}vec4 H=h41(gid*1.9+.5);vec3 b=vec3(-150.-H.x*150.,0.,-(d-uS)-H.y*200.);b.y=gh(b.x,uS-b.z)-.3;P=position+b;if(b.z>uOpen.x)P.y-=900.;vC=vec4(color.x,position.y,H.zw);`, surf: `s.al=vC.x<.5?vec3(.22,.20,.18):vec3(.06);s.r=.85;if(vC.x>1.5){s.al=vec3(0.);s.em=vec3(1.,.58,.24)*1.6;}` });
    out.farm = inst(merge(P_), 4, m, { castHead: false });
  }
  // ---------- rain: each drop is a streak as long as the shutter was open
  {
    const q = new THREE.PlaneGeometry(1, 1); const N = 4200;
    const m = mat({ attr: 'attribute float aI;', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, noFog: true, noShadow: true, noBend: true, uniforms: { ...uw, uRes: U.uRes, uFall: (out.uFall = u(0)) }, uni: 'uniform vec2 uRes;uniform float uFall;',
      vert: `vec4 H=h41(aI*1.713+.31);vec3 box=vec3(26.,11.,34.);vec3 c=vec3(H.x,H.y,H.z)*box;c.y-=uFall*(.9+.2*H.w);c.z+=mod(uS,box.z*32.);c.x+=uWind*uFall*.1;vec3 o=uCam-vec3(13.,5.,26.);c=mod(c-o,box)+o;vec3 vel=vec3(uWind*1.5,-8.2,min(uSpeed,46.));vec3 st=vel*(.0145+.016*uHeavy);vec3 vw=normalize(c-uCam);vec3 sd=normalize(cross(st,vw));float r=length(c-uCam);float pw=r*1.1/uRes.y;float w=max(.0011,pw);vC=vec4(uv,min(1.,.0011/pw*1.4),smoothstep(.7,2.2,r)*step(H.w,uRainV));P=c+st*position.y+sd*position.x*w*1.6;`.replace('uRainV', 'uRainA'),
      head: 'uniform float uRainA,uHeavy;', fn: 'uniform float uHeavy;', surf: `s.al=vec3(0.);s.n=vec3(0.,1.,0.);`, post: `vec3 L;vec3 E=headAt(vP,L)*headShadow(vP);c=(E*.075+uLCol*.050*lightShadow(vP,jit)*(1.+5.*pow(max(dot(-V,uLDir),0.),6.))+uAmb*.10+uHeavy*(practical(vP,uSpot,uSpotC,L)+practical(vP,uSpot2,uSpot2C,L))*.085)*(1.+1.1*uHeavy)*vC.z*vC.w*smoothstep(.5,.1,abs(vC.x-.5))*smoothstep(.5,.2,abs(vC.y-.5));` });
    m.uniforms.uRainA = U.uRain; m.uniforms.uHeavy = out.uHeavy = u(0); const o = inst(q, N, m, { castHead: false, castLight: false, inRefl: false, inMirror: false }); o.renderOrder = 20; out.rain = o;
  }
  // ---------- moths and grit in the beams, when we are slow enough to see them
  {
    const m = mat({ attr: 'attribute float aI;', transparent: true, depthWrite: false, side: THREE.DoubleSide, noShadow: true, noBend: true, uniforms: { ...uw, uMoth: (out.uMoth = u(0)) }, uni: 'uniform float uMoth;', vert: `vec4 H=h41(aI*3.77+1.);float t=uClock*(.5+H.x)+H.y*40.;vec3 c=vec3(${(1.75).toFixed(2)}+(H.z-.5)*3.4,.65+H.w*.9,-3.2-H.x*7.);c+=vec3(sin(t*1.7)+.4*sin(t*5.1),.5*sin(t*2.3+H.z*6.)+.15*sin(t*9.),cos(t*1.3))*.55;float fl=abs(sin(uClock*38.+H.x*60.));vec3 r=normalize(vec3(cos(t*2.),.3*sin(t*3.),sin(t*2.)));vec3 up=normalize(cross(r,vec3(.3,1.,.1)));float q=position.x;P=c+r*(position.y-.5)*.022+up*q*.034*(.35+.65*fl)+vec3(0.,abs(q)*.02*(1.-fl),0.);if(aI>uMoth)P.y-=900.;vC=vec4(q,position.y,0.,0.);`, surf: `float w=1.-smoothstep(.36,.5,length(vec2(vC.x*1.02,vC.y-.5)));s.a=w;s.al=vec3(.55,.48,.38)*(.6+.8*vn(vC.xy*22.));s.r=.9;s.tr=.6;s.n=normalize(V+vec3(0.,.6,0.));` });
    const o = inst(card, 26, m, { castHead: false, castLight: false, inRefl: false, inMirror: false }); o.renderOrder = 19; out.moths = o;
  }
  return out;
}

export function merge(list) {
  const names = ['position', 'normal', 'uv', 'color', 'tangent'].filter(n => list.every(q => q.attributes[n])); const g = new THREE.BufferGeometry();
  list = list.map(q => q.index ? q.toNonIndexed() : q);
  for (const n of names) { const s = list[0].attributes[n].itemSize; let c = 0; for (const q of list) c += q.attributes[n].array.length; const a = new Float32Array(c); let o = 0; for (const q of list) { a.set(q.attributes[n].array, o); o += q.attributes[n].array.length; } g.setAttribute(n, new THREE.BufferAttribute(a, s)); }
  return g;
}

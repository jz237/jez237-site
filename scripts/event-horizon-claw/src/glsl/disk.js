import { noiseGLSL } from './noise.js';
// The gas is described in a polar atlas (phi across, ln r up) that is re-made as it turns.
export const R0 = 1.0, R1 = 22.0;
export const atlasCommon = /* glsl */ `
#define LR0 ${Math.log(R0).toFixed(6)}
#define LR1 ${Math.log(R1).toFixed(6)}
#define TAU 6.28318530718
uniform float uSpin, uIsco;
float omegaK(float r){ return 1./(pow(max(r,uIsco),1.5)+uSpin); }
`;
export const atlasGLSL = noiseGLSL + atlasCommon + /* glsl */ `
uniform vec2 uN; uniform float uTime; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
float sat(float x){ return clamp(x,0.,1.); }
// periodic-in-phi noise domain: use the circle, scaled so that cells are roughly round at birth
vec3 dom(float lr,float ph,float m,float seed){ float c=m/TAU; return vec3(cos(ph)*c,sin(ph)*c,lr*c+seed*13.7); }
// one generation of turbulence: born round, then drawn out by the shear of the orbits, then gone
void gen(float lr,float r,float ph,float band,float age01,float T,float seed,inout float H,inout float Q,inout float C,float w){
  float age=(age01-.18)*T, om=omegaK(r), rb=exp(band); float omB=omegaK(rb);
  float p1=ph-omB*(uTime)-(om-omB)*age;
  vec3 a=dom(lr,p1,9.,seed), b=dom(lr,p1,31.,seed+3.), c=dom(lr,p1,104.,seed+5.);
  vec3 wv=vec3(fbm(a*1.2+1.,3),fbm(a*1.2+5.,3),fbm(a*1.2+9.,3)), wu=vec3(gn(b*.9+2.),gn(b*.9+6.),gn(b*.9+8.));
  float big=fbm(a+wv*1.5,5), th=ridge(b*.8+wv*4.2+wu*.55,6), fi=ridge(c*.8+wv*7.+wu*2.6,5), rope=1.-abs(fbm(b*.55+wv*3.+17.,4))*3.2; rope=max(rope,0.); rope*=rope;
  H+=w*(big*1.55+(th-.45)*.62+(fi-.45)*.30+rope*.22-.07); Q+=w*(big*.95+(th-.42)*1.25+(fi-.42)*.75+rope*.55);
  // hot spots: rare cells that flare, shear into arcs and fade
  vec3 hs=dom(lr,p1,8.,seed+20.); ivec3 ci=ivec3(floor(hs)); vec3 rn=u3(ci+int(seed)); vec3 q=fract(hs)-.25-.5*rn; float s=exp(-dot(q,q)*90.)*step(.72,rn.x)*sin(3.14159*sat(age01*1.15)); C+=w*s*2.4; }
void main(){ vec2 u=gl_FragCoord.xy/uN; float ph=u.x*TAU, lr=mix(LR0,LR1,u.y), r=exp(lr);
  float H=0.,Q=0.,C=0.; const float BW=.42; float b=lr/BW, b0=floor(b), f=smoothstep(.15,.85,b-b0);
  for(int j=0;j<2;j++){ float bn=(b0+float(j))*BW, wb=j==0?1.-f:f; if(wb<.002) continue; float T=TAU/omegaK(exp(bn))*.42;
    for(int k=0;k<2;k++){ float x=uTime/T+float(k)*.5+fract(sin(bn*37.7)*91.3), g=floor(x), a=x-g, w=1.-abs(2.*a-1.); w=w*w*(3.-2.*w); gen(lr,r,ph,bn,a,T,mod(g*7.+float(k)*3.+bn*11.,97.),H,Q,C,wb*w); } }
  // inside r = 2.907 nothing can orbit: thin streams spiral down on the plunge
  float fil=0., inn=smoothstep(uIsco+.11,uIsco-.11,r); 
  if(inn>0.){ float wind=ph+3.1*log(max(r,1.)/uIsco)*(-1.)*2.2-omegaK(uIsco)*uTime-6.*pow(max(0.,uIsco-r),1.6)*.35; vec3 a=vec3(cos(wind)*5.5,sin(wind)*5.5,lr*3.+uTime*.03), b2=vec3(cos(wind)*1.4,sin(wind)*1.4,lr*.6); float s=ridge(a+.5*vec3(gn(a*.8),gn(a*.8+4.),gn(a*.8+9.)),5), br=.5+.9*fbm(b2,3); fil=smoothstep(.12,.85,s)*br; H=mix(H,fil-.5,inn); Q=mix(Q,fil*.55-.12,inn); C*=1.-inn; }
  float edge=smoothstep(uIsco-.11,uIsco+.19,r+.10*H), outer=smoothstep(R_OUT,R_OUT*.42,r*(1.+.16*H)); outer*=.55+.45*outer;
  // cover: optical depth of the sheet; gaps open where the turbulence thins it
  float cover=mix((.20+.42*fil)*smoothstep(1.0,1.8,r), sat(.52+H*1.55), edge)*outer;
  float hgt=sat(.40+H*.85)*mix(.18,1.,outer)*mix(.35,1.,edge);
  o0=vec4(cover,hgt,max(0.,.78+Q*1.05),C); 
  // braided magnetic loops: two or three strands arching between footpoints
  float L=0.,Lz=0.; for(int k=0;k<2;k++){ float m=k==0?9.:16.; float bn=(floor(lr/.30)+.5)*.30, rb=exp(bn), T=TAU/omegaK(rb)*.5, x=uTime/T+float(k)*.37+bn*3.; float g=floor(x), a=x-g; 
    float p=(ph-omegaK(rb)*uTime-(omegaK(r)-omegaK(rb))*a*T*.35)/TAU*m; float cell=floor(p); vec3 rn=u3(ivec3(mod(cell,m),int(floor(lr/.30))+7*k,int(mod(g,512.)))); if(rn.x>.62||r<uIsco+.2) continue; float s=fract(p); s=(s-.08)/.84; if(s<=0.||s>=1.) continue;
    float tilt=(rn.y-.5)*.9, y=(fract(lr/.30)-.5)*.30-tilt*(s-.5)*.14, life=sin(3.14159*a); for(int j=0;j<3;j++){ float pa=s*(9.+6.*rn.z)+float(j)*2.0944, off=.0075*sin(pa)*(.4+sin(3.14159*s)), wd=.0024+.0012*sin(3.14159*s); float dd=exp(-pow((y-off)/wd,2.)); float z=sin(3.14159*s)*(.55+.45*rn.z)+.10*cos(pa); if(dd*life>L){ L=dd*life; Lz=z; } } }
  o1=vec4(L*outer,Lz,0.,1.); }`.replaceAll('R_OUT', (R1 * 0.94).toFixed(2));
// second pass: light from the hot inner disk grazing outward over the relief, and glow spilling from hot gas
export const reliefGLSL = atlasCommon + /* glsl */ `
uniform sampler2D tG; uniform vec2 uN; out vec4 o;
void main(){ vec2 u=gl_FragCoord.xy/uN; vec4 g=texture(tG,u); float h=g.g*g.r, sh=0.; float dl=(LR1-LR0);
  // march inward: a ridge nearer the centre casts a shadow
  float s=0.; for(int i=1;i<=14;i++){ float d=.0035*pow(1.33,float(i)); vec4 q=textureLod(tG,vec2(u.x+d*.02*sin(float(i)),u.y-d/dl),log2(max(1.,d/dl*uN.y*.25))); float rise=(q.g*q.r-h)*.085-d*.055; s=max(s,rise/(d*.10+.0015)); } sh=1.-clamp(s,0.,1.)*.82;
  vec3 sp=vec3(0.); float w=0.; for(int l=3;l<=7;l++){ vec4 q=textureLod(tG,u,float(l)); float e=pow(q.b,4.)*q.r+q.a*3.; sp+=vec3(e)*1.; w+=1.; }
  // slope along phi for soft form
  float hx=textureLod(tG,u+vec2(1.5/uN.x,0.),0.).g-textureLod(tG,u-vec2(1.5/uN.x,0.),0.).g, hy=textureLod(tG,u+vec2(0.,1.5/uN.y),0.).g-textureLod(tG,u-vec2(0.,1.5/uN.y),0.).g;
  o=vec4(sh,sp.x/w,clamp(.5-hy*3.2,0.,1.),clamp(.5+hx*2.4,0.,1.)); }`;
// Sampling it along a traced passage through the slab.
export const diskGLSL = noiseGLSL + atlasCommon + /* glsl */ `
uniform sampler2D tDisk,tLoop,tRelief; uniform float uGasAge, uLit, uTemp, uSlabK, uTimeD, uDiskOn; uniform int uDiskN, uDbg; uniform vec2 uAtlasN;
// frequency factor for gas at radius r, moving on its circular orbit (or on the plunge inside 2.907)
float gGas(float r,float E,float L,float Q,float prSign){
  float a=uSpin; if(r>=uIsco){ float O=1./(pow(r,1.5)+a), ut=1./sqrt(max(1e-4,1.-2./r*(1.-a*O)*(1.-a*O)-(r*r+a*a)*O*O)); return 1./max(1e-3,ut*(E-O*L)); }
  // plunge from the last stable orbit with its energy and angular momentum kept (equatorial geodesic)
  float r0=uIsco; float O=1./(pow(r0,1.5)+a), ut0=1./sqrt(1.-2./r0*(1.-a*O)*(1.-a*O)-(r0*r0+a*a)*O*O); 
  float Eg=ut0*(1.-2./r0*(1.-a*O)), Lg=ut0*((r0*r0+a*a+2.*a*a/r0)*O-2.*a/r0);
  // u·k = [ -P_g P_k + sqrt(R_g)·sqrt(R_k)·s ]/(Δ r²) + (Lg-aEg)(Lk-aEk)/r²  ; written regular at the horizon
  float P=(r*r+a*a)*Eg-a*Lg, Pk=(r*r+a*a)*E-a*L, D=r*r-2.*r+a*a, K=(Lg-a*Eg), Kk=(L-a*E); float Rg=max(0.,P*P-D*(r*r+K*K)), B=Kk*Kk+Q, raw=Pk*Pk-D*B, Rk=max(0.,raw);
  float sg=sqrt(Rg), sk=sqrt(Rk); float num;
  // Three cases, each written so nothing cancels at the horizon. Light that crossed inward is regular there.
  // Light on the outgoing side piles up at the horizon: its source is ever more reddened, never brightened.
  if(P*Pk<0.) num=(P*Pk-sg*sk)/min(D,-1e-5); // deep inside, either one can change sign
  else if(prSign<0.) num=((r*r+K*K)*Pk*Pk+B*P*P-D*(r*r+K*K)*B)/max(1e-6,P*Pk+sg*sk);
  else num=(P*Pk+sg*sk)/max(D,1e-5);
  float w=(num-K*Kk)/(r*r);
  if(raw<-.02*Pk*Pk-1e-5||w<.015) return 1e-3; // this ray never gets to this radius: nothing shines from here
  return 1./w; }
vec2 atl(vec3 x,out float r){ r=kr(x); float ph=atan(x.y,x.x)+atan(uSpin,r); return vec2(ph/TAU,(log(r)-LR0)/(LR1-LR0)); }
// light and transmission of one passage. ent/ex: ends of the path in the slab; fx,fy: pixel footprints
// Where this light turns around in r: the root of its radial equation nearest to r0.
float turnR(float r0,float E,float L,float Q,bool outer){ float a=uSpin,B=(L-a*E)*(L-a*E)+Q,r=outer?r0*1.004+.002:r0*.996-.002; for(int i=0;i<7;i++){ float P=(r*r+a*a)*E-a*L, F=P*P-(r*r-2.*r+a*a)*B, G=4.*r*E*P-(2.*r-2.)*B; r-=clamp(F/(abs(G)>1e-9?G:1e-9),-.12*r,.12*r); } return outer?clamp(r,r0,r0*1.6):clamp(r,r0*.6,r0); }
// One leg of the path in r. d0, d1: +1 where the ray, followed back in time, moves outward. If they differ it turned at rt.
float legR(float t,float r0,float r1,float d0,float d1,float rt,out float d){ if(d0==d1){ d=d0; return mix(r0,r1,t); } float u=abs(rt-r0),v=abs(rt-r1),w=t*(u+v); if(w<u){ d=d0; return r0+sign(rt-r0)*w; } d=d1; return rt+sign(r1-rt)*(w-u); }
// A point on the path between the two faces, as traced: right radius and direction at both faces and at the midplane.
// Close in, light wraps round the hole, so the way between is taken in angle; far out it is a straight line.
// mid: radius at the midplane (0 if not met), then the directions at entry, midplane and exit. tr: turning radii of the legs.
vec3 along(vec3 a,vec3 b,float s,vec4 mid,vec2 tr,out float leg){ vec3 x=mix(a,b,s); float la=length(a.xy),lb=length(b.xy); float far=smoothstep(7.,14.,max(la,lb)); leg=dot(x.xy,b.xy-a.xy)>0.?1.:-1.; if(far>=1.) return x;
  float a2=uSpin*uSpin, ra=kr(a), rb=kr(b), r;
  if(mid.x>0.){ float sm=clamp(a.z/(a.z-b.z+1e-6*sign(a.z-b.z)),.08,.92); r=s<sm?legR(s/sm,ra,mid.x,mid.y,mid.z,tr.x,leg):legR((s-sm)/(1.-sm),mid.x,rb,mid.z,mid.w,tr.y,leg); } else r=legR(s,ra,rb,mid.y,mid.w,tr.x,leg);
  float l=sqrt((r*r+a2)*max(1.-x.z*x.z/(r*r),.05)); vec2 e=a.xy/la,f=b.xy/lb; float t=atan(e.x*f.y-e.y*f.x,dot(e,f))*s, c=cos(t), n=sin(t); x.xy=mix(l*vec2(e.x*c-e.y*n,e.y*c+e.x*n),x.xy,far); return x; }
// smooth magnification: four fetches make a cubic, so near gas has no facets
vec4 soft(sampler2D t,vec2 u,vec2 n){ vec2 p=u*n-.5, f=fract(p); p=floor(p)+.5; vec2 f2=f*f,f3=f2*f, w0=(1.-3.*f+3.*f2-f3)/6., w1=(4.-6.*f2+3.*f3)/6., w3=f3/6., w2=1.-w0-w1-w3, a=w0+w1, b=w2+w3, h0=(p-1.+w1/a)/n, h1=(p+1.+w3/b)/n;
  return a.y*(a.x*textureLod(t,h0,0.)+b.x*textureLod(t,vec2(h1.x,h0.y),0.))+b.y*(a.x*textureLod(t,vec2(h0.x,h1.y),0.)+b.x*textureLod(t,h1,0.)); }
vec4 passage(vec3 ent,vec3 ex,vec3 fx,vec3 fy,float E,float L,float Q,vec4 mid,float jit,float tDelay){
  vec3 sum=vec3(0.); float T=1.; int N=uDiskN; float re; vec2 ue=atl(ent,re); vec3 seg=ex-ent; float len=length(seg);
  vec2 tr=vec2(0.); { float ra=kr(ent), rb=kr(ex); if(max(ra,rb)<14.){ if(mid.x>0.){ if(mid.y!=mid.z) tr.x=turnR(mid.y>0.?max(ra,mid.x):min(ra,mid.x),E,L,Q,mid.y>0.); if(mid.z!=mid.w) tr.y=turnR(mid.z>0.?max(rb,mid.x):min(rb,mid.x),E,L,Q,mid.z>0.); } else if(mid.y!=mid.w) tr.x=turnR(mid.y>0.?max(ra,rb):min(ra,rb),E,L,Q,mid.y>0.); } }
  // even steps until the gas is met, then back up and take it slowly: a surface, not a scatter of samples
  float hs=1./float(N), s=jit*hs; int fine=0; for(int i=0;i<N+12;i++){ if(s>=1.) break; float leg; vec3 x=along(ent,ex,s,mid,tr,leg); float hh=hs, r; if(fine>0){ hh=hs*.2; fine--; } float s0=s; s+=hh; vec2 u=atl(x,r); u.x+=omegaK(r)*(-tDelay-uGasAge)/TAU; if(r<1.02||r>${(R1 * 0.95).toFixed(2)}) continue;
    // footprint in atlas coordinates
    vec2 er=x.xy/length(x.xy), ep=vec2(-er.y,er.x); vec2 gx=vec2(dot(fx.xy,ep)/TAU,dot(fx.xy,er)/(LR1-LR0))/r, gy=vec2(dot(fy.xy,ep)/TAU,dot(fy.xy,er)/(LR1-LR0))/r;
    vec2 st=vec2(dot(seg.xy,ep)/TAU,dot(seg.xy,er)/(LR1-LR0))/r*hh*.7; if(dot(st,st)>dot(gx,gx)) gx=st;
    // where lensing squeezes the gas harder than hardware filtering can follow, spread the samples over the true footprint
    { vec2 tx=uAtlasN; float la=length(gx*tx), lb=length(gy*tx), h1=fract(jit*7.13+float(i)*.61803399)-.5, h2=fract(jit*3.71+float(i)*.41421356)-.5; float ka=la>10.*max(lb,1.)?.16:la>5.*max(lb,1.)?.4:1., kb=lb>10.*max(la,1.)?.16:lb>5.*max(la,1.)?.4:1.; u+=gx*h1*(1.-ka)+gy*h2*(1.-kb); gx*=ka; gy*=kb; }
    float fp=max(length(gx),length(gy))*uAtlasN.x;  // map texels per pixel: < 1 means closer than the map can say
    vec4 g=textureGrad(tDisk,u,gx,gy), rl=textureGrad(tRelief,u,gx,gy); float near=smoothstep(1.3,.35,fp); if(near>0.){ g=mix(g,soft(tDisk,u,uAtlasN),near); rl=mix(rl,soft(tRelief,u,uAtlasN*.5),near); } vec2 lp=textureGrad(tLoop,u,gx,gy).rg; if((uDbg&1)!=0) lp=vec2(0.); if((uDbg&2)!=0) g=vec4(.9,.6,1.,0.); if((uDbg&4)!=0) rl=vec4(1.,0.,.5,.5); float lit=1.-smoothstep(uLit-1.5,uLit,r); g.r*=lit; lp.r*=lit; if(g.r+lp.r<.004) continue;
    float H=uSlabK*r, z=abs(x.z)/H;                     // 0 at the midplane, 1 at the slab face
    float det=0.; if(fp<1.6){ float k=1.-smoothstep(.5,1.6,fp), k2=1.-smoothstep(.10,.45,fp); const float RR=LR1-LR0; float om=mod(omegaK(r)*uTimeD,TAU), y=u.y*RR, fs=u.x*TAU-om+2.4*y; vec2 w1=vec2(16./TAU,9.6), w2=vec2(82./TAU,60.), ga=vec2(gx.x*TAU+2.4*gx.y*RR,gx.y*RR), gb=vec2(gy.x*TAU+2.4*gy.y*RR,gy.y*RR);
      float o1=textureGrad(tGal,vec2(fs,y)*w1+g.b*vec2(.09,.05),ga*w1,gb*w1).a, o2=k2>0.?textureGrad(tGal,vec2(fs,y)*w2+vec2(o1*.10,.37),ga*w2,gb*w2).a:.42; det=k*(2.1*(o1-.42)+k2*1.7*(o2-.42)*(.45+o1)); }
    float top=g.g*.62*max(.2,1.+det*.6), soft=.10+.05*g.g; float rho=g.r*g.r*max(.05,1.+det*1.1)*smoothstep(top+soft,top-soft*1.2,z)*(1.4+2.8*g.r); 
    float loop=lp.r*exp(-pow((z-(.18+lp.g*.74))/.055,2.))*1.6;
    float ds=len*hh/H; float dt=(rho*5.5+loop*2.4)*ds; if(dt<1e-4) continue; if(fine==0&&hh==hs&&dt>.22&&T>.3&&s0>hs*.5){ s=max(0.,s0-hs*.85+jit*hs*.2); fine=11; continue; } float ab=1.-exp(-dt);
    // temperature: thin-disk profile, texture and heat spilled from neighbours. Skin of the sheet is cooler than its heart.
    float x0=r/uIsco; float prof=x0>=1.?pow(x0,-.46)*pow(max(1.-sqrt(.8944/x0),.02),.25)*1.62:.782*pow(x0,.95);
    float deep=clamp((top-z)/max(top,.05),0.,1.); float tx=max(.05,g.b*(1.+det*1.1)); float Tt=prof*(.44+.66*tx)*(.78+.32*deep)*(1.+.30*g.a);
    float glow=.42*rl.g; float face=mix(rl.r,1.,.10+.32*deep)*mix(.42+1.16*rl.b,1.,.25*deep)*(.80+.40*rl.a);
    float g0=gGas(r,E,L,Q,-leg); vec3 c=bb(uTemp*Tt*g0)*face+bb(uTemp*prof*.62*g0)*glow*.35; if(loop>rho*1.5) c=bb(uTemp*prof*1.32*g0)*1.25;
    // the gas's own atmosphere shines in lines, hydrogen and magnesium, as real disks do
    { float q4=g0*g0*g0*g0*prof*(.25+.75*g.b)*(.35+.65*(1.-deep)); c+=(line(656.3/g0)*.010+line(279.8/g0)*.004)*q4*.55; }
    sum+=T*ab*c*.42; T*=1.-ab; if(T<.01) break; }
  return vec4(sum,T); }
`;

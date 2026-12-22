// Lantern 8 shaders. Input light: a linear Rec.2020 HDR cube of the lensed sky, plus the filament. Nothing else.
// Output: linear Rec.2020 radiance, premultiplied alpha.
import { DIM } from './parts.js';
const f = (x) => { const s = String(+x.toPrecision(7)); return /[.e]/.test(s) ? s : s + '.'; };
const v3 = (r, g, b) => { const m = [[0.627404, 0.329283, 0.043313], [0.069097, 0.919540, 0.011362], [0.016391, 0.088013, 0.895595]]; return `vec3(${m.map((q) => f(q[0] * r + q[1] * g + q[2] * b)).join(',')})`; }; // authored in linear sRGB
const pack = (o) => Object.entries(o).map(([k, v]) => `const float ${k}=${f(v)};`).join('');

export const common = /* glsl */`
precision highp float; precision highp int; precision highp samplerCube; precision highp sampler2D;
uniform samplerCube tEnv; uniform sampler2D tIrr, tGrain, tScratch, tThumb;
uniform mat3 uToWorld; uniform vec3 uCam; uniform float uFil, uMax, uTrue; uniform vec3 uFilCol; uniform float uSpill;
#define PI 3.14159265
// measured from the texture itself, so a wrong mip count from outside cannot mislead the filters
#define uEnvSize float(textureSize(tEnv,0).x)
#define uEnvMips (log2(uEnvSize)+1.)
${pack({ G_A: DIM.glassOut[0], G_B: DIM.glassOut[1], I_A: DIM.glassIn[0], I_B: DIM.glassIn[1], G_Y: DIM.glassY, I_Y: DIM.glassYIn, NECK: DIM.neck, W_R: DIM.wireR, W_AT: DIM.wireAt + 0.0006, R_R: DIM.ringR, R_Y: DIM.ringY, R_W: DIM.ringW, S_PHI: DIM.stampPhi, S_Y: DIM.stampY, F_R: DIM.fontR, H_PHI: DIM.hingePhi, SO_PHI: DIM.solderPhi, T_PHI: DIM.thumbPhi, T_Y: DIM.thumbY, M_PHI: DIM.seamPhi, FIL_R: DIM.filR, FIL_AREA: DIM.filR * 2 * DIM.filLen })}
const vec4 W_PHI=vec4(${DIM.wirePhi.map(f).join(',')});
const vec3 FIL_C=vec3(${DIM.filC.map(f).join(',')});
float sq(float x){return x*x;} float sat(float x){return clamp(x,0.,1.);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 guard(vec3 c){return min(max(c,vec3(0.)),vec3(uMax));}
vec3 env(vec3 d,float lod){return guard(textureLod(tEnv,uToWorld*d,clamp(lod,0.,uEnvMips-1.)).rgb);}
// when the glass magnifies the cube, a four-tap tent hides its texel grid (a thin arc would otherwise break into dashes)
vec3 envS(vec3 d,float lod){vec3 t=normalize(abs(d.y)<.9?vec3(d.z,0.,-d.x):vec3(1.,0.,0.)-d*d.x),b=cross(d,t);float k=.95/uEnvSize*exp2(clamp(lod,0.,6.));vec3 e=(t+b*.35)*k,g=(b-t*.35)*k;return .25*(env(d+e,lod)+env(d-e,lod)+env(d+g,lod)+env(d-g,lod));}
vec3 irr(vec3 n){n=normalize(uToWorld*n);return textureLod(tIrr,vec2(atan(n.x,n.z)*.15915494+.5,acos(clamp(n.y,-1.,1.))*.31830989),0.).rgb;} // already divided by pi
float footLod(vec3 d){float a=max(dot(dFdx(d),dFdx(d)),dot(dFdy(d),dFdy(d)));return .5*log2(max(a,1e-12))+log2(uEnvSize*.5);}
float fres(float c,float n){float g=n*n-1.+c*c;if(g<=0.)return 1.;g=sqrt(g);float a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.);return .5*a*a*(1.+b*b);}
`;

export const opaqueVert = /* glsl */`
precision highp float; precision highp int;
in vec3 position,normal,tangent; in vec2 uv; in vec4 aMat,aVis,aCav;
uniform mat4 modelViewMatrix,projectionMatrix;
out vec3 vP,vN,vT; out vec2 vU; flat out vec4 vM; out vec4 vV,vC;
void main(){vP=position;vN=normal;vT=tangent;vU=uv;vM=aMat;vV=vec4(aVis.x*aVis.x,aVis.yzw*2.-1.);vC=aCav;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;

export const opaqueFrag = common + /* glsl */`
in vec3 vP,vN,vT; in vec2 vU; flat in vec4 vM; in vec4 vV,vC; layout(location=0) out vec4 oC;
// 1-D grooves: slope across, faded out below the pixel and returned as variance instead
float g1(float x){float i=floor(x),t=fract(x),a=h11(i)*2.-1.,b=h11(i+1.)*2.-1.;return (b-a)*6.*t*(1.-t);}
void groove(float v,float fw,float lam,float amp,inout float s,inout float var){float w=1.-smoothstep(.22,.6,fw/lam);if(w>0.)s+=amp*w*g1(v/lam);var+=amp*amp*.7*(1.-w*w);}
// filing: separate straight cuts with their own depth, start and stop
void cuts(vec2 p,vec2 fw,float ang,float pitch,float amp,float seed,inout vec2 s,inout vec2 var,inout float bright){
 float c=cos(ang),n=sin(ang);vec2 q=vec2(c*p.x+n*p.y,-n*p.x+c*p.y);float ff=max(fw.x,fw.y);q.y+=.00004*sin(q.x*700.+seed);float k=floor(q.y/pitch),t=fract(q.y/pitch)-.5,r=h11(k+seed*17.),r2=h11(k*3.1+seed),d=r*r*.9+.1;
 float len=.003+.008*r2,x0=(h11(k*1.7+seed*3.)-.5)*.012,on=smoothstep(0.,.0008,q.x-x0+len*.5)*smoothstep(0.,.0022,x0+len*.5-q.x);
 float hw=.12+.3*d,e=abs(t+ (r2-.5)*.25)/hw,v=e<1.?sign(t+(r2-.5)*.25)*smoothstep(0.,.25,e)*(1.-smoothstep(.75,1.,e)):0.;float w=1.-smoothstep(.2,.55,ff/pitch);
 float sl=amp*d*on*v*w;s+=sl*vec2(-n,c);float vv=amp*amp*.16*on*(1.-w*w);var+=vv*vec2(n*n,c*c);bright+=on*d*(e<1.?1.:0.)*w;}
// the punched figure: distance to an 8 cut with thick-and-thin strokes
float eight(vec2 q){q.x-=.00002*sin(q.y*900.);vec2 a=(q-vec2(.00003,.00137))/vec2(1.02,1.),b=(q-vec2(0.,-.00134))/vec2(1.12,1.);float la=length(a),lb=length(b);
 float da=abs(la-.00118)-(.00024+.00024*sq(a.x/max(la,1e-6))),db=abs(lb-.00148)-(.00026+.00029*sq(b.x/max(lb,1e-6)));return min(da,db);}
float stampH(vec2 q){float d=eight(q),uneven=.80+.20*clamp((q.x*.75+q.y*.65)/.0026,-1.,1.); float h=-.00038*uneven*smoothstep(.00001,-.00013,d);h+=.000016*exp(-sq((d-.00007)/.00006))*(1.35-uneven);h-=.00006*exp(-dot(q,q)/.000011);return h;}
// GGX visible-normal sampling, each tap reading the mip that covers its own solid angle
const vec2 XI[8]=vec2[8](vec2(.0625,.5),vec2(.1875,.0),vec2(.3125,.75),vec2(.4375,.25),vec2(.5625,.625),vec2(.6875,.125),vec2(.8125,.875),vec2(.9375,.375));
vec3 lobe(vec3 V,mat3 F,vec2 a,int n,vec3 bent,float ap,vec3 local,float flod){
 vec3 v=V*F;v.z=max(v.z,.02);v=normalize(v);vec3 vh=normalize(vec3(a*v.xy,v.z));float l2=dot(vh.xy,vh.xy);vec3 t1=l2>1e-7?vec3(-vh.y,vh.x,0.)/sqrt(l2):vec3(1,0,0),t2=cross(vh,t1);vec3 sum=vec3(0.);float ws=0.;
 float lamV=(-1.+sqrt(1.+(sq(a.x*v.x)+sq(a.y*v.y))/sq(v.z)))*.5,tex=4.*PI/(6.*uEnvSize*uEnvSize);
 for(int i=0;i<n;i++){vec2 x=n==8?XI[i]:n==4?vec2((float(i)+.5)*.25,fract(float(i)*.5+.25*float(i/2)+.125)):vec2(.5*float(i==1)+.02,.25);x.x*=.93;float r=sqrt(x.x),p=2.*PI*x.y,p1=r*cos(p),p2=r*sin(p),s=.5*(1.+vh.z);p2=mix(sqrt(max(0.,1.-p1*p1)),p2,s);
  vec3 nh=p1*t1+p2*t2+sqrt(max(0.,1.-p1*p1-p2*p2))*vh,h=normalize(vec3(a*nh.xy,max(1e-4,nh.z))),l=reflect(-v,h);if(l.z<=0.)continue;
  float D=1./(PI*a.x*a.y*sq(sq(h.x/a.x)+sq(h.y/a.y)+h.z*h.z)),pdf=D/((1.+lamV)*4.*v.z),om=1./(float(n)*pdf+1e-5),lod=max(.5*log2(om/tex)+.6,flod),lamL=(-1.+sqrt(1.+(sq(a.x*l.x)+sq(a.y*l.y))/sq(l.z)))*.5,g=(1.+lamV)/(1.+lamV+lamL);
  vec3 L=F*l;float vis=smoothstep(ap-.30,ap+.22,dot(bent,L));sum+=g*mix(local,env(L,lod),vis);ws+=1.;}
 return sum/float(n);}
void main(){
 float id=floor(vM.x+.5),part=floor(vM.y+.5),age=vM.z/255.;
 vec3 Ng=normalize(vN),T=normalize(vT-Ng*dot(vT,Ng)),B=cross(Ng,T),V=normalize(uCam-vP);if(dot(Ng,V)<0.&&dot(cross(dFdx(vP),dFdy(vP)),V)*dot(Ng,V)<0.){Ng=normalize(Ng-V*(dot(Ng,V)-.02));}
 vec2 uv=vU,fx=dFdx(uv),fy=dFdy(uv);vec2 fw=min(vec2(length(vec2(fx.x,fy.x)),length(vec2(fx.y,fy.y))),vec2(.02));float fm=max(fw.x,fw.y);
 vec3 dNx=dFdx(Ng),dNy=dFdy(Ng);
 float ao=vV.x,cav=vC.x,edge=vC.y,fvis=vC.z;vec3 bent=normalize(vV.yzw+Ng*.001);float rnd=h11(part+3.);vec2 uo=uv+vec2(rnd,h11(part+9.))*.05;
 // stamped figure: march the real depression so its walls hide its floor
 float punch=0.,pocc=1.;vec2 st=vec2(0.);bool face=part==1.&&id==0.;
 if(face){float ph=atan(vP.x,vP.z);vec2 q=vec2((ph-S_PHI)*F_R,vP.y-S_Y);if(max(abs(q.x),abs(q.y))<.0055){float ca=cos(.07),sa=sin(.07);vec2 qd=vec2(dot(V,T),dot(V,B))/max(dot(V,Ng),.2);q=mat2(ca,-sa,sa,ca)*q;qd=mat2(ca,-sa,sa,ca)*qd;float z=0.,h=0.;vec2 p=q;for(int i=0;i<10;i++){z-=.000042;p=q+qd*z;h=stampH(p);if(h>z)break;}float z0=z+.000042,h0=stampH(q+qd*z0),w=clamp((z0-h0)/max((z0-h0)+(h-z),1e-9),0.,1.);p=q+qd*(z0-.000042*w);
   float e=max(.000018,fm*.7);h=stampH(p);vec2 g=vec2(stampH(p+vec2(e,0.))-stampH(p-vec2(e,0.)),stampH(p+vec2(0.,e))-stampH(p-vec2(0.,e)))/(2.*e);st=transpose(mat2(ca,-sa,sa,ca))*g;punch=sat(-h/.0003);uo+=(p-q);
   float wall=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?float(i)*2.-1.:0.,i>1?float(i)*2.-5.:0.)*.00028;wall+=max(0.,stampH(p+o)-h);}pocc=1./(1.+wall*5200.);punch=sat(-(h+.00006*exp(-dot(p,p)/.000011))/.00022);}}
 vec3 gr=texture(tGrain,uo/.048).rgb,g2=texture(tGrain,uo.yx/.0135+.37).rgb,g3=texture(tGrain,uo/.0052+.11).rgb;
 float hand=smoothstep(.52,.85,gr.x),big=texture(tGrain,vec2(atan(vP.x,vP.z)*.32,vP.y*4.)+.21).r;

 if(id==3.){vec3 an=abs(Ng);uo=an.y>max(an.x,an.z)?vP.xz:vec2(dot(vP.xz,normalize(vec2(cos(SO_PHI),-sin(SO_PHI)))),vP.y);uo+=.013;fw=vec2(length(fwidth(vP)));fm=fw.x;gr=texture(tGrain,uo/.048).rgb;g2=texture(tGrain,uo/.0135).rgb;g3=texture(tGrain,uo/.0052).rgb;}
 if(id==7.){uo=vec2(atan(vP.x,vP.z)*.056,vP.y)+rnd*.03;gr=texture(tGrain,uo/.048).rgb;g2=texture(tGrain,uo/.0135).rgb;g3=texture(tGrain,uo/.0052).rgb;}
 // ---- surface marks -----------------------------------------------------------------------------
 vec2 s=st,var=vec2(0.);float brightCut=0.;float fine=1.-smoothstep(.00002,.0002,fm);
 float worn=sat((edge-.62)*3.2+(gr.x-.5)*.9)*(1.-smoothstep(.03,.3,cav));if(id==0.)worn=max(worn,.75*smoothstep(.52,.8,edge));
 if(id==0.||id==4.){float wob=uv.y+.00005*(gr.y-.5)+.00003*sin(uv.x*90.+uv.y*900.),k=(.45+.8*g2.x*g2.x)*(1.-.6*hand)*(1.-.7*punch);float sv=0.,vv=0.;
   groove(wob,fw.y,.00125,.0045*k,sv,vv);groove(wob+3.,fw.y,.00041,.009*k,sv,vv);groove(wob+7.,fw.y,.00015,.013*k,sv,vv);groove(wob+11.,fw.y,.000062,.017*k,sv,vv);s.y+=sv;var.y+=vv;}
 else if(id==1.){float sv=0.,vv=0.,q=uv.y+.00002*sin(uv.x*300.);groove(q,fw.y,.0006,.018,sv,vv);groove(q+2.,fw.y,.00019,.045*(.4+gr.y),sv,vv);groove(q+5.,fw.y,.00007,.04,sv,vv);s.y+=sv;var.y+=vv;}
 else if(id==2.){vec2 p=uv+vec2(rnd,h11(part+5.))*.031;cuts(p,fw,.66+.16*(rnd-.5),.00023,.32,1.+part,s,var,brightCut);if(g2.x>.40)cuts(p+.003,fw,.46,.00021,.22*smoothstep(.4,.6,g2.x),5.+part,s,var,brightCut);if(gr.x>.42)cuts(p-.002,fw,-.95,.00027,.24*smoothstep(.42,.6,gr.x),9.+part,s,var,brightCut);}
 else if(id==3.){vec2 a=(g2.xy-.5)*.0,e=vec2(1./512.,0.);float c=texture(tGrain,uo/.009).r;vec2 d=vec2(texture(tGrain,uo/.009+e.xy*2.).r-c,texture(tGrain,uo/.009+e.yx*2.).r-c);s+=d*.24*(1.-smoothstep(.00005,.0004,fm));var+=vec2(.0015);
   float pit=smoothstep(.45,1.,g3.z);vec2 dp=vec2(texture(tGrain,uo/.0052+.11+e.xy).b-pit,texture(tGrain,uo/.0052+.11+e.yx).b-pit);s-=dp*.22*(1.-smoothstep(.00002,.0001,fm));cav=max(cav,pit*.22);}
 else if(id==6.){float sv=0.,vv=0.,q=uv.x*.12+.0009*gr.x+.0004*g2.x;groove(q,fw.x*.12+fw.y*.02,.00011,.10,sv,vv);s.x+=sv*.5;var.x+=vv*.25;sv=0.;vv=0.;groove(uv.y,fw.y,.0007,.03,sv,vv);s.y+=sv;var.y+=vv;}
 else if(id==7.){float sv=0.,vv=0.;groove(uv.y,fw.y,.00012,.05,sv,vv);s.y+=sv;var.y+=vv;}
 // handling scratches, at two scales, from the baked slope map (blue = slope energy, survives mipping)
 if(id!=5.&&id!=3.){float am=id==6.?.35:id==4.?.15:(.006+.13*hand*hand*smoothstep(.55,.9,ao)+.05*worn)*(1.-.95*punch);vec3 q=texture(tScratch,uo/.024).rgb;vec2 a=(q.rg-.50196)*am;float e=q.b*.25*am*am;s+=a;var+=max(e-dot(a,a),0.)*.5;
   q=texture(tScratch,uo.yx/.072+.4).rgb;am*=.9*hand;a=(q.gr-.50196)*am;s+=a;var+=max(q.b*.25*am*am-dot(a,a),0.)*.5;}
 // ---- normal and filtered roughness ----------------------------------------------------------------
 vec3 N=normalize(Ng-T*s.x-B*s.y);if(dot(N,V)<.08)N=normalize(N+V*(.08-dot(N,V)));mat3 F;F[2]=N;F[0]=normalize(T-N*dot(T,N));F[1]=cross(N,F[0]);
 vec2 geo=.40*vec2(sq(dot(dNx,T))+sq(dot(dNy,T)),sq(dot(dNx,B))+sq(dot(dNy,B)));vec3 mx=dFdx(N),my=dFdy(N);geo=max(geo,min(.18*vec2(sq(dot(mx,T))+sq(dot(my,T)),sq(dot(mx,B))+sq(dot(my,B))),vec2(.03)));vec2 add=2.*(min(geo,vec2(.18))+var);
 // ---- what the surface is made of --------------------------------------------------------------------
 vec3 Bpol=${v3(0.93, 0.72, 0.34)},Bold=${v3(0.44, 0.265, 0.10)},Bdark=${v3(0.13, 0.075, 0.035)};
 float shel=1.-smoothstep(.25,.80,ao);float dirt=smoothstep(.05,.36,cav+shel*.16+(gr.y-.5)*.16+(g2.y-.5)*.08+age*.12+punch*.40),tarn=sat(.34+(big-.45)*1.5+(gr.x-.5)*1.0+(g2.y-.5)*.22+dirt*.65+shel*.35-worn*1.3-hand*.45+age*.25);
 vec3 f0=mix(Bpol,Bold,smoothstep(0.,1.,tarn)*.92),dif=vec3(0.);float cover=0.;vec2 ra=vec2(.10,.15);float rb=.34,mixB=.45;
 float spots=smoothstep(.62,.95,g2.z)*smoothstep(.35,.7,gr.y)*(1.-worn);tarn=max(tarn,spots*.8);f0=mix(f0,Bdark,spots*.55);
 ra=mix(ra,vec2(.24,.32),tarn);rb=mix(.32,.56,tarn);mixB=mix(.34,.74,tarn)*(1.-.6*worn);ra=mix(ra,vec2(.05,.075),worn*.8);
 float verd=smoothstep(.16,.40,cav+(g2.y-.5)*.34+(gr.y-.5)*.22)*smoothstep(.30,.62,gr.y*.6+big*.5)*(1.-worn)*.85,grime=sat(dirt*.75)*(1.-.8*worn);grime=max(grime,punch*.80);
 vec3 cV=mix(${v3(0.055, 0.16, 0.125)},${v3(0.16, 0.27, 0.20)},g3.y),cG=${v3(0.030, 0.021, 0.013)}*(.6+.8*g3.x);
 if(id==0.||id==1.||id==2.){cover=1.-(1.-verd*.9)*(1.-grime*.8);dif=mix(cG,cV,sat(verd*1.2/(verd+grime*.7+.001)));}
 if(id==2.){float cutm=sat(brightCut);f0=mix(f0,Bpol*.96,cutm*.75);cover*=1.-.6*cutm;ra=mix(ra,vec2(.12,.16),cutm);tarn*=1.-cutm;}
 if(id==1.){f0*=mix(vec3(1.),vec3(.86,.80,.74),.6);}
 // flux stain and heat tint on the brass around the repair
 {vec2 q=vec2((atan(vP.x,vP.z)-SO_PHI)*.0545-.0025,vP.y+.0572);float d=length(q*vec2(1.,1.25))+.0022*(gr.y-.5)+.0008*(g2.x-.5);if(id!=3.&&length(vP.xz)>.04&&d<.03){float ring=smoothstep(.0135,.0085,d);f0=mix(f0,mix(${v3(0.34, 0.15, 0.06)},${v3(0.20, 0.13, 0.17)},smoothstep(.009,.012,d)),ring*.72);cover=max(cover,ring*.40*smoothstep(.3,.8,gr.y));dif=mix(dif,cG*1.6,ring);ra=mix(ra,vec2(.28),ring*.7);}}
 if(id==3.){float skin=smoothstep(.40,.72,gr.y);f0=mix(${v3(0.60, 0.585, 0.55)},${v3(0.33, 0.325, 0.32)},skin);dif=${v3(0.17, 0.168, 0.16)};cover=.08+.40*skin+cav*.6;cover=min(cover,.93);ra=mix(vec2(.13),vec2(.27),skin);rb=.45;mixB=.42;}
 if(id==4.){float sm=sat(.45+age*.9+(gr.x-.5)*.6);f0=mix(Bold,Bdark,sm);cover=.35+.6*sm;dif=${v3(0.012, 0.010, 0.009)}*(.5+g2.y);ra=vec2(.3,.4);rb=.6;mixB=.7;}
 if(id==5.){f0=vec3(.045);dif=${v3(0.62, 0.57, 0.47)}*(1.-.75*smoothstep(.1,.5,cav))*(.75+.4*gr.x);cover=1.;ra=vec2(.06);rb=.25;mixB=.2;}
 if(id==6.){float wearW=smoothstep(.35,.7,gr.x+.25*sin(uv.y*160.));f0=vec3(.04);dif=mix(${v3(0.085, 0.036, 0.015)},${v3(0.30, 0.150, 0.062)},wearW*.8)*(.45+1.0*smoothstep(.25,.75,texture(tGrain,vec2(uv.x*.9,uv.y*14.).yx/.048*.5).r))*(1.-.6*dirt);cover=1.;ra=mix(vec2(.30),vec2(.15),wearW);rb=.42;mixB=.5;}
 if(id==7.){float ru=smoothstep(.5,.8,g2.y)*(1.-worn);f0=mix(${v3(0.47, 0.44, 0.40)},${v3(0.20, 0.11, 0.06)},ru);dif=${v3(0.12, 0.045, 0.016)};cover=ru*.6+dirt*.3;ra=vec2(.16,.24);rb=.45;}
 bool metal=id!=5.&&id!=6.;if(punch>0.){f0=mix(f0,Bdark*1.3,punch*.8);dif=mix(dif,cG*.55,punch);ra=mix(ra,vec2(.35),punch);bent=normalize(bent+(Ng*1.2-T*s.x-B*s.y)*(1.-pocc)*2.);}ao*=pocc;cover=sat(cover);
 // ---- light ---------------------------------------------------------------------------------------------
 float ap=sqrt(max(0.,1.-ao)),nv=max(dot(N,V),.03);vec3 E=irr(normalize(mix(N,bent,.35*(1.-ao)))),brassRef=${v3(0.55, 0.37, 0.16)};
 vec3 Lf=FIL_C-vP;float d2=dot(Lf,Lf);Lf/=sqrt(d2);vec3 Ef=uSpill*uFilCol*uFil*FIL_AREA/max(d2,1e-4)*fvis;
 vec3 local=brassRef*(E*.55+Ef*.10)*(.4+.6*ao);
 vec2 a1=sqrt(ra*ra*ra*ra+add),a2=sqrt(vec2(sq(rb*rb))+add);a1=clamp(a1,vec2(.004),vec2(.9));a2=clamp(a2,vec2(.02),vec2(.95));
 vec3 R=reflect(-V,N);float fl=-1.;
 vec3 c1=lobe(V,F,a1,TAPS_A,bent,ap,local,fl),c2=lobe(V,F,a2,TAPS_B,bent,ap,local,fl);
 vec3 Fr=f0+(1.-f0)*pow(1.-max(nv,.10),5.)*(metal?.8:1.)*(1.-.75*cover);vec3 spec=mix(c1,c2,mixB)*Fr;
 // filament highlight: the glowing thread seen in the metal, widened by its own size
 vec3 H=normalize(Lf+V),hl=H*F;float nl=dot(N,Lf);if(nl>0.&&fvis>0.){vec2 aw=sqrt(a1*a1+.012);float D=1./(PI*aw.x*aw.y*sq(sq(hl.x/aw.x)+sq(hl.y/aw.y)+hl.z*hl.z)),D2=1./(PI*a2.x*a2.y*sq(sq(hl.x/a2.x)+sq(hl.y/a2.y)+hl.z*hl.z));spec+=min(Ef*mix(D,D2,mixB)*nl*nv/(4.*max(nl*nv,.05)),uFilCol*uFil*.5)*Fr;}
 vec3 E2=E*ao/(1.-(metal?f0:dif)*(1.-ao)*.8)+Ef*max(nl,0.)/PI;
 vec3 col=metal?mix(spec,spec*.10+dif*E2,cover):spec+dif*E2;
 oC=vec4(guard(col),1.);
#ifdef DEBUG_VIEW
 oC=vec4(DEBUG_VIEW,1.);
#endif
}`;

// ---- filament ----------------------------------------------------------------------------------------------
export const filVert = /* glsl */`
precision highp float; in vec3 position,normal; in vec2 uv; uniform mat4 modelViewMatrix,projectionMatrix; uniform float uPix,uLen;
out float vS,vW,vMu,vR; out vec3 vNv;
void main(){vec3 c=position-normal*${f(DIM.filR)};vec4 v=modelViewMatrix*vec4(c,1.);float px=uPix*-v.z,r=max(${f(DIM.filR)},.62*px);vW=${f(DIM.filR)}/r;vR=r/px;vS=uv.x/uLen;v=modelViewMatrix*vec4(c+normal*r,1.);vNv=normalize(mat3(modelViewMatrix)*normal);vMu=-dot(vNv,normalize(v.xyz));gl_Position=projectionMatrix*v;}`;
export const filFrag = common + /* glsl */`
in float vS,vW,vMu,vR; in vec3 vNv; layout(location=0) out vec4 oC; uniform vec3 uBB[17]; uniform float uTemp,uTime;
vec3 bb(float T){float x=clamp((T-800.)/100.,0.,15.999);int i=int(x);return exp(mix(log(uBB[i]),log(uBB[i+1]),x-float(i)));}
void main(){float e=min(vS,1.-vS)*${f(DIM.filLen * 1000)};float T=uTemp*(1.-.42*exp(-e/2.1))+uTemp*.012*sin(vS*37.+.7*sin(uTime*1.3))+uTemp*.008*sin(vS*91.+uTime*.6);
 float grain=.96+.05*sin(vS*900.)*sin(vS*411.)*vW;oC=vec4(guard(bb(T)*uFil*grain*(.78+.22*sat(vMu))*vW*exp2(-8.*(1.-sat(vR*(1.-sqrt(max(0.,1.-vMu*vMu)))/1.6))*smoothstep(2.,4.,vR))),1.);}`;

// ---- glass -------------------------------------------------------------------------------------------------
export const glassVert = /* glsl */`
precision highp float; in vec3 position,normal; uniform mat4 modelViewMatrix,projectionMatrix; out vec3 vP,vN; void main(){vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
// PASS 0: far wall, over whatever hangs behind it. PASS 1: refracted sky, slipped UNDER everything already drawn.
// PASS 2: near wall — reflections, lampblack, seeds, absorption — over the top.
export const glassFrag = common + /* glsl */`
in vec3 vP,vN; layout(location=0) out vec4 oC; uniform float uHalf;
const float IOR=1.52; const vec3 ABS=vec3(17.,6.5,11.5); // per metre: old bottle-glass, faintly green
vec2 hit(vec3 o,vec3 d,vec2 ab,float y){vec3 s=1./vec3(ab.x,ab.y,ab.x),p=(o-vec3(0,y,0))*s,q=d*s;float A=dot(q,q),b=dot(p,q),k=dot(p,p)-1.,D=b*b-A*k;if(D<0.)return vec2(-1.,-2.);D=sqrt(D);return vec2(-b-D,-b+D)/A;}
// slow waves left by blowing: analytic slopes, different on the two skins so the wall wedges
vec3 wave(vec3 p,float s){vec3 g=vec3(0.);
 g+=.0034*vec3(.35,.91,.2)*cos(dot(p,vec3(.35,.91,.2))*190.+s+2.*sin(p.x*60.+s));g+=.0030*vec3(.8,.3,-.5)*cos(dot(p,vec3(.8,.3,-.5))*240.+s*2.1);g+=.0042*vec3(-.4,.2,.89)*cos(dot(p,vec3(-.4,.2,.89))*130.+s*1.3);
 g+=.0022*vec3(.1,.99,.05)*cos(p.y*620.+1.5*sin(p.x*90.)+s*3.);g+=.0016*vec3(-.6,.7,.38)*cos(dot(p,vec3(-.6,.7,.38))*480.+s*.7);return g*1.45;}
float seamZ(vec3 p,out float x){float f=atan(p.x,p.z)-M_PHI;f-=PI*floor(f/PI+.5);x=f*length(p.xz)-.0002*sin(p.y*140.);return exp(-sq(x/.00022));}
vec3 nOut(vec3 p){vec3 n=normalize((p-vec3(0,G_Y,0))/vec3(G_A*G_A,G_B*G_B,G_A*G_A)),g=wave(p,.6);float x,z=seamZ(p,x);vec3 t=normalize(vec3(n.z,0.,-n.x));g+=t*z*x/.00022*.16*(.7+.3*sin(p.y*500.));return normalize(n+g-n*dot(g,n));}
vec3 nIn(vec3 p){vec3 n=normalize((p-vec3(0,I_Y,0))/vec3(I_A*I_A,I_B*I_B,I_A*I_A)),g=wave(p,3.1)*1.25;return normalize(n+g-n*dot(g,n));}
// the lantern's own metal as seen in or through the glass: uprights, guard ring, seats
vec4 cage(vec3 o,vec3 d,float fp){vec4 c=vec4(0.);float A=dot(d.xz,d.xz)+1e-9,b=dot(o.xz,d.xz),D=b*b-A*(dot(o.xz,o.xz)-R_R*R_R);if(D<0.)return c;float t=(-b+sqrt(D))/A,y=o.y+d.y*t;vec3 q=o+d*t;float w=max(fp*t,3e-5);
 vec3 tone=${v3(0.62, 0.43, 0.18)};
 {float e=(y-R_Y)/R_W,k=1.-smoothstep(1.-w/R_W,1.+w/R_W,abs(e));if(k>0.){vec3 ra=normalize(vec3(q.x,0.,q.z)),n=normalize(-ra*sqrt(max(0.,1.-e*e))+vec3(0,e,0));c=vec4(tone*env(reflect(d,n),uEnvMips-5.),1.)*k;}}
 for(int i=0;i<4;i++){vec2 p=vec2(sin(W_PHI[i]),cos(W_PHI[i]))*W_AT-o.xz;float l=sqrt(A),tt=dot(p,d.xz)/A,e=(d.x*p.y-d.z*p.x)/l/W_R;if(tt>0.){float k=1.-smoothstep(1.-w/W_R,1.+w/W_R,abs(e));if(k>c.a*.5){vec2 dn=d.xz/l,sd=vec2(-dn.y,dn.x);vec2 n2=-dn*sqrt(max(0.,1.-e*e))-sd*e;vec3 r=reflect(d,vec3(n2.x,0.,n2.y));c=mix(c,vec4(tone*env(r,uEnvMips-5.),1.),k);}}}
 float m=max(smoothstep(.0500-w,.0520+w,y),smoothstep(-.0520+w,-.0556-w,y));if(m>0.){vec3 n=vec3(0.,-sign(y),0.);c=mix(c,vec4(tone*.6*mix(irr(n),env(reflect(d,n),uEnvMips-4.),.5),1.),m);}
 return c;}
// image of the filament in a skin of glass: ray against the plane it hangs in
float filImg(vec3 o,vec3 d,float fp){float t=-o.z/d.z;if(t<0.||abs(d.z)<.02)return 0.;vec2 q=(o+d*t).xy;float r=length((q-vec2(.0002,.0086))/vec2(1.,1.12)),k=abs(r-.0050);if(q.y<.0052&&abs(q.x)<.0045)k=max(k,(.0052-q.y));
 vec2 a=vec2(abs(q.x),q.y);vec2 A=vec2(.0036,-.0215),b=vec2(.0043,-.0085),e=b-A;k=min(k,length(a-A-e*sat(dot(a-A,e)/dot(e,e))));A=b;b=vec2(-.0034,.0052);e=b-A;k=min(k,length(a-A-e*sat(dot(a-A,e)/dot(e,e))));
 float w=max(FIL_R,fp*t*.75);return (1.-smoothstep(w*.6,w*1.4,k))*FIL_R/w;}
// lampblack on the inner skin. x = optical depth; the print is lifted clean by its ridges
float soot(vec3 p,float fw,out float th){float f=atan(p.x,p.z);vec2 u=vec2(f*7./(2.*PI),p.y/.044);vec3 a=texture(tGrain,u).rgb,b=texture(tGrain,u*vec2(3.,2.1)+.3).rgb,st=texture(tGrain,vec2(f*9./(2.*PI),p.y*2.5)).rgb,c=texture(tGrain,u*9.+.1).rgb;
 float y=p.y+.010*(a.x-.5)+.008*(st.y-.5)+.0035*cos(f-.6),k=smoothstep(.0120,.0455,y);float d=pow(k,1.25)*4.6*(.80+.34*b.x+.10*(b.y-.5))+.02*smoothstep(-.02,.03,y)*c.y;d*=.97+.06*c.x;
 vec2 q=vec2((f-T_PHI)*I_A*.93,p.y-T_Y);float ca=cos(.30),sa=sin(.30);q=mat2(ca,-sa,sa,ca)*q/vec2(.0176,.0220)+.5;th=0.;
 if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec3 t=textureLod(tThumb,vec2(q.x,q.y),max(0.,log2(fw*40000.))).rgb;th=t.g;d=max(d,2.3*t.g)*(1.-.975*smoothstep(.12,.70,t.r))+d*.35*t.b;}
 return d;}
// Two continuous paths: t = into the cavity and out the far side, r = mirrored by the inner skin back out of the near one.
// Past the critical angle all the light simply moves from t to r, so the limb has no seam and its derivatives stay honest.
struct Path{vec3 ot,dt,or,dr,pi,pf,d1;float lent,lenr,Fi,wt;};
vec3 leave(vec3 d,vec3 n,inout float w){vec3 q=refract(d,-n,IOR);if(dot(q,q)<.5){w*=.35;return normalize(d-n*dot(d,n));}return q;}
Path through(vec3 p,vec3 I,vec3 n){Path r;r.d1=refract(I,n,1./IOR);vec2 h=hit(p,r.d1,vec2(I_A,I_B),I_Y),G=vec2(G_A,G_B);float hx=max(h.x,1e-5);if(h.y<0.)hx=.5*hit(p+r.d1*1e-6,r.d1,G,G_Y).y;
 r.pi=p+r.d1*hx;vec3 ni=nIn(r.pi);float ci=max(-dot(r.d1,ni),0.),sn=IOR*IOR*(1.-ci*ci);r.Fi=sn>=1.?1.:fres(sqrt(1.-sn),IOR);r.wt=1.-r.Fi;
 vec3 d=reflect(r.d1,ni);float t=max(hit(r.pi,d,G,G_Y).y,0.),one=1.;r.lenr=hx+t;r.or=r.pi+d*t;r.dr=leave(d,nOut(r.or),one);
 vec3 d2=sn>=1.?normalize(r.d1-ni*dot(r.d1,ni)):refract(r.d1,ni,IOR);float tf=max(hit(r.pi+d2*1e-5,d2,vec2(I_A,I_B),I_Y).y,0.);r.pf=r.pi+d2*tf;vec3 nf=nIn(r.pf),d3=refract(d2,-nf,1./IOR);r.wt*=1.-fres(max(dot(d2,nf),.001),IOR);float to=max(hit(r.pf,d3,G,G_Y).y,0.);r.lent=hx+to;r.ot=r.pf+d3*to;r.dt=leave(d3,nOut(r.ot),r.wt);return r;}
vec3 sootLit(vec3 p){vec3 l=FIL_C-p;float d2=dot(l,l);return ${v3(0.012, 0.0105, 0.010)}*irr(normalize(vec3(p.x,0.,p.z)))+uSpill*uFilCol*uFil*FIL_AREA/d2*${v3(0.0013, 0.0008, 0.0005)};}
void main(){vec3 V=normalize(uCam-vP),I=-V;float fwp=max(length(dFdx(vP)),length(dFdy(vP)));
#if PASS==0
 // far wall seen from inside: a concave mirror, plus its share of the lampblack
 vec2 h=hit(uCam,I,vec2(I_A,I_B),I_Y);vec3 p=h.y>0.?uCam+I*h.y:vP,n=-nIn(p);float c=max(dot(-I,n),.02),F=fres(c,IOR);vec3 R=reflect(I,n),R2=reflect(I,-nOut(vP));float th,s=1.-exp(-soot(p,fwp,th));
 float l1=footLod(R),l2=footLod(R2),fp=length(vec2(length(dFdx(R)),length(dFdy(R))));vec4 k1=cage(p,R,fp);vec3 e1=mix(envS(R,l1),k1.rgb,k1.a*.9),e2=envS(R2,l2);
 vec3 ref=e1*F*(1.-s*.7)+e2*F*(1.-F)*(1.-s)*(1.-s)*.8;ref+=uFilCol*uFil*(filImg(p,R,fp)*F*(1.-s*.7)+filImg(vP,R2,fp)*F*.9*(1.-s));
 oC=vec4(guard(ref+sootLit(p)*s),1.-(1.-s)*(1.-F)*.97);if(abs(p.y)>NECK)oC*=0.;
#else
 vec3 n=nOut(vP);if(dot(n,V)<.004)n=normalize(n+V*(.004-dot(n,V)));Path P=through(vP,I,n);
 float defl=acos(clamp(dot(P.dt,I),-1.,1.)),solid=smoothstep(.16,.42,defl);vec3 tint=exp(-ABS*P.lent);float seat=smoothstep(.0485,.0530,abs(P.pf.y));vec3 fl=FIL_C-P.pf,deck=${v3(0.30, 0.19, 0.075)}*(irr(vec3(0.,-sign(P.pf.y),0.))*.35+uSpill*uFilCol*uFil*FIL_AREA/dot(fl,fl)*.16);
 float fpd=min(length(vec2(length(dFdx(P.dt)),length(dFdy(P.dt)))),1.),lod=footLod(P.dt);
 #if PASS==1
 vec4 k=cage(P.ot,P.dt,fpd);vec3 u=envS(P.dt,lod);u=mix(mix(u,k.rgb,k.a*solid),deck,seat*solid)*exp(-(ABS-9.)*P.lent);float w=smoothstep(.0004,.0030,defl);oC=vec4(guard(u)*w,w);
 #else
 float F=fres(max(dot(n,V),.004),IOR);vec3 R=reflect(I,n);float rl=footLod(R),rf=min(length(vec2(length(dFdx(R)),length(dFdy(R)))),1.),r2f=min(length(vec2(length(dFdx(P.dr)),length(dFdy(P.dr)))),1.),l2=footLod(P.dr);vec4 k=cage(vP,R,rf);vec3 smg=texture(tGrain,vec2(atan(vP.x,vP.z)*5./(2.*PI),vP.y*14.)).rgb,dst=texture(tGrain,vec2(atan(vP.x,vP.z)*40./(2.*PI),vP.y*130.)).rgb;
 float haze=.34*smoothstep(.38,.85,smg.y)*(.4+.9*dst.x)+.03;vec3 er=mix(envS(R,rl),envS(R,max(rl,uEnvMips-5.5)),haze);er=mix(er,k.rgb,k.a);
 vec3 ref=er*F;
 // second skin: same sky a wall's thickness further in; this doubling is what reads as thick glass
 float th=0.,s=1.-exp(-soot(P.pi,fwp,th));vec4 k2=cage(P.or,P.dr,r2f);ref+=mix(envS(P.dr,l2),k2.rgb,k2.a)*P.Fi*(1.-F)*(1.-.92*s)*exp(-ABS*P.lenr);
 // clear path left for what is behind, and the rim, which has to paint its own bent view
 float T=(1.-F)*(1.-s)*P.wt*exp(-9.*P.lent);vec4 kk=cage(P.ot,P.dt,fpd);vec3 u=mix(mix(envS(P.dt,lod),kk.rgb,kk.a),deck,seat)*tint*P.wt;float so=solid;vec3 rgb=ref+sootLit(P.pi)*s*(1.-F);
 rgb+=u*so*(1.-F)*(1.-s);float a=1.-T*(1.-so);
 // seeds: bubbles caught in the wall, drawn out along the spin
 vec3 pm=vP+P.d1*.0016;vec2 g=vec2(atan(pm.x,pm.z)*G_A*1.0,pm.y)/.0046;for(int i=0;i<2;i++){vec2 gg=g*(i==0?1.:2.6)+float(i)*7.3,ce=floor(gg),r=h22(ce+3.),r2=h22(ce+19.);if(r.x<(i==0?.20:.12)){float R0=mix(.018,.085,r2.x*r2.x*r2.x)*(i==0?1.:.75);vec2 q=(gg-ce-.5-(r2-.5)*.7)/vec2(R0*(1.+1.4*r.y*r.y),R0);float l=length(q),e=fwp/.0046*(i==0?1.:2.6)/R0;float m=1.-smoothstep(1.-e,1.+e,l);if(m>0.){m*=min(1.,1./(e+.001));float z=sqrt(max(0.,1.-l*l));vec3 tx=normalize(vec3(n.z,0.,-n.x)),ty=cross(n,tx),nb=normalize(tx*q.x+ty*q.y+n*z);
   vec3 bd=l>.72?reflect(P.d1,nb):normalize(P.d1-nb*.55*(1.-z)-(tx*q.x+ty*q.y)*.9);vec3 bc=env(bd,max(uEnvMips-7.,2.5))*(l>.72?1.:.55)*(1.-s);float hl=smoothstep(.40,.0,length(q-vec2(-.35,.42)));bc+=env(reflect(I,nb),3.)*.10+hl*0.;rgb=mix(rgb,bc*(1.-F)+ref*.8,m*.8);a=mix(a,1.,m*(l>.72?.75:.35));}}}
 // dust and wiped haze on the outside, only bright when light grazes it
 float du=smoothstep(.75,1.,dst.z)*.022+haze*.05;rgb+=du*irr(n)*vec3(.8);a=a+du*.5*(1.-a);
 oC=vec4(guard(rgb),sat(a));
 #endif
#endif
}`;
export const bulbFrag = common + /* glsl */`
in vec3 vP,vN; layout(location=0) out vec4 oC;
float seg(vec2 p,vec2 a,vec2 b){b-=a;p-=a;return length(p-b*sat(dot(p,b)/dot(b,b)));}
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);bool back=dot(N,V)<0.;if(back)N=-N;float c=max(dot(N,V),.03),F=fres(c,1.5);F=1.-(1.-F)*(1.-F*.8);vec3 R=reflect(-V,N);vec3 e=env(R,footLod(R));
 vec3 g=vec3(0.);if(back){float t=-vP.z/(abs(R.z)>.02?R.z:.02);if(t>0.){vec2 q=(vP+R*t).xy;float d=min(abs(length(q-vec2(0.,.0086))-.005),min(seg(q,vec2(-.0036,-.0215),vec2(.0014,.003)),seg(q,vec2(.0036,-.0215),vec2(-.0014,.003))));float w=max(length(vec2(length(dFdx(R)),length(dFdy(R))))*t,.00016);g=uFilCol*uFil*F*(1.-smoothstep(w*.5,w*1.5,d))*.00016/w;}}
 float rim=pow(1.-c,3.)*.35;oC=vec4(guard(e*F*.9+g),sat(F+rim));}`;

// ---- once per frame: sky irradiance over a small lat-long map ------------------------------------------------
export const irrFrag = common + /* glsl */`
layout(location=0) out vec4 oC; uniform vec2 uIrrSize;
vec3 face(int f,vec2 u){return f==0?vec3(1.,-u.y,-u.x):f==1?vec3(-1.,-u.y,u.x):f==2?vec3(u.x,1.,u.y):f==3?vec3(u.x,-1.,-u.y):f==4?vec3(u.x,-u.y,1.):vec3(-u.x,-u.y,-1.);}
void main(){vec2 q=gl_FragCoord.xy/uIrrSize;float a=(q.x-.5)*2.*PI,t=q.y*PI;vec3 n=vec3(sin(a)*sin(t),cos(t),cos(a)*sin(t)),s=vec3(0.);float lod=max(uEnvMips-1.-3.,0.),w=0.;
 for(int f=0;f<6;f++)for(int j=0;j<8;j++)for(int i=0;i<8;i++){vec2 u=(vec2(i,j)+.5)*.25-1.;vec3 d=face(f,u);float l=1./dot(d,d),o=l*sqrt(l),c=dot(d*sqrt(l),n);w+=o;if(c>0.)s+=guard(textureLod(tEnv,d,lod).rgb)*o*c;}
 oC=vec4(s*4./w,1.);}`; // integral(L cos)/pi with the weights normalised to 4 pi

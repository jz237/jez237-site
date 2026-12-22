// Halcyon: shared GLSL. Every scene builds on these helpers.
export const COMMON = /* glsl */`
#define PI 3.14159265
#define TAU 6.2831853
uniform float uT,uBeat,uKick,uHat,uLow,uMid,uHigh,uPan,uPulse,uChordHit,uQ;
uniform vec3 uChord;
uniform vec3 uCamPos; uniform mat3 uCamMat; uniform vec2 uTan; uniform vec2 uNF;
uniform sampler2D uNoise; uniform sampler2D uHeight; uniform highp sampler3D uVol;
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(uNoise,(i+f+.5)/256.,0.).x;}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
float vol(vec3 p){return textureLod(uVol,p,0.).x;}
float vfbm(vec3 p){return vol(p)*.62+vol(p*2.63+.31)*.27+vol(p*6.1+.17)*.11;}
vec3 pal(float t){return .5+.5*cos(TAU*(t+vec3(.0,.33,.67)));}
`;

export const SKY = /* glsl */`
uniform vec3 uSun,uSunC,uZen,uHor; uniform float uStars,uAurora,uCirrus,uPlR; uniform vec3 uPlDir;
vec3 starLayer(vec3 d,float s,float th){
  vec3 p=d*s,i=floor(p),f=p-i-.5;vec3 h=h33(i);
  float r=length(f-(h-.5)*.7);float on=step(th,fract(h.x*17.3+h.y*5.1));
  float tw=.75+.25*sin(uT*(1.+h.z*4.)+h.x*40.);
  return mix(vec3(1.,.72,.5),vec3(.6,.78,1.),h.z)*on*tw*smoothstep(.17,.0,r)*(.4+h.y*h.y*3.);
}
vec3 starField(vec3 d){
  vec3 c=starLayer(d,70.,.965)*1.4+starLayer(d.zxy,130.,.95)*.8+starLayer(d.yzx,210.,.93)*.45;
  vec3 g=normalize(vec3(.35,.8,-.45));float b=dot(d,g);float band=exp(-b*b*9.);
  float n=vfbm(d*1.1+.2);float du=vfbm(d*2.3+.6);
  c+=band*(vec3(.07,.10,.22)*pow(n*1.45,3.)+vec3(.20,.10,.13)*pow(du*1.25,7.))*.75;
  return c;
}
vec3 aurora(vec3 d){
  if(d.y<.02)return vec3(0.);
  vec3 c=vec3(0.);float n=mix(12.,26.,uQ);float j=h21(gl_FragCoord.xy);
  for(float i=0.;i<26.;i++){ if(i>=n)break;
    float k=(i+j)/n;vec2 q=d.xz/(d.y+.16)*(1.+k*.75);
    q+=vec2(.08,.05)*uT*.35;
    float w=n2(q*.55+uT*.04)*3.2+n2(q*1.7-uT*.07)*1.1;
    float r=abs(sin(q.x*.55+w*1.5+q.y*.25));
    float e=pow(sat(1.-r),7.)+.55*pow(sat(1.-abs(sin(q.x*.4-q.y*.5+w*1.9+2.))),10.);
    e*=.55+.45*n2(vec2(q.x*9.+w*5.,q.y*9.));
    c+=e*mix(vec3(.05,1.,.42),mix(vec3(.05,.45,1.),vec3(.85,.12,.75),sat(k*1.8-.8)),sat(k*1.7))*exp(-k*2.6);
  }
  return c/n*5.*smoothstep(.02,.25,d.y);
}
// A lit world with weather, city light, haze and rings. Returns premultiplied colour and cover.
vec4 planet(vec3 ro,vec3 rd,vec3 C,float R,vec3 L,float detail,vec3 sea,vec3 land,vec3 air){
  vec3 oc=ro-C;float b=dot(oc,rd),c=dot(oc,oc)-R*R,h=b*b-c;vec4 o=vec4(0.);
  float tca=-b;vec3 cp=oc+rd*max(tca,0.);float dm=length(cp);
  vec3 rn=normalize(vec3(.32,.93,.18));float tr=-dot(oc,rn)/dot(rd,rn);vec3 rp=oc+rd*tr;float rr=length(rp)/R;
  float tHit=h>0.&&-b-sqrt(max(h,0.))>0.?-b-sqrt(h):1e9;
  if(tHit<1e8){
    vec3 n=(oc+rd*tHit)/R;float nl=dot(n,L);vec3 q=n;q.xz=rot(uT*.006)*q.xz;
    float cont=vfbm(q*.42+.13);float ld=smoothstep(.5,.545,cont+.06*(vol(q*3.1)-.5)*detail);
    vec3 al=mix(sea,land*(.6+.9*vfbm(q*1.9)),ld);
    float cl=smoothstep(.47,.72,vfbm(q*vec3(.75,1.25,.75)+vec3(uT*.0006,.4,0.)));
    al=mix(al,vec3(.92),cl*.9);
    float day=smoothstep(-.12,.35,nl);
    vec3 hv=normalize(L-rd);float sp=pow(sat(dot(n,hv)),90.)*(1.-ld)*(1.-cl);
    vec3 col=al*day*1.15*mix(vec3(1.,.42,.16),vec3(1.),smoothstep(0.,.45,nl))+sp*vec3(1.6,1.1,.7)*day;
    float ct=pow(vol(q*5.3)*vol(q*11.7+.3)*2.1,5.)*ld*(1.-cl);col+=vec3(1.,.55,.18)*ct*4.*(1.-day)*detail;
    float fr=pow(1.-sat(dot(n,-rd)),3.2);col+=air*fr*1.5*smoothstep(-.25,.4,nl);
    // shadow of the rings
    float sh=-dot(n*R,rn)/dot(L,rn);if(sh>0.){float sr=length(n*R+L*sh)/R;col*=1.-.55*smoothstep(1.35,1.45,sr)*smoothstep(2.3,2.2,sr);}
    o=vec4(col,1.);
  } else if(tca>0.){
    float a=(dm-R)/R;float lit=smoothstep(-.35,.55,dot(cp/dm,L));float gl=exp(-a*34.);
    float back=pow(sat(dot(rd,L)),6.);
    o.rgb+=air*gl*lit*1.5+vec3(1.,.5,.2)*exp(-a*60.)*back*2.2*smoothstep(-.5,.3,dot(cp/dm,L));o.a=gl*.35*lit;
  }
  if(tr>0.&&tr<tHit&&rr>1.35&&rr<2.35){
    float bd=.35+.65*n2(vec2(rr*42.,3.))*n2(vec2(rr*140.,9.))*1.6;bd*=smoothstep(1.35,1.42,rr)*smoothstep(2.35,2.2,rr)*(1.-.85*smoothstep(.02,.0,abs(rr-1.93)));
    vec3 P=rp;float ps=dot(P,L);float pd=length(P-L*ps);float shd=ps<0.?smoothstep(R*.96,R*1.04,pd):1.;
    float sc=.45+1.6*pow(sat(dot(rd,L)),5.);
    vec3 rc=mix(vec3(.95,.72,.5),vec3(.6,.72,.95),n2(vec2(rr*11.,1.)))*bd*sc*(shd*.92+.05);
    float ra=sat(bd*.8);o.rgb=o.rgb*(1.-ra)+rc*ra;o.a=o.a+(1.-o.a)*ra;
  }
  return o;
}
vec3 skyLite(vec3 d){
  float y=max(d.y,0.);vec3 c=mix(uHor,uZen,pow(sat(y*1.15),.55));
  float s=sat(dot(d,uSun));c+=uSunC*(pow(s,7.)*.20+pow(s,48.)*.45)*smoothstep(-.25,.05,d.y+.12);
  return c;
}
vec3 sky(vec3 d){
  vec3 c=skyLite(d);float s=sat(dot(d,uSun));
  c+=uSunC*(smoothstep(.99965,.9999,s)*9.+pow(s,900.)*3.);
  if(uStars>0.)c+=starField(d)*uStars*smoothstep(-.02,.22,d.y+(uStars>.99?1.:0.));
  if(uPlR>0.){vec4 p=planet(vec3(0.),d,uPlDir*10.,uPlR*10.,uSun,.5,vec3(.05,.12,.25),vec3(.45,.30,.22),vec3(.35,.6,1.));c=c*(1.-p.a*.94)+p.rgb*(.75);}
  if(uCirrus>0.&&d.y>.0){vec2 q=d.xz/(d.y+.09);float f=fbm(q*vec2(.55,1.5)+vec2(uT*.03,0.)+fbm(q*.7)*1.4);
    f=smoothstep(.46,.85,f)*smoothstep(0.,.2,d.y);c=mix(c,uHor*1.1+uSunC*(.10+.6*pow(s,5.)),f*uCirrus);}
  if(uAurora>0.)c+=aurora(d)*uAurora;
  return c;
}
`;

export const BG_VERT = /* glsl */`
varying vec3 vDir; uniform mat3 uCamMat; uniform vec2 uTan;
void main(){vDir=uCamMat*vec3(position.xy*uTan,-1.);gl_Position=vec4(position.xy,.9999,1.);}
`;
// Depth for ray-marched ground, so real geometry can pass behind it.
export const DEPTH = /* glsl */`
float ndcDepth(float t,vec3 rd){float z=t*dot(rd,-uCamMat[2]);float n=uNF.x,f=uNF.y;return clamp((f+n-2.*n*f/max(z,n))/(f-n)*.5+.5,0.,1.);}
`;

// The land as numbers, shared by the ground and everything that grows on it.
export const LANDFN = /* glsl */`
uniform float uWater,uValley,uAmp,uSnow,uFog,uRip,uFrozen,uForest,uMist;uniform vec3 uRock,uGrass,uRipC,uWatC,uHero;
float px(float z){return 14.*sin(z*.035)+6.*sin(z*.083);}
float hgt(vec2 p,float lod){
  float h=textureLod(uHeight,p/64.,lod).x*.86+textureLod(uHeight,p/171.+.37,lod-1.).x*.34;
  float v=smoothstep(1.,uValley,abs(p.x-px(p.y)));
  return (h*mix(.07,1.,v)-.03)*uAmp;
}
float woods(vec2 p,float h,float ny){float n=n2(p*.16)*.6+n2(p*.43+9.)*.4;return smoothstep(.36,.56,n)*smoothstep(.50,.72,ny)*smoothstep(uAmp*.60,uAmp*.40,h+n*2.)*smoothstep(uWater+.10,uWater+.45,h);}
vec3 fogC(vec3 rd){vec3 d=normalize(vec3(rd.x,max(rd.y,.0)*.6+.02,rd.z));return skyLite(d);}
vec3 applyFog(vec3 c,vec3 ro,vec3 rd,float t){float f=1.-exp(-pow(t*uFog,1.35));vec3 p=ro+rd*t;float lo=exp(-max(p.y,0.)*.32)*(1.-exp(-t*uFog*1.6))*.6;
  if(uMist>0.){float m=n2(p.xz*.11+vec2(uT*.10,uT*.04))*.6+n2(p.xz*.31-vec2(uT*.07,0.))*.4;lo+=uMist*smoothstep(.40,.78,m)*exp(-pow(max(p.y-uWater,0.)*.95,1.4))*(1.-exp(-t*.10))*.85;}
  return mix(c,fogC(rd),sat(f+lo));}
`;

export const TERRAIN = COMMON + SKY + DEPTH + LANDFN + /* glsl */`
varying vec3 vDir;uniform sampler2D uRef;uniform mat4 uRefM;uniform float uRefOn;
float hgtD(vec2 p){return hgt(p,0.)+(textureLod(uHeight,p/7.7,0.).x-.5)*.34+(textureLod(uHeight,p/1.9,0.).x-.5)*.07;}
float march(vec3 ro,vec3 rd,float t0,float tmax,int N,out bool hit){
  float t=t0,pt=t0;hit=false;
  for(int i=0;i<130;i++){ if(i>=N)break;
    vec3 p=ro+rd*t;if(p.y>uAmp*1.25&&rd.y>0.)break;
    float d=p.y-hgt(p.xz,clamp(log2(t*.12),0.,4.));
    if(d<.0015*t){hit=true;break;}
    pt=t;t+=clamp(d*.55,.02+.004*t,8.);if(t>tmax)break;
  }
  if(hit){float a=pt,b=t;for(int i=0;i<5;i++){float m=(a+b)*.5;vec3 p=ro+rd*m;if(p.y<hgt(p.xz,0.))b=m;else a=m;}t=b;}
  return t;
}
vec3 ground(vec3 ro,vec3 rd,float t,bool cheap){
  vec3 p=ro+rd*t;float e=max(.012,.0014*t);vec3 n;
  if(cheap){float h0=hgt(p.xz,1.);n=normalize(vec3(h0-hgt(p.xz+vec2(.3,0.),1.),.3,h0-hgt(p.xz+vec2(0.,.3),1.)));}
  else{float h0=hgtD(p.xz);n=normalize(vec3(h0-hgtD(p.xz+vec2(e,0.)),e,h0-hgtD(p.xz+vec2(0.,e))));}
  float nl=sat(dot(n,uSun));float sh=1.;
  if(!cheap&&nl>0.){float st=.25;for(int i=0;i<18;i++){vec3 q=p+uSun*st;float d=q.y-hgt(q.xz,1.);sh=min(sh,9.*d/st);if(sh<.01||q.y>uAmp*1.2)break;st+=clamp(d*.8,.25,3.);}sh=sat(sh);sh=sh*sh*(3.-2.*sh);}
  float cv=textureLod(uHeight,p.xz/7.7,1.).x;
  vec3 al=mix(uRock*.55,uRock*1.25,cv);
  float strat=.5+.5*sin(p.y*5.+cv*7.);al*=.75+.4*strat;
  al=mix(al,uGrass*(.6+cv),smoothstep(.62,.86,n.y)*smoothstep(uAmp*.62,uAmp*.2,p.y));
  float sn=smoothstep(uSnow,uSnow+.16,p.y/uAmp+(cv-.5)*.35)*smoothstep(.45,.75,n.y);
  al=mix(al,vec3(.82,.88,.97),sn);
  if(uForest>0.){float wd=woods(p.xz,p.y,n.y)*uForest;al=mix(al,mix(vec3(.034,.066,.026),vec3(.070,.105,.034),n2(p.xz*2.3)),wd*.80);}
  float ao=sat(.45+.75*p.y/uAmp);
  vec3 amb=mix(uHor*.62,uZen*1.55+uHor*.55,n.y*.5+.5);
  vec3 c=al*(uSunC*nl*sh*1.15+amb*ao+uSunC*.09*sat(dot(n,normalize(vec3(-uSun.x,.1,-uSun.z)))));
  c+=sn*uSunC*pow(sat(dot(reflect(rd,n),uSun)),18.)*sh*.35;
  // the music runs over the land as rings of light, one per beat, and sits in the contour lines
  float d=length(p.xz-uHero.xz);float ring=0.;
  for(float k=0.;k<4.;k++){float a=fract(uBeat)+k;float r=a*11.;ring+=exp(-pow((d-r)*(1.1-.12*k),2.))*exp(-a*.62);}
  float iso=abs(fract(p.y*1.6)-.5)*2.;float w=fwidth(p.y*1.6);iso=cheap?0.:smoothstep(1.-clamp(w*2.4,.05,.6),1.,iso);
  c+=uRipC*uRip*(ring*(.20+1.5*iso*uFrozen)*(.35+uKick)+uFrozen*iso*.05*(.2+uMid)*exp(-d*.03));
  // heroic light falls on the ground beneath
  vec3 hl=uHero-p;float hd=dot(hl,hl);c+=al*uRipC*sat(dot(n,normalize(hl)))*7./(1.+hd*1.4);
  return c;
}
void main(){
  vec3 ro=uCamPos,rd=normalize(vDir);
  int N=int(mix(56.,126.,uQ));bool hit;float far=150.;
  float tw=rd.y<0.?(uWater-ro.y)/rd.y:1e9;
  float t=march(ro,rd,.05,min(far,tw+.01),N,hit);
  vec3 c;float dep=1.;
  if(tw<far&&(!hit||tw<t)){
    vec3 p=ro+rd*tw;vec3 n=vec3(0.,1.,0.);float ds=1./(1.+tw*.09);
    vec2 q=p.xz;float r1=n2(q*2.2+uT*.7)-n2(q*2.2+vec2(.35,0.)+uT*.7),r2=n2(q*2.2-uT*.6)-n2(q*2.2+vec2(0.,.35)-uT*.6);
    float am=mix(.16,.02,uFrozen)*ds;n=normalize(vec3(r1*am*3.,1.,r2*am*3.));
    float d=length(q-uHero.xz);float wv=0.;for(float k=0.;k<3.;k++){float a=fract(uBeat)+k;wv+=exp(-pow((d-a*9.)*1.3,2.))*exp(-a*.8);}
    vec3 rf=reflect(rd,n);rf.y=abs(rf.y)+.002;bool h2;float t2=march(p,rf,.12,70.,int(mix(18.,46.,uQ)),h2);
    vec3 rc=h2?applyFog(ground(p,rf,t2,true),p,rf,t2):sky(rf);
    float fr=.03+.97*pow(1.-sat(dot(n,-rd)),5.);fr=mix(fr,max(fr,.35),uFrozen);
    vec4 Rf=vec4(0.);if(uRefOn>0.){vec4 q4=uRefM*vec4(p,1.);vec2 u=q4.xy/q4.w*.5+.5+n.xz*vec2(.30,.75)*.35;Rf=textureLod(uRef,clamp(u,0.,1.),0.);Rf.a=sat(Rf.a)*uRefOn;}
    vec3 b=uWatC;
    if(uFrozen>.5){ // black ice: a web of fractures lit from below
      vec2 g=q*.55;vec2 ig=floor(g);float d1=9.,d2=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 v=o+h22(ig+o)-fract(g);float e=dot(v,v);if(e<d1){d2=d1;d1=e;}else if(e<d2)d2=e;}
      float cr=smoothstep(.055,.0,sqrt(d2)-sqrt(d1));float bub=pow(fbm(q*1.3),3.);b+=vec3(.12,.32,.42)*(cr*.35+bub*.9)*(.25+.8*exp(-d*.12));b+=uRipC*cr*wv*1.6*uRip;
    } else b+=uRipC*wv*.12*uRip;
    c=mix(b,rc,sat(fr));if(Rf.a>0.)c=mix(c,Rf.rgb*.85+b*.3,Rf.a*sat(fr*1.15+.30));
    vec3 hl=uHero-p;c+=uRipC*pow(sat(dot(normalize(hl),rf)),160.)*.55/(1.+dot(hl,hl)*.03);
    c=applyFog(c,ro,rd,tw);dep=ndcDepth(tw,rd);
  } else if(hit){c=applyFog(ground(ro,rd,t,false),ro,rd,t);dep=ndcDepth(t,rd);}
  else c=sky(rd);
  gl_FragColor=vec4(c,1.);gl_FragDepth=dep;
}
`;

export const CLOUDS = COMMON + SKY + /* glsl */`
varying vec3 vDir; uniform vec3 uHero,uHeroC; uniform float uBase,uStorm;
float dens(vec3 p){
  vec3 q=p*vec3(.018,.026,.018)+vec3(uT*.0016,0.,uT*.0009);
  float b=vol(q)*.52+vol(q*2.7+.3)*.27+(1.-abs(vol(q*6.3+.1)*2.-1.))*.115+(1.-abs(vol(q*15.+.7)*2.-1.))*.06+vol(q*33.)*.03;
  float top=uBase-3.2+5.6*smoothstep(.30,.75,vol(vec3(p.x*.0105,.3,p.z*.0105)));
  float d=b*1.75-.70-smoothstep(top-4.,top+2.,p.y)*1.0+smoothstep(uBase-1.,uBase-7.,p.y)*.6;
  return sat(d*4.2);
}
void main(){
  vec3 ro=uCamPos,rd=normalize(vDir);vec3 bg=sky(rd);
  float yT=uBase+6.2,yB=uBase-6.;float t0=0.,t1=130.;
  if(ro.y>yT){if(rd.y>=0.){gl_FragColor=vec4(bg,1.);return;}t0=(yT-ro.y)/rd.y;}
  if(rd.y>0.)t1=min(t1,(yT-ro.y)/rd.y);else if(rd.y<0.)t1=min(t1,(yB-ro.y)/rd.y);
  float n=mix(30.,74.,uQ);float j=h21(gl_FragCoord.xy+fract(uT)*61.);float T=1.;vec3 c=vec3(0.);float t=t0+j*.35;
  float s=dot(rd,uSun);float ph=.55+1.9*pow(sat(s),9.)+.35*pow(sat(s),2.);
  vec3 lit=uSunC*ph*.62;vec3 shd=mix(uZen,uHor,.22)*.52;
  for(float i=0.;i<74.;i++){ if(i>=n||T<.02||t>t1)break;
    vec3 p=ro+rd*t;float d=dens(p);float st=max(.14,t*mix(.05,.026,uQ));
    if(d>.01){
      float l=dens(p+uSun*1.1)*.65+dens(p+uSun*3.)*.5;float sh=exp(-l*2.3);
      vec3 cc=lit*sh*(1.-.55*exp(-d*3.))*1.25+shd*(.5+.5*sat((p.y-uBase+4.)*.16));
      vec3 h=uHero-p;cc+=uHeroC*(.75+1.1*uKick)/(1.+dot(h,h)*.45);
      if(uStorm>0.){float bt=floor(uBeat);vec3 lp=vec3(uCamPos.x+(h11(bt*3.7)-.5)*46.,uBase-1.6,uCamPos.z+9.+26.*h11(bt*7.3));vec3 ld=(p-lp)*vec3(1.,1.6,1.);cc+=vec3(.62,.55,1.)*uStorm*uKick*uKick*9./(1.+dot(ld,ld)*.09)*(.4+.9*vol(p*.09+bt*.37));}
      float a=1.-exp(-d*st*2.1);float fg=exp(-pow(t*.0105,1.8));cc=mix(skyLite(normalize(vec3(rd.x,.03,rd.z)))*.85,cc,fg);
      c+=cc*a*T;T*=1.-a;
    }
    t+=st*(d>.01?1.:1.5);
  }
  c+=T*bg;gl_FragColor=vec4(c,1.);
}
`;

export const SPACE = COMMON + SKY + /* glsl */`
varying vec3 vDir; uniform vec3 uPC,uAir,uSea,uLand; uniform float uPR,uNeb,uDetail; uniform vec3 uNebA,uNebB;
void main(){
  vec3 rd=normalize(vDir);vec3 c=vec3(0.);
  float s=sat(dot(rd,uSun));
  if(uNeb>0.){
    vec3 q=rd*.55;float w=vfbm(q+vec3(uT*.0011,0.,0.));float a=vfbm(q*1.6+w*.7+vec3(0.,uT*.0014,.2));float b=vfbm(q*2.9-w*.9+.5);
    float f=smoothstep(.42,.86,a);float g=pow(sat(1.-abs(b-.5)*5.),3.)*smoothstep(.35,.7,w);
    vec3 neb=uNebA*f*f*.95+uNebB*g*.30*(.3+f)+mix(uNebA,uNebB,sat(b*1.6-.3))*pow(sat(a*1.5-.42),5.)*.55;c+=uNeb*neb*smoothstep(.30,.62,w)*(.8+.4*uLow);
  }
  c+=starField(rd)*(1.-.5*sat(dot(c,vec3(.6))))*1.1;
  c+=uSunC*(smoothstep(.9993,.9997,s)*14.+pow(s,1400.)*5.+pow(s,60.)*.22+pow(s,8.)*.05);
  if(uPR>0.){vec4 p=planet(uCamPos,rd,uPC,uPR,uSun,uDetail,uSea,uLand,uAir);c=c*(1.-p.a)+p.rgb;}
  gl_FragColor=vec4(c,1.);
}
`;

export const ROSE = COMMON + /* glsl */`
varying vec3 vDir; uniform float uZoom,uFold,uHueA,uSplit;
vec4 vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0.),mv=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y),h=h22(i+o);vec2 r=o+.5+.36*sin(uT*.35+TAU*h)-f;float d=dot(r,r);if(d<a){b=a;a=d;id=i+o;mv=r;}else if(d<b)b=d;}
  return vec4(sqrt(b)-sqrt(a),id,sqrt(a));}
vec3 glass(vec2 uv,float seed,out float lead){
  float r=length(uv)+1e-4,an=atan(uv.y,uv.x)+uT*.035*(mod(seed,2.)*2.-1.);
  float fo=uFold;float s=TAU/fo;an=abs(mod(an+s*.5,s)-s*.5);
  float lr=log(r);float z=lr*2.6-uZoom;
  float petal=cos(an*fo*.5);
  vec2 q=vec2(an*fo*.72+.4*sin(z*1.3),z*1.15+petal*.9);
  vec4 v=vor(q*1.25+seed*7.);
  float tier=fract(z*.38);
  lead=smoothstep(.02,.10,v.x)*smoothstep(.0,.055,abs(tier-.5)*1.+.0)*smoothstep(0.,.03,an);
  float hsh=h21(v.yz+seed);
  float hue=uHueA+hsh*.34+floor(z*.38)*.13;
  vec3 c=pal(hue)*pal(hue)*1.2;c=mix(c,vec3(1.,.72,.32),step(.86,hsh));
  float on=.32+.9*pow(.5+.5*sin(uBeat*PI*.5-hsh*17.),6.)+1.5*uKick*step(.72,fract(hsh*7.3+floor(uBeat)*.37));
  float wave=exp(-pow(fract(uBeat*.5)*4.6-1.2-lr*1.4,2.)*3.)*1.2;
  float tex=.7+.6*n2(q*9.);
  return c*(on+wave)*tex*lead*(.6+.7*v.w);
}
void main(){
  vec3 rd=normalize(uCamMat*vec3(0.,0.,-1.));vec3 d=normalize(vDir);vec3 l=d*uCamMat;vec2 uv=l.xy/-l.z;
  vec3 c=vec3(0.);float lead;
  // light shafts: walk toward the centre and gather the glass
  float n=mix(5.,11.,uQ);float j=h21(gl_FragCoord.xy+fract(uT)*37.);vec2 ce=vec2(uPan*.55*uSplit,0.);
  vec2 p=uv-ce;c=glass(p,1.,lead);vec3 g=vec3(0.);float ld;
  for(float i=0.;i<11.;i++){if(i>=n)break;float k=(i+j)/n;g+=glass(p*(1.-k*.62),1.,ld)*(1.-k);}
  c=c*1.05+g/n*1.25;
  float r=length(p);c+=vec3(1.,.82,.55)*(.05/(r*r+.02))*(.55+.8*uMid+.5*uKick)*.55;
  // two voices: a pale halo each, left and right, leaning together
  for(float s=-1.;s<=1.;s+=2.){vec2 h=uv-vec2(s*(.62-.18*sin(uT*.4)),.0);float hr=length(h);float a=atan(h.y,h.x);
    float ring=exp(-pow((hr-.20-.006*sin(a*14.+uT*2.*s)-.035*uMid)*46.,2.))*(.45+.55*pow(.5+.5*sin(a*3.-uT*1.4*s),2.));c+=uSplit*ring*mix(vec3(.35,.7,1.),vec3(1.,.55,.3),s*.5+.5)*1.5;}
  c*=smoothstep(2.4,.35,length(uv));
  gl_FragColor=vec4(c,1.);
}
`;

export const FRACTAL = COMMON + SKY + /* glsl */`
varying vec3 vDir; uniform float uS; uniform vec3 uHero;
vec4 orb;
float map(vec3 p){
  float sc=1.;orb=vec4(1000.);
  for(int i=0;i<8;i++){p=-1.+2.*fract(.5*p+.5);float r2=dot(p,p);orb=min(orb,vec4(abs(p),r2));float k=uS/r2;p*=k;sc*=k;}
  return .25*abs(p.y)/sc;
}
void main(){
  vec3 ro=uCamPos,rd=normalize(vDir);float t=.01;float n=mix(56.,120.,uQ);float gl=0.;bool hit=false;vec4 tr=vec4(1.);float st=0.;
  for(float i=0.;i<120.;i++){if(i>=n)break;float d=map(ro+rd*t);if(d<.00055*t+.0002){hit=true;tr=orb;break;}gl+=exp(-orb.w*9.)*.012;t+=d*.92;st=i;if(t>26.)break;}
  vec3 c=vec3(0.);vec3 cA=uChord;vec3 cB=uChord.zxy;
  if(hit){
    vec3 p=ro+rd*t;float e=.0009*t+.0003;float d0=map(p);vec3 nn=normalize(vec3(map(p+vec3(e,0,0)),map(p+vec3(0,e,0)),map(p+vec3(0,0,e)))-d0+1e-7);
    vec3 L1=normalize(uHero-p);float ld=length(uHero-p);float df=sat(dot(nn,L1));
    float ao=pow(sat(tr.w*2.2),1.4);float fr=pow(1.-sat(dot(nn,-rd)),4.);
    vec3 al=mix(vec3(.10,.09,.12),vec3(.75,.42,.18),sat(tr.y*2.));al=mix(al,vec3(.14,.26,.5),sat(tr.x*tr.z*3.));
    c=al*(df*uChord*5./(1.+ld*ld*.35)+vec3(.05,.06,.10)*ao*2.)+fr*cB*.35*ao;
    c+=pow(sat(dot(reflect(rd,nn),L1)),30.)*uChord*2.2/(1.+ld*.6);
    float et=smoothstep(.10,.0,abs(fract(log(max(tr.w,1e-4))*7.)-.5))*.5+smoothstep(.06,.0,abs(fract(atan(tr.y,tr.x)*12.)-.5))*.35;al*=1.-.55*et;c*=1.-.45*et;c+=uChord*et*.10*(.3+uKick)*ao;c*=.72+.55*vfbm(p*1.7);
    float vein=smoothstep(.055,.0,abs(tr.x-.02-.03*uKick))+smoothstep(.04,.0,abs(tr.z-.03));
    float run=pow(.5+.5*sin(p.z*3.-uBeat*PI+tr.w*9.),5.);c+=vein*mix(cA,vec3(1.,.9,.75),.25)*(.18+1.5*run*(.4+uKick))*1.1;
    c*=exp(-t*.10);
  }
  vec3 fg=mix(uChord*.10,vec3(.02,.02,.05),.5);c=mix(fg,c,exp(-t*.075));
  c+=gl*cA*(.75+1.3*uKick);
  gl_FragColor=vec4(c,1.);
}
`;

export const HYPER = COMMON + /* glsl */`
varying vec3 vDir; uniform float uWarp,uCore,uBurst,uHueA;
void main(){
  vec3 d=normalize(vDir);vec3 l=d;float r=length(l.xy)/max(.0001,abs(l.z));if(l.z<0.)r=8.;float a=atan(l.y,l.x);
  vec3 c=vec3(0.);
  // streaks
  for(float k=0.;k<4.;k++){float seg=70.+k*55.;float id=floor(a/TAU*seg+k*3.3);float h=h11(id+k*91.);float x=fract(a/TAU*seg+k*3.3)-.5;
    float z=1./(r+.02);float ph=fract(z*(.10+.11*h)+uWarp*(.5+h)+h*7.);float s=smoothstep(.55,1.,ph)*smoothstep(1.,.97,ph);
    c+=s*exp(-x*x*26.)*smoothstep(0.,.35,r)*mix(uChord,vec3(.75,.88,1.),h*.6)*(.5+h)*(uBurst>0.?.16:.55);}
  // plasma walls
  vec3 q=vec3(cos(a)*.32,sin(a)*.32,.42/(r+.12)+uWarp*.16);float w=vfbm(q);float v=vfbm(q*vec3(2.1,2.1,1.3)+w*.8);
  float f=pow(sat(1.-abs(v-.5)*4.2),4.);float g=smoothstep(.45,.9,w);
  c+=(uChord*f*.42+mix(uChord,vec3(.22,.10,.95),.7)*g*g*.5)*smoothstep(.02,.6,r)*(.7+.6*uLow+.5*uKick);
  float cr=1./(r*r*(60.-44.*uCore)+.05);c+=mix(uChord,vec3(1.,.93,.82),.6)*cr*(.04+.10*uCore)*(.8+.7*uKick);
  if(uBurst>0.){
    // the star opens: nested shells of torn light
    vec3 ro=uCamPos;float tm=0.;vec3 e=vec3(0.);float n=mix(22.,46.,uQ);float j=h21(gl_FragCoord.xy+fract(uT)*41.);
    float Tr=1.;float R=uBurst;vec3 C=vec3(0.,0.,ro.z+30.);vec3 oc=ro-C;float b=dot(oc,d);float hh=b*b-dot(oc,oc)+R*R*1.45;
    if(hh>0.){float t0=max(0.,-b-sqrt(hh)),t1=-b+sqrt(hh);float st=(t1-t0)/n;
      for(float i=0.;i<46.;i++){if(i>=n)break;vec3 p=oc+d*(t0+(i+j)*st);float pr=length(p)/R;vec3 u=p/max(.001,length(p));
        float tn=vfbm(u*.85+vec3(uT*.004)+pr*.12);float fil=pow(sat(1.-abs(vfbm(u*2.4+tn)-.5)*5.5),3.);
        float sh=exp(-pow((pr-.60-1.05*(tn-.5))*8.,2.));float sh2=exp(-pow((pr-1.0-.5*(tn-.5))*16.,2.));float core=exp(-pr*pr*26.);
        vec3 cc=mix(vec3(1.,.60,.14),vec3(1.,.20,.03),sat(pr*2.2-.6));cc=mix(cc,vec3(.05,.30,1.),sat(pr*2.6-1.9));
        float dd=st/R;e+=Tr*(cc*sh*(.10+7.5*fil*fil)+mix(uChord,vec3(.35,.7,1.),.5)*sh2*(.03+4.2*fil*fil)+vec3(1.,.86,.62)*core*3.2)*dd;Tr*=exp(-dd*(sh*(1.2+7.*(1.-fil)*tn)+sh2*1.2));}
      c=c*.45*Tr+e*2.5*(.75+.6*uKick);}
  }
  gl_FragColor=vec4(c,1.);
}
`;

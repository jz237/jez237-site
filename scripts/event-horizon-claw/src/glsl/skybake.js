import { noiseGLSL } from './noise.js';
// The nebula is a volume, lit from inside by its own hot stars. Ionisation decides which line shines
// where: oxygen close to the star, hydrogen behind it, sulphur and magnesium at the front, dust in the shade.
export const BOX = 2.9;
export const nebulaGLSL = noiseGLSL + /* glsl */ `
uniform vec3 uBlue, uBehind;
#define BOX ${BOX.toFixed(2)}
float sat(float x){ return clamp(x,0.,1.); }
vec3 S1(){ return uBlue*2.05; } vec3 S2(){ return normalize(vec3(-.60,.78,-.20))*1.85; } vec3 S3(){ return normalize(vec3(.42,.90,.20))*1.95; }
float wall(vec3 p){
  float R=length(p); vec3 d=p/R; float lon=atan(d.y,d.x), lat=asin(clamp(d.z,-1.,1.));
  float c=-.22+.28*sin(lon-.55)+.10*sin(lon*2.3+1.1), w=.21+.09*sin(lon*1.7+.4)+.05*sin(lon*5.1);
  float arc=smoothstep(-2.75,-1.5,lon)*(1.-smoothstep(.95,1.65,lon)), y=(lat-c)/w, q=(R-1.95-.18*sin(lon*3.+lat*4.))/.62;
  return exp(-y*y-q*q*q*q)*arc; }
vec3 warp(vec3 q){ return vec3(fbm(q+3.1,3),fbm(q.yzx+7.7,3),fbm(q.zxy+1.3,3)); }
// pillars: dense columns left standing in the wind, each pointing at its star
float pillars(vec3 p,vec3 wv,int n){
  float best=-1.; for(int i=0;i<11*uK;i++){ vec3 u=u3(ivec3(i,17,5)), u2=u3(ivec3(i,91,23)); vec3 s=i<4?S1():i<8?S2():S3(); vec3 n0=normalize(s);
    vec3 e=normalize(cross(n0,vec3(0.,0.,1.))), up=cross(e,n0); float a=(i<4?-2.1:i<8?-1.7:-1.2)+(u.x-.5)*2.6; vec3 ax=normalize(cos(a)*e*(i<4?-1.:1.)+sin(a)*up+(u.y-.4)*.55*n0);
    float h0=.30+.26*u.z, len=.50+.35*u2.x, rad=.045+.045*u2.y; vec3 v=p-s+wv*.09; float t=dot(v,ax); if(t<h0-.15||t>h0+len) continue; float k=(t-h0)/len; float rr=length(v-ax*t);
    float R=rad*(k<.16?sqrt(max(0.,1.-pow(1.-k/.16,2.)))*1.25:mix(.92,2.3,k*k)); best=max(best,(R-rr)/rad); }
  return best; }
// n: octaves carried
float dens(vec3 p,int n){
  float w=wall(p); if(w<.012) return 0.;
  vec3 q=p*1.7, wv=warp(q*.8), q0=q; q+=wv*1.05;
  float big=fbm(q0*.95+wv*.5+31.,3), base=fbm(q,3), mid=ridge(q*2.3+wv,min(n,6)), fine=n>5?ridge(q*9.+wv*4.,n-4)-.4:0.;
  float f=0.,W=0.,near=9.; for(int i=0;i<3*uK;i++){ vec3 s=i==0?S1():i==1?S2():S3(), v=p-s; float L=length(v), k=exp(-L*L*7.)+1e-4; near=min(near,L); f+=k*billow(v/L*5.2+wv*.45+vec3(0.,0.,L*.7+float(i)*7.),min(n,6)); W+=k; } f/=W;
  float open=smoothstep(-.10,.16,big+w*.30-.17);                      // great cavities
  float d=w*.95-.66+base*.95+(mid-.42)*.85-(f-.16)*1.5+fine*.30-(1.-open)*.55;
  float col=pillars(p,wv,n); d=max(d,min(col*.55,.42)+(mid-.42)*.55+fine*.30-.04);
  float dense=smoothstep(.0,.10,d)*(.45+3.6*sat(d*1.5)), thin=.050*w*(.35+1.9*sat(base+.35))*(.35+.65*open);
  return (dense+thin)*smoothstep(.06,.30,near); }
`;
export const voxelGLSL = nebulaGLSL + `layout(location=0) out vec4 o0;uniform float uZ,uN;void main(){ vec3 p=(vec3(gl_FragCoord.xy,uZ+.5)/uN*2.-1.)*BOX; float r=length(p); o0=vec4(r<1.?0.:dens(p,6)/4.5,0.,0.,1.); }`;
export const shadowGLSL = nebulaGLSL + `layout(location=0) out vec4 o0;uniform sampler3D tV;uniform float uZ,uN;
float T(vec3 p,vec3 s){ vec3 v=s-p; float L=length(v), t=0.; for(int i=0;i<40;i++){ float f=(float(i)+.5)/40.; t+=textureLod(tV,(p+v*f)/BOX*.5+.5,0.).r*4.5; } return t*L/40.; }
void main(){ vec3 p=(vec3(gl_FragCoord.xy,uZ+.5)/uN*2.-1.)*BOX; o0=vec4(T(p,S1()),T(p,S2()),T(p,S3()),1.); }`;
export const nebGLSL = `struct Neb { float ha,hb,o3,s2,mg,c4,warm,cool,mol,T; };
`;
export const volumeGLSL = nebGLSL + /* glsl */ `
uniform sampler3D tV,tS;
Neb nebula(vec3 d,float jit,int STEPS,int OCT){
  float j2=fract(jit*7.31); Neb o; o.ha=o.hb=o.o3=o.s2=o.mg=o.c4=o.warm=o.cool=o.mol=0.;
  float T=1., r=1.15, h0=1.7/float(STEPS); r+=h0*jit*.7;
  for(int i=0;i<900;i++){ if(r>2.85||T<.004) break;  vec3 p=d*r, c=p/BOX*.5+.5; float v=max(textureLod(tV,c,0.).r,textureLod(tV,c+d*.012,0.).r)*4.5;
    if(v<.004){ r+=.045; continue; } float h=v>.12?h0*.5:h0*1.2; float n=dens(p,OCT); vec3 tau=textureLod(tS,c,0.).rgb;
    float I=0.,Ih=0.; vec3 wt; int dom=0; float bw=0.; for(int k=0;k<3;k++){ vec3 s=k==0?S1():k==1?S2():S3(); float L2=dot(p-s,p-s), pw=k==0?1.:k==1?.85:.6; wt[k]=pw/(.05+L2); float z=wt[k]*exp(-tau[k]*1.5); if(z>bw){bw=z;dom=k;} }
    if(n>.10){ vec3 s=dom==0?S1():dom==1?S2():S3(), v=normalize(s-p); float t=0.,z=.0012; for(int k=0;k<6;k++){ float dz=z*.95; t+=dens(p+v*(z+dz*(.3+.4*j2)),OCT-1)*dz; z+=dz; } float far=0.; vec3 c2=(p+v*z)/BOX*.5+.5; far=textureLod(tS,c2,0.)[dom]; tau[dom]=mix(tau[dom],t+far,.92); }
    for(int k=0;k<3;k++){ I+=wt[k]*exp(-tau[k]*5.); Ih+=wt[k]*exp(-tau[k]*11.); }
    float x=I/(I+n*.62+.03), fr=4.*x*(1.-x), ne=n*x, em=ne*ne*(1.+.8*ne)+.035*ne, xo=Ih/(Ih+n*1.0+.6);
    float lit=.35+.65*min(I*.5,3.); o.ha+=T*h*em*lit*7.; o.hb+=T*h*em*lit*(.7+1.3*xo); o.o3+=T*h*(em*lit*xo*xo*5.5+ne*xo*xo*1.5); o.s2+=T*h*n*n*fr*fr*lit*1.6;
    o.mg+=T*h*n*fr*.55; o.c4+=T*h*ne*xo*xo*xo*1.6; o.cool+=T*h*n*(1.-x)*I*.10; o.warm+=T*h*n*(1.-x)*(.006+.05*I); o.mol+=T*h*n*(1.-x)*(.12+I*.8);
    T*=exp(-h*n*(1.-.80*x)*30.); r+=h; }
  o.T=T; return o; }
`;
export const veilGLSL = /* glsl */ `
float sheet(vec3 p,float f,float k,int n){ vec3 q=p*f; q+=1.1*vec3(fbm(q+11.,4),fbm(q.zxy+5.,4),fbm(q.yzx+2.,4)); float v=fbm(q,n); return exp(-abs(v)*k); }
void veils(vec3 d,inout Neb o){
  // the unseen part: ultraviolet sheets, brightest behind the falling eye
  float c=dot(d,uBehind), w=exp(-(1.-c)*11.), w2=exp(-(1.-c)*4.); vec3 p=d*1.9;
  vec3 wv=vec3(fbm(p*1.3+2.,4),fbm(p*1.3+6.,4),fbm(p*1.3+9.,4));
  // a soft body of gas first, then dust cut out of it, then the thin shocks folded through it
  float body=sat(.30+1.5*fbm(p*1.15+wv*1.6+4.,8)), dust=sat(ridge(p*1.9+wv*2.2+21.,8)*1.5-.35), fold=sheet(p,1.05,40.,9), fold2=sheet(p*1.02+.7,1.8,55.,8), curl=sat(ridge(p*3.1+wv*3.4+7.,8)-.30);
  float g1=body*body*(1.-.82*dust);
  o.mg+=(w*(.30+.70*o.T)+.05*w2)*(g1*1.05+g1*curl*1.7+(.15+body)*(fold*.62+fold2*.38)*(1.-.6*dust));
  float bodyc=sat(.18+1.6*fbm(p*1.0+wv*1.9+13.,8)), f=sheet(p+8.1,1.15,42.,9), k=sheet(p*1.03+5.7,2.1,56.,8), curl2=sat(ridge(p*2.7+wv*3.1+33.,8)-.30);
  o.c4+=(w*(.30+.70*o.T)+.04*w2)*(bodyc*bodyc*1.6+bodyc*curl2*2.6+(.1+bodyc)*(f*1.0+k*.6));
  float hh=ridge(d*2.4+vec3(2.,5.,1.)+.5*vec3(fbm(d*3.,5),fbm(d*3.+5.,5),fbm(d*3.+9.,5)),8), z=o.T; o.ha+=z*.022*hh*hh*hh; o.hb+=z*.003*hh*hh*hh; }
`;
export const laneGLSL = /* glsl */ `
void lane(vec3 d,inout Neb o){
  vec3 n=normalize(vec3(.35,.42,.84)); float y=dot(d,n)+.05*fbm(d*2.5,4), along=atan(dot(d,cross(n,vec3(0.,0.,1.))),dot(d,normalize(cross(cross(n,vec3(0.,0.,1.)),n))));
  float da=mod(along-2.3+3.14159265,6.2831853)-3.14159265, core=exp(-da*da*1.1), b=exp(-y*y/(.012+.05*core))*(.25+1.2*core)*o.T;
  float dust=ridge(d*3.1+vec3(1.,8.,3.)+.6*vec3(fbm(d*4.,6),fbm(d*4.+3.,6),fbm(d*4.+6.,6)),9), cut=exp(-6.5*sat(dust*1.6-.44)*exp(-y*y/.018)), cl=.7+.9*fbm(d*7.,7);
  o.warm+=.075*b*(.25*pow(cut,.45)+.75*cut)*cl; o.cool+=.010*b*cut*cut*cl; o.mol+=.05*b*(1.-cut); o.T*=mix(1.,cut,.8); }
`;

import {optics} from './optics.js'
// The two inputs are live views. Each path has its own lens, reveal, clock and acoustic gesture.
export const crossings=['Wormhole','Warp drive','Gravitational slingshot','Quantum refraction','Space folding','Hyperspace','Quantum tunneling','Dimensional fracture','Time dilation','Magnetic rail','The long coast','Impossible return']
export const signature=['throat','warp','sling','refract','fold','hyper','tunnel','fracture','dilate','rail','coast','mirror']
const sky=`
varying vec2 uv0;
uniform sampler2D origin,dest,sheet;
uniform float pixels,phase,aspect,season,gentle,evA,evB,sweep;
#define PI 3.141592654
#define TAU 6.283185307
float sp(float a,float b,float x){float q=clamp((x-a)/(b-a),0.,1.);return q*q*(3.-2.*q);}
float h(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float field(vec2 p){vec2 f=fract(p);return texture2D(sheet,(floor(p)+f*f*(3.-2.*f)+.5)/256.).r;}
float cloud(vec2 x){return .54*field(x)+.25*field(x*2.13)+.134*field(x*4.19)+.076*field(x*8.37);}
mat2 spin(float t){return mat2(cos(t),-sin(t),sin(t),cos(t));}
vec2 ax;
vec2 uvAt(vec2 p){return 1.-abs(1.-mod(.5+p/ax,2.));}
vec3 old(vec2 p){return texture2D(origin,uvAt(p)).rgb*evA;}
vec3 nextSky(vec2 p){return texture2D(dest,uvAt(p)).rgb*evB;}
vec3 cool=vec3(.19,.72,1.3),gold=vec3(1.55,.64,.19);
float ring(float d,float s){return exp(-s*abs(d));}
`
const companion=`
// A rotating ice / basalt companion, lit by the two skies as we catch up.
// A short SDF traversal is restricted to the projected bounds of the stone.
float stone(vec3 rd,float s){
 vec3 q=rd;q.xz=spin(s)*q.xz;q.yz=spin(s*.52)*q.yz;
 vec3 v=abs(q);
 float r=length(q*vec3(.75,1.26,.89));
 float shelf=max(dot(v,vec3(.51,.97,.24)),dot(v,vec3(.88,.18,.49)));
 float chip=field(q.xz*3.+q.y*1.38)*.128+field(q.xy*7.+q.z*6.)*.051;
 return max(r-.896,shelf-.87)+chip-.06;
}
vec3 companion(vec3 space,vec2 p,float t,float s,float side){
 float lead=(t-.5)*2.,size=.013+.069*sp(.05,.43,t)-.066*sp(.67,1.,t);
 vec2 pos=vec2(side*(.1+.14*sin(s)*sin(t*PI)+.94*lead*lead*lead),.137*sin(3.5*t+1.7*s)-.051);
 pos.x+=.11*sweep;
 vec2 uv=(p-pos)/size;
 vec3 light=vec3(1.11,.77,.51);
 float v=sin(t*PI);
 vec3 far=space+light*exp(-22.*length(uv))*v;
 if(length(uv)>1.64)return far;
 float rot=s+t*2.19;
 vec3 eye=vec3(uv,1.43),rd=normalize(vec3(.066*uv,-1.));
 vec3 tip=eye;float d=1.;
 for(int j=0;j<18;j++){
    d=stone(tip,rot);tip+=rd*d*.82;
    if(d<.0018||tip.z<-1.21)break;
 }
 if(d>.013||tip.z<-1.19)return far;
 vec3 eps=vec3(.009,0.,0.);
 vec3 n=normalize(vec3(stone(tip+eps,rot),stone(tip+eps.yxy,rot),stone(tip+eps.zyx,rot))-stone(tip,rot));
 vec3 g=tip;g.xz=spin(rot)*g.xz;g.yz=spin(rot*.52)*g.yz;
 float veins=cloud(g.xy*5.+g.z*4.+s),grain=field(g.yz*46.+g.x*21.);
 vec3 l=normalize(vec3(side*(.87-1.31*t),.38,-.29+.43*sin(s)));
 float edge=pow(1.-clamp(-dot(n,rd),0.,1.),3.);
 vec3 albedo=mix(vec3(.12,.15,.23),vec3(.67,.76,.84),veins);
 float seam=exp(-67.*abs(veins+.084*grain-.55));
 vec3 c=(.16+.8*grain)*albedo*(vec3(.027,.057,.11)+light*max(0.,dot(n,l)));
 c+=light*(.68*seam*max(0.,n.y)+.31*edge)+.27*edge*nextSky(p+n.xy*.4);
 c+=light*2.7*pow(max(0.,dot(n,normalize(l-rd))),76.);
 return mix(space,c,sp(0.,.19,t)*sp(1.,.8,t));
}
`
const navigate=`
vec3 travel(vec2 p){
 float t=phase,q=t*t*(3.-2.*t),a=sin(q*PI),pwr=a*(1.-.73*gentle);
 float e=sp(.08,.88,q);float s=season*TAU;float side=cos(s)<0.?-1.:1.;
 vec2 bias=vec2(.085*sin(s),.055*cos(s*2.));
 vec2 x=p-bias*a;float r=max(.0001,length(x)),ang=atan(x.y,x.x);
 vec3 ice=mix(cool,vec3(.26,1.,.73),.5+.5*sin(s));
 {
`
// One distinct program per optical path. Branching across all twelve
// in a single shader is particularly costly on the first D3D11 crossing.
const paths=[`
  // An offset throat with a moving vanishing point and longitudinal windows.
  float bend=s*.37+q*2.5;
  vec2 b=x-pwr*(.091+.057*r)*vec2(sin(4.*r-bend),cos(5.*r-bend-.7));
  float d=max(.0005,length(b)),u=atan(b.y,b.x),z=.52/(d+.13);
  float edge=mix(-.18,1.47,q*q)-d;
  vec2 v=spin(.49*pwr*z*side)*b;
  float wave=cloud(vec2(12.*sin(u+z+s)+9.*cos(u),z*4.-t*12.));
  float channel=cloud(vec2(3.*cos(u*2.+s+z*.61)+1.55*sin(3.*u),z*2.1-t*3.));
  float port=sp(.502,.685,channel)*sp(.14,.42,d);
  float fil=ring(channel-.59,71.)*sp(.17,.4,d);
  vec2 ref=spin(-.5*pwr*(1.-q))*b*(.64+.19*z);
  vec3 interior=nextSky(mix(p,ref,pwr));
  vec3 tube=mix(old(mix(p,v*(.47+.43*wave),pwr)),nextSky(v*1.57+vec2(.12*wave,0.)),port*a);
  vec3 base=mix(tube,interior,sp(-.03,.036,edge));
  float along=ring(fract(1.7*z-t*4.2+.31*wave)-.5,28.);
  float flux=(.32*fil+.054*along+.74*pow(wave,5.))*(1.-sp(.0,.07,edge));
  float lip=.33*ring(edge,34.)+.31*ring(edge,165.);
  return base*(1.-a*.22)+a*(.011+flux+lip)*mix(ice,gold,port)*(1.-.7*gentle);
`,`
  // Light bunches into a bow wave before it fans out behind the traveler.
  float v=sp(.11,.5,t)*sp(.97,.49,t)*(1.-.74*gentle),release=sp(.41,.71,t);
  float pressure=.46+.17*sin(s);
  float cone=exp(-r*2.55);
  float boost=mix(.39,-.41,release);
  vec2 aberrated=p+v*x*(boost-.39*cone);
  vec3 c=vec3(0.);
  for(int i=0;i<9;i++){
   float h1=(float(i)-4.)*.062;
   vec2 u=aberrated+.69*x*v*h1;
   c+=mix(old(u),nextSky(u),release)*vec3(1.+h1*v,.999,1.-h1*v)/9.;
  }
  float acc=.0;
  for(int j=0;j<3;j++){
    float i=float(j),grid=ang*(97.+42.*i)+2.*i;
    float id=floor(grid+870.);
    float f=h(vec2(id,s+i)),z=fract(f+q*(1.14+.27*i));
    float ray=1.-abs(fract(grid)-.5)*2.;
    float spike=sp(.1,.93,ray)*sp(.52,1.,h(vec2(id*.92,3.14+i)));
    acc+=spike*ring(z*z-r,8.+i*4.)*sp(.085,.29,r);
  }
  float bow=ring(r-(.11+.63*sp(.4,.82,t)),44.)*sp(.29,.61,t);
  return c*(1.-v*.18)+v*mix(ice,gold,release)*(.58*acc+.123*bow+.019*ring(r-pressure,7.)+cone*.18);
`,`
  float sl=sp(.09,.91,t);
  vec2 o=vec2(side*(2.85*(sl-.5)),.11-.47*a+.12*a*sin(s));
  vec2 v=p-o;float b=length(v),rad=(.36+.04*sin(s))*a;
  vec2 dir=v/max(b,.001);
  float bendAngle=side*pwr*(.45+.27*exp(-3.*b));
  vec2 bend=spin(bendAngle)*(p-dir*rad*rad/max(.065,b)*(.94-.65*gentle));
  vec3 c=mix(old(bend),nextSky(bend),sp(-.16,.16,(sl-.5)*2.-side*p.x*.31));
  float limb=sp(rad+.006,rad-.003,b);
  float seas=cloud(vec2(atan(dir.y,dir.x)*12.+q*2.,b*18.));
  vec3 night=vec3(.0006,.001,.002)+pow(sp(.14,.99,b/max(.005,rad)),3.)*vec3(.024,.044,.076)*seas;
  c=mix(c,night,limb*a);
  float tangent=sp(-.6,.9,dir.x*side*(1.-2.*sl)+.57*dir.y);
  return c+a*(gold*ring(b-rad,157.)*(.15+1.31*tangent)+ice*.16*ring(b-rad*1.04,31.)*(.23+.86*seas));
`,`
  return refractions(p,t,s,a);
`,`
  float crease=(1.-2.*q)*(ax.x*.75+.55)+.19*cos(p.y*4.+s)*a+.16*sin(4.*p.y)*a;
  float d=x.x*side-crease;
  vec2 bend=vec2(side*.29*pwr*exp(-3.*abs(d)),0.);
  vec3 c=mix(old(p+bend),nextSky(p-bend+vec2(0.,.17*pwr*sin(d*6.))),sp(-.06,.059,d));
  float window=length(x-vec2(side*crease,0.));
  c=mix(c,nextSky(vec2(-p.x,p.y)*.62),sp(.168,.151,window)*a*.76);
  return c+(.3*ring(d,90.)+.045*ring(d,8.)+.17*ring(window-.16,155.))*a*mix(gold,ice,sp(-.1,.1,d));
`,`
  return polychoron(p,t,s,a,side);
`,`
  // The barrier dominates the middle distance. Three protruding paths
  // see the other side at three different displacements before reunion.
  vec2 b=spin(1.02*side)*x;
  float ridges=cloud(b*vec2(3.,8.)+s);
  float wall=.58*ridges+.14*cos(16.*b.x+.66*sin(b.y*6.))+.22;
  float aperture=sp(.17,.55,q-wall*.43);
  vec3 c=mix(old(p),nextSky(p),aperture);
  vec3 extra=vec3(0.);
  for(int i=-1;i<=1;i++){
    float j=float(i);
    float d=b.x-.09*sin(5.*b.y+s+4.*q)-j*(.21+.18*cos(4.*b.y+5.*q))*pwr;
    float trace=.39*ring(d,150.)+.12*ring(d,39.);
    vec2 offset=pwr*spin(-1.02*side)*vec2(j*.16+.068*sin(b.y*4.+s),.14*j);
    extra+=mix(old(p-offset),nextSky(p+offset),sp(.1,.93,q+.155*j))*(.27+.53*ring(d,23.));
    extra+=mix(ice,gold,.5+.5*j)*trace*(.12+.8*ring(.9-1.8*t+b.y*.65,4.));
  }
  c=c*(1.-.74*a)+a*extra;
  return c+a*ice*.15*ring(wall-.54,21.)*(.43+.4*ridges);
`,`
  vec2 b=spin(.7*side)*p;
  float n=cloud(b*vec2(2.,11.)+s);float e0=b.x+.34*(n-.5)+.11*b.y;
  float cut=abs(e0)-(q*q*2.2-.07);
  vec3 c=mix(old(p+b*pwr*.28),nextSky(p-b*pwr*.14),sp(.008,-.008,cut));
  float branch=abs(e0-.28*sin(b.y*10.+n*3.));
  return c+pwr*(gold*ring(cut,180.)+ice*ring(branch,230.)*sp(.45,.06,abs(e0))*sp(.0,.15,cut));
`,`
  return centuries(p,t,s,a,side);
`,`
  // A pitched bundle of field lines slips underneath the viewer. The
  // apparent spacing opens in proportion to distance from the pole.
  vec2 path=spin(side*(.29*sin(s+q*2.5)-.31)*pwr)*x;
  float u=path.x*side,reach=sp(-.65,.61,u+.22*a);
  float track=.09+.21*sin(2.92*u+s+q*4.8)*pwr-.34*reach*reach*a;
  float vert=path.y-track,span=.052+.18*reach;
  vec2 p0=p+vec2(-.1*side*pwr*pwr,.11*track*pwr);
  vec3 bolt=vec3(0.);
  for(int i=0;i<12;i++){
   float j=float(i),dist=2.42*log(max(.22,u+1.47));
   float ang0=j*2.417+2.11*dist+q*9.;
   float pitch=cos(ang0);
   float y=span*(.66*sin(ang0)+.053*(j-5.5));
   float z=vert-y+.009*(field(path*29.+j)-.45);
   float electric=.36+.64*pow(.52+.48*sin(8.*dist-37.*q+j),3.);
   float pixel=ring(z,140./(.49+reach))+.087*ring(z,32.);
   float charge=ring(z,99.)*ring(fract((dist-6.*q)*.38+j*.831)-.5,65.);
   bolt+=(pixel*electric+.85*charge)*mix(ice,gold,.42+.41*sin(j*8.+s))*(.46+.22*pitch);
  }
  float glow=.07*ring(vert,5./(.52+reach));
  return mix(old(p0),nextSky(p0),sp(.15,.86,q+.14*p0.x))+pwr*(bolt*.79+ice*glow);
`,`
  vec2 dr=vec2(-.095,.022)*side*pwr;
  float v=sp(.04,.97,q+(.22*p.x-.08*p.y)*a);
  vec3 space=mix(old(p+dr),nextSky(p-dr),v);
  return companion(space,p,t,s,side);
`,`
  float water=.09*a*(cloud(p*vec2(4.,51.)-vec2(0.,t*3.))-.5);
  float d=p.y+.76-q*1.52+water;
  vec2 m=vec2(p.x,p.y-2.*d+water)*vec2(1.,.89);
  vec3 c=mix(old(p),nextSky(mix(m,p,sp(.35,1.,q))),sp(.014,-.014,d));
  return c+gold*(ring(d,120.)*.48+.1*ring(d,15.))*a;
`]
const emerge=`
 }
}
void main(){
 ax=vec2(aspect,1.);vec2 p=(uv0-.5)*ax;
 if(phase<=0.){gl_FragColor=vec4(texture2D(origin,uv0).rgb*evA,1.);return;}
 vec3 v=travel(p);
 float f=sp(0.,.13,phase)*sp(1.,.87,phase);
 vec3 clearPath=mix(old(p),nextSky(p),sp(.26,.735,phase));
 gl_FragColor=vec4(max(vec3(0.),mix(clearPath,v,f*(1.-gentle*.45))),1.);
}`

export function lens(i){
 return sky+(i===10?companion:optics[i]||'')+navigate+paths[i]+emerge
}

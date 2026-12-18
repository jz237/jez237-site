// Geometry for three of the inter-world flights. The input radiance maps
// are rendered anew for each eye direction, including during exploration.
const polychoron=`
// Transform the camera's 3-space into a different section of a rotating
// four-cube. Intersect its eight half-spaces directly; no SDF step limit.
vec4 cut4(vec4 x,vec4 theta){
 x.xw=spin(theta.x)*x.xw;x.yz=spin(theta.y)*x.yz;
 x.zw=spin(theta.z)*x.zw;x.xy=spin(theta.w)*x.xy;
 return x;
}
float limit4(vec4 q){return max(max(q.x,q.y),max(q.z,q.w));}
vec3 polychoron(vec2 p,float t,float s,float a,float side){
 float u=sp(.05,.94,t),energy=a*(1.-.68*gentle);
 vec2 aim=vec2(.12*sin(s+u*4.)+.12*sweep,.09*cos(s+.7+u*3.))*a;
 vec2 v=spin(.38*side*energy)*(p-aim);
 vec2 lensing=p;
 vec3 glints=vec3(0.);
 float haze=0.;
 for(int j=0;j<6;j++){
   float i=float(j);
   float travel=i*1.88-8.*u;
   float angle=s+1.221*i+u*.59;
   vec3 axis=vec3(.7*cos(angle),.7*sin(angle*.79),travel);
   float size=1.47+.19*sin(i+s);
   vec4 turn=vec4(.74+angle*.81+u*1.3,.42+u+i*.61,-.77+u*2.8+.71*i,.03*s+.54*i-u*1.32);
   vec4 ro=cut4(vec4(-axis,size*(.62*sin(angle+t*4.))),turn);
   vec4 rd=cut4(vec4(v,.96,0.),turn);
   // Guard parallel rays without losing the sign at an axis crossing.
   vec4 inv=(step(vec4(0.),rd)*2.-1.)/max(vec4(.00003),abs(rd));
   vec4 b=-ro*inv,bw=abs(inv)*size;
   float nearT=limit4(b-bw),farT=-limit4(-b-bw);
   float dist=nearT>.04?nearT:farT;
   if(farT>max(.04,nearT)){
     vec4 hit=(ro+dist*rd)/size;
     vec4 c=abs(hit);
     float second=max(max(min(c.x,c.y),min(c.z,c.w)),min(max(c.x,c.y),max(c.z,c.w)));
     float lip=max(0.,1.-second)/max(.08,dist);
     float bar=.00112+1.8/max(520.,pixels);
     float bright=ring(lip,1.54/bar)+.18*ring(lip,59.);
     float border=sp(0.,.19,dist)*sp(12.,2.6,dist);
     float depth=sp(.0,.24,farT-max(0.,nearT));
     float arrival=sp(-3.1,-1.4,travel)*sp(11.,3.,travel);
     vec2 bend=hit.xy*hit.w+hit.zw*hit.x;
     float speed=.58+.42*cos(hit.y*2.+hit.z*2.+u*7.);
     vec3 foil=mix(vec3(.14,.54,1.),vec3(1.,.36,.15),.5+.48*sin(angle+hit.w*2.1));
     glints+=border*arrival*foil*(bright*(.27+.52*speed)+.014*depth);
     lensing+=border*depth*arrival*bend*.079*energy;
     haze=max(haze,depth*arrival*border);
   }
 }
 vec2 z=spin(.08*energy)*lensing;
 vec3 env=mix(old(z),nextSky(mix(z,vec2(-z.x,z.y),.31*energy)),sp(.25,.79,u));
 return env*(1.-.37*haze*energy)+glints*energy;
}

`
const centuries=`
// A dark foreground coast holds its place against a wake of centuries.
// Small points gather along habitable contours and recede before the limb.
vec3 centuries(vec2 p,float t,float s,float a,float side){
 float q=sp(.095,.945,t),u=q*q*(3.-2.*q);
 float fast=(1.-.72*gentle),skew=a*fast;
 vec2 centre=vec2(.121*side,.188);
 vec2 w=p-centre;
 float d=length(w),angle=atan(w.y,w.x);
 vec2 bend=centre+spin(side*skew*(.09+.83*d*d))*w;
 float glow=0.;
 for(int j=0;j<3;j++){
   float z=float(j);
   float n=89.+z*41.,rad=d*n,loopId=floor(rad);
   float base=h(vec2(loopId+10.,s+z*9.)),offset=h(vec2(s+base,loopId));
   float sweep0=.029+u*(1.2+2.1*base);
   float delta=fract((angle*side-sweep0)/TAU+base+.731)-.731;
   float len=(.049+.314*offset)*skew+.0014;
   float m=ring(fract(rad)-.27-.42*offset,6.43);
   float tail=sp(-len,-.002,delta)*sp(.003,-.001,delta);
   glow+=m*sp(.06,.38,d)*(.063*tail+.59*ring(delta,471.))*sp(.56,.97,base);
 }
 vec3 sky=mix(old(bend),nextSky(bend),sp(.14,.91,u+.11*sin(d*8.+s)));
 sky+=mix(cool,gold,q)*skew*glow;
 vec2 light=centre+vec2(.62*side*cos(.31+u*5.4+s),.31*sin(.31+u*5.4+s)-.093);
 float l=length(p-light);
 sky+=skew*(ring(l,14.)*.43+ring(l,167.)*4.)*vec3(1.,.74,.42);
 float radius=1.14+.21*sin(s);
 vec2 x=p-vec2(-.13*side+.05*sweep,-radius-.57+(.71+.055*sin(s))*a);
 float alt=length(x)/radius;
 float rim=ring(alt-1.,91.);
 vec3 air=mix(vec3(.085,.415,1.03),vec3(1.,.35,.12),sp(.71,.97,u));
 if(alt<=1.001){
   vec3 N=vec3(x/radius,sqrt(max(.0,1.-alt*alt)));
   vec3 sun=normalize(vec3(light.x*1.4,.64+light.y,.77*cos(1.61+u*5.4+s)));
   vec3 g=N;g.yz=spin(.67)*g.yz;g.xz=spin(.09*u+s)*g.xz;
   vec2 uv=g.xz*5.13+season*101.;
   float water=cloud(uv*1.28);
   float fractal=cloud(uv*13.+3.2*water);
   float r=water+.173*(fractal-.5);
   float land=sp(.483,.489,r);
   float city=field(uv*108.+.49*fractal);
   float pockets=field(uv*17.+water*1.5);
   float coast=exp(-17.*abs(r-.51));
   float life=sp(.12,.52,u)*sp(.9,.55,u);
   float flash=sp(.59,.82,city+.1*fractal)*sp(.56,.87,pockets)*life+.039*sp(.56,.99,city);
   float sol=dot(N,sun);
   vec3 fieldColor=mix(vec3(.013,.051,.11),mix(vec3(.023,.084,.057),vec3(.18,.139,.07),fractal),land);
   vec3 lit=fieldColor*(.059+1.04*sp(-.13,1.,sol));
   lit+=vec3(2.3,.97,.24)*flash*coast*(.21+1.54*life)*(.21+.79*land);
   vec2 vapour=spin(.37*u)*uv+vec2(.19*fast*t,0.);
   float vapor=cloud(vapour*2.36+vec2(water,.13));
   lit=mix(lit,vec3(.057,.09,.126)+.23*max(.0,sol),sp(.5,.84,vapor));
   lit+=air*(.26*pow(alt,13.)+.31*rim);
   sky=mix(sky,lit,sp(1.001,.999,alt));
 }
 return sky+air*(.24*rim+.041*ring(alt-1.,17.))*a;
}

`
const refractions=`
vec3 refractions(vec2 p,float t,float s,float a){
 vec2 pupil=vec2(.12*sin(s+t*2.)+.14*sweep,.14*cos(.5*s+t*4.1));
 vec2 x=spin(s)*(p-pupil);
 float u=sp(.05,.96,t);
 float f=x.x+.28*sin(3.*x.y+u*5.)+.17*x.y*x.y;
 float warp=(1.-.76*gentle)*a;
 float span=.163+.085*sin(3.17*u);
 vec3 c=vec3(0.);
 float total=0.;
 for(int i=-2;i<=2;i++){
    float j=float(i),off=f-span*j;
    float focus=exp(-off*off/(span*span*1.08))+.047;
    float curve=(.32*cos(4.7*x.y+u*3.+j)+.37*off);
    vec2 bf=vec2(j*.166+off*.46,curve*abs(j)*.36+.079*sin(9.*f+t*3.));
    vec2 dir=spin(-s)*bf*warp;
    vec3 sampleA=old(p-dir),sampleB=nextSky(p+dir);
    vec3 rays=mix(sampleA,sampleB,sp(.12,.86,u+.095*j));
    vec3 filter1=mix(vec3(1.),vec3(1.+j*.35,.97,1.-j*.36),warp);
    c+=rays*filter1*focus;
    total+=focus;
 }
 float width=abs(fract(f/span+.064*sin(5.*x.y+s)+.1*u)-.5);
 float glow=.22*ring(width,86.)+.084*ring(width,17.);
 return c/total+mix(cool,gold,.5+.5*sin(f*13.+s))*warp*glow;
}
`

export const optics={3:refractions,5:polychoron,8:centuries}

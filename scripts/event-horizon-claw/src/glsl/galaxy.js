import { noiseGLSL } from './noise.js';
// A barred spiral seen at an angle: two passes of dust in front of and behind the bulge, sheared arms,
// blue clusters on their leading edges. R old stars, G young stars, B H-alpha, A surface grain.
export const galaxyGLSL = noiseGLSL + /* glsl */ `uniform float uN; out vec4 o;
float sat(float x){return clamp(x,0.,1.);}
// seamless threads for the alpha channel: 24 cells to a side, used as surface grain and as close-up gas detail
float gp(vec2 p,int P,int s){ ivec2 i=ivec2(floor(p)); vec2 f=p-vec2(i), u=f*f*f*(f*(f*6.-15.)+10.);
#define H(a,b) dot(h3(ivec3((i.x+a+P*64)%P,(i.y+b+P*64)%P,s)).xy,f-vec2(a,b))
 return mix(mix(H(0,0),H(1,0),u.x),mix(H(0,1),H(1,1),u.x),u.y); }
float threads(vec2 u){ float a=.5,s=0.,w=1.; int P=24; vec2 q=u*24.; q+=.55*vec2(gp(u*12.,12,40),gp(u*12.,12,41)); for(int i=0;i<6*uK;i++){ float v=1.-abs(gp(q,P,i))*2.1; v*=v; v*=w; w=clamp(v*1.8,0.,1.); s+=a*v; q*=2.; P*=2; a*=.52; } return s; } const float INC=.30;
void main(){ vec2 u=gl_FragCoord.xy/uN*2.-1.; vec2 p=vec2(u.x,u.y/INC); float r=length(p), th=atan(p.y,p.x); vec3 q=vec3(p*1.2,2.);
  float lr=log(max(r,.02)); float pitch=3.1; float ph=th-pitch*lr*1.; vec2 w=vec2(fbm(vec3(p*3.,1.),5),fbm(vec3(p*3.,7.),5));
  float arm=.5+.5*cos(2.*(ph+w.x*1.1)); float arm2=.5+.5*cos(4.*(ph+.5+w.y*1.2)); float a=pow(arm,2.6)+.35*pow(arm2,3.);
  vec2 sh=vec2(lr*4.5,ph*1.4); vec3 sp=vec3(sh.x+w.x,cos(ph),sin(ph)); float fl=ridge(vec3(lr*7.+w.y,cos(ph)*2.4,sin(ph)*2.4),8), cl=ridge(vec3(p*9.+w*2.,3.),7);
  float disk=exp(-r*4.6)*smoothstep(1.,.72,r), young=a*exp(-r*3.6)*1.5*smoothstep(.07,.2,r)*smoothstep(1.,.7,r);
  float bz=length(vec2(u.x,u.y*1.45)); float bulge=.9*exp(-pow(bz/.055,.62)*1.25)*3.2;
  float lane=pow(.5+.5*cos(2.*(ph+.33+w.x*1.6)),4.); float patchy=sat(.45+1.9*fbm(vec3(p*5.+w,11.),6)); float dust=(.12+lane*1.25)*patchy*sat(fl*1.5-.25+.8*fbm(vec3(p*16.,3.),6))*smoothstep(.04,.14,r)*exp(-r*2.)*3.2;
  float front=u.y<0.?1.:.35; float cut=exp(-dust), cutB=mix(1.,exp(-dust*1.6),front);
  float grain=.6+.8*sat(cl*1.4-.1); float knots=pow(sat(cl*1.7-.62),2.)*8.;
  o=vec4(disk*.85*cut*(.8+.4*a)+bulge*cutB, young*(1.4*grain+knots*1.4)*mix(cut,1.,.12)*1.6, young*knots*cut*.55, threads(gl_FragCoord.xy/uN)); 
  float edge=smoothstep(1.,.86,max(abs(u.x),abs(u.y))); o.rgb=max(o.rgb,0.)*edge; }`;

// Shared shader code. The light front is the only light that matters: F(p) tells any point how far it is behind it.
export const noiseGLSL = /* glsl */ `
#ifndef EES_NOISE
#define EES_NOISE
uint uh(uvec2 v){ v=v*1664525u+1013904223u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; v^=v>>16u; v.x+=v.y*1664525u; v.y+=v.x*1664525u; return v.x^(v.x>>16u); }
float hs(vec2 c){ return float(uh(uvec2(ivec2(floor(c))+ivec2(1<<20))))*(1./4294967295.); }
float vn(vec2 p){ vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.); return mix(mix(hs(i),hs(i+vec2(1,0)),u.x),mix(hs(i+vec2(0,1)),hs(i+1.),u.x),u.y)*2.-1.; }
float fb(vec2 p,int n){ float a=.5,s=0.; for(int i=0;i<n;i++){ s+=a*vn(p); p=mat2(1.6,-1.2,1.2,1.6)*p+13.7; a*=.5; } return s; }
#endif
`;
export const frontGLSL = noiseGLSL + /* glsl */ `
#ifndef EES_FRONT
#define EES_FRONT
uniform float uR, uGlow, uFT, uGust, uV; uniform vec2 uL0; uniform vec3 uLight;     // front radius, light per m2, film seconds, first light, colour*radiance of lit ground
float behind(vec2 p){ return uR-length(p-uL0); }                               // metres behind the front (negative: not yet)
// a light takes about a quarter of a second to kindle once the front has passed; uV is how far the front goes in that time
float kindle(float d,float r){ return d<=0.?0.:1.-exp(-d/(uV*(.09+.6*clamp(r,0.,1.))+.5)); }
float flare(float d){ return d<=0.?1.:1.+2.1*exp(-d/(uV*1.1+2.)); } // new lights burn a little brighter for their first moment
vec2 toLight(vec2 p){ return normalize(uL0-p); }
// how much of the lower half-space is lit, seen from height h, at signed distance d
float litBelow(float d,float h){ return .5+.5*d/sqrt(d*d+h*h+1.); }
// near the eye each light makes its own small pool; farther off they average out
vec2 seat(vec2 q){ return q+(vec2(hs(q+91.),hs(q+53.))-.5)*.88; }
float pool(vec2 xz,float dist){ float k=smoothstep(46.,14.,dist); if(k<=0.) return 1.; float s=0.; vec2 c=floor(xz)+.5; for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 e=xz-seat(c+vec2(i,j)); float h=dot(e,e)+.085; s+=.05/(h*sqrt(h)); } return mix(1.,.03+1.1*s,k); }
// irradiance / pi on a surface: lights on its own square metre, lit country around it, the glow of the air ahead of the front
vec3 frontLight(vec3 p,vec3 n,float own){ float d=behind(p.xz); vec2 f=toLight(p.xz); float h=max(p.y,1.)+1.;
  float below=litBelow(d,h)*(own>0.?clamp(own,.10,2.2):1.), on=kindle(d+.5,.5)*flare(d); float side=max(0.,dot(n.xz,f)); 
  float dir_=dot(n.xz,f)*exp(-max(d,0.)/5200.)*step(0.,d); float a=below*(.5-.5*n.y)*(1.+.75*dir_)+on*own*max(n.y,0.)*.85+(1.-on)*side*(.5*(1.-(-min(d,0.))/sqrt(d*d+3600.))+.42*smoothstep(2000.,9000.,uR)*(450./sqrt(d*d+202500.))*(.55+.45*n.y+.0)*1.6);
  float dome=uGlow*max(0.,.35+.45*dot(n,normalize(vec3(f.x,.42,f.y)))+.2*n.y); return uLight*(a+dome); }
#endif
`;
export const cellsGLSL = /* glsl */ `
// One light per square metre, on if the front has passed its centre. Near: the point itself. Far: the correct average, with a grain that never crawls.
vec3 cells(vec2 xz,float grain){ vec2 fx=dFdx(xz),fy=dFdy(xz); float w=max(length(fx),length(fy)), thin=min(length(fx),length(fy)); float d=behind(xz); if(d<-2.) return vec3(0.); float avg=smoothstep(-.5*w-.5,.5*w+.5,d)*kindle(max(d,0.)+.3*w,.5+.9*vn(xz/(uV*.9+3.)));
  float far=smoothstep(.12,.55,w); vec3 c=vec3(0.); if(far<1.){ for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 q=floor(xz)+.5+vec2(i,j); float on=kindle(uR-length(q-uL0),hs(q)); vec2 e=xz-seat(q); float r2=dot(e,e); c+=uLight*on*(.05/(r2+.10)-.022)*smoothstep(1.7,.9,r2); } }
  float lv=max(0.,log2(max(w,1e-3)*2.)); float l0=floor(lv), fr=lv-l0; float s0=exp2(l0); vec2 a0=mat2(.8,.6,-.6,.8)*xz/s0, a1=mat2(.6,.8,-.8,.6)*xz/(s0*2.); float g0=.5+.62*vn(a0*1.3)+.38*vn(a0*2.9+7.), g1=.5+.62*vn(a1*1.3)+.38*vn(a1*2.9+7.); float g=clamp(mix(g0,g1,fr),0.,1.3); g=1.+grain*(g*g*g*3.1-.72);
  return mix(c,uLight*avg*max(g,.08)*.54*flare(d),far); }
`;
export const skyGLSL = /* glsl */ `
#define PI 3.14159265
vec2 eq(vec3 d){ return vec2(atan(d.x,-d.z)/(2.*PI)+.5,asin(clamp(d.y,-1.,1.))/PI+.5); }
`;

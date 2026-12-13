// Project microstructure across the flank and over both edges without
// a seam where the pattern turns towards the head or the belly.
export const nacre=/*glsl*/`
varying vec3 bodyX,bodyY,skinN;
vec3 detail(vec3 p,float freq){
 vec3 a=abs(skinN);
 a=a*a;a=a*a;
 a/=max(.0001,a.x+a.y+a.z);
 vec2 phase=vec2(variant*.723,kind*.228);
 return a.x*texture2D(stone,p.zy*freq+phase).rgb+
        a.y*texture2D(stone,p.xz*freq-phase).rgb+
        a.z*texture2D(stone,p.xy*freq+phase.yx).rgb-.5;
}
// On the two tangs, use a staggered field of small, overlapping plates.
// Rows tighten at the stalk and curve up towards the lateral line. The
// relief is resolved only while there are several pixels to a scale.
void overlap(inout vec3 c,inout vec3 n,inout vec3 sheen,vec3 V,vec3 H,vec3 grain,vec3 wash){
 float face=smoothstep(.007,.049,abs(local.z));
 vec2 p=local.xy;
 float roll=sat(dot(n,V));
 float blue=kind==2.?1.:0.;
 float lift=sin(p.x*5.419+.255+variant*.813);
 float bend=.019*lift+.051*sin(p.x*3.56-.34);
 float back=smoothstep(-.368,-.083,p.x)*(1.-smoothstep(.141,.33,p.x));
 float fit=1.-smoothstep(.176,.249,p.x);
 float size=mix(104.,135.,blue);
 vec2 f=vec2(p.x+.106*p.y-.18*p.y*p.y,
     (p.y-bend)*(.836+.222*(1.-back))+.0068*sin(15.02*p.x+4.77*p.y));
 f+=.0029*wash.xz+.00062*grain.yz;
 f*=vec2(size,size*1.214);
 f.x+=.29*sin(f.y*.44+1.64)+.22*lift;
 f+=variant*17.06;
 vec2 footprint=fwidth(f);
 float pixel=max(footprint.x,footprint.y);
 float focus=1.-smoothstep(.184,.652,pixel);
 float resolve=face*fit*focus;
 // Find a scale in one of two staggered rows. Give each its own
 // tangent so glints follow the fish as it changes orientation.
 vec2 a=fract(f)-.5,b=fract(f-.5)-.5;
 vec2 q=dot(a,a)<dot(b,b)?a:b;
 vec2 cell=f-q;
 float seed=hash(cell);
 float slope=hash(cell+vec2(1.285,13.1));
 float cap=q.x-.131+1.94*q.y*q.y+.061*(seed-.55)+.031*grain.r;
 float ridge=peak((cap+.045)/(.094+.22*pixel));
 float split=peak((cap-.081)/(.053+.28*pixel));
 float roof=1.-smoothstep(.409,.537,abs(q.y)*1.75);
 float coat=resolve*roof;
 vec3 tilt=bodyX*(.091*(seed-.55)+.167*cap+.068*ridge)+bodyY*(.092*(slope-.5)+.263*q.y+.37*q.y*ridge);
 n=normalize(n+tilt*coat);
 float wire=pow(sat(dot(n,H)),111.);
 float glass=pow(sat(dot(n,H)),22.);
 float intensity=.792+.322*seed+.047*slope+.047*grain.g;
 float edge=(.094*ridge-.193*split);
 c*=1.+(intensity-1.+edge)*coat;
 if(kind==2.){
   float cobalt=smoothstep(.063,.496,c.b-c.r);
   float angle=.5+.5*cos(5.3*roll+1.91*wash.g+1.371*n.y+.274*grain.r+3.*p.y);
   float iodide=.227+.641*back;
   vec3 depth=mix(vec3(.581,.768,1.022),vec3(1.23,1.261,1.026),angle);
   c*=mix(vec3(1.),depth,.61*cobalt*face);
   c+=vec3(.006,.014,.028)*sat(.56+.386*angle+.237*wash.x)*face*(1.-cobalt);
   sheen+=vec3(.096,.361,.76)*(.004+.015*glass)*face*iodide;
 }else{
   float citron=.084*seed+.067*ridge+.33*glass;
   c*=mix(vec3(1.),vec3(1.071,.963,.89),coat*citron);
 }
 vec3 mirror=mix(vec3(.778,.874,.529),vec3(.343,.717,1.),blue);
 float band=.16+.41*ridge+.386*seed;
 float catchLight=coat*band;
 sheen+=mirror*catchLight*((.009+.057*glass+.175*wire)*slope+.007*ridge);
}
`;

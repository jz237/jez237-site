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
 float size=mix(92.,119.,blue);
 vec2 f=vec2(p.x+.106*p.y-.18*p.y*p.y,
     (p.y-bend)*(.836+.222*(1.-back))+.0068*sin(15.02*p.x+4.77*p.y));
 f+=.0014*wash.xz+.00053*grain.yz;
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
 float healed=smoothstep(.935,.997,seed)*smoothstep(.38,.91,slope);
 float intensity=.878+.208*seed+.037*slope+.039*grain.g-.121*healed;
 c+=vec3(.022,.011,.004)*coat*healed*ridge;
 // Fine growth rings resolve into the scale, then fade before aliasing.
 float rings=cos(43.*cap+2.7*grain.r+3.11*seed)*(1.-smoothstep(.025,.124,pixel));
 float edge=(.161*ridge-.222*split)+.044*rings;
 c*=1.+(intensity-1.+edge)*coat;
 if(kind==2.){
   float cobalt=smoothstep(.063,.496,c.b-c.r);
   float angle=.5+.5*cos(5.3*roll+1.91*wash.g+1.371*n.y+.274*grain.r+3.*p.y);
   float iridescence=.227+.641*back;
   vec3 depth=mix(vec3(.581,.768,1.022),vec3(1.23,1.261,1.026),angle);
   c*=mix(vec3(1.),depth,.61*cobalt*face);
   c+=vec3(.006,.014,.028)*sat(.56+.386*angle+.237*wash.x)*face*(1.-cobalt);
   sheen+=vec3(.096,.361,.76)*(.004+.015*glass)*face*iridescence;
 }else{
   float citron=.084*seed+.067*ridge+.33*glass;
   c*=mix(vec3(1.),vec3(1.071,.963,.89),coat*citron);
 }
 vec3 mirror=mix(vec3(.778,.874,.529),vec3(.343,.717,1.),blue);
 float band=.16+.41*ridge+.386*seed;
 float catchLight=coat*band;
 sheen+=mirror*catchLight*((.006+.071*glass+.171*wire)*slope+.015*ridge);

 // A shallow arc of sensory pores runs from the operculum to
 // the caudal peduncle. Give it a slight trough and a pale rim.
 float height=mix(.117,.127,blue);
 float distanceY=p.y-height*smoothstep(-.334,.139,p.x)+.003+.0046*sin(11.*p.x+1.86);
 float pad=fwidth(distanceY);
 float strip=fit*smoothstep(-.331,-.234,p.x)*face;
 float width=.0016+.636*pad;
 float trace=strip*peak(distanceY/width)*(.0016/width);
 float line=strip*peak(distanceY/.011);
 float holes=.5+.5*cos(486.*p.x+24.*p.y+.159*grain.r);
 float pores=trace*sq(sq(holes))*(1.-smoothstep(.001,.009,pad));
 c*=1.-.26*pores;
 n=normalize(n-.063*bodyY*trace*distanceY/width);
 c+=mirror*(.03*trace+.029*line*(1.-blue)*(.6+.4*wash.b));

 // Each scale carries lamellae tilted towards the head. The wider
 // reflection comes from the whole row, the narrow one from the
 // free edge. Use the direction of the overhead surface in addition
 // to the sun so the wet flank still turns in diffuse light.
 float side=sat(dot(n,bodyY));
 vec3 crown=normalize(vec3(-.147,1.,.208)+V*1.086);
 vec3 plate=normalize(n+bodyX*(.109+.106*wash.b)+bodyY*(.058+.051*grain.x));
 float light=sat(dot(plate,crown));
 float opening=pow(light,11.);
 float ceiling=pow(light,57.);
 float sideGlint=sat(dot(plate,normalize(H+.16*bodyX+.28*bodyY)));
 float flash=pow(sideGlint,96.);
 float turn=opening*(.083+.492*side)+.713*glass+.374*ceiling;
 float blotch=sat(.592+.77*wash.r+.31*grain.g);
 float sheet=sq(sat(dot(plate,V)));
 float wing=strip*peak((distanceY+.035+.012*lift)/.042);
 float flank=face*(.54+.459*fit);
 vec3 reflection=mix(vec3(.973,.832,.411),vec3(.209,.439,.91),blue);
 float field=(.051*turn+.009*sheet+.026*wing*sheet)*(.48+.746*blotch);
 // A shallow change of colour travels along the overlapping edges.
 float rolloff=clamp(dot(plate,V),.0,1.);
 vec3 edgeTint=mix(vec3(.69,1.14,1.21),vec3(1.12,1.04,.91),rolloff);
 sheen+=reflection*field*flank*edgeTint;
 sheen+=edgeTint*flank*catchLight*.052*(1.-rolloff);
 sheen+=vec3(.81,.967,1.03)*flank*(.099*ceiling+.142*flash)*(.25+.53*blotch);
 sheen+=reflection*catchLight*(.023+.117*turn+.247*flash)*(.182+.83*seed);

 // Light spreads through the thin edge and skin before reaching the
 // viewer. Keep the reflective navy saddle distinct from the blue.
 if(kind==2.){
   float enamel=smoothstep(.029,.379,c.b-c.r);
   float azure=sat(.497+.275*lift+.186*wash.b-.43*dot(n,bodyY));
   c*=mix(vec3(1.),mix(vec3(.939,.918,.928),vec3(.691,1.229,1.177),azure),enamel);
   c+=vec3(.009,.046,.067)*enamel*(.224+.657*blotch+.409*wing);
   sheen+=vec3(.018,.047,.153)*enamel*(.084+.621*turn+.156*sheet+.101*side+.132*blotch);
 }else{
   float pale=smoothstep(.086,.224,distanceY*-1.);
   float thin=1.-smoothstep(.008,.062,abs(local.z));
   float pigment=smoothstep(.084,.52,c.r-c.b);
   c*=mix(vec3(1.),vec3(1.184,1.071,.743),pigment);
   c+=vec3(.122,.063,.015)*pigment*pale;
   float spread=sat(.428+.276*blotch+.299*face+.109*dot(n,bodyY)-.286*thin);
   sheen+=vec3(1.103,.764,.006)*pigment*spread*(.089+.043*side+.027*thin);
   sheen+=vec3(.193,.166,.068)*pale*face*(.068+.091*blotch);
   // Cool the flank below the pale streak as daylight recedes.
   c+=vec3(.35,.267,.146)*line*sq(1.-day);
 }
}
`;

// Analytic first-person crossings, between two continuously rendered scenes.
// In the long shafts, intersect several moving cross-sections in eye space;
// advancing the rail changes their depth, not just the screen-space scale.
export const windows=[4.5,3.64,5.4,3.19,4.1,4.58,5.1,5.44,6.52,5.9]
export const passages=`
const float TAU=6.2831853;
float sat1(float x){return clamp(x,0.,1.);}
float rise(float a,float b,float x){return smoothstep(0.,1.,(x-a)/(b-a));}
float phash(float n){return fract(sin(mod(n,1637.)*31.719)*437.17);}
mat2 roll(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float etch(float d,float w,float px){return 1.-smoothstep(w,w+px,abs(d));}
vec3 nextRay(vec2 q,vec2 aspect,float shift){
 vec2 dest=q/aspect+.5;
 vec3 c=texture2D(future,clamp(dest,.001,.999)).rgb;
 c.r=texture2D(future,clamp(dest+shift*q,.001,.999)).r;
 c.b=texture2D(future,clamp(dest-shift*q,.001,.999)).b;
 return c;
}
vec3 wall(vec3 c,vec2 ray,float phase,float amp,float gate){
 bool gem=gate==2., gear=gate==6., deep=gate==9.;
 vec3 cold=gem?vec3(.25,.67,.87):vec3(.16,.32,.41);
 vec3 metal=deep?vec3(.95,.32,.14):vec3(.88,.49,.18);
 float z0=phase*(gear?5.8:gem?10.:12.);
 vec2 tilt=vec2(.34*sin(phase*6.),-.21*cos(phase*3.14));
 // Draw back to front. A given section keeps its identity as the eye passes it.
 for(int i=9;i>=0;i--){
  float j=floor(z0)+float(i)+1.;
  float z=(j-z0)*.97;
  vec2 h=ray*z+.031*tilt*z*z*amp;
  float rad=length(h);
  float a=atan(h.y,h.x+.00001)+j*.43+(.11+phase)*(mod(j,2.)-.5);
  float span=rise(.34,1.33,z)*rise(9.53,6.3,z)*amp;
  if(rad<.31||rad>2.69||span<.002)continue;
  float px=.001+.0015*z;
  float flutes=gem?7.:deep?5.:12.;
  float facet=fract(a/TAU*flutes)-.5;
  rad*=cos(TAU/flutes*facet);
  float centre=1.+.18*cos(j*1.57);
  float band=rad-centre;
  float k=sin(a*2.+j*2.47);
  float sun=pow(sat1(.5+.5*cos(a+.47*j)),12.);
  float tick=abs(fract(a*16.55)-.5);
  if(gem){
   float f=rise(-.09,.01,band)*rise(.74,.24,band);
   float glint=pow(sat1(.5+.5*sin(13.*a+j+rad*5.)),7.);
   vec2 refr=vec2(cos(a+facet),sin(a+facet))*.27;
   vec3 echo=texture2D(color,.5+refr*fract(j*.52)).rgb;
   vec3 quartz=cold*(.068+.19*k*k+.074*glint)+vec3(.81,.45,.26)*sun*.37;
   quartz+=cold*(etch(band,.005,px)*.83+etch(facet,.007,px)*.61);
   c=mix(c,quartz+.51*echo,f*span*.69);
   c+=cold*etch(band,.002,px)*span*.42;
  }else{
   float tooth=rise(.15,.22,tick);
   float ring=etch(band,.047+.047*tooth,px);
   float bevel=etch(abs(band)-.041,.009,px)+.56*etch(band-.131,.003,px);
   float boss=etch(length(vec2(facet,band))-.054,.013,px);
   float spoke=etch(facet,.015+.036*abs(band),px)*rise(.51,.22,abs(band-.18));
   float brass=.14+.83*sun+.33*k*k;
   float flute=.28+.72*pow(sat1(.5+.5*sin(a*34.+phase*16.)),5.);
   vec3 body=metal*brass*(.18+.62*bevel+.17*tooth)+cold*(.087+.08*k);
   c=mix(c,body*(.34+.66*ring),max(ring,spoke)*span);
   c+=span*(metal*(.61*boss+bevel*(.28+sun))+cold*flute*etch(band+.116,.005,px));
  }
 }
 return c;
}
vec3 transit(vec3 source,vec2 tex,float gate,float m){
 vec2 aspect=vec2(pixel.y/pixel.x,1.);
 float phase=m*m*(3.-2.*m);
 float amp=sin(phase*3.14159265);
 float farEdge=length(aspect)*.5;
 vec2 q=(tex-.5)*aspect;
 vec2 p=q;
 float l=length(p),a=atan(p.y,p.x+.000001),d=l/farEdge;
 vec3 through=source;
 float rollRate=(gate==8.?1.36:gate==0.?.62:.23);
 vec2 tunnel=roll(rollRate*amp)*p;
 float start=.05+.95*rise(.07,.52,m);
 float exit=rise(.5,1.,m);
 float iris=.013+.12*start+exit*(farEdge+.27);
 vec3 behind=texture2D(color,.5+tunnel/aspect*(1.-.58*amp)).rgb;
 vec3 ahead=nextRay(roll(-.27*amp)*q*(1.-.62*amp),aspect,.006*amp);
 vec3 glint=vec3(.39,.73,1.);
 if(gate>9.5){
  // Enter a red corundum bearing, a curled sheet of water or the
  // fleck of verdigris which appears to cover an entire continent.
  float f=sin(phase*3.14159);
  float radius=phase*(farEdge+.26)-.115;
  float h=l-radius;
  if(gate==10.)h+=.036*cos(12.*a+.45*phase)*amp;
  if(gate==11.)h+=f*(.077*sin(p.x*8.+phase*5.)+.19*p.y);
  if(gate==12.)h+=f*(.09*sin(a*3.2+phase*4.3)+.013*cos(57.*a));
  float line=exp(-11.*abs(h))*amp;
  vec2 ray=normalize(p+vec2(.0001))*line;
  behind=texture2D(color,.5+(p*(1.-.30*amp)-.038*ray)/aspect).rgb;
  ahead=nextRay(p*(1.-.31*amp)+.067*ray,aspect,.009*line);
  vec3 rim=gate==10.?vec3(.89,.055,.026):gate==11.?vec3(.34,.72,.88):vec3(.69,.38,.123);
  through=mix(behind,ahead,rise(.134,-.104,h));
  through+=line*(.135+.22*exp(-80.*abs(h)))*rim;
 }else if(gate==0.||gate==7.){
  // A second, inverted image of the next sky runs round the Einstein arc.
  float ring=mix(.073,.24,amp);
  float shear=amp*.034/max(.009,.018+l*l);
  vec2 h=roll((gate==0.?.43:-.76)*shear)*q;
  vec2 reflected=h*(1.-amp*ring*ring/(.002+l*l));
  vec3 farSide=nextRay(reflected,aspect,.017*amp);
  behind=texture2D(color,.5+h/aspect*(1.-amp*.33)).rgb;
  float arc=exp(-52.*abs(l-ring));
  vec3 echo=nextRay(-h*min(2.8,ring/max(.01,l)),aspect,.013*amp);
  through=mix(behind,farSide,rise(-.13,.13,iris-l));
  through=mix(through,echo,arc*amp*.53);
  through+=mix(glint,vec3(1.,.46,.17),float(gate==7.))*amp*arc*(.22+.45*pow(sat1(cos(a+phase*6.)),4.));
  if(gate==0.){
   float field=fract(a*128./TAU),id=floor(a*128./TAU);
   float ray=etch(field-.5,.011,.047);
   float dist=fract(phash(id)+phase*3.73-log(.03+l)*.46);
   through+=glint*amp*ray*pow(dist,6.)*rise(.18,.56,l)*phash(5.*id)*.82;
  }
 }else if(gate==8.){
  // As the observer's own clock stalls, the external sky winds past.
  float throat=iris+.078*amp;
  float h=l-throat;
  float pulse=exp(-abs(h)*12.);
  float winding=.46*amp/(.137+l);
  vec2 foldRay=roll(-winding)*q*(1.-.8*amp);
  vec3 internal=nextRay(foldRay,aspect,.021*amp);
  vec2 bend=roll(winding*.56)*q*(1.-amp*.59);
  vec3 outside=texture2D(color,.5+bend/aspect).rgb;
  float red=.5+.5*sin(a+.72*winding);
  vec3 edge=mix(vec3(.21,.63,1.),vec3(1.,.38,.115),red);
  vec3 seam=vec3(0.);
  for(int j=0;j<5;j++){
   float t=float(j)*.2;
   float inner=fract(.64*phase+t);
   float r=h-.12*inner*(.7+.28*sin(a+winding+t));
   float arc=sin(a*3.-inner*14.+winding);
   seam+=edge*exp(-430.*abs(r))*(.02+.39*arc*arc)*sin(inner*3.14159);
  }
  through=mix(outside*(1.-.7*amp),internal,rise(-.103,.093,-h));
  through+=amp*(.23*pulse*edge+seam);
 }else if(gate==1.){
  // Skim along the trailing edge of the rings and descend through the dust plane.
  float strand=q.y+.32*q.x+.021*sin(3.*q.x+phase*5.);
  float cut=.84*farEdge*(1.-2.*phase);
  float delta=abs(strand-cut);
  vec2 r=vec2(-.28,.14)*amp*exp(-delta*5.);
  vec3 flats=nextRay(q+r,aspect,amp*.003);
  through=mix(behind,flats,rise(-.21,.2,strand-cut));
  through+=vec3(.99,.58,.28)*exp(-14.*delta)*amp*(.06+.17*pow(sat1(.5+.5*sin(strand*631.)),2.));
 }else if(gate==3.||gate==4.||gate==5.){
  // Refraction below the waves, through an iris, then through a growing cell.
  float v=gate==3.?9.:gate==4.?31.:5.;
  float w=.026*amp*(sin(a*v+phase*6.)+.34*cos(a*18.-l*17.+phase*5.));
  float r=l+w,edge=r-iris;
  float glass=exp(-abs(edge)*21.)*amp;
  float spiral=gate==4.?-.61:.39;
  vec2 normal=roll(spiral*glass)*(q+vec2(w,-w));
  vec3 wet=nextRay(normal*(1.-.52*glass),aspect,.041*glass);
  vec3 skin=texture2D(color,.5+normal/aspect*(1.-.34*amp)).rgb;
  through=mix(skin,wet,rise(.11,-.075,edge));
  glint=mix(glint,vec3(.93,.35,.41),float(gate==5.));
  through+=glint*glass*(.12+.26*pow(.5+.5*sin(v*a+51.*l),4.));
  if(gate==4.){
   float fibers=pow(.5+.5*sin(a*143.+10.*w+sin(l*16.)*3.),12.);
   through+=vec3(.11,.51,.39)*fibers*exp(-5.*abs(edge))*amp;
  }
 }else{
  vec2 shift=.051*vec2(sin(phase*6.),-cos(phase*3.1))*amp;
  vec2 c=tunnel+shift;
  float r=length(c);
  float facets=gate==2.?7.:6.;
  float side=fract((a+phase)*facets/TAU)-.5;
  float gap=gate==8.?r*(1.-abs(side)*.34):r;
  if(gate==6.){
   // Convex polished gear face, with the street lying in its reflection.
   gap-=.017*amp*rise(.4,.49,abs(fract(64.*a/TAU)-.5));
   float rim=exp(-abs(iris-gap)*19.)*amp;
   ahead=nextRay((q+shift)*(1.-.46*rim),aspect,rim*.013);
   behind=mix(behind,vec3(.63,.32,.058)+.57*behind,rim);
  }
  through=mix(behind*(1.-.57*amp),ahead,rise(.091,-.086,gap-iris));
  through=wall(through,c,phase,amp,gate);
 }
 float weight=rise(.0,.19,m);
 return mix(mix(source,through,weight),texture2D(future,tex).rgb,rise(.873,1.,m));
}`

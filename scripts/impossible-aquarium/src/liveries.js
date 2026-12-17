// Local pigment coordinates follow the muscle, even when the tail bends.
export const finsOfGuests=`
#ifndef SCHOOL
 if(breed>0.){
   float u=feature.y,r=feature.z;
   if(feature.x==6.){
     if(breed==3.){
       // Fourth dorsal spine, tapering into a flexible pennant.
       float tip=exp(-sq((u-.42)*19.))*r*r;
       p.y+=tip*(.31+.041*sin(time*2.4-3.*r));
       p.x-=tip*(.49+.065*cos(time*1.92-4.*r));
       p.z+=tip*.107*sin(time*2.1-4.*r);
     }
     if(breed==1.)p.y+=.106*r*peak((u-.61)*4.);
     if(breed==6.)p.y+=.041*r;
   }
   if(feature.x==8.&&breed==1.)p.z+=side*.049*r*sin(finBeat+.971*side-1.4*r);
   if(feature.x==5.&&(breed==4.||breed==6.||breed==1.))
     p.x-=r*.067*peak((u-.5)*4.4);
   if(breed==1.||breed==6.){
     float head=smoothstep(.12,.33,p.x);
     p.z*=1.+.26*head;
     p.y*=.79+.26*head;
   }
 }
#endif
`;
export const markings=`
uniform float breed;
float flecks(vec2 p){
 vec2 cell=floor(p);
 vec2 d=fract(p)-.5+.24*(vec2(hash(cell),hash(cell+3.19))-.5);
 return length(d)*(.88+.33*hash(cell-7.1));
}
vec3 markings(float part,vec3 grain,vec3 n,vec3 V){
 vec2 p=local.xy+.002*grain.xy;
 float x=p.x,y=p.y,r=tag.z,u=tag.y;
 bool web=part>=5.&&part<=9.;
 vec3 ink=vec3(.007,.008,.012),gold=vec3(1.15,.63,.016),chalk=vec3(.946,.899,.76);
 vec3 sea=vec3(.008,.337,.794);
 float edge=web?smoothstep(.864,.978,r):0.;
 vec3 c=ink;
 if(breed==1.){
   // Orange labyrinth edged with deep cobalt and electric turquoise.
   vec2 a=vec2(28.*x+3.7*sin(31.*y+2.16*x),47.*y+2.76*sin(17.*x+.2));
   float river=abs(.66*sin(a.x)+.43*cos(a.y)+.185*cos(2.1*a.y+a.x));
   c=mix(vec3(.001,.038,.061),vec3(.002,.57,.47),1.-smoothstep(.128,.425,river));
   c=mix(c,vec3(.872,.125,.008),smoothstep(.45,.52,river));
   c=mix(c,vec3(.018,.21,.9),edge);
   if(part==8.)c=mix(c,gold,.59);
 }else if(breed==2.){
   c=mix(ink,vec3(.018,.027,.044),.5+.5*n.y);
   float mark=length(vec2((x+.268)/.104,(y+.006-.082*(x+.29))/(.067+.26*clamp(.29+x,-.065,.092))));
   vec3 fire=vec3(1.19,.132,.009);
   c=mix(c,fire,1.-smoothstep(.927,1.03,mark));
   c=mix(c,chalk,.54*peak((y+.004)*245.)*peak((x+.33)*31.));
   if(part==5.)c=mix(c,fire,band(r,.59,.261,.046));
   if(part==6.||part==7.)c=mix(c,fire,band(r,.829,.047,.027));
   c=mix(c,vec3(.392,.679,.796),edge*.79);
   c=mix(c,chalk,.79*peak((x-.281+.32*y)*101.)*peak((y+.101)*19.));
 }else if(breed==3.){
   float face=x-.17*y+.39*y*y;
   c=mix(chalk,gold,.93*band(face,-.098,.104,.062));
   c=mix(c,ink,max(band(face,.161,.082,.011),band(x+.26*y-.46*y*y,-.284,.082,.012)));
   if(part==5.)c=mix(ink,chalk,edge);
   if(part==6.&&u>.27&&u<.554)c=mix(c,chalk,smoothstep(.42,.78,r));
   c=mix(c,ink,smoothstep(.396,.417,x));
   c=mix(c,gold,peak((x-.393)*26.)*peak((y+.038)*37.));
 }else if(breed==4.){
   float spots=flecks(54.*p);
   vec3 violet=mix(vec3(.075,.011,.337),vec3(.347,.019,.539),sat(.43+3.*y+.17*grain.r));
   c=mix(violet,gold,1.-smoothstep(-.151,-.023,x+.11*y+.093*spots+.017*grain.x));
   c=mix(c,ink,band(y-.169*(x-.24),.043,.009,.003)*smoothstep(.192,.312,x));
   if(part==6.)c=mix(c,ink,1.-smoothstep(.028,.036,length(p-vec2(.117,.173))));
 }else if(breed==5.){
   c=mix(vec3(.82,.014,.002),vec3(1.07,.144,.002),peak(x*5.)*peak(y*5.));
   float bars=abs(sin(x*28.5+.24*cos(27.*y)+.14*grain.x));
   float stripe=(1.-smoothstep(.225,.39,bars))*(1.-smoothstep(.089,.174,abs(y+.03*cos(37.*x))))*band(x,-.018,.222,.036);
   c=mix(c,ink,max(stripe,.911*peak((x-.158)*29.)*peak((y-.04)*10.)));
   if(part==6.||part==7.)c=mix(c,mix(ink,sea,smoothstep(.26,.73,sin(137.*u))),smoothstep(.54,.83,r)*smoothstep(.017,.242,-x));
   if(part==5.)c=mix(c,gold,.48);
 }else{
   c=mix(vec3(.066,.021,.016),vec3(.711,.376,.046),smoothstep(-.18,.36,x));
   float spot=flecks(p*vec2(18.,23.)+.084*sin(35.*p.yx));
   c=mix(c,ink,1.-smoothstep(.215,.296,spot));
   c=mix(c,vec3(.024,.496,1.23),1.-smoothstep(.132,.19,spot));
   c=mix(c,chalk,.39*edge);
 }
 if(web){
   float ray=.5+.5*cos(6.28318*u*max(abs(tag.w),12.));
   c*=.74+.36*ray;
   if(part==8.)c=mix(c,vec3(.298,.311,.199),.46);
 }
 if(part==12.)c=mix(c,ink,.91);
 return c*(.92+.13*grain.x+.12*grain.z+.08*sat(n.y));
}
`;

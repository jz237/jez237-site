// The eye has a domed cornea and a fleshy socket whose outer seam is
// fitted into the cheek. Its viewing frame is shared with the shader.
import {v,TAU,smooth,clamp,mix} from './base.js';
import {environment} from './water.js';

export function makeEye(eye,kind,widthAt,skin,body,fit){
 const [x,y,R]=eye;
 const advance=(widthAt(x-.002,y)-widthAt(x+.002,y))/.004;
 const slope=(widthAt(x,y-.002)-widthAt(x,y+.002))/.004;
 const goby=kind===3;
 const axis=v(clamp(advance,.077,goby?.289:.51),clamp(slope,.011,goby?.612:.44),1).normalize();
 const localX=v(axis.z,0,-axis.x).normalize();
 const localY=v().crossVectors(axis,localX);
 const surgeon=kind===2||kind===7||kind===10;
 const centre=v(x,y,widthAt(x,y)+(goby?.024:surgeon?-.051:-.064)*R);
 const rise=goby?.478:kind===1?.452:kind===0?.498:surgeon?.403:.504;
 const spot=(a,r,h)=>centre.clone().addScaledVector(localX,Math.cos(a)*R*r)
       .addScaledVector(localY,Math.sin(a)*R*r).addScaledVector(axis,h*R);
 const depth=r=>rise*Math.sqrt(Math.max(.0,1-.893*r*r))-.116;
 function rim(u,t){
   const a=u*TAU;
   const b=Math.sin(a);
   const r=mix(.903,(goby?1.433:kind===1?1.204:surgeon?1.57:1.313)+.038*b,t)+.024*Math.cos(3*a)*t;
   const height=.049+.044*Math.exp(-((t-.226)**2)*63)+.037*Math.max(0,b)+.011*Math.sin(6.*a);
   const p=spot(a,r,surgeon?height*.777:height);
   // A high-set eye curves up over the head. Take the outer ring
   // down the forehead to a point just below the skin on its own side.
   const anchor=fit(p.x,p.y,p);
   p.lerp(anchor,smooth(goby?.024:surgeon?.012:.14,goby?1.:surgeon?.858:.93,t));
   if(goby){
     const top=smooth(-.04,.83,b);
     p.y+=.0013*top*Math.sin(Math.PI*t);
     p.z-=smooth(.25,.89,t)*.0128*top;
   }
   return p;
 }
 for(const sign of [-1,1]){
   skin(body,64,21,1,(u,t)=>{
     const a=u*TAU,r=t*.999;
     const z=depth(r);
     const p=spot(a,r,z);
     const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
     const n=axis.clone().multiplyScalar((z+.116)/(rise*rise*.893))
       .addScaledVector(localX,dx).addScaledVector(localY,dy).normalize();
     p.z*=sign;n.z*=sign;
     return [p,n,dx,dy,sign];
   });
   skin(body,64,12,11,(u,t)=>{
     const pos=rim(u,t);
     const a=rim(u+.001,t).sub(rim(u-.001,t)),b=rim(u,t+.001).sub(rim(u,t-.001));
     const n=b.cross(a).normalize();n.z*=sign;pos.z*=sign;
     return [pos,n,t,u,sign];
   });
 }
 return axis;
}

// The reflected ray takes a second trip through the water and can find
// the same slatted skylight as the main lens. Use the two baked HDR probes
// for the gallery and the darker reef below the horizon.
export const reflections=environment+/*glsl*/`
vec3 tearFilm(vec3 p,vec3 V,vec3 n,float footprint){
 vec3 ray=reflect(-V,n);
 vec2 hit=ball(p,ray);
 vec3 exitP=p+(hit.x+hit.y)*ray;
 vec3 N2=normalize(exitP+.48*swell(exitP));
 float cosI=dot(ray,N2);
 float cosT2=1.-waterIndex*waterIndex*(1.-cosI*cosI);
 vec3 outDir=normalize(waterIndex*ray+(sqrt(max(.0,cosT2))-waterIndex*cosI)*N2);
 vec3 ceiling=fetchRoom(exitP,outDir);
 vec3 reef=textureCube(garden,normalize(p+3.38*ray+vec3(.01,-.43,.0)),1.38).rgb;
 float inWindow=smoothstep(-.02,.094,cosT2);
 vec2 panel=exitP.xz+outDir.xz*(24.-exitP.y)/max(.02,outDir.y);
 vec2 edge=abs(panel-vec2(-12.05,-6.35));
 float width=min(3.8,.61+footprint*44.);
 float aperture=1.-smoothstep(4.89-width,4.89+width,max(edge.x,edge.y*.83));
 float slats=abs(fract((panel.y+.4)*.44)-.5);
 float grate=mix(.29,.94,smoothstep(.024,.129,slats));
 grate=mix(grate,.787,smoothstep(.013,.093,footprint));
 float r=1.-sat(dot(V,n));
 vec3 sky=vec3(.056,.158,.206)*smoothstep(-.19,.76,ray.y);
 vec3 outside=.113*min(vec3(4.),ceiling)+aperture*grate*vec3(.67,.779,.869)*skylightTint();
 vec3 ink=vec3(.047,.132,.163)*pow(sat(dot(ray,sun)),9.);
 float point=pow(sat(dot(ray,sun)),mix(218.,51.,smoothstep(.01,.29,footprint)));
 float glint=point*(1.36-.64*smoothstep(.03,.27,footprint));
 vec3 reflection=sky+ink+outside*inWindow+reef*vec3(.052,.076,.105);
 float secondary=pow(sat(dot(ray,normalize(sun+vec3(.27,-.07,-.27)))),137.);
 float window=aperture*grate*inWindow;
 return reflection*(.063+.483*r*r)+(glint*1.98+window*.438+secondary*.132)*vec3(.83,.932,1.)*skylightTint();
}

`;
export const iris=reflections+/*glsl*/`
varying vec3 eyeRay;
#ifndef SCHOOL
uniform vec3 fixation;
#endif
vec2 glance(float beat,float seed){
 // Hold the eye still between small, independent refixations.
 float tick=floor(beat);
 float start=.34+.16*hash(vec2(tick,seed+.14));
 float u=smoothstep(start,start+.097,fract(beat));
 // Brief overshoot followed by a smaller corrective movement.
 u+=.063*smoothstep(start+.052,start+.105,fract(beat))*(1.-smoothstep(start+.107,start+.194,fract(beat)));
 vec2 a=vec2(hash(vec2(seed,tick)),hash(vec2(tick,seed+123.)));
 vec2 b=vec2(hash(vec2(seed,tick+1.)),hash(vec2(tick+1.,seed+123.)));
 return mix(a,b,u)-.5;
}
// The front corneal surface reflects the real room. A refracted ray
// strikes the coloured stroma behind it, leaving an aperture through
// which the darker interior and its secondary reflections are seen.
void cornea(inout vec3 c,inout vec3 sheen,vec3 n,vec3 V){
 vec2 p=tag.yz;
 float area=clamp(length(fwidth(p)),.001,.54);
 float z=sqrt(max(0.,1.-.893*dot(p,p)));
 vec3 localV=normalize(eyeRay);
 vec2 travel=localV.xy/(max(.0,localV.z)*.734+.451);
 vec2 parallax=travel*(.233*z-.096);
 float seed=variant*91.+kind*64.+tag.w*3.;
 float watch=(kind==3.?.792:.64)*time+.063*tag.w*time+.143*sin(.613*time+variant*2.43)+seed;
 vec2 shift=glance(watch,seed)*vec2(.274,.196);
 shift+=vec2(.037,.014)+.016*vec2(sin(time*1.67+seed),sin(time*.916+variant));
 #ifndef SCHOOL
 float visibleSide=smoothstep(-.32,.28,tag.w*fixation.z);
 shift*=1.-.71*visibleSide*dot(fixation,fixation);
 shift+=visibleSide*vec2(.169,.133)*fixation.xy;
 if(kind==3.){
    shift*=vec2(.924,.797);
    float search=smoothstep(.56,.92,sin(2.03*time+tag.w*.62+seed));
    shift=mix(shift,vec2(.136,-.087),.64*search);
    shift+=vec2(.039,-.089)*scoop.x;
 }
 // Fix on the next feeding site before the start of a reach.
 shift=mix(shift,vec2(.153,kind==1.?-.068:-.103)+.164*shift,nibble.w);
 #endif
 vec2 irisAt=p-parallax-shift;
 float a=atan(irisAt.y,irisAt.x);
 float r=length(irisAt);
 vec2 pupilAt=(irisAt-.018*travel)*(kind==3.?vec2(.883,1.108):vec2(.99,1.019));
 float pupil=length(pupilAt);
 float cut=kind==2.?.541:kind==3.?.476:kind==1.?.522:kind==7.?.489:.54;
 if(kind==8.)cut=.773;
 if(kind==10.)cut=.562;
 if(kind==9.)cut=.498;
 if(kind==5.)cut=.446;
 float pupilR=cut+.033*(1.-day);
 float aa=min(.059,.005+.341*area);
 float angle=a/6.2831853;
 vec2 coord=vec2(angle,r+.018*sin(27.*a));
 vec3 streaks=texture2D(stone,coord*vec2(2.,.148)+vec2(0.,.01*seed)).rgb-.5;
 vec3 speck=texture2D(stone,irisAt*1.18+variant).rgb-.5;
 float fine=1.-smoothstep(.014,.152,area);
 float radial=(cos(a*224.+r*8.+4.*streaks.z)*.063+sin(a*48.+3.*r)*.057)*fine;
 float sheet=sat(.43+streaks.y*1.07+speck.x*.83+.18*cos(a-1.4));
 vec3 gold=mix(vec3(.151,.037,.005),vec3(1.187,.431,.046),sheet);
 vec3 tin=mix(vec3(.194,.201,.137),vec3(1.056,.946,.769),sheet);
 vec4 ref=kind==2.?vec4(1451.,368.,43.,43.):kind==3.?vec4(1977.,220.,55.,53.):
      kind==0.?vec4(1989.,362.,62.,61.):kind==7.?vec4(1172.,482.,43.,43.):vec4(1141.,501.,40.,39.);
 if(kind==10.)ref=vec4(1141.,444.,26.,26.);
 if(kind==4.)ref=vec4(1521.,424.,47.,45.);
 if(kind==5.)ref=vec4(1494.,438.,55.,54.);
 if(kind==6.)ref=vec4(1341.,487.,65.,64.);
 if(kind==9.)ref=vec4(1407.,416.,42.,43.);
 if(kind==8.)ref=vec4(1489.,416.,60.,61.);
 float radius=.514+.484*sat((r-cut)/(1.-cut));
 vec2 uv=(ref.xy+normalize(irisAt+vec2(.00003))*vec2(1.,-1.)*radius*ref.zw)/vec2(textureSize(study,0));
 vec3 surf=texture2D(study,uv).rgb;surf*=surf;
 float glints=sat(.054+1.136*streaks.z+.624*speck.z);
 float darkness=.31+.69*sat(.86-.436*irisAt.y+.26*speck.y);
 vec3 pigment;
 if(kind==2.)pigment=surf*.448+tin*vec3(.027,.024,.044);
 else if(kind==0.)pigment=mix(surf*vec3(1.193,1.039,.952),tin,.463);
 else if(kind==3.)pigment=surf*vec3(1.049,1.018,.844)+.074*tin;
 else if(kind==10.)pigment=surf*.483+vec3(.047,.016,.006)*(.663+.481*speck.r);
 else if(kind==7.)pigment=mix(surf,gold,.412)*vec3(.831,1.159,.855)
   +vec3(.327,.213,.036)*peak((r-.816)*8.18)*(.6+glints);
 else if(kind==4.)pigment=surf*vec3(1.37,.87,1.09)+.076*gold;
 else if(kind==5.)pigment=mix(surf,tin,.149);
 else if(kind==6.)pigment=mix(surf,tin,.296);
 else if(kind==9.)pigment=mix(surf,vec3(.811,.162,.031)+gold*.116,.612);
 else if(kind==8.)pigment=.63*surf+.029*tin;
 else pigment=mix(surf*vec3(1.056,.852,.747),gold,.179);
 float thread=r+.017*streaks.r+.009*speck.g;
 float edge=length(p);
 float fleck=glints*glints*fine*band(thread,.733,.154,.162);
 float warm=kind==10.?.113:kind==3.?.321:kind==2.?.18:kind==0.?.712:1.;
 vec3 stroma=pigment*(1.+.82*streaks.b+radial+.32*fine*speck.z);
 stroma*=darkness*(.42+.68*band(thread,.691,.093,.211));
 stroma+=tin*vec3(1.,.976,.953)*fleck*warm;
 vec3 halo=mix(tin,gold,kind==0.?.21:.77);
 float annulus=sat(.756+.632*speck.y-.223*p.y);
 stroma+=halo*band(thread,pupilR+.017,.012,.015+aa)*annulus*warm;
 stroma*=1.-.649*smoothstep(.816,.998,edge);
 if(kind==2.)stroma+=tin*vec3(.017,.029,.036);
 vec3 black=vec3(.0012,.002,.0029);
 black+=vec3(.009,.016,.018)*peak((pupilAt.y+.499+sq(pupilAt.x))/.109);
 c=mix(black,stroma,smoothstep(pupilR-aa,pupilR+aa,pupil+.008*speck.z));
 c*=1.-.61*smoothstep(.89,.994,edge);
 sheen=tearFilm(P,V,n,area);
 sheen+=vec3(.079,.133,.161)*peak((p.y-.734+.524*p.x*p.x+.121*p.x)/(.021+.45*area))*peak(p.x/.629);
 // Broad dim light from the gravel, and a narrow white band where
 // the rounded cornea finds the surface of the sphere.
 vec3 ray=reflect(-V,n);
 vec2 path=ball(P,ray);
 vec3 hit=normalize(P+(path.x+path.y)*ray);
 float window=dot(ray,hit);
 float lit=smoothstep(-.07,.491,ray.y);
 float delta=window-.691;
 float aura=peak(delta/(.032+.28*area))*lit;
 vec3 rolling=vec3(.038,.052,.061)*smoothstep(.014,.796,ray.y);
 float point=peak((p.x-.24-.14*localV.y)/(.071+area*.48))*peak((p.y-.363+.09*localV.x)/(.031+area*.481));
 float glisten=peak((p.y+.419-.237*sq(p.x))/.081)*peak((p.x+.162)/.269);
 sheen+=.32*rolling+vec3(.094,.122,.151)*aura*(.17+.27*lit)+vec3(.083,.078,.067)*glisten*.136;
 sheen+=vec3(.917,1.06,1.13)*point*(.437+.473*lit);
 sheen*=1.-.827*smoothstep(.826,.99,edge);
 if(kind==3.){
   // The high orbit shelters the cornea beneath a speckled fold.
   float lid=smoothstep(.26,.98,p.y+.13*p.x+.18*p.x*p.x);
   c*=1.-.534*lid;
   sheen*=.484-.311*lid;
   sheen+=vec3(.092,.124,.131)*point*(.773+.33*lit);
 }
 if(kind==10.)sheen*=.532;
}
`;

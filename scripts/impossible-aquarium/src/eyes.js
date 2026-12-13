// The eye has a domed cornea and a fleshy socket whose outer seam is
// fitted into the cheek. Its viewing frame is shared with the shader.
import {v,TAU,smooth,clamp,mix} from './base.js';
import {environment} from './water.js';

export function makeEye(eye,kind,widthAt,skin,body,fit){
 const [x,y,R]=eye;
 const advance=(widthAt(x-.002,y)-widthAt(x+.002,y))/.004;
 const slope=(widthAt(x,y-.002)-widthAt(x,y+.002))/.004;
 const goby=kind===3;
 const axis=v(clamp(advance,.06,.36),clamp(slope,.042,goby?.63:.38),1).normalize();
 const localX=v(axis.z,0,-axis.x).normalize();
 const localY=v().crossVectors(axis,localX);
 const centre=v(x,y,widthAt(x,y)+(goby?.122:.006)*R);
 const spot=(a,r,h)=>centre.clone().addScaledVector(localX,Math.cos(a)*R*r)
       .addScaledVector(localY,Math.sin(a)*R*r).addScaledVector(axis,h*R);
 const depth=r=>.618*Math.sqrt(Math.max(.0,1-.928*r*r))-.129;
 function rim(u,t){
   const a=u*TAU;
   const b=Math.sin(a);
   const r=mix(.886,(kind===1?1.246:1.374)+.037*b,t)+.029*Math.cos(3*a)*t;
   const height=.074+.051*Math.exp(-((t-.227)**2)*91)+.036*Math.max(0,b)+.008*Math.sin(8.*a);
   const p=spot(a,r,height);
   // A high-set eye curves up over the head. Take the outer ring
   // down the forehead to a point just below the skin on its own side.
   const anchor=fit(p.x,p.y);
   p.lerp(anchor,smooth(.25,.97,t));
   return p;
 }
 for(const sign of [-1,1]){
   skin(body,48,19,1,(u,t)=>{
     const a=u*TAU,r=t*.999;
     const z=depth(r);
     const p=spot(a,r,z);
     const dx=Math.cos(a)*r,dy=Math.sin(a)*r;
     const n=axis.clone().multiplyScalar((z+.129)/(.618*.618*.928))
       .addScaledVector(localX,dx).addScaledVector(localY,dy).normalize();
     p.z*=sign;n.z*=sign;
     return [p,n,dx,dy,sign];
   });
   skin(body,48,11,11,(u,t)=>{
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
export const iris=/*glsl*/`
#ifndef SWIM_BATCH
varying vec3 eyeRay;
`+environment+/*glsl*/`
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
 return reflection*(.287+.96*r*r)+(glint*2.32+aperture*.79*grate*inWindow)*vec3(.83,.932,1.)*skylightTint();
}

vec2 glance(float beat,float seed){
 // Hold the eye still between small, independent refixations.
 float tick=floor(beat),u=smoothstep(.39,.54,fract(beat));
 vec2 a=vec2(hash(vec2(seed,tick)),hash(vec2(tick,seed+123.)));
 vec2 b=vec2(hash(vec2(seed,tick+1.)),hash(vec2(tick+1.,seed+123.)));
 return mix(a,b,u)-.5;
}
void cornea(inout vec3 c,inout vec3 sheen,vec3 n,vec3 V){
 vec2 p=tag.yz;
 float area=clamp(length(fwidth(p)),.001,.54);
 float z=sqrt(max(0.,1.-.928*dot(p,p)));
 vec3 localV=normalize(eyeRay);
 // The deep pigment is behind the reflective cornea. The apparent
 // displacement is strongest near the centre of a three-quarter view.
 vec2 travel=localV.xy/(max(.0,localV.z)*.73+.36);
 vec2 parallax=travel*(.27*z-.119);
 float seed=variant*91.+kind*64.+tag.w*3.;
 float watch=.581*time+.161*sin(.613*time+variant*2.43)+seed;
 vec2 shift=glance(watch,seed)*vec2(.221,.142);
 shift+=vec2(.045,.01)+.022*vec2(sin(time*1.67+seed),sin(time*.916+variant));
 vec2 irisAt=p-parallax-shift;
 vec2 pupilAt=irisAt-.024*travel;
 float a=atan(irisAt.y,irisAt.x);
 float r=length(irisAt);
 float pupil=length(pupilAt*vec2(.983,1.038));
 float pupilR=kind==3.?.504:kind==2.?.593:kind==0.?.552:.566;
 pupilR+=.046*(1.-day);
 float aa=min(.078,.004+.311*area);
 float angle=a/6.2831853;
 vec2 coord=vec2(angle,r+.018*sin(27.*a));
 vec3 streaks=texture2D(stone,coord*vec2(2.,.148)+vec2(0.,.01*seed)).rgb-.5;
 vec3 speck=texture2D(stone,irisAt*.65+variant).rgb-.5;
 float details=1.-smoothstep(.023,.267,area);
 float structure=1.-smoothstep(.007,.09,area);
 float radial=cos(a*174.+r*8.+4.*streaks.z)*.059+sin(a*49.+3.*r)*.048;
 float sheet=sat(.36+streaks.y*.97+speck.x*.78+.27*cos(a-1.4));
 vec3 gold=mix(vec3(.159,.051,.014),vec3(1.22,.731,.167),sheet);
 vec3 tin=mix(vec3(.104,.219,.267),vec3(.964,1.06,.826),sheet);
 vec3 pigment=kind==2.?tin*vec3(.164,.45,.671):kind==0.?tin:gold;
 if(kind==7.)pigment*=vec3(.58,.76,.8);
 if(kind==1.)pigment=mix(pigment,tin,.139+.19*sat(irisAt.y+speck.g));
 float edge=length(p);
 float ring=r+.019*(streaks.x+speck.g);
 vec3 shadow=vec3(.002,.006,.009);
 float fibres=1.+(.76*streaks.z+radial)*structure+.39*details*speck.z;
 float pearl=max(0.,1.16*streaks.z+.55*speck.z+.162);
 float bright=band(ring,.709,.088,.107);
 vec3 rim=vec3(.027,.114,.162)*(.18+sat(p.y));
 vec3 irisColor=pigment*fibres*(.32+.59*bright);
 irisColor+=vec3(.521,.794,.782)*sq(pearl)*details*bright;
 irisColor*=(.54+.46*sat(.76-irisAt.y+.85*speck.y))*(1.-.42*smoothstep(.25,.94,irisAt.y));
 irisColor+=tin*band(ring,pupilR+.034,.019,.019+aa)*(.53+.56*speck.y);
 irisColor*=1.-.862*smoothstep(.771,.849,ring);
 irisColor+=rim*.53;
 irisColor+=tin*band(edge,.871,.011,.023+aa)*(.243+.561*sat(p.y+.31));
 irisColor*=1.-.69*smoothstep(.911,1.,edge);
 float rimLight=peak((pupil-pupilR+.009)/(.014+aa));
 vec3 black=shadow+vec3(.007,.029,.051)*peak((pupilAt.y+.51)/.19);
 c=mix(black,irisColor,smoothstep(pupilR-aa,pupilR+aa,pupil+.006*speck.z));
 c+=vec3(.079,.14,.146)*rimLight*pearl;
 sheen=tearFilm(P,V,n,area);
}
#endif
`;

// A metre is a world unit. All scene passes are HDR in linear light.
// Alpha carries optical focus distance, even through the floor mirror.
import * as T from 'three';
import {dome,skylight} from './daylight.js';
import {v,unit,noiseTile,smooth,clamp,gate,mix} from './base.js';

export function lighting(){
  const black=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  black.needsUpdate=true;
  const U={
    frill:unit(new T.Matrix3().multiplyScalar(0)),
    diveLight:unit(new T.Vector4(0,0,-1,0)),time:unit(0), film:unit(0), day:unit(1), surge:unit(0), flash:unit(0),stars:unit(0), event:unit(0), glow:unit(0),
    reveal:unit(0),pressureCap:unit(new T.Vector4(0,1,0,0)),compensation:unit(0),immersed:unit(0),pearl:unit(0), rippleClock:unit(-10), uMono:unit(0), waterIndex:unit(1.333),
    stone:unit(noiseTile()), pool:unit(black), bounceMap:unit(null), room:unit(null), garden:unit(null),
    amber:unit(0), moon:unit(0), photo:unit(0), ev:unit(0),
    sun:unit(v(-.46,.85,-.23).normalize()), shadow:unit(black), swimmerShadow:unit(black),
    sunMat:unit(new T.Matrix4()), shOn:unit(0), airLens:unit(0),capture:unit(0), mirror:unit(black),
    mirrorVP:unit(new T.Matrix4()), eyeSize:unit(new T.Vector2()), wCam:unit(new T.Matrix4()),invP:unit(new T.Matrix4()),
    sandImage:unit(black),sandStrength:unit(0),sandSun:unit(new T.Matrix4()),
    scoop:unit(new T.Vector4()),watchman:unit(Array.from({length:5},()=>new T.Vector4())),bedPlane:unit(Array.from({length:13},()=>new T.Vector4(0,1,0,6))),
    spineLift:unit(new Float32Array(13)),vault:unit(new T.Vector4()),porter:unit(Array.from({length:10},()=>v())),
    visitor:unit(new T.Vector4()),cleft:unit(new T.Vector4(0,0,0,0)),grips:unit(Array.from({length:58},()=>new T.Vector4())),
    pulses:unit(Array.from({length:8},()=>new T.Vector4(0,1,0,100))),
    impulses:unit(new Float32Array(8)), pulseCount:unit(0), pulseTime:unit(0), activeTouch:unit(new T.Vector4(0,0,0,0)),
    accent:unit(0), showTest:unit(0), panic:unit(0), shotFocus:unit(8), aperture:unit(0),
    frame:unit(null), illum:unit(null), dryFrame:unit(null), splitEye:unit(0), exposure:unit(1), low:unit(0),
  };
  dome(U);
  return U;
}
export const common=/*glsl*/`
uniform float time,film,day,surge,flash,stars,event,glow,reveal,pearl,rippleClock,uMono,waterIndex,capture,accent,panic,immersed;
uniform vec3 sun;
uniform float amber,moon;
uniform vec4 diveLight;
float coneLight(vec3 p){
 if(diveLight.w<.001)return 0.;
 vec3 d=p-cameraPosition;
 float r=length(d);
 float c=dot(d,diveLight.xyz)/max(.0001,r);
 return diveLight.w*(smoothstep(.873,.985,c)*.7+.3*smoothstep(.96,.999,c))/(1.+.218*r*r);
}
vec3 skylightTint(){
 return mix(mix(vec3(1.),vec3(1.94,.757,.309),amber),vec3(.43,.74,1.65),moon);
}
uniform vec4 pulses[8],activeTouch;
uniform float impulses[8],pulseTime;
uniform int pulseCount;
uniform sampler2D stone,pool;
const float R=6., PI=3.14159265359;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
float peak(float x){return exp(-x*x);}
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec3 noise3(vec2 p){return texture2D(stone,p).rgb;}
vec2 ball(vec3 o,vec3 d){
 float b=dot(o,d),h=b*b+R*R-dot(o,o);return vec2(-b,sqrt(max(0.,h)));
}
vec2 sunPlane(vec3 p){return p.xz-sun.xz*(p.y+3.8)/sun.y;}
// Position on the roof for a coordinate in the caustic map. Refracted
// and diffuse light make the opening less sharply defined underwater.
float portLight(vec2 plane){
 vec2 roof=plane+sun.xz*(27.8/sun.y);
 vec2 span=abs(roof-vec2(-12.05,-6.35));
 float gate=1.-smoothstep(3.89,6.41,max(span.x,.83*span.y));
 float brace=smoothstep(.013,.164,abs(fract((roof.y+.4)*.44)-.5));
 return (.124+.876*gate)*(.591+.409*brace);
}
float caustic(vec3 p){
 vec2 q=(sunPlane(p)+.065*p.y)/17.+.5;
 float g=texture2D(pool,q).r;
 return g*(1.-smoothstep(.40,.50,max(abs(q.x-.5),abs(q.y-.5))));
}
// Eddies advect particles and soft tissue with slightly different inertias.
vec3 current(vec3 p, float t, float turn){
 float a=p.z*1.63+p.y*.73+t*.64, b=p.x*1.77-p.z*1.19+t*.91;
 vec2 dl=p.xz-vec2(-2.,.4),dr=p.xz-vec2(2.1,-.9);
 vec2 c=vec2(.52-.96*turn+.16*sin(a),.16*sin(b)+.14*cos(a*.72));
 c+=vec2(-dl.y,dl.x)*(.7/(.75+dot(dl,dl)))*sin(t*.45+.6);
 c+=vec2(dr.y,-dr.x)*(.57/(.42+dot(dr,dr)))*cos(t*.37);
 return vec3(c.x,.095*cos(a+b*.26),c.y);
}
vec3 ripple(vec3 n){
 vec3 g=vec3(0.);
 for(int i=0;i<8;++i){
  if(i>=pulseCount)break;
  vec3 k=pulses[i].xyz;
  float t=pulseTime-pulses[i].w;
  float h=clamp(dot(k,n),-.999999,.999999);
  float a=acos(h)*R;
  float d=a-3.66*t;
  float e=2.*PI*R-a-3.66*t;
  float s=sin(11.*d)*peak(d*.98)-sin(11.*e)*peak(e*.98);
  s+=.32*sin(d*17.+.6)*peak((d-1.05)*.8);
  g+=(k-n*h)*(s*impulses[i]*exp(-t*.27)*inversesqrt(max(.009,1.-h*h)));
 }
 return g;
}
vec3 swell(vec3 p){
 float t=time*.23;
 vec2 x=texture2D(stone,(p.xz+.4*p.yy)*.153+vec2(.081*t,.033*t)).rg-.5;
 vec2 y=texture2D(stone,(p.zy-.51*p.xx)*.241+vec2(-.059*t,.04*t)).gr-.5;
 vec2 z=texture2D(stone,(p.xy-.27*p.zz)*.36+vec2(.01*t,-.104*t)).rg-.5;
 return vec3(x.x+y.y,y.x+z.y,z.x+x.y)*.027+vec3(sin(3.*p.y+t*4.+p.z),sin(p.x*2.+t*3.-p.y),sin(p.z*3.-t*2.))*.006;
}
`;
export const lens=/*glsl*/`
// Invert the paraxial solution for a sphere centred on the origin.
// A correction near the limb bounds the singular fold of the far surface.
// It is applied to vertices so the reef can project OUTSIDE its air image.
// Keep the branch independent of the continuously changing camera
// coordinates. The renderer makes this decision once per projection.
uniform float airLens;
vec3 apparent(vec3 p,vec3 eye){
 if(airLens<.5||capture>.5)return p;
 float dist=length(eye);
 vec3 axis=eye/dist;
 float z=dot(axis,p),x=length(p-z*axis);
 if(x<.00001)return p;
 float invN=1./mix(1.,waterIndex,smoothstep(0.,.64,dist-R));
 float k=R/dist;
 float h=x/max(.001,R*invN+z*(1.-invN-k));
 float sinA=x/length(p-eye)/k;
 float fade=smoothstep(0.,1.2,dist-R);
 float r=max(.0,h-.77);
 h=min(.999,h-r+(r/(1.+4.32*r)));
 h=mix(sinA,h,.94*fade*(1.-.88*smoothstep(5.06,5.87,length(p))));
 float s=h*k;
 return eye+length(p-eye)*((p-axis*z)*(s/x)-axis*sqrt(max(0.,1.-s*s)));
}
vec4 projectWet(vec3 p){return projectionMatrix*viewMatrix*vec4(apparent(p,cameraPosition),1.);}
`;
// Statically projected shadows for the garden, live shadows for its visitors.
export const marine=/*glsl*/`
uniform sampler2DShadow shadow,swimmerShadow;
uniform sampler2D bounceMap;
uniform mat4 sunMat;
uniform float shOn;
${skylight}
uniform vec4 visitor;
// Hardware depth comparison filters four occlusion decisions at a time.
// Match the kernel to the texels. Soft shadows are particularly important
// on translucent fins and anemone tips seen a few centimetres away.
float sunDisc(sampler2DShadow map,vec2 uv,float z,vec2 stepXY){
 vec2 other=vec2(-stepXY.y,stepXY.x);
 return .25*(texture(map,vec3(uv+stepXY,z))+texture(map,vec3(uv-stepXY,z))+
             texture(map,vec3(uv+other,z))+texture(map,vec3(uv-other,z)));
}
float shadeAt(vec3 pos,vec3 n){
 if(shOn<.5)return 1.;
 vec3 q=(sunMat*vec4(pos+.006*n+.003*sun,1.)).xyz*.5+.5;
 vec2 uv=q.xy;float d=q.z-.00058;
 float stepSize=1./float(textureSize(shadow,0).x);
 float a=sunDisc(shadow,uv,d,stepSize*vec2(.72,.427));
 #ifdef SWIMMER
   float f=texture(swimmerShadow,vec3(uv,d-.0071));
   a=mix(a,sunDisc(shadow,uv,d-.00171,vec2(.00103,.00178)),.56);
   return a*mix(.89,1.,f);
 #else
   vec2 footprint=vec2(.53248,.69632)/vec2(textureSize(swimmerShadow,0));
   float f=sunDisc(swimmerShadow,uv,d-.0017,footprint);
   float factor=mix(.35,1.,f);
   // Keep a single lighting path when the ray enters the channel.
   // Gate on local shadow coverage instead of a scene-wide branch.
   {
     vec3 r=visitor.xyz-pos;
     vec3 side=r-sun*dot(sun,r);
     float body=step(.00001,visitor.w)*(1.-smoothstep(1.57,2.1,dot(side,side)));
     if(body>.0&&dot(sun,r)>.17){
       vec2 h=vec2(.0012,.00063)*clamp(dot(r,sun)*.52,1.,3.);
       f=.5*(f+sunDisc(swimmerShadow,uv,d-.0017,h));
       factor=mix(factor,mix(1.,mix(.066,1.,f),visitor.w),body);
     }
   }
   return a*factor;
 #endif
}
// Look down the normal towards the patch of sand this point sees.
vec3 sandReturn(vec3 p,vec3 n,float ao){
 float facing=sat(.512-.61*n.y);
 float area=facing*(1.-smoothstep(-.11,1.961,p.y))*smoothstep(-4.51,-3.909,p.y);
 if(area<=.001)return vec3(.0);
 float up=max(.064,4.+p.y);
 float spread=float(textureSize(bounceMap,0).x)/12.;
 vec2 cell=(p.xz+n.xz*min(1.38,.617*up+.067))/12.+.5;
 float mip=log2(1.+.641*spread*up);
 vec4 radiance=.61*textureLod(bounceMap,cell,mip)+.39*textureLod(bounceMap,cell,mip+1.276);
 float range=max(.0,p.y+6.-radiance.w*4.);
 return radiance.rgb*area*(.21+.79*ao)*exp(-vec3(.298,.202,.164)*range);
}
vec3 illumination(vec3 p,vec3 n,float ao,float translucency,float visibility){
 float above=sat(.56+.095*p.y), direct=shadeAt(p,n)*visibility;
 float ndl=dot(n,sun);
 float ca=caustic(p);
 vec3 sky=vec3(.302,.47,.692)*(.622+.401*n.y)+vec3(.107,.181,.229)*(.5-.5*n.y);
 vec2 path=ball(p,sun);
 float depth=max(.0,path.x+path.y);
 float window=portLight(sunPlane(p));
 vec3 beam=vec3(1.383,1.219,1.162)*exp(-depth*vec3(.051,.019,.005));
 beam*=skylightTint()*(.273+.727*window);
 sky=siftedLight(p,n,translucency,sky);
 sky*=mix(vec3(1.),vec3(1.26,.86,.75),amber);
 float flick=.346+min(3.48,ca)*.784;
 float light=max(ndl,0.)+translucency*(.17+max(-ndl,0.)*.7);
 float h=light*flick*direct;
 float rush=film-324.619;
 // The sun hits the sand first through the leading, sparse edge of
 // the shoal. Darker groups cross together at the end of the cue.
 vec2 crossing=vec2(p.x-.39*p.z-.48+rush*2.109,p.z+2.918);
 float flock=sin(crossing.x*18.7+crossing.y*4.28)+.6*sin(crossing.x*8.72-crossing.y*18.17);
 float passer=peak(1.744*(crossing.x+.136*crossing.y*crossing.y+.076*flock))*peak(crossing.y*.646);
 passer*=1.-smoothstep(-3.4,-2.05,p.y);
 passer*=.942+.097*flock;
 h*=max(.016,1.-1.04*passer);
 vec3 energy=sky*ao*(.386+.254*above)+1.68*beam*h*mix(.55,1.,ao)+sandReturn(p,n,ao);
 energy*=1.-.68*passer;
 // A sweep of sun reflected from the school onto the arch and its floor.
 vec3 impact=vec3(-2.23,-2.33,.76)-p;
 float sweep=peak((p.x+2.26+.56*p.z-.84*(film-351.37))*2.24);
 float backscatter=.354+.18*min(2.74,ca)+sweep*1.71;
 float bounce=.31+.77*max(.0,dot(n,normalize(impact+.001)));
 energy+=vec3(.786,1.036,1.218)*flash*(.014+backscatter*bounce*1.74/(.91+.389*dot(impact,impact)));
 energy+=moon*vec3(.13,.169,.102)*ao*(.23+above+.37*h);
 energy*=mix(vec3(.018,.067,.16)+vec3(.02,.1,.19)*stars,vec3(1.),day);
 if(diveLight.w>.001){
   float beamGain=coneLight(p)*(.25+.94*abs(dot(n,normalize(cameraPosition-p))));
   energy+=vec3(.842,1.041,1.153)*beamGain*ao;
 }
 return energy;
}
vec3 illumination(vec3 p,vec3 n,float ao,float translucency){
 return illumination(p,n,ao,translucency,1.);
}
vec3 wet(vec3 color,vec3 p){
 vec3 eye=cameraPosition;float d=length(p-eye);
 vec3 dir=(p-eye)/max(.0001,d);
 vec2 sol=ball(eye,dir);
 float l=min(d,max(.0,d-sol.x+sol.y));
 float y=sat(.53+.087*p.y);
 vec3 ext=vec3(.146,.081,.055);
 // Keep the full path for the film's opening reveal. Underwater, the
 // colour of distant tissue should read almost as clearly as a close-up.
 float optical=l*mix(1.,.115,immersed);
 vec3 absorb=exp(-optical*ext);
 vec3 water=mix(vec3(.001,.0079,.0271),vec3(.01,.166,.291),y*y);
 water+=vec3(.018,.062,.078)*sq(max(.0,dot(dir,sun)));
 water*=mix(vec3(1.),vec3(2.73,.89,.62),amber);
 water*=mix(vec3(.019,.033,.082)+stars*vec3(.06,.13,.18),vec3(1.),day);
 // The suspended shaft pass supplies the directional part of the
 // scattered light. Keep only a thin blue veil in the first metres.
 float scatter=mix(.054,.236,smoothstep(1.94,6.73,l));
 vec3 res=color*absorb+water*(1.-exp(-optical*scatter));
 res*=1.-reveal*.925*smoothstep(2.2,3.,l+.33);
 return mix(res,vec3(lum(color)),uMono);
}
vec4 oceanColor(vec3 c,vec3 p){return vec4(wet(c,p),distance(cameraPosition,p));}
`;

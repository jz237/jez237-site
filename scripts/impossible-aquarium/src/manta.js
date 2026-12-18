// A visitor from the deep side of the sphere. +Z is the direction of
// travel. Rings are cross sections through the pectoral fins and body.
import * as T from 'three';
import {v,key,gate,smooth,unit,put,clamp} from './base.js';
import {common,lens,marine} from './light.js';

import {anatomy} from './mobula.js';

const vertex=common+lens+/*glsl*/`
 attribute vec4 cut,chart,respire;
 attribute vec3 rest;
 varying vec3 P,N,base;
 varying vec4 section,st,edge;
 void main(){
   section=cut;st=chart;edge=respire;base=rest;
   P=(modelMatrix*vec4(position,1.)).xyz;
   N=mat3(modelMatrix)*normal;
   gl_Position=projectWet(P);
 }
`;
const fragment='#define SWIMMER\n'+common+marine+/*glsl*/`
 varying vec3 P,N,base;
 varying vec4 section,st,edge;
 uniform float passing;
 uniform sampler2D markings;
 uniform samplerCube garden;
 vec3 lensColour(vec3 n,vec3 v,float rim){
   vec2 uv=section.xy;
   vec2 spot=uv-vec2(.077*sin(.927*time)+.063*sin(.29*time),.079+.118*sin(.4*time));
   float polar=atan(spot.y,spot.x);
   vec4 l=texture2D(stone,uv*.622+.114);
   float spoke=.5+.5*cos(131.*polar+4.2*l.r+2.*l.g);
   float distance=length(spot*vec2(.97,1.23));
   float border=1.-smoothstep(.689,.892,length(uv));
   float slit=length(spot*vec2(1.08,1.73));
   float pupil=1.-smoothstep(.448,.528,slit);
   vec3 pigment=mix(vec3(.067,.052,.038),vec3(.349,.284,.117),.23+.524*l.g+.192*spoke);
   pigment*=.276+.418*peak((distance-.529)*7.2)+.29*spoke;
   vec3 dark=vec3(.003,.007,.009);
   vec3 iris=mix(dark,pigment,border*(1.-pupil));
   vec3 r=reflect(-v,n);
   vec3 env=textureCube(garden,normalize(P+3.86*r),1.39).rgb;
   float roof=pow(sat(dot(r,normalize(vec3(.079,.963,-.263)))),31.);
   float dotLight=pow(sat(dot(normalize(sun+v),n)),316.);
   vec3 wet=vec3(.134,.176,.264)*(.019+.061*sat(r.y)+.267*rim);
   wet+=env*(.031+.163*sq(rim));
   wet+=vec3(.617,.89,1.)*(.243*roof+1.74*dotLight);
   float highlight=pow(sat(dot(r,normalize(vec3(.724*sign(base.x),.623,.289)))),138.);
   float glare=pow(sat(dot(r,normalize(vec3(.367*sign(base.x),.56,.743)))),46.);
   wet+=vec3(.903,.967,1.)*(1.31*highlight+.071*glare);
   return iris*illumination(P,n,.779,.021)+wet*(.11+.89*day)*(.712+.288*border);
 }
 void main(){
   vec3 eye=cameraPosition-P;float dist=length(eye);
   float hold=passing*smoothstep(.021,.079,dist);
   if(hold<.999&&hold<hash(gl_FragCoord.xy))discard;
   eye/=max(dist,.0001);
   vec3 n=normalize(N);
   // Face normals still point out of the closed disc at grazing angles.
   if(section.w>.5&&dot(n,eye)<.0)n=-n;
   vec3 h=normalize(eye+sun);
   float rim=1.-sat(dot(n,eye));
   float s=abs(base.x),z=base.z,f=section.x,c=section.y,part=section.w;
   vec2 uv=base.xz+base.yy*vec2(.43,1.36);
   vec3 blot=noise3(uv*2.66);
   vec3 grain=noise3(uv*33.29+.471);
   vec3 denticle=noise3(uv*87.96-.132);
   float grit=grain.b-.5+.43*(blot.b-.5);
   vec3 deep=vec3(.012,.016,.023)*(.69+.57*blot.r);
   vec3 white=vec3(.693,.723,.744);
   float sparkle=.033,ao=.956,thin=.087;
   vec3 albedo=deep;
   if(part==.0){
     vec3 top=texture2D(markings,st.xy).rgb;
     vec3 bottom=texture2D(markings,st.xz).rgb;
     top=top*top*vec3(.794,.859,.944)+vec3(.001,.003,.004);
     bottom=bottom*bottom*vec3(.983,1.049,1.107);
     float upper=smoothstep(-.229,.048,f+.059*(blot.g-.5));
     float edgeWear=peak((.991-c)*128.);
     albedo=mix(bottom,top,upper);
     albedo*=1.-.197*edgeWear;
     float rimDist=c+.0017*(grain.g-.5)+.013*(blot.x-.5)-.008*peak(s*11.);
     float mouth=(1.-smoothstep(.112,.228,s))*(1.-smoothstep(.001,.053-.019*upper,rimDist));
     float seam=peak((c-.001)*144.);
     float lip=mouth*seam;
     float crown=smoothstep(.0,.138,f);
     mouth*=1.-.918*crown;
     albedo=mix(albedo,white*(.489+.297*blot.g),mouth*(.339+.48*peak(c*173.)));
     float line=peak((c-.0014)*847.);
     albedo*=1.+mouth*(.179*line-.127*peak((c-.0073)*332.));
     albedo=mix(albedo,vec3(.269,.225,.224),.37*lip*(1.-crown));
     albedo=mix(albedo,vec3(.106,.029,.034),smoothstep(.01,.69,edge.x));
     float ruga=cos(173.*base.x+1.38*grain.g+41.*base.z);
     albedo*=1.+mouth*.231*edge.x*ruga;
     albedo*=1.-.939*smoothstep(.348,.971,edge.x);
     float inlet=pow(max(.0,edge.z),.67);
     albedo=mix(albedo,vec3(.063,.033,.034),inlet);
     albedo*=1.-.947*smoothstep(.67,1.,inlet);
     ao*=1.-.793*max(edge.x,edge.z);
     sparkle*=1.-.84*max(inlet,edge.x);
     thin=.057+.164*smoothstep(.531,.994,section.z);
     // Small differences in the plate's brightness influence roughness.
     sparkle*=.75+.36*grain.g;
     n=normalize(n+vec3(.034,.012,.026)*(top-bottom)*.21);
   }else if(part<1.5){
     float edge=smoothstep(.149,.397,c)*(1.-smoothstep(.862,.99,c));
     float crown=smoothstep(-.057,.017,base.y);
     float dark=edge*(.17+.83*crown)*(.91+.097*blot.g)*(1.-.61*st.x);
     float seam=sin(43.*c+11.*f+1.09*grain.b);
     albedo=mix(white*(.719+.29*grain.g),deep,clamp(dark,.0,1.));
     albedo*=.817+.084*seam+.126*grit+.123*blot.g;
     albedo*=.631+.369*smoothstep(.123,.51,f);
     albedo+=vec3(.182,.147,.133)*peak((c-.913)*42.)*smoothstep(.14,.79,f);
     albedo*=1.-.319*st.x;
     thin=.181+.137*f;
     ao=.969-.381*st.x-.228*(1.-smoothstep(.15,.39,f));
   }else if(part<2.5){
     float ridge=smoothstep(-.61,.199,c+.392*(blot.r-.5));
     albedo=mix(white,deep,.39+.61*ridge);
     albedo=mix(albedo,deep,smoothstep(.413,.741,f)*.983);
     float line=cos(38.68*f+1.41*grain.b+.71*section.z);
     albedo*=.69+.29*grain.g+.167*line;
     albedo+=vec3(.043,.054,.058)*peak((f-.834)*15.1);
     ao=.63+.243*smoothstep(.0,.847,f);
   }else if(part<3.5){
     gl_FragColor=oceanColor(lensColour(n,eye,rim),P);return;
   }else if(part<4.5){
     albedo=mix(deep,white,section.z==.0?.0:(1.-smoothstep(-.017,-.001,base.y))*.681);
   }else if(part>5.5){
     float ring=peak((f-.706-.11*grit)*4.92);
     float hole=1.-smoothstep(.367,.57,f+.141*grit);
     float seam=.51+.417*c+.14*blot.g;
     albedo=mix(deep,white,(.068+.394*ring)*seam*(1.-hole));
     albedo*=1.-.82*hole;
     ao=.361+.547*smoothstep(.387,.69,f);
   }
   albedo*=.956+.226*grit+.184*(denticle.g-.5)+.089*(blot.g-.5);
   float fine=1.-smoothstep(.0008,.0032,length(fwidth(base)));
   n=normalize(n+.042*(grain-.5)+fine*.086*(denticle-.5));
   vec3 lit=illumination(P,n,ao,thin);
   float gloss=pow(sat(dot(n,h)),64.);
   float sheen=pow(sat(dot(n,normalize(eye+vec3(.43,.829,-.449)))),29.);
   vec3 coat=vec3(.717,.868,.927)*sparkle*(.79+.207*grit)*(1.04*gloss+.36*sheen+sq(rim)*.531);
   vec3 color=albedo*lit+coat*(.053+.947*day);
   color+=vec3(.513,.814,1.)*(.0107*rim+.0024)*(.061+.938*day)*ao;
   gl_FragColor=oceanColor(color,P);
 }
`;

// Each row holds time, position in metres and roll in radians. The
// shallow dive passes directly upstream of a patch of unshaded sand.
const track=[
 [-4,-.58,4.13,1.39,-.04],[0,-1.936,3.54,.401,-.21],
 [2.73,-2.327,3.209,-1.445,-.53],[4.47,-2.503,2.289,-2.421,-.59],
 [6.36,-2.215,1.583,-3.062,-.404],[8.23,-1.48,1.376,-3.471,-.137],
 [11.,.214,1.83,-3.544,-.019],[13.5,1.708,2.197,-3.009,-.46],
 [15.2,2.34,2.41,-2.018,-.55],[17.,2.431,2.276,-.77,-.46],
 [19.52,1.631,1.767,.427,-.229],[22.25,.187,1.52,1.314,-.232],
 [24.71,-1.311,1.87,1.707,-.166],[27.1,-2.463,2.541,1.388,-.3],
 [29.7,-2.751,3.127,.278,-.62],[33,-1.771,3.586,-.822,-.487]
];
const position=(t,p=v())=>p.fromArray(key(t,track,.948));
function orientation(t){
 const here=key(t,track,.948);
 const ahead=position(t+.14).sub(position(t-.14)).normalize();
 return {here,dir:ahead,bank:-here[3],yaw:Math.atan2(ahead.x,ahead.z),pitch:-Math.asin(ahead.y)};
}
export function manta(w){
 const {g,deform}=anatomy(w.mobile);
 const passing=unit(0);
 const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,uniforms:{...w.U,passing,markings:unit(w.U.coats?.value.mobula)}});
 const fish=put(w.fauna,g,material,'Visitor above the channel');
 fish.visible=false;fish.frustumCulled=false;
 const center=fish.position;
 let age=-83,visits=0;
 const forward=v(),up=v(),local=v(),inv=new T.Quaternion();
 function pose(t){
   age=t;
   const amount=gate(t,0,4.3,26.82,30.84);
   fish.visible=amount>.0001;
   if(!fish.visible){w.U.visitor.value.w=0;return}
   passing.value=amount;
   const {here,dir,bank,yaw,pitch}=orientation(t);
   const lag=orientation(t-1.21);
   forward.copy(dir);
   fish.position.fromArray(here);
   fish.rotation.set(pitch,yaw,bank,'YXZ');
   inv.copy(fish.quaternion).invert();
   up.set(0,1,0).applyQuaternion(fish.quaternion);
   const angle=Math.atan2(Math.sin(yaw-lag.yaw),Math.cos(yaw-lag.yaw));
   deform(t,bank,angle,pitch-lag.pitch);
   w.U.visitor.value.set(...fish.position.toArray(),amount);
 }
 function update(dt,instant,free){
   if(instant||!free){
     if(fish.visible||instant)pose(-83);
     else age=-83;
     return;
   }
   age+=dt;
   if(age>31){age=-392-79*(.5+.5*Math.sin(++visits*8.392))}
   if(age>=0||fish.visible)pose(age);
 }
 // Separate the shoal around the approaching disc and let the gap close
 // behind it. Use the actual banking plane so fish can pass on either side.
 function yieldToRay(p,lead=0){
   if(!fish.visible||Math.abs(p.y-center.y)>2.3)return;
   local.subVectors(p,center).applyQuaternion(inv);
   let rad=local.x*local.x*.433+(local.z-.126-lead)**2*1.088;
   if(rad>1.4)return;
   const hole=(1.-smooth(.469,1.4,rad))*passing.value;
   const h=.447+.374*Math.abs(local.x);
   const move=Math.max(0,h-Math.abs(local.y))*(local.y<0?-1:1);
   p.addScaledVector(up,move*hole);
 }
 function view(t,aspect,stationary=false){
   const at=stationary?3.3:t;
   const a=key(at,[
     [7.21,-.251,-2.494,-4.722,-.264,-3.901,-3.131,43],
     [8.46,-.273,-2.413,-4.608,-.176,-3.635,-2.738,44],
     [9.89,-.357,-2.108,-4.277,.044,-2.65,-2.214,48],
     [11.04,-.414,-1.727,-3.851,.711,-1.281,-1.823,52],
     [12.45,-.469,-1.168,-3.267,1.659,.71,-2.192,56],
     [13.81,-.415,-.582,-2.563,2.026,2.13,-2.452,56],
     [16.42,.127,.536,-1.032,2.341,2.263,-.929,49],
     [18.13,.558,.891,-.259,2.009,1.991,.222,44],
     [19.6,.664,.733,.016,1.331,1.693,.739,47],
     [21.19,.694,.118,.152,.641,1.53,1.182,55],
     [22.75,.651,-.194,.178,.089,1.568,1.373,64],
     [24.33,.572,-.273,.173,-.104,1.387,1.647,65],
     [26.91,.466,-.243,.024,.256,.962,1.79,59],
     [30.22,.411,-.329,.073,.399,.526,1.85,54]
   ],.97);
   const pos=v().fromArray(a),aim=v().fromArray(a,3);
   const fov=Math.min(95,a[6]*clamp(1.16/aspect,1,1.76));
   return {pos,aim,fov,focus:pos.distanceTo(aim),iris:.082};
 }
 return {fish,center,pose,update,view,yieldToRay,get age(){return age}};
}

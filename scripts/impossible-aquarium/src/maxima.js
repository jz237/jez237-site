// Tridacna maxima. Two fluted valves sharing a buried hinge, two
// continuous folds of tissue and an open channel under both siphons.
import {v,PI,smooth,mix,rng,unit} from './base.js';
import {patches} from './patches.js';
import {clamTime,passTime,interval} from './benthicClock.js';
const {sin,cos,pow,max,sqrt,abs,exp}=Math;
const bump=x=>exp(-x*x);
function contour(u,s){
 const w=max(0,1-u*u),r=pow(w,.546);
 const a=PI*(4.70*u-.218*u*u+.074*sin(6.116*u))+.265+.118*sin(13.22*u);
 const d=sin(a)+.146*sin(2*a-.46)+.073*sin(3*a+.76);
 const y=.013+r*(.069+.0153*d+.006*u+.0026*s*cos(4.48*u));
 const z=r*(.063-.0076*d+.0036*cos(6.2*u+s)-.002*u);
 return {a,r,d,y,z};
}
function mantle(u,t,s){
 const {a,r,d,y,z}=contour(u,s);
 const at=(u+.333)/.269,vent=(u-.369)/.096;
 const slot=sqrt(max(0,1-at*at)),tube=sqrt(max(0,1-vent*vent));
 const x=u*.146;
 const under=1.-smooth(.01,.142,t);
 const f=smooth(.125,.961,t);
 const radiate=sin(5.086*a+1.724*t+.79*s)+.371*sin(10.937*a+3.28*t);
 const dz=.0113*slot+.0123*tube;
 const flare=smooth(.091,.894,t);
 const ruffle=.0153+.0021*sin(a*2.73+2.25*s)+.00116*radiate;
 const out=mix(dz*(1-.21*under),(z+r*ruffle),flare)+.00053*r*sin(5.151*a)*flare+.00239*r*t;
 const roll=smooth(.895,1,t);
 const ridge=.0124*r*sin(t*2.91);
 const edge=y+.007;
 // Offset the two perimeters less than the tissue across the centre.
 const plane=.019+r*(.081+.0048*d+.0032*u);
 const lip=(.0061*bump(at*.833)+.0253*bump(vent*.706))*bump((t-.159)/.182);
 const throat=.056*under*smooth(.0,.566,slot+tube);
 const h=mix(plane,edge,f)+ridge+lip-throat+r*(
   .00098*radiate*flare*flare+.00167*sin(2.026*a+s*2.3-5*t)*flare-.0094*roll);
 return v(x+r*(.00135*sin(2.54*a+s*3.9-1.8*t)*flare+.00374*bump(vent*.746)*lip/.029+
        .0045*u*f),h,s*(out-.00336*r*roll)+.00213*r*sin(4.1*u-.5));
}
export function maxima(fine){
 const {sheet,stem,build}=patches();
 const r=rng(95107);
 for(const s of [-1,1]){
   sheet(fine?192:58,fine?63:16,(p,t)=>{
     const u=p*2-1,{a,r,d,y,z}=contour(u,s);
     const fan=Math.sin(1.477*t);
     // Fine, nested growth terraces. The outer edge of each scute
     // grows into a thin lip, then folds back against the valve.
     const grow=(t*9.91+.2*d+.11*sin(4.11*a))%1;
     const lip=pow(smooth(.03,.942,grow),2.42)*smooth(1,.942,grow)*(.34+.66*pow(.52+.456*cos(a+1.41),2));
     const stria=.0013*cos(a*5.66+2.4*t)+.0007*sin(a*14.1-.8*t);
     const h=y*t-.043*(1-t)+.0041*t*lip*r;
     const reach=r*(.0212*sin(PI*t)+.0165*lip*t+t*stria);
     const width=z*pow(fan,.78)+reach;
     const q=v(u*(.072+.074*fan),h,s*width+.00213*r*sin(4.1*u-.5));
     return [q,[u,t,s,0],[d,lip,stria,0]];
   });
   sheet(fine?286:74,fine?46:13,(p,t)=>{
     const u=2*p-1;
     return [mantle(u,t,s),[u,t,s,1]];
   });
   if(!fine)continue;
   // Short papillae on the incurrent opening.
   for(let k=0;k<36;k++){
     const u=-.333+.258*((k+r(.1,.9))/18-1);
     const start=mantle(u,.132,s);
     const drift=v(r(-.0012,.0012),r(.0017,.0057),s*r(-.0046,-.0017));
     const f=r(.56,1.23);
     stem(5,4,t=>[start.clone().addScaledVector(drift,t).add(v(0,.0013*sin(t*PI),0)),.00057*f*(1.-.809*t)],
        t=>[[u,t,s,2]]);
   }
 }
 return build();
}
export const maximaUniforms=w=>({hide:unit(w.U.coats.value.maxima)});
export const fold=/*glsl*/`
varying float closing;
void animate(inout vec3 p,inout vec3 n){
 float age=mod(time-${passTime}+.5*${interval},${interval})-.5*${interval};
 float u=mark.x,t=mark.y,s=mark.z;
 float phase=age-.055*u;
 float pulse=.5+.5*cos(1.53*time+.32*u+.85*sin(time*.47));
 float react=smoothstep(-.138,.158,phase)*(1.-smoothstep(.874,6.729,phase));
 react*=1.-smoothstep(.001,.002,abs(film-${clamTime}));
 closing=react*(1.+.047*sin(21.*phase)*exp(-max(0.,phase)*4.1));
 float crossed=exp(-sq(8.7*(p.x-passingShade.x))-sq(13.*(p.z-passingShade.y)));
 closing=max(closing,passingShade.z*(.27+.47*crossed));
 float yaw=.013*pulse+.317*closing;
 float q=min(1.,abs(p.z)/max(.027,.674*p.y));
 float arc=yaw*q;
 mat2 R=mat2(cos(arc),-s*sin(arc),s*sin(arc),cos(arc));
 if(mark.w>.5){
   float breeze=.56*sin(3.16*time+u*6.+1.18*s)+.36*sin(1.513*time-13.*u+4.*t);
   float fringe=mark.w>1.5?.1:smoothstep(.24,1.,t);
   float wave=fringe*(1.-closing)*breeze;
   p.y+=.0037*wave+.0015*pulse-.0191*closing*(1.-.341*fringe);
   p.z+=s*(.0022*wave+.00086*pulse)*q;
   float siphon=exp(-sq((u-.369)*7.1)-sq((t-.12)*3.97));
   float exhale=smoothstep(.26,.91,sin(1.535*time+.67+.32*u));
   p.y+=.0029*siphon*exhale*(1.-closing);
   p.z*=1.-.22*closing-.12*siphon*(1.-exhale);
   p.y-=.0042*crossed*passingShade.z*fringe;
   n.z+=s*(.128*wave-.094*closing);
 }
 p.yz=R*p.yz;n.yz=R*n.yz;
}`;
export const iridescence=/*glsl*/`
varying float closing;
uniform sampler2D hide;
vec3 colour(vec3 n,vec3 V){
 float u=A.x,t=A.y,s=A.z;
 vec2 q=vec2(.5+.475*u,.5+.467*s*t);
 vec3 flecks=noise3(q*3.61+1.382);
 vec3 grain=noise3(q*9.34);
 float fine=grain.z-.5+.4*(flecks.y-.5);
 float grazing=1.-sat(dot(n,V));
 if(A.w<.5){
   float line=sin(641.*t+48.*H.x+3.*flecks.r+3.1*sin(24.*u));
   float ridges=.87+.047*line+.116*sin(61.42*t+1.26*H.x)+.1*H.x+1.25*H.y+19.*H.z;
   float crust=smoothstep(.486,.811,flecks.x*.71+noise3(.42*q).x*.51+.23*fine+.09-.279*t);
   vec3 nacre=mix(vec3(.33,.217,.129),vec3(.79,.65,.441),sat(t+.148*fine+.16*H.x));
   vec3 shell=mix(nacre,vec3(.183,.062,.089)*(.76+grain.x),crust);
   float contact=.533+.467*smoothstep(.05,.68,t);
   contact*=1.-.58*smoothstep(.78,1.,t);
   return shell*max(.132,ridges+.42*fine)*illumination(P,n,contact,.112);
 }
 if(A.w>1.5)return mix(vec3(.11,.092,.044),vec3(.754,.673,.347),t)*illumination(P,n,.81,.447);
 vec2 warp=.0097*(flecks.xy-.5)+.0046*(grain.rb-.5);
 vec3 skin=texture2D(hide,q+warp).rgb;
 vec3 c=pow(skin,vec3(1.972))*vec3(1.07,.994,.819);
 float glitter=.56+.44*cos(dot(n,V)*6.4+sin(4.63*u+14.7*s*t)+.39*flecks.x);
 c.gb*=vec2(.74,1.201)+vec2(.572,-.342)*glitter;
 c+=vec3(.004,.008,.024);
 float rim=smoothstep(.873,.955,t+.024*fine);
 float frill=.57+.24*sin(311.*u-4.73*s+7.9*t+2.95*flecks.z)+.18*fine;
 c=mix(c,vec3(.024,.342,.445)*frill,rim);
 float vent=length(vec2((u-.369)/.118,(t-.113)/.221));
 float intake=length(vec2((u+.333)/.267,(t-.113)/.183));
 float mouth=1.-smoothstep(.077,.135,t);
 float channel=1.-smoothstep(.84,1.13,min(vent,intake));
 float lip=peak((t-.159)*19.)*channel;
 c=mix(c,vec3(.214,.29,.182)+vec3(.244,.194,.097)*flecks.y,lip*.747);
 c*=1.-.967*mouth*channel;
 float eyes=(u+.18)*44.08+.52*flecks.x+.475*s;
 float cell=floor(eyes);
 float spots=hash(vec2(cell,s));
 float d=length(vec2(fract(eyes)-.5,(t-.801+.121*(spots-.5))*18.));
 float radius=.26+.184*hash(vec2(cell-7.3,s));
 float dotMask=(1.-smoothstep(radius-.096,radius,d))*smoothstep(.13,.344,spots);
 vec3 ring=mix(vec3(.007,.006,.031),vec3(.082,.685,.713),peak((d-radius*.714)*19.3));
 c=mix(c,ring,dotMask);
 float occlusion=.906-.441*closing-.271*smoothstep(.957,1.,t)-mouth*channel*.31;
 vec3 irradiance=illumination(P,n,clamp(occlusion,.11,1.),.244);
 float shimmer=pow(sat(dot(n,normalize(sun+V))),35.)*(.49+grain.z);
 c+=vec3(.024,.017,.01)*lum(c);
 c=(c+vec3(.032,.084,.112)*pow(grazing,2.73))*(.95+.31*fine)+.056*shimmer;
 return c*irradiance;
}`;

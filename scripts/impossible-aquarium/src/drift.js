import * as T from 'three';
import {surfaceField} from './surface.js';
import {v,unit,additive,TAU,rng,smooth,clamp} from './base.js';
import {common,lens,marine} from './light.js';

// Positions repeat in a very slow toroidal flow. Finite particles share the velocity
// field of the corals. A subset of organisms responds to passing disturbances.
const pass=common+lens+surfaceField+`
uniform vec2 eyeSize;
uniform float shotFocus,aperture;
attribute vec4 grain;
varying vec3 tint;
varying float spread,fac;
void main(){
 float a=grain.x,t=time;
 vec3 p=position;
 float mot=grain.y;
 float phase=grain.z;
 vec3 drift=current(p,t,smoothstep(301.,307.,film)*(1.-smoothstep(355.,376.,film)));
 float h=mod(time+phase*89.,89.);
 p.x=mod(p.x+time*.066+6.,12.)-6.;
 p.y=mod(p.y-time*(.022+.018*phase)+6.,12.)-6.;
 p.z+=.24*sin(phase*31.+t*.73);
 p+=drift*.214;
 p.x-=surge*1.34;
 vec3 delta=p-activeTouch.xyz;
 float dn=length(delta);
 float l=activeTouch.w*exp(-dn*dn*1.35);
 p+=l*vec3(.36*delta.y-.2*delta.z,.09-.31*delta.x,.116*delta.x);
 float dist=length(p);
 if(dist>5.42&&dist<6.32)dist-=smoothstep(5.42,5.697,dist)*tideAt(p/dist).w;
 float inside=1.-smoothstep(5.46,5.92,dist);
 float d=distance(cameraPosition,p);
 gl_Position=projectWet(p);
 float size=grain.w*eyeSize.y*projectionMatrix[1].y/max(.014,d);
 float dof=clamp(aperture*abs(d-shotFocus)/max(d,.02),.0,1.);
 float glowAtNight=l*(1.-day);
 float alpha=inside*smoothstep(.035,.45,d)*(1.-smoothstep(3.,9.,d))*(1.-reveal);
 float heat=.91*glowAtNight+.018*stars;
 gl_PointSize=clamp(1.+size+dof*.018*eyeSize.y+12.*heat,1.,44.);
 float bright=.062+.36*pow(a,4.);
 fac=alpha*(.68+.32*cos(t*2.13+phase*100.));
 fac*=min(1.,(size*1.8+heat*7.)/gl_PointSize);
 tint=vec3(.8,.96,1.)*day*bright+vec3(.064,1.22,2.51)*heat*(.39+mot);
 spread=dof;
}`;
const dot=`varying vec3 tint;
varying float spread,fac;
void main(){
 float u=distance(gl_PointCoord,vec2(.5))*2.;
 float m=exp(-u*u*mix(5.,2.6,spread));
 gl_FragColor=vec4(tint*fac*max(0.,m-.035),1.);
}`;

const spark=common+lens+surfaceField+`
uniform vec2 eyeSize;
attribute vec4 data;
varying vec3 tint;
varying float spread,fac;
void main(){
 float t=time-data.x;
 float age=t/data.w;
 float seed=data.y;
 vec3 p=position;
 vec3 f=vec3(cos(seed*63.5),sin(seed*112.1),sin(seed*34.15));
 p+=(.011+min(t,5.)*.038)*f+min(t,5.)*.056*current(p, time, surge);
 float d=distance(cameraPosition,p);
 float l=(1.-smoothstep(.08,1.,age))*smoothstep(.0,.026,t)*data.z;
 gl_Position=projectWet(p);
 float px=eyeSize.y*projectionMatrix[1].y/max(.085,d);
 gl_PointSize=clamp((.0018+.0031*seed)*px+1.3+2.75*l,1.,23.);
 gl_PointSize*=mix(.66,1.,smoothstep(.13,.73,d));
 tint=mix(vec3(.036,.47,1.17),vec3(.036,1.26,2.84),seed);
 spread=.0;
 float dist=length(p);
 if(dist>5.48&&dist<6.34)dist-=tideAt(p/dist).w;
 fac=l*(1.-smoothstep(5.9,6.,dist))*(1.-.924*day)*mix(.62,1.,smoothstep(.15,.97,d));
}`;
export function plankton(w){
 const {U,mist}=w,R=rng(612);
 function dust(N){
  const position=new Float32Array(3*N),grain=new Float32Array(4*N);
  for(let i=0;i<N;i++){
    position.set([R(-6,6),R(-6,6),R(-6,6)],3*i);
    grain.set([R(),R(),R(),R(.001,.0052)],4*i);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(position,3));g.setAttribute('grain',new T.BufferAttribute(grain,4));
  const pts=new T.Points(g,new T.ShaderMaterial(additive({uniforms:U,vertexShader:pass,fragmentShader:dot})));
  pts.renderOrder=7;pts.frustumCulled=false;mist.add(pts);
 }
 dust(w.mobile?7800:18600);
 const N=w.mobile?2400:5300;
 const P=new T.BufferAttribute(new Float32Array(3*N),3).setUsage(T.DynamicDrawUsage);
 const D=new T.BufferAttribute(new Float32Array(4*N),4).setUsage(T.DynamicDrawUsage);
 const g=new T.BufferGeometry();g.setAttribute('position',P);g.setAttribute('data',D);
 const pts=new T.Points(g,new T.ShaderMaterial(additive({uniforms:U,vertexShader:spark,fragmentShader:dot})));
 pts.renderOrder=9;pts.frustumCulled=false;mist.add(pts);
 let cur=0,total=0,dirty=false;
 function emit(p,e,count=24,light=.56,L=2.6,rad=.029){
  for(let j=0;j<count;j++){
   let d=R(.002,rad),i=cur;
   P.setXYZ(i,p.x+R(-d,d),p.y+R(-d,d),p.z+R(-d,d));
   D.setXYZW(i,e,R(),light*R(.31,1.6),L*R(.44,1.4));
   cur=(cur+1)%N;total=Math.min(N,total+1);
  }
  dirty=true;
 }
 // Two independent rings. One contains motes alive in this second. The other
 // stores only the most recent 600 spatial samples, including stroke breaks.
 const history=[];let version=0;
 let start=true,last=-90;
 function touch(p,e,power,save=true){
   if(save&&(last+.037<e||start)){
     if(history.length>=600)history.shift();
     history.push({p:p.clone(),begin:start||e-last>.27});version++;start=false;last=e;
   }
   if(U.day.value<.91)emit(p,e,11+power*18,.46+.27*power,3.6,.046);
   U.activeTouch.value.set(p.x,p.y,p.z,Math.min(1.54,.47+power));
 }
 function update(t,e,dt){
   const a=U.activeTouch.value;
   a.w*=Math.exp(-dt*1.27);
   U.panic.value=a.w;
   if(dirty){P.needsUpdate=D.needsUpdate=true;dirty=false}
   g.setDrawRange(0,total);pts.visible=total>0&&U.day.value<.99;
 }
 return {emit,update,touch,history,get version(){return version},stop(){start=true},clear(){cur=total=0;U.activeTouch.value.w=0}};
}

// A spray of picked-over sand falls behind the watchman's opercula.
// Every grain is ballistic for the brief interval before it meets the bed.
export function sift(w){
 const R=rng(114),N=117,g=new T.BufferGeometry(),q=[];
 for(let i=0;i<N;i++)q.push(R(),R(),R());
 g.setAttribute('position',new T.Float32BufferAttribute(q,3));
 const material=new T.ShaderMaterial({uniforms:w.U,vertexShader:common+lens+`
 uniform vec2 eyeSize;
 varying vec3 grainP;
 varying float opacity;
 void main(){
   float phase=mod(time*2.36+5.61-position.x*1.15,6.283185);
   float j=phase/2.36;
   float t=max(0.,j);
   opacity=smoothstep(.0,.012,t)*(1.-smoothstep(.39,.59,t));
   float signZ=position.z>.5?1.:-1.;
   vec3 p=vec3(.053-.154*t*(.39+position.x),.002+t*(.013+.066*position.z)-.521*t*t,signZ*(.021+t*(.061+.093*position.y)));
   grainP=(modelMatrix*vec4(p,1.)).xyz;
   gl_Position=projectWet(grainP);
   gl_PointSize=max(.0,opacity*clamp((.00071+.00217*position.x)*eyeSize.y*projectionMatrix[1].y/distance(cameraPosition,grainP),.0,5.));
 }`,fragmentShader:common+marine+`
 varying vec3 grainP;
 varying float opacity;
 void main(){
   if(opacity<.03||length(gl_PointCoord-.5)>.48)discard;
   gl_FragColor=oceanColor(vec3(.5,.384,.206)*(.1+day)*(.52+.41*opacity),grainP);
 }`});
 const body=new T.Points(g,material);
 w.mist.add(body);body.frustumCulled=false;
 return ()=>{
   let fish=w.life.goby;
   body.position.copy(fish.p);body.quaternion.copy(fish.q);
   body.visible=w.camera.position.distanceToSquared(fish.p)<9.;
 };
}

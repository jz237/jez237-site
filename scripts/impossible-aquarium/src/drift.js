import * as T from 'three';
import {burst,planktonRun} from './current.js';
import {surfaceField} from './surface.js';
import {v,unit,additive,TAU,rng,smooth,clamp} from './base.js';
import {common,lens,marine} from './light.js';

// Positions repeat in a very slow toroidal flow. Finite particles share the velocity
// field of the corals. A subset of organisms responds to passing disturbances.
const pass=common+lens+surfaceField+`
uniform vec2 eyeSize;
uniform float shotFocus,aperture;
attribute vec4 grain;
uniform int waftCount;
uniform vec4 wafts[5];
varying vec3 tint;
varying float spread,fac;
void main(){
 float a=grain.x,t=time;
 vec3 p=position;
 // Sub-millimetre plankton in a repeating patch of water. Wrap only
 // beyond the fade radius, so a dolly through the polyps has parallax.
 if(grain.w<0.){
   float ph=grain.z*83.;
   float jump=smoothstep(.57,.99,sin(t*2.38+ph));
   vec3 path=vec3(.0051*t+.0044*sin(t+ph)+.003*jump,.0028*sin(t*.82+ph)-.0017*t,.0037*cos(t*.91+ph));
   vec3 rel=grain.y>1.?p-cameraPosition:mod(p+path-cameraPosition+.139,.278)-.139;
   if(grain.y<=1.){
     for(int i=0;i<5;i++){
       if(i>=waftCount)break;
       vec3 d=cameraPosition+rel-wafts[i].xyz;
       float puff=max(0.,1.-8.*dot(d,d));
       rel+=puff*puff*wafts[i].w*vec3(-d.z*.071,.003+.003*jump,d.x*.071);
     }
   }
   float range=length(rel);
   gl_Position=projectWet(cameraPosition+rel);
   float visible=smoothstep(.007,.026,range)*(1.-smoothstep(.087,.137,range));
   float sz=-grain.w*eyeSize.y*projectionMatrix[1].y/max(.009,range);
   gl_PointSize=clamp(sz,1.,23.);
   spread=grain.y>.85?-1.2-.49*sin(ph+time*3.):.04;
   fac=visible*min(1.,sz)*(.066+.39*a*a);
   tint=mix(vec3(.31,.57,.69),vec3(.94,.73,.42),grain.z)*(.37+.63*day);
   return;
 }
 float mot=grain.y;
 float phase=grain.z;
 vec3 drift=current(p,t,surge);
 float h=mod(time+phase*89.,89.);
 p.x=mod(p.x+time*.066+6.,12.)-6.;
 p.y=mod(p.y-time*(.022+.018*phase)+6.,12.)-6.;
 p.z+=.24*sin(phase*31.+t*.73);
 p+=drift*.214;
 p.x-=surge*1.34;
 float wake=.0;
 // Suspended flakes curl around the travelling eddy behind a tail.
 for(int i=0;i<5;i++){
   if(i>=waftCount)break;
   vec3 off=p-wafts[i].xyz;
   float edge=max(0.,1.-3.64*dot(off,off));
   wake=max(wake,edge*edge*abs(wafts[i].w));
   p+=edge*edge*wafts[i].w*(vec3(-off.z,.12*mot,off.x)*.43+off*.16);
 }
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
 float blink=smoothstep(.41,.97,sin(phase*246.+time*5.3));
 float heat=.91*glowAtNight+.018*stars+.41*min(1.,wake)*moon*blink;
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
 if(spread<-.5){
   vec2 p=gl_PointCoord-.5;
   p=mat2(cos(spread),sin(spread),-sin(spread),cos(spread))*p;
   float shell=1.-smoothstep(.12,.19,length(p*vec2(1.,.64)));
   float tail=1.-smoothstep(.012,.055,abs(abs(p.x)-.48*max(.0,p.y-.14)));
   float ocelli=1.-smoothstep(.023,.057,length(vec2(abs(p.x)-.059,p.y+.104)));
   float proboscis=abs(abs(p.x)+.48*(p.y+.137)+.023*sin(24.*p.y+spread*6.));
   float whisker=(1.-smoothstep(.007,.033,proboscis))*smoothstep(.12,.21,-p.y)*(1.-smoothstep(.28,.455,-p.y));
   float m=.44*whisker+.77*shell+.63*tail*smoothstep(.12,.2,p.y)*(1.-smoothstep(.34,.42,p.y))+1.4*ocelli;
   gl_FragColor=vec4(tint*fac*m,1.);
   return;
 }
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
 bool food=data.z<0.;
 vec3 f=vec3(cos(seed*63.5),sin(seed*112.1),sin(seed*34.15));
 p+=(.011+min(t,5.)*.038)*f+min(t,5.)*.056*current(p, time, surge);
 float d=distance(cameraPosition,p);
 float l=(1.-smoothstep(.08,1.,age))*smoothstep(.0,.026,t)*abs(data.z);
 gl_Position=projectWet(p);
 float px=eyeSize.y*projectionMatrix[1].y/max(.085,d);
 gl_PointSize=clamp((.0018+.0031*seed)*px+1.3+2.75*l,1.,23.);
 gl_PointSize*=mix(.66,1.,smoothstep(.13,.73,d));
 tint=mix(vec3(.036,.47,1.17),vec3(.036,1.26,2.84),seed);
 spread=.0;
 float dist=length(p);
 if(dist>5.48&&dist<6.34)dist-=tideAt(p/dist).w;
 if(food)tint=mix(vec3(.43,.66,.31),vec3(.91,.69,.42),seed);
 fac=l*(1.-smoothstep(5.9,6.,dist))*(food?.23+.47*day:1.-.924*day)*mix(.62,1.,smoothstep(.15,.97,d));
}`;
export function plankton(w){
 const {U,mist}=w,R=rng(612);
 function dust(N,micro=false){
  const position=new Float32Array(3*N),grain=new Float32Array(4*N);
  for(let i=0;i<N;i++){
    position.set([R(-6,6),R(-6,6),R(-6,6)],3*i);
    const a=R(),b=R(),phase=R();
    grain.set([a,b,phase,micro?(b>.85?-.00068:-R(.000074,.000216)):R(.001,.0052)],4*i);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(position,3));g.setAttribute('grain',new T.BufferAttribute(grain,4));
  const pts=new T.Points(g,new T.ShaderMaterial(additive({uniforms:U,vertexShader:pass,fragmentShader:dot})));
  pts.renderOrder=7;pts.frustumCulled=false;mist.add(pts);return pts;
 }
 dust(w.mobile?7800:18600);
 const swarm=dust(w.mobile?348:612,true);swarm.visible=false;
 // Small copepods pause between short runs along the mineral plate.
 // Sample the actual sheet before the GPU retires its static arrays.
 const tracks=[],point=v();
 function colonise(rows){
   const r=rng(7812),g=swarm.geometry;
   const base=g.attributes.position.count,count=w.mobile?48:96;
   const xyz=new Float32Array((base+count)*3),attr=new Float32Array((base+count)*4);
   xyz.set(g.attributes.position.array);attr.set(g.attributes.grain.array);
   const axis=v();
   for(let i=0;i<count;i++){
     const {mesh,locate}=rows[i%rows.length];
     const h=Math.floor(r()*mesh.userData.sheet.N),t=r(.19,6.06),radius=r(.31,.871);
     const path=[];
     for(let j=0;j<=8;j++){
       const a=t+.004*j,b=radius+.003*Math.sin(j*.51+i);
       locate(point,axis,{x:b*Math.cos(a),y:b*Math.sin(a)},h,a,b);
       path.push(point.clone().addScaledVector(axis,.00042));
     }
     const phase=r();
     attr.set([.86,1.2,phase,-r(.00058,.00106)],4*(base+i));
     tracks.push({path,index:base+i,phase:phase*TAU,speed:r(.37,.96)});
   }
   g.setAttribute('position',new T.BufferAttribute(xyz,3).setUsage(T.DynamicDrawUsage));
   g.setAttribute('grain',new T.BufferAttribute(attr,4));
 }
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
 const shoal=v();let lastFlake=-1,bloomUntil=-1;
 function update(t,e,dt){
   swarm.visible=!!w.touring&&U.shotFocus.value<.39;
   if(swarm.visible&&tracks.length){
     const xyz=swarm.geometry.attributes.position;
     for(const {path,index,phase,speed} of tracks){
       const a=e*speed+phase;
       const u=4.+3.999*Math.sin(a+.263*Math.sin(a*3.7));
       const k=u|0;
       point.lerpVectors(path[k],path[k+1],smooth(.17,.83,u-k));
       xyz.setXYZ(index,point.x,point.y,point.z);
     }
     xyz.clearUpdateRanges();xyz.addUpdateRange(tracks[0].index*3,tracks.length*3);xyz.needsUpdate=true;
   }
   const patch=planktonRun(e);
   const food=Math.max(burst(e),smooth(1,5,patch)*smooth(22,17,patch));
   if(w.ambient&&food>.02&&U.day.value>.5){
     const turn=Math.floor(e*7);
     if(lastFlake!==turn){
       lastFlake=turn;
       shoal.set(-2.18+.13*Math.sin(e),1.26+.08*Math.cos(e*1.28),1.81);
       emit(shoal,e,Math.ceil(13*food),-.65,4.38,.38);bloomUntil=e+6.2;
     }
   }
   const a=U.activeTouch.value;
   a.w*=Math.exp(-dt*1.27);
   U.panic.value=a.w;
   if(dirty){P.needsUpdate=D.needsUpdate=true;dirty=false}
   g.setDrawRange(0,total);pts.visible=total>0&&(U.day.value<.99||e<bloomUntil);
 }
 return {colonise,emit,update,touch,history,get version(){return version},stop(){start=true},clear(){cur=total=0;bloomUntil=lastFlake=-1;U.activeTouch.value.w=0}};
}

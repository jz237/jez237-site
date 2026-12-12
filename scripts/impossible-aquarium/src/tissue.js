import * as T from 'three';
import {v,TAU,up,mix,meshData,put,col,smooth,clamp,rng} from './base.js';
import {common,lens,marine} from './light.js';

// Tubes carry the frame at each joint to the next ring without twist.
// Hard skeleton, soft tips and debris share a single draw per patch.
export class MeshBatch{
 constructor(){
  this.p=[];this.n=[];this.paint=[];this.form=[];this.i=[];
 }
 make(){
  const g=meshData(this.p,this.i,this.n,this.paint,{life:[this.form,4]});
  g.computeBoundingSphere();g.boundingSphere.radius+=.2;
  return g;
 }
 get count(){return this.p.length/3}
 vertex(p,n,c,type,h,flex,seed){
   this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);
   this.paint.push(c.r,c.g,c.b);this.form.push(type,h,flex,seed);
 }
 join(o,count,open=false){
  for(let i=0;i<count-(open?1:0);i++){
   let a=o+i,b=o+(i+1)%count;
   this.i.push(a,b,b+count,a,b+count,a+count);
  }
 }
 tube(path,radii,start,end=start,kind=0,flex=0,n=6,seed=.28,from=0,to=1){
   const steps=path.length-1;
   let a=v(),b=v(),t=v(),nrm=v(),p=v(),axis=v(),hue=new T.Color();
   for(let j=0;j<=steps;j++){
     const frac=j/steps,sz=radii[j],pt=path[j];
     t.subVectors(path[Math.min(steps,j+1)],path[Math.max(j-1,0)]).normalize();
     if(!j)axis.copy(Math.abs(t.y)<.88?up:v(1,0,0));
     a.crossVectors(t,axis).normalize();b.crossVectors(t,a).normalize();axis.copy(b).negate();
     const L=mix(from,to,kind===3?Math.min(1,j/(steps-2)):frac);
     const slope=j===steps?.69:(j?0:-.18);
     hue.copy(start).lerp(end,kind===3?Math.pow(frac,3.4):frac*(.29+.71*frac));
     const off=this.count;
     for(let i=0;i<n;i++){
       let an=TAU*i/n;
       nrm.copy(a).multiplyScalar(Math.cos(an)).addScaledVector(b,Math.sin(an));
       p.copy(pt).addScaledVector(nrm,sz);
       if(slope)nrm.addScaledVector(t,slope).normalize();
       this.vertex(p,nrm,hue,kind,L,flex*L*L,seed);
     }
     if(j)this.join(off-n,n);
   }
   const o=this.count-n;
   for(let i=1;i<n-1;i++)this.i.push(o,o+i,o+i+1);
 }
 oval(pos,sz,color,kind=4,seed=0,m=8,n=6,rot=null,flex=0){
   const p=v(),r=v(),h=v();
   for(let j=0;j<=n;j++){
     let t=j/n,phi=t*Math.PI,idx=this.count;
     for(let i=0;i<m;i++){
       let a=TAU*i/m;
       h.set(Math.sin(phi)*Math.cos(a),-Math.cos(phi),Math.sin(phi)*Math.sin(a));
       r.copy(h).divide(sz).normalize();p.copy(h).multiply(sz);
       if(rot){p.applyQuaternion(rot);r.applyQuaternion(rot)}
       p.add(pos);
       this.vertex(p,r,color,kind,t,flex*t,seed);
     }
     if(j)this.join(idx-m,m);
   }
 }
}
const vertex=common+lens+`
attribute vec3 aCol;
attribute vec4 life;
varying vec3 P,N,pigment;
varying vec4 meta;
void main(){
  pigment=aCol;meta=life;
  vec3 q=position;
  if(life.z>.00001){
    float freq=life.x==2.?.71:1.;
    vec3 stream=current(q,time*freq,surge);
    vec3 s=vec3(sin(time*1.81+q.x*7.3+life.w),sin(time+q.z*6.),cos(q.y*8.1-time*1.31));
    q+=life.z*(stream+s*.26);
    q.y+=life.z*((1.-day)*.46+life.w*.11);
    vec3 diff=q-activeTouch.xyz;
    q+=life.z*activeTouch.w*diff/(.19+dot(diff,diff));
  }
  N=normalize(mat3(modelMatrix)*normal);
  P=(modelMatrix*vec4(q,1.)).xyz;
  gl_Position=projectWet(P);
}`;
const fragment=common+marine+`
varying vec3 P,N,pigment;
varying vec4 meta;
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 float h=meta.y,kind=meta.x;
 float rim=pow(1.-abs(dot(v,n)),2.);
 vec2 plane=vec2(P.x+.742*P.y,P.z-.715*P.y);
 vec4 fine=texture2D(stone,plane*3.12);
 vec4 mid=texture2D(stone,plane*.614);
 float grains=fine.b-.5;
 vec3 c=pigment;
 float tissue=.25,ao=.68+.32*sat(h*1.34);
 vec3 emissive=vec3(0.);
 float blue=1.-day;
 if(kind<1.5){
   // Pore collars and corallites use surface grain at two scales.
   vec2 q=plane*(kind<.5?78.:124.);
   q.x+=.5*mod(floor(q.y),2.);
   float d=length(fract(q)-.5);
   float mask=1.-smoothstep(.22,1.42,length(fwidth(q)));
   float ridges=peak((d-.32)*13.)-.96*peak(d*6.);
   float ribs=kind==1.?.175*sin(622.*h+14.*mid.g):.0;
   c*=.75+.23*mid.r+.31*fine.g+grains*.34+mask*(.38*ridges+ribs);
   c*=.38+.62*smoothstep(.0,.42,h);
   c+=vec3(.14,.075,.039)*rim*h;
   emissive=pigment*(.28+h*.64)*(.096+.19*meta.w);
   if(kind>.5){
     tissue=.44;
     c*=.78+.12*sin(h*93.+mid.r*7.+fine.g*2.9);
   }
 }else if(kind==2.){
   c*=.7+.46*fine.g; tissue=.46;
   emissive=pigment*.07;
 }else if(kind==3.){
   float inside=.19+.83*pow(max(.001,h),.54);
   c*=inside*(.89+.28*mid.r+grains*.26);
   c+=pigment*rim*.28;
   emissive=pigment*(.07+.45*h*h);
   tissue=.49;
 }else if(kind<5.5){
   c*=.7+mid.g*.44+.33*grains;
   // Fleshy lobes, bright valleys in the meandering septa.
   float t=sin(plane.x*96.+sin(plane.y*57.+mid.r*7.)*2.1+mid.g*15.);
   float striae=pow(abs(t),4.);
   c*=.72+.43*striae;
   c+=pigment*rim*.31;
   emissive=c*(.2+.45*striae);
   tissue=.47;
 }else if(kind==6.){
   c*=.71+.54*fine.g;
   tissue=.44;
   emissive=.14*pigment;
 }else{
   c*=.65+.31*mid.r+.34*fine.g;
   tissue=.05;
 }
 vec3 outLight=c*illumination(P,n,ao,tissue);
 float fluor=blue*(.44+.56*sat(.67+.28*n.y))*smoothstep(.0,.8,blue);
 outLight+=emissive*fluor*vec3(.48,.92,.76);
 outLight+=pow(sat(dot(normalize(v+sun),n)),18.)*vec3(.07,.095,.127)*day*(kind==3.?1.:.23);
 gl_FragColor=oceanColor(outLight,P);
}`;
export const colonyShader=U=>new T.ShaderMaterial({uniforms:U,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});

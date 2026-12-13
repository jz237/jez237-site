import * as T from 'three';
import {v,TAU,up,mix,meshData,put,col,smooth,clamp,rng} from './base.js';
import {common,lens,marine} from './light.js';

// Tubes carry the frame at each joint to the next ring without twist.
// Hard skeleton, soft tips and debris share a single draw per patch.
export class MeshBatch{
 constructor(levels=false){
  this.p=[];this.n=[];this.paint=[];this.form=[];this.i=[];
  if(levels)this.lower=[];
 }
 make(){
  const g=meshData(this.p,this.i,this.n,this.paint,{life:[this.form,4]});
  if(this.lower){
    const array=g.index.array.constructor;
    g.nearIndex=g.index;
    g.farIndex=new T.BufferAttribute(new array(this.lower),1);
  }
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
  // Keep every joint, but sample fewer points around distant stems. Use the
  // same vertices and pigments, so the outlines stay in place across levels.
  if(this.lower){
   const last=count-(open?1:0),steps=Math.min(last,Math.max(3,Math.floor(last*.525)));
   for(let i=0;i<steps;i++){
     const a=o+Math.round(i*last/steps),b=o+Math.round((i+1)*last/steps)%count;
     this.lower.push(a,b,b+count,a,b+count,a+count);
   }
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
     const L=mix(from,to,kind===3?Math.min(1,j/(steps-1)):frac);
     const slope=j===steps?.69:(j?0:-.18);
     hue.copy(start).lerp(end,kind===3?Math.pow(frac,2.43):frac*(.29+.71*frac));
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
   if(this.lower){
     const k=Math.min(n,Math.max(3,Math.floor(n*.525)));
     for(let i=1;i<k-1;i++)this.lower.push(o,o+Math.round(i*n/k),o+Math.round((i+1)*n/k));
   }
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
    float soft=step(2.5,life.x);
    q+=life.z*(stream+s*(.2+.17*soft));
    q.y+=life.z*((1.-day)*.39+fract(life.w)*.11);
    if(life.x==3.){
      q.xz+=life.z*.29*vec2(sin(life.w*3.24+time*2.74+life.y*3.),cos(life.w*6.2-time*1.94));
    }
    vec3 diff=q-activeTouch.xyz;
    q+=life.z*activeTouch.w*diff/(.19+dot(diff,diff));
  }
  #ifdef USE_INSTANCING
    N=normalize(mat3(modelMatrix*instanceMatrix)*normal);
    P=(modelMatrix*instanceMatrix*vec4(q,1.)).xyz;
  #else
    N=normalize(mat3(modelMatrix)*normal);
    P=(modelMatrix*vec4(q,1.)).xyz;
  #endif
  gl_Position=projectWet(P);
}`;
const fragment=common+marine+`
uniform sampler2D calyx;
varying vec3 P,N,pigment;
varying vec4 meta;
void main(){
 vec3 n=normalize(N),v=normalize(cameraPosition-P);
 if(dot(n,v)<0.)n=-n;
 float h=meta.y,kind=floor(meta.x+.5);
 float rim=sq(1.-sat(abs(dot(v,n))));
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
   vec2 q=plane*(kind<.5?97.:149.)+mid.rb*.46+fine.gr*.29;
   float mask=1.-smoothstep(.22,1.42,length(fwidth(q)));
   q.x+=.5*mod(floor(q.y),2.);
   float d=length(fract(q)-.5);
   float ridges=peak((d-.32)*13.)-.96*peak(d*6.);
   float ribs=kind==1.?.175*sin(622.*h+14.*mid.g):.0;
   c*=.75+.23*mid.r+.31*fine.g+grains*.34+mask*(.38*ridges+ribs);
   c*=.38+.62*smoothstep(.0,.42,h);
   c+=vec3(.14,.075,.039)*rim*h;
   emissive=pigment*(.28+h*.64)*(.096+.19*meta.w);
   if(kind>.5){
     tissue=.44;
     float edge=smoothstep(.869,.975,h);
     float rings=sin(h*126.+mid.r*8.+fine.g*2.9);
     float chalk=peak((h-.86)*52.);
     c*=.79+.093*rings+.17*chalk;
     c=mix(c,vec3(.97,.73,.52),edge*.28);
     c+=.13*vec3(1.,.58,.32)*max(.0,ridges)*mask;
     emissive*=1.+.47*chalk;
   }
 }else if(kind==2.){
   float spots=peak((fine.g-.84)*14.5);
   c*=.77+.43*fine.g+.52*grains; tissue=.49;
   c+=vec3(.31,.12,.079)*spots+.14*pigment*rim;
   emissive=pigment*(.052+.073*spots);
 }else if(kind==3.){
   float inside=.22+.84*pow(max(.001,h),.71);
   float tip=smoothstep(.739,.976,h),ring=peak((h-.741)*34.);
   float vein=sin(93.*plane.x+47.*plane.y+7.*mid.r);
   c*=inside*(.71+.29*mid.r+grains*.17+.081*vein);
   c+=pigment*(rim*.42+ring*.24);
   c+=vec3(.052,.093,.059)*pow(sat(dot(sun,-n)),3.);
   c=mix(c,vec3(.89,.9,.61),tip*rim*.39);
   emissive=pigment*(.018+.037*h+.348*tip*tip+.047*ring);
   tissue=.61;
 }else if(kind<5.5){
   c*=.7+mid.g*.44+.33*grains;
   // Fleshy lobes, bright valleys in the meandering septa.
   float t=sin(plane.x*96.+sin(plane.y*57.+mid.r*7.)*2.1+mid.g*15.+meta.w*3.71);
   float striae=pow(abs(t),4.);
   c*=.72+.43*striae;
   c+=pigment*rim*.31;
   emissive=c*(.2+.45*striae);
   tissue=.47;
 }else if(kind==6.){
   c*=.61+.54*fine.g+.29*mid.r;
   c*=.71+.32*smoothstep(.24,.38,fine.a*.41+fine.g*.59);
   tissue=.44;
   emissive=.14*pigment;
 }else if(kind==11.){
   vec4 fibres=texture2D(stone,vec2(dot(P,vec3(6.286,4.31,2.18)),h*2.271+.03*fine.g));
   vec4 fleck=texture2D(stone,vec2(P.x-.64*P.z,P.y+.19*P.z)*16.86);
   float stria=sin(h*343.73+3.6*fibres.r+2.31*fine.r);
   float grit=smoothstep(.486,.834,fleck.r+.31*fibres.g-.17);
   c*=.669+.43*fibres.r+.36*fleck.g+.149*stria+.461*(fleck.b-.5);
   c*=.72+.42*grit;
   n=normalize(n+vec3(fleck.gb-.5,fibres.b-.5)*.58);
   tissue=.281;
 }else if(kind==10.){
   // Filter-feeding colonies have a fibrous wall, small inhalant pores
   // and a rolled rim that catches the light from behind.
   vec3 axis=n*n;axis*=axis;
   axis/=max(.00001,dot(axis,vec3(1.)));
   vec3 st=P*vec3(13.7,17.1,15.28)+meta.w*.198;
   vec4 pore=texture2D(calyx,st.xy)*axis.z+texture2D(calyx,st.zy)*axis.x+texture2D(calyx,st.xz)*axis.y;
   float fold=sin((.127*mid.r+.38*fine.g+13.*h)*6.283);
   float opening=smoothstep(.86,.992,h);
   float eye=1.-smoothstep(.13,.342,pore.r);
   c*=.823+.311*fine.r+.172*grains+.053*fold;
   c*=max(.264,1.+.817*(pore.a-.5)-.483*eye);
   c+=vec3(.084,.073,.046)*rim*opening;
   c*=.48+.52*smoothstep(-.027,.38,h);
   n=normalize(n+vec3(pore.g-.5,pore.b-.5,pore.r-.5)*.43);
   ao=.55+.4*sat(h);
   tissue=.441+.226*opening;
   emissive=pigment*(.065+.169*opening);
 }else if(kind==9.){
   vec4 grit=texture2D(stone,plane*16.31);
   float scour=smoothstep(.62,.791,grit.g*.76+fine.b*.24);
   float dots=peak((grit.a-.078)*12.)*(1.-smoothstep(.011,.048,length(fwidth(P))));
   float bleach=smoothstep(.633,.92,fine.r*.63+grit.b*.37);
   c*=.427+.22*mid.r+.35*fine.g+.43*grit.b;
   c*=1.-.43*dots-.31*scour;
   c=mix(c,vec3(.901,.756,.541),bleach*.47);
   c*=.57+.43*smoothstep(.017,.49,h);
   n=normalize(n+vec3(grit.gb-.5,grit.a-.5)*.246);
   tissue=.054;
 }else{
   c*=.65+.31*mid.r+.34*fine.g;
   tissue=.05;
 }
 vec3 outLight=c*illumination(P,n,ao,tissue);
 float fluor=blue*(.27+.73*sat(.61+.37*n.y))*smoothstep(.0,.8,blue);
 // Fluorescence is excited by cool overhead light and fades under the overhang.
 fluor*=.25+.75*shadeAt(P,n);
 outLight+=emissive*fluor*vec3(.48,.92,.76);
 outLight+=pow(sat(dot(normalize(v+sun),n)),18.)*vec3(.07,.095,.127)*day*(kind==3.?1.:.23);
 if(P.y< -4.2)outLight*=1.-.93*reveal;
 gl_FragColor=oceanColor(outLight,P);
}`;
export const colonyShader=U=>new T.ShaderMaterial({uniforms:U,vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});

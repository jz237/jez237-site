// Two patches share a ring at the narrowest point. The ring contracts
// to a point, then the tips recoil independently. No triangle spans the
// gap after pinch-off. Height and radius use units of free drop radius.
import * as T from 'three';
import {v,up,clamp} from './base.js';
import {common} from './light.js';
import {surfaceField,maxJets} from './surface.js';

const profile=/*glsl*/`
 attribute vec4 neck;
 attribute vec2 bend;
 varying vec3 P,N,centre;
 varying vec3 datum;
 varying float height,flank;
 vec2 cubic(vec2 a,vec2 b,vec2 c,vec2 d,float t){
   float s=1.-t;
   return a*(s*s*s)+3.*s*t*(b*s+c*t)+d*(t*t*t);
 }
 vec2 section(float t,float upper){
   float x=neck.y;
   float l=neck.z;
   float at=neck.w;
   float localX=min(x,at);
   float wide=sqrt(max(.0,1.-smoothstep(.234,at,localX)));
   float release=smoothstep(at,at+.96,x);
   float waist=.782*wide;
   float split=min(localX-.772*l,.447*localX-.206);
   vec2 pinch=vec2(split,waist);
   if(upper<.5){
     // The little cone remaining on the parent falls back into
     // the rising capillary ring after the connection has broken.
     float rebound=smoothstep(at,at+1.046,x);
     vec2 tip=mix(pinch,vec2(-1.67,.0),rebound);
     vec2 base=vec2(-2.52,1.57);
     vec2 shoulder=vec2(min(-.417,tip.x-.534),1.338);
     vec2 curve=tip+vec2(-.49*(1.-rebound),.527*rebound);
     return cubic(base,shoulder,curve,tip,t);
   }
   if(t<.5){
     vec2 root=mix(pinch,vec2(x-l,0.),release);
     vec2 a=mix(pinch+vec2(.219,.0),vec2(x-l,.55228),release);
     vec2 b=vec2(x-l*.55228,1.);
     return cubic(root,a,b,vec2(x,1.),t*2.);
   }
   float angle=3.14159265*(t-.5);
   return vec2(x+l*sin(angle),max(.0,cos(angle)));
 }
 vec3 form(vec2 point,float angle){
   // Widen a flattened drop and narrow a stretched one to preserve
   // the volume of the principal ellipsoid in flight.
   float radial=point.y*inversesqrt(neck.z);
   float lengthwise=point.x-neck.y;
   float wobble=bend.x;
   float twist=.062*cos(wobble+angle*2.+lengthwise*1.71)+.018*sin(3.*angle+wobble*2.);
   float distort=1.+bend.y*twist;
   float hold=1.-smoothstep(1.19,3.08,neck.y);
   float tilt=(hold*.084+.031*sin(wobble*.672))*lengthwise+.042*sin(4.8*lengthwise+wobble)*bend.y;
   tilt+=bend.y*(.063*cos(2.9*lengthwise+wobble*1.35)+.031*sin(5.07*lengthwise-wobble*.47));
   return vec3(cos(angle)*radial*distort+tilt,point.x,-sin(angle)*radial*distort);
 }
 void main(){
   float t=position.y,upper=position.z,phi=position.x;
   vec2 q=section(t,upper);
   vec3 p=form(q,phi);
   float stepT=.0014;
   vec3 along=form(section(min(1.,t+stepT),upper),phi)-form(section(max(.0,t-stepT),upper),phi);
   vec3 around=vec3(-sin(phi),0.,-cos(phi));
   if(q.y>.018)around=form(q,phi+.017)-form(q,phi-.017);
   mat3 basis=mat3(instanceMatrix);
   vec3 nn=cross(around,along);
   if(dot(nn,nn)<1.e-18)nn=vec3(.0,(t>.5?1.:-1.),.0);
   if(upper>.5&&t>.999)nn=vec3(.0,1.,.0);
   P=(instanceMatrix*vec4(p*neck.x,1.)).xyz;
   centre=instanceMatrix[3].xyz+neck.x*neck.y*basis[1];
   vec3 n=normalize(basis*nn);
   vec3 dir=normalize(P);
   vec4 field=tideAt(dir);
   height=length(P)-(R+field.w);
   vec3 sea=waterNormal(dir,field);
   flank=smoothstep(.0,.51,height/max(neck.x,.0001));
   datum=sea;
   N=n;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }
`;

export function capillary(U,root,shader){
 const n=U.low.value?28:60,m=U.low.value?32:64;
 const vertices=[],indices=[];
 for(let patch=0;patch<2;patch++){
   const k=vertices.length/3;
   const rows=patch?m:m/2;
   for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
     vertices.push(i*2*Math.PI/n,j/rows,patch);
     if(j===rows)continue;
     const a=k+j*n+i,b=k+j*n+(i+1)%n;
     indices.push(a,b,a+n,a+n,b,b+n);
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);
 const neck=new T.InstancedBufferAttribute(new Float32Array(maxJets*4),4);
 const bend=new T.InstancedBufferAttribute(new Float32Array(maxJets*2),2);
 g.setAttribute('neck',neck);g.setAttribute('bend',bend);
 const fluid=new T.ShaderMaterial({uniforms:U,vertexShader:common+surfaceField+profile,fragmentShader:shader});
 const mesh=new T.InstancedMesh(g,fluid,maxJets);
 mesh.name='Crests and liquid bridges';
 mesh.count=0;mesh.frustumCulled=false;root.add(mesh);
 const m4=new T.Matrix4(),normal=v(),rot=new T.Quaternion();
 const scale=v(1,1,1);
 function clear(){mesh.count=0}
 function add(o,anchor,axis,age,jet,amount,t){
   const s=(age-.105)/.713;
   if(s<-.089||s>1.087)return;
   const flight=4*s*(1-s);
   const h=o.h*(1.21+.042*Math.cos(o.i*2.17));
   const radius=o.r*1.211*amount;
   if(radius<.0013)return;
   const flick=o.i*2.71+age*4.46;
   const height=(flight*h-.476*radius-.034*jet)/radius;
   if(height< -1.809)return;
   normal.copy(axis).addScaledVector(o.a,.074*Math.sin(flick)).addScaledVector(o.b,.105*Math.cos(flick+.416)).normalize();
   const vibration=.113*Math.cos(t*7.39+o.i*2.04)+.078*Math.cos(t*4.283+o.i);
   const length=1.+vibration+.193*jet;
   const blend=clamp((s-.383)/.263,0,1);
   const disconnect=2.841-.593*blend*blend*(3.-2.*blend);
   const i=mesh.count++;
   rot.setFromUnitVectors(up,normal);
   mesh.setMatrixAt(i,m4.compose(anchor,rot,scale));
   bend.setXY(i,t*3.71+.493*o.i,.851+.461*jet+.277*Math.sin(t*5.3));
   neck.setXYZW(i,radius,height,clamp(length,.844,1.369),disconnect);
 }
 function finish(){
   mesh.visible=mesh.count>0;
   neck.needsUpdate=bend.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
 }
 return {mesh,clear,add,finish};
}

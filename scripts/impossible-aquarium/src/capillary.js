// Two patches share a ring at the narrowest point. The ring contracts
// to a point, then the tips recoil independently. No triangle spans the
// gap after pinch-off. Height and radius use units of free drop radius.
import * as T from 'three';
import {v,up,clamp} from './base.js';
import {common} from './light.js';
import {surfaceField,maxJets} from './surface.js';

// Cover the outer fraction of a pixel when a drop moves across
// the sensor. The optical pass weights that strip by its coverage.
export const projectedDrop=/*glsl*/`
 uniform vec2 eyeSize;
 vec4 dropPosition(vec3 p,vec3 n,float flank){
   vec4 clip=projectionMatrix*viewMatrix*vec4(p,1.);
   vec2 slope=(viewMatrix*vec4(n,.0)).xy;
   clip.xy+=.76*clip.w*slope*flank/eyeSize;
   return clip;
 }
`;
const profile=projectedDrop+/*glsl*/`
 attribute vec4 neck;
 attribute vec4 bend;
 varying vec3 P,N,centre;
 varying mat3 core;
 varying float roundness;
 varying vec3 datum;
 varying float height,flank;
 vec2 cubic(vec2 a,vec2 b,vec2 c,vec2 d,float t){
   float s=1.-t;
   return a*(s*s*s)+3.*s*t*(b*s+c*t)+d*(t*t*t);
 }
 vec2 detached(float t,float upper){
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
 float separable(){
   return smoothstep(.127,min(2.191,neck.w-.084),neck.y);
 }
 vec2 section(float t,float upper){
   float free=separable();
   vec2 stretched=detached(t,upper);
   if(free>.99999)return stretched;
   // Before it has a neck, the tip belongs to one smooth sheet.
   // The two patches share both position and tangent on that sheet.
   float u=upper<.5?.375*t:.375+.625*t;
   float tip=neck.y+neck.z;
   vec2 cap=cubic(vec2(-.19,2.51),vec2(.142,.372),
                  vec2(tip,1.415),vec2(tip,.0),u);
   return mix(cap,stretched,free);
 }
 vec3 form(vec2 point,float angle){
   float off=point.x-neck.y;
   float free=smoothstep(neck.w-.191,neck.w+.96,neck.y);
   float u=clamp(off/neck.z,-1.,1.);
   // Legendre P3 is smooth through both poles. Its gentle asymmetry
   // replaces independent ripples across the two ends of a free drop.
   float pear=bend.z*free;
   float swell=(1.+pear*u*(2.5*u*u-1.5))*(1.-pear*pear/7.);
   vec3 q=vec3(cos(angle)*point.y*bend.x,off,-sin(angle)*point.y*bend.y)*swell;
   q.x+=bend.w*(1.-free)*off;
   q.y+=neck.y;
   return q;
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
   core=mat3(basis[0]/bend.x,basis[1]/neck.z,basis[2]/bend.y)/neck.x;
   roundness=upper*smoothstep(neck.w-.091,neck.w+.96,neck.y);
   vec3 dir=normalize(P);
   vec4 field=tideAt(dir);
   height=length(P)-(R+field.w);
   vec3 sea=waterNormal(dir,field);
   // The skirt follows the instantaneous surface below it. Fade out
   // this coordinate change as the tip draws up from the water.
   float follow=(1.-separable())*smoothstep(.133,1.17,q.y);
   float bendToWave=follow*(q.x*neck.x-height);
   P+=dir*bendToWave;
   height+=bendToWave;
   n=normalize(n+follow*dot(n,dir)*(sea/max(.2,dot(sea,dir))-dir));
   flank=smoothstep(.0,.51,height/max(neck.x,.0001));
   datum=sea;
   N=n;
   gl_Position=dropPosition(P,N,flank);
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
 const bend=new T.InstancedBufferAttribute(new Float32Array(maxJets*4),4);
 g.setAttribute('neck',neck);g.setAttribute('bend',bend);
 const fluid=new T.ShaderMaterial({uniforms:U,vertexShader:common+surfaceField+profile,fragmentShader:shader});
 const mesh=new T.InstancedMesh(g,fluid,maxJets);
 mesh.name='Crests and liquid bridges';
 mesh.count=0;mesh.frustumCulled=false;root.add(mesh);
 const m4=new T.Matrix4(),normal=v(),rot=new T.Quaternion();
 const scale=v(1,1,1),core={centre:v(),radius:0,loose:0};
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
   // The neck pulls along the long axis. After release, alternate
   // between elongated and flattened at an amplitude that dies away.
   // The three main stretches have unit product. The much smaller
   // third mode is asymmetric and runs ahead of the second.
   const elapsed=Math.max(.0,(age-.218)*(o.length||2.681));
   const excited=Math.exp(-elapsed*.37);
   const beat=(5.919+.471*Math.cos(o.i*1.26))*elapsed+.394*Math.sin(t*.67+o.i);
   const L=1.+.173*excited*Math.cos(beat)+.026*Math.cos(t*3.913+o.i)+.163*jet;
   const width=Math.exp(.061*excited*Math.sin(beat+.725+o.i*1.06));
   const pear=.034*excited*Math.cos(Math.sqrt(30/8)*beat+.127*o.i);
   const lean=.058*Math.sin(beat*.458+.71*o.i);
   const blend=clamp((s-.383)/.263,0,1);
   const disconnect=2.841-.593*blend*blend*(3.-2.*blend);
   const i=mesh.count++;
   rot.setFromUnitVectors(up,normal);
   mesh.setMatrixAt(i,m4.compose(anchor,rot,scale));
   bend.setXYZW(i,width/Math.sqrt(L),1./(width*Math.sqrt(L)),pear,lean);
   neck.setXYZW(i,radius,height,L,disconnect);
   core.centre.copy(anchor).addScaledVector(normal,radius*height);
   core.radius=radius*(1.+Math.abs(pear))*Math.max(L,width/Math.sqrt(L),1./(width*Math.sqrt(L)));
   core.loose=clamp((height-.47)/1.55,0,1);
   return core;
 }
 function finish(){
   mesh.visible=mesh.count>0;
   neck.needsUpdate=bend.needsUpdate=mesh.instanceMatrix.needsUpdate=true;
 }
 return {mesh,clear,add,finish};
}

// Fine, attached mucus filaments on the rose colony. Sample the stalk
// positions of the actual polyps. Each ribbon has two fixed ends and
// enough slack for the current to lift it clear of the carbonate sheet.
import * as T from 'three';
import {v,rng} from './base.js';
import {common,lens} from './light.js';
const vertex=common+lens+`
 attribute vec3 endPoint,lift;
 attribute vec4 section;
 varying float across,along,bead;
 varying vec3 P;
 void main(){
   float u=section.x,s=section.z;
   vec3 bed=mix(position,endPoint,u);
   float bow=sin(3.141593*u);
   vec3 d=current(bed,time-.46*u,surge);
   vec3 arm=endPoint-position;
   float span=length(arm);
   vec3 curve=(lift*(.21+.073*sin(.83*time+17.*s))+.22*d)*span;
   P=bed+bow*curve;
   vec3 width=cross(arm+3.141593*cos(3.141593*u)*curve,cameraPosition-P);
   across=section.y;along=u;
   float grain=fract(4.17*u+7.4*s-.038*time);
   bead=exp(-344.*(grain-.5)*(grain-.5));
   P+=width*inversesqrt(max(1.e-18,dot(width,width)))*across*section.w*(1.+1.26*bead);
   gl_Position=projectWet(P);
 }`;
const fragment=common+`
 varying float across,along,bead;
 varying vec3 P;
 void main(){
   float k=(1.-across*across)*smoothstep(.0,.12,min(along,1.-along));
   float lit=.12+.28*day+.52*bead;
   float alpha=k*(.28+.36*bead)*(1.-smoothstep(.062,.184,length(P-cameraPosition)));
   gl_FragColor=vec4(vec3(.713,.878,.86)*lit,alpha);
 }`;
export function filaments(w){
 const {matrix,n}=w.garden.shelves.model;
 const R=rng(31490),near=v(-.23589,-1.0055,-.445);
 const points=[],p=v(),axis=v();
 for(let i=0;i<n;i++){
   p.fromArray(matrix,16*i+12);
   if(p.distanceToSquared(near)>.00048)continue;
   axis.fromArray(matrix,16*i+4);
   points.push({p:p.clone().addScaledVector(axis,.35),axis:axis.clone().normalize()});
 }
 const position=[],end=[],normal=[],section=[],index=[];
 const pairs=points.slice().sort((a,b)=>a.p.distanceToSquared(near)-b.p.distanceToSquared(near));
 for(const a of pairs){
   if(position.length>=3*66*8)break;
   if(R()<.68||a.used)continue;
   const b=pairs.find(b=>!b.used&&a.axis.dot(b.axis)>.8&&a.p.distanceToSquared(b.p)>.000011&&a.p.distanceToSquared(b.p)<.000044);
   if(!b)continue;
   a.used=b.used=true;
   const seed=R(),radius=R(.000012,.000024);
   for(let j=0;j<=32;j++){
     const k=position.length/3;
     for(const sign of [-1,1]){
       position.push(a.p.x,a.p.y,a.p.z);end.push(b.p.x,b.p.y,b.p.z);
       normal.push(a.axis.x,a.axis.y,a.axis.z);
       section.push(j/32,sign,seed,radius);
     }
     if(j)index.push(k-2,k-1,k,k,k-1,k+1);
   }
 }
 const g=new T.BufferGeometry();
 for(const [key,data] of Object.entries({position,endPoint:end,lift:normal,section}))
    g.setAttribute(key,new T.Float32BufferAttribute(data,key==='section'?4:3));
 g.setIndex(index);
 const mat=new T.ShaderMaterial({uniforms:w.U,vertexShader:vertex,fragmentShader:fragment,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 mat.blending=T.CustomBlending;mat.blendSrc=T.SrcAlphaFactor;mat.blendDst=T.OneMinusSrcAlphaFactor;
 // The fourth channel carries the focus distance under the filament.
 mat.blendSrcAlpha=T.ZeroFactor;mat.blendDstAlpha=T.OneFactor;
 const mesh=new T.Mesh(g,mat);mesh.name='Suspended filaments';
 mesh.visible=false;mesh.frustumCulled=false;w.mist.add(mesh);
 return {count:position.length/198,detail(cam,far){mesh.visible=!far&&cam.position.distanceToSquared(near)<.046}};
}

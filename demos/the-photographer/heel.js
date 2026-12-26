import * as T from 'three';
import {smooth} from './grain.js';
import {soles} from './soles.js';

// Settle low differences in the cutout into perspective. Don't stretch a
// raised heel down to the floor: that foot should shade it more softly.
export function record(id){
 const row=soles[id],marks=[];
 let base=1;
 for(let k=0;k<row.length;k+=3){
  const u=row[k]*.001,h=row[k+2]*.001;
  base=Math.min(h,base);
  marks.push({u,w:row[k+1]*.001,h,side:u>.5?1:-1})
 }
 const gapFor=side=>{
  if(marks.length===1)return 0;
  const a=marks.filter(m=>m.side===side);
  if(!a.length)return 0;
  return Math.min(...a.map(m=>m.h))-base
 };
 const drop=gap=>gap*(.88-.62*smooth(.011,.037,gap));
 const l=gapFor(-1),r=gapFor(1);
 return {base:base+.00091,left:drop(l),right:drop(r),marks,l,r,
  beginL:drop(l),beginR:drop(r),settled:0}
}

function penumbra(){
 const m=new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0x160e07,
  polygonOffset:true,polygonOffsetFactor:-1});
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float load;varying vec3 pad;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n pad=vec3(2.*position.xz,load);');
  s.fragmentShader='varying vec3 pad;\n'+s.fragmentShader
   .replace('#include <opaque_fragment>',`
    vec2 q=pad.xy*pad.xy;
    float taper=1.-smoothstep(.02,1.,q.x+q.y);
    float roll=1.-smoothstep(.02,.417,q.x+.89*q.y);
    diffuseColor.a*=pad.z*mix(taper,roll,.46);
    #include <opaque_fragment>
   `)
 };
 return m
}

export function contacts(group,count){
 const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI*.5);
 const mesh=new T.InstancedMesh(plane,penumbra(),count*5);
 const density=new T.InstancedBufferAttribute(new Float32Array(count*5),1);
 plane.setAttribute('load',density);mesh.frustumCulled=false;
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);density.setUsage(T.DynamicDrawUsage);
 mesh.name='Soles • local occlusion';group.add(mesh);
 const M=new T.Matrix4();let n=0;
 function mark(x,z,c,s,w,d,k){
  if(k<.01)return;
  M.set(c*w,0,s*d,x, 0,1,0,.15127, -s*w,0,c*d,z, 0,0,0,1);
  density.setX(n,k);mesh.setMatrixAt(n++,M)
 }
 return {print(a,x,z,c,s,pose,stride,step,flip,fade,H){
  const {base,left,right,marks}=a.sole;
  const wave=-a.face*Math.sin(pose),turn=Math.cos(pose);
  const drive=stride*(Math.asin(.974*turn)/1.342264253-1);
  const W=a.W;
  mark(x,z,c,s,W+.32,.47,.229*fade);
  mark(x+.18,z+.139,.60,.80,.584,.996,.161*fade);
  for(const m of marks){
   const drop=m.side===1?right:left;
   const lift=Math.max(0,H*(m.h-base-drop+.025*step*Math.max(0,m.side*wave)));
   const firm=1-smooth(.002,.105,lift);
   const width=Math.max(m.w*W,.012);
   const dx=(m.u-.5+m.side*drive)*W*flip;
   const depth=-drop*2.53;
   const ax=x+c*dx+s*depth,az=z-s*dx+c*depth;
   const core=width<.042?.023:.074;
   const span=width*1.47+2.75*lift+core;
   mark(ax+.009,az+.007,c,s,span,core*1.79+lift*2.08,(.186+.654*firm)*fade)
  }
 },finish(){
  mesh.count=n;n=0;
  mesh.instanceMatrix.needsUpdate=density.needsUpdate=true
 }}
}

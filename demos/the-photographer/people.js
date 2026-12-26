import * as T from 'three';
import {smooth,random} from './grain.js';
import {texture} from './batch.js';
import {contacts,record} from './heel.js';
import {visible} from './stockroom.js';
import {placements,meetings,facing} from './cast.js';
import {cuts} from './cuts.js';
// Articulated cut-paper players. The planted feet have separate vertices; moving
// the hips doesn't stretch the far side of the shoe across a transparent gap.
function silhouette(shade=false){
 const p=[],uv=[],legs=[],idx=[];
 function patch(a,b,lo,hi,nx,ny,leg,mirror=0){
  const first=p.length/3;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=a+(b-a)*i/nx,v=lo+(hi-lo)*j/ny;
   p.push(u-.5,v,mirror);uv.push(u,v);legs.push(leg);
   const n=first+(nx+1)*j+i;
   if(i&&j)idx.push(n-nx-2,n-nx-1,n,n-nx-2,n,n-1);
  }
 }
 // Only the damp apron receives reflected colour. The extra two
 // strips share the shadow draw, the same step phase and the same ink.
 if(shade){patch(0,.5,0,.42,1,6,-1,1);patch(.5,1,0,.42,1,6,1,1)}
 // Horizontal deformation is linear. Only vertical joints need extra vertices.
 patch(0,1,.38,1,1,8,0);patch(0,.5,0,.38,1,9,-1);patch(.5,1,0,.38,1,9,1);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('part',new T.Float32BufferAttribute(legs,1));g.setIndex(idx);return g
}
function actorMaterial(map,shade=false){
 const mat=new T.MeshBasicMaterial({map,alphaTest:.39,side:T.DoubleSide,
  transparent:shade,depthWrite:!shade,forceSinglePass:true});
 mat.customProgramCacheKey=()=>shade?'shade':'actor';
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute vec4 role; attribute vec4 gait; attribute vec4 windowUV; attribute vec4 sole; attribute float part; varying vec3 pavement; varying float light; varying float dissolve;\n'+s.vertexShader
  .replace('#include <uv_vertex>',`#include <uv_vertex>
  vMapUv=windowUV.xy+uv*windowUV.zw;
  light=role.z;dissolve=role.w;`)
  .replace('#include <begin_vertex>',`#include <begin_vertex>
    float ft=1.-smoothstep(.026,.377,position.y);
    float top=smoothstep(.47,.9,position.y);
    float swing=asin(.974*cos(gait.x))/1.342264253;
    transformed.x+=part*ft*gait.y*(swing-1.);
    transformed.y+=ft*max(0.,part*sin(gait.x)*gait.z)*.025;
    transformed.x+=top*(.016*sin(gait.x)+role.x)+gait.w*sin(3.*position.y)*.01;
    transformed.y+=top*.004*sin(gait.x*1.56);
    transformed.x*=role.y;
    float sink=part>0.?sole.y:sole.x;
    transformed.y-=ft*sink;
    transformed.z=-ft*sink*2.53;
    pavement=vec3(position.y,position.z,0.);
    ${shade?`
     if(position.z>.5){
      float toe=max(0.,transformed.y-sole.z);
      transformed.z+=toe*sole.w*.81;
      transformed.y=sole.z;
     }
     pavement.z=(instanceMatrix*vec4(transformed,1.)).x;
    `:''}
  `);
  s.fragmentShader='varying vec3 pavement;varying float light;varying float dissolve;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
   #include <alphatest_fragment>
   if(dissolve<1.&&dissolve<fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838)))))discard;
   diffuseColor.rgb*=light;
   ${shade?`
    float room=smoothstep(6.495,6.569,abs(pavement.z))*(1.-smoothstep(11.451,11.56,abs(pavement.z)));
    if(pavement.y>.5){
     float pool=.65+.3*cos(7.31*pavement.z+sin(pavement.y*128.)*.27);
     diffuseColor.a*=room*.246*pool*(1.-smoothstep(.0,.398,pavement.x));
     diffuseColor.rgb=.019+diffuseColor.rgb*vec3(.76,.84,.92);
    }else{
     diffuseColor.rgb*=vec3(.0034,.002,.001);
     diffuseColor.a*=room*mix(.165,.48,step(.77,light))*(1.-smoothstep(.44,1.,pavement.x)*.36);
    }
   `:`
    float low=1.-smoothstep(.007,.13,pavement.x);
    diffuseColor.rgb*=1.-low*vec3(.28,.235,.171);
    diffuseColor.rgb+=low*vec3(.005,.005,.006);
   `}
  `);
 };return mat
}
export async function makeCrowd(scene){
 const r=random(1394),group=new T.Group(),sheets=[],actors=[];
 group.name='Market Street • passersby';scene.add(group);
 const contact=contacts(group,placements.length);
 const pairs=new Map();
 for(const [a,b] of meetings){pairs.set(a,placements[b]);pairs.set(b,placements[a])}
 const pages=1+Math.max(...cuts.map(r=>r[0]));
 const layers=await Promise.all(Array.from({length:pages},(_,i)=>texture('people/walk'+(i+1)+'.webp',false,2)));
 for(let i=0;i<layers.length;i++){
  const set=placements.filter(p=>cuts[p[0]][0]===i),count=set.length;
  const bounds=new T.Box3(),trim=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
  const role=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
  const gait=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
  const support=new T.InstancedBufferAttribute(new Float32Array(count*4),4);
  const geo=silhouette(),cast=silhouette(true);
  for(const g of [geo,cast]){
   g.setAttribute('windowUV',trim);g.setAttribute('role',role);
   g.setAttribute('gait',gait);g.setAttribute('sole',support)
  }
  const mesh=new T.InstancedMesh(geo,actorMaterial(layers[i]),count);
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const nodes=[];
  const silhouettes=new T.InstancedMesh(cast,actorMaterial(layers[i],true),count);
  silhouettes.instanceMatrix.setUsage(T.DynamicDrawUsage);
  silhouettes.renderOrder=-1;group.add(silhouettes);
  for(const [id,x,z,scale=1,v=0,flip=1] of set){
   const [,shape,u,w,du,dv]=cuts[id],phase=r()*6.28,H=(1.61+.18*r())*scale;
   trim.setXYZW(nodes.length,u,w,du,dv);
   const sole=record(id);
   support.setXYZW(nodes.length,sole.left,sole.right,sole.base,H);
   const it={id,x,z,v,flip,phase,H,sole,W:H*shape,stride:.74+r()*.21,face:facing.get(id)||1,
    partner:pairs.get(id),steps:phase,oldZ:undefined};
   const reach=v*6.25;
   bounds.expandByPoint(new T.Vector3(x-1.6,-.5,z-reach-1.8));
   bounds.expandByPoint(new T.Vector3(x+2.52,2.62,z+reach+2.32));
   actors.push(it);nodes.push(it)
  }
  mesh.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
  silhouettes.boundingSphere=mesh.boundingSphere.clone();
  group.add(mesh);sheets.push({mesh,role,gait,nodes,silhouettes,support});
 }
 const obj=new T.Object3D(),projection=new T.Matrix4();let age=0,stir=0,last=0;
 function update(t,h,eye,reduce=false,open,look){
  const delta=Math.max(0,t-last);last=t;
  const lively=smooth(.045,.93,h[2]);
  age+=delta*lively*(reduce?.52:1);
  stir+=delta*smooth(.04,.99,Math.max(h[1],h[2]));
  for(const {mesh,role,gait,nodes,silhouettes,support} of sheets){
   let priority=Infinity;
   for(let j=0;j<nodes.length;j++){
    const a=nodes[j];
    let x=a.x,z=a.z,stepping=0,swivel=0;
    const walk=a.v!==0;
    if(walk){
     const len=6.25,rate=Math.min(.65,a.stride/(len*a.v));
     // Wait just outside each window before walking back through the light.
     const f=age*rate+a.phase;
     x+=.09*Math.sin(f*3.1);
     z+=len*Math.sin(f)*a.v;
     stepping=lively*Math.abs(Math.cos(f));
     swivel=Math.cos(f);
    }
    // The two readers have stepped out of their photographic outlines.
    if(a.id===66||a.id===67||open&&open(x,z)){
     // Hide anyone whose bit of the photograph is still missing.
     role.setXYZW(j,0,1,0,0);
     obj.scale.setScalar(0);obj.updateMatrix();
     mesh.setMatrixAt(j,obj.matrix);silhouettes.setMatrixAt(j,obj.matrix);
     continue
    }
    const dx=eye.x-x,dz=eye.z-z;
    const dist=Math.hypot(dx,dz);
    // Don't make a coat or the clock reader translucent at arm's
    // length. Fade only in the last step before the near clip plane.
    const near=smooth(.145,.524,dist);
    if(dist>.214&&look.x*dx+look.z*dz<.08*dist)priority=Math.min(dist,priority);
    const illum=(x<0?.72:1.06)*(.91+.08*Math.sin(a.phase));
    if(a.oldZ!==undefined)a.steps+=Math.abs(a.oldZ-z)*Math.PI/.488;
    a.oldZ=z;
    const pose=walk?a.steps:stir*1.38+a.phase;
    const tilt=walk?Math.cos(pose*2)*.016*stepping:Math.sin(pose)*.004;
    const fade=near*smooth(0,3,Math.min(z+144,65-z));
    // Face the conversation, not the lens. When the viewer crosses
    // the line of a pair, the nearer coat briefly hides the other one.
    let lean=0,aim=a.flip;
    if(a.partner){
     const [,px,pz]=a.partner;
     const span=((px-x)*dz-(pz-z)*dx)/Math.max(.35,dist);
     if(Math.abs(span)>.125)aim=a.face*Math.sign(span);
     lean=a.face*lively*.042*Math.max(0,Math.sin(stir*1.26+(a.id%2)*3.14));
    }else if(walk&&Math.abs(swivel)>.04&&Math.abs(dx)>.24){
     aim=a.face*Math.sign(-dx*swivel)
    }
    a.flip=aim;
    const bend=walk?1-lively*.184*(1-smooth(.01,.14,Math.abs(swivel))):1;
    role.setXYZW(j,lean,a.flip*bend,illum,fade);
    const feet=a.sole;
    if(!walk&&(feet.l||feet.r)){
     const timing=.07+.29*(.5+.5*Math.cos(a.phase)),k=smooth(timing,timing+.59,lively);
     if(feet.settled!==k){
      feet.settled=k;
      feet.left=feet.beginL+(.967*feet.l-feet.beginL)*k;
      feet.right=feet.beginR+(.967*feet.r-feet.beginR)*k;
      support.setXY(j,feet.left,feet.right);support.needsUpdate=true
     }
    }
    // The moving shoe must be the one coming forward. Mirroring the
    // walking negative also swaps the half-cycle which bears weight.
    // A slightly rounded triangle wave gives the loaded foot a
    // constant-speed return through mid-stance, from a 488 mm step.
    const stride=Math.min(.285,.214066652/a.W)*lively*smooth(.075,.50,Math.abs(swivel));
    gait.setXYZW(j,pose,stride,-a.face*stepping,Math.sin(pose*.94)*lively);
    const az=Math.atan2(dx,dz),c=Math.cos(az),s=Math.sin(az);
    const height=a.H+tilt,low=a.sole.base*height;
    obj.rotation.set(0,az,0);
    obj.position.set(x,.1502-low,z);obj.scale.set(a.W,height,1);obj.updateMatrix();
    mesh.setMatrixAt(j,obj.matrix);
    // The shadow unfolds from each planted shoe, even when viewed from
    // behind. A cut sheet projected from the wrong side can slide a foot.
    projection.set(c*a.W,.718*height,s,x-.718*low, 0,0,0,.15175,
     -s*a.W,.538*height,c,z-.538*low, 0,0,0,1);
    silhouettes.setMatrixAt(j,projection);
    contact.print(a,x,z,c,s,pose,stride,stepping,a.flip*bend,fade,height)
   }
   visible(mesh.material.map,priority);
   mesh.instanceMatrix.needsUpdate=silhouettes.instanceMatrix.needsUpdate=true;role.needsUpdate=gait.needsUpdate=true
  }
  contact.finish();
 }
 return {count:actors.length,update,group}
}

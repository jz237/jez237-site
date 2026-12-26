import * as T from 'three';
import {unfold} from './fingertips.js';
import {smooth} from './grain.js';

// A cross section from three matched photographs: in millimetres, height,
// distance forward, distance to the right, two radii, relief and map station.
// The neutral pose faces +X. Sections along an arm run from elbow to palm.
function tailor(panels,order,porter,reading){
 const p=[],uv=[],ink=[],indices=[],weights=[],fine=[],wide=[];
 for(const [[u,v,w,h],joint,n,horizontal,rings] of panels){
  const [above,below,top,base]=typeof joint==='string'?[joint,joint]:joint;
  const a=order[above],b=order[below],offset=p.length/3;
  for(const [y,x,z,r,l,nose,arc] of rings){
   const gain=a===b?1:smooth(base,top,horizontal===1?x:y);
   for(let j=0;j<=n;j++){
    const theta=(j/n-.5)*Math.PI*2;
    const s=Math.sin(theta),c=Math.cos(theta);
    // Keep the bridge of the nose local; a straight ellipse flattens the face.
    const ridge=nose>0?nose*(1-Math.exp(-25*s*s))*Math.max(0,c):0;
    const pleat=horizontal===3?smooth(1086,374,y):0;
    const radial=pleat?1+pleat*(.031*Math.cos(16*theta)+.013*Math.cos(32*theta)):1;
    const hem=pleat?smooth(387,348,y)*(2.1*Math.cos(theta*5)+3.7*Math.sin(8*theta)):0;
    const step=r*radial*(horizontal===2?Math.sign(c)*Math.abs(c)**.32:c)-ridge;
    const px=horizontal===1?x:x+step,py=horizontal===1?y+step:y-Math.min(nose,0)*c;
    const lateral=horizontal===2?Math.sign(s)*Math.abs(s)**.32:s;
    p.push(px*.001,(py+hem)*.001,(z+l*radial*lateral)*.001);
    uv.push((u+.5+(w-1)*j/n)/2048,1-(v+.5+(h-1)*arc*.0001)/2048);
    const palm=horizontal===1&&above.endsWith('hand')&&reading;
    const value=(.94-.044*s+.025*c)*(.74+.26*smooth(27,280,y))*
     (palm?.965+.035*c:horizontal===1?.88+.12*c:1);
    ink.push(value,value*.991,value*.963);
    indices.push(a,b,0,0);weights.push(gain,1-gain,0,0)
   }
  }
  for(const step of [1,n%4?2:4]){
   const bag=step===1?fine:wide;
   for(let k=0;k+1<rings.length;k++)for(let j=0;j<n;j+=step){
    const a=offset+k*(n+1)+j,b=a+n+1;
    bag.push(a,a+step,b,b,a+step,b+step)
   }
  }
 }
 const shape=new T.BufferGeometry();
 for(const [key,values,n] of [['position',p,3],['color',ink,3],['uv',uv,2],['skinWeight',weights,4]])
  shape.setAttribute(key,new T.Float32BufferAttribute(values,n));
 shape.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
 shape.setIndex(fine.concat(wide));
 // A change of grip at the last two knuckles, in hand space. Wrap the
 // skin around the bend instead of shortening or folding a whole finger.
 if(porter){
  const pinch=new Float32Array(p);
  for(let i=0,k=0;i<p.length;i+=3,k+=4){
   if(indices[k]!==order.rhand||weights[k]!==1||p[i]<=.398||p[i+2]>.123)continue;
   const angle=(p[i]-.398)/.083,r=.083-(p[i+1]-1.068);
   pinch[i]=.398+r*Math.sin(angle);
   pinch[i+1]=1.151-r*Math.cos(angle)
  }
  shape.morphAttributes.position=[new T.BufferAttribute(pinch,3)]
 }
 shape.computeBoundingSphere();
 function resolution(near){
  shape.setDrawRange(near?0:fine.length,near?fine.length:wide.length)
 }
 resolution(true);return {shape,resolution}
}
export function garment(spec,map){
 const {joints,panels}=spec;
 const bones=[],pivot={},order={};
 for(const [name,parent,x,y,z] of joints){
  const q=new T.Bone();q.name=name;
  q.position.set(x*.001,y*.001,z*.001);
  if(parent){
   const at=pivot[parent];q.position.sub(at.userData.origin);at.add(q)
  }
  q.userData.origin=new T.Vector3(x*.001,y*.001,z*.001);
  q.userData.rest=q.position.clone();order[name]=bones.length;
  bones.push(q);pivot[name]=q
 }
 const {shape,resolution}=tailor(panels,order,!!spec.parcel,spec.reader);
 if(spec.reader&&!spec.leather)unfold(shape,panels,pivot.lhand.userData.origin);
 const cloth=new T.MeshBasicMaterial({map,vertexColors:true});
 const lid={value:0};
 if(spec.eyes){
  const [look,shut]=spec.eyes.map(([x,y,w,h])=>new T.Vector4(
   x/2048,1-(y+h)/2048,w/2048,h/2048
  ));
  cloth.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{eyelid:lid,lookAtUv:{value:look},closeAtUv:{value:shut}});
   s.fragmentShader='uniform float eyelid; uniform vec4 lookAtUv, closeAtUv;\n'+s.fragmentShader
    .replace('#include <map_fragment>',`#include <map_fragment>
     if(eyelid>.001){
      vec2 at=(vMapUv-lookAtUv.xy)/lookAtUv.zw;
      if(min(at.x,at.y)>0.&&max(at.x,at.y)<1.){
       vec3 closed=texture2D(map,closeAtUv.xy+at*closeAtUv.zw).rgb;
       diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*closed,eyelid);
      }
     }
    `)
  }
 }
 const mesh=new T.SkinnedMesh(shape,cloth);
 mesh.add(bones[0]);mesh.bind(new T.Skeleton(bones));
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.915,0),1.352);
 return {mesh,pivot,resolution,lid}
}

// Approximate the nearest side of a measured anemonefish. Use the
// actual chain and half-widths for that frame. Values in millimetres,
// positive inside. Thin fins and the mouth opening aren't included.
import * as T from 'three';
import {plan,muscle} from '../src/profiles.js';
import {moveSection} from '../src/spine.js';
const rows=plan(9).rows;
const sample=new T.Vector3(),inverse=new T.Quaternion();
export function outline(f){
 const {size,p,q}=f,chain=f.uniforms.vertebrae.value;
 inverse.copy(q).invert();
 return (x,y,z)=>{
    const dx=x-p.x,dy=y-p.y,dz=z-p.z;
    if(dx*dx+dy*dy+dz*dz>size*size*.40)return -100;
    const r=sample.set(dx,dy,dz).applyQuaternion(inverse).multiplyScalar(1/size);
    if(Math.abs(r.z)>.37)return -100;
    let u=r.x;
    if(u<.192){
       for(let j=0;j<4;j++){
         const cx=moveSection(chain,u,0,0),cz=moveSection(chain,u,0,1);
         const rx=moveSection(chain,u+.001,0,0)-cx,rz=moveSection(chain,u+.001,0,1)-cz;
         u+=1000*((r.x-cx)*rx+(r.z-cz)*rz);
       }
    }
    const last=rows.length-1;
    let j=1;
    while(j<last&&u>rows[j][0])j++;
    const a=rows[j-1],b=rows[j],k=Math.max(0,Math.min(1,(u-a[0])/(b[0]-a[0])));
    const get=c=>a[c]+(b[c]-a[c])*k;
    const top=get(1),bottom=get(2),radius=muscle(9,u,r.y,top,bottom,get(3));
    const width=Math.hypot(r.x-moveSection(chain,u,0,0),r.z-moveSection(chain,u,0,1));
    return Math.min(radius-width,top-r.y,r.y-bottom,u-rows[0][0],rows[last][0]-u)*size*1000;
 };
}

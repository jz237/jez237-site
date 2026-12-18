// Follow the narrow ridge of sand underneath the goby. Measurements
// follow the lateral curve of the spine, including its resting bend.
import {v,smooth,clamp} from './base.js';
import {moveSection} from './spine.js';
const place=v(),axis=v();
const clear=[.0,.0,.0,.0,.0236,.0233,.0226,.0208,.0183,.0164,.0169,.0194,.0166];
export function settle(w,fish){
 const {sandSkin:h}=w.reef;
 const line=fish.uniforms.vertebrae.value,lift=w.U.spineLift.value;
 const d=.0073,size=fish.size,scale=size*axis.set(0,1,0).applyQuaternion(fish.q).y;
 for(let j=0;j<=12;j++){
   const x=.5-j/12;
   place.set(moveSection(line,x,0,0),0,moveSection(line,x,0,1)).multiplyScalar(size).applyQuaternion(fish.q).add(fish.p);
   const {x:X,y:Y,z:Z}=place;
   const height=h(X,Z),a=(h(X-d,Z)-h(X+d,Z))/(2*d),b=(h(X,Z-d)-h(X,Z+d))/(2*d);
   w.U.bedPlane.value[j].set(a,1,b,-height-a*X-b*Z);
   // Keep the head independent. A scoop can pitch the spine, while
   // the caudal peduncle yields to large changes of slope.
   const demand=clear[j]-(Y-height);
   const hinge=smooth(.218,-.179,x);
   const follow=demand<0?.77:.95;
   lift[j]=clamp(demand/scale,-.224,.111)*hinge*follow;
 }
}
export function restAt(lift,x){
 const a=clamp((.5-x)*12,0,11.99999),i=Math.floor(a);
 const u=a-i,q=lift[i],r=lift[i+1];
 const g=.5*(r-lift[Math.max(i-1,0)]),k=.5*(lift[Math.min(i+2,12)]-q);
 const b=3*(r-q)-2*g-k,c=2*(q-r)+g+k;
 return q+u*(g+u*(b+u*c));
}
export const restPose=/*glsl*/`
uniform vec4 bedPlane[13];
uniform float spineLift[13];
float seated(float x,out float slope){
 float a=clamp((.5-x)*12.,0.,11.99999);
 int i=int(a);
 vec4 y=vec4(spineLift[max(i-1,0)],spineLift[i],spineLift[i+1],spineLift[min(i+2,12)]);
 float u=fract(a);
 vec2 g=.5*(y.zw-y.xy);
 float b=3.*(y.z-y.y)-2.*g.x-g.y;
 float c=2.*(y.y-y.z)+g.x+g.y;
 slope=-12.*(g.x+u*(2.*b+3.*c*u));
 return y.y+u*(g.x+u*(b+u*c));
}
vec4 below(float x){
 float a=clamp((.5-x)*12.,0.,11.99999);
 int i=int(a);
 return mix(bedPlane[i],bedPlane[i+1],fract(a));
}`;

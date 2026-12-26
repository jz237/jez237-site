import * as T from 'three';
import {alloy,box,wool} from './tram-shapes.js';

// On No. 17 the quadrant under the left hand is pneumatic, the right
// one electric. Both are marked from the motorman's side of the desk.
// Keep the actual lever pivot, driven indicator and the wrist distinct.
const pin=new T.SphereGeometry(1,16,10);
const hub=new T.CylinderGeometry(1,1,1,12);
const half=Math.PI/2;
export function lever(b,d,s){
 const x=(.421+s*.137)*d,z=5.644*d;
 const nickel=0xe2d5b5;
 b.add(hub,x,1.693,z-.045*d,.011,.084,.011,0xa9aba4,null,[half,0,0],alloy);
 b.add(pin,x,1.686,z-.083*d,.032,.02,.031,0x161819,null,null,alloy);
 b.add(pin,x,1.691,z-.034*d,.014,.014,.006,0xbb8e51,null,null,alloy);
 // Raised pointer, across the shaft from the handle on the controller.
 const angle=s<0?Math.PI/4:0;
 const line=(r,t,w,y,c,m=alloy)=>{
  const X=x-d*r*Math.sin(angle),Z=z+d*r*Math.cos(angle);
  b.add(box,X,y,Z,w,.0024,t,c,null,[0,-angle,0],m)
 };
 line(.043,.069,.008,1.688,nickel);
 line(.048,.059,.0043,1.6898,0xa73821,wool);
 line(.078,.008,.012,1.69,0xe37043,wool)
}

// All parts of one hand are a contiguous range in the oak and cloth
// batch. Zero elsewhere: don't add draw calls or change the windows.
export function journal(b){
 const ranges=[];
 const count=()=>b.parts.get(b.flat).p.length/3;
 return {
  add(d,s,f){
   const a=count();
   f();
   const stop=count();
   lever(b,d,s);ranges.push([a,stop,count(),s])
  },
  bind(trim){
   const {geometry:g}=trim.children.find(m=>m.material===b.flat);
   const marks=new Int8Array(g.attributes.position.count);
   for(const [a,v,z,s]of ranges){marks.fill(s,a,v);marks.fill(2*s,v,z)}
   g.setAttribute('lever',new T.Int8BufferAttribute(marks,1))
  }
 }
}

export const operation=`
 if(abs(lever)>.5&&position.z*controller.z>0.){
  float dir=controller.z;
  float angle=lever<0.?controller.y:controller.x;
  vec2 pivot=dir*vec2(.421+.137*sign(lever),5.644);
  vec2 radius=vec2(0.,-.083*dir);
  float c=cos(angle),s=sin(angle);
  mat2 turn=mat2(c,s,-s,c);
  float weight=smoothstep(5.209,5.492,abs(position.z));
  if(abs(lever)<1.5){
   // The hand follows the ball. Forearm travel dies off at the
   // elbow and the cuff follows the smaller turn of the wrist.
   float wrist=angle*.39*weight;
   float a=sin(wrist),e=cos(wrist);
   mat2 grip=mat2(e,a,-a,e);
   vec2 end=pivot+turn*radius+grip*(position.xz-pivot-radius);
   transformed.xz=mix(position.xz,end,weight);
   localN.xz=grip*normal.xz;
  }else{
   transformed.xz=pivot+turn*(position.xz-pivot);
   localN.xz=turn*normal.xz;
  }
 }
`;

import * as T from 'three';
import {Batch,mat,paint} from './batch.js';
import {random} from './grain.js';
import {clues} from './story.js';
import {breach} from './rifts.js';

import {sitting} from './evidence.js';
const turn=sitting.map(s=>s.turn);
// Hold these in coordinates of the shop rather than the travelling camera.
export function streetLife(root,map){
 const r=random(1774),floor=.15,unhealed=[0,0,0,0,0];
 const clear=(x,z,d)=>Math.abs(x)>6.5+d&&!breach(x,z,unhealed,d);
 const g=new Batch(),paper=mat(map,{side:T.DoubleSide,alphaTest:.42});
 const shadow=mat(paint(128,128,g=>{
  g.filter='blur(5px)';g.fillStyle='#110800d1';g.fillRect(13,13,102,102)
 }),{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const shadowPad=(x,z,w,h,a,t=0xffffff)=>{
  g.plane(x,floor+.0018,z,w*1.24,h*1.24,t,shadow,[-Math.PI/2,0,a])
 };
 const frame=(i,u,v)=>{
  const a=turn[i],c=Math.cos(a),s=Math.sin(a);
  return [clues[i].x+c*u+s*v,clues[i].z-s*u+c*v]
 };
 function clipping(j,x,z,w,h,a,lift,sage=0xe6dfce){
  // A curling corner, one snubbed edge, a fold through the type.
  if(!clear(x,z,w*.55))return;
  const clip=new T.PlaneGeometry(1,1,14,6),p=clip.attributes.position;
  for(let k=0;k<p.count;k++){
   const u=p.getX(k)+.5,v=p.getY(k)+.5;
   const fold=.004*(1-Math.abs(u-.5)*2)+.0024*Math.cos(v*5.7-1.9);
   const curl=lift*(u**4+.28*(1-u)**6)*(.69+.3*v);
   p.setZ(k,.003+fold+curl+.0016*r());
   if(u===0||u===1)p.setX(k,p.getX(k)-.015*r())
  }
  clip.computeVertexNormals();
  g.add(clip,x,floor+.001,z,w,h,1,sage,paper,[-Math.PI/2,0,a],
    [(j%3+.009)/3,(1-Math.floor(j/3)+.011)/2,.982/3,.978/2]);
  shadowPad(x+lift*.32,z+.003,w,h,a)
 }
 clipping(3,...frame(1,.241,-.152),.129,.076,-1.17,.009);
 clipping(5,...frame(2,.216,-.117),.125,.086,1.43,.008);
 clipping(1,...frame(4,-.172,-.082),.13,.067,.19,.012);
 clipping(4,-7.73,-22.16,.123,.069,1.72,.003);
 clipping(4,-9.85,-26.84,.11,.061,-1.07,.005);
 clipping(2,7.04,-53.6,.383,.251,.74,.036);
 clipping(0,-9.34,-7.57,.15,.064,-.75,.021);
 clipping(3,10.19,-20.82,.131,.078,2.1,.014);
 clipping(1,-7.4,-76.3,.131,.076,1.66,.021);
 // Dropped bits of the neighborhood. A heap under a drain or lamp, not
 // random litter blanketing the entire street.
 const grit=[0x34261a,0x9a8060,0xa38c61,0x554127,0x817057,0xbbae97];
 const pebble=new T.OctahedronGeometry(1),stones=[];
 for(const sign of [-1,1])for(let n=0;n<66;n++){
  const a=6.555+r()**2*.723,b=6-r()*87;
  for(let j=0;j<13;j++){
   const x=(a+r()**3*.37)*sign,z=b+(r()-.5)*.97;
   if(!clear(x,z,.09)||clues.some(c=>Math.hypot(x-c.x,z-c.z)<.23))continue;
   const k=.004+.025*r()**4;
   stones.push([x,z,k,grit[Math.floor(r()*grit.length)],r()*6])
  }
 }
 // A few petals of the white and pink carnations across from the jeweler.
 const petal=new T.PlaneGeometry(1,1,8,7).rotateX(-Math.PI/2);
 const points=petal.attributes.position;
 for(let j=0;j<points.count;j++){
  const x=points.getX(j),v=points.getZ(j);
  points.setY(j,.023+.033*Math.sin(x*11)+.4*x*x+.061*v+.24*v*v);
 }
 petal.computeVertexNormals();
 const silk=mat(paint(128,128,g=>{
  g.moveTo(64,124);g.bezierCurveTo(58,104,6,95,7,47);
  g.bezierCurveTo(9,3,39,2,61,14);g.bezierCurveTo(89,-6,134,9,114,59);
  g.quadraticCurveTo(104,88,64,124);g.closePath();
  const shade=g.createRadialGradient(64,117,0,64,104,101);
  shade.addColorStop(0,'#6a482f');shade.addColorStop(.58,'#eecfc5');shade.addColorStop(1,'#fff7eb');
  g.fillStyle=shade;g.fill();g.clip();
  for(let j=-10;j<=10;j++){
   g.beginPath();g.moveTo(64+j*.46,121);g.quadraticCurveTo(64+j*5.75,54,64+j*6,2);
   g.strokeStyle=j%2?'#8036345a':'#fff2debb';g.lineWidth=1.6;g.stroke()
  }
 }),{alphaTest:.48,side:T.DoubleSide});
 const colors=[0xb75550,0xe6927a,0xf8e6b7,0xe3c996,0x8b2844,0xf7ebd1];
 function blossom(x,z){
  const yaw=6.28*r(),size=.019+r()*.04;
  if(clear(x,z,.081)&&!clues.some(c=>Math.hypot(x-c.x,z-c.z)<.131)){
   g.add(petal,x,.153,z,size,size,size,colors[Math.floor(r()*colors.length)],silk,[0,yaw,0]);
   shadowPad(x+.003,z+.003,size*.61,size*.84,yaw);
  }
 }
 for(let j=0;j<9;j++){
  const a=r()*6.28,d=.12+r()**2*.196;
  blossom(...frame(2,Math.cos(a)*d,Math.sin(a)*d))
 }
 for(let j=0;j<66;j++)blossom(-6.66-r()**1.3*3.82,-41+(r()-.59)*5.86);
 // The fine gutter grit only resolves close up. Order its index runs
 // by station so one small draw follows the eye along both curbs.
 stones.sort((a,b)=>a[1]-b[1]);
 for(const [x,z,k,color,yaw] of stones)g.add(pebble,x,floor+k*.17,z,k*.68,k*.37,k,color,null,[0,yaw,0]);
 const marks=g.flush(root,false);
 marks.name='Yesterday’s news • petals and clippings';
 const gravel=marks.children.find(o=>o.material===g.flat);
 const tint=marks.children.find(o=>o.material===silk);
 const bed=tint.geometry.boundingSphere,stations=Float32Array.from(stones,p=>p[1]);
 const stride=pebble.attributes.position.count;
 function lower(z){
  let a=0,b=stations.length;
  while(a<b){
   const j=(a+b)>>1;
   if(stations[j]<z)a=j+1;else b=j
  }
  return a
 }
 return camera=>{
  const d=12.1/Math.tan(camera.fov*Math.PI/360),z=camera.position.z;
  const a=lower(z-d);
  gravel.geometry.setDrawRange(a*stride,(lower(z+d)-a)*stride);
  tint.visible=bed.center.distanceToSquared(camera.position)<(1.5*d+bed.radius)**2
 }
}

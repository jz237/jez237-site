import * as T from 'three';
import {v,meshData,mix,clamp} from './base.js';
import model from './data/den.gz';

export const den=v(-2.84,-2.57,2.17),angle=.79;
const sin=Math.sin(angle),cos=Math.cos(angle);
export const toWorld=(a,b,c)=>v(den.x+cos*a+sin*c,den.y+b,den.z-sin*a+cos*c);
// The last guided frame and the independent camera must agree, even
// as the screen turns. Leave room for the tip of the longest arm.
export function viewpoint(aspect){
 const aim=toWorld(-.039,-.247,.117);
 const pos=toWorld(.492,.148,1.181);
 return {pos,aim,fov:clamp(53/aspect,44.5,89),focus:pos.distanceTo(aim),iris:.193};
}
export const toLocal=(p,o=v())=>{
 const x=p.x-den.x,z=p.z-den.z;
 return o.set(cos*x-sin*z,p.y-den.y,sin*x+cos*z);
};
export async function unpackDen(){
 const zipped=Uint8Array.from(atob(model),ch=>ch.charCodeAt(0));
 const buff=await new Response(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 let cur=0;
 function pull(type,n){
   const a=new type(buff,cur,n);cur+=a.byteLength;return a;
 }
 const [count,faces]=pull(Uint32Array,2);
 const packed=pull(Int16Array,3*count),oct=pull(Int8Array,2*count),ao=pull(Uint8Array,count),warty=pull(Uint8Array,count);
 const delta=pull(Uint8Array,faces*12),pos=new Float32Array(3*count),norm=new Float32Array(3*count),traits=new Float32Array(4*count);
 const tris=new Uint16Array(faces*3);
 for(let i=0;i<count;i++){
   let x=oct[i]/127,y=oct[i+count]/127,z=1-Math.abs(x)-Math.abs(y);
   const d=Math.max(0,-z);
   x+=x>0?-d:d;y+=y>0?-d:d;
   const k=1/Math.hypot(x,y,z);
   norm.set([x*k,y*k,z*k],i*3);
   pos.set([packed[i]/80000,packed[i+count]/80000,packed[i+count*2]/80000],i*3);
   traits.set([0,warty[i]/255,ao[i]/255,0],i*4);
 }
 for(let j=0,a=0,n=faces*3;j<n;j++)tris[j]=a+=delta[j]|delta[j+n]<<8|delta[j+n*2]<<16|delta[j+n*3]<<24;
 const head=meshData(pos,new T.BufferAttribute(tris,1),norm,null,{traits:[traits,4]});
 const [nx,ny,nz]=pull(Uint32Array,3);
 const [pitch,x0,y0,z0]=pull(Float32Array,4),dist=pull(Int8Array,nx*ny*nz),stride=ny*nz;
 function gap(x,y,z){
   x=(x-x0)/pitch;y=(y-y0)/pitch;z=(z-z0)/pitch;
   if(x<0||y<0||z<0||x>=nx-1||y>=ny-1||z>=nz-1)return .084;
   const a=x|0,b=y|0,c=z|0;
   x-=a;y-=b;z-=c;
   let j=a*stride+b*nz+c;
   const p=mix(dist[j],dist[j+1],z),q=mix(dist[j+nz],dist[j+nz+1],z);
   j+=stride;
   const r=mix(dist[j],dist[j+1],z),s=mix(dist[j+nz],dist[j+nz+1],z);
   return .0007*mix(mix(p,q,y),mix(r,s,y),x);
 }
 function normal(x,y,z,out=v()){
   const q=.008;
   return out.set(gap(x+q,y,z)-gap(x-q,y,z),gap(x,y+q,z)-gap(x,y-q,z),gap(x,y,z+q)-gap(x,y,z-q)).normalize();
 }
 return {head,gap,normal};
}

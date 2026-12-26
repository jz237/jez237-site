import * as T from 'three';
import {imageFor,remember} from './stockroom.js';
import {aperture,lines,runs} from './focal.js';
import {surface} from './grain.js';
import {proof} from './counterproof.js';
export function paint(w,h,draw){
 const compact=(matchMedia('(pointer:coarse)').matches||innerWidth<=740);
 const k=compact&&w>=1200?.625:1;
 const g=surface(Math.round(w*k),Math.round(h*k));g.scale(k,k);draw(g,w,h);
 const tex=new T.CanvasTexture(g.canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}
export function label(station,w,h,draw){
 const tex=paint(w,h,draw);
 return (matchMedia('(pointer:coarse)').matches||innerWidth<=740)?proof(tex,station):tex
}
export function mat(map,opts={}){return new T.MeshLambertMaterial({map,vertexColors:true,...opts})}
export function basic(map,opts={}){return new T.MeshBasicMaterial({map,vertexColors:true,...opts})}
const unit=new T.BoxGeometry(),panel=new T.PlaneGeometry(1,1),rods=new Map();
const q=new T.Quaternion(),matrix=new T.Matrix4(),normal=new T.Matrix3(),out=new T.Vector3(),up=new T.Vector3(0,1,0);
const rgb=new T.Color(),scl=new T.Vector3(),pos=new T.Vector3();
export const vec=(x,y,z)=>new T.Vector3(x,y,z);
export class Batch{
 constructor(flat=mat(null),reach=0){this.reach=reach;this.flat=flat;this.parts=new Map()}
 add(geo,x,y,z,sx,sy,sz,color,material,orientation,rect){
  const m=material||this.flat;
  if(!this.parts.has(m))this.parts.set(m,{p:[],n:[],c:[],u:[],ix:[],outline:[]});
  const {p,n,c,u,ix}=this.parts.get(m),offset=p.length/3;
  if(orientation?.isQuaternion)q.copy(orientation);
  else if(orientation)q.setFromEuler(new T.Euler(...orientation));
  else q.identity();
  matrix.compose(pos.set(x,y,z),q,scl.set(sx,sy,sz));
  if(this.basis)matrix.premultiply(this.basis);
  normal.getNormalMatrix(matrix);
  const {position:P,normal:N,uv:UV,dye}=geo.attributes;
  rgb.set(color??0xffffff);
  for(let i=0;i<P.count;i++){
   out.fromBufferAttribute(P,i).applyMatrix4(matrix);p.push(out.x,out.y,out.z);
   out.fromBufferAttribute(N,i).applyMatrix3(normal).normalize();n.push(out.x,out.y,out.z);
   const shade=dye?dye.getX(i):1;
   c.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);
   const a=UV.getX(i),b=UV.getY(i);
   if(rect)u.push(rect[0]+a*rect[2],rect[1]+b*rect[3]);else u.push(a,b)
  }
  if(this.reach)lines(geo,this.parts.get(m).outline,offset,sx,sy,sz);
  if(geo.index){for(const i of geo.index.array)ix.push(offset+i)}
  else for(let i=0;i<P.count;i++)ix.push(offset+i)
 }
 box(x,y,z,w,h,d,c,m,rot){this.add(unit,x,y,z,w,h,d,c,m,rot)}
 plane(x,y,z,w,h,c,m,rot,rect){this.add(panel,x,y,z,w,h,1,c,m,rot,rect)}
 rod(a,b,r,c,m,segments=8){
  const d=vec(...b).sub(vec(...a)),l=d.length();
  if(l<1e-5)return;
  if(!rods.has(segments))rods.set(segments,new T.CylinderGeometry(1,1,1,segments,1,true));
  this.add(rods.get(segments),(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,l,r,c,m,q.setFromUnitVectors(up,d.normalize()))
 }
 flush(root,shadows=true){
  const group=new T.Group();root.add(group);
  for(const [material,{p,n,c,u,ix,outline}] of this.parts){
   const g=new T.BufferGeometry();
   for(const [name,data,k] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,k));
   if(this.reach)runs(g,ix,outline);else g.setIndex(ix);
   g.computeBoundingSphere();
   const mesh=new T.Mesh(g,material);mesh.castShadow=shadows&&!material.transparent;mesh.receiveShadow=true;
   if(this.reach)aperture(mesh,this.reach);
   group.add(mesh);
  }
  this.parts.clear();return group
 }
}
export async function texture(url,repeat=false,anisotropy=6){
 const tex=new T.Texture(await imageFor(url));tex.needsUpdate=true;
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=anisotropy;remember(url,tex);
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
 return tex
}

// Circular glints rather than white point squares when passing close to the eye.
export function particle(){
 const m=paint(64,64,g=>{
  const falloff=g.createRadialGradient(32,32,0,32,32,31);
  for(const [x,c] of [[0,'#fff'],[.2,'#fffde6db'],[.58,'#fffae985'],[1,'#fffae900']])falloff.addColorStop(x,c);
  g.fillStyle=falloff;g.fillRect(0,0,64,64)
 });
 m.anisotropy=1;
 return m
}

import * as T from 'three';
import {crown} from './loss.js';
import {random,smooth} from './grain.js';
const sin=Math.sin;
// The two street edges are made of the same rag stock. Work first in
// (length, loss, toward viewer); transfer the completed layers to a wall.
function fringe(points,seed,paper,vert=1){
 const root=new T.Group(),r=random(seed);
 const {length:n}=points;
 const geo={p:[],uv:[],c:[],ix:[]};
 const colors=new Map();
 const front=vert>0?[-1,0]:[0,1];
 const move=([x,y,z],d,t)=>[x+t*front[0],y+d*vert,z+t*front[1]];
 const strip=(a,b)=>{
  const start=geo.p.length/3;
  for(let i=0;i<a.length;i++){
   for(const [node,color,u,v,m] of [a[i],b[i]]){
    const c=colors.get(color)||new T.Color(color);colors.set(color,c);
    geo.p.push(...node);geo.uv.push(u,v);geo.c.push(c.r*m,c.g*m,c.b*m)
   }
   const j=start+i*2;if(i>0)geo.ix.push(j-2,j-1,j,j,j-1,j+1);
  }
 };
 let s=0;
 const stations=points.map((p,i)=>{
  if(i)s+=Math.min(.12,Math.hypot(...p.map((v,k)=>v-points[i-1][k])));
  const u=s,k=r()-.5;
  const h=.024*sin(13*u)+.043*sin(4.18*u+.15*sin(u*18))+.042*k+.011*sin(41*u);
  const body=.76+.31*sin(4*u)+.188*sin(17*u)+r()*.3;
  const wave=move(p,h,0);
  return {u,body,wave,row:(lift,roll,key,v)=>[
   move(wave,body*lift,roll*body),key,u*.82,v,.91+.14*r()+.091*k]
  }
 });
 const rim=stations.map(({wave})=>wave);
 let prev;
 const plies=[[-.121,.015,0x64492d,.61],[-.084,.062,0xb29067,.68],
   [-.061,.097,0xf1dbb4,.73],[-.039,.09,0x936339,.77],
   [-.012,.105,0xfff5d6,.82],[.022,.119,0xfffcec,.84],
   [.048,.098,0xc2a381,.88],[.073,.061,0x805531,.9],[.119,.022,0x201507,.93]];
 for(const layer of plies){
  const row=stations.map(({row})=>row(...layer));
  if(prev)strip(prev,row);prev=row
 }
 // Geometric wisps over the missing paper. Each has a root in the
 // white face and dies to a hairline rather than a uniform sawtooth.
 for(const {wave,u,row} of stations){
  if(r()<.27)continue;
  const slide=t=>vert>0?[0,0,t]:[t,0,0];
  const k=.051+.251*r()**3,tip=r()-.49;
  const arc=.035+r()*.111,wide=.007+r()**3*.029;
  const base=row(.005,.11,0xfffadd,.82);
  const hair=[],edge=[];
  for(const v of [0,.39,.73,1]){
   const a=move(base[0],v*k,arc*v*(1-v)*3);
   const b=slide(v*k*tip);
   const p=a.map((x,j)=>x+b[j]),d=slide((1-v)*wide+.0002);
   const c=v<.63?0xfffbe2:0xe8d6b1;
   hair.push([p,c,u,.8+v*.14,1]);edge.push([p.map((x,j)=>x+d[j]),c,u+.03,.8+v*.14,.8])
  }
  strip(hair,edge)
 }
 function surface(p,ix,uv,c,mat){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3));
  g.setIndex(ix);mat.side=T.DoubleSide;
  const mesh=new T.Mesh(g,mat);
  // A submerged eye can see the missing sky, not the face of the wafer.
  if(uv)mesh.userData.dry=true;
  root.add(mesh)
 }
 surface(geo.p,geo.ix,geo.uv,geo.c,new T.MeshBasicMaterial({map:paper,vertexColors:true,fog:false}));
 const face=[],ix=[];
 for(let i=0;i<n;i++){
  const p=rim[i],j=2*i;
  face.push(p[0],p[1],p[2],p[0],vert*94,p[2]);
  if(i>0)ix.push(j-2,j-1,j,j,j-1,j+1)
 }
 surface(face,ix,null,null,new T.MeshBasicMaterial({color:0x020100,fog:false}));
 return root
}
function trace(points,vertical,scale=.041){
 const nodes=[];
 let last=points[0];
 for(const pt of points.slice(1)){
  const zoom=last[1]>14&&pt[1]>14?5.6:1;
  const count=Math.max(2,Math.ceil(Math.abs(pt[vertical]-last[vertical])/(scale*zoom)));
  for(let i=0;i<count;i++)nodes.push(pt.map((v,k)=>last[k]+(v-last[k])*i/count));
  last=pt
 }
 return nodes.concat([last])
}
// Inverse of exposed() in cracks.js. Intersect Walter's rays with the
// east elevation. The tear follows the building, not today's viewport.
export function corner(root,paper){
 const x=10.82,f=660/Math.tan(60.25*Math.PI/360),s=Math.sin(.042),c=Math.cos(.042);
 const path=crown.map(([u,v])=>{
  const t=x/(u-1056);
  return [x,1.615+t*(c*(730-v)-s*f),4-t*(c*f+s*(730-v))]
 });
 const points=[[x,91,-61],[x,29,-34.87],[x,24,-29.7],[x,22.3,-26.4],
  [x,19.7,-24.86],[x,18.4,-22.7],[x,16.37,-21.2],...path,
  [x,5.07,-6.82],[x,5.25,-6.03],[x,5.12,-5.71],[x,5.21,-4.93],
  [x,5.35,-4.48],[x,6.28,-3.85],[x,6.51,-2.12],[x,7.21,-.179],
  [x,8.67,.723],[x,8.48,1.366],[x,9.23,2.08],[x,11.32,3.4],
  [x,11.64,4.8],[x,15.39,8.2],[x,19.1,10.31],[x,29.46,19.58],[x,93,36.2]];
 const edge=fringe(trace(points,2,.052),8841,paper);
 edge.name='East elevation • missing corner';root.add(edge);
 return amount=>{
  edge.visible=amount<.99;
  edge.position.y=16*smooth(0,1,amount)+67*amount**5
 }
}

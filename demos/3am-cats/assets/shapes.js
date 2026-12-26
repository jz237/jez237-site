import * as T from './three.module.min.js';
export const {sin,cos,PI}=Math;
export const vec=(...p)=>new T.Vector3(...p);
export const clamp=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=t=>clamp(t)**2*(3-2*clamp(t));
export const step=(a,b,x)=>smooth((x-a)/(b-a));
export const damp=(a,b,n,dt)=>mix(a,b,1-Math.exp(-n*dt));
export const bearing=(x,z)=>Math.atan2(x,-z);
export const wrap=x=>Math.atan2(sin(x),cos(x));
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
export function mesh(parent,geo,mat,x=0,y=0,z=0){
  const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m;
}
const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const unlit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const sphere=new T.SphereGeometry(1,18,12),cube=new T.BoxGeometry();
const matrix=new T.Matrix4(),base=new T.Vector3(),nrm=new T.Matrix3(),col=new T.Color();
// Parts with the same hinge and finish are one draw, including whiskers and fur.
export function model(parent,make,finish=fabric){
  let p=[],n=[],c=[],i=[];
  function add(geo,color,x=0,y=0,z=0,w=1,h=1,d=1,rot=[0,0,0],paint){
    let {position:q,normal:r}=geo.attributes,ix=geo.index?.array;
    let start=p.length/3;
    matrix.makeRotationFromEuler(new T.Euler(...rot,'YXZ')).scale(vec(w,h,d)).setPosition(x,y,z);
    nrm.getNormalMatrix(matrix);
    col.set(color);
    for(let k=0;k<q.count;k++){
      base.fromBufferAttribute(q,k).applyMatrix4(matrix);p.push(base.x,base.y,base.z);
      if(paint)col.set(paint(base,q,k,color));
      c.push(col.r,col.g,col.b);
      base.fromBufferAttribute(r,k).applyNormalMatrix(nrm);n.push(base.x,base.y,base.z);
    }
    if(ix)for(let k=0;k<ix.length;k++)i.push(ix[k]+start);
    else for(let k=0;k<q.count;k++)i.push(start+k);
  }
  const ball=(color,...a)=>add(sphere,color,...a);
  const box=(color,...a)=>add(cube,color,...a);
  const cord=(color,points,r=.002,steps=9,k=5)=>{
    let path=new T.CatmullRomCurve3(points.map(p=>vec(...p)));
    add(new T.TubeGeometry(path,steps,r,k),color);
  };
  make({add,ball,box,cord});
  let g=new T.BufferGeometry();
  for(let [name,a]of [['position',p],['normal',n],['color',c]])g.setAttribute(name,new T.Float32BufferAttribute(a,3));
  g.setIndex(i);
  return mesh(parent,g,finish);
}
export {unlit};
let soft;
export function gradient(){
  if(soft)return soft;
  const a=document.createElement('canvas');a.width=a.height=128;
  let c=a.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
  [1,.85,.51,.23,.081,.019,0].forEach((alpha,i)=>g.addColorStop(i/6,'rgba(255,255,255,'+alpha+')'));
  c.fillStyle=g;c.fillRect(0,0,128,128);soft=new T.CanvasTexture(a);return soft;
}
const flat=new T.PlaneGeometry(1,1);
export function shadow(parent,w,d){
  const s=mesh(parent,flat,new T.MeshBasicMaterial({
    color:0x100814,map:gradient(),transparent:true,opacity:.74,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
  }),0,.016,0);
  s.rotation.x=-PI*.5;s.scale.set(w,d,1);s.renderOrder=1;return s;
}
export function glow(parent,p,c,s,a){
  const m=new T.SpriteMaterial({map:gradient(),color:c,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending});
  const v=new T.Sprite(m);v.position.fromArray(p);v.scale.setScalar(s);parent.add(v);return v;
}

import * as T from 'three';
import {vec,basic,label} from './batch.js';
import {random} from './grain.js';
const {sin,cos,PI}=Math;

// A small rolled-gold wristwatch. The lug bars and stitching follow
// the driver’s projected forearm. Dimensions in millimetres until placement.
function enamel(){
 return label('car',448,448,g=>{
  const r=random(925);
  g.translate(224,224);
  const rim=g.createRadialGradient(-31,-73,34,0,0,224);
  for(const [d,c] of [[0,'#fffbe9'],[.74,'#f4e3c5'],[.94,'#e0c999'],[1,'#ad8555']])
   rim.addColorStop(d,c);
  g.fillStyle=rim;g.fillRect(-224,-224,448,448);
  for(let i=0;i<32000;i++){
   g.fillStyle=i%2?'#7f421112':'#fff5ed33';
   g.fillRect(448*r()-224,448*r()-224,1,1.6)
  }
  const ring=(q,c,w)=>{
   g.beginPath();g.arc(0,0,q,0,2*PI);g.strokeStyle=c;g.lineWidth=w;g.stroke()
  };
  const ticks=(a,n,long,short)=>{
   for(let i=0;i<60;i++){
    g.fillStyle='#382616';
    const d=i%5===0?long:short;
    const w=i%5===0?n:n*.438;
    g.fillRect(-w*.5,-a,w,d);
    g.rotate(PI/30)
   }
  };
  ring(215,'#634323',3);ring(198,'#634323',1.5);
  ticks(213,6.1,19,12);
  g.textAlign='center';g.fillStyle='#342519';
  g.font='bold 54px Georgia,serif';
  for(let j=1;j<=12;j++)if(j!==6){
   const a=PI*j/6,dist=j===12?153:157;
   g.fillText(j+'',sin(a)*dist,17-cos(a)*dist)
  }
  g.font='bold 17px Georgia,serif';g.fillText('M A R K E T',0,-69);
  g.font='13px Georgia,serif';g.fillText('17 JEWELS',0,-49);
  g.fillText('SWISS',0,185);
  g.translate(0,107);ring(60,'#9c7445',3);ring(56,'#fffaee',3);
  for(let j=1;j<55;j+=2)ring(j,'#96775277',1);
  ticks(53,2.4,7.8,3.9);
  g.font='bold 15px Georgia,serif';
  g.fillText('60',0,-25);g.fillText('30',0,35)
 })
}
export function winder(b,{path,rs},fade){
 const t=.931;
 const centre=path.getPoint(t);
 const forward=path.getTangent(t).normalize();
 const speed=path.getPoint(t+.001).distanceTo(path.getPoint(t-.001))/.002;
 const z=vec(.733,.58,-.414).projectOnPlane(forward).normalize(),x=forward.negate();
 const y=z.clone().cross(x).normalize();
 const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
 const radius=k=>{
  const j=16*k,i=j|0;
  return rs[i]+(j-i)*(rs[i+1]-rs[i])
 };
 const origin=centre.clone().addScaledVector(z,radius(t)+.00236);
 const local=(u,v,h)=>vec(u*.001,v*.001,h*.001).applyQuaternion(q).add(origin);
 const band=(u,a,h=0)=>{
  const k=t-u*.001/speed;
  const n=z.clone().multiplyScalar(cos(a)).addScaledVector(y,sin(a));
  n.projectOnPlane(path.getTangent(k)).normalize();
  return path.getPoint(k).addScaledVector(n,radius(k)+h*.001)
 };
 const seam=[[-9,-2.3],[-9,1.8],[-8.6,2.91],[-7.1,3.1],
  [-5.9,3.22],[0,3.35],[6,3.22],[7.1,3.1],[8.6,2.91],[9,1.8],[9,-2.3]];
 const p=[],uv=[],ink=[],ix=[];
 for(let j=0;j<=50;j++){
  const a=j*2*PI/50;
  for(const [i,[u,lift]] of seam.entries()){
   const pt=band(u,a,lift),r=p.length/3,v=r-seam.length;
   p.push(...pt.toArray());uv.push(0,0);
   ink.push((lift<2?.46:i===2||i===8?1.41:.951)+.13*sin(5*j)+.031*cos(3*i));
   if(i&&j)ix.push(v-1,v,r,v-1,r,r-1)
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('dye',new T.Float32BufferAttribute(ink,1));
 g.setIndex(ix);g.computeVertexNormals();b.add(g,0,0,0,1,1,1,0x562715);
 const rod=(a,b2,w,c,n=6)=>b.rod(a.toArray(),b2.toArray(),w*.001,c,null,n);
 const gold=0xf8cd7c,antique=0xbc803e;
 for(const s of [-1,1]){
  for(let i=0;i<38;i++){
   const a=.728+i*.127;
   rod(band(s*7.26,a,3.19),band(s*7.26,a+.087,3.22),.229,0xe5b37e,4)
  }
  const v=18.3*s;
  for(const side of [-1,1]){
   const x=side*9.63;
   rod(local(x*.68,s*13.81,1.32),local(x,v,-1.6),1.39,antique,7);
   rod(local(x*.72,s*14.19,2.23),local(x,v,-1.56),.81,gold);
   rod(local(x,v,-1.56),band(x,s*.744,1.72),1.16,gold)
  }
  rod(band(-10.2,s*.744,1.72),band(10.2,s*.744,1.72),.91,antique)
 }
 const turn=q.clone().multiply(new T.Quaternion().setFromAxisAngle(vec(1,0,0),PI*.5));
 function bezel(signal,rows){
  const geo=new T.LatheGeometry(rows.map(([r,u])=>new T.Vector2(r,u)),52);
  b.add(geo,...origin.toArray(),.001,.001,.001,signal,null,turn)
 }
 bezel(antique,[[.1,-.84],[13.8,-.719],[15.44,-.19],[16.27,.41],[16.63,.59],[16.92,1.7],[16.48,2.22]]);
 bezel(gold,[[16.54,2.16],[16.81,2.45],[16.46,3.39],[15.29,4.12],[14.54,4.414],[13.99,4.171],[13.92,3.38]]);
 bezel(0x815227,[[16.74,1.69],[16.97,1.734],[16.58,2.191]]);
 bezel(0xffefb4,[[13.8,3.96],[13.36,3.53],[13.28,2.52],[.01,2.52]]);
 for(let i=0;i<5;i++)rod(local(16.5+i*.54,0,1.71),local(17.02+i*.54,0,1.71),i%2?2.19:2.42,i%2?antique:gold,12);
 const parts=new T.Group();parts.name='The driver’s watch';
 parts.quaternion.copy(q);parts.position.copy(origin);
 const dial=fade(basic(enamel()));
 b.add(new T.CircleGeometry(.013462,48),...local(0,0,2.809).toArray(),1,1,1,0xffffff,dial,q);
 const nib=fade(new T.MeshBasicMaterial({color:0x172439,side:T.DoubleSide}));
 const oxide=fade(new T.MeshBasicMaterial({color:0x931f15,side:T.DoubleSide}));
 const hand=(length,width,tail,y,height,paint)=>{
  const g=new T.Shape();
  g.moveTo(0,-tail);g.lineTo(-width*.58,-tail*.48);g.lineTo(-width*.39,length*.453);
  g.lineTo(-width*.98,length*.596);g.lineTo(0,length);
  g.lineTo(width*.98,length*.596);g.lineTo(width*.39,length*.453);
  g.lineTo(width*.58,-tail*.48);g.closePath();
  const m=new T.Mesh(new T.ShapeGeometry(g),paint);
  m.scale.setScalar(.001);m.position.set(0,y*.001,height*.001);
  parts.add(m);return m
 };
 const sub=hand(3.21,.182,1.431,-6.43,2.98,oxide);
 const hour=hand(8.697,.724,1.96,0,3.14,nib);
 const minute=hand(12.605,.497,2.082,0,3.32,nib);
 for(const [v,d]of [[0,.54],[-6.43,.23]])rod(local(0,v,3.01),local(0,v,3.64),d,gold,10);
 return {parts,tick:t=>{
  const sec=9*3600+4*60+23+Math.floor(t*5)/5;
  hour.rotation.z=-2*PI*sec/43200;minute.rotation.z=-2*PI*sec/3600;
  sub.rotation.z=-2*PI*sec/60
 }}
}

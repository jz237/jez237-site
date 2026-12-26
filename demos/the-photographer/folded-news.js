// June 18th. Work in millimetres from the centre of the exposed face.
// These folds belong to the stock, so the inset columns, shadow and all
// three leaves curl around the same two grips.
import * as T from 'three';
import {grid,wool,PI} from './tram-shapes.js';
import {smooth} from './grain.js';
const {cos,sin,abs,exp}=Math;
const center=1.268;
const palmY=115;
function news(X,V){
 const a=X/364,edge=abs(a)*2,upper=smooth(.52,1,V);
 const corner=Math.pow(edge,5)*(7*sin(V*8.6+X*.01)+14*upper);
 const nip=exp(-Math.pow((V-.42)*6,2))*Math.pow(edge,4);
 const crease=4.3*(1-exp(-abs(X)*.12));
 const z=397+89*a+18*V+44*cos(a*PI)+corner+7*sin(V*PI)-crease-3*nip;
 const y=286*V+48*a*a-11*a-5*cos(a*PI)*upper+1.4*sin(8*V+X*.04)*nip;
 return [y,z]
}
export function morning(b,plate,x,z,sleeve,notices){
 x-=.025;
 for(let i=0;i<3;i++){
  const leaf=grid(i!==1?36:24,i!==1?22:14,(u,v)=>{
   const X=(u-.5)*(364+i*2.4);
   const [y,d]=news(X,v),n=abs(X);
   const thumb=Math.hypot((n-156)/31,(y-139)/17);
   const root=Math.hypot((n-185)/23,(y-120)/38);
   const penumbra=1-.34*(1-smooth(.51,1.58,thumb))-.29*(1-smooth(.37,1.34,root));
   const weight=1-.174*exp(-n*.22)+.055*sin(X*.039)*(v+.5);
   const tint=(.733+.257*v-.092*X/182)*weight*penumbra;
   return i===2?[X,y+4,d-4.85,tint*1.074,1-u,v]:[X,y+2*i,d-2.42*i,tint,v,1-u]
  });
  b.add(leaf,x,center,z,.001,.001,.001,i===2?0xfff3de:i?0xd5b693:0xeee3cf,i===2?notices:i?null:plate,null,
    i===2?[.002,.002,.996,.996]:i?wool:[1441/1920,481/1080,478/1920,596/1080])
 }
 for(const s of [-1,1]){
  const q=x+.182*s;
  const r=z+.001*news(s*182,.35)[1];
  sleeve(b,x+.025,z,s,r+.016,q);
  grasp(b,x,z,s)
 }
}

// Two different grips. A thumb on the margin nearest the aisle;
// on the other side, the pad of each finger turns the edge by itself.
function grasp(b,x,z,s){
 const X=t=>s*(182-t);
 const base=news(X(0),.35)[1];
 const up=s<0?-4:6,dir=-s;
 function at(u,y,d){
  const Y=palmY+y+up;
  const V=(Y-12+s*5.5)/286;
  const sheet=news(X(Math.max(0,u)),V)[1];
  const pressed=smooth(-14,14,u);
  return new T.Vector3(X(u),Y,d+base+pressed*(sheet-base))
 }
 const flesh=0x995535;
 // Each ring is normal to its phalanx. The crease narrows on the
 // inside of each bend. Do not let a very short last joint roll it.
 function bend(profile,n,color,axis=[0,1,0]){
  const hub=profile.map(a=>at(...a));
  const ref=new T.Vector3(...axis);
  const rows=profile.map((r,i)=>{
   const tangent=hub[Math.min(i+1,hub.length-1)].clone().sub(hub[Math.max(0,i-1)]).normalize();
   const side=new T.Vector3().crossVectors(ref,tangent).normalize();
   const rise=new T.Vector3().crossVectors(tangent,side).normalize();
   return [hub[i],rise,side,...r.slice(3)]
  });
  const g=grid(n,rows.length-1,(u,v,j,k)=>{
   const [p,a,h,r,w,q=1]=rows[k];
   const f=u*PI*2;
   const A=a.clone().multiplyScalar(cos(f)*r).addScaledVector(h,sin(f)*w);
   const weight=q*(.814+.089*cos(f)+.104*sin(PI*v));
   const m=p.clone().add(A);
   return [m.x,m.y,m.z,weight,.1+.36*u,.004+.856*v]
  });
  b.add(g,x,center,z,.001,.001,.001,color,null,null,wool);
  if(color!==flesh)return;
  // Round off both ends of the nail. Interpolate on the same triangle
  // as the finger surface rather than putting a little square over it.
  const thumb=n===13;
  const P=g.attributes.position;
  const pt=(i,j)=>new T.Vector3().fromBufferAttribute(P,i*(n+1)+j);
  const nail=grid(10,9,(u,v)=>{
   const w=u*2-1;
   const a=(thumb?7.28:9.37)+(thumb?3.17:3.29)*v+.414*w*w*(1-2*v);
   const theta=(thumb?.75:.25)+w*(.075+.023*sin(PI*v));
   const m=Math.floor(a),j=Math.floor(theta*n);
   const up=a-m,right=n*theta-j;
   const Q=pt(m,j).multiplyScalar(1-Math.max(right,up));
   Q.addScaledVector(pt(m+1,j+1),Math.min(right,up));
   Q.addScaledVector(right>up?pt(m,j+1):pt(m+1,j),abs(right-up));
   const mid=hub[m].clone().lerp(hub[m+1],up);
   const pad=Q.clone().sub(mid).normalize();
   Q.addScaledVector(pad,.18+.305*(1-w*w)*sin(PI*v));
   const cuticle=.78+.243*sin(PI*v)+.35*smooth(.915,.962,v);
   return [Q.x,Q.y,Q.z,cuticle*(1-.19*w*w),u*.18,v*.18]
  });
  b.add(nail,x,center,z,.001,.001,.001,0xc2896d,null,null,wool)
 }
 bend([
  [-9,-up,-50,29,27,.49],[-9,-up,-40,34,30,.68],[-12,0,-28,39,30,.94],
  [-14,1,-20,40,27,1.13],[-17,1,-13,39,24,1.07],[-20,2,-6,36,20,.97],
  [-22,2,0,33,16,.88],[-23,3,6,28,11,.81],[-22,3,9,18,7,.63],
  [-20,4,12,1,1,.46]
 ],16,0x885137);
 const kick=dir>0?0:-5;
 const p=(u,v,d,r,t,a)=>[u,v,dir*d+kick,r,t,a];
 bend([
  [-21,19,-22,12,15,.6],
  p(-24,20,-6,17,18,.82),p(-19,23,5,17,17,1.06),
  p(-10,24,11,15,15,1.19),p(-2,24,14,14,13,1.05),p(10,25,14,13,12.6,1.1),
  p(17,26,13,11,11,.84),p(19,26.5,13,11.9,11.6,1.12),
  p(25,27,12.2,12.6,11.8,1.19),p(32,27.7,11.5,11.8,11.6,1.08),
  p(38,28,10,10.8,9.6,1.02),p(42,28,10,8.6,8.7,.9),p(45,28,10,5,6,.82),p(46,28,10,.25,.25,.61)
 ],13,flesh);

 for(let j=0;j<4;j++){
  const Y=[22.7,3.1,-15.6,-31][j],k=[1.05,1,.934,.81][j];
  const L=[43.6,44,39,30][j];
  const E=-dir,side=E>0?0:-5;
  const a=[.123,.079,.026,-.11][j];
  const row=(u,v,d,r,t,q)=>[u,Y+v+Math.max(0,u)*a,E*d*k+side,r*k,t*k,q];
  bend([
   [-24,Y*.87,-9,9,12,.62],row(-25,0,3,10.15,12,.92),row(-20,.06,9,10.5,10.6,1.08),
   row(-13,.25,12,9.8,10,1.14),row(-5,.26,13,9.27,9.6,1.01),
   row(2,.6,12,9.38,10.3,1.26),row(.26*L,.27,11.7,9.1,9.82,1.047),
   row(.39*L,.26,11,8.54,9.26,.826),row(.43*L,.23,10.1,9.14,9.66,1.13),
   row(.56*L,.006,10.1,8.86,9.26,1.04),row(.63*L,.04,10.1,8.1,8.6,.85),
   row(.76*L,0,9.54,8.5,8.44,1.15),row(.89*L,0,8.81,8.17,8.3,1),
   row(.96*L,-.08,8.43,6.25,5.82,.89),row(L,0,8.1,.1,.1,.7)
  ],10,flesh);

 }
}

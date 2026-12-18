// The tube of the fan worm stays fixed as the two crowns retract.
// The lip curls back on itself and the inside falls into shadow.
import * as T from 'three';
import {v,col,rng,TAU,smooth} from './base.js';

export function parchment(B,p,tip,n){
 const path=new T.CatmullRomCurve3([p.clone().add(v(.012,-.024,.043)),p,
   p.clone().lerp(tip,.5).add(v(-.017,-.023,-.013)),tip.clone().addScaledVector(n,-.027),
   tip.clone().addScaledVector(n,-.009),tip]);
 const R=rng(502);
 const a=v().crossVectors(n,v(1,0,0)).normalize(),b=v(),axis=v();
 const wall=col(0xac633e),lime=col(0xe4b987),rim=col(0xffedc9),c=col(0xffffff),sediment=col(0x82553e);
 const p0=v(),out=v(),q=v(),norm=v();
 const N=61;
 let first=true;
 function ring(t,r,k,h,shade,lip=0,slope=0,inside=false){
   path.getPointAt(t,p0);path.getTangentAt(t,axis);
   b.crossVectors(axis,a).normalize();a.crossVectors(b,axis).normalize();
   p0.addScaledVector(n,k);
   const m=B.count;
   for(let i=0;i<N;i++){
     const u=i*TAU/N;
     const notch=.75*Math.sin(u*5+1.54)+.47*Math.sin(u*9-.83*t)+.59*Math.cos(u*3)+.364*Math.cos(u*19);
     const ripple=Math.sin(3.*u-1.76*t)+.42*Math.cos(7*u+2.38*t);
     const line=Math.cos(93*t+1.46*ripple);
     const height=.000857*notch+.000427*Math.sin(8*u+2.12*t)+.00014*Math.sin(31*u+t*15);
     const radius=r*(1.+.044*ripple+.023*line+.018*notch);
     out.copy(a).multiplyScalar(Math.cos(u)).addScaledVector(b,Math.sin(u));
     q.copy(p0).addScaledVector(out,radius).addScaledVector(axis,height);
     norm.copy(out).multiplyScalar(inside?-1.:1.);
     norm.addScaledVector(axis,slope+.061*notch+.11*line).normalize();
     c.copy(wall).lerp(lime,t*.813).lerp(rim,lip);
     c.multiplyScalar(shade*(.954+.111*line+.061*ripple+R(-.064,.064)));
     B.vertex(q,norm,c,11,h,0,.617);
   }
   if(!first)B.join(m-N,N);
   first=false;
 }
 for(let j=0;j<46;j++){
   const t=j/46;
   const radius=.022+.007*smooth(.46,.14,t)+.0012*Math.sin(t*11.913)+.00029*Math.cos(43.6*t);
   ring(t,radius,0,t,.29+.71*smooth(.03,.69,t));
 }
 ring(1,.0222,-.0023,.986,1,.28,-.32);
 ring(1,.0229,-.0014,.992,1,.32,-.19);
 ring(1,.0233,-.00018,.998,1,.46,.31);
 ring(1,.0228,.00051,1,1,.68,1.61);
 ring(1,.02195,.00068,1,.89,.51,2.21,true);
 ring(1,.0212,.00017,.999,.78,.42,.58,true);
 ring(1,.0205,-.00094,.993,.641,.39,.172,true);
 ring(1,.02038,-.0028,.982,.376,.14,.054,true);
 ring(1,.02002,-.00664,.963,.17,.103,.064,true);
 ring(1,.01987,-.011,.943,.061,.038,.01,true);
 ring(1,.01931,-.018,.906,.019,.013,.0,true);
 ring(1,.01813,-.025,.85,.009,.0,.04,true);
 ring(1,.0132,-.031,.81,.004,.0,.61,true);
 ring(1,0,-.032,.81,.005,.0,1.,true);
 // Grains set into the parchment wall by the worm.
 for(let k=0;k<228;k++){
   const r=R(.00024,.00132),t=R(.32,.953),u=R(0,TAU);
   const idx=(Math.floor(t*46)*N+Math.floor(u*N/TAU))*3;
   const pt=v().fromArray(B.p,idx);
   const orient=new T.Quaternion().setFromUnitVectors(v(0,0,1),v().fromArray(B.n,idx));
   B.oval(pt,v(r,r*R(.46,1.08),r*.49),R()>.55?sediment:lime,9,t,6,4,orient);
 }
}

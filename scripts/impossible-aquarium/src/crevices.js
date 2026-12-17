// Keep all the small animals in the existing benthos program. Coordinates
// below are millimetres in a tangent frame with y out of the limestone.
import * as T from 'three';
import {v,up,col,TAU,rng} from './base.js';
export function crevices(w,sites,brush,mat){
 const R=rng(533),patches={};
 for(const [key,base] of Object.entries(sites)){
   const {o,x,n,y}=base;
   const bed=new T.Group();
   bed.position.copy(o);bed.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,n,y.clone().negate()));
   bed.scale.setScalar(.001);w.fauna.add(bed);
   const b=brush(w,key,bed,mat),zero=v();
   // A low coralline crust follows the rock into the crevice and gives
   // the animals a common foothold even on very porous limestone.
   b.set(13,zero,.5);
   // The centre stays nearly flat. The outer lobes taper back into
   // limestone with fine channels between the areas of crustose growth.
   b.grid(87,32,(u,t)=>col(0x914b56).multiplyScalar(R(.74,1.14)),(u,t)=>{
     const a=u*TAU;
     const r=t*(29+2*Math.sin(7*a)+2.3*Math.sin(13*a+.41));
     const x=r*Math.cos(a),z=r*Math.sin(a);
     const shell=.62*Math.sin(.58*x+.36*z)+.41*Math.cos(z*.94)+.29*Math.sin(x*1.65+z*.39);
     return v(x,3.84+shell-16*Math.pow(t,8),z);
   },t=>t);
   if(key==='bristles'){
     // Overlapping parapodia, pale chaetae, red branchiae and paired palps.
     const path=t=>v(42*(t-.5),5.4+.65*Math.sin(8*t),4.45*Math.sin(6.9*t));
     for(let i=0;i<24;i++){
       const t=i/23,p=path(t),r=.57+.44*Math.sin(Math.PI*t);
       b.set(8,zero,t);
       b.oval(p,1.57,2.1*r,3.21*r,i%3?0x974032:0xc25932,0,0,11);
       b.oval(p.clone().add(v(.38,1.53*r,0)),.61,.69*r,1.36*r,0xe39245,0,0,8);
       for(const d of [-1,1]){
         for(let k=0;k<5;k++){
           const back=R(-3,.3),spread=R(3,5.9);
           b.tube(u=>p.clone().add(v(u*back,r*(.32+u*(1.23+k*.66)),d*r*(1.86+u*spread))),u=>.22-.181*u,0xffeac3,u=>u,3,4);
         }
         b.tube(u=>p.clone().add(v(-u,1+2.1*r*u,d*r*(1.73+.6*u))),u=>.53-.37*u,0xf63b27,u=>u,4,5);
         if(i===23)b.tube(u=>p.clone().add(v(5*u,.5+1.4*Math.sin(3*u),3*d*u)),u=>.47-.39*u,0xff9e60,u=>u,7,5);
       }
     }
   }else if(key==='trails'){
     // Shell whorls are continuous helices around a tilted columella.
     for(let i=0;i<3;i++){
       const p=v(i*12-12,5.24,(i%2?1:-1)*8+i*1.67);
       b.set(9,p,i);
       b.oval(p,7,2.1,3.6,0xe4ae72);
       b.oval(p.clone().add(v(5,.7,0)),3,1.7,2.9,0xa47b55);
       for(const d of [-1,1]){
         b.tube(t=>p.clone().add(v(5+6*t,1+4*t,2*d*(1+t))),t=>.41-.31*t,0xffc683,t=>t,6,5);
         b.oval(p.clone().add(v(6,1.6,d*2.45)),.51,.47,.48,0x181524);
       }
       b.tube(t=>{
         const a=t*20.8;
         return p.clone().add(v((1-t)*4.9*Math.cos(a)-1-3*t,2.9+(8+i*1.21)*t,(1-t)*4.9*Math.sin(a)));
       },t=>4.13*(1-t)+.12,(u,t)=>col(Math.sin((136+i*9)*t+3*Math.sin(u*TAU*3)+.72*Math.cos(t*211))>.02?0xffdeb1:i===1?0x873c26:0x373846),0,109,14);
     }
   }else if(key==='pearls'){
     // Fleshy mushroom polyps with a fringe of inflated vesicles.
     for(let i=0;i<3;i++){
       const p=v(i===0?0:i===1?-17:17,6,i===0?5:-10);
       b.set(10,p,i);
       b.oval(p,12,3.1,12,0x493867);
       for(let j=0;j<142;j++){
         const a=j*2.4,r=2+10*Math.sqrt(j/142),s=R(.98,1.58);
         const c=r>10?0x99cd64:i===0?0xe77c51:i===1?0x62b6a6:0x9564a2;
         b.oval(p.clone().add(v(r*Math.cos(a),2.6-.01*r*r,r*Math.sin(a))),s,1.88*s,s,col(c).multiplyScalar(R(.62,1.1)),r/12,0,10);
       }
       b.oval(p.clone().add(v(0,3,0)),2.3,1.13,1.74,0xbcf568);
       b.oval(p.clone().add(v(0,4.01,0)),1.13,.26,.53,0x452955);
     }
   }else{
     // Vermetid feeding web. Food travels down individual strands to the aperture.
     for(let i=0;i<5;i++){
       const p=v(i*7-14,3.8,(i%2?1:-1)*7+R(-2,2));
       b.set(14,p,i);
       const root=t=>p.clone().add(v(3*Math.cos(14*t)*(1-t)+1.1*i*t,(9+i*1.06)*t*t,3*Math.sin(14*t)*(1-t)+1.97*t*Math.sin(i*7)));
       b.tube(root,t=>2.35+.22*Math.sin(79*t),0xb67853,0,48,10);
       const a=root(1);
       b.oval(a,1.95,.1,1.94,0x421e18);
       for(let j=0;j<3;j++){
         b.set(11,a,i+j*.19);
         const line=t=>a.clone().add(v(t*(13+j*4),t*(15-j*4)+2*Math.sin(t*6),t*(j-1)*7));
         b.tube(line,t=>.1-.063*t,0xf1d8b8,t=>t,22,4);
         b.set(12,a,i+j*.19,j);
         b.oval(a,.33,.52,.31,0xf6b674,0,0,6);
       }
     }
   }
   b.finish();patches[key]={...base,bed};
 }
 function update(){
   for(const k in patches){
     const {bed,o}=patches[k];
     bed.visible=w.camera.position.distanceToSquared(o)<1.21;
   }
 }
 return {patches,update};
}

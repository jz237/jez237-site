// At this scale the foreground is only a few centimetres wide. Build
// articulated swimmers in millimetres, with a mobile fan and paired feet.
import * as T from 'three';
import {v,gate,clamp} from './base.js';
export function scuds(w,sites,brush,material){
 const colonies=[];
 const point=v(),after=v(),axis=v(),arch=v();
 for(const name of ['stars','feathers','buttons']){
   const site=sites[name];
   const {o,n,x,y}=site;
   const bed=new T.Group();
   bed.position.copy(o);bed.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,n,y.clone().negate()));
   w.fauna.add(bed);
   const animals=[];
   for(let i=0;i<8;i++){
     const shrimp=i<2,s=i*.631+1.83,body=brush(w,shrimp?'Amphipod':'Copepod',bed,material);
     const hue=shrimp?(i?0xf9b963:0xb05e37):0xf3cf95;
     const centre=v();
     body.set(6,centre,s);
     // Overlapping pleon plates and a curled abdomen, tapering to uropods.
     const length=shrimp?7:3;
     for(let j=0;j<length;j++){
       const t=j/length;
       body.oval(v(1.65-5.75*t,.32-3.18*t*t,0),shrimp?.84:1.39,1.43-.89*t,.863-.43*t,j%2?hue:0xe2a467,t,-.1+1.16*t,14);
     }
     body.oval(v(2.37,.08,0),1.26,1.19,1.02,hue,0,0,18);
     for(const sign of [-1,1]){
       body.oval(v(2.84,.49,.89*sign),.29,.32,.193,0x110d13,0,0,7);
       body.oval(v(2.99,.63,1.04*sign),.081,.061,.052,0xeee5cc,0,0,5);
       body.tube(t=>v(3.16+t*(shrimp?5.6:7),.09+3.42*t-2.87*t*t,sign*(.48+2.89*t)),t=>.093-.071*t,0xf9ce85,t=>t*t,9,4);
       body.tube(t=>v(-3.44-1.3*t,-2.25-.75*t,sign*(.21+.641*t)),t=>.245-.206*t,hue,t=>t,3,4);
       for(let j=0;j<(shrimp?6:3);j++){
         const u=j/(shrimp?6:3);
         body.tube(t=>v(1.95-4.84*u+t*(2.48-4.53*u)-.83*Math.sin(3.14*t),-.56-1.4*u*u-2.19*t,sign*(.346+1.12*Math.sin(2.57*t))),t=>.179-.138*t,0xffdc91,t=>t,5,4);
       }
     }
     const m=body.finish();
     m.scale.setScalar(shrimp?.00112:.000424);
     m.frustumCulled=true;
     animals.push(m);
   }
   function path(p,t,i){
     const a=i*2.38+.4;
     if(i<2){
       const emerge=gate((t+4.6+7*i)%16,0,3.1,11.7,15.9);
       const angle=a+.266*Math.sin(t*.94+i)+.243*emerge;
       const d=.019+.009*emerge+.003*Math.sin(t*1.636);
       return p.set(d*Math.cos(angle),.0068+.009*emerge+.0011*Math.sin(3.13*t+i),d*Math.sin(angle));
     }
     // Fast escape jumps alternate with a slow sinking drift.
     const step=t*.72+i*6.38,beat=Math.floor(step),u=step-beat;
     const phase=beat+clamp(u*5,0,1)**2*(3-2*clamp(u*5,0,1));
     return p.set(.027*Math.sin(a+.29*phase),.021+.017*Math.cos(2.21*a+.48*phase)+.005*Math.sin(Math.PI*u),.023*Math.cos(a+.43*phase));
   }
   function update(t,instant){
     bed.visible=w.camera.position.distanceToSquared(o)<.79;
     if(!bed.visible)return;
     animals.forEach((m,i)=>{
       path(m.position,t,i);
       axis.subVectors(path(after,t+.037,i),path(point,t-.037,i));
       if(axis.lengthSq()<1.e-10)return;
       axis.normalize();arch.copy(axis);
       if(i<2)arch.y*=.31;
       const heading=arch.normalize();
       m.rotation.set(0,Math.atan2(-heading.z,heading.x),Math.asin(clamp(heading.y,-1,1)),'YXZ');
     });
   }
   colonies.push({update,site,bed,path});
 }
 function lens(e,aspect){
   const {site:{o,n,x,y},path}=colonies[0];
   path(point,e,0);
   const aim=o.clone().addScaledVector(n,point.y).addScaledVector(x,point.x).addScaledVector(y,-point.z);
   const pos=aim.clone().addScaledVector(n,.028+.003*Math.cos(.32*e)).addScaledVector(y,.019).addScaledVector(x,-.008+.003*Math.sin(e*.407));
   return {pos,aim,focus:pos.distanceTo(aim),fov:Math.max(43,2*Math.atan(.382/aspect)*180/Math.PI),iris:.109,near:.00018};
 }
 return {lens,colonies,update(t,instant){for(const c of colonies)c.update(t,instant)}};
}

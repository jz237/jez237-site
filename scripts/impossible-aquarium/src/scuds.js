import {foothold} from './footing.js';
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
   const walkers=name==='stars'?[0,1].map(i=>foothold(w,bed,brush,material,i)):[];
   const animals=[];
   for(let i=2;i<8;i++){
     const s=i*.631+1.83,body=brush(w,'Copepod',bed,material);
     const hue=0xf3cf95;
     const centre=v();
     body.set(6,centre,s);
     // Overlapping pleon plates and a curled abdomen, tapering to uropods.
     const length=3;
     for(let j=0;j<length;j++){
       const t=j/length;
       body.oval(v(1.65-5.75*t,.32-3.18*t*t,0),1.39,1.43-.89*t,.863-.43*t,j%2?hue:0xe2a467,t,-.1+1.16*t,14);
     }
     body.oval(v(2.37,.08,0),1.26,1.19,1.02,hue,0,0,18);
     for(const sign of [-1,1]){
       body.oval(v(2.84,.49,.89*sign),.29,.32,.193,0x110d13,0,0,7);
       body.oval(v(2.99,.63,1.04*sign),.081,.061,.052,0xeee5cc,0,0,5);
       body.tube(t=>v(3.16+t*7,.09+3.42*t-2.87*t*t,sign*(.48+2.89*t)),t=>.093-.071*t,0xf9ce85,t=>t*t,9,4);
       body.tube(t=>v(-3.44-1.3*t,-2.25-.75*t,sign*(.21+.641*t)),t=>.245-.206*t,hue,t=>t,3,4);
       for(let j=0;j<3;j++){
         const u=j/3;
         body.tube(t=>v(1.95-4.84*u+t*(2.48-4.53*u)-.83*Math.sin(3.14*t),-.56-1.4*u*u-2.19*t,sign*(.346+1.12*Math.sin(2.57*t))),t=>.179-.138*t,0xffdc91,t=>t,5,4);
       }
     }
     const m=body.finish();
     m.scale.setScalar(.000424);
     m.frustumCulled=true;
     animals.push(m);
   }
   function path(p,t,i){
     const a=i*2.38+.4;
     // Fast escape jumps alternate with a slow sinking drift.
     const step=t*.72+i*6.38,beat=Math.floor(step),u=step-beat;
     const phase=beat+clamp(u*5,0,1)**2*(3-2*clamp(u*5,0,1));
     return p.set(.024*Math.sin(a+.29*phase),.043+.011*Math.cos(2.21*a+.48*phase)+.005*Math.sin(Math.PI*u),.023*Math.cos(a+.43*phase));
   }
   // Detect the snout of a passing planktivore in the colony frame.
   const direction=v(),inv=bed.quaternion.clone().invert(),escape=v();
   let threat=-20;
   function update(t,instant){
     bed.visible=w.camera.position.distanceToSquared(o)<.79;
     if(!bed.visible)return;
     if(instant||t<threat)threat=-20;
     if(t-threat>1.52)for(const f of w.arrivals.responders){
       if(f.hidden||!f.root.visible||f.vel.lengthSq()<.0004)continue;
       direction.copy(o).sub(f.p).addScaledVector(f.heading,-.41*f.size);
       if(direction.lengthSq()>.049||direction.dot(f.heading)<-.028)continue;
       escape.copy(direction).applyQuaternion(inv);escape.y=Math.abs(escape.y)+.06;
       escape.normalize();threat=t;break;
     }
     for(const animal of walkers)animal.update(t);
     animals.forEach((m,i)=>{
       i+=2;
       path(m.position,t,i);
       const elapsed=t-threat-.013*i;
       if(elapsed>0&&elapsed<1.28){
         m.position.addScaledVector(escape,.031*gate(elapsed,0,.063,.192,1.28));
       }
       axis.subVectors(path(after,t+.037,i),path(point,t-.037,i));
       if(elapsed>0&&elapsed<.19)axis.addScaledVector(escape,.037*(1.-elapsed/.19));
       if(axis.lengthSq()<1.e-10)return;
       axis.normalize();arch.copy(axis);

       const heading=arch.normalize();
       m.rotation.set(0,Math.atan2(-heading.z,heading.x),Math.asin(clamp(heading.y,-1,1)),'YXZ');
     });
   }
   colonies.push({update,site,bed,path,walkers});
 }
 function lens(e,aspect){
   const {site:{o,n,x,y},walkers}=colonies[0];
   walkers[0].focus(point,e);
   const aim=o.clone().addScaledVector(n,point.y).addScaledVector(x,point.x).addScaledVector(y,-point.z);
   const pos=aim.clone().addScaledVector(n,.014+.0015*Math.cos(.32*e)).addScaledVector(y,.018).addScaledVector(x,.005+.004*Math.sin(e*.407));
   return {pos,aim,focus:pos.distanceTo(aim),fov:Math.max(43,2*Math.atan(.382/aspect)*180/Math.PI),iris:.109,near:.00018};
 }
 return {lens,colonies,update(t,instant){for(const c of colonies)c.update(t,instant)}};
}

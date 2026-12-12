import * as T from 'three';
import {v,up,clamp,PI,smooth,damp,mix,params,forward} from './base.js';
import {projectToWater,clearOfReef} from './life.js';
import {frame,blend} from './film.js';

// Camera navigation keeps a horizon in world space. Distant drags track around
// the ball. On crossing, the same gesture changes into a turn about the eye.
export function diver(w,app){
 const {camera,life,reef,plankton,waves}=w;
 const keys=new Set(),points=new Map();
 const ray=new T.Raycaster(),worldBall=new T.Sphere(v(),6);
 let target,macro=false,buddy=null,pending=null,zoom=0,orbit=0,press=-1,lastHit=0,pinch=0,previous=null,stir=0,wait=0;
 const screen=new T.Vector2(),sph=new T.Spherical(),rot=new T.Quaternion(),off=v(),right=v(),dir=v(),tmp=v(),marked=v(),except=v();
 const canvas=w.renderer.domElement;
 function take(p){
   target=frame(p.pos.clone(),p.aim.clone(),p.fov,p.iris,p.focus,p.shift||0);
   if(macro)target.fov=22;
   buddy=null;pending=null;zoom=0;
 }
 function free(){
   if(!target||app.mode!=='free'){app.free();take(app.pose)}
 }
 function release(){keys.clear();points.clear();previous=null;zoom=0;press=-1;pinch=0}
 function stirAt(x,y,power,drag=false,save=true){
   if(!app.pose)return;
   screen.set(x/innerWidth*2-1,1-y/innerHeight*2);
   ray.setFromCamera(screen,camera);
   const inside=camera.position.length()<5.99;
   let loc=inside?ray.ray.at(macro?.265:1.12,v()):ray.ray.intersectSphere(worldBall,v());
   if(!loc)return;
   let on=!inside||loc.length()>5.94;
   if(on){
     loc.setLength(5.957);
     if(!drag||app.e-stir>.096){waves.strike(tmp.copy(loc).normalize(),.032+.17*power);stir=app.e}
   }
   life.touch(loc,power);
   plankton.touch(loc,app.e,power,save);
   app.sound.gesture(power,screen.x*.76);
   return loc;
 }
 function selection(x,y){
   let best=null,score=1.12;
   for(const f of life.all){
     if(f.p.distanceTo(camera.position)<.045)continue;
     let d=projectToWater(f.p,camera.position,tmp).project(camera);
     if(d.z>=1||d.z<0)continue;
     let err=Math.hypot((d.x+1)*.5*innerWidth-x,(1-d.y)*.5*innerHeight-y);
     let dist=camera.position.distanceTo(f.p);
     let size=innerHeight*Math.abs(camera.projectionMatrix.elements[5])*f.size*.212/dist;
     let e=err/(Math.min(160,size)+(w.mobile?21:12))+.0073*dist;
     if(e>=score)continue;
     // Ignore hidden fish. Sampling the volume is much cheaper than raycasting
     // a complete porous island for every member of a school.
     let hidden=false;
     for(let i=Math.max(0,dist-10);i<dist-.08;i+=.095){
       except.lerpVectors(camera.position,f.p,i/dist);
       if(except.lengthSq()<36&&reef.distance(except.x,except.y,except.z)<-.016){hidden=true;break}
     }
     if(!hidden){best=f;score=e}
   }
   return best;
 }
 function follow(f){
   free();buddy=f;pending=null;
   let delta=tmp.subVectors(target.pos,f.p);
   if(delta.length()<.1)delta.set(0,.21,1);
   off.copy(delta.normalize()).setLength((macro?f.size*2.35:Math.max(.66,f.size*3.09))*clamp(.665/camera.aspect,1,1.94));
   target.fov=macro?29:42;wait=1.2;
   app.toast('Following '+f.name.toLowerCase()+'  ·  Drag to orbit');
 }
 function steer(dx,dy){
   free();
   let outer=!buddy&&target.pos.length()>6.06;
   const scale=clamp(target.fov/44,.31,1.25)*(app.reduced?.56:1);
   let side=dx*scale*Math.PI/Math.min(innerWidth,1.7*innerHeight);
   let lift=dy*scale*2.75/innerHeight;
   if(buddy){
     sph.setFromVector3(off);sph.theta-=side;sph.phi=clamp(sph.phi-lift,.08,PI-.08);off.setFromSpherical(sph);
   }else if(outer){
     let phi=Math.atan2(target.pos.z,target.pos.x);
     let axis=right.set(-Math.sin(phi),0,Math.cos(phi));
     rot.setFromAxisAngle(axis,lift);
     target.pos.applyQuaternion(rot);target.aim.applyQuaternion(rot);
     rot.setFromAxisAngle(up,-side);
     target.pos.applyQuaternion(rot);target.aim.applyQuaternion(rot);
     if(target.pos.y< -6.13){target.aim.y+=-6.13-target.pos.y;target.pos.y=-6.13}
     if(target.pos.y>19)target.pos.y=19;
   }else{
     pending=null;
     sph.setFromVector3(dir.subVectors(target.aim,target.pos));
     sph.theta-=side;sph.phi=clamp(sph.phi+lift,.055,PI-.055);
     target.aim.copy(target.pos).add(dir.setFromSpherical(sph));
   }
   target.shift=0;
 }
 function dolly(d){
   free();
   if(buddy)off.setLength(clamp(off.length()*Math.exp(-d),buddy.size*.95,5.4));
   else zoom=clamp(zoom+d,-1.6,1.6);
 }
 function double(x,y){
   free();buddy=null;
   ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);
   let hit=ray.ray.intersectSphere(worldBall,v());
   if(hit&&camera.position.length()>6.01){
     target.aim.copy(hit).addScaledVector(ray.ray.direction,1.93);
     target.pos.copy(hit).addScaledVector(ray.ray.direction,.98);
   }else{
     const spot=reef.site(camera.position,ray.ray.direction);
     if(spot){
       target.pos.copy(spot.p).addScaledVector(ray.ray.direction,macro?-.191:-.861);
       target.aim.copy(spot.p);
     }else{
       const depth=macro?.52:1.37;
       target.pos.copy(camera.position).addScaledVector(ray.ray.direction,depth);
       target.aim.copy(target.pos).addScaledVector(ray.ray.direction,1.);
     }
   }
   target.shift=0;wait=.91;
 }
 function move(dt){
   const fast=(keys.has('ShiftLeft')||keys.has('ShiftRight'))?2.83:1;
   let side=+keys.has('KeyD')-keys.has('KeyA');
   let vert=+keys.has('KeyE')-keys.has('KeyQ');
   let advance=+keys.has('KeyW')-keys.has('KeyS');
   let dx=+keys.has('ArrowRight')-keys.has('ArrowLeft');
   let dy=+keys.has('ArrowDown')-keys.has('ArrowUp');
   if(dx||dy)steer(-dx*dt*370,-dy*dt*370);
   if((side||vert||advance)&&buddy){buddy=null;take(app.pose)}
   if(buddy){
      const f=buddy;
      target.pos.copy(f.p).add(off);
      if(f.p.y<-4.7){target.pos.y=Math.max(-6.057,target.pos.y)}
      else if(target.pos.length()<6.4)clearOfReef(w,target.pos,.107,false);
      target.aim.copy(f.p).addScaledVector(f.heading,f.size*.096);
      target.shift=0;target.focus=target.pos.distanceTo(f.p);
   }else{
     const p=target.pos,dist=p.length(),out=dist>6.18;
     const delta=(out?Math.max(2.32,dist*.47):1.95)*dt*fast*(macro?.19:1)*(app.reduced?.57:1);
     dir.subVectors(target.aim,p).normalize();right.crossVectors(dir,up).normalize();
     let change=tmp.copy(right).multiplyScalar(side*delta).addScaledVector(up,vert*delta).addScaledVector(dir,advance*delta);
     if(Math.abs(zoom)>.0001){
       const dz=zoom*(1.-Math.exp(-dt*11));
       zoom-=dz;change.addScaledVector(dir,(out?Math.max(.92,dist-3.92):macro?.615:1.86)*dz);
     }
     let from=p.clone();
     let steps=Math.ceil(change.length()/.079);
     if(steps){
       change.multiplyScalar(1/steps);
       for(let j=0;j<steps;j++){
         p.add(change);
         p.y=clamp(p.y,-6.09,19.7);
         let xz=Math.hypot(p.x,p.z);
         if(xz>21.3){p.x*=21.3/xz;p.z*=21.3/xz}
         p.x=clamp(p.x,-14.052,14.052);p.z=clamp(p.z,-15.33,21.3);
         if(p.length()<5.84&&from.y>-4.96)clearOfReef(w,p,macro?.033:.093,false);
       }
       target.aim.add(p.clone().sub(from));
       if(p.length()<5.96)plankton.touch(marked.copy(p).addScaledVector(dir,.52),app.e,.36,false);
     }
     if(out&&target.aim.length()>4.9&&target.shift===0&&steps&&dir.dot(tmp.copy(p).normalize())<-.55)
       target.aim.copy(p).addScaledVector(dir,Math.max(1.24,dist-1.2));
     target.focus=macro?clamp(target.aim.distanceTo(p),.06,3.):0;
   }
   target.iris=macro?.87:buddy?.33:.0;
   if(!buddy)target.fov=damp(target.fov,macro?22:clamp(target.fov,37,68),5.,dt);
   wait=Math.max(0,wait-dt);
   let s=1.-Math.exp(-dt*(wait>0?3.87:macro?7.5:buddy?10.3:18));
   return blend(app.pose,target,s);
 }
 function toggleMacro(){
   free();macro=!macro;
   target.fov=macro?22:48;
   if(buddy){target.fov=macro?28:42;off.setLength(buddy.size*(macro?2.31:3.29)*clamp(.665/camera.aspect,1,1.94))}
   else if(macro){
     const ray=dir.subVectors(target.aim,target.pos).normalize(),spot=reef.site(target.pos,ray);
     if(spot)target.aim.copy(spot.p);
   }
   wait=.55;app.toast(macro?'Macro lens  ·  Double-tap to approach':'Wide lens');
 }
 canvas.addEventListener('pointerdown',event=>{
   const {clientX:x,clientY:y,pointerId:id}=event;
   canvas.setPointerCapture(id);app.wake();app.close();app.sound.start();
   points.set(id,{x,y,ox:x,oy:y,at:performance.now(),drag:false});
   if(points.size===1){
     press=performance.now();stirAt(x,y,.38);
   }else{
     const [a,b]=points.values();
     pinch=Math.hypot(a.x-b.x,a.y-b.y);
     a.drag=b.drag=true;
   }
 });
 canvas.addEventListener('pointermove',event=>{
   const {clientX:x,clientY:y,pointerId:id}=event;
   let p=points.get(id);if(!p)return;
   const dx=x-p.x,dy=y-p.y,stamp=performance.now();
   const speed=Math.hypot(dx,dy)/Math.max(7,stamp-p.at);
   p.x=x;p.y=y;p.at=stamp;
   if(points.size>1){
     const [a,b]=points.values();
     let r=Math.hypot(a.x-b.x,a.y-b.y);
     if(pinch>5&&r>5)dolly(1.26*Math.log(r/pinch));pinch=r;return;
   }
   if(!p.drag&&Math.hypot(x-p.ox,y-p.oy)<4)return;
   p.drag=true;
   stirAt(x,y,clamp(.16+speed*.52,.18,1),true);
   if(!(event.shiftKey||event.buttons===2||app.draw))steer(dx,dy);
 });
 function stop(event){
   const {pointerId:id}=event;let p=points.get(id);points.delete(id);pinch=0;
   if(!app.draw&&p&&!p.drag&&event.type==='pointerup'&&performance.now()-press<430){
     const at=performance.now(),f=selection(p.x,p.y);
     if(previous&&at-lastHit<395&&Math.hypot(p.x-previous.x,p.y-previous.y)<38&&!f)double(p.x,p.y);
     else if(f)follow(f);
     else if(buddy){take(app.pose);app.toast('Free camera')}
     previous=p;lastHit=at;
   }
   if(!points.size)plankton.stop();
 }
 canvas.addEventListener('pointerup',stop);
 canvas.addEventListener('pointercancel',stop);
 canvas.addEventListener('contextmenu',ev=>ev.preventDefault());
 canvas.addEventListener('wheel',ev=>{
   ev.preventDefault();app.wake();
   dolly(-clamp(ev.deltaY*(ev.deltaMode===1?.021:.00152),-.4,.4));
 },{passive:false});
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',release);
 function keydown(ev){
   if(!/^(Key[ASDWQE]|Arrow(Right|Left|Down|Up)|Shift(Right|Left))$/.test(ev.code))return false;
   if(!ev.code.includes('Shift'))free();keys.add(ev.code);
   return true;
 }
 return {stirAt,selection,follow,take,keydown,move,toggleMacro,release,clear(){macro=false;buddy=null;release()},
  get buddy(){return buddy},get macro(){return macro}};
}

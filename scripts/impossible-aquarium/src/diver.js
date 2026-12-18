import * as T from 'three';
import {v,up,clamp,PI,smooth,mix} from './base.js';
import {clearance,touchWater} from './surface.js';
import {projectToWater} from './life.js';
import {frame,blend} from './film.js';

// Camera navigation keeps a horizon in world space. Distant drags track around
// the ball. On crossing, the same gesture changes into a turn about the eye.
export function diver(w,app){
 const {camera,life,reef,plankton,waves}=w;
 const keys=new Set(),points=new Map();
 const ray=new T.Raycaster();
 let target,macro=false,buddy=null,followWet=false,zoom=0,orbit=0,press=-1,lastHit=0,pinch=0,previous=null,stir=0,wait=0;
 const screen=new T.Vector2(),sph=new T.Spherical(),rot=new T.Quaternion(),off=v(),right=v(),dir=v(),tmp=v(),marked=v(),except=v();
 const canvas=w.renderer.domElement;
 function take(p,center=false){
   target=frame(p.pos.clone(),p.aim.clone(),p.fov,p.iris,p.focus,p.shift||0);
   if(center){
     target.aim.set(0,-.32,0);target.shift=0;
     target.fov=clamp(2*Math.atan(.362/camera.aspect)*180/PI,44.5,93);
   }
   wait=center?.95:0;orbit=0;
   if(macro)target.fov=22;
   buddy=null;zoom=0;
 }
 function free(){
   if(app.guide?.locked||app.guide?.asked)app.guide.release();
   if(app.mode!=='free')app.free();
   else if(!target)take(app.pose);
 }
 function sideLimit(y){
   return mix(10.961,13.69,smooth(3.14,5.4,y));
 }
 const lastFree=v(),candidate=v(),normal=v(),lens=v(),check=v(),proposed=v();
 function space(x,y,z){
   return Math.min(reef.distance(x,y,z),reef.sandGap(x,y,z));
 }
 function constrain(p,pad){
   p.y=clamp(p.y,-6.099,19.7);
   const limit=sideLimit(p.y);
   p.x=clamp(p.x,-limit,limit);p.z=clamp(p.z,-15.33,21.32);
   if(p.lengthSq()>41||p.y>2.3)return p;
   for(let n=0;n<4;n++){
     const {x,y,z}=p,d=space(x,y,z);
     if(w.garden&&d<pad+.586){
       const gap=w.garden.room(p,pad,normal);
       if(gap<Math.min(d,pad-.001)){
         p.addScaledVector(normal,Math.min(.244,pad-gap+.002));continue;
       }
     }
     if(d>=pad-.001)break;
     const s=.019;
     normal.set(space(x+s,y,z)-space(x-s,y,z),space(x,y+s,z)-space(x,y-s,z),space(x,y,z+s)-space(x,y,z-s));
     if(normal.lengthSq()<1.e-7)normal.set(0,1,0);
     p.addScaledVector(normal.normalize(),Math.min(.29,pad-d+.003));
   }
   p.y=Math.max(p.y,-6.099);
   return p;
 }
 // Cast a short boom out from the animal. Shorten it on the near side
 // of a wall instead of letting a moving fish pull the eye into limestone.
 function throughPlant(point,pad){
   if(point.y>2.6||point.y< -4.6||Math.abs(point.z)>4.5)return false;
   for(const o of w.plants.items){
     const radius=o.r*(o.type==='fan'?1.38:.83)+pad;
     if(point.distanceToSquared(o.center)<radius*radius)return true;
   }
   return !!w.garden&&w.garden.room(point,pad)<pad;
 }
 function track(f){
   const length=off.length();
   lastFree.copy(f.p);
   const n=Math.ceil(length/.058);
   for(let j=1;j<=n;j++){
      candidate.copy(f.p).addScaledVector(off,j/n);
      if(space(candidate.x,candidate.y,candidate.z)<.074||throughPlant(candidate,.039))break;
      lastFree.copy(candidate);
   }
   if(lastFree.distanceToSquared(f.p)<(f.size*.99)**2){
     const n=reef.normal(f.p.x,f.p.y,f.p.z);
     if(n.lengthSq()<.1)n.copy(up);
     n.lerp(dir.copy(off).normalize(),.351).normalize();
     lastFree.copy(f.p).addScaledVector(n,Math.min(length,.29+f.size*.687));
   }
   // Keep the lens clear of the moving interface once it settles. Cross
   // normally during an orbit, with hysteresis so tiny fin movements
   // cannot rock the lens back and forth through the skin of the sphere.
   const gap=w.gap(lastFree);
   if(gap<-.123||macro&&gap<.124)followWet=true;
   if(gap>(macro?.278:.161))followWet=false;
   if(gap>-.169&&gap<.251){
     const edge=lastFree.length()-gap;
     candidate.copy(lastFree).setLength(edge+(followWet?-.171:.201));
     if(candidate.distanceTo(f.p)>f.size*1.38&&space(candidate.x,candidate.y,candidate.z)>.058)lastFree.copy(candidate);
     else if(!followWet||gap>-.032)lastFree.setLength(edge+.198);
   }
   constrain(lastFree,.063);
   target.pos.copy(lastFree);
   projectToWater(f.p,target.pos,target.aim).addScaledVector(f.heading,f.size*.067);
   target.shift=0;target.focus=target.pos.distanceTo(f.p);
 }
 function release(){keys.clear();points.clear();previous=null;zoom=0;press=-1;pinch=0}
 const underPointer=v();
 // Let the brush land on a ledge at its actual depth. In open water
 // it stays at arm's length so a drawn plankton trail remains continuous.
 function reach(ray){
   const stop=macro?1.57:3.74;
   for(let t=.015;t<stop;){
     const q=ray.at(t,underPointer);
     if(q.y>2.56&&ray.direction.y>=0)break;
     if(q.lengthSq()>37.)break;
     const stone=reef.distance(q.x,q.y,q.z);
     const open=stone>.674?stone-.594:Math.min(stone,w.garden.room(q,.186));
     if(open<.008)return Math.max(.012,t-.006);
     t+=clamp(.792*open,.006,.36);
   }
   return macro?.265:1.12;
 }
 function stirAt(x,y,power,drag=false,save=true){
   if(!app.pose)return;
   screen.set(x/innerWidth*2-1,1-y/innerHeight*2);
   ray.setFromCamera(screen,camera);
   const inside=clearance(w.U,camera.position)<-.01;
   let loc=inside?ray.ray.at(w.plants.fronds(ray.ray,w.garden.shelves.contact(ray,reach(ray.ray))),v()):touchWater(w.U,ray.ray);
   if(!loc)return;
   const wet=w.gap(loc);
   if(!inside||wet>-.061){
     loc.setLength(loc.length()-wet-.043);
     if(!drag||app.e-stir>.096){waves.strike(tmp.copy(loc).normalize(),.032+.17*power);stir=app.e}
   }
   w.doris.touch(ray.ray,loc,app.e,power);
   w.pools?.stir(app.study?.id==='eels'?w.pools.school:loc,app.e);
   w.garden.spirals.touch(loc,app.e,power);w.garden.sway.touch(loc,app.e,power);
   life.touch(loc,power);w.encounters.touch(loc,power,drag);
   plankton.touch(loc,app.e,power,save);
   app.sound.gesture(power,screen.x*.76);
   return loc;
 }
 // Test a projected ellipsoid using the animal's actual orientation. A
 // nearby body under the pointer wins over smaller fish farther back.
 const local=v(),projected=v(),sideX=v(),sideY=v(),sideZ=v();
 const halfDepth=[.094,.274,.215,.101,.163,.159,.168,.213,.166,.21];
 function extent(f,axis,x,y,z,mx,my){
   local.set(x,y,z).multiplyScalar(f.size).applyQuaternion(f.q).add(f.p);
   projectToWater(local,camera.position,projected).project(camera);
   axis.x=(projected.x-mx)*innerWidth*.5;
   axis.y=(my-projected.y)*innerHeight*.5;
 }
 function selection(x,y){
   let best=null,score=Infinity;
   for(const f of life.all){
     if(f.hidden||f.p.distanceTo(camera.position)<.045)continue;
     let d=projectToWater(f.p,camera.position,tmp).project(camera);
     if(d.z>=1||d.z<0)continue;
     const dx=(d.x+1)*.5*innerWidth-x,dy=(1-d.y)*.5*innerHeight-y;
     const err=Math.hypot(dx,dy),dist=camera.position.distanceTo(f.p);
     const size=innerHeight*Math.abs(camera.projectionMatrix.elements[5])*f.size*.42/dist;
     const tolerance=w.mobile?20:10;
     if(err>size+tolerance)continue;
     extent(f,sideX,.419,0,0,d.x,d.y);
     extent(f,sideY,0,halfDepth[f.kind],0,d.x,d.y);
     extent(f,sideZ,0,0,.078,d.x,d.y);
     const A=sideX.x**2+sideY.x**2+sideZ.x**2+2;
     const B=sideX.x*sideX.y+sideY.x*sideY.y+sideZ.x*sideZ.y;
     const C=sideX.y**2+sideY.y**2+sideZ.y**2+2;
     const h=Math.sqrt(Math.max(0,(C*dx*dx+A*dy*dy-2*B*dx*dy)/(A*C-B*B)));
     const px=h>1?err*(1.-1./h):0;
     if(px>tolerance)continue;
     const e=px>0?50+px+dist*.31:dist+.26*h;
     if(e>=score)continue;
     // Ignore hidden fish. Sampling the volume is much cheaper than raycasting
     // a complete porous island for every member of a school.
     let hidden=false;
     for(let i=Math.max(0,dist-10);i<dist-.08;i+=.095){
       except.lerpVectors(camera.position,f.p,i/dist);
       if(except.lengthSq()<36&&space(except.x,except.y,except.z)<-.016){hidden=true;break}
     }
     if(!hidden){best=f;score=e}
   }
   return best;
 }
 function follow(f){
   if(f.young&&app.guide?.confirm())return;
   free();buddy=f;followWet=w.gap(camera.position)<0;orbit=0;
   let delta=tmp.subVectors(target.pos,f.p);
   if(delta.length()<.1)delta.set(0,.21,1);
   off.copy(delta.normalize()).setLength((macro?f.size*2.35:Math.max(.66,f.size*3.09))*clamp(.665/camera.aspect,1,1.94));
   target.fov=macro?29:42;wait=1.2;
   app.toast('Following '+f.name.toLowerCase()+'  ·  Drag to orbit');
 }
 function steer(dx,dy){
   if(app.study?.look)return app.study.look(dx,dy);
   free();
   let outer=!buddy&&w.gap(target.pos)>.06&&dir.subVectors(target.aim,target.pos).normalize().dot(tmp.copy(target.pos).normalize())<-.51;
   const scale=clamp(target.fov/44,.31,1.25)*(app.reduced?.56:1);
   let side=dx*scale*Math.PI/Math.min(innerWidth,1.7*innerHeight);
   let lift=dy*scale*2.75/innerHeight;
   if(buddy){
     sph.setFromVector3(off);sph.theta-=side;sph.phi=clamp(sph.phi-lift,.08,PI-.08);off.setFromSpherical(sph);
   }else if(outer){
     if(!orbit)orbit=target.pos.length();
     const base=sph.setFromVector3(target.pos),before=base.phi;
     const phi=clamp(before-lift,.105,PI/2+Math.asin(Math.min(.988,6.083/orbit)));
     const axis=right.set(-Math.cos(base.theta),0,Math.sin(base.theta));
     rot.setFromAxisAngle(axis,before-phi);
     target.aim.applyQuaternion(rot);
     rot.setFromAxisAngle(up,-side);target.aim.applyQuaternion(rot);
     const vec=dir.setFromSpherical(sph.set(1,phi,base.theta-side));
     let r=Math.min(orbit,(vec.z>0?21.32:15.33)/Math.max(.01,Math.abs(vec.z)),19.7/Math.max(.01,vec.y));
     for(let i=0;i<3;i++)r=Math.min(r,sideLimit(r*vec.y)/Math.max(.01,Math.abs(vec.x)));
     target.pos.copy(vec).multiplyScalar(r);
   }else{
     sph.setFromVector3(dir.subVectors(target.aim,target.pos));
     sph.theta-=side;sph.phi=clamp(sph.phi+lift,.055,PI-.055);
     target.aim.copy(target.pos).add(dir.setFromSpherical(sph));
   }
   target.shift=0;wait=Math.min(.12,wait);
 }
 function dolly(d){
   if(app.study?.zoom)return app.study.zoom(d);
   free();orbit=0;wait=Math.min(.21,wait);
   if(buddy)off.setLength(clamp(off.length()*Math.exp(-d),buddy.size*.95,5.4));
   else zoom=clamp(zoom+d,-1.6,1.6);
 }
 function double(x,y){
   free();buddy=null;orbit=0;
   ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);
   let hit=touchWater(w.U,ray.ray);
   if(hit&&w.gap(camera.position)>.01){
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
   // Approach the first obstruction and stop before the near plane cuts it.
   const n=Math.ceil(camera.position.distanceTo(target.pos)/.044);
   lastFree.copy(camera.position);
   for(let j=1;j<=n;j++){
     candidate.lerpVectors(camera.position,target.pos,j/n);
     const pad=macro?.036:.071;
     if(space(candidate.x,candidate.y,candidate.z)<pad||w.garden.room(candidate,pad)<pad)break;
     lastFree.copy(candidate);
   }
   target.pos.copy(lastFree);constrain(target.pos,macro?.032:.062);
   if(target.pos.distanceToSquared(target.aim)<.006)target.aim.copy(target.pos).add(ray.ray.direction);
   target.shift=0;wait=.91;
 }
 function move(dt){
   const fast=(keys.has('ShiftLeft')||keys.has('ShiftRight'))?2.83:1;
   let side=+keys.has('KeyD')-keys.has('KeyA');
   let vert=+keys.has('KeyE')-keys.has('KeyQ');
   let advance=+keys.has('KeyW')-keys.has('KeyS');
   let dx=+keys.has('ArrowRight')-keys.has('ArrowLeft');
   let dy=+keys.has('ArrowDown')-keys.has('ArrowUp');
   if(dx||dy)steer(dx*dt*370,dy*dt*370);
   if((side||vert||advance||buddy?.hidden)&&buddy){buddy=null;take(app.pose)}
   if(buddy){
      track(buddy);
   }else{
     const p=target.pos,dist=p.length(),out=w.gap(p)>.18;
     const delta=(out?Math.max(2.32,dist*.47):1.95)*dt*fast*(macro?.19:1)*(app.reduced?.57:1);
     dir.subVectors(target.aim,p).normalize();right.crossVectors(dir,up).normalize();
     let change=tmp.copy(right).multiplyScalar(side*delta).addScaledVector(up,vert*delta).addScaledVector(dir,advance*delta);
     if(Math.abs(zoom)>.0001){
       const dz=zoom*(1.-Math.exp(-dt*11));
       zoom-=dz;change.addScaledVector(dir,(out?Math.max(.92,dist-3.92):macro?.615:1.86)*dz);
     }
     let from=lens.copy(p);
     let steps=Math.ceil(change.length()/.079);
     if(steps){
       change.multiplyScalar(1/steps);orbit=0;
       for(let j=0;j<steps;j++)constrain(p.add(change),macro?.033:.087);
       target.aim.add(candidate.subVectors(p,from));
       if(w.gap(p)<-.04)plankton.touch(marked.copy(p).addScaledVector(dir,.52),app.e,.36,false);
     }
     if(out&&target.aim.length()>4.9&&target.shift===0&&steps&&dir.dot(tmp.copy(p).normalize())<-.55)
       target.aim.copy(p).addScaledVector(dir,Math.max(1.24,dist-1.2));
     target.focus=macro?clamp(target.aim.distanceTo(p),.06,3.):0;
   }
   target.iris=macro?.87:buddy?.33:.0;
   if(!buddy&&macro)target.fov=22;
   wait=Math.max(0,wait-dt);
   let s=1.-Math.exp(-dt*(wait>0?3.87:macro?7.5:buddy?10.3:18));
   const view=blend(app.pose,target,s);
   const travel=view.pos.distanceTo(app.pose.pos);
   if(travel>.000002&&view!==target){
     const steps=Math.ceil(travel/.059);
     check.copy(app.pose.pos);
     proposed.subVectors(view.pos,app.pose.pos).multiplyScalar(1/steps);
     for(let i=0;i<steps;i++)constrain(check.add(proposed),macro?.026:.046);
     view.pos.copy(check);
     if(buddy)view.focus=view.pos.distanceTo(buddy.p);
   }
   return view;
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
   if(app.study?.aim){app.study.aim(x/innerWidth,y/innerHeight);app.wake();app.close();return}
   canvas.setPointerCapture(id);app.wake();app.close();app.sound.start();
   const hit=points.size===0&&!app.draw&&event.button===0?selection(x,y):null;
   points.set(id,{x,y,ox:x,oy:y,at:performance.now(),drag:false,hit});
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
   if(app.study?.aim){app.study.aim(x/innerWidth,y/innerHeight);return}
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
   if(!app.draw&&!event.shiftKey&&event.button===0&&p&&!p.drag&&event.type==='pointerup'&&performance.now()-press<430){
     const at=performance.now(),f=p.hit;
     if(previous&&at-lastHit<395&&Math.hypot(p.x-previous.x,p.y-previous.y)<38&&!f)double(p.x,p.y);
     else if(f)follow(f);
     else if(buddy||app.guide?.locked||app.guide?.asked){app.guide?.release();take(app.pose);app.toast('Free camera')}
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
   if(app.study?.look&&ev.code.startsWith('Arrow')){
     app.study.look(({ArrowLeft:-24,ArrowRight:24})[ev.code]||0,({ArrowDown:24,ArrowUp:-24})[ev.code]||0);return true;
   }
   if(!ev.code.includes('Shift'))free();keys.add(ev.code);
   return true;
 }
 return {constrain,stirAt,selection,follow,take,keydown,move,toggleMacro,release,clear(){macro=false;buddy=null;release()},
  get buddy(){return buddy},get macro(){return macro}};
}

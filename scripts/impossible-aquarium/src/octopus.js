import * as T from 'three';
import {v,unit,put,mix,clamp,smooth,gate,damp,up} from './base.js';
import {toWorld,toLocal,angle,den,unpackDen} from './lair.js';
import {hideMaterials,newEye,funnel} from './skin.js';
import {rig} from './arms.js';

export async function octopus(w){
 const local=await unpackDen();
 const mount=new T.Group(),animal=new T.Group();
 mount.name='West cleft';animal.name='Day octopus';
 mount.position.copy(den);mount.rotation.y=angle;
 w.fauna.add(mount);mount.add(animal);
 const controls={display:unit(0),vent:unit(0),signal:unit(0),arousal:unit(0),shiver:unit(0)};
 const materials=hideMaterials(w,controls);
 const head=put(animal,local.head,materials.skin,'Octopus · breathing mantle');
 const eyes=[-1,1].map(side=>newEye(w,controls,animal,materials.skin,side));
 const siphon=funnel(animal,materials.skin),arms=rig(mount,materials,local,w.mobile);
 const observer=v(),toward=v(),pull=v(),goal=v(),localEye=v(),change=v(),seen=v(),target=toWorld(-.024,-.043,.028);
 const lastPos=v(),lastDir=v(),scratchQ=new T.Quaternion();
 // During an unprompted encounter there is a long early period with only
 // mantle ventilation and the eye moving. The field note may cue the reveal.
 const settle=42;
 let watch=-settle,opened=0,hue=0,attention=0,cool=0,touch=0,close=false,rush=0;
 let lastActive=-100;
 const camera=w.camera;
 const denSpace=new T.Matrix4().makeRotationY(angle).setPosition(den);
 const impact=v();
 function shade(on){
   const {cleft,grips}=w.U;
   cleft.value.set(den.x,den.y,den.z,on?1:0);
   if(!on)return;
   function set(i,p,r){
     impact.copy(p).applyMatrix4(denSpace);
     grips.value[i].set(impact.x,impact.y,impact.z,r);
   }
   arms.stages.forEach((s,index)=>{
     for(let i=0;i<7;i++){
       const j=Math.round((s.path.length-1)*i/6);
       set(7*index+i,s.path[j],s.rad[j]);
     }
   });
   set(56,impact.copy(animal.position).addScaledVector(up,.039),.107);
   change.set(0,.106,-.145).applyQuaternion(animal.quaternion).add(animal.position);
   set(57,change,.128);
 }
 function pose(e,open=opened,color=hue,interest=attention,near=true){
   opened=open;hue=color;attention=interest;
   const vent=.754*Math.sin(e*1.679+.31*Math.cos(e*.34))-.244*Math.sin(3.358*e-.71);
   controls.vent.value=vent;
   controls.arousal.value=attention;controls.display.value=hue;
   controls.signal.value=(e*.154+Math.sin(e*.179)*.133)%1;
   controls.shiver.value=Math.cos(e*2.74+.84*Math.sin(1.24*e));
   toLocal(camera.position,observer);
   const distance=target.distanceTo(camera.position);
   // A gentle tilt brings one of the two eyes out first. The mantle
   // compresses against the ceiling while resting.
   const k=smooth(.021,.986,opened);
   const lean=.048*Math.sin(.625*e)+.057*Math.cos(e*.24);
   const sway=Math.sin(e*.573+.19*Math.cos(e*1.331));
   animal.position.set(-.063+.045*k+.011*sway*k,
    -.124-.041*k+.01*k*Math.sin(.71*e)+.0023*vent,
    -.113+.235*k+.011*k*Math.sin(.55*e+.27));
   toward.subVectors(observer,animal.position).normalize();
   const yaw=-.452+(.031+.27*lean+.159*clamp(toward.x,-.81,.81)+.14*sway)*k;
   const pitch=.012+k*(.164+.031*Math.cos(e*.77)-.087*clamp(toward.y,-.4,.57));
   animal.rotation.set(pitch,yaw,k*lean*.75+.024*vent,'YXZ');
   animal.scale.set(.878+.122*k,.761+.239*k,.835+.225*k);
   localEye.copy(observer).sub(animal.position).applyQuaternion(scratchQ.copy(animal.quaternion).invert()).divide(animal.scale);
   for(let eye of eyes)eye.track(localEye,e,interest);
   siphon.scale.set(1.+.129*vent,1.+.142*vent,.99-.14*vent);
   siphon.rotation.x=.68+.119*vent+.12*Math.cos(e*.69);
   const investigate=k*clamp(.19+.31*Math.sin(e*.579)+.39*interest+.76*touch,0,1);
   pull.copy(toward);pull.y=clamp(pull.y,-.42,.573);
   if(touch>.002)pull.lerp(goal,touch);
   arms.pose(e,animal.position,open,investigate,pull,near);
   mount.visible=true;shade(true);
 }
 function setWatch(seconds=-settle){
   watch=clamp(seconds,-settle,254);
   cool=0;touch=0;rush=0;
   opened=smooth(132,158,watch)*(1.-smooth(221,239,watch));
   hue=smooth(127,151,watch)*(1.-smooth(215,232,watch));
   attention=1;
   lastPos.copy(camera.position);camera.getWorldDirection(lastDir);
   pose(w.U.time.value);
 }
 function disturb(p,force,drag){
   if(!mount.visible||camera.position.distanceToSquared(target)>4.6)return;
   if(drag&&force>.73){cool=6.2;watch=0;rush=1;return}
   toLocal(p,goal).sub(animal.position).normalize();
   if(!drag){touch=.95;if(watch>70&&watch<135)watch+=3.34}
 }
 function update(e,dt,instant,free){
   const d=target.distanceTo(camera.position);
   const watched=free&&d<2.6;
   camera.getWorldDirection(seen);
   const speed=dt>.00001&&!instant?lastPos.distanceTo(camera.position)/dt:0;
   const turn=dt>.00001&&!instant?lastDir.angleTo(seen)/dt:0;
   lastPos.copy(camera.position);lastDir.copy(seen);
   if(instant){opened=hue=attention=cool=touch=rush=0;watch=-settle;lastActive=-100}
   if(!watched&&d>3.75){
     mount.visible=false;shade(false);
     watch=-settle;opened=hue=0;attention=0;touch=0;cool=0;
     return;
   }
   const aligned=change.subVectors(target,camera.position).normalize().dot(seen);
   const looking=watched&&aligned>.714;
   const dart=speed>.678||turn>1.64;
   if(looking&&dart&&opened>.12){cool=4.6;rush=1;watch=0}
   if(cool>0)cool=Math.max(0,cool-dt);
   if(looking&&speed<.049&&turn<.173&&cool<=0){
     watch+=dt;
     if(watch>254)watch-=254;
   }else watch=Math.max(-settle,watch-dt*(looking?1.34:12.51));
   attention=damp(attention,looking?1:0,1.24,dt);
   const outside=gate(watch,132,158,221,239),amber=gate(watch,127,151,215,232);
   opened=damp(opened,outside,rush>.06?1.94:looking?.72:.5,dt);
   hue=damp(hue,amber,rush>.06?3.7:.89,dt);
   touch=damp(touch,0,.37,dt);rush=damp(rush,0,.84,dt);
   close=d<(close?2.54:2.34);
   if(!close&&!instant&&e>=lastActive&&e-lastActive<.147)return;
   lastActive=e;
   pose(e,opened,hue,attention,close);
 }
 function snapshot(){return [watch,opened,hue,attention,touch,goal.x,goal.y,goal.z]}
 function recall(list){
   if(list.length<8)return;
   const [age,wide,tint,interest,reach,x,y,z]=list;
   watch=clamp(age,-settle,254);touch=clamp(reach,0,1);goal.set(x,y,z).clampLength(0,1);
   lastPos.copy(camera.position);camera.getWorldDirection(lastDir);
   pose(w.U.time.value,clamp(wide,0,1),clamp(tint,0,1),clamp(interest,0,1),true);
   mount.visible=camera.position.distanceToSquared(target)<14.1;shade(mount.visible);
 }
 function viewpoint(aspect){
   const aim=toWorld(-.039,-.216,.117);
   const pos=toWorld(.492,.148,1.181);
   return {pos,aim,fov:clamp(52/aspect,41,85),focus:pos.distanceTo(aim),iris:.193};
 }
 pose(0);mount.visible=false;shade(false);
 return {mount,animal,head,arms,eyes,local,pose,setWatch,disturb,update,snapshot,recall,viewpoint,target,
  get watch(){return watch},get opened(){return opened},get hue(){return hue}};
}

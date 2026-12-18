import * as T from 'three';
import {v,TAU,gate,clamp,smooth,up,forward} from './base.js';
import {buildFish} from './fish.js';
import {slipstream} from './current.js';
import {attend} from './temperament.js';
import {steer,travel} from './swimming.js';
import {propel} from './spine.js';
import {clearOfReef} from './life.js';

const stock=[
 ['mandarin','Mandarin dragonet',4,.166,.84,1.17],
 ['achilles','Achilles tang',7,.429,.82,1.03],
 ['idol','Moorish idol',1,.412,1.09,1.],
 ['gramma','Royal gramma',5,.169,.88,1.],
 ['flame','Flame angelfish',9,.223,1.03,1.],
 ['jawfish','Blue-spotted jawfish',6,.189,.65,1.]
];
export const portraits=Object.fromEntries(stock.map(([id],i)=>[id,112+i*8]));
export const burrow=[.47,2.865];
const course=v(),flow=v(),point=v(),a=v(),b=v(),axis=v(),basis=new T.Quaternion();

export function newcomers(w){
 const members=stock.map(([id,name,kind,size,h,z],i)=>{
   const seed=(.249+i*.618)%1;
   const f=buildFish(w.fauna,w.U,kind,size,seed,'portrait',i+1);
   Object.assign(f,{id,name,p:f.root.position,q:f.root.quaternion,heading:v(1),vel:v(),urge:v(),offset:v(),phase:seed*TAU,paddle:seed*4,breed:i+1});
   f.root.name=name;
   f.root.scale.set(size,h*size,z*size);
   if(id==='idol')f.fins.frustumCulled=false;
   w.life[id]=f;
   return f;
 });
 const jaw=members[5],sand=w.reef.sandSkin(...burrow);
 function route(f,t,p){
   let j=f.breed;
   const s=t+.64*Math.sin(t*.59+j)+.246*Math.sin(t*1.42+j);
   if(j===1){
     const x=-.25+.208*Math.cos(.64*s),z=2.765+.183*Math.sin(.64*s);
     p.set(x,w.reef.sandSkin(x,z)+.084+.023*Math.cos(t*2.03),z);
   }else if(j===2){
     const u=s*.221;
     p.set(2.19*Math.sin(u),.622+.48*Math.sin(u*2.16),2.87+.727*Math.cos(u)+1.942*smooth(.48,1,Math.cos(u))*smooth(-.75,.86,Math.cos(u*.51)));
   }else if(j===3){
     const u=s*.183+.43;
     p.set(1.57*Math.cos(u),1.236+.381*Math.cos(1.38*u),2.18+1.022*Math.sin(u));
   }else if(j===4){
     const u=s*.555;
     p.set(-1.407+.422*Math.sin(u),-.567+.163*Math.sin(1.85*u),2.63+.27*Math.cos(u));
   }else if(j===5){
     const u=s*.411+.7;
     p.set(1.68+.664*Math.cos(u),-.523+.225*Math.sin(2.141*u),2.399+.48*Math.sin(u));
   }
   if(w.ambient&&(j===4||j===5)){
     const shelter=gate((t+41*f.seed)%73,12,16,21,24);
     if(j===4)p.lerp(axis.set(-1.58,-.63,2.46),.88*shelter);
     else p.lerp(axis.set(1.69,-.58,2.21),.84*shelter);
   }
   return clearOfReef(w,p,f.size*.62,true,false);
 }
 function update(e,dt,snap){
   for(const f of members){
     if(f===jaw){
       const t=(e+4.2)%17.6;
       const pull=gate(t,10.42,10.82,12.06,14.95);
       const rise=.025*Math.sin(e*1.69)+.012*Math.sin(e*2.874);
       const pitch=1.02+.231*Math.sin(e*1.18)+pull*.389;
       f.q.setFromAxisAngle(up,-.49+.435*Math.sin(.92*e)).multiply(basis.setFromAxisAngle(axis.set(0,0,1),pitch));
       f.heading.copy(forward).applyQuaternion(f.q);
       const z=.028+rise-pull*.094;
       f.p.set(burrow[0],sand,burrow[1]).addScaledVector(f.heading,z);
       propel(f,e,dt,snap,.067,.91,0);
       f.uniforms.nibble.value.set(1,.005+.017*gate((e+.38)%5.29,1,1.23,1.59,1.92),0,.32);
       continue;
     }
     route(f,e,point);
     flow.subVectors(route(f,e+.083,a),route(f,e-.083,b)).multiplyScalar(1/.166);
     travel(f,point,flow,dt,snap);
     if(!snap)clearOfReef(w,f.p,f.size*.43,true,false);
     course.lerpVectors(f.vel,flow,.18);
     // A dragonet alternates searching with a dip and a second, quicker pick.
     const pickTime=(e+.34*Math.sin(e*.39))%11.748;
     const pick=f.breed===1?gate(pickTime%5.874,1.5,1.91,2.17,2.67)+.78*gate(pickTime,2.8,3.03,3.14,3.51):0;
     course.y-=pick*.126;
     if(f.breed!==1){
       if(w.ambient)slipstream(w,f,e,course,.73);
       attend(w,f,course,e,dt,snap);
     }
     if(f.breed>=4)clearOfReef(w,f.p,f.size*.43,true,false);
     const turn=steer(f,course,.084*Math.sin(e*.91+f.seed),dt,snap);
     const speed=clamp(f.vel.length()/(.24+f.size*.82),0,1);
     propel(f,e,dt,snap,speed,1-smooth(.05,.49,speed),turn);
     if(f.breed===1)f.uniforms.nibble.value.set(pick,.019,0,pick);
   }
 }
 function view(id,aspect,e){
   const f=w.life[id],s=f.size;
   const side=v(0,0,1).applyQuaternion(f.q);
   // Stay inside the drop on the outer arc of each route.
   const eye=f.p.clone().addScaledVector(side,1.29*s).addScaledVector(f.heading,.18*s);
   eye.y+=s*(id==='mandarin'?.44:.12);
   const aim=f.p.clone();
   if(id==='mandarin')eye.copy(aim).add(v(.073,.081,.214));
   if(id==='flame'||id==='gramma')eye.lerp(aim.clone().add(v(0,.03,.29)),.12);
   if(w.gap(eye)>-.18)eye.setLength(eye.length()-w.gap(eye)-.18);
   eye.y=Math.max(eye.y,w.reef.sandSkin(eye.x,eye.z)+.056);
   if(id==='idol')aim.y+=.108*s;
   if(id==='jawfish'){
      aim.set(burrow[0]+.02,sand+.052,burrow[1]);
      eye.copy(aim).add(v(.094,.091,.257));
   }
   const fov=2*Math.atan((id==='idol'?.521:.438)*Math.max(1,1.16/aspect))*180/Math.PI;
   return {pos:eye,aim,focus:eye.distanceTo(aim),iris:.139,fov};
 }
 return {members,update,view,sand};
}

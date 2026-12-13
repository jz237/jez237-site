// The last silver fish. All points below the sand are in the pocket of
// water under the suspended reef. In the first swim the camera crosses
// the meniscus beside the fry, circles one shoulder, then follows it up.
import {v,key,smooth,gate,mix,clamp} from './base.js';
import {frame,blend,compose} from './film.js';
import {projectToWater} from './life.js';
import {toWorld} from './lair.js';
import {rendezvous,nextSwim,swim,sitePose} from './returns.js';

export const edge=v(.218,-5.719,1.357);
const pocket=(t,x,z,r=5.871)=>[t,x,-Math.sqrt(r*r-x*x-z*z),z];
export const passage=[
 [0,...edge.toArray()],[1.27,.251,-5.688,1.391],[2.67,.14,-5.566,1.668],
 [4.26,-.024,-5.393,2.122],[5.85,-.16,-5.217,2.583],
 pocket(7.07,-.234,2.948,5.822),pocket(8.24,-.296,3.331,5.839),
 [9.29,-.429,-4.5,3.612],[10.64,-.704,-4.104,3.718],
 [12.18,-1.019,-3.678,3.61],[13.72,-1.183,-3.346,3.237],
 [15.27,-1.154,-2.955,2.881],[16.69,-1.232,-2.668,2.605],
 [18.27,-1.538,-2.416,2.392],[19.89,-1.895,-2.382,2.254],
 [21.63,-2.191,-2.467,2.264],[23.48,-2.321,-2.564,2.416],
 [25.4,-2.341,-2.651,2.636],[27.88,-2.127,-2.696,2.84],
 [30.4,-1.84,-2.573,3.151]
];
const eye=[
 [0,.393,-6.062,3.381,32.4,.238],[.9,.417,-6.052,3.329,32.8,.231],
 [2.38,.667,-5.957,2.938,35,.175],[3.81,.822,-5.718,2.429,39,.092],
 [5.18,.695,-5.431,2.198,42,.11],[6.84,.388,-5.286,2.317,40,.18],
 [8.44,.029,-5.13,2.678,39,.204],
 [9.94,-.261,-4.942,3.022,39,.22],
 [11.17,-.451,-4.701,3.357,41,.199],
 [12.72,-.431,-4.217,3.746,43,.18],
 [14.47,-.311,-3.643,3.856,45,.164],
 [16.33,-.543,-3.174,3.515,42,.182],
 [18.22,-.876,-2.755,3.07,41,.197],
 [20.23,-1.316,-2.494,2.812,40,.241],
 [22.41,-1.578,-2.388,2.679,40,.22],
 [25.31,...toWorld(.492,.148,1.181).toArray(),41,.193]
];
export function outward(t,out=v()){
 return out.fromArray(key(t,passage,.96));
}
export function currentShot(t,aspect,held=v()){
 const data=key(t,eye,.96),pos=v().fromArray(data);
 const look=projectToWater(outward(t+.157,held),pos);
 const p=compose(frame(pos,look,data[3],data[4],pos.distanceTo(held)),aspect);
 const settle=smooth(19.21,25.31,t);
 if(settle){
   const den=toWorld(-.039,-.216,.117);
   p.aim.lerp(den,settle);
   p.focus=mix(p.focus,pos.distanceTo(den),settle);
   p.fov=mix(p.fov,clamp(52/aspect,41,85),settle);
 }
 return p;
}

const arrival=[
 [0,-.143,-5.778,.985],[1.32,.038,-5.724,1.01],[2.74,.117,-5.712,1.154],
 [4.53,.126,-5.739,1.293],[6.31,.207,-5.716,1.337],[8,...edge.toArray()]
];
const temp=v(),other=v(),lift=v();
function greet(t,start,out){
 out.fromArray(key(t,arrival,.94));
 out.addScaledVector(temp.copy(start).sub(other.fromArray(arrival[0],1)),1-smooth(0,2.14,t));
 const pause=Math.max(0,t-6),look=smooth(5.5,7.66,t);
 out.x+=look*.067*Math.sin(.83*pause);
 out.y+=.0094*Math.sin(1.7*t)+.011*look*Math.sin(2.19*pause);
 out.z+=.0124*Math.sin(.91*t)+.017*look*Math.cos(1.48*pause);
 return out;
}
// Five planted lenses for reduced motion. Adjacent fields of view
// overlap where the silver fish swims through each dissolve.
const fixedShots=[
 [5.44,[1.566,-5.598,2.536],[.064,-5.503,1.85],55],
 [9.77,[-1.36,-5.398,1.786],[-.237,-4.807,3.21],46],
 [14.78,[.749,-3.152,3.015],[-1.088,-3.639,3.437],65],
 [19.77,[-.731,-2.84,1.78],[-1.42,-2.61,2.497],59],
 [25.31,[-1.738,-2.456,3.069],[-2.255,-2.523,2.317],52]
];
export function perchView(i,aspect){
 const [,p,a,f]=fixedShots[i],pos=v(...p),aim=v(...a);
 const width=[.622,.54,.446,.569,.584][i];
 const fov=clamp(2*Math.atan(width/aspect)*180/Math.PI,f,111);
 return frame(pos,aim,fov,.105,pos.distanceTo(aim));
}
const terminal=30.4;
// Engage only on the post-film side of the handoff. The visitor can
// accept early, catch up as the fish leaves, or never move the lens at all.
export function piloting(app,lanes){
 const {w,nav}=app,{young}=w.life;
 const pos=v(),direction=v(1,0,0),initial=v(),seen=v(),prev=v();
 const button=document.getElementById('invitation');
 let epoch=-1,state='',age=0,locked=false,from,asked=false,show=false,origin=0,leaving=0;
 let started=0,poseStart=0,cut=0,arrived=false,enabled=false;
 let visits=0,route=null,journey=null,readyAt=0,pursuit=0,waiting=0,discovered=false;
 const perch=v(),forward=v(),wake=v(),guest=v();
 function offer(next){
   if(next===show)return;button.hidden=!next;show=next;
 }
 function reset(){
   state='';epoch=-1;locked=false;asked=false;cut=0;arrived=false;enabled=false;offer(false);
   visits=0;route=journey=null;discovered=false;pursuit=0;
 }
 function engage(start=app.e){
   reset();epoch=app.after;enabled=true;
   state='wait';origin=start;age=0;
   initial.copy(young.p);pos.copy(initial);direction.copy(young.heading).multiplyScalar(.144);
 }
 // A shared photograph resumes from the saved animal transform. It
 // never restarts the director or takes control of the recipient's lens.
 function recall(){
   if(app.after==null)return;
   engage();
   rest(39);
 }
 function confirm(startSound=true){
   if(!enabled||locked||app.mode!=='free')return false;
   asked=true;offer(false);app.close();app.draw=false;if(startSound)app.sound.start();
   nav.clear();nav.take(app.pose);
   if(state==='go'&&!arrived)lock();
   else if(state==='trip'){locked=true;app.slowCut()}
   else if(state!=='wait')leaveAgain();
   return true;
 }
 function release(){
   asked=false;offer(false);
   if(!locked)return;
   locked=false;app.leavePassage();nav.take(app.pose);
 }
 function lock(){
   locked=true;from=app.pose;poseStart=age;
   const way=currentShot(age,innerWidth/innerHeight);
   const remote=age>.65||way.pos.distanceTo(from.pos)>.64||
      seen.subVectors(way.aim,way.pos).angleTo(prev.subVectors(from.aim,from.pos))>.91;
   cut=app.reduced?1:0;
   if(remote||cut){from=null;app.slowCut()}
 }
 function depart(){
   state='go';started=app.e;age=0;
   prev.copy(pos);initial.copy(prev);
   offer(false);arrived=false;
   if(asked)lock();
 }
 function prep(t,e,dt,free){
   if(t!==600||app.after==null||!free){
     if(enabled)reset();
     return;
   }
   if(!enabled||epoch!==app.after)engage(app.after);
   if(app.mode!=='free'&&(locked||asked))release();
   if(state==='wait'){
     age=e-origin;
     greet(age,initial,pos);
     direction.subVectors(greet(age+.16,initial,v()),greet(age-.16,initial,v())).multiplyScalar(1/.32);
     const peep=Math.max(0,age-5.81);
     const towards=seen.subVectors(w.camera.position,pos).normalize();
     towards.y*=.51;
     towards.x+=.924*Math.sin(1.043*peep)+.417*Math.cos(1.664*peep);
     direction.lerp(towards.normalize().multiplyScalar(.099),smooth(4.7,6.48,age));
     if(age>5.7&&!asked&&age<20.36&&app.mode==='free'&&!app.draw&&!app.ui.panel){
       const q=projectToWater(pos,w.camera.position,temp).project(w.camera);
       offer(Math.abs(q.x)<.94&&Math.abs(q.y)<.95&&q.z>0&&q.z<1.);
     }else offer(false);
     if(asked&&age>=6.71||age>=21.3)depart();
   }else if(state==='go'){
     age=e-started;
     outward(age,pos);
     const steer=1-smooth(0,1.79,age);
     pos.addScaledVector(temp.copy(initial).sub(edge),steer);
     const fwd=outward(age+.157,temp).sub(outward(age-.157,other)).multiplyScalar(1/.314);
     if(fwd.length()<.091)fwd.lerp(lift.set(.064,.032,.068),1-smooth(.011,.091,fwd.length()));
     direction.copy(fwd);
     if(!arrived&&age>=25.31){
       arrived=true;
       if(locked){
         discovered=true;visits=1;
         const den=w.encounters.den;
         const end=den.viewpoint(innerWidth/innerHeight);
         if(app.reduced)app.slowCut();
         locked=false;asked=false;nav.take(end);app.pose=end;
         w.view(end);den.setWatch(128.91);
       }
     }
     if(age>=terminal)rest(discovered?112:56);
   }else if(state==='rest'){
     age=e-leaving;hover(age,.137,dt);
     if(e>readyAt&&app.mode==='free'&&!app.draw&&!app.nav.buddy&&!app.ui.panel)approach();
   }else if(state==='approach'){
     age=e-started;swim(route,age,pos,direction);
     if(age>=route.duration){
       const miss=guest.distanceTo(w.camera.position)>.84;
       if(miss&&pursuit<2){pursuit++;approach()}
       else if(miss)rest(61);
       else{waiting=e;state='beckon';perch.copy(pos);forward.copy(direction)}
     }
   }else if(state==='beckon'){
     age=e-waiting;hover(age,.042,dt);
     const lens=seen.subVectors(w.camera.position,pos).normalize();
     lens.y=clamp(lens.y,-.32,.32);
     const x=lens.x;
     lens.x+=.53*lens.z*Math.sin(age*1.432);
     lens.z-=.53*x*Math.sin(age*1.432);
     direction.lerp(lens.setLength(.091),smooth(.0,2.13,age));
     const q=projectToWater(pos,w.camera.position,temp).project(w.camera);
     const centred=Math.abs(q.x)<.87&&Math.abs(q.y)<.92&&q.z>0&&q.z<1;
     offer(centred&&age>1.84&&age<13&&app.mode==='free'&&!app.draw&&!app.ui.panel);
     if(age>=13.9||guest.distanceTo(w.camera.position)>1.91)leaveAgain();
   }else if(state==='trip'){
     age=e-started;swim(journey.path,age,pos,direction);
     if(age>=journey.path.duration){
       const accepted=locked;
       if(accepted){
         const {where}=journey;
         const end=sitePose(w,where,innerWidth/innerHeight);
         app.slowCut();nav.take(end);app.pose=end;w.view(end);
         if(where==='den'){w.encounters.den.setWatch(128.67);discovered=true}
         visits++;
       }
       rest(accepted&&journey.where==='den'?114:accepted?78:88);
     }
   }
   // A gentle scull and brief changes in buoyancy give the tiny principal a
   // different rhythm from the school, including when waiting for the eye.
   if(state==='go')pos.y+=gate(age,.12,1.37,terminal-2.1,terminal)*.013*Math.sin(.991+.876*age+Math.sin(1.42*age));
 }
 function hover(t,size,dt){
   let u=.73*t+1.04,wave=.414*t+Math.sin(.649*t);
   wake.set(.91*Math.sin(wave),.412*Math.sin(u+.1),.718*Math.cos(wave+.38));
   wake.multiplyScalar(size*smooth(0,3,t));
   temp.copy(perch).add(wake);
   for(let j=0;j<4&&!lanes.room(temp);j++)temp.lerp(perch,.263);
   const distance=Math.max(.00001,pos.distanceTo(temp));
   pos.lerp(temp,Math.min(1-Math.exp(-dt*9.6),dt*.17/distance));
   direction.copy(forward).lerp(seen.set(.097*Math.cos(wave),.035*Math.cos(u),-.084*Math.sin(wave+.38)),smooth(.0,2.7,t));
 }
 function rest(delay){
   state='rest';leaving=app.e;readyAt=app.e+delay;
   locked=false;asked=false;offer(false);pursuit=0;
   perch.copy(pos);forward.copy(direction);route=journey=null;
 }
 function approach(){
   const point=rendezvous(w,lanes);
   route=point&&lanes.path(pos,point);
   if(!route){rest(24);return}
   guest.copy(w.camera.position);state='approach';started=app.e;age=0;
 }
 function leaveAgain(){
   const evening=w.U.day.value<.172;
   const order=evening?['den','vault','carrier','crown']:['den','crown','carrier'];
   const target=discovered?visits:0;
   for(let i=0;i<order.length;i++){
     journey=nextSwim(w,lanes,pos,order[(target+i)%order.length]);
     if(journey)break;
   }
   if(!journey){rest(46);return}
   state='trip';age=0;started=app.e;locked=asked;offer(false);cut=0;
   if(locked)app.slowCut();
 }
 function camera(aspect){
   if(state==='trip'){
     if(app.reduced){
       const stage=clamp(Math.floor(age/journey.span),0,journey.count-1);
       if(stage+1!==cut){
         if(cut||age>.24)app.slowCut();
         cut=stage+1;
       }
       return journey.fixed(stage,aspect);
     }
     if(cut){cut=0;app.slowCut()}
     return journey.shot(age,aspect);
   }
   if(app.reduced){
     let stage=1;
     while(stage<fixedShots.length&&age>fixedShots[stage-1][0])stage++;
     if(stage!==cut){cut=stage;app.slowCut()}
     return perchView(stage-1,aspect);
   }
   if(cut){cut=0;from=null;app.slowCut()}
   const p=currentShot(age,aspect);
   return from?blend(from,p,smooth(0,2.14,age-poseStart)):p;
 }
 button.addEventListener('click',confirm);
 return {pos,direction,prep,camera,engage,confirm,release,reset,recall,get active(){return enabled},get locked(){return locked},
  get asked(){return asked},get state(){return state},get age(){return age},get visits(){return visits},get where(){return journey?.where},get offering(){return show}};
}

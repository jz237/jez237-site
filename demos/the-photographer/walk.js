import * as T from 'three';
import {$,smooth,clamp} from './grain.js';
import {plan,blocked} from './route.js';
import {clues} from './story.js';
import {sitting} from './evidence.js';
import {displays,masked} from './sight.js';
const edge={x:-3.33,z:-81.59,name:'The edge of the print',key:'edge'};
const dist=(p,q)=>Math.hypot(q.x-p.x,q.z-p.z);
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
const look=(q,p)=>Math.atan2(p.x-q.x,p.z-q.z);
const text=(el,s)=>{if(el.textContent!==s)el.textContent=s};
export function makeWalker(world,state,controls,sound,examine,reduce){
 const {camera}=world,pos=new T.Vector3(0,1.63,4);
 const pointer=$('#target'),tag=$('#tag'),arrow=$('#direction'),tip=$('#guide'),action=$('#pickup'),beacon=$('#beacon');
 let focus=null,release=null,returnView=null;
 let yaw=0,pitch=-.022,step=0,bob=0,lastStep=0,aim=null,path=[],idle=0,jammed=0,detour=0,nextPlan=0,warning='';
 const uv=new T.Vector3(),touch=()=>controls.axis.touch;
 const remaining=()=>clues.filter(o=>!state.found.has(o.i));
 const nearby=()=>state.seenEnd?null:(remaining().length?remaining():[edge]).find(c=>dist(c,pos)<2.52);
 const current=()=>state.seenEnd?null:(nearby()||aim||remaining()[0]||edge);
 function stop(){
  // Cancelling a close-up (including via the journal) unwinds its optical zoom
  // and pitch. A completed close-up clears focus first and keeps its reveal.
  if(focus){
   if(focus.rising)release=returnView=null;
   yaw=focus.yaw;pitch=focus.pitch;state.zoom=focus.zoom;focus=null;state.subject=null;
   $('#hud').classList.remove('close-focus');
   camera.position.copy(pos);camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();
  }
  aim=null;path=[];idle=0;jammed=0;detour=0;warning=''
 }
 function settle(q){
  stop();
  // A step can end halfway through its bob. The clue dolly lands at
  // standing eye height; don't resume that footfall after a long pause.
  bob=0;pos.y=1.615+.15*smooth(6.29,6.77,Math.abs(pos.x));
  if(q===edge){examine(q);return}
  if(reduce){
   // Keep a still before-and-after without the swoop to the pavement.
   // Looking at a recovered window must not change the walker's bearings.
   const bay=displays[q.i],old={yaw,pitch,zoom:state.zoom};
   returnView={still:old};release=null;
   yaw=look(bay,pos)-(innerWidth<innerHeight?0:.23);
   pitch=Math.atan2(bay.y-pos.y,dist(bay,pos))-(innerWidth<innerHeight?.127:0);
   state.zoom=0;
   camera.position.copy(pos);camera.rotation.set(pitch,yaw,0,'YXZ');
   camera.updateMatrixWorld();examine(q);return
  }
  controls.clear();focus={q,t:0,yaw,pitch,zoom:state.zoom};
  $('#hud').classList.add('close-focus');
  pointer.hidden=action.hidden=arrow.hidden=true;text(tip,'')
 }
 function go(q=current()){
  if(!q||state.phase!=='walk'||state.paused||focus)return;
  if(aim){stop();return}
  if(dist(q,pos)<2.52){settle(q);return}
  stop();release=null;state.subject=null;controls.wide();aim=q;path=plan(world,pos,q);nextPlan=0;
  if(!path){stop();warning='That way is blocked. Try the other side.'}
 }
 function confirm(){
  if(focus)return;
  const near=nearby();
  if(near&&!focus){settle(near)}
  else go()
 }
 for(const el of [beacon,arrow,action])el.onclick=()=>{
  el.blur();
  if(el===arrow&&aim)stop();else confirm()
 };
 function tap(x,y){
  if(aim){stop();return}
  const near=nearby();if(near){if(!focus)settle(near);return}
  if(!pointer.hidden&&Math.hypot(x-uv.x,y-uv.y)<60)confirm()
 }
 function hud(){
  const q=aim||current(),on=state.phase==='walk',near=!aim&&nearby();
  if(focus){pointer.hidden=action.hidden=arrow.hidden=true;text(tip,'');return}
  if(!q||!on){
   action.hidden=pointer.hidden=arrow.hidden=true;
   const camera=touch()?'Street restored  ·  Try the camera':'Street restored  ·  F for the camera';
   text(tip,on&&idle<5?camera:'');return;
  }
  const d=dist(q,pos),theta=turn(look(q,pos)-yaw);
  uv.set(q.x,q===edge?1.6:.37+Math.min(.63,d*.038),q.z);
  const hidden=masked(world.vehicles,pos,uv);uv.project(camera);
  const px=uv.x=(uv.x*.5+.5)*innerWidth,py=uv.y=(.5-uv.y*.5)*innerHeight;
  const inFrame=!hidden&&uv.z<1&&uv.z>0&&px>42&&px<innerWidth-42&&py>112&&py<innerHeight-(touch()?131:91);
  const name=q===edge?'Turn the print over':q.name;
  pointer.hidden=!inFrame||!!near||!!aim;
  const prompt=near?name:Math.ceil(d)+' m';
  if(!pointer.hidden){
   pointer.style.transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0)';
   text(tag,d<7?name:prompt);beacon.setAttribute('aria-label','Walk to '+name)
  }
  arrow.hidden=!!near||inFrame&&!aim;
  if(!arrow.hidden)text(arrow,aim?'Walking  ·  Stop':(touch()?'Walk ':'')+(Math.abs(theta)<.17?'Ahead':theta>0?'‹  Left':'Right  ›')+'   ·   '+Math.ceil(d)+' m');
  action.hidden=!near;
  if(near){controls.wide();text(action,q===edge?name:'Examine '+name.toLowerCase())}
  let guide='';
  if(!near&&!aim){
   if(warning&&idle<3)guide=warning;
   else if(state.found.size===5)guide='Go to the torn edge of the print';
   else if(state.found.size===0&&(idle<7||idle>22))guide=touch()?'Stick to walk · drag to look · tap the marker to approach':'WASD to walk · drag to look · click the marker to approach';
   else if(state.found.size===1&&state.found.has(0)&&idle>3.1&&idle<10.6)guide=touch()?'Album  ›  Street camera':'F  ·  Take a photograph';
   else if(idle>14)guide=touch()?'Follow the marker · tap it to walk there':'Follow the marker · G to walk there';
  }
  text(tip,guide);
 }
 function detail(dt){
  const f=focus,q=f.q;
  if(f.rising){
   // Start lifting while the developed object is still in the lens.
   // Do not file it in the album if this part of the move is cancelled.
   restore(dt);
   if(!release||release.t>=.623){
    focus=null;$('#hud').classList.remove('close-focus');examine(q)
   }
   return
  }
  f.t+=dt;
  // Aim from where the player is standing; travel down the sight line.
  // Arrive in the same orientation as the print, even if approached
  // from behind. Do not move the player's actual feet into the street.
  const s=sitting[q.i],target=.1515+s.top;
  const height=pos.y-target,d=dist(pos,q),start=Math.hypot(height,d);
  const attend=smooth(0,.602,f.t),track=smooth(.361,1.206,f.t);
  const glint=smooth(1.06,2.57,f.t)-.5;
  const end=s.turn+s.roll+glint*(q.i===2?.147:.049);
  const bearing=d<.0005?end:look(q,pos);
  const dir=bearing+turn(end-bearing)*track;
  const toward=Math.atan2(height,d);
  const slant=toward+(s.slant+glint*.042-toward)*track;
  const span=Math.max(s.view,s.w*1.44/Math.max(.23,camera.aspect));
  const range=Math.min(s.view*3.53,Math.max(.237,span*2.17));
  const gap=start*Math.pow(range/start,track)*(1-glint*.067*track);
  const a=gap*Math.cos(slant),u=(s.u||0)*track,w=(s.v||0)*track;
  const x=q.x+u*Math.cos(s.turn)+w*Math.sin(s.turn);
  const z=q.z-u*Math.sin(s.turn)+w*Math.cos(s.turn);
  state.subject={i:q.i,gap,amount:smooth(.78,1.22,f.t),ink:smooth(1.25,2.41,f.t)};
  camera.position.set(x+a*Math.sin(dir),target+gap*Math.sin(slant),z+a*Math.cos(dir));
  yaw=dir+turn(f.yaw-bearing)*(1-attend);
  pitch=-slant+(f.pitch+toward)*(1-attend);
  const lens=114.59156*Math.atan(span/(2*range));
  state.zoom=f.zoom+(world.baseFov()-lens-f.zoom)*smooth(.137,1.202,f.t);
  camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();
  if(f.t>2.54){
   const bay=displays[q.i],portrait=innerWidth<innerHeight;
   const offset=portrait?0:.285;
   release={t:0,y:yaw,p:pitch,z:state.zoom,from:camera.position.clone(),target:look(bay,pos)-offset,
    pitch:Math.atan2(bay.y-pos.y,dist(bay,pos))+(portrait?-.14:.023),zoom:portrait?8:4};
   returnView=q;f.rising=true
  }
 }
 function returnToStreet(){
  if(!returnView)return;
  const q=returnView;returnView=null;
  if(q.still){
   yaw=q.still.yaw;pitch=q.still.pitch;state.zoom=q.still.zoom;
   camera.position.copy(pos);camera.rotation.set(pitch,yaw,0,'YXZ');
   camera.updateMatrixWorld();return
  }
  release={t:0,y:yaw,p:pitch,z:state.zoom,from:camera.position.clone(),back:true,pitch:.018,zoom:0,
   target:q.i===4?-Math.PI+.52:Math.sign(q.x)*.265}
 }
 function restore(dt){
  if(!release)return;
  const k=smooth(.02,release.back?1.48:1.31,release.t+=dt);
  if(state.subject){
   state.subject.amount=1-smooth(0,.51,k);
   if(state.subject.amount===0)state.subject=null
  }
  camera.position.lerpVectors(release.from,pos,smooth(0,.81,k));
  yaw=release.y+turn(release.target-release.y)*k;
  pitch=release.p+(release.pitch-release.p)*k;
  state.zoom=release.z+(release.zoom-release.z)*k;
  camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();
  if(k>=1)release=null
 }
 function frame(dt){
  let {x,y,dx,dy,zoom,sprint}=controls.read(dt);
  if(x||y||dx||dy){stop();release=null;state.subject=null}
  if(focus){detail(dt);return}
  if(release){restore(dt);hud();return}
  idle+=dt;
  yaw+=dx;pitch=clamp(pitch+dy,-1.22,1.08);
  state.zoom+=(zoom?28-state.zoom:-state.zoom)*Math.min(dt*12,1);
  const speed=sprint?6.82:3.92;
  let sx=(x*Math.cos(yaw)-y*Math.sin(yaw))*speed*dt,sz=-(x*Math.sin(yaw)+y*Math.cos(yaw))*speed*dt;
  if(aim){
   if(dist(pos,aim)<2.05){
    const reached=aim;settle(reached);return
   }
   while(path.length>1&&dist(pos,path[0])<.39)path.shift();
   if((!path.length||jammed>.21)&&state.time>=nextPlan){
    path=plan(world,pos,aim)||[];nextPlan=state.time+.32;jammed=0;detour++;
   }
   if(!path.length||detour>12){
    stop();warning='Mind the gap · choose a path across the tracks';return
   }
   // Once we take a shortcut, retire its bypassed waypoints. Otherwise
   // a passing car can send the steer target back behind the player.
   let skip=0;
   for(let i=1;i<Math.min(path.length,6);i++){
    const a=path[i],reach=dist(pos,a);if(reach>2.27)break;
    let clear=true;
    const n=Math.ceil(reach/.104);
    for(let j=1;j<=n;j++){
     const u=j/n;
     if(blocked(world,pos.x+(a.x-pos.x)*u,pos.z+(a.z-pos.z)*u,.33)){clear=false;break}
    }
    if(!clear)break;
    skip=i
   }
   if(skip)path.splice(0,skip);
   const point=path[0];
   const d=dist(point,pos)||.01,k=Math.min(1,dt*(reduce?2.95:4.24)/d);
   sx=(point.x-pos.x)*k;sz=(point.z-pos.z)*k;
   const lookAt=path[Math.min(6,path.length-1)]||aim;
   const distance=dist(pos,aim);
   const dolly=aim===edge&&distance<16&&!reduce;
   const lip={x:-.19-.94*smooth(.51,1.15,camera.aspect),z:-85.25};
   const desired=dolly?look(lip,pos):distance>4?look(lookAt,pos):look(aim,pos);
   yaw+=turn(desired-yaw)*Math.min(dt*(dolly?2.4:4.1),1);
   const tilt=dolly?-Math.atan2(1.18,dist(pos,lip)):aim===edge?-.109:-.065-.29*(1-smooth(2,6,distance));
   pitch+=(tilt-pitch)*Math.min(1,dt*4)
  }
  const oldX=pos.x,oldZ=pos.z;
  if((sx||sz)&&!blocked(world,pos.x+sx,pos.z+sz)){pos.x+=sx;pos.z+=sz}
  else if(sx||sz){
   if(!blocked(world,pos.x+sx,pos.z))pos.x+=sx;
   if(!blocked(world,pos.x,pos.z+sz))pos.z+=sz;
  }
  const travel=Math.hypot(pos.x-oldX,pos.z-oldZ);
  if(aim)jammed=travel<dt*1.1?jammed+dt:Math.max(0,jammed-dt);
  step+=travel;state.distance=step;
  const pace=travel/Math.max(.002,dt);
  if(step>lastStep+.72+pace*.239&&travel>.001){
   lastStep=step;sound.foot(pos,state.restored,pace)
  }
  bob+=((!reduce&&travel>.002?1:0)-bob)*Math.min(dt*7,1);
  const kerb=smooth(6.29,6.77,Math.abs(pos.x))*.15;
  pos.y=1.615+kerb+Math.sin(step*4.45)*.021*bob;
  camera.position.copy(pos);
  camera.rotation.set(pitch,yaw,.0031*Math.sin(step*2.22)*bob,'YXZ');
  camera.updateMatrixWorld();hud();
 }
 return {pos,go,tap,stop,returnToStreet,confirm,current,nearby,frame,hud,restore,
  status:()=>({focus:focus?.q.key,aim:aim?.key,nearest:nearby()?.key,target:current()?.key,marker:pointer.hidden?null:[uv.x,uv.y],warning,distance:step}),
  set(x,z,y,p=-.02){stop();returnView=release=null;pos.set(x,1.63,z);yaw=y;pitch=p;state.zoom=0;camera.position.copy(pos);camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld()}
 }
}

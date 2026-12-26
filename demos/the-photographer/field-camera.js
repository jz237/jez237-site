import {settled} from './stockroom.js';
import {$,clamp} from './grain.js';

// Real street coordinates, not pre-recorded pictures. The first stop
// belongs to the player. Only a finished print unlocks the other tripods.
// Name, tripod, target, minimum vertical/horizontal angles, optional
// portrait target height (include the reflection below the tower).
export const survey=[
 ['From here'],
 ['City Hall',[1.485,1.629,-81.06],[12.34,46.82,-168],34.35,18.62],
 ['The bridge',[-5.31,1.651,11.58],[2.17,23.75,127],15.7,13.42],
 ['Rain on Market',[-5.904,.482,-11.31],[-.42,3.025,-41.77],46.6,31,1.91],
 ['The watchmaker',[-7.83,1.756,-31.77],[-11.296,2.018,-34.176],37,25.4],
 ['The paper edge',[-.94,1.637,-82.61],[.128,-.405,-85.76],57,43],
];
const rad=Math.PI/180;
const half=degrees=>Math.tan(degrees*.5*rad);
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));

export function fieldCamera(world,state,reduce){
 const {camera}=world;
 const plus=$('#studyZoom'),minus=$('#widen'),back=$('#studyPrev'),next=$('#studyNext');
 const bar=$('#study'),dial=$('#specimen'),dialNumber=document.createElement('small');
 let moved=false,which=0,anchor,mag,power,heading,elevation,yaw,pitch,home,aspect,origin;
 dialNumber.id='glassPower';dialNumber.setAttribute('aria-hidden','true');
 function indicate(){
  const text=+mag.toFixed(1)+'×';
  if(dialNumber.textContent!==text)dialNumber.textContent=text;
  plus.disabled=mag>=11.9999;minus.disabled=mag<=1.0001
 }
 function reset(){
  const [,eye,at,h,w,low]=survey[which];
  const tan=half(world.baseFov());
  aspect=camera.aspect;
  if(eye){
   anchor=eye;
   const height=low==null?at[1]:at[1]+(low-at[1])*clamp((.7-aspect)/.22,0,1);
   const dx=at[0]-eye[0],dy=height-eye[1],dz=at[2]-eye[2];
   yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(dy,Math.hypot(dx,dz));
   // Leave space for the shutter above the tower finial. On a short
   // portrait handset this can cost more than the horizontal crop.
   const crown=which===1&&aspect<1?.263/(1-2*Math.min(.218,90/innerHeight)):0;
   home=clamp(tan/Math.max(half(h),half(w)/aspect,crown),1,12)
  }else{
   anchor=origin.pos.toArray();yaw=origin.yaw;pitch=origin.pitch;
   home=clamp(tan/half(world.baseFov()-origin.zoom),1,12)
  }
  heading=yaw;elevation=pitch;mag=power=home;moved=false;
  indicate();return mag
 }
 function select(t,n){
  which=n;
  origin=t;
  bar.classList.add('roving');
  back.hidden=next.hidden=!state.seenEnd;
  minus.hidden=false;plus.textContent='+';
  plus.setAttribute('aria-label','Zoom in');
  dial.replaceChildren(document.createTextNode(survey[n][0]),dialNumber);
  dial.setAttribute('aria-label','Center '+survey[n][0]);
  state.field={name:n?survey[n][0]:'Market Street',drawn:false,sharp:false};
  return reset()
 }
 function off(){
  bar.classList.remove('roving');back.hidden=next.hidden=false;
  plus.disabled=false;minus.hidden=true;dial.removeAttribute('aria-label');
  dialNumber.remove();state.field=null;origin=null
 }
 function zoom(value,tx=0,ty=0){
  const k=clamp(value,1,12);
  const tangent=half(world.baseFov()),was=tangent/mag,after=tangent/k;
  const dx=2*tx*camera.aspect;
  yaw-=(Math.atan(dx*was)-Math.atan(dx*after))/Math.max(.365,Math.cos(pitch));
  pitch=clamp(pitch+Math.atan(2*ty*was)-Math.atan(2*ty*after),-1.51,1.48);
  moved=true;mag=k;indicate();return k
 }
 function shift(a,b){
  const height=2*half(world.baseFov())/mag;
  moved=true;yaw+=a*camera.aspect*height/Math.max(.351,Math.cos(pitch));
  pitch=clamp(pitch+b*height,-1.51,1.48)
 }
 function frame(dt,ready){
  if(aspect!==camera.aspect){
   // Refit the named tripods on rotation, but don't lose a player's aim.
   if(which&&!moved)reset();else aspect=camera.aspect
  }
  const k=reduce?1:1-Math.exp(-23*dt);
  heading+=k*wrap(yaw-heading);elevation+=k*(pitch-elevation);
  power+=k*(mag-power);
  camera.position.set(...anchor);
  camera.rotation.set(elevation,heading,0,'YXZ');
  state.zoom=world.baseFov()-2*Math.atan(half(world.baseFov())/power)/rad;
  state.field.drawn=ready;
  state.field.sharp||=ready&&settled();
  return mag
 }
 return {select,off,reset,frame,zoom,shift}
}

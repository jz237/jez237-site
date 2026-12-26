import {$,smooth} from './grain.js';
import {placePortrait} from './bromide.js';

// An empty place setting and the photograph taken from that seat.
// No second timeline: the audio clock, pauses and visibility all drive
// the same shots. Intro and reverse both use the playable street plate.
export function reverse(world,sound,state,change,reduce){
 const {camera}=world,veil=$('#veil'),turn=$('#turn'),paper=$('#restored');
 const rose=$('#moment'),back=$('#back'),expose=placePortrait(back,reduce);
 const controls=$('#message .actions');
 const corner=camera.position.clone();
 let angle=0,pitch=0,lens=0,snapped=false,ready=false;
 function warm(){
  if(ready)return;
  ready=true;
  paper.src='plates/mended.webp';paper.decode?.().catch(()=>{});
  const stock=new Image();stock.src='plates/verso.webp';
  for(const [id,src] of [['#moment','rose'],['#then','rose'],['#portrait','walter']]){
   const img=$(id+' img');
   img.src='plates/'+src+'.jpg';
   img.decode?.().catch(()=>{})
  }
 }
 function start(){
  warm();
  change('ending');state.subject=null;
  corner.copy(camera.position);angle=camera.rotation.y;pitch=camera.rotation.x;lens=state.zoom;
  snapped=false;back.scrollTop=0;back.inert=true;
  controls.inert=true;controls.style.opacity='0';
  veil.style.backgroundColor='#271b10';sound.say('final')
 }
 function edge(t){
  if(reduce)return;
  const k=smooth(-.096,1.381,t);
  // The two rails terminate on opposite sides of the notch. Turn
  // toward that notch inside the much narrower portrait gate.
  const narrow=1-smooth(.5,1.23,camera.aspect);
  const d=-.322-.554*narrow-angle;
  camera.position.set(corner.x+(-2.64-corner.x)*k,
   corner.y+(2.31-corner.y)*k,corner.z+(-83.83-corner.z)*k);
  camera.rotation.set(pitch+(-.681+.084*narrow-pitch)*k,angle+Math.atan2(Math.sin(d),Math.cos(d))*k,0,'YXZ');
  state.zoom=lens*(1-k)+k*3.5
 }
 function diner(t){
  const k=reduce?.53:smooth(.65,4.89,t),p=camera.position;
  p.set(9.928+.318*k,1.797-.127*k,-9.563+.442*k);
  const x=11.512,y=1.38-.018*k,z=-9.197;
  const d=Math.hypot(x-p.x,y-p.y,z-p.z);
  camera.lookAt(x,y,z);
  const field=Math.max(.845-.149*k,(1.315-.161*k)/Math.max(.32,camera.aspect));
  state.zoom=world.baseFov()-114.59156*Math.atan(field/(2*d))
 }
 function face(t){
  turn.hidden=false;
  turn.style.opacity=String(smooth(3.56,4.18,t));
  // Pull the first keepsake aside, revealing the now complete print.
  const slide=smooth(5.36,6.71,t),tip=smooth(7.05,8.53,t);
  const chair=rose.firstElementChild;
  const present=chair.complete&&chair.naturalWidth>0;
  rose.style.opacity=String(present?(reduce?1-smooth(5.49,5.94,t):1):0);
  rose.style.transform=reduce?'none':'translateX(calc('+(-53*slide)+'vw - '+(75*slide)+'%)) rotate('+(-1.4-8.1*slide)+'deg) scale('+(1.034-.09*smooth(3.59,5.74,t))+')';
  const printReady=paper.complete&&paper.naturalWidth>0;
  paper.style.opacity=String(printReady?(present?(reduce?smooth(5.94,6.41,t):smooth(5.27,5.91,t)):1)*(reduce?1-smooth(7.25,7.79,t):1):0);
  paper.style.transform=reduce?'none':'rotateY('+(-tip*180)+'deg) rotate(-3.86deg) scale('+(1.051-.086*slide+.022*smooth(6.32,7.55,t))+')'
 }
 function verso(t){
  turn.hidden=true;
  if(!expose(t,smooth(7.05,8.53,t)))return;
  if(sound.active?.key==='final')sound.hush();
  state.seenEnd=true;controls.inert=back.inert=false;change('back')
 }
 function frame(t){
  if(t<1.31)edge(t);
  else if(t<4.29)diner(t);
  veil.style.opacity=String(smooth(.888,1.289,t)*(1-smooth(1.345,1.895,t)));
  if(!snapped&&t>=3.69){snapped=true;sound.flash()}
  if(t>=3.56&&t<7.79)face(t);
  if(t>=7.79)verso(t)
 }
 return {warm,start,frame}
}

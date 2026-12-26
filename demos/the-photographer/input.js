import {$,clamp} from './grain.js';
import {taps} from './taps.js';
const navKeys=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowRight','ArrowLeft','ShiftLeft','ShiftRight','KeyQ','KeyZ']);
export function input(actions){
 taps($('#stage'));
 const pad=$('#stick'),nub=$('#nub'),gl=$('#gl'),scope=$('#scope'),keys=new Set();
 let look=null,stick=null,lx=0,ly=0,ox=0,oy=0,start=0;
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 const axis={x:0,y:0,dx:0,dy:0,zoom:false,sprint:false,touch};
 $('#stage').classList.toggle('touch',touch);
 let magnify=false;
 function zoomButton(on){
  if(magnify===on)return;
  magnify=on;scope.setAttribute('aria-pressed',String(on));
  scope.setAttribute('aria-label',on?'Return to the wide view':'Zoom in on the street');
 }
 scope.onclick=()=>{if(actions.active())zoomButton(!magnify);scope.blur()};
 function resetKnob(){axis.x=axis.y=0;stick=null;nub.style.transform=''}
 function clear(){
  keys.clear();look=null;resetKnob();zoomButton(false);axis.dx=axis.dy=0;axis.zoom=false
 }
 function detect(e){
  if(e.pointerType==='touch'&&!axis.touch){
   axis.touch=true;$('#stage').classList.add('touch');
  }
 }
 function steer(e){
  const r=pad.getBoundingClientRect(),limit=(r.width-44)/2;
  let x=(e.clientX-r.left-r.width/2)/limit,y=(e.clientY-r.top-r.height/2)/limit;
  const len=Math.hypot(x,y);
  if(len>1){x/=len;y/=len}
  nub.style.transform='translate('+x*limit+'px,'+y*limit+'px)';
  axis.x=len>.1?x:0;axis.y=len>.1?-y:0
 }
 pad.addEventListener('pointerdown',e=>{
  if(!actions.active()||stick!=null)return;
  detect(e);pad.setPointerCapture(e.pointerId);stick=e.pointerId;steer(e)
 });
 pad.addEventListener('pointermove',e=>{if(e.pointerId===stick)steer(e)});
 gl.addEventListener('pointerdown',e=>{
  if(!actions.active()||look!=null)return;
  detect(e);gl.setPointerCapture(e.pointerId);look=e.pointerId;
  ox=lx=e.clientX;oy=ly=e.clientY;start=performance.now();
  if(e.button===2){axis.zoom=true;start=-1e5}
 });
 gl.addEventListener('contextmenu',e=>e.preventDefault());
 gl.addEventListener('pointermove',e=>{
  if(e.pointerId!==look||!actions.active())return;
  const f=e.pointerType==='touch'?3.34/Math.max(425,Math.min(innerWidth,innerHeight)):2.9/Math.min(1024,Math.max(600,innerHeight));
  const k=axis.zoom||magnify?.46:1;
  axis.dx-=(e.clientX-lx)*f*k;axis.dy-=(e.clientY-ly)*f*k;
  lx=e.clientX;ly=e.clientY;
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])addEventListener(name,e=>{
  if(e.pointerId===stick)resetKnob();
  if(e.pointerId!==look)return;
  look=null;axis.zoom=false;
  if(name==='pointerup'&&performance.now()-start<420&&Math.hypot(ox-e.clientX,oy-e.clientY)<9)actions.tap(e.clientX,e.clientY);
 });
 addEventListener('blur',clear);
 addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  // Native Enter repeats follow focus, even from Album to Resume and back.
  if(e.repeat&&(e.key==='Enter'||e.code==='Space')&&document.activeElement?.tagName==='BUTTON'){
   e.preventDefault();return
  }
  if(e.code==='Escape'){e.preventDefault();if(!e.repeat)actions.escape();return}
  if(e.code==='KeyM'){if(!e.repeat)actions.mute();return}
  if(!actions.active()){
   if((e.code==='Space'||e.code==='Enter')&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)actions.confirm()}
   return;
  }
  if(navKeys.has(e.code)){
   keys.add(e.code);e.preventDefault();return
  }
  if((e.code==='Space'||e.code==='Enter')&&document.activeElement?.tagName==='BUTTON')return;
  if(['Space','Enter','KeyE'].includes(e.code)){e.preventDefault();if(!e.repeat)actions.confirm()}
  if(e.code==='KeyF'&&!e.repeat&&actions.camera?.())e.preventDefault();
  if(e.code==='KeyG'&&!e.repeat)actions.go();
  if(e.code==='KeyJ'&&!e.repeat)actions.journal();
  if(e.code==='KeyH'&&!e.repeat)actions.escape()
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 const k=code=>Number(keys.has(code));
 return {axis,clear,inherit(held){for(const key of held)if(navKeys.has(key))keys.add(key)},wide:()=>zoomButton(false),read(dt){
  const x=axis.x+k('KeyD')-k('KeyA'),y=axis.y+k('KeyW')+k('ArrowUp')-k('KeyS')-k('ArrowDown'),len=Math.max(1,Math.hypot(x,y));
  const dx=axis.dx+(k('ArrowLeft')-k('ArrowRight'))*dt*1.68,dy=axis.dy;
  const zoom=magnify||axis.zoom||k('KeyZ')||k('KeyQ');
  axis.dx=axis.dy=0;
  return {x:x/len,y:y/len,dx,dy,zoom,sprint:k('ShiftLeft')||k('ShiftRight')}
 }};
}
